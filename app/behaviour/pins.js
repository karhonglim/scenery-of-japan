// Which photos the map shows for all of Japan, and where each one sits in the sea (map.js draws them).
import SLOTS from '../data/map-slots.json';   // from tools/map_slots.py

const MOST = 48;        // photos on the map at once
const APART = 1.5;      // map units, about 4 km: places closer than this share one photo

/**
 * One pin per place: { p: the photo shown, n: how many it stands for, at: its place, slot: where it sits }.
 * When there are more places than room, the nearest neighbours share a pin, so far places are never left out.
 */
export function pinsOf(photos, score, xy) {
  let g = [];
  for (const p of photos) {
    const at = xy(p), s = g.find(s => s.pts[0][0] === at[0] && s.pts[0][1] === at[1]);
    if (s) s.ps.push(p); else g.push({ ps: [p], pts: [at] });
  }
  // the distance between two groups is that of their furthest places, so a group never becomes a long chain
  const far = (a, b) => { let d = 0; for (const p of a.pts) for (const q of b.pts) d = Math.max(d, Math.hypot(p[0] - q[0], p[1] - q[1])); return d; };
  const d = g.map(a => g.map(b => far(a, b))), gone = new Set();
  while (g.length - gone.size > 1) {
    let best = Infinity, x = 0, y = 0;
    for (let i = 0; i < g.length; i++) if (!gone.has(i)) for (let j = i + 1; j < g.length; j++) if (!gone.has(j) && d[i][j] < best) { best = d[i][j]; x = i; y = j; }
    if (best > APART && g.length - gone.size <= MOST) break;
    g[x].ps.push(...g[y].ps); g[x].pts.push(...g[y].pts); gone.add(y);
    for (let k = 0; k < g.length; k++) d[x][k] = d[k][x] = Math.max(d[x][k], d[y][k]);
  }
  const pins = g.filter((_, i) => !gone.has(i)).map(({ ps }) => {
    const p = ps.reduce((a, b) => score(b) > score(a) ? b : a);
    return { p, n: ps.length, at: xy(p) };
  });
  const slots = match(pins.map(({ at }) => SLOTS.map(s => cost(at, s))));
  pins.forEach((pin, i) => { pin.slot = SLOTS[slots[i]]; });
  return pins.sort((a, b) => a.slot[1] - b.slot[1] || a.slot[0] - b.slot[0]);   // row by row, for the Tab key
}

// the length of the line to the place, and a little more for each other slot it would pass behind
function cost([ax, ay], s) {
  const len = Math.hypot(s[0] - ax, s[1] - ay);
  let behind = 0;
  for (const o of SLOTS) {
    if (o === s) continue;
    for (let t = 0; t < 1; t += 12 / len) if (Math.abs(ax + (s[0] - ax) * t - o[0]) < 25 && Math.abs(ay + (s[1] - ay) * t - o[1]) < 31) { behind++; break; }
  }
  return len + 25 * behind;
}

/** The Hungarian method: a column for each row, all different, with the lowest total. Needs rows <= columns. */
function match(c) {
  const n = c.length, m = c[0]?.length || 0, u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), row = Array(m + 1).fill(0), way = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    row[0] = i;
    let j = 0;
    const min = Array(m + 1).fill(Infinity), used = Array(m + 1).fill(false);
    do {
      used[j] = true;
      const r = row[j];
      let delta = Infinity, next = 0;
      for (let k = 1; k <= m; k++) if (!used[k]) {
        const cur = c[r - 1][k - 1] - u[r] - v[k];
        if (cur < min[k]) { min[k] = cur; way[k] = j; }
        if (min[k] < delta) { delta = min[k]; next = k; }
      }
      for (let k = 0; k <= m; k++) if (used[k]) { u[row[k]] += delta; v[k] -= delta; } else min[k] -= delta;
      j = next;
    } while (row[j]);
    while (j) { row[j] = row[way[j]]; j = way[j]; }
  }
  const out = [];
  for (let k = 1; k <= m; k++) if (row[k]) out[row[k] - 1] = k - 1;
  return out;
}
