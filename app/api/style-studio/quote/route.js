import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { estimateModelCredits } from '@/lib/credits';
import { SHOT_MODEL, SHOT_PARAMS } from '@/lib/style-studio/card';

export const runtime = 'nodejs';

export async function GET(req) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Login required' }, { status: 401 });
  const aspect = new URL(req.url).searchParams.get('aspect_ratio') === '16:9' ? '16:9' : '9:16';
  try {
    const creditsPerShot = await estimateModelCredits(SHOT_MODEL, { ...SHOT_PARAMS, aspect_ratio: aspect });
    return NextResponse.json({ creditsPerShot });
  } catch (err) {
    console.error('[style-studio/quote]', err);
    return NextResponse.json({ error: 'Price unavailable, try again shortly' }, { status: 503 });
  }
}
