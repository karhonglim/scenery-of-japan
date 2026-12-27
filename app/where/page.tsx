// /where/: "Where should I go?" A month and a mood in, three photos and their places out. The page is built
// with the photos it can suggest (app/data/moods.ts says which mood and months each one fits); choosing
// happens in the browser (app/components/sub/Where.tsx), with nothing to look up and no AI.
import type { Metadata } from 'next';
import { areaOf, byId, MOMENTS, MONTHS_LONG, photos, short, type Photo } from '../data/photos';
import { SCENES } from '../data/moods';
import { openIn } from '../data/closed';
import { B, Page } from '../components/sub/Shell';
import { Where } from '../components/sub/Where';
import { fits, order, type Pick } from '../data/where';
import { mapsQuery, when } from '../components/sub/Tiles';
import { ogImage, SITE } from '../components/sub/meta';
import '../where.css';

const title = 'Where should I go in Japan? Pick a month and a mood · Lim Kar Hong';
const description = 'Pick the month you are going to Japan and a mood, and see three places I photographed that fit: blossom in April, snow country in January, quiet shrines all year.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}where/` },
  openGraph: { type: 'website', url: `${SITE}where/`, title: 'Where should I go in Japan?', description, images: [ogImage('where')] },
  twitter: { card: 'summary_large_image' },
};

// '12-2' -> [12, 1, 2]
function monthsOf(w: string) {
  const [a, b = a] = w.split('-').map(Number), out = [a];
  while (out[out.length - 1] !== b) out.push(out[out.length - 1] % 12 + 1);
  return out;
}
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);   // in Japan, on the day the site is built
const span = (m: number[]) => m.length === 1 ? MONTHS_LONG[m[0] - 1] : `${MONTHS_LONG[m[0] - 1]} to ${MONTHS_LONG[m[m.length - 1] - 1]}`;

function pick(p: Photo, moods: string[], months: number[]): Pick {
  const a = areaOf(p), [place, ...rest] = p.label.split(', '), moment = MOMENTS.find(m => m.ids.includes(p.id));
  return {
    id: p.id, l: p.label, place, region: rest.join(', '), a: a?.slug, an: a?.name, moods,
    months: months.filter(m => openIn(p.label, m, today)),   // not while it is closed, or over for this year
    // what there is to see, when it is something with a season; else how long the scene holds
    why: moment && months.length < 12 ? `${moment.name}, ${span(months)}`
      : `Looks like this ${months.length === 12 ? 'all year' : months.length === 1 ? `in ${span(months)}` : `from ${span(months)}`}`,
    ar: +p.ar.toFixed(3), sw: p.sw, thumb: p.thumb, mid: p.mid, full: p.full, avif: p.avif,
    when: when(p), gm: mapsQuery(p), set: [p.cam, p.set].filter(Boolean).join(' · '),
  };
}

// The first three photos of the month in the address (?m=4, from the home page) or of the month it is now in Japan start
// with the page instead of after its scripts: a tiny copy at once (gallery/first/, tools/avif.py), then the photo over it. This only sets variables that the empty prints in Where.tsx show, so React
// finds the page as it was built. With a mood in the address the script waits for the answer itself.
function opening(picks: Pick[]) {
  const first = MONTHS_LONG.map((_, i) => order(fits(picks, i + 1, ''), i + 1, '').slice(0, 3)
    .map(p => [p.mid, Math.min(Math.max(p.ar, .66), 1.5), p.avif ? 1 : 0]));
  return `(()=>{const q=new URLSearchParams(location.search);if(q.get('mood'))return;const n=+q.get('m')||0,s=document.documentElement.style,
m=n>=1&&n<=12?n:new Date(Date.now()+9*36e5).getUTCMonth()+1;
${JSON.stringify(first)}[m-1].forEach(([f,a,v],i)=>{const u=x=>'url("${B}/'+f+'.'+x+'")';s.setProperty('--wa'+i,a);
const t='url("${B}/'+f.replace('/mid/','/first/')+'.avif")';
s.setProperty('--wp'+i,(v?'image-set('+u('avif')+' type("image/avif"),'+u('jpg')+' type("image/jpeg"))':u('jpg'))+','+t);
if(i<2&&v)for(const [h,p] of [[t,'high'],[u('avif'),i?'auto':'high']]){const l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.fetchPriority=p;l.href=h.slice(5,-2);document.head.appendChild(l)}})})()`;
}

export default function WherePage() {
  const listed = new Set(SCENES.flatMap(s => s[2].split(' ')));
  const scenes = SCENES.flatMap(([moods, months, ids]) => {
    const p = ids.split(' ').map(byId).find(x => x?.placed);
    return p ? [pick(p, moods.split(' '), monthsOf(months))] : [];
  });
  // photos added since, not given a mood yet
  const rest = photos().filter(p => p.placed && p.month && !listed.has(p.id) && short(p.label) !== 'Tokyo').map(p => pick(p, [], [p.month]));
  const picks = [...scenes, ...rest].filter(p => p.months.length);
  return (
    <Page here="seasons" end={{ title: 'See more before you go', line: 'New photos go up on Instagram first, season by season.', where: 'where' }}>
      <script dangerouslySetInnerHTML={{ __html: opening(picks) }} />
      <Where picks={picks} />
    </Page>
  );
}
