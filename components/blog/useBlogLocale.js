'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_LOCALE, localeFromLanguage } from '@/lib/blog/config';

/** Visitor's likely blog locale. Renders English on the server, upgrades after hydration. */
export default function useBlogLocale() {
  const [locale, setLocale] = useState(DEFAULT_LOCALE);
  useEffect(() => {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    setLocale(localeFromLanguage(langs[0]));
  }, []);
  return locale;
}
