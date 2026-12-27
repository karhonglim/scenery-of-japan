import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { LD, AVIF, TAPS } from './head';
import slides from './slides.json';
import './atlas.css';
import './site.css';
import './pages.css';
import './map.css';

const SITE = 'https://karhonglim.github.io/scenery-of-japan/';
const BASE = '/scenery-of-japan';

// The fonts are served from this site, SIL Open Font License: public/fonts/OFL-*.txt. Their family names
// are in --mplus, --dotgothic and --mincho (see atlas.css). All are Latin only, except that the cover's
// font (--mincho) also has the season characters 春夏秋冬 and the place names in data/areas.ts.
const mplus = localFont({ src: './fonts/mplus2-latin.woff2', weight: '100 900', style: 'normal', display: 'swap', variable: '--mplus' });
const dotgothic = localFont({ src: './fonts/dotgothic16-latin.woff2', weight: '400', style: 'normal', display: 'swap', variable: '--dotgothic', preload: false });
const mincho = localFont({ src: './fonts/shippori-mincho-b1.woff2', weight: '500', style: 'normal', display: 'swap', variable: '--mincho' });

// Starts the opening cover photo with the page instead of waiting for the slideshow. The slideshow
// opens on the season it is in Japan, so this preloads that season's first photo (from slides.json):
// its tiny copy, which shows at once, and the full one.
import { SMALL_COVER, FIRST } from './cover-media';
import './ask.css';
import './book.css';   // after the others, so it sets the look over them
import './home.css';   // what only the home page has: the year, its menu button and its foot

const first = Object.fromEntries(['spring', 'summer', 'autumn', 'winter'].flatMap(season => {
  const s = slides.find(x => x.season === season);
  return s ? [[season, `${season}/${s.file}`]] : [];
}));
// The season it is now in Japan, for the paper and ink of the whole page (book.css).
const NOW = `document.documentElement.dataset.now=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()]`;
// A link to one photo (#photo-<id>) fetches that photo instead, and the cover waits for it (window.__photo1st, Slideshow.tsx).
const COVER = `(()=>{if(!['${BASE}','${BASE}/'].includes(location.pathname))return;
window.__share=id=>{window.__photo1st=new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.fetchPriority='high';i.src='${BASE}/gallery/full/'+id+'.avif'})};
const h=/^#photo-([a-z0-9]+)$/i.exec(location.hash);if(h)__share(h[1]);if(/^#s-/.test(location.hash))return;const s=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()],
  f=${JSON.stringify(first)}[s];if(!f)return;
  for(const e of ['${FIRST}',...h?[]:[(matchMedia(${JSON.stringify(SMALL_COVER)}).matches?'-1080':'')+'.avif']]){const l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.href='photos/'+f+e;l.fetchPriority='high';document.head.appendChild(l)}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Lim Kar Hong · Japan, season by season',
  description: 'Japan, season by season: sakura, summer hydrangeas, autumn leaves and winter snow. Photography by @lim.karhong.',
  icons: { icon: { url: `${BASE}/favicon.png`, type: 'image/png' }, apple: `${BASE}/apple-touch-icon.png` },
  openGraph: {
    type: 'website',
    url: SITE,
    title: 'Lim Kar Hong · Japan, season by season',
    description: 'Sakura, summer hydrangeas, autumn leaves and winter snow. Follow @lim.karhong for each season as it arrives.',
    images: [{ url: `${SITE}og.jpg?v=4`, width: 1200, height: 630, alt: 'Four photos of Japan: a cherry tree on a hill, floating hydrangeas, an autumn street in Narai-juku and a lit hot spring town in falling snow' }],
  },
  twitter: { card: 'summary_large_image' },
  other: { goatcounter: 'karhong' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#111111' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${mplus.variable} ${dotgothic.variable} ${mincho.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NOW }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
        {/* a tap on a button that doesn't work yet is made again when it does */}
        <script dangerouslySetInnerHTML={{ __html: TAPS }} />
        {/* AVIF photos are a little under half the size of the JPEGs; browsers that cannot show them get the JPEGs */}
        <script dangerouslySetInnerHTML={{ __html: AVIF }} />
        {/* start the opening cover photo now instead of waiting for the slideshow script */}
        <script dangerouslySetInnerHTML={{ __html: COVER }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
