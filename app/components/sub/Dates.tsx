// Dates as lines on one scale: how long each place is in season, thick over the days that are likely the best. A date that
// couldn't be tested has no thick part, and its ends fade. Used on /forecast/ and in the planner.
import { Fragment } from 'react';
import { bestOf, day, peak, type Row } from '../../data/forecast';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** axis: the first and the last day of the scale. trip: days to shade behind the lines. what: say what is in season as well as where */
export function Dates({ rows, axis: [a, b], trip, what }: { rows: Row[]; axis: [string, string]; trip?: [string, string]; what?: (r: Row) => string }) {
  const lo = day(a), hi = day(b), at = (d: number) => +(Math.min(1, Math.max(0, (d - lo) / (hi - lo))) * 100).toFixed(2);
  const box = (from: number, to: number) => ({ left: `${at(from)}%`, width: `${+(at(to) - at(from)).toFixed(2)}%` });
  const drawn = rows.some(r => r.best);
  // a mark at the start of every month, and in the middle too when the scale is short
  const marks: [number, string][] = [];
  for (let d = lo; d < hi; d++) { const t = new Date(d * 864e5), n = t.getUTCDate(); if (n === 1 || (n === 15 && hi - lo < 50)) marks.push([at(d), `${hi - lo < 50 ? n + ' ' : ''}${MON[t.getUTCMonth()]}`]); }
  // a scale that starts within a month names it too, where there is room
  if (hi - lo >= 50 && (marks[0]?.[0] ?? 0) > 10) marks.unshift([0, MON[new Date(lo * 864e5).getUTCMonth()]]);
  return (
    <div className="fc">
      {drawn && <div className="fc-lab" aria-hidden="true">{marks.filter(([x]) => x < 93).map(([x, l]) => <span key={x} style={{ left: `${x}%` }}>{l}</span>)}</div>}
      <ul className="fc-rows">
        {rows.map(r => {
          const small = [...new Set([what?.(r), ...(r.in?.split(', ') || [])])].filter(Boolean);   // (a row can say what itself: "yellow ginkgo")
          const body = <>
            <b>{r.name}{small.length > 0 && <small> {small.map((x, i) => <Fragment key={x}>{i > 0 && ' '}<i>{x}{i < small.length - 1 && ','}</i></Fragment>)}</small>}</b> <span>{bestOf(r)}</span>
            {r.best && <i className={r.within ? 'fc-line' : 'fc-line fc-rough'} aria-hidden="true">
              {trip && <i className="fc-trip" style={box(day(trip[0]), day(trip[1]) + 1)} />}
              {marks.filter(([x]) => x).map(([x]) => <i key={x} className="fc-mark" style={{ left: `${x}%` }} />)}
              <i className="fc-on" style={box(day(r.from!), day(r.to!) + 1)} />
              {r.within && <i className="fc-best" style={box(peak(r)[0], peak(r)[1] + 1)} />}
            </i>}
          </>;
          return <li key={r.m + r.name + r.in} className={r.best ? undefined : 'fc-say'}>{r.href ? <a href={r.href}>{body}</a> : <div>{body}</div>}</li>;
        })}
      </ul>
    </div>
  );
}
