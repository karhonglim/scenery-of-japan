'use client';
// The trip planner (/plan/): travel dates in; out come what will be in season, where I photographed it around
// that time of year, a route between those places, and ways to keep it (trip list, Google Maps, a link).
// Everything happens in the browser from data the page was built with (app/plan/page.tsx).
import { Fragment, useEffect, useMemo, useState } from 'react';
import { inWindow, MOMENTS, type Moment } from '../../data/moments';
import { day, peak, YEAR, type Row } from '../../data/forecast';
import { openOn } from '../../data/closed';
import { fits, plan as fitTrip, type Stop } from '../../data/trip-route';
import { Dates } from './Dates';
import { MonthLetters, Year } from './Year';
import { LAND, X, Y } from '../../data/land';

export type PPhoto = { id: string; l: string; a?: string; an?: string; md: string; lat: number | null; lon: number | null; sw: string; ar: number; mid: string; avif: boolean; when: string; set: string; gm?: string; full: string; year?: true };   // year: looks the same all year (moods.ts)
type Group = Stop & { key: string; name: string; slug?: string; ph: (PPhoto & { first: number })[] };
const B = '/scenery-of-japan';
const OTHER = 3;               // a photo of the right place at another time of year
const DAY = 864e5, PAD = 10;   // photos of nothing seasonal count when they were taken up to 10 days either side of the dates (in any year)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string | null) => { const m = s && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const mdOf = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nice = (d: Date, y = true) => `${d.getDate()} ${MON[d.getMonth()]}${y ? ' ' + d.getFullYear() : ''}`;
const track = (n: string) => (window as any).track?.(n);
// "Chureito Pagoda", not "Chureito Pagoda and Mount Fuji"
const spot = (p: PPhoto) => p.l.split(',')[0].replace(/ and (Mount Fuji|Tateyama)$/, '');
// what to see at a stop: a photo of each of its first three sights, of those its days leave time for (Matsumoto isn't next door to the snow monkeys)
function sights(ph: Group['ph'], days: number) {
  const each = ph.filter((p, i) => p.lat != null && ph.findIndex(q => q.lat != null && spot(q) === spot(p)) === i);
  return fits(each.map(p => ({ p, at: [p.lat!, p.lon!] as [number, number] })), days).slice(0, 3).map(s => s.p);
}

// cherry blossom is cherry blossom, early or not
const kin = (m: string) => m.replace('early-', '');

// the days a place is worth the journey ('MM-DD'), leaving out the thin ends of its season: from halfway to its best (snow from its first
// day) until ten days after it, or halfway to the end of a long season
const mdAt = (d: number) => new Date(d * DAY).toISOString().slice(5, 10);
function span(r: Row): [string, string] {
  const [a, b, z] = [r.from!, r.best!, r.to!].map(day);
  return [mdAt(r.m === 'snow' ? a : Math.ceil((a + b) / 2)), mdAt(Math.min(z, b + Math.max(10, Math.round((z - b) / 2))))];
}

// the next time a moment comes round: ten days around the middle of its window
function momentDates(m: Moment) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const [fm, fd] = m.from.split('-').map(Number), [tm, td] = m.to.split('-').map(Number);
  for (let y = t.getFullYear() - 1; y <= t.getFullYear() + 1; y++) {
    const s = new Date(y, fm - 1, fd), e = new Date(y + (m.from > m.to ? 1 : 0), tm - 1, td);
    const mid = new Date((s.getTime() + e.getTime()) / 2);
    const from = new Date(mid.getTime() - 5 * DAY);
    if (from >= t) return [from, new Date(mid.getTime() + 4 * DAY)];
  }
  return null;
}

