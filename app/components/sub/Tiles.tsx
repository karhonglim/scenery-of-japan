// Photo tiles for the place and season pages. Each tile carries what the full-screen viewer needs
// (SubBehaviour.tsx reads it from the tile), so the page needs no extra data.
import { areaOf, MONTHS_LONG, type Photo } from '../../data/photos';
import { B } from './Shell';

export const when = (p: Photo) => p.month ? `${MONTHS_LONG[p.month - 1]} ${p.year}` : p.season[0].toUpperCase() + p.season.slice(1);
const src = (p: Photo, size: 'mid' | 'full') => `${B}/${p[size]}`;

// <picture> with the AVIF copy first; the JPEG for browsers without AVIF
export function Pic({ p, size = 'mid', sizes, alt = '', eager, vt, defer, pos }: { p: Photo; size?: 'mid' | 'full' | 'hero' | 'card'; sizes?: string; alt?: string; eager?: boolean; vt?: string; defer?: boolean; pos?: string }) {
  const style = vt || pos ? { viewTransitionName: vt, objectPosition: pos } as React.CSSProperties : undefined;
  // cards: the 400 px thumbnail is enough for most screens, the 800 px copy for wide or sharp ones (as AVIF
  // where the browser reads it; thumbnails are JPEG only, so that list holds both)
  // defer: the home page's Explore row; its script (app/behaviour/explore.js) sets the addresses, so these
  // never hold up the cover
  if (size === 'card') {
    const z = sizes || '(max-width: 640px) 46vw, 240px', thumb = `${B}/${p.thumb}`;
    const both = (ext: string) => `${thumb} 400w, ${src(p, 'mid')}${ext} 800w`;
    return (
      <picture>
        {p.avif && (defer ? <source type="image/avif" data-srcset={both('.avif')} sizes={z} /> : <source type="image/avif" srcSet={both('.avif')} sizes={z} />)}
        {defer ? <img data-src={thumb} data-srcset={both('.jpg')} sizes={z} alt={alt} decoding="async" style={style} />
          : <img src={thumb} srcSet={both('.jpg')} sizes={z} alt={alt} loading="lazy" decoding="async" style={style} />}
      </picture>
    );
  }
  const set = (ext: string) => size === 'hero' ? `${src(p, 'mid')}${ext} 800w, ${src(p, 'full')}${ext} 1600w` : `${src(p, size)}${ext}`;
  return (
    <picture>
      {p.avif && <source type="image/avif" srcSet={set('.avif')} sizes={size === 'hero' ? (sizes || '100vw') : undefined} />}
      <img src={`${src(p, size === 'hero' ? 'full' : size)}.jpg`} srcSet={size === 'hero' ? set('.jpg') : undefined} sizes={size === 'hero' ? (sizes || '100vw') : undefined}
        alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} style={style} />
    </picture>
  );
}

// the data a tile hands to the viewer
export function tileData(p: Photo) {
  const a = areaOf(p);
  return {
    'data-ph': p.id, 'data-label': p.placed ? p.label : 'Japan', 'data-when': when(p), 'data-season': p.season,
    'data-set': [p.cam, p.set].filter(Boolean).join(' · '), 'data-ar': p.ar.toFixed(3), 'data-c': p.sw,
    'data-mid': src(p, 'mid'), 'data-full': src(p, 'full'), 'data-avif': p.avif ? '1' : undefined,
    'data-area': a ? `${B}/places/${a.slug}/` : undefined, 'data-area-name': a?.name,
  };
}

export function Tile({ p }: { p: Photo }) {
  const ar = Math.min(Math.max(p.ar, .6), 2.2);
  return (
    <button type="button" className="pg-tile" {...tileData(p)} aria-label={`Open ${p.placed ? p.label : 'photo'}, ${when(p)}`}
      style={{ '--ar': ar.toFixed(3), '--c': p.sw } as React.CSSProperties}>
      <Pic p={p} />
      <span>{p.placed ? p.label.split(',')[0] : 'Japan'}<time>{when(p)}</time></span>
    </button>
  );
}

export function Tiles({ list, group, big }: { list: Photo[]; group?: string; big?: boolean }) {
  return <div className={big ? 'pg-tiles pg-big' : 'pg-tiles'} data-group={group}>{list.map(p => <Tile key={p.id} p={p} />)}</div>;
}
