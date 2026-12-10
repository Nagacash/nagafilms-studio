import Link from 'next/link';
import { STRINGS, blogPath, formatDate } from '@/lib/blog/config';

export default function PostCard({ post }) {
  const t = STRINGS[post.locale];
  return (
    <article className="group overflow-hidden rounded-xl border border-white/[0.07] bg-[#080808] transition-colors hover:border-[#bef264]/20">
      <Link href={blogPath(post.locale, post.slug)} className="block">
        <img src={post.cover} alt={post.coverAlt || ''} loading="lazy" className="aspect-[16/9] w-full object-cover" />
        <div className="p-6">
          <p className="text-[11px] uppercase tracking-wider text-white/35">
            <time dateTime={post.date}>{formatDate(post.date, post.locale)}</time> · {post.readingMinutes} {t.minRead}
          </p>
          <h2 className="mt-2 text-lg font-bold tracking-tight group-hover:text-[#bef264]">{post.title}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-white/45">{post.description}</p>
          <p className="mt-4 text-[12px] font-semibold text-[#bef264]/80">{t.readMore} →</p>
        </div>
      </Link>
    </article>
  );
}
