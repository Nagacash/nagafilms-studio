import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { eq, sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { getDb, schema } from '@/lib/db';
import { estimateModelCredits, holdCredits } from '@/lib/credits';
import {
  submitImageGeneration,
  getPredictionResult,
  extractResultUrls,
  isPredictionDone,
} from '@/lib/muapi-server';
import { clientKey, rateLimit, tooMany } from '@/lib/rate-limit';

export const maxDuration = 60;

// Download-only upscales. Charges credits, writes no generation row, so nothing lands in history.
const KINDS = {
  // ai-image-upscaler takes no factor: it returns a fixed 4x result. Its MuAPI endpoint is ai-image-upscale.
  image: { model: 'ai-image-upscaler', endpoint: 'ai-image-upscale', field: 'image_url' },
  video: { model: 'topaz-video-upscale', field: 'video_url' },
};

const startSchema = z.object({
  kind: z.enum(['image', 'video']).default('image'),
  url: z.string().url().max(2048).startsWith('https://'),
  factor: z.union([z.literal(2), z.literal(4)]),
});

function tokenKey() {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set');
  return secret;
}

/** Signed token binding a pending upscale to its user and cost, so a poll can't claim someone else's refund. */
function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', tokenKey()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function readToken(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const want = createHmac('sha256', tokenKey()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

/** Refund a failed upscale once. Keyed by request id, so repeated polls can't refund twice. */
async function refund(userId, cost, requestId) {
  const db = getDb();
  if (requestId) {
    const [prior] = await db
      .select({ id: schema.creditTransactions.id })
      .from(schema.creditTransactions)
      .where(
        sql`${schema.creditTransactions.userId} = ${userId} AND ${schema.creditTransactions.reason} = 'upscale_refund' AND ${schema.creditTransactions.metadata}->>'requestId' = ${requestId}`,
      )
      .limit(1);
    if (prior) return;
  }
  await db
    .update(schema.creditWallets)
    .set({ balance: sql`${schema.creditWallets.balance} + ${cost}`, updatedAt: new Date() })
    .where(eq(schema.creditWallets.userId, userId));
  await db.insert(schema.creditTransactions).values({
    userId,
    amount: cost,
    reason: 'upscale_refund',
    metadata: requestId ? { requestId } : {},
  });
}

/** Start an upscale: charge, submit, then wait briefly. Returns the url, or a requestId to poll. */
export async function POST(req) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }
  const userId = session.user.id;

  const limited = rateLimit(`upscale:${userId}:${clientKey(req)}`, {
    limit: 30,
    windowMs: 15 * 60 * 1000,
  });
  if (!limited.ok) return tooMany(limited.retryAfter);

  const parsed = startSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { kind, url, factor } = parsed.data;
  const { model, endpoint = model, field } = KINDS[kind];

  const cost = await estimateModelCredits(model);
  const held = await holdCredits(userId, cost, null);
  if (!held) {
    return NextResponse.json({ error: 'Insufficient credits', costCredits: cost }, { status: 402 });
  }

  try {
    const { requestId } = await submitImageGeneration({
      model,
      prompt: 'upscale',
      params: kind === 'video' ? { endpoint, [field]: url, upscale_factor: factor } : { endpoint, [field]: url },
    });
    // Images usually finish within this window; videos come back as a requestId to poll.
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const result = await getPredictionResult(requestId);
      const state = isPredictionDone(result);
      if (state === 'failed') throw new Error(result?.error || 'Upscale failed');
      if (state === 'completed') {
        const [out] = extractResultUrls(result);
        if (!out) throw new Error('Upscale finished without a file');
        return NextResponse.json({ url: out, costCredits: cost });
      }
    }
    return NextResponse.json({ token: signToken({ u: userId, r: requestId, c: cost }), pending: true }, { status: 202 });
  } catch (err) {
    await refund(userId, cost);
    console.error('[upscale]', err);
    return NextResponse.json({ error: err.message || 'Upscale failed' }, { status: 502 });
  }
}

/** Poll a pending upscale with the token from POST. Refunds the hold if it failed. */
export async function GET(req) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const job = readToken(searchParams.get('token'));
  if (!job || job.u !== session.user.id) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const result = await getPredictionResult(job.r).catch(() => null);
  if (!result) return NextResponse.json({ pending: true }, { status: 202 });
  const state = isPredictionDone(result);
  if (state === 'completed') {
    const [out] = extractResultUrls(result);
    if (!out) {
      await refund(job.u, job.c, job.r);
      return NextResponse.json({ error: 'Upscale finished without a file' }, { status: 502 });
    }
    return NextResponse.json({ url: out, costCredits: job.c });
  }
  if (state === 'failed') {
    await refund(job.u, job.c, job.r);
    return NextResponse.json({ error: result?.error || 'Upscale failed' }, { status: 502 });
  }
  return NextResponse.json({ pending: true }, { status: 202 });
}
