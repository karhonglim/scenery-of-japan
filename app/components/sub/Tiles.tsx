// Photo tiles for the place and season pages. Each tile carries what the full-screen viewer needs
// (SubBehaviour.tsx reads it from the tile), so the page needs no extra data.
import { altOf, areaOf, MONTHS_LONG, openerOf, type Photo } from '../../data/photos';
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

// rounded as it is written into the page, so that a row never adds up to a hair more than its width
const shape = (p: Photo) => +Math.min(Math.max(p.ar, .6), 2.2).toFixed(3);

// Splits the photos, in order, into rows that each fill the page's width: a row of photos of one height is as
// wide as their shapes (width / height) added up. `ideal` is the total that gives a good height; of all ways to
// split, this picks the one whose rows come closest. A row that adds up to less than `least` stays narrower
// than the page rather than growing too tall, and no row has more than `most` photos. Returns, for each photo, its row's total and its gaps.
function rows(list: Photo[], ideal: number, least: number, most: number) {
  const ars = list.map(shape), best = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= ars.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    for (let from = end - 1, sum = 0; from >= 0 && end - from <= most; from--) {
      sum += ars[from];
      const cost = best[from].cost + (Math.log(sum / ideal)) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
    }
  }
  const out: { sum: number; gaps: number }[] = [];
  for (let end = ars.length; end > 0; end = best[end].from) {
    const { from } = best[end], sum = Math.max(least, ars.slice(from, end).reduce((a, b) => a + b, 0));
    for (let i = from; i < end; i++) out[i] = { sum, gaps: end - from - 1 };
  }
  return out;
}

type Row = ReturnType<typeof rows>[number];
const nameOf = (p: Photo) => `Open ${p.placed ? p.label : 'photo'}, ${when(p)}`;
export function Tile({ p, phone, wide }: { p: Photo; phone: Row; wide: Row }) {
  const ar = shape(p);
  return (
    <button type="button" className="pg-tile" {...tileData(p)} aria-label={nameOf(p)}
      style={{ '--ar': ar.toFixed(3), '--c': p.sw, '--ps': phone.sum.toFixed(3), '--pg': phone.gaps, '--ws': wide.sum.toFixed(3), '--wg': wide.gaps } as React.CSSProperties}>
      <Pic p={p} />
      <span>{p.placed ? p.label.split(',')[0] : 'Japan'}<time>{when(p)}</time></span>
    </button>
  );
}

/** A part of a page that opens like a chapter: its name set large, one photo to the edge of the page, then the rest in
 *  rows. The photo's tiny copy (gallery/first/, tools/avif.py) shows behind it until it has arrived. An upright photo faces the name on wide screens, as two pages of a book; a wide one runs from edge to edge. */
export function Chapter({ list, skip, id, title, count, children }: { list: Photo[]; skip?: string[]; id?: string; title: string; count: string; children?: React.ReactNode }) {
  const p = openerOf(list, skip), rest = list.filter(x => x !== p);
  return (
    <section className={`pg-sec pg-chap ${p.ar < 1 ? 'up' : 'across'}`} id={id} style={{ '--ar': p.ar.toFixed(3) } as React.CSSProperties}>
      <div className="pg-sechead"><h2 className="pg-h2">{title}</h2><span>{count}</span>{children}</div>
      <button type="button" className="pg-open" {...tileData(p)} aria-label={nameOf(p)} style={{ '--c': p.sw, '--first': `url(${B}/gallery/first/${p.id}.avif)` } as React.CSSProperties}>
        <Pic p={p} size="hero" sizes={p.ar < 1 ? '(max-width: 820px) 100vw, 50vw' : '100vw'} />
      </button>
      {rest.length > 0 && <Tiles list={rest} />}
    </section>
  );
}

export function Tiles({ list, group }: { list: Photo[]; group?: string }) {
  const phone = rows(list, 2, 1.3, 3), wide = rows(list, 4.6, 2.9, 6);
  return <div className="pg-tiles" data-group={group}>{list.map((p, i) => <Tile key={p.id} p={p} phone={phone[i]} wide={wide[i]} />)}</div>;
}
