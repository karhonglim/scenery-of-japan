// Whole photos laid one on top of the other like prints, each hung from one point in it, so that this point is always in the same place.
// The photos and their points are in app/data/piles.ts. PilePage: the pages /fuji/ and /book/people/. FujiBand: the way in on the home page.
// Sizes and places are all in app/pile.css, so the first print is right before any script runs.
import { fuji, type View } from '../data/piles';
import { altOf, type Photo } from '../data/photos';
import { PileBehaviour } from './sub/PileBehaviour';
import { B, Page, type End } from './sub/Shell';
import { tileData } from './sub/Tiles';
import '../pile.css';

/** The three sizes of a photo: 400, 800 and 1600 px along its longer side. */
const set = (p: Photo, ext: string) => ([['thumb', 400], ['mid', 800], ['full', 1600]] as const).map(([k, px]) => `${B}/${p[k]}${ext} ${Math.round(px * Math.min(1, p.ar))}w`).join(', ');

/** now: the photo loads with the page; else a script sets the addresses. */
function Print({ p, now, sizes, alt }: { p: Photo; now?: boolean; sizes: string; alt: string }) {
  return (
    <picture>
      {p.avif && (now ? <source type="image/avif" srcSet={set(p, '.avif')} sizes={sizes} /> : <source type="image/avif" data-srcset={set(p, '.avif')} sizes={sizes} />)}
      {now ? <img src={`${B}/${p.mid}.jpg`} srcSet={set(p, '.jpg')} sizes={sizes} alt={alt} decoding="async" fetchPriority="high" draggable={false} />
        : <img data-src={`${B}/${p.mid}.jpg`} data-srcset={set(p, '.jpg')} sizes={sizes} alt={alt} decoding="async" draggable={false} />}
    </picture>
  );
}

const hang = (v: View) => ({ '--x': v.x, '--y': v.y, '--r': +v.p.ar.toFixed(4) });
type Style = React.CSSProperties;

/** A page that is one pile. The first print lies there, the others wait outside the page on the side they were taken (app/behaviour/pile.js);
 *  at the end the pile is dealt out as one sheet. id: its paper and the name its end is counted under. still: what never moves. sheet: the words beside the sheet.
 *  deep: the paper of the last page, for a pile that ends at night. */
export function PilePage({ id, title, line, still, sheet, list, end, deep }: { id: string; title: string; line: string; still: string; sheet: string; list: View[]; end: End; deep?: string }) {
  const first = list[0];
  return (
    <Page season={id} end={end}>
      {/* the paper of the first photo; pile.js sets those of the others */}
      <style>{`.pg[data-now=${id}]{--paper:${first.paper}${deep ? `;--deep:${deep};--pale:#e6ebf4` : ''}}`}</style>
      <div className="pw" data-pile={id} style={{ '--n': list.length } as Style}>
        <div className="pw-stage pile-box">
          <header style={hang(first) as Style}><h1>{title}</h1><p>{line} <b>{still}</b></p></header>
          <i className="pw-tick l" /><i className="pw-tick r" /><i className="pw-tick b" />
          <ol className="pile" data-group="pile">
            {list.map((v, n) => (
              <li key={v.p.id} className={n ? 'pl' : 'pl in top'} data-big={v.big} data-place={v.place} data-line={v.line} data-paper={v.paper} data-night={v.night ? '' : undefined}
                style={{ ...hang(v), '--i': n, '--dx': +Math.sin(v.to).toFixed(3), '--dy': +(-Math.cos(v.to)).toFixed(3), '--turn': `${(n % 2 ? -1 : 1) * (7 + n % 3 * 3)}deg` } as Style}>
                <button type="button" {...tileData(v.p)} tabIndex={n ? -1 : 0} aria-label={`${v.big}, ${v.place}. ${v.line}`} style={{ '--c': v.p.sw, ...(n ? {} : { '--first': `url(${B}/gallery/first/${v.p.id}.avif)` }) } as Style}>
                  <Print p={v.p} now={!n} sizes="(min-aspect-ratio: 1/1) 42vh, 80vw" alt={altOf(v.p)} />
                </button>
              </li>
            ))}
          </ol>
          <div className="pw-say" aria-live="polite">
            <b className="pw-big">{first.big}</b>
            <p><b>{first.place}</b> <span>{first.line}</span></p>
          </div>
          <span className="pw-cue" aria-hidden="true">Scroll<svg viewBox="0 0 12 16"><path d="M6 1v13M1 9.5 6 14.5 11 9.5" /></svg></span>
          <p className="pw-all">{sheet}</p>
        </div>
      </div>
      <PileBehaviour />
    </Page>
  );
}

// Right under the cover of the home page: four of the prints as they lie at the end of the day, with the first of the day on top, which grows
// into the first print of the page. sizes: small enough for the 800 px copies on a phone. Their photos load with the Explore row's (app/behaviour/explore.js).
const BAND = ['pmxuhhzokncd86', 'pmxuhkz8x0vp3x', 'pmxuhjg55uvy6v', 'pmxuhm04w44q6q'];

export function FujiBand() {
  const all = fuji(), list = BAND.map(id => all.find(v => v.p.id === id)!);
  return (
    <section className="fj-band" id="fuji" aria-labelledby="fjh">
      <a href={`${B}/fuji/`}>
        <span className="fj-box pile-box" aria-hidden="true">
          <span className="pile">
            {list.map((v, n) => (
              <span key={v.p.id} className={n === list.length - 1 ? 'pl in top' : 'pl in under'} style={hang(v) as Style}>
                <i style={{ '--c': v.p.sw } as Style}><Print p={v.p} sizes="(max-width: 640px) 45vw, 460px" alt="" /></i>
              </span>
            ))}
          </span>
        </span>
        {' '}
        <span className="fj-words">
          <strong id="fjh" role="heading" aria-level={2}>{all.length} views of Mount Fuji</strong>
          {' '}
          <span>Two years of photographs, laid out as one day.</span>
          {' '}
          <b>See the day</b>
        </span>
      </a>
    </section>
  );
}
