// The photos of the place and season pages: each shown whole, with its place and its story under it. Each one carries what the
// full-screen viewer needs (app/behaviour/viewer.js reads it from the button), so the page needs no extra data.
import { altOf, areaOf, MONTHS_LONG, type Photo } from '../../data/photos';
import { ALONE } from '../../data/season-pages';
import { B } from './Shell';

export const when = (p: Photo) => p.month ? `${MONTHS_LONG[p.month - 1]} ${p.year}` : p.season[0].toUpperCase() + p.season.slice(1);
const src = (p: Photo, size: 'mid' | 'full') => `${B}/${p[size]}`;

// <picture> with the AVIF copy first; the JPEG for browsers without AVIF
export function Pic({ p, size = 'mid', sizes, alt = altOf(p), eager, vt, defer, pos }: { p: Photo; size?: 'mid' | 'full' | 'hero' | 'card'; sizes?: string; alt?: string; eager?: boolean; vt?: string; defer?: boolean; pos?: string }) {
  const style = vt || pos ? { viewTransitionName: vt, objectPosition: pos } as React.CSSProperties : undefined;
  // cards: the 400 px thumbnail is enough for most screens, the 800 px copy for wide or sharp ones
  // defer: the home page's Explore row; its script (app/behaviour/explore.js) sets the addresses, so these
  // never hold up the cover
  if (size === 'card') {
    const z = sizes || '(max-width: 640px) 46vw, 300px', thumb = `${B}/${p.thumb}`;
    const both = (ext: string) => `${thumb}${ext} 400w, ${src(p, 'mid')}${ext} 800w`;
    return (
      <picture>
        {p.avif && (defer ? <source type="image/avif" data-srcset={both('.avif')} sizes={z} /> : <source type="image/avif" srcSet={both('.avif')} sizes={z} />)}
        {defer ? <img data-src={`${thumb}.jpg`} data-srcset={both('.jpg')} sizes={z} alt={alt} decoding="async" style={style} />
          : <img src={`${thumb}.jpg`} srcSet={both('.jpg')} sizes={z} alt={alt} loading="lazy" decoding="async" style={style} />}
      </picture>
    );
  }
  // the copies are 800 and 1600 px along the longer side
  const w = Math.min(1, p.ar), set = (ext: string) => size === 'hero' ? `${src(p, 'mid')}${ext} ${Math.round(800 * w)}w, ${src(p, 'full')}${ext} ${Math.round(1600 * w)}w` : `${src(p, size)}${ext}`;
  return (
    <picture>
      {p.avif && <source type="image/avif" srcSet={set('.avif')} sizes={size === 'hero' ? (sizes || '100vw') : undefined} />}
      <img src={`${src(p, size === 'hero' ? 'full' : size)}.jpg`} srcSet={size === 'hero' ? set('.jpg') : undefined} sizes={size === 'hero' ? (sizes || '100vw') : undefined}
        alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} style={style} />
    </picture>
  );
}

export const mapsQuery = (p: Photo) => p.placed && p.lat != null && p.lon != null ? (p.approx ? p.label : `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`) : undefined;

// the data a tile hands to the viewer
export function tileData(p: Photo) {
  const a = areaOf(p);
  return {
    'data-ph': p.id, 'data-label': p.placed ? p.label : 'Japan', 'data-cap': p.cap, 'data-when': when(p), 'data-season': p.season,
    'data-set': [p.cam, p.set].filter(Boolean).join(' · '), 'data-ar': p.ar.toFixed(3), 'data-c': p.sw,
    'data-mid': src(p, 'mid'), 'data-full': src(p, 'full'), 'data-avif': p.avif ? '1' : undefined,
    // for Google Maps: the camera's position, else the place's name (as on the home page)
    'data-gm': mapsQuery(p),
    'data-area': a ? `${B}/places/${a.slug}/` : undefined, 'data-area-name': a?.name,
  };
}

type Row = { sum: number; gaps: number };
const shape = (p: Photo) => +p.ar.toFixed(3);   // rounded as it is written into the page, so that a row never adds up to a hair more than its width
const total = (list: Photo[]) => list.reduce((n, p) => n + shape(p), 0);

// Splits the photos, in order, into rows that each fill the page's width: a row of photos of one height is as
// wide as their shapes (width / height) added up. `ideal` is the total that gives a good height; of all ways to
// split, this picks the one whose rows come closest. A row that adds up to less than `least` stays narrower
// than the page rather than growing too tall, and no row has more than `most` photos. Returns each photo's row.
function split(list: Photo[], ideal: number, least: number, most: number) {
  const best = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= list.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    for (let from = end - 1; from >= 0 && end - from <= most; from--) {
      const cost = best[from].cost + (Math.log(total(list.slice(from, end)) / ideal)) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
    }
  }
  const out: Row[] = [];
  for (let end = list.length; end > 0; end = best[end].from) {
    const { from } = best[end], row = { sum: Math.max(least, total(list.slice(from, end))), gaps: end - from - 1 };
    for (let i = from; i < end; i++) out[i] = row;
  }
  return out;
}