export function Planner({ photos, moments, forecast }: { photos: PPhoto[]; moments: Moment[]; forecast: Row[] }) {
  const [from, setFrom] = useState<Date | null>(null), [to, setTo] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);

  // dates from the address: ?from=2027-03-25&to=2027-04-02, or ?m=sakura for the next time a moment comes round
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let f = parse(q.get('from')), t = parse(q.get('to'));
    const m = moments.find(x => x.key === q.get('m'));
    if ((!f || !t) && m) [f, t] = momentDates(m) || [null, null];
    if (f && t && t < f) [f, t] = [t, f];
    if (f && t && t.getTime() - f.getTime() > 120 * DAY) t = new Date(f.getTime() + 120 * DAY);
    setFrom(f); setTo(t);
    if (f && t) track('plan');
  }, [moments]);

  function go(f: Date | null, t: Date | null) {
    if (!f || !t) return;
    if (t < f) [f, t] = [t, f];
    setFrom(f); setTo(t);
    history.replaceState(history.state, '', `${location.pathname}?from=${iso(f)}&to=${iso(t)}`);
    track('plan');
  }

  const half = Math.ceil(moments.length / 2);
  function start(m: Moment) {
    const d = momentDates(m);
    if (d) go(d[0], d[1]);
    track('plan-moment');
    scrollTo({ top: 0, behavior: 'instant' });   // the list gives way to the plan
  }

  const plan = useMemo(() => {
    if (!from || !to) return null;
    const trip = new Set<string>(), near = new Set<string>();
    for (let d = new Date(from); d <= to; d = new Date(d.getTime() + DAY)) trip.add(mdOf(d));
    for (let d = new Date(from.getTime() - PAD * DAY); d.getTime() <= to.getTime() + PAD * DAY; d = new Date(d.getTime() + DAY)) near.add(mdOf(d));
    const during = (a: string, b: string) => [...trip].some(md => inWindow(md, a, b));
    const on = moments.filter(m => during(m.from, m.to));
    const atBest = (r: Row) => peak(r)[0] <= z && peak(r)[1] >= a;
    // near its best, or in season for three days of the trip: not just on the day you land
    const lasts = (r: Row) => { const s = span(r), n = [...trip].filter(md => inWindow(md, ...s)).length; return n >= Math.min(3, trip.size) || (n > 0 && atBest(r)); };
    const [a, z] = [day(iso(from)), day(iso(to))];
    // what is in season in a photo on these dates: by the dates of its own place (forecast.json) if there are any, else by the moment's
    const seasonsOf = (p: PPhoto) => moments.filter(m => m.ids.includes(p.id)).map(m => {
      const rows = forecast.filter(r => kin(r.m) === kin(m.key) && r.best && r.places.includes(p.l));
      return { key: kin(m.key), on: rows.length ? rows.some(lasts) : during(m.from, m.to), peak: rows.some(atBest) };
    });
    // places: photos of something in season on these dates, others taken at this time of year, and what looks the same all year,
    // grouped by place page (else by place name)
    const groups = new Map<string, Group>();
    for (const p of photos) {
      const s = seasonsOf(p), now = s.filter(x => x.on);
      // a place can be at its best while the photo shows another time of year: Kyoto and Himeji Castle in blossom
      const best = forecast.filter(r => r.best && r.places.includes(p.l) && !now.some(x => x.key === kin(r.m)) && lasts(r));
      if (p.l === 'Unplaced photo' || !openOn(p.l, iso(from), iso(to)) || !(now.length || best.length || (!s.length && (near.has(p.md) || p.year)))) continue;
      const key = p.a || p.l.split(',')[0];
      if (!groups.has(key)) groups.set(key, { key, name: p.an || p.l.split(',')[0], slug: p.a, ph: [], at: [0, 0], count: 0, seasons: [] });
      const g = groups.get(key)!;
      // the photos of what is in season come first, those near their best before all; red leaves in a cherry blossom trip after them
      g.ph.push(Object.assign({}, p, { first: now.some(x => x.peak) ? 0 : now.length || (best.length && !s.length) ? 1 : best.length ? OTHER : near.has(p.md) ? 2 : 4 }));
      for (const x of [...now, ...best.map(r => ({ key: kin(r.m), peak: atBest(r) }))]) { const had = g.seasons.find(y => y.key === x.key); if (had) had.peak ||= x.peak; else g.seasons.push({ key: x.key, peak: x.peak }); }
    }
    const places = [...groups.values()];
    for (const g of places) {
      g.ph.sort((x, y) => x.first - y.first);
      // how many sights there are, not how many photos: half for one that looks the same all year
      const sights = new Map<string, number>();
      for (const p of g.ph) sights.set(spot(p), Math.max(sights.get(spot(p)) || 0, p.first === 4 ? .5 : 1));
      g.count = [...sights.values()].reduce((n, v) => n + v, 0);
      // on the map and in Google Maps: its first sight, not the middle of them all (between Kyoto and the sea that is a mountain)
      const c = g.ph.find(p => p.lat != null);
      g.at = c ? [c.lat!, c.lon!] : [0, 0];
    }
    const days = Math.round((to.getTime() - from.getTime()) / DAY) + 1;
    const route = fitTrip(places.filter(g => g.at[0]), days);
    // the places that should be at their best on one of these days, if the forecast reaches this far
    const best = forecast.filter(r => r.best && atBest(r)).sort((x, y) => day(x.best!) - day(y.best!));
    return { on, best, route, days };
  }, [from, to, moments, photos, forecast]);

  const shareUrl = from && to ? `${location.origin}${B}/plan/?from=${iso(from)}&to=${iso(to)}` : '';
  async function share() {
    track('plan-share');
    const title = 'My Japan trip: what will be in season';
    if (navigator.share) { try { await navigator.share({ title, url: shareUrl }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch (e) { prompt('Copy this link', shareUrl); }
  }
  const gmaps = plan && plan.route.stops.length ? (() => {
    const s = plan.route.stops.map(r => r.at.map(v => v.toFixed(4)).join(','));
    const u = new URL('https://www.google.com/maps/dir/');
    u.searchParams.set('api', '1'); u.searchParams.set('origin', s[0]); u.searchParams.set('destination', s[s.length - 1]);
    if (s.length > 2) u.searchParams.set('waypoints', s.slice(1, -1).join('|'));
    return u.toString();
  })() : '';
  const tripHref = plan ? `${B}/#trip-${plan.route.stops.map(g => (g.ph.find(p => p.lat != null) || g.ph[0]).id).join('.')}` : '';

  const kinds = new Set(plan?.best.map(kind)), stops = plan?.route.stops || [];

  return (
    <>
      <form className="plan-form plan-wide" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); go(parse(f.get('from') as string), parse(f.get('to') as string)); }}>
        <label><span>From</span><input type="date" name="from" required key={'f' + (from ? iso(from) : '')} defaultValue={from ? iso(from) : ''} /></label>
        <label><span>To</span><input type="date" name="to" required key={'t' + (to ? iso(to) : '')} defaultValue={to ? iso(to) : ''} /></label>
        <button type="submit">{plan ? 'Update my plan' : 'Plan my trip'}</button>
      </form>
      {/* no dates yet: the whole year to pick from */}
      {!plan && <section className="plan-year" aria-labelledby="plany">
        <h2 id="plany">Or start from a moment</h2>
        <div>
          {[moments.slice(0, half), moments.slice(half)].map((l, i) => <div key={i}><MonthLetters /><Year moments={l} pick={start} /></div>)}
        </div>
      </section>}

      {plan && from && to && (
        <div className="plan-out" aria-live="polite">
          <div className="plan-head">
            <h2 className="pg-h2">{nice(from, from.getFullYear() !== to.getFullYear())} – {nice(to)}</h2>
            <p className="pg-sub">{plan.on.length ? <>In season: <b>{plan.on.map(m => m.name).join(', ')}</b>. </> : 'No big seasonal moment falls in these dates, so here is what I photographed around this time of year. '}
              Dates are typical: blossom and leaves move a week or two from year to year.</p>
          </div>

          {plan.on.length > 0 && <section className="pg-sec" style={{ borderTop: 0, paddingTop: 0 }} data-group="plan-moments">
            <div className="pg-moments">
              {plan.on.map(m => {
                const ph = m.ids.map(id => photos.find(p => p.id === id)).filter(p => p && openOn(p.l, iso(from), iso(to))).slice(0, 3) as PPhoto[];
                return (
                  <article className="pg-moment" key={m.key}>
                    {ph.length > 0 && <div className="pg-mph">{ph.map(p => <Thumb key={p.id} p={p} />)}</div>}
                    <div><h3>{m.name}</h3><p className="pg-when">{m.when[0].toUpperCase() + m.when.slice(1)}</p><p>{m.line}</p></div>
                  </article>
                );
              })}
            </div>
          </section>}

          {plan.best.length > 0 && <section className="pg-sec" data-group="plan-dates">
            <div className="pg-sechead"><h2 className="pg-h2">At their best on your dates</h2><p>{kinds.size === 1 ? `${[...kinds][0]} in ${YEAR}` : `What to expect in ${YEAR}`}, with your dates shaded. <a href={`${B}/forecast/`}>How sure are these?</a></p></div>
            <Best rows={plan.best.slice(0, 8)} from={from} to={to} mixed={kinds.size > 1} />
            {plan.best.length > 8 && <details className="pg-rest"><summary>Show {plan.best.length - 8} more</summary><Best rows={plan.best.slice(8)} from={from} to={to} mixed={kinds.size > 1} /></details>}
          </section>}

          {stops.length > 0 ? <section className="pg-sec">
            <div className="pg-sechead"><h2 className="pg-h2">{stops.length === 1 ? 'Where to go' : `${stops.length} stops in ${plan.days} days`}</h2>
              <p>Places I photographed that suit these dates, as many as you have time for{stops.length > 1 && ', in an order that keeps the travel short'}.</p></div>
            <div className="plan-route">
              <RouteMap route={stops.map(g => g.at)} />
              <ol className="plan-stops" data-group="plan-places">
                {stops.map((g, i) => {
                  const see = sights(g.ph, plan.route.days[i]);
                  return <li key={g.key}>
                    <span className="plan-n">{i + 1}</span>
                    <Thumb p={see.find(p => p.first !== OTHER) || see[0]} small />
                    <div>
                      <h3>{g.slug ? <a href={`${B}/places/${g.slug}/`}>{g.name}</a> : g.name}<span className="plan-d">{plan.route.days[i]} day{plan.route.days[i] === 1 ? '' : 's'}</span></h3>
                      {see.map(spot).join() !== g.name && <p>{see.map((p, i) => <Fragment key={p.id}>{i > 0 && ' '}<span>{spot(p)}{i < see.length - 1 && ','}</span></Fragment>)}</p>}
                    </div>
                  </li>;
                })}
              </ol>
            </div>
            {plan.route.more.length > 0 && <p className="plan-more"><b>With more time</b> {plan.route.more.slice(0, 8).map((g, i, all) => <Fragment key={g.key}>{i > 0 && ' '}<span><a href={g.slug ? `${B}/places/${g.slug}/` : `${B}/#photo-${g.ph[0].id}`}>{g.name}</a>{i < all.length - 1 && ','}</span></Fragment>)}</p>}
            <div className="plan-acts">
              <a className="plan-btn" href={tripHref} onClick={() => track('plan-trip')}>Open as my trip list</a>
              {gmaps && <a className="plan-btn" href={gmaps} target="_blank" rel="noopener" onClick={() => track('plan-route')}>Route in Google Maps</a>}
              <button type="button" className="plan-btn" onClick={share}>{copied ? 'Link copied' : 'Share this plan'}</button>
            </div>
          </section> : <p className="plan-empty">I haven't photographed Japan at this time of year yet. Try dates a little earlier or later.</p>}
        </div>
      )}
    </>
  );
}

