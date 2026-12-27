// Cards that lead to a place or a season page. The card's photo carries the same view-transition-name as
// that page's cover, so on browsers that support it the photo grows into the cover as the page changes.
import { areas, byId, heroOf, pagePhotos, SEASONS, type Photo } from '../../data/photos';
import { PEOPLE } from '../../data/books';
import slides from '../../slides.json';
import type { Season } from '../../data/moments';
import { B } from './Shell';
import { Pic } from './Tiles';

type A = ReturnType<typeof areas>[number];
export const placeVt = (slug: string) => `pl-${slug}`;
export const seasonVt = (s: string) => `se-${s}`;
export const placeHero = (a: A) => heroOf(a.photos, a.hero ? [a.hero] : []);

export function PlaceCard({ a, defer }: { a: A; defer?: boolean }) {
  const h: Photo = placeHero(a);
  return (
    <a className="pg-card" href={`${B}/places/${a.slug}/`} style={{ '--c': h.sw } as React.CSSProperties}>
      <Pic p={h} size="card" alt="" vt={placeVt(a.slug)} defer={defer} />
      <span className="pc-char" lang="ja" aria-hidden="true">{a.kanji}</span>
      <span><b>{a.name}</b><small>{a.photos.length} photos</small></span>
    </a>
  );
}

// a season's cover is the photo of that season in the slideshow
export const seasonSlide = (s: Season) => slides.find(x => x.season === s)!;
export function SlidePic({ s, file, eager, vt, sizes = '(max-width: 799px) 100vw, 50vw', alt = '' }: { s: string; file: string; eager?: boolean; vt?: string; sizes?: string; alt?: string }) {
  const base = `${B}/photos/${s}/${file}`;
  return (
    <picture>
      <source type="image/avif" srcSet={`${base}-1080.avif 1080w, ${base}.avif 2000w`} sizes={sizes} />
      <img src={`${base}-1080.jpg`} srcSet={`${base}-1080.jpg 1080w, ${base}.jpg 2000w`} sizes={sizes} alt={alt}
        loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined}
        style={vt ? { viewTransitionName: vt } as React.CSSProperties : undefined} />
    </picture>
  );
}

// on a card the photo is about 200 to 300 px wide, so it has its own 600 px copy (tools/avif.py)
function CardPic({ s, file, vt }: { s: string; file: string; vt: string }) {
  const base = `${B}/photos/${s}/${file}-600`;
  return (
    <picture>
      <source type="image/avif" srcSet={`${base}.avif`} />
      <img src={`${base}.jpg`} alt="" loading="lazy" decoding="async" style={{ viewTransitionName: vt } as React.CSSProperties} />
    </picture>
  );
}

export const KANJI = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
export function SeasonCard({ s }: { s: (typeof SEASONS)[number] }) {
  const sl = seasonSlide(s.key);
  return (
    <a className="pg-card" href={`${B}/seasons/${s.key}/`} style={{ '--c': sl.color, '--ct': sl.text, '--cs': sl.shade } as React.CSSProperties}>
      <CardPic s={s.key} file={sl.file} vt={seasonVt(s.key)} />
      <span className="sc-char" lang="ja" aria-hidden="true">{KANJI[s.key]}</span>
      <span><b>{s.name}</b><small>{pagePhotos(s.key).length + 1} photos</small></span>
    </a>
  );
}

// The way to Someone in a big place (/book/people/), on the season pages: one of its photos, and what is in it.
export function PeopleBook() {
  const p = byId(PEOPLE.cover)!;
  return (
    <a className="pg-band" href={`${B}/book/people/`}>
      <span className="pg-bandpic" style={{ '--ar': p.ar.toFixed(3), '--c': p.sw } as React.CSSProperties}>
        <Pic p={p} size="hero" alt="" sizes="(max-width: 640px) 100vw, 60vw" />
        <span lang="ja" aria-hidden="true">{PEOPLE.char}</span>
      </span>
      <span className="pg-bandwords"><strong>{PEOPLE.name}</strong> <span>{PEOPLE.line}</span> <b>See them all</b></span>
    </a>
  );
}
