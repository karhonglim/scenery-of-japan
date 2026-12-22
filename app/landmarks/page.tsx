// /landmarks/: the photos that don't need a season, by kind (app/data/landmarks.ts). The seasonal ones are on /seasons/.
import type { Metadata } from 'next';
import { landmarks, SEASONS } from '../data/photos';
import { Page, FollowBand } from '../components/sub/Shell';
import { Pic, Tiles } from '../components/sub/Tiles';
import { landmarkHero, SeasonCard } from '../components/sub/Cards';
import { ogImage, SITE } from '../components/sub/meta';

const title = 'Landmarks of Japan, any time of year · Photos by Lim Kar Hong';
const description = 'Mount Fuji, shrines and temples, castles, towers, bridges and the coast of Japan: photos that don’t wait for a season.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}landmarks/` },
  openGraph: { type: 'website', url: `${SITE}landmarks/`, title: 'Landmarks of Japan', description, images: [ogImage('landmarks')] },
  twitter: { card: 'summary_large_image' },
};

export default function Landmarks() {
  const groups = landmarks().filter(g => g.photos.length), hero = landmarkHero();
  return (
    <Page here="landmarks">
      <section className="pg-hero" style={{ '--hero-c': hero.sw } as React.CSSProperties}>
        <Pic p={hero} size="hero" eager alt={hero.label} vt="landmarks" />
        <div className="pg-in">
          <div className="pg-kick">Any time of year · {groups.reduce((n, g) => n + g.photos.length, 0)} photos</div>
          <h1>Landmarks</h1>
          <p>Mount Fuji, shrines, castles and the coast. These don’t wait for a season.</p>
        </div>
        <div className="pg-cred">{hero.label}</div>
      </section>

      <div className="pg-in" data-group="landmarks">
        <nav className="pg-sec" style={{ borderTop: 0, paddingBottom: 0 }} aria-label="Kinds of landmark">
          <ul className="pg-chips">{groups.map(g => <li key={g.key}><a href={`#${g.key}`}>{g.name} <b>{g.photos.length}</b></a></li>)}</ul>
        </nav>
        {groups.map((g, i) => (
          <section className="pg-sec" key={g.key} id={g.key} style={i ? undefined : { borderTop: 0 }}>
            <div className="pg-sechead"><h2 className="pg-h2">{g.name}</h2><span>{g.photos.length} photos</span>{g.line && <p>{g.line}</p>}</div>
            <Tiles list={g.photos} />
          </section>
        ))}

        <FollowBand title="See more of Japan" line="New places and every season, as I photograph them." where="landmarks" />

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Only in season</h2><p>Blossom, fireworks, autumn leaves and snow.</p></div>
          <div className="pg-cards">{SEASONS.map(s => <SeasonCard key={s.key} s={s} />)}</div>
        </section>
      </div>
    </Page>
  );
}
