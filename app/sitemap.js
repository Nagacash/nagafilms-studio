import { LOCALES, SITE_URL, blogUrl } from '@/lib/blog/config';
import { getAllPosts, getTranslations } from '@/lib/blog/posts';

export default function sitemap() {
  const posts = getAllPosts();
  const latest = posts[0]?.date;
  const blogLangs = Object.fromEntries(LOCALES.map((l) => [l, blogUrl(l)]));

  const entries = [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: { languages: { en: SITE_URL, de: `${SITE_URL}/de`, fr: `${SITE_URL}/fr`, es: `${SITE_URL}/es` } },
    },
    ...['de', 'fr', 'es'].map((l) => ({
      url: `${SITE_URL}/${l}`,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: { en: SITE_URL, de: `${SITE_URL}/de`, fr: `${SITE_URL}/fr`, es: `${SITE_URL}/es` },
      },
    })),
    { url: `${SITE_URL}/blog`, lastModified: latest, changeFrequency: 'weekly', priority: 0.6, alternates: { languages: blogLangs } },
    ...LOCALES.map((l) => ({
      url: blogUrl(l),
      lastModified: posts.find((p) => p.locale === l)?.date,
      changeFrequency: 'weekly',
      priority: 0.7,
      alternates: { languages: blogLangs },
    })),
    ...posts.map((p) => ({
      url: blogUrl(p.locale, p.slug),
      lastModified: p.updated || p.date,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: Object.fromEntries(getTranslations(p).map((t) => [t.locale, blogUrl(t.locale, t.slug)])),
      },
    })),
    { url: `${SITE_URL}/resources`, changeFrequency: 'monthly', priority: 0.7 },
    ...['/terms', '/policy', '/impressum'].map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'yearly', priority: 0.2 })),
  ];
  return entries;
}
