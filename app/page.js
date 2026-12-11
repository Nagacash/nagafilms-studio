import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films Studio — Generative Production Stack',
  description:
    'AI image, video, cinema, lip sync, Naga Film Editor, and Motion & VFX across 200+ models. Buy credit packs, generate and cut in the studio — no subscription, no API key required. Connect from Claude via MCP.',
  alternates: {
    canonical: '/',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: { locale: 'en_US', alternateLocale: ['de_DE', 'fr_FR', 'es_ES'] },
};

export default function Home() {
  return <LandingPage lang="en" />;
}
