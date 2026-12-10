import { z } from 'zod';
import { getDb, schema } from '@/lib/db';
import { isAllowedRedirectUri, oauthError } from '@/lib/oauth';
import { clientKey, rateLimit, tooMany } from '@/lib/rate-limit';

const body = z.object({
  client_name: z.string().min(1).max(80).default('MCP client'),
  redirect_uris: z.array(z.string().max(512)).min(1).max(5),
});

/** RFC 7591 dynamic client registration. Public clients only (PKCE, no secret). */
export async function POST(request) {
  const limited = rateLimit(`oauth-register:${clientKey(request)}`, { limit: 10, windowMs: 60 * 60 * 1000 });
  if (!limited.ok) return tooMany(limited.retryAfter);

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !parsed.data.redirect_uris.every(isAllowedRedirectUri)) {
    return oauthError('invalid_client_metadata', 'redirect_uris must be https or loopback http URLs');
  }
  const [client] = await getDb()
    .insert(schema.oauthClients)
    .values({ name: parsed.data.client_name, redirectUris: parsed.data.redirect_uris })
    .returning();
  return Response.json(
    {
      client_id: client.id,
      client_name: client.name,
      redirect_uris: client.redirectUris,
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
