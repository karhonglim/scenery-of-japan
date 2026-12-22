// The rules of "Where should I go?": which photos fit a month and a mood, and in what order. Used when the page is
// built (app/where/page.tsx, the opening photos) and in the browser (app/components/sub/Where.tsx).
import type { Mood } from './moods';

export type Pick = {
  id: string; l: string; place: string; region: string; a?: string; an?: string; moods: string[]; months: number[]; why: string;
  ar: number; sw: string; thumb: string; mid: string; full: string; avif: boolean; when: string; set: string; gm?: string;
};

export const fits = (picks: Pick[], m: number, mood: Mood | '') => picks.filter(p => p.months.includes(m) && (!mood || p.moods.includes(mood)));

// The whole answer in order, three at a time: the most seasonal scenes first (those that last the fewest
// months; one in its last month has passed its best; photos not in moods.ts come last), each three from three different places and, with no mood chosen, of three different moods.
export function order(list: Pick[], month: number, mood: Mood | '') {
  const rank = (p: Pick) => { const n = p.months.length; return (p.moods.length ? 0 : 20) + n + (n > 1 && n < 12 && p.months[n - 1] === month ? 2 : 0); };
  const left = list.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(x => x.p);
  const out: Pick[] = [];
  while (left.length) {
    const three = out.slice(out.length - out.length % 3);
    const areaNew = (p: Pick) => !three.some(x => (x.a || x.l) === (p.a || p.l));
    const moodNew = (p: Pick) => !!mood || !three.some(x => x.moods[0] === p.moods[0]);
    let i = left.findIndex(p => areaNew(p) && moodNew(p));
    if (i < 0) i = left.findIndex(areaNew);
    out.push(...left.splice(Math.max(i, 0), 1));
  }
  return out;
}
