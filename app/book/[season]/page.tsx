// A season's book (/book/spring/ ...): one photo to a page, swiped sideways, ending on the next season.
// The photos are in app/data/books.ts, the look in app/season-book.css, what it does in app/behaviour/book.js.
import type { Metadata } from 'next';
import { BOOKS } from '../../data/books';
import { altOf, areaOf, byId, momentsFor, MONTHS_LONG, seasonPhotos, SEASONS, type Photo } from '../../data/photos';
import type { Season } from '../../data/moments';
import { answerFor } from '../../data/visit';
import { B } from '../../components/sub/Shell';
import { when } from '../../components/sub/Tiles';
import { seasonSlide, SlidePic } from '../../components/sub/Cards';
import { BookBehaviour } from '../../components/sub/BookBehaviour';
import { ogImage, SITE } from '../../components/sub/meta';
import '../../season-book.css';

const KANJI: Record<Season, string> = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
const IG = 'https://www.instagram.com/lim.karhong/';

// Back to a book doesn't open it again (season-book.css)
const BACK = `addEventListener('pagereveal',e=>{if(e.viewTransition&&window.navigation?.activation?.navigationType==='traverse')e.viewTransition.types?.add('back')})`;

// The other photos wait for the first one, so they never slow it down (their images are display:none meanwhile, as below
// the top photo of a place page: components/sub/Hero.tsx). Turning a page ends the wait (app/behaviour/book.js).
const HOLD = `(()=>{const d=document.documentElement,i=document.currentScript.closest('.bk-page').querySelector('img');if(!i||i.complete)return;
d.dataset.hold='';const go=()=>{delete d.dataset.hold};for(const e of ['load','error'])i.addEventListener(e,go,{once:true})})()`;

export const dynamicParams = false;
export const generateStaticParams = () => SEASONS.map(s => ({ season: s.key }));
const pagesOf = (s: Season) => BOOKS[s].map(byId).filter((p): p is Photo => !!p);

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const { season } = await params, s = SEASONS.find(x => x.key === season)!, n = pagesOf(s.key).length;
  const url = `${SITE}book/${s.key}/`, title = `${s.name} in Japan, in ${n} photos`;
  return {
    title: `${title} · Lim Kar Hong`, description: s.line, alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: s.line, images: [ogImage(`seasons-${s.key}`)] },
    twitter: { card: 'summary_large_image' },
  };
}

// "Ainokura, Gokayama, Toyama" -> the place, and where that is
function names(p: Photo) {
  const [place, ...rest] = p.placed ? p.label.split(', ') : ['Japan'];
  return { place, region: rest.join(', ') };
}

function BookPage({ p, n, season }: { p: Photo; n: number; season: Season }) {
  const { place, region } = names(p), area = areaOf(p), moment = momentsFor(p)[0], answer = answerFor(p.label);
  // the same place in the other seasons it was photographed in
  const others = area ? SEASONS.filter(s => s.key !== season && area.photos.some(x => x.month && x.season === s.key)) : [];
  // the copies are 800 and 1600 px along the longer side; a phone shows the print 84vw wide and needs the large one
  const w = Math.min(1, p.ar), set = (ext: string) => `${B}/${p.mid}${ext} ${Math.round(800 * w)}w, ${B}/${p.full}${ext} ${Math.round(1600 * w)}w`;
  const sizes = p.ar > 1 ? '(max-width: 799px) 100vw, 62vw' : '(max-width: 799px) 84vw, 40vw';
  return (
    <li className={`bk-page${n < 4 ? ' near' : ''}`} aria-label={`Photo ${n}`}>
      <div className="bk-print" style={{ '--ar': p.ar.toFixed(4), '--c': p.sw, '--first': `url(${B}/gallery/first/${p.id}.avif)` } as React.CSSProperties}>
        <picture>
          {p.avif && <source type="image/avif" srcSet={set('.avif')} sizes={sizes} />}
          <img src={`${B}/${p.full}.jpg`} srcSet={set('.jpg')} sizes={sizes} alt={altOf(p)}
            loading={n === 1 ? 'eager' : 'lazy'} fetchPriority={n === 1 ? 'high' : undefined} decoding="async" draggable={false} />
        </picture>
      </div>
      {n === 1 && <script dangerouslySetInnerHTML={{ __html: HOLD }} />}
      <div className="bk-cap">
        <h2>{place}</h2>
        <p>{region && <span>{region}</span>}<span>{when(p)}</span></p>
        <button type="button" className="bk-more" aria-haspopup="dialog">When and where</button>
      </div>
      {/* shown in the sheet by "When and where" */}
      <div className="bk-info" hidden>
        <h2>{place}</h2>
        {answer ? <>
          <p><b>When to go</b><br />{answer.when}</p>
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

export default async function Book({ params }: { params: Promise<{ season: string }> }) {
  const { season } = await params, at = SEASONS.findIndex(s => s.key === season), s = SEASONS[at], next = SEASONS[(at + 1) % 4];
  const list = pagesOf(s.key), sl = seasonSlide(next.key), here = seasonSlide(s.key);
  return (
    <div className="bk" data-now={s.key} data-count={list.length} data-season={s.key}>
      <script dangerouslySetInnerHTML={{ __html: BACK }} />
      {/* the next season's paper, which comes through as its page is turned to */}
      <div className="bk-paper" data-now={next.key} aria-hidden="true" />
      <header className="bk-head">
        <a className="bk-x" href={`${B}/#s-${s.key}-${here.file}`} aria-label="Close the book, back to the cover">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
        </a>
        <h1><span lang="ja" aria-hidden="true">{KANJI[s.key]}</span> {s.name}</h1>
        <p className="bk-n"><b>1</b> of {list.length}</p>
      </header>
      <main>
        <ol className="bk-strip" tabIndex={0} aria-label={`${s.name} in Japan, ${list.length} photos. Swipe or use the arrow keys.`}>
          {list.map((p, i) => <BookPage key={p.id} p={p} n={i + 1} season={s.key} />)}
          <li className="bk-page bk-end" data-now={next.key} aria-label="The next season">
            <a className="bk-print" aria-hidden="true" tabIndex={-1} href={`${B}/book/${next.key}/`} style={{ '--ar': '.75', '--c': sl.color, '--ct': sl.text, '--cs': sl.shade } as React.CSSProperties}>
              <SlidePic s={next.key} file={sl.file} sizes="(max-width: 640px) 84vw, 40vw" />
              <span lang="ja" aria-hidden="true">{KANJI[next.key]}</span>
            </a>
            <div className="bk-cap">
              <h2><a href={`${B}/book/${next.key}/`}>Turn to {next.name.toLowerCase()}</a></h2>
              <div className="bk-row">
                <a className="bk-follow" data-where={`book-${s.key}`} href={IG}>Follow @lim.karhong</a>
                <a className="bk-all" href={`${B}/seasons/${s.key}/`}>All {seasonPhotos(s.key).length} photos</a>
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
