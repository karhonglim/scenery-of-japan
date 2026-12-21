// "Explore": the way from the home page to the place pages, the season pages and the trip planner.
// Placed after Japan by month (extras.js keeps that order). The cards' photos grow into the page they open.
import { areas, SEASONS } from '../data/photos';
import { PlaceCard, SeasonCard } from './sub/Cards';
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
        <div className="ex-low">
          <div className="ex-seasons">{SEASONS.map(s => <SeasonCard key={s.key} s={s} />)}</div>
          <PlanForm />
        </div>
      </div>
    </section>
  );
}
