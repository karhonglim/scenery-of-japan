import type { Metadata, Viewport } from 'next';
import { legacyHead } from './legacy';
import slides from './slides.json';
import './atlas.css';
import './site.css';

const SITE = 'https://karhonglim.github.io/scenery-of-japan/';
const BASE = '/scenery-of-japan';
const head = legacyHead();

// Starts the opening cover photo with the page instead of waiting for the slideshow. The slideshow
// opens on the season it is in Japan, so this preloads that season's first photo (from slides.json).
const first = Object.fromEntries(['spring', 'summer', 'autumn', 'winter'].flatMap(season => {
  const s = slides.find(x => x.season === season);
  return s ? [[season, `${season}/${s.file}`]] : [];
}));
const COVER = `(()=>{if(/^#s-/.test(location.hash))return;const s=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()],
  f=${JSON.stringify(first)}[s];if(!f)return;
  for(const[m,v]of[['(max-width: 799px)','-1080'],['(min-width: 800px)','']]){const l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.media=m;l.href='photos/'+f+v+'.avif';l.fetchPriority='high';document.head.appendChild(l)}})();`;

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
        {/* AVIF photos are a little under half the size of the JPEGs; browsers that cannot show them get the JPEGs */}
        <script dangerouslySetInnerHTML={{ __html: head.avif }} />
        {/* start the opening cover photo now instead of waiting for the slideshow script */}
        <script dangerouslySetInnerHTML={{ __html: COVER }} />
        <link rel="preload" href={`${BASE}/fonts/mplus2-latin.woff2`} as="font" type="font/woff2" crossOrigin="" />
        {/* fonts served from this site (Latin only), SIL Open Font License: fonts/OFL-*.txt */}
        <style dangerouslySetInnerHTML={{ __html: head.fonts }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
