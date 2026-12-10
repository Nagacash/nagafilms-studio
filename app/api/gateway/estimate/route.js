import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateGatewayToken } from '@/lib/gateway-auth';
import { estimateModelCredits } from '@/lib/credits';
import { getModelPricing } from '@/lib/model-catalog';

const body = z.object({ model: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}$/i) });

export async function POST(request) {
  if (!(await authenticateGatewayToken(request))) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const priced = await getModelPricing(parsed.data.model);
  if (!priced) return NextResponse.json({ error: 'Unknown model' }, { status: 404 });
  return NextResponse.json({ costCredits: await estimateModelCredits(parsed.data.model), dynamicPricing: !!priced.dynamicPricing });
}
