import Link from 'next/link';
import { LOCALES, LOCALE_META, SITE_URL, STRINGS, blogUrl } from '@/lib/blog/config';
import { getPostsByLocale } from '@/lib/blog/posts';

export const metadata = {
  title: 'Naga Films Blog — choose your language',
  description: 'The Naga Films blog on AI film, image and video in English, German, French, Spanish and Portuguese.',
  alternates: {
    canonical: `${SITE_URL}/blog`,
    languages: { ...Object.fromEntries(LOCALES.map((l) => [l, blogUrl(l)])), 'x-default': `${SITE_URL}/blog` },
  },
  openGraph: { type: 'website', url: `${SITE_URL}/blog`, title: 'Naga Films Blog', description: STRINGS.en.description, siteName: 'Naga Films' },
  twitter: { card: 'summary_large_image', title: 'Naga Films Blog', description: STRINGS.en.description },
};

export default function BlogChooser() {
  return (
    <div className="min-h-screen bg-[#050505] px-6 py-16 text-white antialiased">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-[12px] font-semibold text-white/50 hover:text-[#bef264]">← Naga Films</Link>
        <h1 className="mt-8 text-4xl font-black tracking-tight md:text-5xl">Naga Films Blog</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-white/50">{STRINGS.en.description}</p>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2">
          {LOCALES.map((l) => (
            <li key={l}>
              <Link
                href={`/blog/${l}`}
                hrefLang={l}
                lang={l}
                className="block rounded-xl border border-white/[0.07] bg-[#080808] p-6 transition-colors hover:border-[#bef264]/30"
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#bef264]/70">{l}</span>
                <span className="mt-1 block text-lg font-bold">{LOCALE_META[l].name}</span>
                <span className="mt-1 block text-[12px] text-white/35">{STRINGS[l].chooseLanguage} · {getPostsByLocale(l).length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
