import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { rateLimit, tooMany } from '@/lib/rate-limit';
import { analyzeFrames, keyProvider } from '@/lib/style-studio/analyze';
import { analyzeSchema } from '@/lib/style-studio/validation';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Login required' }, { status: 401 });

  // The visitor's own key is used for this request only: never stored or logged.
  const ownKey = req.headers.get('x-ai-key')?.trim();
  const provider = ownKey ? keyProvider(ownKey) : undefined;
  if (provider === null) {
    return NextResponse.json({ error: 'That does not look like an OpenRouter or OpenAI key' }, { status: 400 });
  }
  const apiKey = ownKey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Style analysis is not set up' }, { status: 503 });

  // 10 an hour per user: the free model has one daily limit shared by everyone.
  const limited = rateLimit(`style:${session.user.id}`, { limit: 10, windowMs: 60 * 60 * 1000 });
  if (!limited.ok) return tooMany(limited.retryAfter);

  const parsed = analyzeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  try {
    const card = await analyzeFrames(parsed.data.frames, parsed.data.duration, {
      apiKey,
      provider,
      model: process.env.OPENROUTER_VIDEO_MODEL || undefined,
    });
    return NextResponse.json({ card });
  } catch (err) {
    console.error('[style-studio/analyze]', err);
    const error = err.status ? err.message : 'Analysis failed';
    return NextResponse.json({ error }, { status: err.status || 500 });
  }
}
