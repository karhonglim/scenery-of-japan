import type { Metadata, Viewport } from 'next';
import { legacyHead } from './legacy';
import './atlas.css';
import './site.css';

const SITE = 'https://karhonglim.github.io/scenery-of-japan/';
const BASE = '/scenery-of-japan';
const head = legacyHead();

export const metadata: Metadata = {
  title: 'Lim Kar Hong · Japan, season by season',
  description: 'Japan, season by season: sakura, summer fireworks, autumn moons and winter snow. Photography by @lim.karhong.',
  icons: { icon: { url: `${BASE}/favicon.png`, type: 'image/png' }, apple: `${BASE}/apple-touch-icon.png` },
  openGraph: {
    type: 'website',
    url: SITE,
    title: 'Lim Kar Hong · Japan, season by season',
    description: 'Sakura, summer fireworks, autumn moons and winter snow. Follow @lim.karhong for each season as it arrives.',
    images: [{ url: `${SITE}og.jpg`, width: 1200, height: 630, alt: 'Four photos of Japan: cherry blossom, fireworks, a moon over Tokyo Tower and a torii in snow' }],
  },
  twitter: { card: 'summary_large_image' },
  other: { goatcounter: 'karhong', 'claude:search': head.search },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#111111' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: head.ld }} />
        {/* AVIF photos are about a fifth smaller; browsers that cannot show them get the JPEGs */}
        <script dangerouslySetInnerHTML={{ __html: head.avif }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DotGothic16&family=M+PLUS+2:wght@400;500;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
