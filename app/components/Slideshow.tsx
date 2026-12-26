// The cover slideshow: one photo per season, listed in app/slides.json in the order of the year. It plays from the
// season it is now in Japan, then the ones that follow (BOOT puts them in that order), then a last page: what comes next (app/data/next.ts).
// To add a photo: add an entry there (season, file name without .jpg, the colour shown while it loads,
// alt text, caption, optionally the colours of the type (text) and the shade behind it (shade), an extra patch of shade behind the caption where the photo is busy (pool, 0 to 1), where to keep the photo centred on narrow screens, and motion: snow, flurry, petals, leaves or water, app/behaviour/motion.js), and put the
// photo files in public/photos/<season>/ (the .jpg, the -1080.jpg phone copy and both .avif copies).
// Most phones (sharp screens) get the full-size copy; the -1080 copy is for older, lower-density screens.
// Wide screens show the four seasons side by side (PANELS below and app/behaviour/panels.js): the season
// on show is the slideshow, the other three show their own season's photo.
// Behaviour: app/behaviour/year.js.
import type React from 'react';
import slidesData from '../slides.json';
import former from '../former-slides.json';
import { BOOKS } from '../data/books';
import { NEXT } from '../data/next';
import alts from '../data/alts.json';
import { SMALL_COVER, SMALL_PANEL, FIRST } from '../cover-media';

type Slide = { season: string; file: string; color: string; text?: string; shade?: string; pool?: number; alt: string; caption: string; position?: string; place?: string; motion?: string };
const slides = slidesData as Slide[];
const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
const NAMES: Record<string, [string, string]> = { spring: ['Spring', '春'], summer: ['Summer', '夏'], autumn: ['Autumn', '秋'], winter: ['Winter', '冬'] };

// Each photo's own colours: --c while it loads, --ct for the type on it, --cs for the soft shade behind the type,
// --pool for how strong an extra patch of that shade sits behind the caption (busy photos only).
const colours = (s: Slide) => ({ '--c': s.color, ...(s.text && s.shade ? { '--ct': s.text, '--cs': s.shade } : {}), ...(s.pool ? { '--pool': s.pool } : {}) } as React.CSSProperties);

// Keeps hyphenated place names on one line.
const unbroken = (text: string) => text.split(/(\S+-\S+)/).map((t, i) => (i % 2 ? <span key={i} className="nb">{t}</span> : t));

// The season's character with its name running down underneath.
const SeasonMark = ({ season }: { season: string }) => (
  <span className="mark" data-season={season}>
    <span className="s-char" lang="ja">{NAMES[season][1]}</span>
    <span className="en">{NAMES[season][0]}</span>
  </span>
);

// Shows the opening photo as soon as the page arrives, without waiting for the page's scripts
// (app/behaviour/year.js picks up from here). Same choice of photo as year.js: the one a shared
// link names (#s-<season>-<file>), otherwise the first photo of the season it is now in Japan.
// A link to a photo that used to be on the cover (app/former-slides.json) opens it full screen from the atlas instead.
// When a link opens one photo (#photo-<id>), the cover behind it waits until that photo has arrived (app/layout.tsx).
// It only sets image addresses, classes, the slides' order and the scroll position, so React can take over the page
// afterwards without redrawing it.
const BOOT = `(()=>{const y=document.getElementById('year'),m=/^#s-([a-z0-9-]+)$/.exec(location.hash),slug=s=>(s.querySelector('img')?.dataset.src||'').replace(/^photos\\//,'').replace(/\\.jpg$/,'').replace('/','-'),
now=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
const f=m&&${JSON.stringify(former)}[m[1]];if(f){history.replaceState(history.state,'','#photo-'+f);window.__share&&__share(f)}
const O=['spring','summer','autumn','winter'];[...y.children].forEach(s=>{s.style.order=s.dataset.season?(O.indexOf(s.dataset.season)-O.indexOf(now)+4)%4:4});
const sl=window.__pnl.S();let i=m?sl.findIndex(s=>slug(s)===m[1]):-1;if(i<0)i=Math.max(0,sl.findIndex(s=>s.dataset.season===now));
const s=sl[i],im=s&&s.querySelector('img');if(!im)return;
s.dataset.loaded='1';im.fetchPriority='high';
window.__pnl.F(s);
im.addEventListener('load',()=>{im.classList.add('in');s.style.setProperty('--photo','url("'+im.currentSrc+'")');window.__pnl&&window.__pnl.load()},{once:true});
im.addEventListener('error',function f(){if(/\\.avif$/.test(im.currentSrc)&&s.querySelector('source[type="image/avif"]')){s.querySelectorAll('source[type="image/avif"]').forEach(x=>x.remove());im.src=im.dataset.src+'#jpg';return}im.removeEventListener('error',f)});
const go=()=>{s.querySelectorAll('source').forEach(x=>{x.srcset=x.dataset.srcset});im.src=im.dataset.src};
if(window.__photo1st)window.__photo1st.then(go);else go();window.__pnl&&window.__pnl.L(i);y.scrollLeft=i*y.clientWidth})()`;

