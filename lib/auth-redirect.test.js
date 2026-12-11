import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAuthRedirect } from './auth-redirect.js';

const env = { NEXT_PUBLIC_APP_URL: 'https://www.naga-films.com', AUTH_URL: 'https://nagafilms-studio.vercel.app' };
const baseUrl = 'https://nagafilms-studio.vercel.app';

test('absolute URL on the public domain is kept (sign-out from naga-films.com)', () => {
  assert.equal(
    resolveAuthRedirect({ url: 'https://www.naga-films.com/', baseUrl, env }),
    'https://www.naga-films.com/',
  );
  assert.equal(
    resolveAuthRedirect({ url: 'https://naga-films.com/login', baseUrl, env }),
    'https://naga-films.com/login',
  );
});

test('relative path resolves against baseUrl (existing behaviour)', () => {
  assert.equal(resolveAuthRedirect({ url: '/studio', baseUrl, env }), 'https://nagafilms-studio.vercel.app/studio');
});

test('protocol-relative and foreign URLs fall back to baseUrl', () => {
  assert.equal(resolveAuthRedirect({ url: '//evil.example', baseUrl, env }), baseUrl);
  assert.equal(resolveAuthRedirect({ url: 'https://evil.example/', baseUrl, env }), baseUrl);
  assert.equal(resolveAuthRedirect({ url: 'javascript:alert(1)', baseUrl, env }), baseUrl);
  assert.equal(resolveAuthRedirect({ url: '', baseUrl, env }), baseUrl);
});

test('localhost dev origin is allowed when it is the configured app URL', () => {
  const devEnv = { NEXT_PUBLIC_APP_URL: 'http://localhost:3000' };
  assert.equal(
    resolveAuthRedirect({ url: 'http://localhost:3000/', baseUrl: 'http://localhost:3000', env: devEnv }),
    'http://localhost:3000/',
  );
});
