import Link from 'next/link';
import LandingFaq from '@/components/LandingFaq';
import UpdatesTicker from '@/components/landing/UpdatesTicker';
import LandingShowreel from '@/components/LandingShowreel';
import LandingHeroVideo from '@/components/LandingHeroVideo';
import { NeonMediaOverlays } from '@/components/NeonMediaFrame';
import LandingShowcaseClip from '@/components/LandingShowcaseClip';
import { SHOWCASE_CLIPS } from '@/lib/showcase-clips';
import BlogNavLink from '@/components/blog/BlogNavLink';
import LandingBlogSection from '@/components/blog/LandingBlogSection';
import { LOCALES, blogPath, SITE_URL, LOGO_URL } from '@/lib/blog/config';
import { CREDIT_PACKS } from '@/lib/packs';
import { getPostsByLocale } from '@/lib/blog/posts';
import { SHOWCASE_STILLS } from '../../packages/studio/src/showcase.js';
import { COPY, STUDIO_HREFS } from '@/lib/landing/copy';
import CopyUrl from '@/components/landing/CopyUrl';
import LanguageSwitch from '@/components/landing/LanguageSwitch';

const URBAN_IDS = ['s9', 's10', 's11', 's12', 's13', 's14'];
const URBAN = URBAN_IDS.map((id) => SHOWCASE_STILLS.find((x) => x.id === id)).filter(Boolean);

// Latest two posts per language; the client picks one set by browser language (English by default).
const BLOG_POSTS = Object.fromEntries(
  LOCALES.map((l) => [
    l,
    getPostsByLocale(l)
      .slice(0, 2)
      .map((p) => ({ title: p.title, description: p.description, href: blogPath(p.locale, p.slug), cover: p.cover, date: p.date })),
  ]),
);

// Newest posts per language for the header ticker.
const TICKER = Object.fromEntries(
  LOCALES.map((l) => [
    l,
    [...getPostsByLocale(l)]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 6)
      .map((p) => ({ title: p.title, href: blogPath(p.locale, p.slug) })),
  ]),
);

const NAV_LINK = 'hidden text-[13px] font-semibold text-white/70 hover:text-[#bef264] lg:inline';
const BTN_OUTLINE_LIME =
  'inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[#bef264] transition-colors hover:bg-[#bef264]/20';
const MCP_URL = 'https://mcp.naga-films.com/mcp';
const EYEBROW = 'text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70';

