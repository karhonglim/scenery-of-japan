// The photo atlas: the site bar, the atlas tool's own cover (hidden on the published site), colour and mood, the trip chapters, the publish panel,
// the drop zone, the full-screen viewer and the toast. Behaviour: app/behaviour/atlas.js.
// The map between the cover and these is PhotoMap.tsx.
import { MORE, WALLPAPERS } from '../data/site';

export function SiteBar() {
  return (
    <nav className="bar" id="bar" aria-label="Site">
      <a className="bar-name" href="#hero">Lim Kar Hong</a>
      {' '}
      <div className="bar-links">
        <a href="#explore">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M15.5 8.5l-2 5-5 2 2-5z" />
          </svg>
          <span>Explore</span>
        </a>
        <a href="#atlas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          <span>Map</span>
        </a>
        <a href="#where">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
          <span>When to go</span>
        </a>
        {/* the rest of the site, on a sheet: SiteMenu, app/behaviour/menu.js */}
        <button id="menuopen" type="button" aria-haspopup="dialog" aria-controls="menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8h16M4 16h16" />
          </svg>
          <span>Menu</span>
        </button>
      </div>
      {' '}
      <a className="bar-follow" data-where="bar" href="https://www.instagram.com/lim.karhong/">Follow</a>
    </nav>
  );
}

export function SiteMenu() {
  return (
    <dialog className="ask menu" id="menu" aria-labelledby="menuh">
      <button className="ask-x" type="button" aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
      </button>
      <div tabIndex={-1}>
        <h2 id="menuh">Menu</h2>
        <nav aria-label="More">{MORE.map(([name, href]) => <a key={href} href={href}>{name}</a>)}</nav>
      </div>
    </dialog>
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

export function Mood() {
  return (
    <section className="band mx" id="mood" aria-label="Colour and mood">
      <div className="wrap">
        <h2>Colour and mood</h2>
        {' '}
        <p className="lead">
          Each dot is a vertical photo, placed by its main colour. Pick a mood to filter the wheel and the grid.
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
        <button id="lbx" type="button" aria-label="Close">×</button>
      </div>
      {' '}
      <div className="lbs" id="lbs">
        <figure className="lbf" id="lbf">
          <img id="lbimg" alt="" />
        </figure>
        {' '}
        <button className="lbnav" id="lbp" type="button" aria-label="Previous photo">‹</button>
        <button className="lbnav" id="lbq" type="button" aria-label="Next photo">›</button>
      </div>
      {' '}
      <div className="lbc">
        <div>
          <h2 id="lbt" />
          <p id="lbcap" hidden />
          <textarea className="capin own" id="lbcapin" rows={2} maxLength={280} aria-label="Caption" placeholder="Write a caption (optional)" hidden />
        </div>
        {' '}
        <button id="lbask" className="askb" type="button" aria-haspopup="dialog">More</button>
      </div>
      {/* what the More sheet offers under its answers; ask.js moves it there */}
      <div hidden>
        <div className="lba" id="lba">
          <button id="lbtrip" className="tripsave" type="button" aria-pressed="false" hidden>+ Save to trip</button>
          <a id="lbmap" target="_blank" rel="noopener">Google Maps</a>
          <button id="lbcopy" type="button" hidden>Copy link</button>
          <button id="lbstory" type="button" aria-label="Make an Instagram Story image of this photo" hidden>Story</button>
          {WALLPAPERS && <button id="lbwall" type="button" aria-label="Ask for this photo as a phone wallpaper" hidden>
            Ask for wallpaper
          </button>}
          <button id="lbfav" className="own" type="button" aria-pressed="false">☆ Favourite</button>
          <a className="pg-follow" data-where="photo" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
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