// Wide screens (1000 px and wider, landscape): the four seasons side by side. The season on show gets
// 40% of the width and is the slideshow itself (#year moves to its place); the others share the rest.
// Every panel is as wide as the open one: --at moves it (in panel widths) and --cut trims both sides of the
// closed ones, so nothing is laid out again while they open and close.
// Runs before BOOT so the opening photo is laid out right first time; app/behaviour/panels.js keeps it up to date.
const PANELS = `(()=>{const h=document.getElementById('hero'),y=document.getElementById('year'),mq=matchMedia('(min-width:1000px) and (min-aspect-ratio:5/4)');let last='';
const load=()=>{if(!mq.matches)return;h.querySelectorAll('.pn source[data-srcset]').forEach(x=>{x.srcset=x.dataset.srcset;x.removeAttribute('data-srcset')});h.querySelectorAll('.pn img[data-src]').forEach(x=>{x.addEventListener('load',()=>x.classList.add('in'),{once:true});x.src=x.dataset.src;x.removeAttribute('data-src')})};
// the name, season, menu and Follow take the colours of the photo on show; on wide screens the name sits on the first panel
const tint=(n,e)=>{for(const v of ['ct','cs']){const c=e&&e.style.getPropertyValue('--'+v);c?h.style.setProperty('--'+n+v,c):h.style.removeProperty('--'+n+v)}};
// the slides in the order they play (BOOT sets it)
const S=()=>[...y.children].sort((a,b)=>(a.style.order||0)-(b.style.order||0));
// a slide's season; the last page is on the season that comes next (data-next, year.js)
const sea=e=>e&&(e.dataset.season||e.dataset.next);
let at=0;const L=k=>{const on=mq.matches,was=h.classList.contains('pnl'),sl=S(),i=k!=null?k:on!==was?at:Math.round(y.scrollLeft/(y.clientWidth||1));at=i;
const s0=sl[i];if(sea(s0)){h.dataset.season=sea(s0);tint('now-',s0);const p0=h.querySelector('.pn');tint('name-',on&&p0&&p0.dataset.season!==sea(s0)?p0:s0)}
h.classList.toggle('pnl',on);
if(on){const ps=[...h.querySelectorAll('.pn')];if(!ps.length)return;const s=sea(sl[i])||last||ps[0].dataset.season;if(last&&s!==last&&h.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)h.querySelectorAll('.follow,.acts,.pn .mark').forEach(e=>{if(!e.closest('.pn')||e.closest('.on')||e.dataset.season===s)e.animate([{opacity:0},{opacity:0,offset:.55},{}],700)});
last=s;const n=ps.length,W=n>1?40:100,o=n>1?60/(n-1):0;h.style.setProperty('--aw',W+'%');h.style.setProperty('--cut',(1-o/W)*50+'%');let x=0;
for(const p of ps){const a=p.dataset.season===s;p.style.setProperty('--at',(a?x:x-(W-o)/2)/W);p.classList.toggle('on',a);if(a){h.style.setProperty('--at',x/W);h.style.setProperty('--al',x+'%')}x+=a?W:o}}
if(on!==was&&k==null){y.style.scrollSnapType='none';y.scrollLeft=i*y.clientWidth;y.style.scrollSnapType=''}};
// the tiny copy of a slide's photo, behind it until the full one arrives
const F=s=>{const im=s.querySelector('img');s.style.setProperty('--first','url("'+new URL(im.dataset.src.replace('.jpg','${FIRST}'),document.baseURI).href+'")');if(im.style.objectPosition)s.style.backgroundPosition=im.style.objectPosition};
window.__pnl={L,S,F,load,mq}})()`;