/** Full landing page. `lang` picks the copy set (see lib/landing/copy.js). */
export default function LandingPage({ lang = 'en' }) {
  const t = COPY[lang];
  const studios = t.studios.map((s, i) => ({ ...s, href: STUDIO_HREFS[i] }));
  const year = new Date().getFullYear();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Naga Films', url: SITE_URL, logo: LOGO_URL, parentOrganization: { '@type': 'Organization', name: 'Naga Apparel', url: 'https://www.nagaclub.de' } },
      {
        '@type': 'SoftwareApplication',
        name: 'Naga Films Studio',
        url: SITE_URL,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web',
        description: `${t.hero.h1a} ${t.hero.h1b}`,
        publisher: { '@id': `${SITE_URL}/#org` },
        offers: CREDIT_PACKS.map((p) => ({ '@type': 'Offer', name: `${p.name} (${p.credits} credits)`, price: p.priceEur, priceCurrency: 'EUR', url: `${SITE_URL}/credits` })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white antialiased overflow-x-hidden">
      <UpdatesTicker items={TICKER[lang] || TICKER.en} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {/* nav — floats over hero */}
      <header className="absolute inset-x-0 top-9 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <img src="/assets/NAGA_round.png" alt="Naga Films" width={36} height={36} className="h-9 w-9 object-contain drop-shadow-[0_0_12px_rgba(0,0,0,0.6)]" />
          <span className="hidden whitespace-nowrap text-sm font-bold tracking-tight drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] sm:inline">
            NAGA FILMS <span className="font-medium text-white/50">Studio</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="#faq" title={t.nav.faqTitle} className={NAV_LINK}>
            {t.nav.faq}
          </Link>
          <Link href="/credits" title={t.nav.buyTitle} className={NAV_LINK}>
            {t.nav.buy}
          </Link>
          <BlogNavLink title={t.nav.blogTitle} className={NAV_LINK} />
          <Link href="/resources" className={NAV_LINK}>
            Resources
          </Link>
          <Link href="/film" title={t.nav.filmTitle} className={NAV_LINK}>
            {t.nav.film}
          </Link>
          <LanguageSwitch lang={lang} />
          <Link
            href="/login"
            title={t.nav.loginTitle}
            className="rounded-xl border border-white/20 bg-black/40 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:border-[#bef264]/50 hover:bg-black/60 hover:text-[#bef264]"
          >
            {t.nav.login}
          </Link>
        </div>
      </header>

      {/* hero — full-bleed animated portrait */}
      <section className="relative z-10 flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <LandingHeroVideo className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-[center_20%]" />
        <NeonMediaOverlays />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-32 md:pb-20 md:pt-40">
          <p className="mb-5 animate-fade-in-up text-[11px] font-semibold uppercase tracking-[0.25em] text-[#bef264]/80">
            {t.hero.eyebrow}
          </p>
          <h1 className="max-w-4xl animate-fade-in-up text-4xl font-black leading-[1.05] tracking-tight [animation-delay:80ms] md:text-6xl">
            {t.hero.h1a}
            <br />
            <span className="text-white/75">{t.hero.h1b}</span>
          </h1>
          <p className="mt-7 max-w-lg animate-fade-in-up text-[15px] leading-relaxed text-white/55 [animation-delay:160ms]">
            {t.hero.lead}
          </p>

          <div className="mt-10 flex flex-wrap items-start gap-4 animate-fade-in-up [animation-delay:240ms]">
            <div>
              <Link
                href="/signup"
                title={t.hero.ctaPrimaryTitle}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#bef264] px-7 py-3.5 text-sm font-bold text-black shadow-lg shadow-[#bef264]/15 transition-all hover:bg-[#d9f99d] hover:shadow-[#bef264]/30"
              >
                {t.hero.ctaPrimary}
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
              <p className="mt-2 max-w-[14rem] text-[11px] leading-snug text-white/40">{t.hero.ctaPrimaryNote}</p>
            </div>
            <div>
              <Link
                href="/credits"
                title={t.hero.ctaSecondaryTitle}
                className="inline-flex rounded-xl border border-white/20 bg-black/30 px-7 py-3.5 text-sm font-semibold text-white/80 backdrop-blur-sm transition-colors hover:border-[#bef264]/40 hover:text-[#bef264]"
              >
                {t.hero.ctaSecondary}
              </Link>
              <p className="mt-2 max-w-[14rem] text-[11px] leading-snug text-white/40">{t.hero.ctaSecondaryNote}</p>
            </div>
          </div>

          <div className="mt-6 max-w-md animate-fade-in-up rounded-xl border border-white/10 bg-black/50 px-4 py-3 backdrop-blur-sm [animation-delay:320ms]">
            <a href="#mcp" className="mb-1.5 block text-[11px] font-semibold text-white/50 hover:text-[#bef264]">{t.mcp.title} →</a>
            <CopyUrl url={MCP_URL} lang={lang} />
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="how-it-works" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className={EYEBROW}>{t.onboarding.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.onboarding.title}</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">{t.onboarding.lead}</p>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {t.onboarding.steps.map((item) => (
              <div key={item.step} className="rounded-xl border border-white/[0.07] bg-[#080808] p-8">
                <span className="text-[11px] font-black tracking-widest text-[#bef264]/60">{item.step}</span>
                <h3 className="mt-3 text-[15px] font-bold">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/40">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <div>
              <Link
                href="/signup"
                title={t.onboarding.ctaCreateTitle}
                className="inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]"
              >
                {t.onboarding.ctaCreate}
              </Link>
              <p className="mt-2 text-[11px] text-white/40">{t.onboarding.ctaCreateNote}</p>
            </div>
            <div>
              <Link
                href="/studio/image"
                title={t.onboarding.ctaStudioTitle}
                className="inline-flex rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white/70 hover:border-[#bef264]/40 hover:text-[#bef264]"
              >
                {t.onboarding.ctaStudio}
              </Link>
              <p className="mt-2 text-[11px] text-white/40">{t.onboarding.ctaStudioNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* packs */}
      <section id="packs" className="glow relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className={EYEBROW}>{t.packs.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.packs.title}</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/45">{t.packs.lead}</p>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {t.packs.items.map((p) => (
              <Link
                key={p.id}
                href="/credits"
                title={t.packs.chooseTitle(p.name, p.price, p.credits)}
                className="block rounded-xl border border-white/[0.07] bg-[#080808] p-8 transition-colors hover:border-[#bef264]/20"
              >
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className="mt-2 text-3xl font-black text-[#bef264]">{p.price}</p>
                <p className="text-xs uppercase tracking-wider text-white/35">
                  {p.credits} {t.packs.creditsWord}
                </p>
                <p className="mt-3 text-[13px] text-white/40">{p.blurb}</p>
                <p className="mt-4 text-[12px] font-semibold text-[#bef264]/80">{t.packs.choose}</p>
              </Link>
            ))}
          </div>

          <p className="mt-8 max-w-2xl text-[13px] leading-relaxed text-white/55">{t.packs.estimateNote}</p>
          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-white/35">{t.packs.footnote}</p>

          <Link href="/credits" className="mt-8 inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]">
            {t.packs.cta}
          </Link>
        </div>
      </section>

      {/* stats — below first viewport */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03] md:grid-cols-4">
          {t.stats.map((s) => (
            <div key={s.label} className="bg-[#080808] px-6 py-7">
              <dt className="text-3xl font-black tracking-tight text-[#bef264]">{s.figure}</dt>
              <dd className="mt-1 text-[12px] font-medium uppercase tracking-wider text-white/35">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* showreel — same hero portrait, animated for lower sections */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-2 md:gap-14">
          <div>
            <p className={EYEBROW}>{t.showreel.eyebrow}</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.showreel.title}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/45">{t.showreel.body}</p>
            <Link href="/studio/video" className={`mt-8 ${BTN_OUTLINE_LIME}`}>
              {t.showreel.cta}
            </Link>
          </div>
          <div className="border border-white/10 bg-[#080808]">
            <LandingShowreel poster="/hero.jpg" className="aspect-square w-full object-cover object-top" compact />
          </div>
        </div>
      </section>

      {/* promo — 13s vertical spot, served from ImageKit */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
          <div>
            <p className={EYEBROW}>{t.promo.eyebrow}</p>
            <h2 className="mt-3 max-w-md text-3xl font-black leading-tight tracking-tight md:text-4xl">{t.promo.title}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/45">{t.promo.body}</p>
            <Link href="/studio" className={`mt-8 ${BTN_OUTLINE_LIME}`}>
              {t.promo.cta}
            </Link>
          </div>
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-[#bef264]/25 bg-black shadow-[0_0_80px_rgba(190,242,100,0.18)]">
            <video
              src="https://ik.imagekit.io/bambi/naga-films/landing/naga-promo.mp4"
              poster="https://ik.imagekit.io/bambi/naga-films/landing/naga-promo-poster.jpg?tr=w-600,q-auto,f-auto"
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="aspect-[9/16] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* made with Naga — bright urban set (AI-generated) */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={EYEBROW}>{t.urban.eyebrow}</p>
              <h2 className="mt-3 max-w-xl text-3xl font-black leading-tight tracking-tight md:text-4xl">{t.urban.title}</h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/45">{t.urban.body}</p>
            </div>
            <Link
              href="/studio/image"
              className="inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[13px] font-semibold text-[#bef264] transition-colors hover:bg-[#bef264]/20"
            >
              {t.urban.cta}
            </Link>
          </div>

          <div className="mt-12 grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4">
            {URBAN.map((item, i) => (
              <figure
                key={item.id}
                className={`group relative overflow-hidden rounded-2xl bg-[#080808] ring-1 ring-white/10 ${
                  i === 0 ? 'col-span-2 row-span-2' : i >= 3 ? 'md:col-span-2' : ''
                }`}
              >
                <img
                  src={item.src}
                  alt={t.urban.captions[item.id] || item.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-[13px] font-medium text-white/90">
                  {t.urban.captions[item.id] || item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-white/30">{t.urban.note}</p>
        </div>
      </section>

      {/* real studio generations — additive showcase; hero/showreel unchanged */}
      {SHOWCASE_CLIPS.length > 0 && (
        <section className="relative z-10 border-t border-white/[0.06] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <p className={EYEBROW}>{t.showcase.eyebrow}</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.showcase.title}</h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/45">{t.showcase.body}</p>

            {/* featured clips get a wider row of their own, so the grid below stays even */}
            {[true, false].map((featured) => (
              <div key={String(featured)} className={featured ? 'mt-12 grid gap-8 md:grid-cols-2' : 'mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3'}>
                {SHOWCASE_CLIPS.filter((clip) => !!clip.featured === featured).map((clip) => {
                  const copy = t.showcase.clips[clip.id] || { title: clip.title, caption: clip.caption };
                  return (
                    <article key={clip.id} className="overflow-hidden border border-white/10 bg-[#080808]">
                      <LandingShowcaseClip src={clip.src} poster={clip.poster} className="aspect-video w-full object-cover" />
                      <div className="border-t border-white/[0.06] p-4">
                        <h3 className="text-[14px] font-bold tracking-tight">{copy.title}</h3>
                        <p className="mt-1 text-[12px] leading-relaxed text-white/40">{copy.caption}</p>
                        {clip.studioHref && (
                          <Link
                            href={clip.studioHref}
                            className="mt-3 inline-flex text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bef264]/80 hover:text-[#bef264]"
                          >
                            {t.showcase.cta}
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      )}

      <LandingBlogSection postsByLocale={BLOG_POSTS} />

      {/* studios */}
      <section id="capabilities" className="glow relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className={EYEBROW}>{t.studiosSection.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.studiosSection.title}</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">{t.studiosSection.lead}</p>

          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.05] md:grid-cols-2 lg:grid-cols-3">
            {studios.map((s) => (
              <Link
                key={s.name}
                href={s.href}
                title={`${s.name}: ${s.howTo}`}
                className="group block bg-[#080808] p-8 transition-colors hover:bg-[#0c0c0c]"
              >
                <div className="mb-4 h-[2px] w-8 rounded-full bg-[#bef264]/50 transition-all group-hover:w-14 group-hover:bg-[#bef264]" />
                <h3 className="text-[15px] font-bold tracking-tight">{s.name}</h3>
                <p className="mt-2.5 text-[13px] leading-relaxed text-white/40">{s.desc}</p>
                <p className="mt-3 text-[11px] font-medium leading-relaxed text-white/30">{s.howTo}</p>
                <p className="mt-4 text-[12px] font-semibold text-[#bef264]/80 group-hover:text-[#bef264]">
                  {t.studiosSection.open(s.name.replace(' Studio', ''))}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* claude connector — MCP */}
      <section id="mcp" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className={EYEBROW}>{t.mcp.eyebrow}</p>
            <span className="rounded-full border border-[#bef264]/30 bg-[#bef264]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#bef264]">
              {t.mcp.badge}
            </span>
          </div>
          <h2 className="mt-3 max-w-2xl text-2xl font-bold tracking-tight md:text-3xl">{t.mcp.title}</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/45">{t.mcp.body}</p>

          <div className="mt-14 grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-bold">{t.mcp.stepsTitle}</h3>
              <ol className="mt-6 space-y-6">
                {t.mcp.steps.map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <span className="text-[11px] font-black tracking-widest text-[#bef264]/60">{item.step}</span>
                    <div>
                      <p className="text-[14px] font-bold">{item.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/40">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 rounded-xl border border-white/10 bg-[#080808] px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">{t.mcp.serverLabel}</p>
                <div className="mt-2">
                  <CopyUrl url={MCP_URL} lang={lang} />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-[14px] font-bold">{t.mcp.toolsTitle}</h3>
              <ul className="mt-6 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#080808]">
                {Object.entries(t.mcp.tools).map(([name, desc]) => (
                  <li key={name} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
                    <code className="shrink-0 font-mono text-[13px] font-semibold text-[#bef264]/90 sm:w-36">{name}</code>
                    <span className="text-[13px] leading-relaxed text-white/40">{desc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03] md:grid-cols-4">
            {t.mcp.guardrails.map((g) => (
              <div key={g.title} className="bg-[#080808] px-6 py-7">
                <dt className="text-[13px] font-bold">{g.title}</dt>
                <dd className="mt-2 text-[12px] leading-relaxed text-white/40">{g.desc}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              title={t.mcp.ctaTitle}
              className="inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]"
            >
              {t.mcp.cta}
            </Link>
            <p className="text-[12px] text-white/35">{t.mcp.ctaNote}</p>
          </div>
        </div>
      </section>

      {/* why */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl gap-16 px-6 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{t.why.title}</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-white/45">{t.why.body}</p>
          </div>
          <ul className="space-y-6">
            {t.why.items.map(([title, body]) => (
              <li key={title} className="flex gap-4 border-b border-white/[0.06] pb-6 last:border-0">
                <span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#bef264]" />
                <div>
                  <h3 className="text-[14px] font-bold">{title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/40">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className={EYEBROW}>{t.faq.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">{t.faq.title}</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">{t.faq.lead}</p>
          <div className="mt-12">
            <LandingFaq lang={lang} />
          </div>
        </div>
      </section>

      {/* cta — soft loop backdrop */}
      <section className="relative z-10 min-h-[28rem] overflow-hidden border-t border-white/[0.06] py-28">
        <div className="pointer-events-none absolute inset-0">
          <LandingShowreel blur className="h-full w-full object-cover object-top" />
          <div className="glow absolute inset-0 z-0 bg-[#0a0812]/65" />
        </div>
        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <img src="/assets/NAGA_round.png" alt="" width={56} height={56} className="mx-auto mb-8 h-14 w-14 object-contain opacity-90" />
          <h2 className="mx-auto max-w-xl text-3xl font-black leading-tight tracking-tight md:text-4xl">{t.cta.title}</h2>
          <Link
            href="/signup"
            className="mt-10 inline-flex items-center gap-2 rounded-xl bg-[#bef264] px-8 py-4 text-sm font-bold text-black transition-all hover:bg-[#d9f99d]"
          >
            {t.cta.create}
          </Link>
          <p className="mt-5 text-[12px] text-white/25">
            {t.cta.already}{' '}
            <Link href="/login" className="text-white/40 underline-offset-4 transition-colors hover:text-[#bef264]">
              {t.cta.login}
            </Link>
            {t.cta.sep}
            <Link href="/credits" className="text-white/40 underline-offset-4 transition-colors hover:text-[#bef264]">
              {t.cta.credits}
            </Link>
          </p>
        </div>
      </section>

      {/* footer */}
      <footer className="relative z-10 border-t border-white/[0.06] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-[12px] text-white/30">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row md:items-start">
            <div className="space-y-1 text-center md:text-left">
              <p>{t.footer.copyright(year)}</p>
              <p>
                {t.footer.official}{' '}
                <a href="https://www.nagaclub.de" target="_blank" rel="noreferrer" className="text-white/50 transition-colors hover:text-[#bef264]">
                  Naga Apparel
                </a>{' '}
                —{' '}
                <a href="https://www.nagaclub.de" target="_blank" rel="noreferrer" className="text-white/50 transition-colors hover:text-[#bef264]">
                  https://nagaclub.de
                </a>
              </p>
              <p>
                {t.footer.designedBy}{' '}
                <a href="https://nagacodex.cloud" target="_blank" rel="noreferrer" className="text-white/50 transition-colors hover:text-[#bef264]">
                  Naga Codex
                </a>
                :{' '}
                <a href="https://nagacodex.cloud" target="_blank" rel="noreferrer" className="text-white/50 transition-colors hover:text-[#bef264]">
                  https://nagacodex.cloud
                </a>
              </p>
            </div>
            <nav aria-label={t.footer.legal} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <BlogNavLink className="text-white/50 transition-colors hover:text-[#bef264]" />
              <Link href="/resources" className="text-white/50 transition-colors hover:text-[#bef264]">
                Resources
              </Link>
              <Link href="/terms" className="text-white/50 transition-colors hover:text-[#bef264]">
                {t.footer.terms}
              </Link>
              <Link href="/policy" className="text-white/50 transition-colors hover:text-[#bef264]">
                {t.footer.privacy}
              </Link>
              <Link href="/impressum" className="text-white/50 transition-colors hover:text-[#bef264]">
                {t.footer.impressum}
              </Link>
              <Link href="/policy#eu-ai-act" className="text-white/50 transition-colors hover:text-[#bef264]">
                {t.footer.aiAct}
              </Link>
              <span>
                {t.footer.builtOn}{' '}
                <a
                  href="https://github.com/Anil-matcha/Open-Generative-AI"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  Open Generative AI
                </a>{' '}
                {t.footer.mit}
              </span>
            </nav>
          </div>
          <p className="text-center text-[11px] leading-relaxed text-white/25 md:text-left">{t.footer.disclaimer}</p>
        </div>
      </footer>
    </main>
  );
}
