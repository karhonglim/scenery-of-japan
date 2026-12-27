// Read at build time only: the atlas photos (public/gallery/photos.json) with their place names from
// public/places.json, worked out the same way as the atlas does in the browser (app/behaviour/atlas.js).
import fs from 'node:fs';
import path from 'node:path';
import { AREAS, type Area } from './areas';
import { prefectureOf } from './prefecture';
import { BOOKS, OPENERS } from './books';
import similar from './similar.json';   // photos kept off the site: a very similar one is shown instead
import alts from './alts.json';         // what can be seen in each photo
import { MOMENTS, SEASONS, inWindow, seasonOfMonth, type Season } from './moments';
import { CHAPTERS } from './season-pages';

const PUB = path.join(process.cwd(), 'public');
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(PUB, f), 'utf8'));

export type Photo = {
  id: string; label: string; placed: boolean;   // placed: has a place name (not "Unplaced photo")
  time: number | null; md: string; month: number; year: number; season: Season;   // no date: md '', month and year 0
  lat: number | null; lon: number | null; approx: boolean;
  ar: number; sw: string; mood: string;
  cam?: string; set?: string;                   // camera and settings, as the atlas viewer shows them
  cap?: string;                                 // the caption, for the few photos that have one
  thumb: string; mid: string; full: string; avif: boolean;   // the addresses without .jpg or .avif; avif: it has both
};

const fmtExp = (e: number) => e >= 1 ? `${+e.toFixed(1)} s` : `1/${Math.round(1 / e)} s`;

let cache: Photo[] | null = null;
/** Every photo, also those kept off the site (similar.json). Only for pages that name their photos one by one (piles.ts). */
export function everyPhoto(): Photo[] {
  if (cache) return cache;
  const g = json('gallery/photos.json'), pl = json('places.json');
  const chk = new Set<string>(pl._check || []), pins: Record<string, [number, number]> = pl._pins || {};
  const avif = !!g.avif;
  cache = (g.photos as any[]).map(p => {
    const where = typeof pl[p.id] === 'string' ? pl[p.id] as string : null;
    const label: string = where || p.place;
    let lat = p.lat ?? null, lon = p.lon ?? null, approx = false;
    const c = where ? pins[where] : undefined;
    if (lat == null && where && !chk.has(p.id) && Array.isArray(c)) { [lat, lon] = c; approx = true; }
    const d = p.time == null ? null : new Date(p.time + 9 * 3600e3);   // Japan time; cover photos may have no date, only a season
    const month = d ? d.getUTCMonth() + 1 : 0;
    const flv = Math.round(+(p.fl35 || p.fl)) || null;
    const set = [p.f && 'f/' + (+p.f).toFixed(1).replace(/\.0$/, ''), p.exp && fmtExp(p.exp), p.iso && 'ISO ' + p.iso, flv && flv + ' mm'].filter(Boolean).join(', ');
    return {
      id: p.id, label, placed: label !== 'Unplaced photo', time: p.time,
      md: d ? String(month).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0') : '', month, year: d ? d.getUTCFullYear() : 0,
      season: d ? seasonOfMonth(month) : p.season as Season, lat, lon, approx, ar: p.ar || 1.5, sw: p.sw || '#888', mood: p.mood,
      cam: p.cam, set: set || undefined, cap: p.cap || undefined,
      thumb: `gallery/thumb/${p.id}`, mid: `gallery/mid/${p.id}`, full: `gallery/full/${p.id}`, avif,
    } satisfies Photo;
  }).sort((a, b) => (a.time ?? 9e15) - (b.time ?? 9e15));
  return cache;
}

let shown: Photo[] | null = null;
export const photos = (): Photo[] => shown ??= everyPhoto().filter(p => !(p.id in similar));

export const byId = (id: string) => photos().find(p => p.id === id);

export const inArea = (p: Photo, a: Area) => { const pref = p.placed && prefectureOf(p.label); return !!pref && a.prefs.includes(pref); };
export const areaPhotos = (a: Area) => photos().filter(p => inArea(p, a));
export const areas = () => AREAS.map(a => ({ ...a, photos: areaPhotos(a) })).filter(a => a.photos.length >= 3);
export const areaOf = (p: Photo) => areas().find(a => inArea(p, a));

export const seasonPhotos = (s: Season) => photos().filter(p => p.season === s);
// The photos of a season's page, chosen by hand (season-pages.ts): its chapters, each the rows it has on a phone
export const chaptersOf = (s: Season) => Object.entries(CHAPTERS[s]).map(([key, rows]) => ({
  moment: MOMENTS.find(m => m.key === key)!,
  rows: rows.map(r => [r].flat().map(byId).filter((p): p is Photo => !!p)).filter(r => r.length),
}));
export const pagePhotos = (s: Season) => chaptersOf(s).flatMap(c => c.rows.flat());
export const momentsOf = (s: Season) => MOMENTS.filter(m => m.season === s);
export const momentsFor = (p: Photo) => MOMENTS.filter(m => m.ids.includes(p.id));
export { SEASONS, MOMENTS, inWindow };

// The photo that stands for a list (a page's cover, a card): one named first in prefer, else the most
// colourful wide photo that is neither very dark nor very pale. Stable, so pages don't change on every build.
export function heroOf(list: Photo[], prefer: string[] = []) {
  for (const id of prefer) { const p = list.find(x => x.id === id); if (p) return p; }
  const raw = json('gallery/photos.json').photos as any[];
  const score = (p: Photo) => { const r = raw.find(x => x.id === p.id) || {}; const l = r.l ?? .5; return (r.c ?? 0) * (l > .18 && l < .8 ? 1 : .3) * (p.ar >= 1.3 ? 1 : .55); };
  return [...list].sort((a, b) => score(b) - score(a))[0];
}

// The photo that opens a season on a place's page: one named in OPENERS, else one from the season books, which are chosen by
// hand, else the most colourful; upright ones first, because they fill a phone.
export function openerOf(list: Photo[]) {
  const up = list.filter(p => p.ar < 1);
  return list.find(p => OPENERS.includes(p.id)) || heroOf(up.length ? up : list, Object.values(BOOKS).flat());
}

// The photo in words, for search engines and screen readers: what can be seen (alts.json), then where
export const altOf = (p: Photo) => [(alts as Record<string, string>)[p.id], p.placed ? p.label : 'Japan'].filter(Boolean).join(', ');

// Short place name for chips: the part before the first comma ("Senso-ji, Asakusa, Tokyo" -> "Senso-ji")
export const short = (label: string) => label.split(',')[0];

// Places within a list of photos, most photos first
export function spots(list: Photo[]) {
  const n = new Map<string, number>();
  for (const p of list) if (p.placed) n.set(short(p.label), (n.get(short(p.label)) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
