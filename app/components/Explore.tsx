// The ways from the home page to the place pages, the season pages and the trip planner.
// Explore: right under the cover, one row of place cards to swipe. The cards' photos grow into the page they open.
// Go: the season cards and the planner form, after Japan by month (extras.js keeps that order).
import { areas, SEASONS } from '../data/photos';
import { PlaceCard, SeasonCard } from './sub/Cards';
import { B } from './sub/Shell';
import { PlanForm } from './sub/PlanForm';

export function Explore() {
  return (
    <section className="band explore" id="explore" aria-labelledby="exh">
      <div className="ex-in">
        <h2 id="exh">Explore Japan</h2>
        {' '}
        <p className="lead">Every place I photographed, when to go, and what each season looks like.</p>
        <div className="ex-rail" role="list" aria-label="Places">
          {areas().map(a => <div role="listitem" key={a.slug}><PlaceCard a={a} defer /></div>)}
        </div>
        <a className="ex-ask" href={`${B}/where/`}>Where should I go?</a>
      </div>
    </section>
  );
}

export function Go() {
  return (
    <section className="band explore" id="go" aria-label="Seasons and trip planner">
      <div className="ex-in ex-low">
        <div className="ex-seasons">{SEASONS.map(s => <SeasonCard key={s.key} s={s} />)}</div>
        <PlanForm />
      </div>
    </section>
  );
}
