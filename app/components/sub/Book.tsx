// A photo book: one photo to a page, swiped sideways. The season books (/book/winter/ ...) and the one of people (/book/people/)
// share it. The photos are in app/data/books.ts, the look in app/season-book.css, what it does in app/behaviour/book.js.
import { Fragment } from 'react';
import { altOf, areaOf, momentsFor, MONTHS_LONG, SEASONS, type Photo } from '../../data/photos';
import type { Season } from '../../data/moments';
import { linesFor, YEAR } from '../../data/forecast';
import { answerFor } from '../../data/visit';
import { B } from './Shell';
import { placeOf, when } from './Tiles';
import { KANJI, seasonSlide, SlidePic } from './Cards';
import { BookBehaviour } from './BookBehaviour';
import '../../season-book.css';

const IG = 'https://www.instagram.com/lim.karhong/';

// Back to a book doesn't open it again (season-book.css)
const BACK = `addEventListener('pagereveal',e=>{if(e.viewTransition&&window.navigation?.activation?.navigationType==='traverse')e.viewTransition.types?.add('back')})`;

// The other photos wait for the first one, so they never slow it down (their images are display:none meanwhile, as below
// the top photo of a place page: Hero.tsx). Turning a page ends the wait (app/behaviour/book.js).
const HOLD = `(()=>{const d=document.documentElement,i=document.currentScript.closest('.bk-page').querySelector('img');if(!i||i.complete)return;
d.dataset.hold='';const go=()=>{delete d.dataset.hold};for(const e of ['load','error'])i.addEventListener(e,go,{once:true})})()`;

function BookPage({ p, n }: { p: Photo; n: number }) {
  const { place, where } = placeOf(p), area = areaOf(p), moment = momentsFor(p)[0], answer = answerFor(p.label), ahead = linesFor(p.label);
  // the same place in the other seasons it was photographed in
  const others = area ? SEASONS.filter(s => s.key !== p.season && area.photos.some(x => x.month && x.season === s.key)) : [];
  // the copies are 800 and 1600 px along the longer side; a phone shows the print 84vw wide and needs the large one
  const w = Math.min(1, p.ar), set = (ext: string) => `${B}/${p.mid}${ext} ${Math.round(800 * w)}w, ${B}/${p.full}${ext} ${Math.round(1600 * w)}w`;
  const sizes = p.ar > 1 ? '(max-width: 799px) 100vw, 62vw' : '(max-width: 799px) 84vw, 40vw';
  return (
    <li className={`bk-page${p.ar > 1 ? ' wide' : ''}${n < 4 ? ' near' : ''}`} aria-label={`Photo ${n}`}>
      <div className="bk-print" style={{ '--ar': p.ar.toFixed(4), '--c': p.sw, '--first': `url(${B}/gallery/first/${p.id}.avif)` } as React.CSSProperties}>
        <picture>
          {p.avif && <source type="image/avif" srcSet={set('.avif')} sizes={sizes} />}
          <img src={`${B}/${p.full}.jpg`} srcSet={set('.jpg')} sizes={sizes} alt={altOf(p)}
            loading={n === 1 ? 'eager' : 'lazy'} fetchPriority={n === 1 ? 'high' : undefined} decoding="async" draggable={false} />
        </picture>
      </div>
      {n === 1 && <script dangerouslySetInnerHTML={{ __html: HOLD }} />}
      <div className="bk-cap">
        <h2>{place}{where && `, ${where}`}</h2>
        {p.cap && <p className="bk-say">{p.cap}</p>}
        <p><span>{when(p)}</span></p>
        <button type="button" className="bk-more" aria-haspopup="dialog">When and where</button>
      </div>
      {/* shown in the sheet by "When and where" */}
      <div className="bk-info" hidden>
        <h2>{p.placed ? p.label : 'Japan'}</h2>
        {answer ? <>
          <p><b>When to go</b><br />{answer.when}</p>
          {ahead.length > 0 && <p><b>In {YEAR}</b>{ahead.map(l => <Fragment key={l}><br />{l}</Fragment>)}</p>}
          <p><b>How to get there</b><br />{answer.how}</p>
          {answer.know && <p><b>Good to know</b><br />{answer.know}</p>}
          <p className="bk-chk">Checked in {MONTHS_LONG[+answer.checked.slice(5) - 1]} {answer.checked.slice(0, 4)}. Times and dates can change.</p>
        </> : moment && <p><b>{moment.name}</b><br />Usually {moment.when}</p>}
        <p><b>This photo</b><br />{when(p)}{p.set ? <><br />{p.set}</> : null}</p>
        <nav aria-label={place}>
          {(p.lat != null || area) && <a href={`${B}/#photo-${p.id}`}>See it on the map</a>}
          {area && <a href={`${B}/places/${area.slug}/`}>{area.photos.length} photos of {area.name}</a>}
          {area && others.length > 0 && others.map(s => <a key={s.key} href={`${B}/places/${area.slug}/#${s.key}`}>{area.name} in {s.name.toLowerCase()}</a>)}
        </nav>
      </div>
    </li>
  );
}

