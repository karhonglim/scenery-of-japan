// The cover's 72 small seasons: the old Japanese calendar's five-day seasons, in small-seasons.json, one line each.
//   n: 1 to 72, from 4 February. at: the day it starts, MMDD (nippon.com; some years it is a day earlier or later).
//   ja: its name. A new character also needs adding to app/fonts/shippori-mincho-b1-72.woff2.
//   name: what it means. It has to read well after "I was born when" (the Story picture, app/behaviour/yours.js).
//   photo: an atlas photo taken in those days, line: what Kar Hong found, place: where (left out when not known).
//   No photo: a blank page. pos: which part of the photo a narrow screen keeps (CSS object-position).
//   up: moves the photo up by so many hundredths, when what it shows would be behind the words.
//   text, shade: the type and the soft colour behind it (tools/season_ink.py works them out from the photo).
//   cover, motion: a sharper copy in public/photos/, and what moves over it (app/behaviour/motion.js).
import rows from './small-seasons.json';
import alts from './alts.json';
import { areaOf, byId, MONTHS_LONG } from './photos';
import { seasonOfMonth, type Season } from './moments';

type Row = { n: number; at: string; ja: string; name: string; photo?: string; line?: string; place?: string; pos?: string; up?: number; text?: string; shade?: string; cover?: string; motion?: string };
export type SmallSeason = Row & { season: Season; dates: string; href?: string; alt?: string; sw?: string; img?: string };

// ink and paper of a blank page: its season's, as in book.css
const PAPER: Record<Season, [string, string]> = { spring: ['#1f3340', '#fbedf0'], summer: ['#2a2148', '#efecfa'], autumn: ['#2a1810', '#f8e8cd'], winter: ['#262b3a', '#e9edf4'] };

const day = (at: string) => new Date(Date.UTC(2027, +at.slice(0, 2) - 1, +at.slice(2)));
function dates(at: string, next: string) {
  const a = day(at), b = new Date(+day(next) - 864e5);
  const [ma, mb] = [a, b].map(d => MONTHS_LONG[d.getUTCMonth()]);
  return `${a.getUTCDate()}${ma === mb ? '' : ' ' + ma} to ${b.getUTCDate()} ${mb}`;
}

export const SMALL: SmallSeason[] = (rows as Row[]).map((r, i) => {
  const season = seasonOfMonth(+r.at.slice(0, 2)), d = dates(r.at, (rows as Row[])[(i + 1) % rows.length].at);
  const p = r.photo && byId(r.photo);
  if (!p) return { ...r, photo: undefined, season, dates: d, text: PAPER[season][0], shade: PAPER[season][1] };
  const area = areaOf(p);
  return { ...r, season, dates: d, sw: p.sw, alt: (alts as Record<string, string>)[p.id], img: r.cover ? `photos/${r.cover}` : p.full,
    href: area ? `places/${area.slug}/` : `seasons/${season}/` };
});
