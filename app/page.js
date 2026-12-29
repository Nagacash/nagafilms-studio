import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films — AI video and image studio, no subscription',
  description:
    'AI image, video, cinema, lip sync, Naga Film Editor, and Motion & VFX across 200+ models. Buy credit packs, generate and cut in the studio — no subscription, no API key required. Connect from Claude via MCP.',
  alternates: {
    canonical: '/',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: {
    locale: 'en_US', alternateLocale: ['de_DE', 'fr_FR', 'es_ES'],
    type: 'website',
    siteName: 'Naga Films Studio',
    url: '/',
    images: [{ url: '/og', width: 1200, height: 630, alt: 'Naga Films — AI video and image studio, no subscription' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og'] },
};

export default function Home() {
  return <LandingPage lang="en" />;
}
