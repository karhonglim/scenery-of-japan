// The ways from the home page into the photos.
// Explore: right under the cover, one row of place cards to swipe. The cards' photos grow into the page they open.
// Months: under the map, one photo for each season (app/data/pictures.json) with its name and three months on it. The photo
// opens the season's page, a month opens "Where should I go?" (/where/). Plain links, so it works before any script
// runs. The photos load when near (data-near, extras.js).
import { areas, byId, MONTHS, SEASONS } from '../data/photos';
import { CURRENT, YEAR } from '../data/forecast';
import pictures from '../data/pictures.json';
import { KANJI, PlaceCard } from './sub/Cards';
import { B } from './sub/Shell';

export function Explore() {
  return (
    <section className="band explore" id="explore" aria-labelledby="exh">
      <div className="ex-in">
        <h2 id="exh">Japan, place by place</h2>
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
        <h2 id="yrh">Japan, season by season</h2>
        <p className="lead">Tap a season for its photos, or a month for three places to go.{CURRENT && <> <a href={`${B}/forecast/`}>See the dates for {YEAR}</a></>}</p>
      </div>
      <div className="yr-year">
        {SEASONS.map(s => {
          const p = byId(pictures.seasons[s.key as keyof typeof pictures.seasons])!, mid = `${B}/${p.mid}`;
          return (
            <div key={s.key} className="yr-s" data-now={s.key}>
              <a className="yr-k" href={`${B}/seasons/${s.key}/`}>
                <picture>
                  {p.avif && <source type="image/avif" data-srcset={`${mid}.avif`} />}
                  <img data-near={`${mid}.jpg`} alt="" decoding="async" style={{ background: p.sw }} />
                </picture>
                <b lang="ja" aria-hidden="true">{KANJI[s.key]}</b>
                <span>{s.name}</span>
              </a>
              <nav aria-label={`Months of ${s.name.toLowerCase()}`}>
                {s.months.map(m => <a key={m} href={`${B}/where/?m=${m}`}>{MONTHS[m - 1]}</a>)}
              </nav>
            </div>
          );
        })}
      </div>
    </section>
  );
}
