import { LAND } from '../data/land';
import { areas } from '../data/photos';
// The photo atlas: the site bar, the atlas tool's own cover (hidden on the published site), the map
// with its place search and viewer, colour and mood, the trip chapters, the publish panel,
// the drop zone, the full-screen viewer and the toast. Behaviour: app/behaviour/atlas.js.

export function SiteBar() {
  return (
    <nav className="bar" id="bar" aria-label="Site">
      <a className="bar-name" href="#hero">Lim Kar Hong</a>
      {' '}
      <div className="bar-links">
        <a href="#atlas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          <span>Map</span>
        </a>
        <a href="#chapters">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="14" rx="2" />
            <path d="M3.5 15l5-4.5 4 3.5 3-2.5 5 4" />
          </svg>
          <span>Trip</span>
        </a>
        <a href="#months">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
          <span>Months</span>
        </a>
        <a href="#explore">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M15.5 8.5l-2 5-5 2 2-5z" />
          </svg>
          <span>Explore</span>
        </a>
        <a className="wide" href="#mood">
          <span>Colour</span>
        </a>
        <a className="wide" href="#wallpapers">
          <span>Wallpapers</span>
        </a>
        <a className="wide" href="plan/">
          <span>Plan a trip</span>
        </a>
        <a className="wide" href="#about">
          <span>About</span>
        </a>
      </div>
      {' '}
      <a className="bar-follow" data-where="bar" href="https://www.instagram.com/lim.karhong/">Follow</a>
    </nav>
  );
}

export function AtlasCover() {
  return (
    <header className="band">
      <img id="cover" alt="" fetchPriority="high" />
      <p id="ccap" />
      <p className="kanji" lang="ja" aria-hidden="true">
        <span>日</span>
        <span>本</span>
        <span>の</span>
        <span>風</span>
        <span>景</span>
      </p>
      {' '}
      <div className="wrap">
        <div>
          <h1 id="ttl">Scenery of Japan</h1>
          {' '}
          <p id="intro">Your photos pinned where you took them, replayed day by day and sorted by colour and mood.</p>
          {' '}
          <div id="status" role="status">Loading…</div>
        </div>
        {' '}
        <div className="acts">
          <label className="btn solid own" htmlFor="files">
            Add photos
            <input id="files" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple />
          </label>
          {' '}
          <button id="exp" className="own" type="button" hidden>Publish favourites</button>
          {' '}
          <button id="clear" className="own" type="button" hidden>Remove all</button>
        </div>
      </div>
    </header>
  );
}

