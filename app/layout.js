import './globals.css';
import { Inter, Geist, Geist_Mono } from 'next/font/google';
import Providers from '@/components/Providers';
import { SITE_URL } from '@/lib/blog/config';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  display: 'swap',
});

// Share tags must show the public domain, not the Vercel address. NEXT_PUBLIC_APP_URL
// is left alone because Stripe and webhooks use it.
const SOCIAL_IMAGE = '/assets/a93d164450bb4867af3a4af58d3c1470.png';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#050505',
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/assets/NAGA_round.png',
    apple: '/assets/NAGA_round.png',
  },
  title: 'Naga Films Studio — AI Image, Video & Cinema',
  description:
    'Naga Films Studio — generate AI images, video, cinema shots and lip sync across 200+ models. Credit packs, no subscription.',
  openGraph: {
    title: 'Naga Films Studio — AI Image, Video & Cinema',
    description:
      'Generate AI images, video, cinema shots and lip sync across 200+ models. Credit packs, no subscription.',
    type: 'website',
    siteName: 'Naga Films Studio',
    url: SITE_URL,
    images: [
      {
        url: SOCIAL_IMAGE,
        width: 1024,
        height: 1024,
        alt: 'Naga Films Studio — generative production stack',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Naga Films Studio — AI Image, Video & Cinema',
    description:
      'Generate AI images, video, cinema shots and lip sync across 200+ models. Credit packs, no subscription.',
    images: [SOCIAL_IMAGE],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${geist.variable} ${geistMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
