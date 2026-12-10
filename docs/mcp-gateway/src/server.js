import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { loadConfig } from './config.js';
import { createLimiter } from './ratelimit.js';
import { createSpendTracker } from './spend.js';
import { createUpstream } from './upstream.js';
import { createAuthenticator, parseBearer, AuthError } from './auth.js';
import { isPrivateIp } from './security.js';
import { registerTools } from './tools.js';

// Structured logs. Only ids, status and timings: never headers, bodies, prompts or tokens.
const log = (event, f = {}) => console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...f }));

function send(res, status, obj, headers = {}) {
  const body = obj === undefined ? '' : JSON.stringify(obj);
  res.writeHead(status, {
    'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body), ...headers,
  });
  res.end(body);
}
const rpcError = (res, status, message, headers) =>
  send(res, status, { jsonrpc: '2.0', error: { code: -32000, message }, id: null }, headers);

function readBody(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > max) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(Object.assign(new Error('bad json'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

export function createApp(config = loadConfig(), deps = {}) {
  const upstream = deps.upstream || createUpstream(config);
  const spend = deps.spend || createSpendTracker({ stateDir: config.stateDir });
  const authenticate = deps.authenticate || createAuthenticator({ upstream, config });
  const ipLimiter = createLimiter({ limit: config.ipPerMin, windowMs: 60_000 });
  const authFailLimiter = createLimiter({ limit: config.authFailPerMin, windowMs: 60_000 });
  const tokenLimiter = createLimiter({ limit: config.tokenPerMin, windowMs: 60_000 });
  const genLimiter = createLimiter({ limit: config.tokenGenPerHour, windowMs: 3_600_000 });
  const inflight = new Map();
  const challenge = `Bearer resource_metadata="${config.publicUrl}/.well-known/oauth-protected-resource"`;

  const clientIp = (req) => {
    const sock = req.socket.remoteAddress || '';
    const direct = sock.replace(/^::ffff:/, '');
    // Only believe X-Real-IP when the connection comes from the local reverse proxy.
    if (config.trustProxy && (isPrivateIp(direct))) {
      const real = String(req.headers['x-real-ip'] || '').trim();
      if (real && real.length < 64) return real;
    }
    return direct;
  };

  const server = http.createServer(async (req, res) => {
    const started = Date.now();
    const requestId = crypto.randomUUID();
    const ip = clientIp(req);
    let principal = null;
    let tool;
    res.on('finish', () => log('request', {
      id: requestId, ip, status: res.statusCode, ms: Date.now() - started,
      token: principal ? principal.key.slice(0, 8) : undefined, tool,
    }));
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/healthz' && req.method === 'GET') return send(res, 200, { ok: true });
      // OAuth discovery (RFC 9728): tells MCP clients to sign users in at the Naga site.
      if (req.method === 'GET' && url.pathname.startsWith('/.well-known/oauth-protected-resource')) {
        return send(res, 200, {
          resource: `${config.publicUrl}/mcp`, authorization_servers: [config.authServerUrl],
          bearer_methods_supported: ['header'], resource_name: 'Naga Films',
        }, { 'cache-control': 'public, max-age=300' });
      }
      if (url.pathname !== '/mcp') return send(res, 404, { error: 'Not found' });

      if (config.allowedHosts.length) {
        const host = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
        if (!config.allowedHosts.includes(host)) return send(res, 403, { error: 'Host not allowed' });
      }
      const origin = req.headers.origin;
      const corsHeaders = {};
      if (origin !== undefined) {
        if (!config.allowedOrigins.includes(origin)) return send(res, 403, { error: 'Origin not allowed' });
        Object.assign(corsHeaders, {
          'access-control-allow-origin': origin, vary: 'Origin',
          'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version, mcp-session-id',
          'access-control-allow-methods': 'POST, OPTIONS',
        });
      }
      if (req.method === 'OPTIONS') return send(res, 204, undefined, corsHeaders);
      if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' }, { allow: 'POST, OPTIONS', ...corsHeaders });

      const ipHit = ipLimiter.hit(ip);
      if (!ipHit.ok) return send(res, 429, { error: 'Too many requests' }, { 'retry-after': String(ipHit.retryAfter), ...corsHeaders });
      if (authFailLimiter.blocked(ip)) return send(res, 429, { error: 'Too many failed attempts' }, { 'retry-after': '60', ...corsHeaders });

      // Authenticate before reading the body.
      const token = parseBearer(req.headers.authorization);
      if (!token) {
        authFailLimiter.hit(ip);
        return send(res, 401, { error: 'Bearer token required' }, { 'www-authenticate': challenge, ...corsHeaders });
      }
      try { principal = await authenticate(token, requestId); }
      catch (err) {
        if (err instanceof AuthError && err.status === 401) {
          authFailLimiter.hit(ip);
          return send(res, 401, { error: err.message }, { 'www-authenticate': challenge, ...corsHeaders });
        }
        if (err instanceof AuthError && err.status === 402) return send(res, 402, { error: err.message, code: 'no_credits' }, corsHeaders);
        return send(res, 503, { error: 'Authentication service unavailable' }, corsHeaders);
      }

      const tl = tokenLimiter.hit(principal.key);
      if (!tl.ok) return send(res, 429, { error: 'Rate limit exceeded' }, { 'retry-after': String(tl.retryAfter), ...corsHeaders });
      if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Content-Type must be application/json' }, corsHeaders);
      const declared = Number(req.headers['content-length']);
      if (declared > config.maxBodyBytes) return send(res, 413, { error: 'Body too large' }, corsHeaders);
      if ((inflight.get(principal.key) || 0) >= config.tokenConcurrency) return send(res, 429, { error: 'Too many concurrent requests' }, { 'retry-after': '1', ...corsHeaders });

      let body;
      try { body = await readBody(req, config.maxBodyBytes); }
      catch (err) { return send(res, err.status || 400, { error: err.status === 413 ? 'Body too large' : 'Invalid JSON' }, corsHeaders); }
      if (body?.method === 'tools/call') tool = String(body.params?.name || '').slice(0, 40);

      inflight.set(principal.key, (inflight.get(principal.key) || 0) + 1);
      const mcp = new McpServer({ name: 'naga-films', version: '0.1.0' });
      registerTools(mcp, { principal, upstream, spend, genLimiter, config, requestId });
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      res.on('close', () => {
        inflight.set(principal.key, Math.max(0, (inflight.get(principal.key) || 1) - 1));
        transport.close().catch(() => {}); mcp.close().catch(() => {});
      });
      for (const [k, v] of Object.entries(corsHeaders)) res.setHeader(k, v);
      res.setHeader('cache-control', 'no-store');
      res.setHeader('x-content-type-options', 'nosniff');
      await mcp.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (err) {
      log('error', { id: requestId, message: String(err?.message || err).slice(0, 200) });
      if (!res.headersSent) rpcError(res, 500, 'Internal error');
    }
  });

  server.headersTimeout = 10_000;
  server.requestTimeout = config.requestTimeoutMs;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 50;
  server.on('clientError', (_e, socket) => socket.destroy());
  server.on('close', () => { spend.flush?.(); upstream.close?.(); });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const config = loadConfig();
  const server = createApp(config);
  server.listen(config.port, config.host, () => log('listening', { host: config.host, port: config.port }));
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
}
