import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { authenticateGatewayToken } from '@/lib/gateway-auth';
import { captureHold, releaseHold } from '@/lib/credits';
import { getPredictionResult, extractResultUrls, isPredictionDone } from '@/lib/muapi-server';
import { publicResultUrls } from '@/lib/gateway-media';
import { siteOrigin } from '@/lib/oauth';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const view = (g, origin) => ({ status: g.status, resultUrls: publicResultUrls(origin, g.id, g.resultUrls), errorMessage: g.errorMessage ?? null, costCredits: g.costCredits });

export async function GET(request, { params }) {
  const token = await authenticateGatewayToken(request);
  if (!token) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  const { id } = await params;
  const origin = siteOrigin(request);
  if (!UUID.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const db = getDb();
  // Only the user's own generations are visible.
  const [row] = await db.select().from(schema.generations)
    .where(and(eq(schema.generations.id, id), eq(schema.generations.userId, token.userId))).limit(1);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if ((row.status !== 'pending' && row.status !== 'processing') || !row.muapiRequestId) return NextResponse.json(view(row, origin));

  try {
    const result = await getPredictionResult(row.muapiRequestId);
    const state = isPredictionDone(result);
    if (state === 'completed') {
      await captureHold(row.id);
      const [u] = await db.update(schema.generations)
        .set({ status: 'completed', resultUrls: extractResultUrls(result), completedAt: new Date(), heldCredits: 0 })
        .where(eq(schema.generations.id, row.id)).returning();
      return NextResponse.json(view(u, origin));
    }
    if (state === 'failed') {
      if (row.heldCredits > 0) await releaseHold(row.userId, row.heldCredits, row.id);
      const [u] = await db.update(schema.generations)
        .set({ status: 'failed', errorMessage: 'Generation failed', completedAt: new Date(), heldCredits: 0 })
        .where(eq(schema.generations.id, row.id)).returning();
      return NextResponse.json(view(u, origin));
    }
  } catch (err) {
    console.error('[gateway/tasks] poll', err?.message);
  }
  return NextResponse.json(view(row, origin));
}
