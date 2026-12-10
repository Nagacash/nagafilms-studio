import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isPrivateIp, checkAssetUrl, assertPublicAssetUrl } from '../src/security.js';
import { createLimiter } from '../src/ratelimit.js';
import { createSpendTracker } from '../src/spend.js';
import { parseBearer, tokenKey } from '../src/auth.js';

const TOKEN = `ngt_${'A'.repeat(43)}`;

test('parseBearer accepts only well-formed tokens', () => {
  assert.equal(parseBearer(`Bearer ${TOKEN}`), TOKEN);
  for (const bad of [undefined, '', 'Bearer', 'Bearer x', `Basic ${TOKEN}`, `Bearer ${TOKEN}x`, `Bearer ${TOKEN} extra`]) {
    assert.equal(parseBearer(bad), null);
  }
  assert.notEqual(tokenKey(TOKEN), TOKEN);
  assert.equal(tokenKey(TOKEN).length, 32);
});

test('SSRF: private, loopback, link-local, mapped and metadata addresses are blocked', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.0.9', '172.16.5.5', '169.254.169.254', '0.0.0.0', '100.64.0.1',
    '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '64:ff9b::7f00:1', 'garbage']) {
    assert.equal(isPrivateIp(ip), true, ip);
  }
  for (const ip of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) assert.equal(isPrivateIp(ip), false, ip);
});

test('SSRF: URL checks', () => {
  for (const u of ['http://example.com/a.png', 'https://127.0.0.1/a', 'https://[::1]/a', 'https://localhost/a',
    'https://user:pw@example.com/a', 'https://example.com:8443/a', 'https://intranet/a', 'https://x.internal/a',
    'file:///etc/passwd', 'ftp://example.com/a', 'not a url', 'https://169.254.169.254/latest']) {
    assert.equal(checkAssetUrl(u).ok, false, u);
  }
  assert.equal(checkAssetUrl('https://cdn.example.com/a.png').ok, true);
});

test('SSRF: DNS answers are checked (rebinding to a private address is refused)', async () => {
  const priv = async () => [{ address: '10.0.0.5', family: 4 }];
  const mixed = async () => [{ address: '8.8.8.8', family: 4 }, { address: '127.0.0.1', family: 4 }];
  const pub = async () => [{ address: '93.184.216.34', family: 4 }];
  await assert.rejects(assertPublicAssetUrl('https://evil.example.com/a.png', priv), /blocked/);
  await assert.rejects(assertPublicAssetUrl('https://evil.example.com/a.png', mixed), /blocked/);
  assert.match(await assertPublicAssetUrl('https://ok.example.com/a.png', pub), /^https:/);
});

test('rate limiter blocks over the limit and resets after the window', () => {
  let t = 0;
  const l = createLimiter({ limit: 3, windowMs: 1000, now: () => t });
  assert.ok(l.hit('a').ok && l.hit('a').ok && l.hit('a').ok);
  const r = l.hit('a');
  assert.equal(r.ok, false);
  assert.ok(r.retryAfter >= 1);
  assert.ok(l.hit('b').ok, 'other keys unaffected');
  t = 1001;
  assert.ok(l.hit('a').ok);
});

test('spend cap: reserve respects the cap, refund restores, survives restart, resets next UTC day', () => {
  const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'spend-'));
  let t = Date.parse('2026-01-01T10:00:00Z');
  const s = createSpendTracker({ stateDir: dir, now: () => t });
  assert.equal(s.reserve('k', 60, 100), true);
  assert.equal(s.reserve('k', 41, 100), false, 'would exceed');
  assert.equal(s.reserve('k', 40, 100), true);
  assert.equal(s.reserve('k', 1, 100), false);
  assert.equal(s.reserve('k', -5, 100), false, 'negative amounts refused');
  s.refund('k', 40);
  assert.equal(s.spentToday('k'), 60);
  s.flush();
  const again = createSpendTracker({ stateDir: dir, now: () => t });
  assert.equal(again.spentToday('k'), 60, 'persisted');
  assert.equal(fs.statSync(path.join(dir, 'spend.json')).mode & 0o077, 0, 'file is private');
  t = Date.parse('2026-01-02T00:00:01Z');
  assert.equal(again.spentToday('k'), 0);
  fs.rmSync(dir, { recursive: true });
});
