import crypto from 'node:crypto';

// Naga API tokens look like ngt_<43 base64url chars> (32 random bytes). Anything else is rejected
// before any upstream call, so garbage cannot be used to make the gateway hit the website.
export const TOKEN_RE = /^ngt_[A-Za-z0-9_-]{43}$/;

export function parseBearer(header) {
  if (typeof header !== 'string') return null;
  const m = header.match(/^Bearer ([^\s]+)$/i);
  return m && TOKEN_RE.test(m[1]) ? m[1] : null;
}

/** Stable non-reversible id for rate limits, spend counters and logs. Never log the token itself. */
export const tokenKey = (token) => crypto.createHash('sha256').update(token).digest('hex').slice(0, 32);

export class AuthError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/**
 * Validates a token by asking the website (which holds the hashed tokens). Positive results are
 * cached briefly, so a revoked token can keep working for up to authCacheMs.
 */
export function createAuthenticator({ upstream, config, now = Date.now }) {
  const cache = new Map();
  return async function authenticate(token, requestId) {
    const key = tokenKey(token);
    const hit = cache.get(key);
    if (hit && hit.exp > now()) return hit.principal;
    cache.delete(key);

    let res;
    try { res = await upstream.call('GET', '/api/gateway/me', { token, requestId }); }
    catch { throw new AuthError(503, 'Authentication service unavailable'); }
    if (res.status === 401 || res.status === 403) throw new AuthError(401, 'Invalid or revoked token');
    if (res.status !== 200 || !res.json?.user) throw new AuthError(503, 'Authentication service unavailable');

    // Connection is tied to the user's credits: an empty wallet cannot connect or continue.
    if (!(Number(res.json.wallet?.balance) > 0)) throw new AuthError(402, 'No credits left in your Naga wallet. Top up at naga-films.com to use the MCP server.');

    const principal = {
      key,
      token,
      balance: Number(res.json.wallet?.balance ?? 0),
      // Cap reported by the website for this token; the lower of it and the gateway default applies.
      dailyCap: Math.min(config.dailyCapCredits, Number(res.json.token?.dailyCapCredits ?? Infinity)),
    };
    if (cache.size > 5000) cache.clear();
    cache.set(key, { principal, exp: now() + config.authCacheMs });
    return principal;
  };
}
