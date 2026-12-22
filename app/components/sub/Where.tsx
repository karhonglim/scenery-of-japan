'use client';
// "Where should I go?" (/where/): a month and a mood in, three photos out. Everything happens in the browser
// from the list the page was built with (app/where/page.tsx). The choice is kept in the address
// (?m=4&mood=quiet), so an answer can be shared or linked to. The page takes the paper of the month's season.
import { useEffect, useMemo, useRef, useState } from 'react';
import { MOOD_NAMES, type Mood } from '../../data/moods';
import pictures from '../../data/pictures.json';
import { seasonOfMonth } from '../../data/moments';

export type Pick = {
  id: string; l: string; place: string; region: string; a?: string; an?: string; moods: string[]; months: number[]; lead: number[]; why: string;
  ar: number; sw: string; thumb: string; mid: string; full: string; avif: boolean; when: string; set: string;
};
const B = '/scenery-of-japan', IG = 'https://www.instagram.com/lim.karhong/';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MOODS = Object.entries(MOOD_NAMES) as [Mood, string][];
const track = (n: string) => (window as any).track?.(n);

const fits = (picks: Pick[], m: number, mood: Mood | '') => picks.filter(p => p.months.includes(m) && (!mood || p.moods.includes(mood)));

// The whole answer in order, three at a time: the most seasonal scenes first (those that last the fewest
// months; one in its last month has passed its best; photos not in moods.ts come last), each three from three different places and, with no mood chosen, of three different moods.
// With no mood chosen the month's own photo, the one tapped on the home page, leads.
function order(list: Pick[], month: number, mood: Mood | '') {
  const rank = (p: Pick) => { const n = p.months.length; return (p.moods.length ? 0 : 20) + n + (n > 1 && n < 12 && p.months[n - 1] === month ? 2 : 0); };
  const left = list.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(x => x.p);
  const out: Pick[] = [], own = mood ? -1 : left.findIndex(p => p.lead.includes(month));
  if (own >= 0) out.push(...left.splice(own, 1));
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

// ten days in the middle of that month, the next time it comes round, for the trip planner
function planDates(m: number) {
  const t = new Date(), y = t.getFullYear() + (m - 1 > t.getMonth() ? 0 : 1), mm = String(m).padStart(2, '0');
  return `from=${y}-${mm}-10&to=${y}-${mm}-19`;
}

export function Where({ picks }: { picks: Pick[] }) {
  const [month, setMonth] = useState(0), [mood, setMood] = useState<Mood | ''>(''), [page, setPage] = useState(0);
  const strip = useRef<HTMLUListElement>(null), row = useRef<HTMLDivElement>(null);

  // the choice in the address, else the month it is now in Japan
  useEffect(() => {
    const read = () => {
      const q = new URLSearchParams(location.search), m = +(q.get('m') || 0), d = q.get('mood') || '';
      setMonth(m >= 1 && m <= 12 ? m : new Date(Date.now() + 9 * 36e5).getUTCMonth() + 1);
      setMood(d in MOOD_NAMES ? d as Mood : ''); setPage(0);
    };
    read(); track('where');
    addEventListener('popstate', read);
    return () => removeEventListener('popstate', read);
  }, []);

  const all = useMemo(() => month ? order(fits(picks, month, mood), month, mood) : [], [picks, month, mood]);
  const pages = Math.ceil(all.length / 3), three = all.slice(page * 3, page * 3 + 3);
  // a mood with little to show in this month: the nearest month ahead that has three
  const better = useMemo(() => {
    if (!month || !mood || all.length >= 3) return 0;
    for (let i = 1; i < 12; i++) { const m = (month - 1 + i) % 12 + 1; if (fits(picks, m, mood).length >= 3) return m; }
    return 0;
  }, [picks, month, mood, all]);

  useEffect(() => {
    if (month) document.documentElement.dataset.now = seasonOfMonth(month);
    strip.current?.scrollTo({ left: 0, behavior: 'instant' });
  }, [month, mood, page]);

  // phones: a mood that came with the address may be past the edge of its row
  useEffect(() => {
    const el = row.current, b = el?.querySelector('[aria-pressed=true]');
    if (!el || !b) return;
    const r = b.getBoundingClientRect(), e = el.getBoundingClientRect();
    if (r.left < e.left || r.right > e.right) el.scrollLeft += r.left - e.left - (e.width - r.width) / 2;
  }, [month, mood]);

  function choose(m: number, d: Mood | '') {
    setMonth(m); setMood(d); setPage(0);
    try { history.replaceState(history.state, '', `${location.pathname}?m=${m}${d ? `&mood=${d}` : ''}`); } catch (e) {}
    track(d ? `where-${d}` : 'where-month');
  }

  return (
    <div className="pg-in wh" id="wh">
      <h1>Where should I go?</h1>
      <div className="wh-ask">
        <div className="wh-months" role="group" aria-label="Month">
          {MON.map((n, i) => <button type="button" key={n} aria-label={LONG[i]} aria-pressed={month === i + 1} onClick={() => choose(i + 1, mood)}><span>{n}</span></button>)}
        </div>
        <div className="wh-moods" ref={row} role="group" aria-label="Mood">
          {MOODS.map(([k, n]) => <button type="button" key={k} aria-pressed={mood === k} disabled={month > 0 && !fits(picks, month, k).length}
            onClick={() => choose(month, mood === k ? '' : k)}><img src={`${B}/gallery/print/${pictures.moods[k]}.webp`} alt="" width={180} height={225} decoding="async" /><span>{n}</span></button>)}
        </div>
      </div>

      <p className="wh-say" role="status">{month ? `${LONG[month - 1]}${mood ? `, ${MOOD_NAMES[mood].toLowerCase().replace('japan', 'Japan')}` : ''}: ${three.map(p => p.place).join(', ')}` : ''}</p>
      <ul className="wh-three" data-group="where" ref={strip} key={`${month}${mood}${page}`}>
        {month ? three.map((p, i) => <Answer key={p.id} p={p} first={i < 2} />)
          : [0, 1, 2].map(i => <li key={i} style={{ '--ar': .75 } as React.CSSProperties}><div className="wh-print" /></li>)}
      </ul>

      <div className="wh-next">
        {better > 0 && <p>That’s everything I have for this mood in {LONG[month - 1]}. <button type="button" onClick={() => choose(better, mood)}>Try {LONG[better - 1]}</button></p>}
        {pages > 1 && <button type="button" className="plan-btn" onClick={() => { setPage((page + 1) % pages); track('where-more'); }}>{page + 1 < pages ? 'Show me others' : 'Back to the first three'}</button>}
        {month > 0 && <a className="wh-plan" href={`${B}/plan/?${planDates(month)}`}>Plan a trip in {LONG[month - 1]}</a>}
      </div>

      <section className="pg-cta" aria-label="Follow on Instagram">
        <div><h2>See more before you go</h2><p>I post Japan as each season arrives.</p></div>
        <a className="pg-follow" data-where="where" href={IG}>Follow @lim.karhong</a>
      </section>
    </div>
  );
}

function Answer({ p, first }: { p: Pick; first: boolean }) {
  const set = (ext: string) => `${B}/${p.mid}${ext} 800w, ${B}/${p.full}${ext} 1600w`, sizes = '(max-width: 799px) 66vw, 30vw';
  return (
    <li style={{ '--ar': Math.min(Math.max(p.ar, .66), 1.5) } as React.CSSProperties}>
      <button type="button" className="wh-print" style={{ '--c': p.sw } as React.CSSProperties} aria-label={`Open ${p.l}, ${p.when}`}
        data-ph={p.id} data-label={p.l} data-when={p.when} data-set={p.set} data-ar={p.ar} data-c={p.sw}
        data-mid={`${B}/${p.mid}`} data-full={`${B}/${p.full}`} data-area={p.a ? `${B}/places/${p.a}/` : undefined}>
        <picture>
          {p.avif && <source media="(max-width:799px)" type="image/avif" srcSet={`${B}/${p.mid}.avif`} />}
          {p.avif && <source type="image/avif" srcSet={set('.avif')} sizes={sizes} />}
          <source media="(max-width:799px)" srcSet={`${B}/${p.mid}.jpg`} />
          <img src={`${B}/${p.mid}.jpg`} srcSet={set('.jpg')} sizes={sizes} alt="" loading={first ? 'eager' : 'lazy'} decoding="async" />
        </picture>
      </button>
      <h2 className="wh-name">{p.place}</h2>
      <p>{p.region && <span>{p.region}</span>}<span>{p.why}</span></p>
      {p.a && <a href={`${B}/places/${p.a}/`}>More of {p.an}</a>}
    </li>
  );
}
