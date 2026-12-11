import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films Studio — Generative Produktionsplattform',
  description:
    'KI-Bilder, Video, Cinema, Lip Sync, Naga Film Editor und Motion & VFX mit über 200 Modellen. Credit-Pakete kaufen, im Studio generieren und schneiden — kein Abo, kein API-Schlüssel nötig. Aus Claude per MCP verbinden.',
  alternates: {
    canonical: '/de',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: { locale: 'de_DE', alternateLocale: ['en_US', 'fr_FR', 'es_ES'] },
};

export default function HomeDe() {
  return <LandingPage lang="de" />;
}
