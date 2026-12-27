// The cover: the year in 72 small seasons (app/data/small-seasons.json). It opens on the one it is now in Japan and turns
// with a swipe or along the marks at its foot, one mark for each: tall where there is a photo, short where the page is
// still blank. It never moves by itself. Wide screens show the pages side by side, like a strip of prints.
// The photos load when their page comes near. Behaviour: app/behaviour/year.js. Styles: app/cover.css.
import type React from 'react';
import localFont from 'next/font/local';
import former from '../former-slides.json';
import { SMALL, type SmallSeason } from '../data/small-seasons';
import { MONTHS } from '../data/photos';

// The 72 names only, 160 characters, SIL Open Font License: public/fonts/OFL-ShipporiMinchoB1.txt
const names72 = localFont({ src: '../fonts/shippori-mincho-b1-72.woff2', weight: '500', style: 'normal', display: 'swap', variable: '--names72' });

// Pages repeated past each end (year.js fills them in), so the year goes round: enough for the widest screens.
export const EDGE = 3;

// What the opening photo needs before anything else (HEAD, in app/page.tsx): the day each small season starts and its photo.
// The date is the one in Japan, wherever the visitor is.
const TABLE = SMALL.map(s => [s.at, s.img || '']);
export const HEAD = `(()=>{const T=${JSON.stringify(TABLE)},d=new Date(Date.now()+324e5),md=String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0');
let t=-1,b='';T.forEach((x,i)=>{if(x[0]<=md&&x[0]>=b){b=x[0];t=i}});if(t<0)t=T.reduce((m,x,i)=>x[0]>T[m][0]?i:m,0);
const F=${JSON.stringify(Object.fromEntries(SMALL.filter(s => s.cover).map(s => [s.cover!.replace('/', '-'), s.n])))},O=${JSON.stringify(former)},m=/^#s-([a-z0-9-]+)$/.exec(location.hash);
if(m&&F[m[1]])history.replaceState(history.state,'','#season-'+F[m[1]]);else if(m&&O[m[1]]){history.replaceState(history.state,'','#photo-'+O[m[1]]);window.__share&&__share(O[m[1]])}
const s=/^#season-(\\d+)$/.exec(location.hash),i=s&&T[s[1]-1]?s[1]-1:t;window.__now72={t,i};window.__at72=T.map(x=>x[0]);
if(T[i][1]&&!window.__photo1st)for(const u of [T[i][1]+'.avif']){const l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.href=u;l.fetchPriority='high';document.head.appendChild(l)}})()`;

// Right after the pages: puts the right one on show, and its photo in, without waiting for the page's scripts.
// It only sets addresses, classes, styles and the scroll position, so React can take over afterwards without redrawing anything.
const BOOT = `(()=>{const h=document.getElementById('hero'),y=document.getElementById('year'),{t,i}=window.__now72,s=y.children[i+${EDGE}];
h.style.setProperty('--t',t);h.style.setProperty('--i',i);
for(const v of ['ct','cs'])h.style.setProperty('--now-'+v,s.style.getPropertyValue('--'+v));
s.classList.add('on');h.querySelectorAll('.rule i')[i].classList.add('at');h.classList.toggle('away',i!==t);h.classList.toggle('nophoto',!s.dataset.photo);
y.scrollLeft=s.offsetLeft-(y.clientWidth-s.offsetWidth)/2;
const im=s.querySelector('img');if(!im)return;s.dataset.loaded='1';im.fetchPriority='high';
s.style.setProperty('--first','url("'+new URL('gallery/first/'+s.dataset.photo+'.avif',document.baseURI).href+'")');
im.addEventListener('load',()=>im.classList.add('in'),{once:true});
im.addEventListener('error',()=>{const o=s.querySelector('source');if(o){o.remove();im.src=im.dataset.src+'#jpg'}},{once:true});
const go=()=>{const o=s.querySelector('source');o.srcset=o.dataset.srcset;im.src=im.dataset.src};
if(window.__photo1st)window.__photo1st.then(go);else go()})()`;

const Page = ({ s }: { s: SmallSeason }) => (
  <section className={'slide' + (s.photo ? '' : ' blank') + (s.up ? ' up' : '')} data-n={s.n} data-photo={s.photo} data-motion={s.motion}
    style={{ '--ct': s.text, '--cs': s.shade, ...(s.sw && { '--c': s.sw }), ...(s.up && { '--up': s.up + '%' }) } as React.CSSProperties}>
    {s.img
      ? <picture>
          <source type="image/avif" data-srcset={`${s.img}.avif`} />
          <img data-src={`${s.img}.jpg`} alt={s.alt} decoding="async" style={s.pos ? { objectPosition: s.pos } : undefined} />
        </picture>
      : <span className="mount" aria-hidden="true" />}
    <p className="ko" lang="ja" aria-hidden="true">{s.ja}</p>
    <div className="cap">
      <h2>{s.name}</h2>
      <p>{s.line || 'I have not found it yet.'}</p>
      <small>{s.dates}{s.place && <>, <a href={s.href}>{s.place}</a></>}</small>
    </div>
  </section>
);

// the first small season to start in each month, for the names of the months along the marks
const starts = MONTHS.map((m, k) => [m, SMALL.findIndex(s => +s.at.slice(0, 2) === k + 1)] as const);

export function SmallSeasons() {
  return (
    <>
      <section id="hero" className={names72.variable} aria-label="The year in 72 small seasons">
        <canvas className="flip" aria-hidden="true" />
        <div className="year" id="year" role="group" tabIndex={-1} aria-label="One page for each small season. Swipe for the next one. Tap for a Story, sharing and more photos. Touch and hold to hide the text.">
          {Array.from({ length: EDGE }, (_, k) => <section key={'a' + k} className="slide edge" aria-hidden="true" />)}
          {SMALL.map(s => <Page key={s.n} s={s} />)}
          {Array.from({ length: EDGE }, (_, k) => <section key={'b' + k} className="slide edge" aria-hidden="true" />)}
        </div>
        <h1 className="name">Lim Kar Hong</h1>
        {/* out of the way until the photo is tapped (or the mouse moves, or they get keyboard focus): year.js */}
        <div className="acts">
          <button className="story" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="2.5" width="13" height="19" rx="3" /><path d="M12 8.5v7M8.5 12h7" /></svg>
            <span>Story</span>
          </button>
          <button className="share" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" /><path d="M6 11.5H5v9h14v-9h-1" /></svg>
            <span>Share</span>
          </button>
          <a className="tobook" href="book/winter/">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 4.7v13.6c3.5-.2 6.5.3 8.5 1.9 2-1.6 5-2.1 8.5-1.9V4.7C17 4.5 14 5 12 6.5zM12 6.5v13.5" /></svg>
            <span>Book</span>
          </a>
        </div>
        {/* the year: one mark for each small season. Slide along it, tap it, or use the arrow keys */}
        <div className="rule" role="slider" tabIndex={0} aria-label="Small season" aria-valuemin={1} aria-valuemax={72} aria-valuenow={1}>
          {SMALL.map((s, k) => <i key={s.n} className={s.photo ? undefined : 'no'} style={{ '--k': k } as React.CSSProperties} />)}
          {starts.map(([m, k]) => <span key={m} style={{ '--k': k } as React.CSSProperties}>{m}</span>)}
          <b aria-hidden="true">Today</b>
        </div>
        <p className="hint" aria-hidden="true">Japan has 72 small seasons. Slide to turn the year.</p>
        <p className="sr-only" aria-live="polite" id="live" />
      </section>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
    </>
  );
}
