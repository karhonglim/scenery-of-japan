// The ways from the home page into the photos.
// Explore: right under the cover, one row of place cards to swipe. The cards' photos grow into the page they open.
// Months: under the map, "Where should I go?" on one wide photo (app/data/pictures.json): a season's name opens its
// page, a month opens the picker (/where/). Plain links, so it works before any script runs. The photo loads when
// near (data-near, extras.js).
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
  const p = byId(pictures.behind.id)!, full = `${B}/${p.full}`;
  return (
    <section className="yr" id="where" aria-labelledby="yrh" style={{ '--c': p.sw } as React.CSSProperties}>
      <picture className="yr-pic">
        {p.avif && <source type="image/avif" data-srcset={`${full}.avif`} />}
        <img data-near={`${full}.jpg`} alt="" decoding="async" style={{ objectPosition: pictures.behind.position }} />
      </picture>
      <div className="yr-in">
        <h2 id="yrh">Where should I go?</h2>
        <p className="lead">Pick the month you’re travelling. I’ll show you three places.</p>
        <div className="yr-year">
          {SEASONS.map(s => (
            <div key={s.key} className="yr-s">
              <a className="yr-k" href={`${B}/seasons/${s.key}/`} aria-label={`${s.name} in Japan`}>
                <b lang="ja" aria-hidden="true">{KANJI[s.key]}</b>
                <span>{s.name}</span>
              </a>
              <nav aria-label={`Months of ${s.name.toLowerCase()}`}>
                {s.months.map(m => <a key={m} href={`${B}/where/?m=${m}`} aria-label={MONTHS_LONG[m - 1]}>{MONTHS[m - 1]}</a>)}
              </nav>
            </div>
          ))}
        </div>
        <p className="yr-cap">{p.label.split(',')[0]}</p>
      </div>
    </section>
  );
}
