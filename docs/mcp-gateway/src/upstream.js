import http from 'node:http';
import https from 'node:https';
import { safeLookup } from './security.js';

/**
 * The only outbound path of the gateway: fixed host (UPSTREAM_BASE_URL), no redirects,
 * connect-time address check, response size and time limits. Only an Authorization header
 * built from the caller's token is sent; nothing else from the inbound request is forwarded.
 */
export function createUpstream(config) {
  const base = new URL(config.upstreamBase);
  const mod = base.protocol === 'https:' ? https : http;
  const agent = new mod.Agent({ keepAlive: true, maxSockets: 32 });

  function call(method, pathAndQuery, { token, body, requestId } = {}) {
    return new Promise((resolve, reject) => {
      const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
      const headers = { accept: 'application/json', 'user-agent': 'naga-mcp-gateway/0.1' };
      if (token) headers.authorization = `Bearer ${token}`;
      if (requestId) headers['x-request-id'] = requestId;
      if (payload) { headers['content-type'] = 'application/json'; headers['content-length'] = payload.length; }
      const req = mod.request(
        {
          protocol: base.protocol, hostname: base.hostname, port: base.port || undefined,
          method, path: pathAndQuery, headers, agent, timeout: config.upstreamTimeoutMs,
          lookup: config.allowInsecureUpstream ? undefined : safeLookup,
        },
        (res) => {
          const chunks = []; let size = 0;
          res.on('data', (c) => {
            size += c.length;
            if (size > config.maxUpstreamBytes) { req.destroy(new Error('Upstream response too large')); return; }
            chunks.push(c);
          });
          res.on('end', () => {
            let json = null;
            try { json = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* non-JSON error page */ }
            resolve({ status: res.statusCode, json });
          });
          res.on('error', reject);
        },
      );
      req.on('timeout', () => req.destroy(new Error('Upstream timeout')));
      req.on('error', reject);
      if (payload) req.write(payload);
      req.end();
    });
  }
  return { call, close: () => agent.destroy() };
}
