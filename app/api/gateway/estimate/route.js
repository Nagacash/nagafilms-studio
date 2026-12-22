import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateGatewayToken } from '@/lib/gateway-auth';
import { estimateModelCredits, PriceUnavailableError } from '@/lib/credits';
import { getModelPricing } from '@/lib/model-catalog';
import { modelLimitError } from '@/lib/model-limits';

const body = z.object({
  model: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}$/i),
  params: z
    .record(z.string().regex(/^[a-z0-9_]{1,40}$/i), z.union([z.string().max(2000), z.number().finite(), z.boolean()]))
    .refine((p) => Object.keys(p).length <= 20, 'at most 20 params')
    .default({}),
});

export async function POST(request) {
  if (!(await authenticateGatewayToken(request))) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const priced = await getModelPricing(parsed.data.model);
  if (!priced) return NextResponse.json({ error: 'Unknown model' }, { status: 404 });
  const limit = await modelLimitError(parsed.data.model, parsed.data.params);
  if (limit) return NextResponse.json({ error: limit }, { status: 400 });
  try {
    const costCredits = await estimateModelCredits(parsed.data.model, parsed.data.params);
    return NextResponse.json({ costCredits, dynamicPricing: !!priced.dynamicPricing });
  } catch (err) {
    if (err instanceof PriceUnavailableError) return NextResponse.json({ error: err.message, code: err.code }, { status: 503 });
    throw err;
  }
}