/** id: its address (/book/<id>/) and its paper (data-now in book.css). char and name: its title. close: where the cross leads; back: to the
 *  page the visitor came from, when that is on this site. next: the season's book that its last page turns to. all: the link beside Follow. */
export function Book({ id, char, name, title, photos, close, back, next, all }: {
  id: string; char: string; name: string; title: string; photos: Photo[]; close: string; back?: boolean; next: Season; all: { href: string; text: string };
}) {
  const s = SEASONS.find(x => x.key === next)!, sl = seasonSlide(next), n = photos.length;
  return (
    <div className="bk" data-now={id} data-count={n} data-season={id}>
      <script dangerouslySetInnerHTML={{ __html: BACK }} />
      {/* the next season's paper, which comes through as its page is turned to */}
      <div className="bk-paper" data-now={next} aria-hidden="true" />
      <header className="bk-head">
        <a className="bk-x" href={close} data-back={back ? '' : undefined} aria-label="Close the book">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
        </a>
        <h1><span lang="ja" aria-hidden="true">{char}</span> {name}</h1>
        <p className="bk-n"><b>1</b> of {n}</p>
      </header>
      <main>
        <ol className="bk-strip" tabIndex={0} aria-label={`${title}, ${n} photos. Swipe or use the arrow keys.`}>
          {photos.map((p, i) => <BookPage key={p.id} p={p} n={i + 1} />)}
          <li className="bk-page bk-end" data-now={next} aria-label="The next book">
            <a className="bk-print" aria-hidden="true" tabIndex={-1} href={`${B}/book/${next}/`} style={{ '--ar': '.75', '--c': sl.color, '--ct': sl.text, '--cs': sl.shade } as React.CSSProperties}>
              <SlidePic s={next} file={sl.file} sizes="(max-width: 640px) 84vw, 40vw" />
              <span lang="ja" aria-hidden="true">{KANJI[next]}</span>
            </a>
            <div className="bk-cap">
              <h2><a href={`${B}/book/${next}/`}>Turn to {s.name.toLowerCase()}</a></h2>
              <div className="bk-row">
                <a className="bk-follow" data-where={`book-${id}`} href={IG}>Follow @lim.karhong</a>
                <a className="bk-all" href={all.href}>{all.text}</a>
              </div>
            </div>
          </li>
        </ol>
      </main>
      <button type="button" className="bk-nav bk-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7" /></svg></button>
      <button type="button" className="bk-nav bk-next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7" /></svg></button>
      <dialog className="bk-sheet" aria-label="When and where">
        <button type="button" className="bk-shut" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg></button>
        <div tabIndex={-1} />
      </dialog>
      <BookBehaviour />
    </div>
  );
}
