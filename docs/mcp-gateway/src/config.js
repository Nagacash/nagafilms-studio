// All tunables come from the environment. Defaults are the conservative choice.
const int = (v, d, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const n = Number.parseInt(v ?? '', 10);
  if (!Number.isFinite(n)) return d;
  return Math.min(max, Math.max(min, n));
};
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

export function loadConfig(env = process.env) {
  const upstream = new URL(env.UPSTREAM_BASE_URL || 'https://www.naga-films.com');
  if (upstream.protocol !== 'https:' && env.ALLOW_INSECURE_UPSTREAM !== '1') {
    throw new Error('UPSTREAM_BASE_URL must be https');
  }
  return {
    host: env.HOST || '127.0.0.1',
    port: int(env.PORT, 4391, 1, 65535),
    upstreamBase: upstream.origin,
    // Public URL of this gateway (used in OAuth discovery) and the OAuth authorization server (the Naga site).
    publicUrl: (env.PUBLIC_URL || 'https://mcp.naga-films.com').replace(/\/$/, ''),
    authServerUrl: (env.AUTH_SERVER_URL || upstream.origin).replace(/\/$/, ''),
    allowInsecureUpstream: env.ALLOW_INSECURE_UPSTREAM === '1',
    // Requests that carry an Origin header (browsers) are refused unless listed here.
    // MCP clients that are not browsers send no Origin, so the default is "none allowed".
    allowedOrigins: list(env.ALLOWED_ORIGINS),
    // Optional Host allow-list, e.g. "mcp.naga-films.com". Empty = skip the check.
    allowedHosts: list(env.ALLOWED_HOSTS).map((h) => h.toLowerCase()),
    trustProxy: env.TRUST_PROXY !== '0',
    maxBodyBytes: int(env.MAX_BODY_BYTES, 32 * 1024, 1024, 1024 * 1024),
    upstreamTimeoutMs: int(env.UPSTREAM_TIMEOUT_MS, 20000, 1000, 60000),
    requestTimeoutMs: int(env.REQUEST_TIMEOUT_MS, 30000, 1000, 120000),
    maxUpstreamBytes: 1024 * 1024,
    // Rate limits
    ipPerMin: int(env.IP_PER_MIN, 120, 1),
    authFailPerMin: int(env.AUTH_FAIL_PER_MIN, 10, 1),
    tokenPerMin: int(env.TOKEN_PER_MIN, 60, 1),
    tokenGenPerHour: int(env.TOKEN_GEN_PER_HOUR, 20, 1),
    tokenConcurrency: int(env.TOKEN_CONCURRENCY, 4, 1),
    // Spend controls (credits). The website enforces its own per-token cap too; the lower one wins.
    dailyCapCredits: int(env.DAILY_CAP_CREDITS, 100000, 0),
    maxSingleCredits: int(env.MAX_SINGLE_CREDITS, 100000, 1),
    authCacheMs: int(env.AUTH_CACHE_MS, 30000, 0, 300000),
    stateDir: env.STATE_DIR || '/data',
  };
}
