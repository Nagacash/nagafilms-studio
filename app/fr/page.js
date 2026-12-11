import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films Studio — Plateforme de production générative',
  description:
    'Image, vidéo, cinéma, lip sync, Naga Film Editor et Motion & VFX avec plus de 200 modèles IA. Achète des packs de crédits, génère et monte dans le studio — sans abonnement, sans clé API. Connexion à Claude via MCP.',
  alternates: {
    canonical: '/fr',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: { locale: 'fr_FR', alternateLocale: ['en_US', 'de_DE', 'es_ES'] },
};

export default function HomeFr() {
  return <LandingPage lang="fr" />;
}
