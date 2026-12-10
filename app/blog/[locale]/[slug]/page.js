import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogShell from '@/components/blog/BlogShell';
import ShareButtons from '@/components/blog/ShareButtons';
import {
  LOCALES, LOCALE_META, LOGO_URL, SITE_URL, STRINGS, blogPath, blogUrl, formatDate, isLocale,
} from '@/lib/blog/config';
import { getAllPosts, getPost, getTranslations, renderPostHtml } from '@/lib/blog/posts';

export const dynamicParams = false;
export const generateStaticParams = () => getAllPosts().map((p) => ({ locale: p.locale, slug: p.slug }));

const abs = (u) => (/^https?:\/\//.test(u) ? u : `${SITE_URL}${u}`);

function alternates(post) {
  const tr = getTranslations(post);
  const languages = Object.fromEntries(tr.map((p) => [p.locale, blogUrl(p.locale, p.slug)]));
  const def = tr.find((p) => p.locale === 'en') || tr[0];
  languages['x-default'] = blogUrl(def.locale, def.slug);
  return { tr, languages };
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const post = isLocale(locale) && getPost(locale, slug);
  if (!post) return {};
  const { tr, languages } = alternates(post);
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: blogUrl(locale, slug), languages },
    openGraph: {
      type: 'article',
      url: blogUrl(locale, slug),
      title: post.title,
      description: post.description,
      siteName: 'Naga Films',
      locale: LOCALE_META[locale].og,
      alternateLocale: tr.filter((p) => p.locale !== locale).map((p) => LOCALE_META[p.locale].og),
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      tags: post.tags,
      images: [{ url: abs(post.cover), alt: post.coverAlt || post.title }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description, images: [abs(post.cover)] },
  };
}

export default async function PostPage({ params }) {
  const { locale, slug } = await params;
  const post = isLocale(locale) && getPost(locale, slug);
  if (!post) notFound();
  const t = STRINGS[locale];
  const { tr } = alternates(post);
  const switchTo = Object.fromEntries(tr.map((p) => [p.locale, blogPath(p.locale, p.slug)]));

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description,
      image: [abs(post.cover)],
      datePublished: post.date,
      dateModified: post.updated || post.date,
      inLanguage: locale,
      keywords: post.tags.join(', '),
      mainEntityOfPage: { '@type': 'WebPage', '@id': blogUrl(locale, slug) },
      author: { '@type': 'Organization', name: 'Naga Films', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'Naga Films', url: SITE_URL, logo: { '@type': 'ImageObject', url: LOGO_URL } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Naga Films', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: t.blog, item: blogUrl(locale) },
        { '@type': 'ListItem', position: 3, name: post.title, item: blogUrl(locale, slug) },
      ],
    },
  ];

  return (
    <BlogShell locale={locale} switchTo={switchTo}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <article className="mx-auto max-w-2xl">
        <Link href={blogPath(locale)} className="text-[12px] font-semibold text-white/50 hover:text-[#bef264]">← {t.back}</Link>
        <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight md:text-4xl">{post.title}</h1>
        <p className="mt-3 text-[12px] uppercase tracking-wider text-white/35">
          {t.published} <time dateTime={post.date}>{formatDate(post.date, locale)}</time> · {post.readingMinutes} {t.minRead}
        </p>
        <img src={post.cover} alt={post.coverAlt || ''} className="mt-8 aspect-[16/9] w-full rounded-xl object-cover" />
        <div className="blog-prose mt-8" dangerouslySetInnerHTML={{ __html: renderPostHtml(post) }} />
        {post.tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-white/50">{tag}</li>
            ))}
          </ul>
        )}
        <ShareButtons
          url={blogUrl(locale, slug)}
          title={post.title}
          labels={{ share: t.share, copyLink: t.copyLink, copied: t.copied, email: t.email }}
        />
        <aside className="mt-12 rounded-xl border border-[#bef264]/20 bg-[#bef264]/[0.04] p-6">
          <h2 className="text-lg font-bold">{t.ctaTitle}</h2>
          <p className="mt-2 text-[14px] text-white/55">{t.ctaBody}</p>
          <Link href="/signup" className="mt-5 inline-flex rounded-xl bg-[#bef264] px-5 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]">
            {t.ctaButton} →
          </Link>
        </aside>
      </article>
    </BlogShell>
  );
}
