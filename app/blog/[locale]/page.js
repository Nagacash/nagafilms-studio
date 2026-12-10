import { notFound } from 'next/navigation';
import BlogShell from '@/components/blog/BlogShell';
import PostCard from '@/components/blog/PostCard';
import { LOCALES, LOCALE_META, SITE_URL, STRINGS, blogUrl, isLocale } from '@/lib/blog/config';
import { getPostsByLocale } from '@/lib/blog/posts';

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = STRINGS[locale];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: blogUrl(locale),
      languages: { ...Object.fromEntries(LOCALES.map((l) => [l, blogUrl(l)])), 'x-default': `${SITE_URL}/blog` },
    },
    openGraph: {
      type: 'website',
      url: blogUrl(locale),
      title: t.title,
      description: t.description,
      siteName: 'Naga Films',
      locale: LOCALE_META[locale].og,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].og),
      images: [`${SITE_URL}/assets/a93d164450bb4867af3a4af58d3c1470.png`],
    },
    twitter: { card: 'summary_large_image', title: t.title, description: t.description },
  };
}

export default async function BlogIndex({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = STRINGS[locale];
  const posts = getPostsByLocale(locale);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t.title,
    description: t.description,
    url: blogUrl(locale),
    inLanguage: locale,
    publisher: { '@type': 'Organization', name: 'Naga Films', url: SITE_URL },
  };
  return (
    <BlogShell locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <h1 className="text-4xl font-black tracking-tight md:text-5xl">{t.heading}</h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/50">{t.intro}</p>
      {posts.length ? (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {posts.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      ) : (
        <p className="mt-12 text-white/40">{t.noPosts}</p>
      )}
    </BlogShell>
  );
}
