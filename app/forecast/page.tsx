// /forecast/: when each season should come in 2027, at the places photographed. One part for each season, on its own paper, with
// one photo (like the cover) and a line for each place. The dates are in app/data/forecast.json, the words in app/data/forecast.ts.
import type { Metadata } from 'next';
import { byId, MOMENTS, MONTHS_LONG, SEASONS } from '../data/photos';
import type { Season } from '../data/moments';
import { MADE, SEASON_ROWS, YEAR } from '../data/forecast';
import { rows } from '../data/forecast-rows';
import { B, Page } from '../components/sub/Shell';
import { Papers } from '../components/sub/Papers';
import { Dates } from '../components/sub/Dates';
import { Pic, tileData, when } from '../components/sub/Tiles';
import { KANJI } from '../components/sub/Cards';
import { ogImage, SITE } from '../components/sub/meta';
import '../forecast.css';

const title = `Japan in ${YEAR}: cherry blossom, autumn leaves and snow dates · Lim Kar Hong`;
const description = `When to go in ${YEAR}: cherry blossom from Tokyo and Kyoto to Sapporo, wisteria, hydrangeas, autumn leaves and snow, with how sure each date is.`;
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}forecast/` },
  openGraph: { type: 'website', url: `${SITE}forecast/`, title: `Japan in ${YEAR}, season by season`, description, images: [ogImage('forecast')] },
  twitter: { card: 'summary_large_image' },
};

// in the order of the year. photo: an upright one that no other page opens with. axis: the days its lines cover
const PARTS: { key: Season; photo: string; axis: [string, string] }[] = [
  { key: 'winter', photo: 'pmxuhkp1i4baxz', axis: ['2026-12-01', '2027-04-05'] },
  { key: 'spring', photo: 'pmxuhkmyg7ob3w', axis: ['2027-03-15', '2027-06-01'] },
  { key: 'summer', photo: 'p260614n3192', axis: ['2027-05-20', '2027-07-25'] },
  { key: 'autumn', photo: 'p261121n0473', axis: ['2027-09-10', '2027-12-25'] },
];
// a few words where the lines need them
const NOTE: Record<string, string> = {
  snow: 'When 20 cm or more usually lies on the ground, and when it is deepest. Snow is the hardest to date: it can come two weeks early or late.',
  fuji: 'How often the whole mountain showed at 8 am, in 35 years of notes by Fuji City.',
  fireworks: `The ${YEAR} dates are not announced yet.`,
  nights: `The ${YEAR} dates are not announced yet.`,
};

export default function Forecast() {
  const all = rows();
  return (
    <Page here="seasons" season="winter" end={{ title: 'See each season as it arrives', line: 'New photos go up on Instagram first, so you can see how far the season has come.', where: 'forecast' }}>
      <header className="fc-top pg-in">
        <h1>Japan in {YEAR}</h1>
        <p>When the blossom, the leaves and the snow should be at their best, at the places I photograph.</p>
        <nav className="pg-toc" aria-label="On this page"><div>{PARTS.map(({ key }) => <a key={key} href={`#${key}`}>{SEASONS.find(s => s.key === key)!.name}</a>)}</div></nav>
        <dl className="fc-key">
          <div><dt aria-hidden="true"><i className="fc-line"><i className="fc-on" /><i className="fc-best" /></i></dt><dd>Tested on past years. The best day fell in the thick part about four years out of five.</dd></div>
          <div><dt aria-hidden="true"><i className="fc-line fc-rough"><i className="fc-on" /></i></dt><dd>A rough guide: too few past years, or dates from a place nearby.</dd></div>
        </dl>
      </header>

      <Papers />
      <div data-group="forecast">
        {PARTS.map(({ key, photo, axis }) => {
          const p = byId(photo)!, s = SEASONS.find(x => x.key === key)!;
          return (
            <section key={key} id={key} className="fc-part" data-now={key} aria-labelledby={`${key}-h`}>
              <div className="fc-in">
                <figure className="fc-ph" style={{ '--ar': +p.ar.toFixed(3) } as React.CSSProperties}>
                  <button type="button" className="pg-open" {...tileData(p)} aria-label={`Open ${p.label}, ${when(p)}`} style={{ '--c': p.sw, '--first': `url(${B}/gallery/first/${p.id}.avif)` } as React.CSSProperties}>
                    <Pic p={p} size="hero" sizes="(max-width: 640px) 100vw, 45vw" />
                  </button>
                  <h2 id={`${key}-h`}><b lang="ja" aria-hidden="true">{KANJI[key]}</b> {s.name}</h2>
                </figure>
                <div className="fc-words">
                  {SEASON_ROWS[key].map(k => {
                    const m = MOMENTS.find(x => x.key === k), list = all.filter(r => r.m === k);
                    return (
                      <section key={k} id={k}>
                        <div className="fc-h"><h3>{m ? m.name : `Also in ${s.name.toLowerCase()}`}</h3>{m && <a href={`${B}/seasons/${m.season}/#${k}`} aria-label={`Photos: ${m.name}`}>Photos</a>}</div>
                        {NOTE[k] && <p>{NOTE[k]}</p>}
                        <Dates rows={list} axis={axis} />
                      </section>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="pg-in fc-how">
        <h2 className="pg-h2">How sure are these dates?</h2>
        <p>Weather decides, and blossom can move by a week or more. These dates come from the Japan Meteorological Agency’s past records and from what each park announced in past years. They were tested by predicting past years from the years before.</p>
        <p>For cherry blossom and autumn leaves nothing beat the average date, so that is what you see here. It missed by about four days.</p>
        <p>Made in {MONTHS_LONG[+MADE.slice(5) - 1]} {MADE.slice(0, 4)}. Check a park’s own news before you book.</p>
        <p><a className="pg-plan" href={`${B}/plan/`}>Plan a trip by date</a></p>
      </div>
    </Page>
  );
}
