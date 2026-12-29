import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films — KI-Studio für Video und Bild, ohne Abo',
  description:
    'KI-Bilder, Video, Cinema, Lip Sync, Naga Film Editor und Motion & VFX mit über 200 Modellen. Credit-Pakete kaufen, im Studio generieren und schneiden — kein Abo, kein API-Schlüssel nötig. Aus Claude per MCP verbinden.',
  alternates: {
    canonical: '/de',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: {
    locale: 'de_DE', alternateLocale: ['en_US', 'fr_FR', 'es_ES'],
    type: 'website',
    siteName: 'Naga Films Studio',
    url: '/de',
    images: [{ url: '/og', width: 1200, height: 630, alt: 'Naga Films — KI-Studio für Video und Bild, ohne Abo' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og'] },
};

export default function HomeDe() {
  return <LandingPage lang="de" />;
}
