// /plan/: the trip planner. The page is built with every photo's place, date and position; the planning
// itself happens in the browser (app/components/sub/Planner.tsx).
import type { Metadata } from 'next';
import { areaOf, MOMENTS, photos } from '../data/photos';
import { rows } from '../data/forecast-rows';
import { SCENES } from '../data/moods';
import { Page } from '../components/sub/Shell';
import { Planner, type PPhoto } from '../components/sub/Planner';
import { mapsQuery, when } from '../components/sub/Tiles';
import { ogImage, SITE } from '../components/sub/meta';
import '../forecast.css';

const title = 'Plan a trip to Japan by date: what will be in season · Lim Kar Hong';
const description = 'Put in your travel dates and see what will be in season in Japan (cherry blossom, wisteria, autumn leaves, snow), where I photographed it and a route between the places.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}plan/` },
  openGraph: { type: 'website', url: `${SITE}plan/`, title: 'What will be in season on your Japan trip?', description, images: [ogImage('plan')] },
  twitter: { card: 'summary_large_image' },
};

export default function Plan() {
  const year = new Set(SCENES.filter(s => s[1] === '1-12').flatMap(s => s[2].split(' ')));
  const list: PPhoto[] = photos().map(p => {
    const a = areaOf(p);
    return { id: p.id, l: p.label, a: a?.slug, an: a?.name, md: p.md, lat: p.lat, lon: p.lon, sw: p.sw, ar: +p.ar.toFixed(3), mid: p.mid, full: p.full, avif: p.avif, when: when(p), gm: mapsQuery(p), set: [p.cam, p.set].filter(Boolean).join(' · '), ...(year.has(p.id) ? { year: true as const } : {}) };
  });
  return (
    <Page end={{ title: 'See these places as the season arrives', line: 'New photos go up on Instagram first, so you can see what it looks like before you go.', where: 'plan' }}>
      <div className="pg-in plan">
        <header className="plan-top">
          <h1>What will be in season on your trip?</h1>
          <p className="pg-sub">Put in your dates for what is usually in season, places I photographed that suit them, and a route that fits your days.</p>
        </header>
        <Planner photos={list} moments={MOMENTS} forecast={rows()} />
      </div>
    </Page>
  );
}
