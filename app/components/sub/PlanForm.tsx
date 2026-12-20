// "When are you going?": dates in, the planner page out. A plain form, so it works before any script runs.
import { B } from './Shell';

export function PlanForm({ compact }: { compact?: boolean }) {
  return (
    <form className={compact ? 'plan-form plan-compact' : 'plan-form'} action={`${B}/plan/`} method="get">
      <div className="plan-q">
        <b>When are you going to Japan?</b>
        <span>See what will be in season, where I photographed it, and a route.</span>
      </div>
      <label><span>From</span><input type="date" name="from" required /></label>
      <label><span>To</span><input type="date" name="to" required /></label>
      <button type="submit">Plan my trip</button>
    </form>
  );
}
