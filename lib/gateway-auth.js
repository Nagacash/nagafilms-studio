import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { getDb, schema } from './db';
import { sha256 } from './oauth';

const { apiTokens, generations } = schema;

/**
 * Authenticate an MCP access token ("Authorization: Bearer ngt_..."). Tokens are stored hashed.
 * @returns {Promise<{ id, userId, dailyCapCredits } | null>}
 */
export async function authenticateGatewayToken(request) {
  const m = String(request.headers.get('authorization') || '').match(/^Bearer (ngt_[A-Za-z0-9_-]{43})$/);
  if (!m) return null;
  const db = getDb();
  const [row] = await db
    .select({ id: apiTokens.id, userId: apiTokens.userId, dailyCapCredits: apiTokens.dailyCapCredits, lastUsedAt: apiTokens.lastUsedAt })
    .from(apiTokens)
    .where(and(eq(apiTokens.accessHash, sha256(m[1])), isNull(apiTokens.revokedAt), gt(apiTokens.accessExpiresAt, new Date())))
    .limit(1);
  if (!row) return null;
  if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > 5 * 60 * 1000) {
    await db.update(apiTokens).set({ lastUsedAt: new Date() }).where(eq(apiTokens.id, row.id)).catch(() => {});
  }
  return row;
}

/**
 * Credits committed today (UTC) through ANY MCP connection of this user (so several connections
 * cannot multiply the cap): held, captured or completed; failed ones are refunded.
 */
export async function spentTodayCredits(userId) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const [r] = await getDb()
    .select({ total: sql`coalesce(sum(${generations.costCredits}), 0)::int` })
    .from(generations)
    .where(and(eq(generations.userId, userId), sql`${generations.apiTokenId} is not null`, sql`${generations.createdAt} >= ${start}`, sql`${generations.status} <> 'failed'`));
  return Number(r?.total || 0);
}
