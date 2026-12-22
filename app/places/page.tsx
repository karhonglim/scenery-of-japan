// /places/: every place and season page, and the planner, from one map.
import type { Metadata } from 'next';
import { areas, photos, SEASONS } from '../data/photos';
import { Page, FollowBand, B } from '../components/sub/Shell';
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
    <Page here="places">
      <div className="pg-in">
        <div className="pg-facts" style={{ alignItems: 'center' }}>
          <div>
            <div className="pg-kick">{areas().length} places · {photos().length} photos</div>
            <h1 className="pg-h2" style={{ fontSize: 'clamp(36px,6vw,72px)', margin: '10px 0 14px', lineHeight: 1 }}>Japan, place by place</h1>
            <p className="pg-sub">Where I took my photos, when I was there and what each season looks like. Pick a place, a season, <a href={`${B}/landmarks/`}>landmarks for any time of year</a>, or <a href={`${B}/plan/`}>plan a trip by your dates</a>.</p>
          </div>
          <MiniMap list={all} label="Map of Japan with a dot for each photo's place" minSpan={700} link={{ href: '#atlas', text: 'Open the big map' }} />
        </div>
        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Places</h2></div>
          <div className="pg-cards">{areas().map(a => <PlaceCard key={a.slug} a={a} />)}</div>
        </section>
        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Seasons</h2></div>
          <div className="pg-cards">{SEASONS.map(s => <SeasonCard key={s.key} s={s} />)}</div>
        </section>
        <FollowBand title="See Japan each season as it arrives" line="Sakura, summer fireworks, autumn leaves and snow, as they happen." where="places" />
      </div>
    </Page>
  );
}