export function Atlas() {
  return (
    <section className="band" id="atlas" aria-label="Map and photo">
      <div className="wrap">
        <h2 className="mapsec">Where each photo was taken</h2>
        {' '}
        <div className="psearch" id="psearch" hidden data-areas={JSON.stringify(areas().map(a => ({ slug: a.slug, name: a.name, q: a.q })))}>
          <input type="search" id="pq" placeholder="Search a place: Kyoto, Fuji, Nikko…" aria-label="Search the photos by place" autoComplete="off" enterKeyHint="search" spellCheck="false" />
          {' '}
          <div className="pchips" id="pchips" role="group" aria-label="Places" />
          {' '}
          <p className="pres" id="pres" aria-live="polite" hidden />
          {' '}
          <div className="mstrip pstrip" id="pstrip" hidden />
        </div>
      </div>
      {' '}
      <div className="wrap main">
        <div>
          <div className="mapbox">
            <svg id="map" role="img" aria-label="Map of Japan with a pin for each photo">
              <g id="vp">
                <path className="land" d={LAND} />
                <path className="route" id="route" />
                <g id="pins" />
              </g>
            </svg>
            {' '}
            <div className="zoom">
              <button id="zin" type="button" aria-label="Zoom in">+</button>
              <button id="zout" type="button" aria-label="Zoom out">−</button>
              <button id="zfit" type="button" aria-label="Fit all photos" style={{ fontSize: "15px" }}>Fit</button>
            </div>
            {' '}
            <div className="maptip" id="tip" />
            {' '}
            <div className="mhint" id="mhint" aria-hidden="true" />
          </div>
          {' '}
          <div className="time">
            <label htmlFor="day">Trip replay</label>
            {' '}
            <input id="day" type="range" min="0" max="0" defaultValue="0" step="1" />
            {' '}
            <button id="play" className="tbtn" type="button">Play</button>
            {' '}
            <span id="dayl" />
          </div>
        </div>
        {' '}
        <div className="viewer" id="viewer">
          <div className="shot" id="shot">
            <img id="vimg" alt="" loading="lazy" decoding="async" />
            <span className="tag" id="vtag" hidden>Sample</span>
            <span className="stamp" id="vstamp" aria-hidden="true" hidden />
            <button className="vopen" id="vopen" type="button" aria-label="View this photo full screen" />
          </div>
          {' '}
          <div className="vh">
            <h3 id="vplace" />
            <span id="vpos" />
          </div>
          {' '}
          <p className="vcap" id="vcapt" hidden />
          {' '}
          <textarea className="capin own" id="vcap" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional, shown on your site)" hidden />
          {' '}
          <div className="pal" id="vpal" aria-label="Colour palette" />
          {' '}
          <dl id="vmeta" />
          {' '}
          {/* published page: the less-used details (mood, camera, lens, position), folded */}
          <details id="vextra" className="vextra" hidden>
            <summary>More details</summary>
            <dl id="vmeta2" />
          </details>
          {' '}
          <div className="vb">
            <button id="prev" type="button">Earlier</button>
            {' '}
            <button id="next" type="button">Later</button>
            {' '}
            <button id="vtrip" className="tripsave" type="button" aria-pressed="false" hidden>+ Save to trip</button>
            {' '}
            <button id="fav" className="own" type="button" aria-pressed="false">☆ Favourite</button>
            {' '}
            <button id="place" className="own" type="button">Set place</button>
            {' '}
            <button id="setcover" className="own" type="button" aria-pressed="false">Use as cover</button>
            {' '}
            <button id="del" className="own" type="button" hidden>Remove</button>
          </div>
          {' '}
          <div className="placer own" id="placer" hidden>
            <label htmlFor="plq">Where was this taken?</label>
            {' '}
            <div className="pr">
              <input id="plq" type="text" autoComplete="off" spellCheck="false" placeholder="Type a place, like Fushimi Inari or Otaru" />
              <button id="pcancel" type="button">Cancel</button>
            </div>
            {' '}
            <button id="pguess" type="button" className="guess" hidden>
              Guess from the photo
              <small>sends this photo to Claude</small>
            </button>
            {' '}
            <div id="psug" role="listbox" aria-label="Matching places" />
            {' '}
            <label className="chk" id="psamew" hidden>
              <input type="checkbox" id="psame" defaultChecked />
              {' '}
              <span id="psamel" />
            </label>
            {' '}
            <p className="note">
              Not in the list? Search the web for it, or let Claude guess from the photo. You can also paste coordinates (in Google Maps, right-click a spot and click the numbers to copy them) or click the map.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Mood() {
  return (
    <section className="band mx" id="mood" aria-label="Colour and mood">
      <div className="wrap">
        <h2>Colour and mood</h2>
        {' '}
        <p className="lead">
          Each dot is a vertical photo, placed by its main colour. Pick a mood to filter the wheel, the map and the grid.
        </p>
        {' '}
        <div className="mgrid">
          <div className="wheel">
            <div className="ring" />
            <svg id="wheel" viewBox="-100 -100 200 200" aria-label="Colour wheel of photos" />
          </div>
          {' '}
          <div>
            <div className="chips" id="chips" />
            {' '}
            <div className="gtop">
              <span id="gcount" />
              <span className="gb">
                <button id="dups" className="own" type="button" hidden>Duplicates</button>
                <button id="order" type="button">Order: by colour</button>
              </span>
            </div>
            {' '}
            <div id="dpanel" hidden />
            {' '}
            <div id="grid" />
            {' '}
            <button id="more" type="button" hidden>Show more</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Chapters() {
  return (
    <section className="band chap" id="chapters" aria-labelledby="chh" hidden>
      <div className="wrap">
        <h2 id="chh">The trip</h2>
        {' '}
        <p className="lead" id="chl" />
        {' '}
        <div id="chlist" />
        {/* phones: where you are in the sideways row of chapters (app/behaviour/chapters.js) */}
        <div className="chpos" id="chpos" aria-hidden="true" />
        {' '}
        <button id="chmore" type="button" hidden>Show more chapters</button>
      </div>
    </section>
  );
}

export function Publish() {
  return (
    <section className="band own xpanel" id="xpanel" hidden aria-label="Publish favourites">
      <div className="wrap xgrid">
        <div>
          <h2>Publish your favourites</h2>
          {' '}
          <p className="lead">
            Star photos with{' '}
            <b>Favourite</b>
            {' '}(or press F), then export them here. The zip holds web-sized copies (1600 px, plus smaller sizes for fast loading, with the original camera data removed) plus each photo's place, date, camera settings and colours. Upload it in your chat with Claude to put it on your public site.
          </p>
          {' '}
          <p className="xcount" id="xcount" />
          {' '}
          <p className="note" id="xcover" />
        </div>
        {' '}
        <div className="xform">
          <label htmlFor="xt">Site title</label>
          <input id="xt" type="text" maxLength={80} defaultValue="Scenery of Japan" />
          {' '}
          <label htmlFor="xi">Introduction</label>
          <textarea id="xi" rows={3} maxLength={400} placeholder="A line or two for visitors, like where and when you travelled" defaultValue={"Japan, one moment at a time. Photos from my travels, pinned where I took them."} />
          {' '}
          <div className="xb">
            <button id="xgo" type="button">Export zip</button>
            <button id="xclose" type="button">Close</button>
          </div>
          {' '}
          <p id="xmsg" role="status" />
        </div>
      </div>
    </section>
  );
}

export function Drop() {
  return (
    <div id="drop">Drop photos to add them</div>
  );
}

export function Viewer() {
  return (
    <dialog id="lb" aria-label="Photo">
      <div className="lbtop">
        <span id="lbn" />
        <button id="lbx" type="button" aria-label="Close">×</button>
      </div>
      {' '}
      <div className="lbs" id="lbs">
        <figure className="lbf" id="lbf">
          <img id="lbimg" alt="" />
          <span className="stamp" id="lbstamp" aria-hidden="true" hidden />
        </figure>
        {' '}
        <button className="lbnav" id="lbp" type="button" aria-label="Previous photo">‹</button>
        <button className="lbnav" id="lbq" type="button" aria-label="Next photo">›</button>
      </div>
      {' '}
      <div className="lbc">
        <div>
          <h2 id="lbt" />
          <p className="lbm" id="lbm" />
          <p id="lbcap" hidden />
          <textarea className="capin own" id="lbcapin" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional)" hidden />
        </div>
        {' '}
        <div className="lba">
          <button id="lbtrip" className="tripsave" type="button" aria-pressed="false" hidden>+ Save to trip</button>
          <a id="lbmap" target="_blank" rel="noopener">Open in Google Maps</a>
          <button id="lbcopy" type="button" hidden>Copy link</button>
          <button id="lbstory" type="button" aria-label="Make an Instagram Story image of this photo" hidden>Story</button>
          <button id="lbwall" type="button" aria-label="Ask for this photo as a phone wallpaper" hidden>
            Ask for wallpaper
          </button>
          <button id="lbfav" className="own" type="button" aria-pressed="false">☆ Favourite</button>
        </div>
      </div>
    </dialog>
  );
}

export function Toast() {
  return (
    <p className="toast" id="toast" role="status" aria-live="polite" />
  );
}
