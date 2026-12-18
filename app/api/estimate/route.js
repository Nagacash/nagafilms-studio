import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { estimateModelCredits, PriceUnavailableError } from '@/lib/credits';

const body = z.object({
  model: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}$/i),
  params: z
    .object({
      aspect_ratio: z.string().max(20).optional(),
      duration: z.union([z.number(), z.string().max(10)]).optional(),
      resolution: z.string().max(20).optional(),
      quality: z.string().max(20).optional(),
      mode: z.string().max(40).optional(),
      num_images: z.number().int().min(1).max(4).optional(),
    })
    .strict()
    .default({}),
});

/** Exact credit price for the settings a user has picked (signed-in users only). */
export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  try {
    const costCredits = await estimateModelCredits(parsed.data.model, parsed.data.params);
    return NextResponse.json({ costCredits });
  } catch (err) {
    if (err instanceof PriceUnavailableError) return NextResponse.json({ error: err.message }, { status: 503 });
    console.error('[estimate]', err);
    return NextResponse.json({ error: 'Estimate failed' }, { status: 500 });
  }
}
