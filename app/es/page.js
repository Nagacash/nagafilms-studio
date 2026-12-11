import LandingPage from '@/components/landing/LandingPage';

export const metadata = {
  title: 'Naga Films Studio — Plataforma de producción generativa',
  description:
    'Imagen, vídeo, cine, lip sync, Naga Film Editor y Motion & VFX con más de 200 modelos de IA. Compra packs de créditos, genera y corta en el estudio — sin suscripción ni clave API. Conéctalo a Claude vía MCP.',
  alternates: {
    canonical: '/es',
    languages: { en: '/', de: '/de', fr: '/fr', es: '/es', 'x-default': '/' },
  },
  openGraph: { locale: 'es_ES', alternateLocale: ['en_US', 'de_DE', 'fr_FR'] },
};

export default function HomeEs() {
  return <LandingPage lang="es" />;
}
