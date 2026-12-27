// The before/after edits. Behaviour: app/behaviour/extras.js.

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
