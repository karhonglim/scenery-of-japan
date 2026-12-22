// /where/: "Where should I go?" A month and a mood in, three photos and their places out. The page is built
// with the photos it can suggest (app/data/moods.ts says which mood and months each one fits); choosing
// happens in the browser (app/components/sub/Where.tsx), with nothing to look up and no AI.
import type { Metadata } from 'next';
import { areaOf, byId, MOMENTS, MONTHS_LONG, photos, short, type Photo } from '../data/photos';
import { SCENES } from '../data/moods';
import pictures from '../data/pictures.json';
import { Page } from '../components/sub/Shell';
import { Where, type Pick } from '../components/sub/Where';
import { when } from '../components/sub/Tiles';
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
const span = (m: number[]) => m.length === 1 ? MONTHS_LONG[m[0] - 1] : `${MONTHS_LONG[m[0] - 1]} to ${MONTHS_LONG[m[m.length - 1] - 1]}`;

// the photo that stands for a month on the home page comes first in that month's answer
const MONTH_PICS = Object.entries(pictures.months);
const isPic = (id: string) => MONTH_PICS.some(([, x]) => x === id);

function pick(p: Photo, moods: string[], months: number[]): Pick {
  const a = areaOf(p), [place, ...rest] = p.label.split(', '), moment = MOMENTS.find(m => m.ids.includes(p.id));
  return {
    id: p.id, l: p.label, place, region: rest.join(', '), a: a?.slug, an: a?.name, moods, months, lead: MONTH_PICS.filter(([, x]) => x === p.id).map(([m]) => +m),
    // what there is to see, when it is something with a season; else how long the scene holds
    why: moment && months.length < 12 ? `${moment.name}, ${span(months)}`
      : `Looks like this ${months.length === 12 ? 'all year' : months.length === 1 ? `in ${span(months)}` : `from ${span(months)}`}`,
    ar: +p.ar.toFixed(3), sw: p.sw, thumb: p.thumb, mid: p.mid, full: p.full, avif: p.avif,
    when: when(p), set: [p.cam, p.set].filter(Boolean).join(' · '),
  };
}

export default function WherePage() {
  const listed = new Set(SCENES.flatMap(s => s[2].split(' ')));
  const scenes = SCENES.flatMap(([moods, months, ids]) => {
    const list = ids.split(' '), p = [...list.filter(isPic), ...list].map(byId).find(x => x?.placed);
    return p ? [pick(p, moods.split(' '), monthsOf(months))] : [];
  });
  // photos added since, not given a mood yet
  const rest = photos().filter(p => p.placed && p.month && !listed.has(p.id) && short(p.label) !== 'Tokyo').map(p => pick(p, [], [p.month]));
  return (
    <Page here="plan">
      <Where picks={[...scenes, ...rest]} />
    </Page>
  );
}
