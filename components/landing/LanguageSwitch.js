'use client';

import Link from 'next/link';
import { COPY, LANDING_LANGS, LANG_ROUTES } from '@/lib/landing/copy';
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE } from '@/lib/landing/locale';

/** EN | DE | FR | ES. Remembers the choice in a cookie and, if signed in, on the account. */
export default function LanguageSwitch({ lang }) {
  function remember(code) {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax`;
    // Signed-out visitors get 401 here, which is expected; the cookie is enough for them.
    fetch('/api/me/language', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: code }),
    }).catch(() => {});
  }

  return (
    <nav aria-label="Language" className="flex items-center gap-1">
      {LANDING_LANGS.map((code) => (
        <Link
          key={code}
          href={LANG_ROUTES[code]}
          hrefLang={code}
          onClick={() => remember(code)}
          aria-current={code === lang ? 'true' : undefined}
          title={COPY[code].nav.langSwitchTitle}
          className={`rounded-md border px-2 py-1 text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur-md transition-colors ${
            code === lang
              ? 'border-[#bef264]/60 bg-[#bef264]/15 text-[#bef264]'
              : 'border-white/15 bg-black/40 text-white/70 hover:border-[#bef264]/50 hover:text-[#bef264]'
          }`}
        >
          {code}
        </Link>
      ))}
    </nav>
  );
}