export function Slideshow() {
  return (
    <>
    <section id="hero" aria-label="Slideshow">
      <div className="top">
        <h1 className="name">Lim Kar Hong</h1>
      </div>
      {' '}
      {/* the season on show, set down the right edge like a book spine (wide screens: on each panel instead) */}
      <div className="spine" aria-hidden="true">
        {SEASON_ORDER.map(season => <SeasonMark key={season} season={season} />)}
      </div>
      {' '}
      <div className="year" id="year" role="group" tabIndex={-1} aria-label="Photos, playing as a slideshow. Swipe for the next photo. Tap for the seasons and sharing. Touch and hold to pause and hide the text.">
        {slides.map(s => (
          <section key={s.file} className="slide" data-season={s.season} data-motion={s.motion} style={colours(s)}>
            <picture>
              <source type="image/avif" media={SMALL_COVER} data-srcset={`photos/${s.season}/${s.file}-1080.avif`} />
              <source type="image/avif" data-srcset={`photos/${s.season}/${s.file}.avif`} />
              <source media={SMALL_COVER} data-srcset={`photos/${s.season}/${s.file}-1080.jpg`} />
              <img style={s.position ? { objectPosition: s.position } : undefined} data-src={`photos/${s.season}/${s.file}.jpg`} alt={s.alt} decoding="async" />
            </picture>
            {/* the caption opens the photo's place page, or its season's page when it has no place page */}
            <p className="cap"><a href={s.place ? `places/${s.place}/` : `seasons/${s.season}/`}>{unbroken(s.caption)}</a></p>
            {/* the way into the season's book (app/book), on the same line as Follow */}
            <a className="into" href={`book/${s.season}/`}>{BOOKS[s.season as keyof typeof BOOKS].length} {s.season} photos</a>
          </section>
        ))}
        {/* the last page: the next moment's photo sinks into the paper of its season. year.js fills in which one, and in how many days */}
        <section className="slide end" data-soon={JSON.stringify(NEXT.map(n => ({ ...n, alt: (alts as Record<string, string>)[n.photo] })))} aria-label="What comes next">
          <picture>
            <source type="image/avif" />
            <img alt="" decoding="async" />
          </picture>
          <div className="cap">
            <p className="end-when"><a href="seasons/spring/">Spring is next</a></p>
            <p className="end-why">See each season in Japan as it arrives.</p>
          </div>
          <button className="into again" type="button">Start again</button>
        </section>
      </div>
      {' '}
      {/* wide screens: the other seasons beside the slideshow; tapping one goes to that season */}
      <div className="panels" aria-hidden="true">
        {SEASON_ORDER.map(season => {
          const f = slides.find(x => x.season === season);
          if (!f) return null;
          return (
            <button key={season} type="button" tabIndex={-1} className="pn" data-season={season} style={colours(f)}>
              <picture>
                <source type="image/avif" media={SMALL_PANEL} data-srcset={`photos/${season}/${f.file}-1080.avif`} />
                <source type="image/avif" data-srcset={`photos/${season}/${f.file}.avif`} />
                <source media={SMALL_PANEL} data-srcset={`photos/${season}/${f.file}-1080.jpg`} />
                <img data-src={`photos/${season}/${f.file}.jpg`} alt="" decoding="async" style={f.position ? { objectPosition: f.position } : undefined} />
              </picture>
              <span className="pn-go">See {season}</span>
              <SeasonMark season={season} />
            </button>
          );
        })}
      </div>
      {' '}
      <button className="nav prev" type="button" aria-label="Previous photo" />
      {' '}
      <button className="nav next" type="button" aria-label="Next photo" />
      {' '}
      <p className="hint" aria-hidden="true">Swipe for the next season</p>
      {' '}
      {/* out of the way until the photo is tapped (or the mouse moves, or they get keyboard focus): year.js */}
      <nav className="seasons" aria-label="Choose a season">
        {SEASON_ORDER.map(season => (
          <a key={season} href="#" data-season={season}>
            {NAMES[season][0]}
            <span className="s-char" lang="ja" aria-hidden="true">{NAMES[season][1]}</span>
          </a>
        ))}
      </nav>
      {' '}
      <div className="acts">
        <button className="story" type="button" aria-label="Make an Instagram Story image of this photo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5.5" y="2.5" width="13" height="19" rx="3" />
            <path d="M12 8.5v7M8.5 12h7" />
          </svg>
          <span className="ilbl" aria-hidden="true">Story</span>
        </button>
        <button className="share" type="button" aria-label="Share this photo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
            <path d="M6 11.5H5v9h14v-9h-1" />
          </svg>
          <span className="ilbl" aria-hidden="true">Share</span>
        </button>
        <button className="play" type="button" aria-label="Pause slideshow">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="i-pause" d="M9 5.5v13M15 5.5v13" />
            <path className="i-play" d="M8 5.5v13l10.5-6.5z" />
          </svg>
          <span className="ilbl" aria-hidden="true">Pause</span>
        </button>
        <a className="tomap" href="#atlas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.4" />
          </svg>
          <span className="ilbl">Map</span>
        </a>
      </div>
      {' '}
      <p className="sr-only" aria-live="polite" id="live" />
      {' '}
      <a className="follow" data-where="slideshow" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
    </section>
    <script dangerouslySetInnerHTML={{ __html: PANELS }} />
    <script dangerouslySetInnerHTML={{ __html: BOOT }} />
    </>
  );
}
