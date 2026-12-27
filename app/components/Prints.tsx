// Whole photos laid one on top of the other like prints, each hung from one point in it, so that this point is always in the same place.
// The photos and their points are in app/data/piles.ts. FujiBand: the way in to /fuji/. The pages themselves: Pile.tsx.
// Sizes and places are all in app/pile.css, so the first print is right before any script runs.
import { fuji, type View } from '../data/piles';
import type { Photo } from '../data/photos';
import { B } from './sub/Shell';
import '../pile.css';

/** The three sizes of a photo: 400, 800 and 1600 px along its longer side. */
const set = (p: Photo, ext: string) => ([['thumb', 400], ['mid', 800], ['full', 1600]] as const).map(([k, px]) => `${B}/${p[k]}${ext} ${Math.round(px * Math.min(1, p.ar))}w`).join(', ');

/** now: the photo loads with the page; lazy: when it comes near the screen; else a script sets the addresses. */
export function Print({ p, now, lazy, sizes, alt }: { p: Photo; now?: boolean; lazy?: boolean; sizes: string; alt: string }) {
  return (
    <picture>
      {p.avif && (now || lazy ? <source type="image/avif" srcSet={set(p, '.avif')} sizes={sizes} /> : <source type="image/avif" data-srcset={set(p, '.avif')} sizes={sizes} />)}
      {now || lazy ? <img src={`${B}/${p.mid}.jpg`} srcSet={set(p, '.jpg')} sizes={sizes} alt={alt} decoding="async" loading={lazy ? 'lazy' : undefined} fetchPriority={now ? 'high' : undefined} draggable={false} />
        : <img data-src={`${B}/${p.mid}.jpg`} data-srcset={set(p, '.jpg')} sizes={sizes} alt={alt} decoding="async" draggable={false} />}
    </picture>
  );
}

export const hang = (v: View) => ({ '--x': v.x, '--y': v.y, '--r': +v.p.ar.toFixed(4) });
export type Style = React.CSSProperties;
/** the photo's tiny copy (gallery/first/), which stands in until it has arrived */
export const tiny = (p: Photo) => `url(${B}/gallery/first/${p.id}.avif)`;

// Right under the cover of the home page, and on the page of Mount Fuji's prefecture: four of the prints as they lie at the end of the day, with the
// first of the day on top, which grows into the first print of the page. sizes: small enough for the 800 px copies on a phone. On the home page
// their photos load with the Explore row's (app/behaviour/explore.js); lazy: elsewhere, when they come near the screen.
const BAND = ['pmxuhhzokncd86', 'pmxuhkz8x0vp3x', 'pmxuhjg55uvy6v', 'pmxuhm04w44q6q'];

export function FujiBand({ lazy }: { lazy?: boolean }) {
  const all = fuji(), list = BAND.map(id => all.find(v => v.p.id === id)!);
  return (
    <section className="fj-band" id="fuji" aria-labelledby="fjh">
      <a href={`${B}/fuji/`}>
        <span className="fj-box pile-box" aria-hidden="true">
          <span className="pile">
            {list.map((v, n) => (
              <span key={v.p.id} className={n === list.length - 1 ? 'pl in top' : 'pl in under'} style={hang(v) as Style}>
                <i style={{ '--c': v.p.sw, '--first': tiny(v.p) } as Style}><Print p={v.p} lazy={lazy} sizes="(max-width: 640px) 45vw, 460px" alt="" /></i>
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
