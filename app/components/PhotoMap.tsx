import { areas } from '../data/photos';
import { fuji, people } from '../data/piles';
// The photo map: Japan in the colours of the season, with a print for each area set in the sea around it.
// Holding one enlarges it until it is let go; a tap goes to that area, where swiping the photos moves the map. Behaviour: app/behaviour/map.js
// (the map) and atlas.js (search). Styles: app/map.css. Areas and their photos: app/data/map-areas.json.

const SEASONS: [string, string, string][] = [['spring', '春', 'Spring'], ['summer', '夏', 'Summer'], ['autumn', '秋', 'Autumn'], ['winter', '冬', 'Winter']];

export function PhotoMap() {
  return (
    <section className="pmap" id="atlas" aria-label="Map of photos">
      <div className="pm-head">
        <h2>Every photo on the map</h2>
        <button className="pm-find" id="pfind" type="button" aria-label="Search the photos" aria-expanded="false" aria-controls="psearch">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <g className="lens">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </g>
            <path className="close" d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
        <div className="pm-search" id="psearch" hidden data-areas={JSON.stringify(areas().map(a => ({ slug: a.slug, name: a.name, q: a.q })))}
          data-piles={JSON.stringify({ fuji: fuji().map(v => v.p.id), people: people().map(v => v.p.id) })}>
          <input type="search" id="pq" placeholder="Kyoto, sakura, Mount Fuji…" aria-label="Search the photos by place or subject" autoComplete="off" enterKeyHint="search" spellCheck="false" />
          <p id="pres" aria-live="polite" hidden />
        </div>
        <div className="pm-seasons" id="pmseasons" role="group" aria-label="Season">
          {SEASONS.map(([key, kanji, name]) => (
            <button key={key} type="button" data-s={key} aria-pressed="false">
              <b lang="ja" aria-hidden="true">{kanji}</b>
              {name}
            </button>
          ))}
          <button type="button" data-s="all" aria-pressed="false">
            <b>All</b>
            {' '}Year
          </button>
        </div>
      </div>
      <div className="pm-map" id="pm">
        <svg id="pmsvg" aria-hidden="true">
          <g id="pmland">
            <path className="land" transform="scale(.1)" />
            <path className="pref" transform="scale(.1)" />
            <path className="route under" />
            <path className="route" />
          </g>
          <g id="pmlines" />
        </svg>
        <div id="pmpoints" />
        <div id="pmprints" />
        <div className="pm-peek" id="pmpeek" aria-hidden="true">
          <img alt="" />
          <span><b /><small /></span>
        </div>
        <div className="pm-fuji" id="pmfuji" aria-hidden="true">
          <svg viewBox="0 0 44 22">
            <path d="M1 21 16 3q6-4 12 0l15 18z" />
            <path className="snow" d="m10 10 6-7q6-4 12 0l6 7-5-1-3 4-4-3-4 3-3-4z" />
          </svg>
          Mount Fuji
        </div>
        <div id="pmdots" />
        <button className="pm-back" id="pmback" type="button">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          All of Japan
        </button>
        <button className="tripsave pm-save" type="button" aria-pressed="false" hidden>+ Save to trip</button>
        <button className="pm-filter" id="pmfilter" type="button" hidden />
        <div className="pm-tray" id="pmtray">
          <div className="pm-strip" id="pmstrip" />
          <div className="pm-cap" id="pmcap" aria-live="polite">
            <p />
            <small />
          </div>
        </div>
      </div>
      <div className="pm-foot">
        <p id="pmcount" />
        <p className="pm-hint">Press and hold a photo to enlarge it.</p>
        <div className="pm-replay">
          <button id="play" type="button" disabled>Replay my trips</button>
          <input id="day" type="range" min="0" max="0" defaultValue="0" step="1" aria-label="Day" hidden />
        </div>
      </div>
      {/* only in the atlas tool, never on the published site: work on the photo chosen on the map */}
      <div className="own pm-own">
        <textarea className="capin" id="vcap" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional, shown on your site)" hidden />
        <div className="vb">
          <button id="fav" type="button" aria-pressed="false">☆ Favourite</button>
          <button id="place" type="button">Set place</button>
          <button id="setcover" type="button" aria-pressed="false">Use as cover</button>
          <button id="del" type="button" hidden>Remove</button>
        </div>
        <div className="placer" id="placer" hidden>
          <label htmlFor="plq">Where was this taken?</label>
          <div className="pr">
            <input id="plq" type="text" autoComplete="off" spellCheck="false" placeholder="Type a place, like Fushimi Inari or Otaru" />
            <button id="pcancel" type="button">Cancel</button>
          </div>
          <button id="pguess" type="button" className="guess" hidden>
            Guess from the photo
            <small>sends this photo to Claude</small>
          </button>
          <div id="psug" role="listbox" aria-label="Matching places" />
          <label className="chk" id="psamew" hidden>
            <input type="checkbox" id="psame" defaultChecked />
            {' '}
            <span id="psamel" />
          </label>
          <p className="note">
            Not in the list? Search the web for it, or let Claude guess from the photo. You can also paste coordinates (in Google Maps, right-click a spot and click the numbers to copy them) or click the map.
          </p>
        </div>
      </div>
    </section>
  );
}
