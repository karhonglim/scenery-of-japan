'use client';
// The trip planner (/plan/): travel dates in; out come what will be in season, where I photographed it around
// that time of year, a route between those places, and ways to keep it (trip list, Google Maps, a link).
// Everything happens in the browser from data the page was built with (app/plan/page.tsx).
import { useEffect, useMemo, useState } from 'react';
import { inWindow, type Moment } from '../../data/moments';
import { LAND, X, Y } from '../../data/land';

export type PPhoto = { id: string; l: string; a?: string; an?: string; md: string; lat: number | null; lon: number | null; sw: string; ar: number; mid: string; avif: boolean; when: string; set: string; gm?: string; full: string };
const B = '/scenery-of-japan', IG = 'https://www.instagram.com/lim.karhong/';
const DAY = 864e5, PAD = 10;   // photos taken up to 10 days either side of the dates (in any year) count
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string | null) => { const m = s && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const mdOf = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nice = (d: Date, y = true) => `${d.getDate()} ${MON[d.getMonth()]}${y ? ' ' + d.getFullYear() : ''}`;
const km = (a: number[], b: number[]) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
const track = (n: string) => (window as any).track?.(n);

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

export function Planner({ photos, moments }: { photos: PPhoto[]; moments: Moment[] }) {
  const [from, setFrom] = useState<Date | null>(null), [to, setTo] = useState<Date | null>(null);
  const [ready, setReady] = useState(false), [copied, setCopied] = useState(false);

  // dates from the address: ?from=2027-03-25&to=2027-04-02, or ?m=sakura for the next time a moment comes round
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let f = parse(q.get('from')), t = parse(q.get('to'));
    const m = moments.find(x => x.key === q.get('m'));
    if ((!f || !t) && m) [f, t] = momentDates(m) || [null, null];
    if (f && t && t < f) [f, t] = [t, f];
    if (f && t && t.getTime() - f.getTime() > 120 * DAY) t = new Date(f.getTime() + 120 * DAY);
    setFrom(f); setTo(t); setReady(true);
    if (f && t) track('plan');
  }, [moments]);

  function go(f: Date | null, t: Date | null) {
    if (!f || !t) return;
    if (t < f) [f, t] = [t, f];
    setFrom(f); setTo(t);
    history.replaceState(history.state, '', `${location.pathname}?from=${iso(f)}&to=${iso(t)}`);
    track('plan');
  }

  const plan = useMemo(() => {
    if (!from || !to) return null;
    const trip = new Set<string>(), near = new Set<string>();
    for (let d = new Date(from); d <= to; d = new Date(d.getTime() + DAY)) trip.add(mdOf(d));
    for (let d = new Date(from.getTime() - PAD * DAY); d.getTime() <= to.getTime() + PAD * DAY; d = new Date(d.getTime() + DAY)) near.add(mdOf(d));
    const on = moments.filter(m => [...trip].some(md => inWindow(md, m.from, m.to)));
    const onIds = new Set(on.flatMap(m => m.ids));
    // places: photos of this time of year, plus the moments' own photos, grouped by place page (else by place name)
    const pick = photos.filter(p => p.l !== 'Unplaced photo' && (near.has(p.md) || onIds.has(p.id)));
    const groups = new Map<string, { key: string; name: string; slug?: string; ph: PPhoto[] }>();
    for (const p of pick) {
      const key = p.a || p.l.split(',')[0];
      if (!groups.has(key)) groups.set(key, { key, name: p.an || p.l.split(',')[0], slug: p.a, ph: [] });
      groups.get(key)!.ph.push(p);
    }
    const places = [...groups.values()].sort((a, b) => b.ph.length - a.ph.length);
    // route: start nearest Tokyo, then always the nearest place not yet visited
    const pts = places.map(g => { const c = g.ph.filter(p => p.lat != null); return c.length ? { g, at: [c.reduce((s, p) => s + p.lat!, 0) / c.length, c.reduce((s, p) => s + p.lon!, 0) / c.length] } : null; }).filter(Boolean) as { g: typeof places[number]; at: number[] }[];
    const route: typeof pts = []; let here = [35.68, 139.77];
    const left = [...pts];
    while (left.length) { left.sort((a, b) => km(here, a.at) - km(here, b.at)); const n = left.shift()!; route.push(n); here = n.at; }
    return { on, places, route, days: Math.round((to.getTime() - from.getTime()) / DAY) + 1 };
  }, [from, to, moments, photos]);

  const shareUrl = from && to ? `${location.origin}${B}/plan/?from=${iso(from)}&to=${iso(to)}` : '';
  async function share() {
    track('plan-share');
    const title = 'My Japan trip: what will be in season';
    if (navigator.share) { try { await navigator.share({ title, url: shareUrl }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch (e) { prompt('Copy this link', shareUrl); }
  }
  const gmaps = plan && plan.route.length ? (() => {
    const s = plan.route.slice(0, 10).map(r => r.at.map(v => v.toFixed(4)).join(','));
    const u = new URL('https://www.google.com/maps/dir/');
    u.searchParams.set('api', '1'); u.searchParams.set('origin', s[0]); u.searchParams.set('destination', s[s.length - 1]);
    if (s.length > 2) u.searchParams.set('waypoints', s.slice(1, -1).join('|'));
    return u.toString();
  })() : '';
  const tripHref = plan ? `${B}/#trip-${plan.route.map(r => (r.g.ph.find(p => p.lat != null) || r.g.ph[0]).id).join('.')}` : '';

  return (
    <>
      <form className="plan-form plan-wide" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); go(parse(f.get('from') as string), parse(f.get('to') as string)); }}>
        <div className="plan-q"><b>When are you going to Japan?</b><span>Pick your dates, or start from a moment below.</span></div>
        <label><span>From</span><input type="date" name="from" required key={'f' + (from ? iso(from) : '')} defaultValue={from ? iso(from) : ''} /></label>
        <label><span>To</span><input type="date" name="to" required key={'t' + (to ? iso(to) : '')} defaultValue={to ? iso(to) : ''} /></label>
        <button type="submit">{plan ? 'Update my plan' : 'Plan my trip'}</button>
      </form>
      <ul className="pg-chips plan-moments" aria-label="Start from a moment">
        {moments.map(m => <li key={m.key}><button type="button" onClick={() => { const d = momentDates(m); if (d) go(d[0], d[1]); track('plan-moment'); }}>{m.name} <b>{m.when}</b></button></li>)}
      </ul>

      {ready && !plan && <p className="plan-empty">Your plan appears here: what will be in season, the places I photographed at that time of year, and a route between them.</p>}

      {plan && from && to && (
        <div className="plan-out" aria-live="polite">
          <div className="plan-head">
            <div className="pg-kick">{plan.days} day{plan.days === 1 ? '' : 's'} · {plan.places.length} place{plan.places.length === 1 ? '' : 's'}</div>
            <h2 className="pg-h2">{nice(from, from.getFullYear() !== to.getFullYear())} – {nice(to)}</h2>
            <p className="pg-sub">{plan.on.length ? <>In season: <b>{plan.on.map(m => m.name).join(', ')}</b>. </> : 'No big seasonal moment falls in these dates, so here is what I photographed around this time of year. '}
              Dates are typical: blossom and leaves move a week or two from year to year.</p>
          </div>

          {plan.on.length > 0 && <section className="pg-sec" style={{ borderTop: 0, paddingTop: 0 }} data-group="plan-moments">
            <div className="pg-moments">
              {plan.on.map(m => {
                const ph = m.ids.map(id => photos.find(p => p.id === id)).filter(Boolean).slice(0, 3) as PPhoto[];
                return (
                  <article className="pg-moment" key={m.key}>
                    {ph.length > 0 && <div className="pg-mph">{ph.map(p => <Thumb key={p.id} p={p} />)}</div>}
                    <div><div className="pg-kick">{m.when}</div><h3>{m.name}</h3><p>{m.line}</p></div>
                  </article>
                );
              })}
            </div>
          </section>}

          {plan.places.length > 0 ? <section className="pg-sec">
            <div className="pg-sechead"><h2 className="pg-h2">Where to go</h2><p>Places I photographed within {PAD} days of these dates in any year, or for the moments above. The route starts near Tokyo and always goes on to the nearest next place.</p></div>
            <div className="plan-route">
              <RouteMap route={plan.route.map(r => r.at)} />
              <ol className="plan-stops" data-group="plan-places">
                {plan.route.map(({ g }, i) => (
                  <li key={g.key}>
                    <span className="plan-n">{i + 1}</span>
                    <Thumb p={g.ph[0]} small />
                    <div>
                      <h3>{g.slug ? <a href={`${B}/places/${g.slug}/`}>{g.name}</a> : g.name}</h3>
                      <p>{[...new Set(g.ph.map(p => p.l.split(',')[0]))].slice(0, 3).join(' · ')}</p>
                      <p className="plan-when">{g.ph.length} photo{g.ph.length === 1 ? '' : 's'} · {[...new Set(g.ph.map(p => p.when))].slice(0, 2).join(', ')}</p>
                    </div>
                  </li>
                ))}
                {plan.places.filter(g => !plan.route.some(r => r.g === g)).map(g => (
                  <li key={g.key}><span className="plan-n">·</span><Thumb p={g.ph[0]} small /><div><h3>{g.name}</h3><p className="plan-when">Not on the map yet</p></div></li>
                ))}
              </ol>
            </div>
            <div className="plan-acts">
              <a className="plan-btn" href={tripHref} onClick={() => track('plan-trip')}>Open as my trip list</a>
              {gmaps && <a className="plan-btn" href={gmaps} target="_blank" rel="noopener" onClick={() => track('plan-route')}>Route in Google Maps</a>}
              <button type="button" className="plan-btn" onClick={share}>{copied ? 'Link copied' : 'Share this plan'}</button>
            </div>
          </section> : <p className="plan-empty">I haven't photographed Japan at this time of year yet. Try dates a little earlier or later, or start from a moment above.</p>}

          <section className="pg-cta" aria-label="Follow on Instagram">
            <div><h2>See these places this season</h2><p>I post Japan as each season arrives. Follow to see what it looks like before you go.</p></div>
            <a className="pg-follow" data-where="plan" href={IG}>Follow @lim.karhong</a>
          </section>
        </div>
      )}
    </>
  );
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
        <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--stamp)" strokeWidth={r / 4} strokeLinejoin="round" strokeDasharray={`${r / 1.5} ${r / 2.5}`} />
        {pts.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={r} /><text x={x} y={y} dy={r * .36} textAnchor="middle" fontSize={r * 1.05} fontWeight={800} fill="#1b1b1b">{i + 1}</text></g>)}
      </svg>
    </div>
  );
}
