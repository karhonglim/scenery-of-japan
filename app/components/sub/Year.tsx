// The year as twelve columns: a line for each seasonal moment, drawn under the months it lasts. Used on the place pages
// (each line leads to the moment on its season's page) and in the planner (each line fills in the dates).
import type { Moment } from '../../data/moments';

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// 'late January to early March' -> 'late Jan to early Mar', so the name beside it keeps to one line on a phone
const brief = (s: string) => !s.includes(' ') ? s : s.replace(/(January|February|March|April|August|September|October|November|December)/g, m => m.slice(0, 3));
const at = (md: string, end = 0) => { const [m, d] = md.split('-').map(Number); return +((m - 1 + (d - 1 + end) / DAYS[m - 1]) / 12 * 100).toFixed(2); };

/** on: the months to print darker (January first); without it all twelve are alike */
export function MonthLetters({ on }: { on?: boolean[] }) {
  return <div className="pg-mlab" aria-hidden="true">{[...'JFMAMJJASOND'].map((l, i) => !on || on[i] ? <b key={i}>{l}</b> : <span key={i}>{l}</span>)}</div>;
}

export function Year({ moments, href, pick }: { moments: Moment[]; href?: (m: Moment) => string; pick?: (m: Moment) => void }) {
  return (
    <ul className="pg-year">
      {moments.map(m => {
        const from = at(m.from), to = at(m.to, 1);
        // a moment that runs over New Year is two pieces of one line
        const parts = from < to ? [[from, to]] : [[from, 100], [0, to]];
        const row = <>
          <span>{m.name}</span><small>{brief(m.when)}</small>
          <i aria-hidden="true">{parts.map(([a, b]) => <i key={a} style={{ left: `${a}%`, width: `${+(b - a).toFixed(2)}%` }} />)}</i>
        </>;
        return <li key={m.key}>{href ? <a href={href(m)}>{row}</a> : <button type="button" onClick={() => pick?.(m)}>{row}</button>}</li>;
      })}
    </ul>
  );
}
