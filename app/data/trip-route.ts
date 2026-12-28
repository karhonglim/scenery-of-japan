// Which places a trip has time for, in what order, and about how long at each (the planner, app/components/sub/Planner.tsx).
// Plain sums on straight-line distances: enough for an honest first idea of a trip, not a timetable.

/** count: how many sights there are */
export type Stop = { at: [number, number]; count: number; seasons: { key: string; peak: boolean }[] };

const slack = (days: number) => Math.max(.5, days * .08);    // half a day over is fine, and a day in two weeks
const MOST = 10;     // Google Maps takes ten places in a link

const km = (a: number[], b: number[]) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
// the part of a day a journey takes, door to door: Kamakura an hour, Kyoto three and a half, Hokkaido (a flight) most of the day
const hop = (a: number[], b: number[]) => Math.min(.6, .1 + km(a, b) / 1100);

const TOKYO: [number, number] = [35.68, 139.77];
// days to stay at least: one close to Tokyo, two in Tokyo itself and in Kyoto or further away
const stay = (s: Stop) => { const d = km(TOKYO, s.at); return d < 15 ? 2 : 1 + Math.min(1, d / 350); };

/** What a place adds: things in season that the trip doesn't have yet count most, more so near their best; then how much there is to see.
 *  Without anything in season, a place further than Kyoto is seldom worth the way. */
function worth(s: Stop, have: Set<string>) {
  const much = Math.max(.05, Math.log2(1 + s.count) * .6 - .3);   // next to nothing for a single sight that looks the same all year
  return s.seasons.length ? s.seasons.reduce((n, m) => n + (have.has(m.key) ? .8 : 2) * (m.peak ? 1.5 : 1), much) : km(TOKYO, s.at) > 400 ? much / 2 : much;
}

// there and back to the first stop, and the shortest order of it: every place in its cheapest gap, then turning stretches round while that helps
const length = (r: Stop[]) => r.reduce((n, s, i) => n + (r.length > 1 ? hop(s.at, r[(i + 1) % r.length].at) : 0), 0);
function tidy(r: Stop[]) {
  let best = r, now = length(r);
  for (let better = true; better;) {
    better = false;
    for (let i = 1; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) {
      const t = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)], n = length(t);
      if (n < now - 1e-9) { best = t; now = n; better = true; }
    }
  }
  // the near end first
  return best.length > 2 && km(best[0].at, best[1].at) > km(best[0].at, best.at(-1)!.at) ? [best[0], ...best.slice(1).reverse()] : best;
}

export function plan<T extends Stop>(all: T[], days: number): { stops: T[]; days: number[]; more: T[] } {
  const left = [...all].sort((a, b) => km(TOKYO, a.at) - km(TOKYO, b.at)), have = new Set<string>();
  let route: T[] = [];
  const take = (s: T) => { left.splice(left.indexOf(s), 1); s.seasons.forEach(m => have.add(m.key)); };
  // where most trips start: Tokyo, or what is closest to it
  if (left.length) { const s = left[0]; route = [s]; take(s); }
  while (left.length && route.length < MOST) {
    const was = length(route), room = days + slack(days) - route.reduce((n, s) => n + stay(s), 0) - was;
    let pick: { s: T; r: T[]; v: number } | null = null;
    for (const s of left) {
      const r = route.map((_, i) => [...route.slice(0, i + 1), s, ...route.slice(i + 1)]).sort((a, b) => length(a) - length(b))[0];
      const cost = stay(s) + length(r) - was;
      if (cost > room) continue;
      const v = worth(s, have) / cost;
      if (!pick || v > pick.v) pick = { s, r, v };
    }
    if (!pick) break;
    take(pick.s); route = tidy(pick.r) as T[];
  }
  // those days each (one for a single sight on the way), then the rest to the places with the most to see: a day more for each, then to the largest
  const next = (s: T) => route.some(o => o !== s && km(o.at, s.at) < 100);
  const each = route.map(s => Math.min(days, s.count <= 1 && next(s) ? 1 : Math.floor(stay(s))));
  const most = route.map((s, i) => Math.max(each[i], Math.min(Math.round(s.count), each[i] + 1))), top = Math.max(...route.map(s => s.count));
  for (let d = days - each.reduce((n, x) => n + x, 0); d > 0; d--) {
    const full = each.every((n, i) => n >= most[i]);
    const want = route.map((s, i) => (full ? s.count > Math.min(1, top - .1) : each[i] < most[i]) ? Math.sqrt(s.count) / (each[i] + .5) : 0);
    each[want.indexOf(Math.max(...want))]++;
  }
  return { stops: route, days: each, more: left.sort((a, b) => worth(b, have) - worth(a, have)) };
}

/** The sights of one stop that its days leave time for, the most fitting first (`all` comes in that order). Those within 25 km of each other share a
 *  day. Each group further off takes a day more, or two beyond 50 km (there, and back), unless it is one sight on the way from the only other. */
export function fits<T extends { at: [number, number] }>(all: T[], days: number): T[] {
  const near: T[][] = [];
  for (const s of all) { const g = near.find(g => km(g[0].at, s.at) < 25); if (g) g.push(s); else near.push([s]); }
  const kept = new Set(near[0]);
  let left = days - 1;
  for (const g of near.slice(1)) {
    const cost = km(near[0][0].at, g[0].at) > 50 && (g.length > 1 || near[0].length > 1) ? 2 : 1;
    if (cost <= left) { left -= cost; g.forEach(s => kept.add(s)); }
  }
  return all.filter(s => kept.has(s));
}
