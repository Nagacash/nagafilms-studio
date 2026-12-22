import crypto from 'node:crypto';

export const ACCESS_TTL_MS = 60 * 60 * 1000; // 1 hour
export const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const CODE_TTL_MS = 5 * 60 * 1000;
export const DEFAULT_DAILY_CAP_CREDITS = Number(process.env.MCP_DEFAULT_DAILY_CAP || 100);

export const sha256 = (v) => crypto.createHash('sha256').update(String(v)).digest('hex');

export const MIN_DAILY_CAP = 10;
export const MAX_DAILY_CAP = 100000;
/** The daily limit a user typed on the consent screen. Anything unreadable falls back to the default. */
export const parseDailyCap = (v) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(MAX_DAILY_CAP, Math.max(MIN_DAILY_CAP, n)) : DEFAULT_DAILY_CAP_CREDITS;
};

/** 32 random bytes, base64url. Access tokens are ngt_ + 43 chars (the gateway checks this shape). */
export const newSecret = (prefix = '') => `${prefix}${crypto.randomBytes(32).toString('base64url')}`;
export const newAccessToken = () => newSecret('ngt_');
export const newRefreshToken = () => newSecret('ngr_');
export const newCode = () => newSecret('ngc_');

/** RFC 7636, S256 only. */
export function verifyPkce(verifier, challenge) {
  if (typeof verifier !== 'string' || !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return false;
  if (typeof challenge !== 'string') return false;
  const expected = crypto.createHash('sha256').update(verifier).digest('base64url');
  const a = Buffer.from(expected);
  const b = Buffer.from(challenge);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const isValidChallenge = (c) => typeof c === 'string' && /^[A-Za-z0-9_-]{43}$/.test(c);

/** https anywhere, or http on loopback (native clients such as Claude Code). No fragments, no credentials. */
export function isAllowedRedirectUri(raw) {
  let u;
  try { u = new URL(String(raw)); } catch { return false; }
  if (u.hash || u.username || u.password || String(raw).length > 512) return false;
  if (u.protocol === 'https:') return true;
  return u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
}

export const redirectUriMatches = (registered, given) =>
  Array.isArray(registered) && registered.includes(given);

export const oauthError = (error, description, status = 400) =>
  Response.json({ error, error_description: description }, { status, headers: { 'Cache-Control': 'no-store', Pragma: 'no-cache' } });

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Requests that arrive on the production domain always get that domain as issuer, even if
// AUTH_URL / NEXT_PUBLIC_SITE_URL point at the *.vercel.app alias (OAuth clients reject an
// issuer that differs from the host they discovered it on).
const CANONICAL_HOST = 'www.naga-films.com';

export const siteOrigin = (request) => {
  const origin = new URL(request.url).origin;
  if (new URL(origin).hostname === CANONICAL_HOST) return origin;
  return (process.env.NEXT_PUBLIC_SITE_URL || process.env.AUTH_URL || origin).replace(/\/$/, '');
};
