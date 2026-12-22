// The ways from the home page into the photos.
// Explore: right under the cover, one row of place cards to swipe. The cards' photos grow into the page they open.
// Months: under the map, the year as four pages, one season each on its own paper. The season's character opens the
// season's page, a month's photo opens "Where should I go?" (/where/), where it is the first of the three places.
// The photos are chosen in app/data/pictures.json and load when near (data-near, extras.js). Plain links, so it works before any script runs.
import { areas, byId, MONTHS, MONTHS_LONG, SEASONS } from '../data/photos';
import pictures from '../data/pictures.json';
import { KANJI, PlaceCard } from './sub/Cards';
import { B } from './sub/Shell';

export function Explore() {
  return (
    <section className="band explore" id="explore" aria-labelledby="exh">
      <div className="ex-in">
        <h2 id="exh">Explore Japan</h2>
        {' '}
        <p className="lead">Every place I photographed, when to go, and what each season looks like.</p>
        <div className="ex-rail" role="list" aria-label="Places">
          {areas().map(a => <div role="listitem" key={a.slug}><PlaceCard a={a} defer /></div>)}
        </div>
      </div>
    </section>
  );
}

export function Months() {
  return (
    <section className="yr" id="where" aria-labelledby="yrh">
      <div className="yr-top">
        <h2 id="yrh">Where should I go?</h2>
        <p className="lead">Pick the month you’re travelling. I’ll show you three places.</p>
      </div>
      <div className="yr-year">
        {SEASONS.map(s => (
          <div key={s.key} className="yr-s" data-now={s.key}>
            <a className="yr-k" href={`${B}/seasons/${s.key}/`} aria-label={`${s.name} in Japan`}>
              <b lang="ja" aria-hidden="true">{KANJI[s.key]}</b>
              <span>{s.name}</span>
            </a>
            <nav aria-label={`Months of ${s.name.toLowerCase()}`}>
              {s.months.map(m => <a key={m} href={`${B}/where/?m=${m}`} aria-label={MONTHS_LONG[m - 1]}><MonthPic m={m} /><span>{MONTHS[m - 1]}</span></a>)}
            </nav>
          </div>
        ))}
      </div>
    </section>
  );
}

function MonthPic({ m }: { m: number }) {
  const id = (pictures.months as Record<string, string>)[m];
  return <img data-near={`${B}/gallery/print/${id}.webp`} alt="" width={180} height={225} decoding="async" style={{ background: byId(id)?.sw }} />;
}
