import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyPkce, isAllowedRedirectUri, newAccessToken, sha256, escapeHtml, isValidChallenge, parseDailyCap } from './oauth.js';

test('PKCE S256 verifies only the matching verifier', () => {
  const verifier = crypto.randomBytes(40).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  assert.equal(isValidChallenge(challenge), true);
  assert.equal(verifyPkce(verifier, challenge), true);
  assert.equal(verifyPkce(`${verifier}x`, challenge), false);
  assert.equal(verifyPkce('short', challenge), false);
  assert.equal(verifyPkce(verifier, undefined), false);
});

test('redirect URIs: https or loopback http only', () => {
  assert.equal(isAllowedRedirectUri('https://claude.ai/api/mcp/auth_callback'), true);
  assert.equal(isAllowedRedirectUri('http://localhost:33418/callback'), true);
  assert.equal(isAllowedRedirectUri('http://127.0.0.1:5000/cb'), true);
  for (const bad of ['http://evil.example/cb', 'javascript:alert(1)', 'https://a.example/cb#x', 'https://u:p@a.example/cb', 'nope', 'file:///x']) {
    assert.equal(isAllowedRedirectUri(bad), false, bad);
  }
});

test('access tokens match the shape the gateway accepts and hash is stable', () => {
  const t = newAccessToken();
  assert.match(t, /^ngt_[A-Za-z0-9_-]{43}$/);
  assert.equal(sha256(t), sha256(t));
  assert.notEqual(sha256(t), t);
});

test('escapeHtml neutralises markup', () => {
  assert.equal(escapeHtml('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
});

test('daily limit: user value is kept, clamped, or defaulted', () => {
  assert.equal(parseDailyCap('2000'), 2000);
  assert.equal(parseDailyCap('1'), 10);
  assert.equal(parseDailyCap('99999999'), 100000);
  for (const bad of ['', null, 'lots']) assert.equal(parseDailyCap(bad), 100);
});
