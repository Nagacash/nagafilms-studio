import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films — estudio de vídeo e imagen con IA, sin suscripción',
  description:
    'Imagen, vídeo, cine y lip sync con más de 200 modelos de IA y un editor de películas. Packs de créditos, sin suscripción ni clave API.',
  alternates: {
    canonical: '/es',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: {
    locale: 'es_ES', alternateLocale: ['en_US', 'de_DE', 'fr_FR'],
    type: 'website',
    siteName: 'Naga Films Studio',
    url: '/es',
    images: [{ url: '/og', width: 1200, height: 630, alt: 'Naga Films — estudio de vídeo e imagen con IA, sin suscripción' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og'] },
};

export default function HomeEs() {
  return <LandingPage lang="es" />;
}
