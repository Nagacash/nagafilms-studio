import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films — KI-Studio für Video und Bild, ohne Abo',
  description:
    'KI-Bild, Video, Cinema und Lip Sync mit über 200 Modellen plus Film Editor. Credit-Pakete statt Abo, kein API-Schlüssel nötig.',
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
