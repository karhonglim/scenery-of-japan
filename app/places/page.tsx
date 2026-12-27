// /places/: every place and season page, photos first, then the map and the planner.
import type { Metadata } from 'next';
import { areas, photos, SEASONS } from '../data/photos';
import { Page, B } from '../components/sub/Shell';
import { PlaceCard, SeasonCard } from '../components/sub/Cards';
import { MiniMap } from '../components/sub/MiniMap';
import { ogImage, SITE } from '../components/sub/meta';

const title = 'Places in Japan, season by season · Photos by Lim Kar Hong';
const description = 'Tokyo, Mount Fuji, Kamakura, Nikko, Hokkaido and more: where I photographed Japan, when to go, and what each season looks like.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}places/` },
  openGraph: { type: 'website', url: `${SITE}places/`, title: 'Places in Japan, season by season', description, images: [ogImage('places')] },
  twitter: { card: 'summary_large_image' },
};

export default function Places() {
  const all = photos().filter(p => p.lat != null);
  return (
    <Page here="places" end={{ title: 'See Japan each season as it arrives', line: 'New photos go up on Instagram first: sakura, fireworks, autumn leaves and snow.', where: 'places' }}>
      <div className="pg-in">
        <section className="pg-sec pg-places">
          <div className="pg-sechead">
            <h1 className="pg-h2">Japan, place by place</h1>
            <p>Where I took my photos, when to go and what each season looks like.</p>
          </div>
          <div className="pg-cards">{areas().map(a => <PlaceCard key={a.slug} a={a} />)}</div>
        </section>
        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Seasons</h2></div>
          <div className="pg-cards">{SEASONS.map(s => <SeasonCard key={s.key} s={s} />)}</div>
        </section>
        <section className="pg-sec pg-facts">
          <div>
            <h2 className="pg-h2">On the map</h2>
            <p className="pg-sub">A dot for each place I photographed. If you know your dates, <a href={`${B}/plan/`}>plan a trip</a> between them.</p>
          </div>
          <MiniMap list={all} label="Map of Japan with a dot for each photo's place" minSpan={700} link={{ href: '#atlas', text: 'Open the big map' }} />
        </section>
      </div>
    </Page>
  );
}
