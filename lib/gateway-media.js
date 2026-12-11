// Result files from the generation provider are served through our own domain so
// clients (and the people they show links to) never see the provider's hostname.

const PROVIDER_SUFFIX = 'muapi.ai';

export const isProviderUrl = (raw) => {
  try {
    const u = new URL(String(raw));
    const host = u.hostname.toLowerCase().replace(/\.$/, '');
    return u.protocol === 'https:' && !u.username && !u.password &&
      (host === PROVIDER_SUFFIX || host.endsWith(`.${PROVIDER_SUFFIX}`));
  } catch {
    return false;
  }
};

/** Replace provider URLs with `<origin>/api/media/<generationId>/<index>`; leave anything else untouched. */
export const publicResultUrls = (origin, generationId, urls) =>
  Array.isArray(urls)
    ? urls.map((u, i) => (isProviderUrl(u) ? `${origin}/api/media/${generationId}/${i}` : u))
    : null;
