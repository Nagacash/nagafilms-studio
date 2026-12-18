import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { getDb, schema } from '@/lib/db';
import { isAppLang } from '@/lib/landing/locale';

/** Save the signed-in user's language. Signed-out callers get 401; the cookie is set by the page. */
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const language = body?.language;
    if (!isAppLang(language)) {
      return NextResponse.json({ error: 'Unsupported language' }, { status: 400 });
    }

    const db = getDb();
    await db
      .update(schema.users)
      .set({ language, updatedAt: new Date() })
      .where(eq(schema.users.id, session.user.id));

    return NextResponse.json({ language });
  } catch (err) {
    console.error('[me/language]', err);
    return NextResponse.json({ error: 'Failed to save language' }, { status: 500 });
  }
}
