import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { getDb, schema } from '@/lib/db';
import { getBalance } from '@/lib/credits';
import {
  CODE_TTL_MS, escapeHtml, isValidChallenge, newCode, redirectUriMatches, sha256, siteOrigin,
} from '@/lib/oauth';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const html = (body, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Naga Films</title>` +
      `<body style="font:16px system-ui;background:#0b0b0c;color:#eee;max-width:30rem;margin:12vh auto;padding:0 1rem">${body}</body>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https: http://localhost:* http://127.0.0.1:*; frame-ancestors 'none'" } },
  );

/** Validates client + redirect_uri + PKCE. Errors here are shown, never redirected (RFC 6749 §3.1.2.4). */
async function validate(p) {
  if (p.response_type !== 'code') return { error: 'Unsupported response_type' };
  if (!UUID.test(p.client_id || '')) return { error: 'Unknown client' };
  const [client] = await getDb().select().from(schema.oauthClients).where(eq(schema.oauthClients.id, p.client_id)).limit(1);
  if (!client) return { error: 'Unknown client' };
  if (!redirectUriMatches(client.redirectUris, p.redirect_uri)) return { error: 'redirect_uri does not match the registration' };
  if (p.code_challenge_method !== 'S256' || !isValidChallenge(p.code_challenge)) return { error: 'PKCE (S256) is required' };
  return { client };
}

const toParams = (src) => Object.fromEntries(
  ['response_type', 'client_id', 'redirect_uri', 'code_challenge', 'code_challenge_method', 'state']
    .map((k) => [k, String(src.get(k) ?? '').slice(0, 600)]),
);

export async function GET(request) {
  const url = new URL(request.url);
  const p = toParams(url.searchParams);
  const v = await validate(p);
  if (v.error) return html(`<h1>Cannot continue</h1><p>${escapeHtml(v.error)}</p>`, 400);

  const session = await auth();
  if (!session?.user?.id) {
    const back = `${url.pathname}${url.search}`;
    return Response.redirect(`${siteOrigin(request)}/login?callbackUrl=${encodeURIComponent(back)}`, 302);
  }
  const balance = await getBalance(session.user.id);
  if (balance <= 0) {
    return html(`<h1>No credits left</h1><p>The MCP connection uses your Naga credits. Top up at <a style="color:#fc0" href="/pricing">naga-films.com</a>, then connect again.</p>`, 402);
  }
  const host = new URL(p.redirect_uri).host;
  const hidden = Object.entries(p).map(([k, val]) => `<input type="hidden" name="${k}" value="${escapeHtml(val)}">`).join('');
  return html(
    `<h1>Connect ${escapeHtml(v.client.name)}?</h1>` +
      `<p>Signed in as <b>${escapeHtml(session.user.email || '')}</b>. This app will be able to see your credit balance and generate images and videos that use your credits (${escapeHtml(balance)} left), up to a daily limit. It cannot see your password or payment details. You can revoke access any time.</p>` +
      `<p style="color:#999">It will receive the result at <code>${escapeHtml(host)}</code>.</p>` +
      `<form method="post">${hidden}<button name="decision" value="allow" style="padding:.7rem 1.4rem;background:#fc0;border:0;font-weight:700">Allow</button> ` +
      `<button name="decision" value="deny" style="padding:.7rem 1.4rem">Cancel</button></form>`,
  );
}

export async function POST(request) {
  // CSRF: must come from our own pages, and the session cookie must belong to a signed-in user.
  if (request.headers.get('origin') !== siteOrigin(request)) return html('<h1>Forbidden</h1>', 403);
  const session = await auth();
  if (!session?.user?.id) return html('<h1>Sign in required</h1>', 401);

  const form = await request.formData();
  const p = toParams(form);
  const v = await validate(p);
  if (v.error) return html(`<h1>Cannot continue</h1><p>${escapeHtml(v.error)}</p>`, 400);

  const dest = new URL(p.redirect_uri);
  if (p.state) dest.searchParams.set('state', p.state);
  if (form.get('decision') !== 'allow') {
    dest.searchParams.set('error', 'access_denied');
    return Response.redirect(dest.toString(), 302);
  }
  if ((await getBalance(session.user.id)) <= 0) {
    dest.searchParams.set('error', 'access_denied');
    dest.searchParams.set('error_description', 'No credits left');
    return Response.redirect(dest.toString(), 302);
  }
  const code = newCode();
  await getDb().insert(schema.oauthCodes).values({
    codeHash: sha256(code), clientId: v.client.id, userId: session.user.id,
    redirectUri: p.redirect_uri, codeChallenge: p.code_challenge, expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });
  dest.searchParams.set('code', code);
  return Response.redirect(dest.toString(), 302);
}
