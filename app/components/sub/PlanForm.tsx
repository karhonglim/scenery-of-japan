// "Where should I go?" on the home page: a month opens the picker (/where/), dates open the planner (/plan/).
// Plain links and a plain form, so it works before any script runs.
import { MONTHS, MONTHS_LONG } from '../../data/photos';
import { B } from './Shell';

export function PlanForm({ compact }: { compact?: boolean }) {
  return (
    <form className={compact ? 'plan-form plan-compact' : 'plan-form'} action={`${B}/plan/`} method="get">
      <div className="plan-q">
        <b>Where should I go?</b>
        <span>Pick a month, then a mood.</span>
      </div>
      <nav className="plan-pick" aria-label="Pick a month">
        {MONTHS.map((n, i) => <a key={n} href={`${B}/where/?m=${i + 1}`} aria-label={MONTHS_LONG[i]}>{n}</a>)}
      </nav>
      <p className="plan-or">Dates already set? See what will be in season, and a route.</p>
      <label><span>From</span><input type="date" name="from" required /></label>
      <label><span>To</span><input type="date" name="to" required /></label>
      <button type="submit">Plan my trip</button>
    </form>
  );
}
