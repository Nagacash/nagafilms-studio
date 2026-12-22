import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { authenticateGatewayToken, spentTodayCredits } from '@/lib/gateway-auth';
import { estimateModelCredits, holdCredits, releaseHold, PriceUnavailableError } from '@/lib/credits';
import { getModelPricing } from '@/lib/model-catalog';
import { modelLimitError } from '@/lib/model-limits';
import { submitImageGeneration } from '@/lib/muapi-server';
import { parsePublicHttpsUrl } from '@/lib/ssrf';
import { rateLimit, tooMany } from '@/lib/rate-limit';

const FORBIDDEN_PARAMS = new Set(['endpoint', 'webhook_url', 'webhook', 'callback_url', 'api_key', 'apikey', 'x-api-key', 'prompt', 'image_url']);
const body = z.object({
  kind: z.enum(['image', 'video']),
  model: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}$/i),
  prompt: z.string().min(1).max(4000),
  imageUrl: z.string().max(2048).optional(),
  params: z.record(z.string().regex(/^[a-z0-9_]{1,40}$/i), z.union([z.string().max(2000), z.number().finite(), z.boolean()])).default({}),
  expectedCredits: z.number().int().min(1),
});

/**
 * Starts a generation for an MCP token. Same wallet rules as /api/generate (atomic hold, refund on failure),
 * plus: per-token daily cap, caller must state the price it accepted, model must exist in the catalog.
 * Returns immediately with a task id; the client polls /api/gateway/tasks/:id.
 */
export async function POST(request) {
  const token = await authenticateGatewayToken(request);
  if (!token) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  const limited = rateLimit(`gw-generate:${token.id}`, { limit: 30, windowMs: 60 * 60 * 1000 });
  if (!limited.ok) return tooMany(limited.retryAfter);

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const { kind, model, prompt, imageUrl, params, expectedCredits } = parsed.data;
  if (Object.keys(params).some((k) => FORBIDDEN_PARAMS.has(k.toLowerCase()))) {
    return NextResponse.json({ error: 'Parameter not allowed' }, { status: 400 });
  }
  const extra = { ...params };
  if (imageUrl) {
    const u = parsePublicHttpsUrl(imageUrl);
    if (!u.ok) return NextResponse.json({ error: u.error }, { status: 400 });
    extra.image_url = u.url.toString();
  }
  for (const [k, v] of Object.entries(extra)) {
    if (typeof v === 'string' && /^[a-z][a-z0-9+.-]*:/i.test(v) && !parsePublicHttpsUrl(v).ok) {
      return NextResponse.json({ error: `Parameter ${k} must be a public https URL` }, { status: 400 });
    }
  }

  if (!(await getModelPricing(model))) return NextResponse.json({ error: 'Unknown model' }, { status: 404 });
  const limit = await modelLimitError(model, params);
  if (limit) return NextResponse.json({ error: limit }, { status: 400 });
  let cost;
  try {
    cost = await estimateModelCredits(model, params);
  } catch (err) {
    if (err instanceof PriceUnavailableError) return NextResponse.json({ error: err.message, code: err.code }, { status: 503 });
    throw err;
  }
  if (cost > expectedCredits) {
    return NextResponse.json({ error: `Price is now ${cost} credits, you approved ${expectedCredits}` }, { status: 409 });
  }
  // Note: concurrent requests can overshoot the cap by at most (burst limit x max price); see docs.
  if ((await spentTodayCredits(token.userId)) + cost > token.dailyCapCredits) {
    return NextResponse.json({ error: 'Daily limit for this connection reached', code: 'daily_cap' }, { status: 429 });
  }

  const db = getDb();
  const [gen] = await db
    .insert(schema.generations)
    .values({ userId: token.userId, apiTokenId: token.id, model, modality: kind, prompt, params: extra, status: 'pending', costCredits: cost, heldCredits: cost })
    .returning();
  if (!(await holdCredits(token.userId, cost, gen.id))) {
    await db.update(schema.generations).set({ status: 'failed', errorMessage: 'Insufficient credits', heldCredits: 0 }).where(eq(schema.generations.id, gen.id));
    return NextResponse.json({ error: 'Insufficient credits', code: 'no_credits' }, { status: 402 });
  }
  try {
    const { requestId } = await submitImageGeneration({ model, prompt, params: extra });
    await db.update(schema.generations).set({ status: 'processing', muapiRequestId: requestId }).where(eq(schema.generations.id, gen.id));
    return NextResponse.json({ taskId: gen.id, status: 'processing' });
  } catch (err) {
    console.error('[gateway/generate]', err?.message);
    await releaseHold(token.userId, cost, gen.id);
    await db.update(schema.generations).set({ status: 'failed', errorMessage: 'Provider error', heldCredits: 0, completedAt: new Date() }).where(eq(schema.generations.id, gen.id));
    return NextResponse.json({ error: 'Generation provider unavailable' }, { status: 502 });
  }
}
