import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { mergeStyleCards } from '@/lib/style-studio/card';
import { createCard, listCards } from '@/lib/style-studio/store';
import { cardSchema } from '@/lib/style-studio/validation';

export const runtime = 'nodejs';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Login required' }, { status: 401 });
  try {
    return NextResponse.json({ cards: await listCards(session.user.id) });
  } catch (err) {
    console.error('[style-studio/cards GET]', err);
    return NextResponse.json({ error: 'Could not load style cards' }, { status: 500 });
  }
}

export async function POST(req) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Login required' }, { status: 401 });
  const parsed = cardSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  try {
    const { name, clips } = parsed.data;
    const row = await createCard(session.user.id, name, mergeStyleCards(clips));
    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error('[style-studio/cards POST]', err);
    return NextResponse.json({ error: 'Could not save the style card' }, { status: 500 });
  }
}
