// NextAuth redirect callback. Without it, NextAuth sends every relative or
// same-site callbackUrl to AUTH_URL, which is the *.vercel.app alias, so
// signing out on naga-films.com lands on the Vercel address.
// Only URLs on our own origins are followed; anything else falls back to baseUrl.

const PUBLIC_ORIGINS = ['https://www.naga-films.com', 'https://naga-films.com'];

function originOf(value) {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function resolveAuthRedirect({ url, baseUrl, env = process.env }) {
  const allowed = new Set(
    [env.NEXT_PUBLIC_APP_URL, env.AUTH_URL, baseUrl, ...PUBLIC_ORIGINS]
      .map(originOf)
      .filter(Boolean),
  );

  if (typeof url !== 'string' || !url) return baseUrl;
  if (url.startsWith('/') && !url.startsWith('//')) return new URL(url, baseUrl).toString();

  const origin = originOf(url);
  if (origin && allowed.has(origin)) return url;
  return baseUrl;
}
