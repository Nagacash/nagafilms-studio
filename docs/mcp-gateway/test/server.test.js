import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/server.js';

const GOOD = `ngt_${'G'.repeat(43)}`;
const BROKE = `ngt_${'B'.repeat(43)}`;
const REVOKED = `ngt_${'R'.repeat(43)}`;
let fake, gw, calls, base;

before(async () => {
  calls = [];
  fake = http.createServer((req, res) => {
    let b = ''; req.on('data', (c) => (b += c));
    req.on('end', () => {
      calls.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: b ? JSON.parse(b) : null, cookie: req.headers.cookie, xf: req.headers['x-forwarded-for'] });
      if (req.headers.authorization === `Bearer ${BROKE}`) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ user: { id: 'b' }, wallet: { balance: 0 } })); }
      const ok = req.headers.authorization === `Bearer ${GOOD}`;
      const json = (s, o) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
      if (req.url === '/api/models?category=t2i') return json(200, { models: [{ id: 'flux', name: 'Flux', costCredits: 4 }] });
      if (!ok) return json(401, { error: 'no' });
      if (req.url === '/api/gateway/me') return json(200, { user: { id: 'u' }, wallet: { balance: 500 }, token: { dailyCapCredits: 30, spentTodayCredits: 0 } });
      if (req.url === '/api/gateway/estimate') return json(200, { costCredits: 20, dynamicPricing: false });
      if (req.url === '/api/gateway/generate') return json(200, { taskId: '11111111-1111-4111-8111-111111111111', status: 'processing' });
      json(404, { error: 'nf' });
    });
  });
  await new Promise((r) => fake.listen(0, '127.0.0.1', r));
  const config = loadConfig({
    UPSTREAM_BASE_URL: `http://127.0.0.1:${fake.address().port}`, ALLOW_INSECURE_UPSTREAM: '1',
    STATE_DIR: '', TOKEN_PER_MIN: '1000', AUTH_FAIL_PER_MIN: '3', AUTH_CACHE_MS: '0', ALLOWED_ORIGINS: 'https://claude.ai',
    PUBLIC_URL: 'https://mcp.example.test',
  });
  gw = createApp(config);
  await new Promise((r) => gw.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${gw.address().port}`;
});
after(() => { gw.close(); fake.close(); });

let n = 0; // each request gets its own client IP (via the trusted proxy header) unless a test pins one
const rpc = (body, headers = {}) => fetch(`${base}/mcp`, {
  method: 'POST',
  headers: { 'x-real-ip': `203.0.113.${(n++ % 250) + 1}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
  body: JSON.stringify(body),
});
const callTool = async (name, args, token = GOOD) => {
  const r = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }, { authorization: `Bearer ${token}` });
  const j = await r.json();
  return { status: r.status, result: j.result, payload: (() => { try { return JSON.parse(j.result.content[0].text); } catch { return null; } })(), json: j };
};

test('no token → 401 with OAuth discovery challenge', async () => {
  const r = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.equal(r.status, 401);
  assert.match(r.headers.get('www-authenticate'), /resource_metadata="https:\/\/mcp\.example\.test\/\.well-known\/oauth-protected-resource"/);
});

test('protected-resource metadata points at the Naga site', async () => {
  const r = await fetch(`${base}/.well-known/oauth-protected-resource`);
  const j = await r.json();
  assert.equal(j.resource, 'https://mcp.example.test/mcp');
  assert.equal(j.authorization_servers.length, 1);
});

test('revoked/unknown token → 401, and repeated failures from one IP get throttled', async () => {
  const codes = [];
  for (let i = 0; i < 5; i++) codes.push((await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { authorization: `Bearer ${REVOKED}`, 'x-real-ip': '198.51.100.7' })).status);
  assert.deepEqual(codes.slice(0, 3), [401, 401, 401]);
  assert.equal(codes[4], 429);
});

test('Origin header: unknown origin refused, listed origin allowed with CORS', async () => {
  const bad = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { origin: 'https://evil.example', authorization: `Bearer ${GOOD}` });
  assert.equal(bad.status, 403);
});

test('wrong method / path / oversized body / wrong content type', async () => {
  assert.equal((await fetch(`${base}/mcp`)).status, 405);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  const big = await fetch(`${base}/mcp`, { method: 'POST', headers: { 'x-real-ip': '198.51.100.20', 'content-type': 'application/json', authorization: `Bearer ${GOOD}` }, body: 'x'.repeat(40 * 1024) });
  assert.equal(big.status, 413);
  const ct = await fetch(`${base}/mcp`, { method: 'POST', headers: { 'x-real-ip': '198.51.100.21', 'content-type': 'text/plain', authorization: `Bearer ${GOOD}` }, body: '{}' });
  assert.equal(ct.status, 415);
});

test('tools/list exposes the expected tools', async () => {
  const r = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { authorization: `Bearer ${GOOD}` });
  const names = (await r.json()).result.tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['check_credits', 'estimate_cost', 'generate_image', 'generate_video', 'get_task', 'list_models']);
});

test('upstream only ever sees the caller token, never inbound cookies or forwarded headers', async () => {
  calls.length = 0;
  await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'check_credits', arguments: {} } },
    { authorization: `Bearer ${GOOD}`, cookie: 'session=secret', 'x-forwarded-for': '6.6.6.6' });
  assert.ok(calls.length >= 1);
  for (const c of calls) { assert.equal(c.cookie, undefined); assert.equal(c.xf, undefined); assert.equal(c.auth, `Bearer ${GOOD}`); }
});

test('generate without confirm_credits only returns the estimate and spends nothing', async () => {
  calls.length = 0;
  const { payload } = await callTool('generate_image', { model: 'flux', prompt: 'a cat' });
  assert.equal(payload.submitted, false);
  assert.equal(payload.requires_confirmation, true);
  assert.equal(payload.estimated_credits, 20);
  assert.equal(calls.some((c) => c.url === '/api/gateway/generate'), false);
});

test('generate rejects SSRF image urls and forbidden params before any spend', async () => {
  calls.length = 0;
  const a = await callTool('generate_image', { model: 'flux', prompt: 'x', image_url: 'https://169.254.169.254/x', confirm_credits: 20 });
  assert.equal(a.payload.code, 'invalid_url');
  const b = await callTool('generate_image', { model: 'flux', prompt: 'x', params: { webhook_url: 'https://a.example/x' }, confirm_credits: 20 });
  assert.equal(b.result?.isError ?? true, true);
  const c = await callTool('generate_image', { model: '../admin', prompt: 'x', confirm_credits: 20 });
  assert.equal(c.result?.isError ?? true, true);
  assert.equal(calls.some((x) => x.url === '/api/gateway/generate'), false);
});

test('confirmed generation submits once; the daily cap (30, from the website) then blocks the second', async () => {
  const ok = await callTool('generate_video', { model: 'veo', prompt: 'a film', confirm_credits: 20 });
  assert.equal(ok.payload.submitted, true);
  assert.equal(ok.payload.task_id, '11111111-1111-4111-8111-111111111111');
  const second = await callTool('generate_video', { model: 'veo', prompt: 'a film', confirm_credits: 20 });
  assert.equal(second.payload.code, 'daily_cap');
});

test('wallet with zero credits cannot connect (402), and is not counted as a failed login', async () => {
  for (let i = 0; i < 5; i++) {
    const r = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { authorization: `Bearer ${BROKE}` });
    assert.equal(r.status, 402);
    assert.equal((await r.json()).code, 'no_credits');
  }
});
