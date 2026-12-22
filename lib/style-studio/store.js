import { and, desc, eq } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';

const { styleCards } = schema;

export async function listCards(userId) {
  return getDb()
    .select()
    .from(styleCards)
    .where(eq(styleCards.userId, userId))
    .orderBy(desc(styleCards.updatedAt))
    .limit(50);
}

export async function createCard(userId, name, card) {
  const [row] = await getDb().insert(styleCards).values({ userId, name, card }).returning();
  return row;
}

export async function updateCard(userId, id, patch) {
  const [row] = await getDb()
    .update(styleCards)
    .set({ ...patch, updatedAt: new Date() })
    .where(and(eq(styleCards.id, id), eq(styleCards.userId, userId)))
    .returning();
  return row || null;
}
