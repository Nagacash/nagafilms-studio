'use client';

import Link from 'next/link';
import useBlogLocale from './useBlogLocale';

export default function BlogNavLink({ className, children = 'Blog', title }) {
  const locale = useBlogLocale();
  return (
    <Link href={`/blog/${locale}`} className={className} title={title}>
      {children}
    </Link>
  );
}