/** The rows of a list on phones: upright photos in pairs, except the strong ones (season-pages.ts), which have a row of their own, as wide ones do. */
export function phoneRows(list: Photo[]) {
  const left = [...list], out: Photo[][] = [], half = (p: Photo) => p.ar < 1 && !ALONE.has(p.id);
  while (left.length) {
    const p = left.shift()!, other = half(p) ? left.findIndex(half) : -1;
    out.push(other < 0 ? [p] : [p, ...left.splice(other, 1)]);
  }
  return out;
}

const nameOf = (p: Photo) => `Open ${p.placed ? p.label : 'photo'}, ${when(p)}`;

/** A photo's place, and where that is: the last part of its name, unless the place says it already ("Tokyo Skytree", "... and Mount Fuji"). */
export function placeOf(p: Photo) {
  const parts = p.placed ? p.label.split(', ') : ['Japan'], place = parts[0], last = parts.at(-1)!;
  return { place, where: place.includes(last) || (place.includes('Mount Fuji') && last.startsWith('Fuji')) ? '' : last };
}

/** A photo's place and its story, under it. local: on the page of its own area, where the town or the prefecture goes without saying. */
function Words({ p, local }: { p: Photo; local?: boolean }) {
  const { place, where } = placeOf(p);
  return (
    <figcaption>
      {p.placed && <b>{place}{where && !local && <small>, {where}</small>}</b>}
      {p.cap && <span>{p.cap}</span>}
    </figcaption>
  );
}

/** Photos in rows. rows: as phones show them, one or two to a row; wider screens split the same photos anew.
 *  side: they stand under a chapter's name, in the right half of the page. */
export function Rows({ rows, side, local }: { rows: Photo[][]; side?: boolean; local?: boolean }) {
  const list = rows.flat(), wide = side ? split(list, 1.6, 1.3, 3) : split(list, 2.3, 1.8, 3);
  return (
    <div className={side ? 'pg-tiles pg-side' : 'pg-tiles'}>
      {rows.flatMap(row => row.map((p, i) => {
        // two photos of one place side by side on a phone: its name once, under the first
        const twin = row.length === 2 && p.placed && row[0].label === row[1].label ? (i ? ' again' : ' both') : '';
        const w = wide[list.indexOf(p)], phone = shape(p) / total(row), part = shape(p) / w.sum * (side ? .6 : 1);
        return (
          <figure key={p.id} className={`pg-fig${row.length > 1 ? ` half${twin}` : p.ar > 1 ? ' full' : ''}`}
            style={{ '--ar': shape(p), '--ps': total(row).toFixed(3), '--pg': row.length - 1, '--ws': w.sum.toFixed(3), '--wg': w.gaps } as React.CSSProperties}>
            <button type="button" className="pg-tile" {...tileData(p)} aria-label={nameOf(p)} style={{ '--c': p.sw } as React.CSSProperties}>
              <Pic p={p} size="hero" sizes={`(max-width: 640px) ${Math.round(phone * (p.ar > 1 ? 100 : 90))}vw, (max-width: 1379px) ${Math.round(part * 90)}vw, ${Math.round(part * 1240)}px`} />
            </button>
            <Words p={p} local={local} />
          </figure>
        );
      }))}
    </div>
  );
}

/** A part of a page that opens like a chapter: its name set large, one photo to the edge of the page, then the rest in
 *  rows. The photo's tiny copy (gallery/first/, tools/avif.py) shows behind it until it has arrived. On wide screens an upright photo
 *  faces the name, as two pages of a book, with the photos that come next under the name; a wide one takes the width of the page.
 *  rows: as in Rows; the first photo opens the chapter. more: photos behind a "Show more" button. */
export function Chapter({ rows, more, id, title, local, children }: { rows: Photo[][]; more?: Photo[][]; id?: string; title: string; local?: boolean; children?: React.ReactNode }) {
  const p = rows[0][0], rest = [rows[0].slice(1), ...rows.slice(1)].filter(r => r.length), side: Photo[][] = [];
  if (p.ar < 1) while (rest.length && total(side.flat()) < 1.2 && total([...side.flat(), ...rest[0]]) < 2.4) side.push(rest.shift()!);
  const hidden = more?.flat().length;
  return (
    <section className={`pg-sec pg-chap ${p.ar < 1 ? 'up' : 'across'}${side.length ? '' : ' lone'}`} id={id} style={{ '--ar': shape(p) } as React.CSSProperties}>
      <div className="pg-sechead"><h2 className="pg-h2">{title}</h2>{children}</div>
      <figure className="pg-fig pg-first">
        <button type="button" className="pg-open" {...tileData(p)} aria-label={nameOf(p)} style={{ '--c': p.sw, '--first': `url(${B}/gallery/first/${p.id}.avif)` } as React.CSSProperties}>
          <Pic p={p} size="hero" sizes={p.ar < 1 ? '(max-width: 640px) 100vw, 50vw' : '(max-width: 640px) 100vw, (max-width: 1379px) 90vw, 1240px'} />
        </button>
        <Words p={p} local={local} />
      </figure>
      {side.length > 0 && <Rows rows={side} side local={local} />}
      {rest.length > 0 && <Rows rows={rest} local={local} />}
      {hidden ? <details className="pg-rest"><summary>Show {hidden} more photo{hidden === 1 ? '' : 's'}</summary><Rows rows={more!} local={local} /></details> : null}
    </section>
  );
}
