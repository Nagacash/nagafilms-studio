import RootShell from '@/components/RootShell';
export { metadata, viewport } from '@/components/RootShell';

export default function Layout({ children }) {
  return <RootShell lang="en">{children}</RootShell>;
}
