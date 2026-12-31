import RootShell from '@/components/RootShell';
export { metadata, viewport } from '@/components/RootShell';

export default async function BlogLocaleLayout({ children, params }) {
  const { locale } = await params;
  return <RootShell lang={locale}>{children}</RootShell>;
}
