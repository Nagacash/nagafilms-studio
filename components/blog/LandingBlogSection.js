'use client';

import Link from 'next/link';
import useBlogLocale from './useBlogLocale';
import { STRINGS, formatDate } from '@/lib/blog/config';

/** postsByLocale: { [locale]: [{ title, description, href, cover, date }] } — chosen client-side by browser language. */
export default function LandingBlogSection({ postsByLocale }) {
  const locale = useBlogLocale();
  const t = STRINGS[locale];
  const posts = postsByLocale[locale]?.length ? postsByLocale[locale] : postsByLocale.en || [];
  if (!posts.length) return null;
  return (
    <section id="blog" className="relative z-10 border-t border-white/[0.06] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">{t.blog}</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.heading}</h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">{t.intro}</p>
          </div>
          <Link
            href={`/blog/${locale}`}
            className="inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[13px] font-semibold text-[#bef264] transition-colors hover:bg-[#bef264]/20"
          >
            {t.allPosts} →
          </Link>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group overflow-hidden rounded-xl border border-white/[0.07] bg-[#080808] transition-colors hover:border-[#bef264]/20"
            >
              <img src={p.cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <p className="text-[11px] uppercase tracking-wider text-white/35">{formatDate(p.date, locale)}</p>
                <h3 className="mt-2 text-[16px] font-bold tracking-tight group-hover:text-[#bef264]">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/40">{p.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
