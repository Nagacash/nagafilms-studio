import Link from 'next/link';

const COLORS = ['text-[#bef264]', 'text-[#c4b5fd]', 'text-[#f9a8d4]', 'text-[#67e8f9]', 'text-[#fcd34d]'];

/** Scrolling strip of the newest blog posts. Pauses on hover/focus; static for reduced motion. */
export default function UpdatesTicker({ items }) {
  if (!items.length) return null;

  const row = (copy) => (
    <ul className={`ticker-row ${copy ? 'ticker-copy' : ''}`} aria-hidden={copy || undefined}>
      {items.map((item, i) => (
        <li key={item.href} className="flex shrink-0 items-center gap-3 px-5">
          <span className={COLORS[i % COLORS.length]} aria-hidden>✦</span>
          <Link href={item.href} tabIndex={copy ? -1 : undefined} className={`${COLORS[i % COLORS.length]} hover:underline`}>
            {item.title}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker absolute inset-x-0 top-0 z-30 flex h-9 items-center border-b border-white/10 bg-gradient-to-r from-[#1a2e05]/90 via-[#2e1065]/90 to-[#500724]/90 text-[12px] font-semibold backdrop-blur-md">
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
