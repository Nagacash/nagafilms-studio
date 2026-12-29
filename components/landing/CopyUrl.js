'use client';

import { useState } from 'react';

const LABELS = { en: ['Copy', 'Copied'], de: ['Kopieren', 'Kopiert'], fr: ['Copier', 'Copié'], es: ['Copiar', 'Copiado'] };

/** A URL with a copy button. */
export default function CopyUrl({ url, lang = 'en' }) {
  const [copied, setCopied] = useState(false);
  const [copy, done] = LABELS[lang] || LABELS.en;

  async function onClick() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address stays visible to select by hand.
    }
  }

  return (
    <div className="flex items-center gap-3">
      <code className="min-w-0 flex-1 break-all font-mono text-[11.5px] text-[#bef264] sm:text-[14px]">{url}</code>
      <button
        type="button"
        onClick={onClick}
        className="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white/70 transition-colors hover:border-[#bef264]/50 hover:text-[#bef264]"
      >
        <span aria-live="polite">{copied ? done : copy}</span>
      </button>
    </div>
  );
}
