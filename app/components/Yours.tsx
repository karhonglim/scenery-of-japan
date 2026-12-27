// Under the cover: a birthday in, its small season out, as a picture for a Story (app/behaviour/yours.js draws it; the same
// one is shown here). It starts on today's date. Styles: app/cover.css.
import { MONTHS_LONG } from '../data/photos';

export function Yours() {
  return (
    <section className="yours" id="yours" aria-labelledby="yoursh">
      <div className="yo-in">
        <h2 id="yoursh">Find your season</h2>
        <p className="lead">The old Japanese calendar has 72 small seasons, about five days each.</p>
        <form>
          <span>I was born on</span>
          <label className="yo-d"><span className="sr-only">Day</span>
            <select name="d" autoComplete="bday-day">{Array.from({ length: 31 }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</select></label>
          <label className="yo-m"><span className="sr-only">Month</span>
            <select name="m" autoComplete="bday-month">{MONTHS_LONG.map((m, k) => <option key={m} value={k + 1}>{m}</option>)}</select></label>
        </form>
        <div className="yo-do">
          <button type="button" className="yo-story">Put it on my Story</button>
          <button type="button" className="yo-see">See it on the cover</button>
        </div>
        <canvas className="yo-card" width={1080} height={1920} role="img" />
      </div>
    </section>
  );
}
