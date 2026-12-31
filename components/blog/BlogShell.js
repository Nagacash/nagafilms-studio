import Link from 'next/link';
import { LOCALES, LOCALE_META, STRINGS } from '@/lib/blog/config';

/**
 * Page chrome for blog pages. `lang` sets the language of the subtree (root <html lang> is fixed to "en").
 * `switchTo`: { [locale]: href } — language switcher targets (translation of this page, or that locale's index).
 */
export default function BlogShell({ locale, switchTo = {}, children }) {
  const t = STRINGS[locale];
  return (
    <div lang={locale} className="min-h-screen bg-[#050505] text-white antialiased">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <img src="/assets/NAGA_round.png" alt="Naga Films" width={32} height={32} className="h-8 w-8 object-contain" />
          <span className="text-sm font-bold tracking-tight">
            NAGA FILMS <span className="font-medium text-white/50">{t.blog}</span>
          </span>
        </Link>
        <nav aria-label={t.language} className="flex items-center gap-1 text-[12px] font-semibold">
          {LOCALES.map((l) => (
            <Link
              key={l}
              href={switchTo[l] || `/blog/${l}`}
              hrefLang={l}
              lang={l}
              title={LOCALE_META[l].name}
              aria-current={l === locale ? 'true' : undefined}
              className={`rounded-lg px-2.5 py-1.5 uppercase transition-colors ${
                l === locale ? 'bg-[#bef264] text-black' : 'text-white/60 hover:text-[#bef264]'
              }`}
            >
              {l}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 pb-24 pt-8">{children}</main>
      <footer className="border-t border-white/[0.06] py-8 text-center text-[12px] text-white/30">
        <Link href="/" className="hover:text-[#bef264]">Naga Films Studio</Link>
        {' · '}
        <Link href="/terms" className="hover:text-[#bef264]">Terms</Link>
        {' · '}
        <Link href="/policy" className="hover:text-[#bef264]">Privacy</Link>
        {' · '}
        <Link href="/impressum" className="hover:text-[#bef264]">Impressum</Link>
        {' · '}
        <a href="https://www.nagaclub.de" target="_blank" rel="noreferrer" className="hover:text-[#bef264]">Naga Apparel</a>
      </footer>
    </div>
  );
}
