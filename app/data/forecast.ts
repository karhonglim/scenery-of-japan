// When each season should come in 2027 (app/data/forecast.json; how the dates were worked out: README, "Dates for 2027").
// A date that was tested on past years is given to the day, with how far off it may be. One that couldn't be tested is only
// given as early, mid or late in its month, so that no date looks surer than it is. Nothing here reads files: the planner uses it in the browser.
import raw from './forecast.json';
import { MOMENTS, type Season } from './moments';

export type Row = {
  m: string; name: string; in?: string; places: string[]; what?: string;
  from?: string; best?: string; to?: string; within?: number; say?: string; only?: string;
  href?: string;   // the place page it leads to, added by data/forecast-rows.ts
};

export const YEAR = raw.year, MADE = raw.made;
export const ROWS = raw.rows as Row[];
/** False from New Year's Day after it, in Japan: the pages then leave these dates out by themselves (the site is built every night). */
export const CURRENT = new Date(Date.now() + 9 * 36e5).getUTCFullYear() <= YEAR;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const day = (iso: string) => Date.parse(iso) / 864e5;
/** '2027-03-27' -> '27 March' */
export const exact = (iso: string) => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1]}`;
/** '2027-11-15' -> 'mid November' */
export const rough = (iso: string) => `${+iso.slice(8) < 10 ? 'early' : +iso.slice(8) <= 20 ? 'mid' : 'late'} ${MONTHS[+iso.slice(5, 7) - 1]}`;
/** The best time, in as few words as it can honestly be said */
export const bestOf = (r: Row) => r.say || (r.within ? `about ${exact(r.best!)}` : rough(r.best!));
/** The days that are likely the best ones */
export const peak = (r: Row) => { const d = day(r.best!), n = r.within || 7; return [d - n, d + n]; };

// shorter than the moment's name, where that reads badly in front of a date
const SHORT: Record<string, string> = { snow: 'Snow', fuji: 'Mount Fuji', roses: 'Roses', fireworks: 'Fireworks' };
const nameOf = (r: Row) => r.what || SHORT[r.m] || MOMENTS.find(m => m.key === r.m)!.name;
const low = (s: string) => s[0].toLowerCase() + s.slice(1);

/** What is known of a place, a line for each thing: "Cherry blossom: best about 27 March, give or take 6 days." */
export function linesFor(place: string) {
  if (!CURRENT) return [];
  return ROWS.filter(r => r.places.includes(place) && !r.only).map(r => `${nameOf(r)}: ` + (r.m === 'snow' && r.best ? `usually ${rough(r.from!)} to ${rough(r.to!)}, deepest in ${rough(r.best)}.`
    : r.say ? `${low(r.say)}.` : r.within ? `best about ${exact(r.best!)}, give or take ${r.within} days.` : `probably best in ${rough(r.best!)}.`));
}

/** One line for a moment on its season's page: the first place and the last one, among the dates that were tested if there are any. */
export function lineOf(key: string) {
  const all = ROWS.filter(r => r.m === key && r.best && !r.what), sure = all.filter(r => r.within);
  const list = (sure.length ? sure : all).sort((a, b) => day(a.best!) - day(b.best!)), a = list[0], b = list.at(-1)!;
  if (!CURRENT || !a || key === 'snow') return '';
  const where = (r: Row) => /Line/.test(r.name) ? `along the ${r.name.split(',')[0]}` : `${/Park|Castle|Garden|Bridge|-in|-dera/.test(r.name) ? 'at' : 'in'} ${r.name.split(',')[0]}`;
  const at = (r: Row) => `${r.within ? '' : 'in '}${bestOf(r)}`;
  return `In ${YEAR}, expect the best ${at(a)}${a !== b && bestOf(a) === bestOf(b) ? '' : ` ${where(a)}`}${bestOf(a) === bestOf(b) ? '' : ` and ${at(b)} ${where(b)}`}.`;
}

export const SEASON_ROWS: Record<Season, string[]> = {
  winter: ['snow', 'fuji', 'early-sakura', 'nights', 'also-winter'],
  spring: ['sakura', 'tulips', 'nemophila', 'wisteria', 'roses', 'also-spring'],
  summer: ['hydrangea', 'fireworks', 'also-summer'],
  autumn: ['lilies', 'kochia', 'leaves'],
};