const kind = (r: Row) => r.what || (MOMENTS.find(m => m.key === r.m)?.name ?? '');
// the scale runs from a week before the trip to a week after it, or as far as three weeks when the trip is short
function Best({ rows, from, to, mixed }: { rows: Row[]; from: Date; to: Date; mixed: boolean }) {
  const pad = Math.max(7, 21 - (to.getTime() - from.getTime()) / DAY / 2) * DAY;
  return <Dates rows={rows} axis={[iso(new Date(from.getTime() - pad)), iso(new Date(to.getTime() + pad))]} trip={[iso(from), iso(to)]}
    what={mixed ? r => r.m === 'snow' ? 'deepest snow' : kind(r).toLowerCase() : undefined} />;
}

function Thumb({ p, small }: { p: PPhoto; small?: boolean }) {
  return (
    <button type="button" className={small ? 'pg-tile plan-th' : 'pg-tile'} data-ph={p.id} data-label={p.l} data-when={p.when} data-set={p.set} data-gm={p.gm} data-ar={p.ar.toFixed(3)} data-c={p.sw}
      data-mid={`${B}/${p.mid}`} data-full={`${B}/${p.full}`} data-area={p.a ? `${B}/places/${p.a}/` : undefined} aria-label={`Open ${p.l}`} style={{ '--c': p.sw } as React.CSSProperties}>
      <picture>{p.avif && <source type="image/avif" srcSet={`${B}/${p.mid}.avif`} />}<img src={`${B}/${p.mid}.jpg`} alt="" loading="lazy" decoding="async" /></picture>
    </button>
  );
}

function RouteMap({ route }: { route: number[][] }) {
  const pts = route.map(([la, lo]) => [X(lo), Y(la)]);
  if (!pts.length) return null;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(160, (Math.max(...xs) - Math.min(...xs)) * 1.35, (Math.max(...ys) - Math.min(...ys)) * 1.35);
  const r = span / 34;
  return (
    <div className="pg-map plan-map">
      <svg viewBox={`${cx - span / 2} ${cy - span / 2} ${span} ${span}`} role="img" aria-label="Map of the route" preserveAspectRatio="xMidYMid slice">
        <path className="land" d={LAND} />
        {['under', 'way'].map(c => <polyline key={c} className={c} points={pts.map(p => p.join(',')).join(' ')} />)}
        {pts.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={r} /><text x={x} y={y} dy={r * .36} textAnchor="middle" fontSize={r * 1.05} fontWeight={700}>{i + 1}</text></g>)}
      </svg>
    </div>
  );
}
