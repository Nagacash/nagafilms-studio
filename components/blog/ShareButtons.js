'use client';

import { useEffect, useState } from 'react';

const btn =
  'rounded-lg border border-white/15 px-3 py-2 text-[12px] font-semibold text-white/70 transition-colors hover:border-[#bef264]/50 hover:text-[#bef264]';

/** Share a post: native share sheet when available, copy link, and plain intent links (no third-party scripts). */
export default function ShareButtons({ url, title, labels }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== 'undefined' && !!navigator.share), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ['X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['WhatsApp', `https://wa.me/?text=${t}%20${u}`],
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    [labels.email, `mailto:?subject=${t}&body=${u}`],
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(labels.copyLink, url);
    }
  }

  return (
    <div className="mt-10 border-t border-white/[0.06] pt-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">{labels.share}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {canShare && (
          <button type="button" className={btn} onClick={() => navigator.share({ title, url }).catch(() => {})}>
            {labels.share}…
          </button>
        )}
        <button type="button" className={btn} onClick={copy} aria-live="polite">
          {copied ? labels.copied : labels.copyLink}
        </button>
        {links.map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={btn}>
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}
