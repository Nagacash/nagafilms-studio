import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { getBalance } from '@/lib/credits';
import {
  ACCESS_TTL_MS, DEFAULT_DAILY_CAP_CREDITS, REFRESH_TTL_MS, newAccessToken, newRefreshToken, oauthError, sha256, verifyPkce,
} from '@/lib/oauth';
import { clientKey, rateLimit, tooMany } from '@/lib/rate-limit';

const { oauthCodes, apiTokens, oauthClients } = schema;
const noStore = { 'Cache-Control': 'no-store', Pragma: 'no-cache' };

const tokenResponse = (access, refresh) =>
  Response.json({ access_token: access, token_type: 'Bearer', expires_in: ACCESS_TTL_MS / 1000, refresh_token: refresh }, { headers: noStore });

export async function POST(request) {
  const limited = rateLimit(`oauth-token:${clientKey(request)}`, { limit: 60, windowMs: 15 * 60 * 1000 });
  if (!limited.ok) return tooMany(limited.retryAfter);

  const f = await request.formData().catch(() => null);
  if (!f) return oauthError('invalid_request', 'form-encoded body required');
  const get = (k) => String(f.get(k) ?? '');
  const db = getDb();
  const access = newAccessToken();
  const refresh = newRefreshToken();
  const now = Date.now();

  if (get('grant_type') === 'authorization_code') {
    // Burn the code first (atomic, single use), then check everything else.
    const [code] = await db
      .update(oauthCodes)
      .set({ usedAt: new Date() })
      .where(and(eq(oauthCodes.codeHash, sha256(get('code'))), isNull(oauthCodes.usedAt), gt(oauthCodes.expiresAt, new Date())))
      .returning();
    if (!code || code.clientId !== get('client_id') || code.redirectUri !== get('redirect_uri') || !verifyPkce(get('code_verifier'), code.codeChallenge)) {
      return oauthError('invalid_grant', 'Invalid, expired or already used code');
    }
    if ((await getBalance(code.userId)) <= 0) return oauthError('access_denied', 'No credits left in your Naga wallet');
    const [client] = await db.select().from(oauthClients).where(eq(oauthClients.id, code.clientId)).limit(1);
    await db.insert(apiTokens).values({
      userId: code.userId, clientId: code.clientId, label: client?.name || null,
      accessHash: sha256(access), refreshHash: sha256(refresh),
      accessExpiresAt: new Date(now + ACCESS_TTL_MS), refreshExpiresAt: new Date(now + REFRESH_TTL_MS),
      dailyCapCredits: DEFAULT_DAILY_CAP_CREDITS,
    });
    return tokenResponse(access, refresh);
  }

  if (get('grant_type') === 'refresh_token') {
    // Rotation: the old refresh token stops working the moment this succeeds.
    const [row] = await db
      .update(apiTokens)
      .set({
        accessHash: sha256(access), refreshHash: sha256(refresh),
        accessExpiresAt: new Date(now + ACCESS_TTL_MS), refreshExpiresAt: new Date(now + REFRESH_TTL_MS),
      })
      .where(and(
        eq(apiTokens.refreshHash, sha256(get('refresh_token'))), eq(apiTokens.clientId, sql`${get('client_id')}::uuid`),
        isNull(apiTokens.revokedAt), gt(apiTokens.refreshExpiresAt, new Date()),
      ))
      .returning();
    if (!row) return oauthError('invalid_grant', 'Invalid or expired refresh token');
    if ((await getBalance(row.userId)) <= 0) return oauthError('access_denied', 'No credits left in your Naga wallet');
    return tokenResponse(access, refresh);
  }
  return oauthError('unsupported_grant_type', 'authorization_code or refresh_token');
}
