// The cover slideshow. Its photos are listed in app/slides.json, grouped by season in the order of the year.
// To add a photo: add an entry there (season, file name without .jpg, the colour shown while it loads,
// alt text, caption, and optionally where to keep the photo centred on narrow screens), and put the
// photo files in public/photos/<season>/ (the .jpg, the -1080.jpg phone copy and both .avif copies).
// Behaviour: app/behaviour/year.js.
import type React from 'react';
import slidesData from '../slides.json';

type Slide = { season: string; file: string; color: string; alt: string; caption: string; position?: string; place?: string };
const slides = slidesData as Slide[];

// Shows the opening photo as soon as the page arrives, without waiting for the page's scripts
// (app/behaviour/year.js picks up from here). Same choice of photo as year.js: the one a shared
// link names (#s-<season>-<file>), otherwise the first photo of the season it is now in Japan.
// It only sets image addresses, classes and the scroll position, so React can take over the page
// afterwards without redrawing it.
const BOOT = `(()=>{const y=document.getElementById('year'),sl=[...y.querySelectorAll('.slide')],
m=/^#s-([a-z0-9-]+)$/.exec(location.hash),slug=s=>(s.querySelector('img')?.dataset.src||'').replace(/^photos\\//,'').replace(/\\.jpg$/,'').replace('/','-'),
now=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
let i=m?sl.findIndex(s=>slug(s)===m[1]):-1;if(i<0)i=Math.max(0,sl.findIndex(s=>s.dataset.season===now));
const s=sl[i],im=s&&s.querySelector('img');if(!im)return;
s.dataset.loaded='1';im.fetchPriority='high';
s.querySelectorAll('source').forEach(x=>{x.srcset=x.dataset.srcset});
im.addEventListener('load',()=>{im.classList.add('in');s.style.setProperty('--photo','url("'+im.currentSrc+'")')},{once:true});
im.addEventListener('error',function f(){if(/\\.avif$/.test(im.currentSrc)&&s.querySelector('source[type="image/avif"]')){s.querySelectorAll('source[type="image/avif"]').forEach(x=>x.remove());im.src=im.dataset.src+'#jpg';return}im.removeEventListener('error',f)});
im.src=im.dataset.src;y.scrollLeft=i*y.clientWidth})()`;

export function Slideshow() {
  return (
    <>
    <div id="hero" aria-label="Slideshow">
      <div className="top">
        <h1 className="name">Lim Kar Hong</h1>
        {' '}
        <p className="tagline">Japan, season by season</p>
      </div>
      {' '}
      <main className="year" id="year" tabIndex={-1} aria-label="Photos, playing as a slideshow. Tap the right side or swipe for the next photo. Touch and hold to pause and hide the text.">
        {slides.map(s => (
          <section key={s.file} className="slide" data-season={s.season} style={{ '--c': s.color } as React.CSSProperties}>
            <picture>
              <source type="image/avif" media="(max-width: 799px)" data-srcset={`photos/${s.season}/${s.file}-1080.avif`} />
              <source type="image/avif" data-srcset={`photos/${s.season}/${s.file}.avif`} />
              <source media="(max-width: 799px)" data-srcset={`photos/${s.season}/${s.file}-1080.jpg`} />
              <img style={s.position ? { objectPosition: s.position } : undefined} data-src={`photos/${s.season}/${s.file}.jpg`} alt={s.alt} decoding="async" />
            </picture>
            {/* the caption opens the photo's place page, or its season's page when it has no place page */}
            <p className="cap"><a href={s.place ? `places/${s.place}/` : `seasons/${s.season}/`}>{s.caption}</a></p>
          </section>
        ))}
        <section className="slide end" data-bg="og.jpg" aria-label="End">
          <div className="end-in">
            <p className="end-kicker" id="end-kicker">
              <span id="next-season">Spring</span>
              {' '}is coming
            </p>
            {' '}
            <p className="end-title">See each season in Japan as it arrives.</p>
            {' '}
            <a className="end-follow" data-where="end-card" href="https://www.instagram.com/lim.karhong/">
              Follow @lim.karhong
            </a>
            {' '}
            <a className="end-map" href="#atlas">
              Explore the map{' '}
              <span aria-hidden="true">↓</span>
            </a>
            {' '}
            <button className="again" type="button">Start from spring</button>
          </div>
        </section>
      </main>
      {' '}
      <button className="nav prev" type="button" aria-label="Previous photo" />
      {' '}
      <button className="nav next" type="button" aria-label="Next photo" />
      {' '}
      <p className="hint" aria-hidden="true">Tap to skip, double-tap to like</p>
      {' '}
      <button className="play" type="button" aria-label="Pause slideshow"><span className="ilbl" aria-hidden="true">Pause</span></button>
      {' '}
      <button className="story" type="button" aria-label="Make an Instagram Story image of this photo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5.5" y="2.5" width="13" height="19" rx="3" />
          <path d="M12 8.5v7M8.5 12h7" />
        </svg>
        <span className="ilbl" aria-hidden="true">Story</span>
      </button>
      {' '}
      <button className="share" type="button" aria-label="Share this photo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
          <path d="M6 11.5H5v9h14v-9h-1" />
        </svg>
        <span className="ilbl" aria-hidden="true">Share</span>
      </button>
      {' '}
      <p className="sr-only" aria-live="polite" id="live" />
      {' '}
      <nav className="seasons" aria-label="Seasons">
        <a href="#" data-season="spring">Spring</a>
        {' '}
        <a href="#" data-season="summer">Summer</a>
        {' '}
        <a href="#" data-season="autumn">Autumn</a>
        {' '}
        <a href="#" data-season="winter">Winter</a>
      </nav>
      {' '}
      <a className="follow" data-where="slideshow" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
      {' '}
      <a className="tomap" href="#atlas">
        Map{' '}
        <span aria-hidden="true">↓</span>
      </a>
    </div>
    <script dangerouslySetInnerHTML={{ __html: BOOT }} />
    </>
  );
}
