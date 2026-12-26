// Japan by month and the before/after edits. Behaviour: app/behaviour/extras.js.

export function Months() {
  return (
    <section className="band months" id="months" aria-labelledby="mth" hidden>
      <div className="wrap">
        <h2 id="mth">Japan by month</h2>
        {' '}
        <p className="lead">Planning a trip? Pick a month to see what it looked like.</p>
        {' '}
        <div className="mpick" id="mpick" role="group" aria-label="Month" />
        {' '}
        <p className="msum" id="msum" aria-live="polite" />
        {' '}
        {/* to the trip planner with the chosen month's dates (app/behaviour/extras.js) */}
        <a className="mplan" id="mplan" href="/scenery-of-japan/plan/" hidden>Plan a trip</a>
        {' '}
        <div className="mstrip" id="mstrip" />
      </div>
    </section>
  );
}

export function Edits() {
  return (
    <section className="band edits" id="edits" aria-labelledby="edh" hidden>
      <div className="wrap">
        <h2 id="edh">Before and after</h2>
        {' '}
        <p className="lead">Straight from the camera, then edited. Drag across the photo.</p>
        {' '}
        <div className="egrid" id="egrid" />
      </div>
    </section>
  );
}
