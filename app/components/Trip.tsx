// The trip list: its button and the sheet it opens. Behaviour: app/behaviour/trip.js.

export function TripPill() {
  return (
    <button className="trippill" id="trippill" type="button" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3.5h12v17l-6-4.2-6 4.2z" />
      </svg>
      <span>Trip list</span>
      <b id="tripn">0</b>
    </button>
  );
}

export function TripList() {
  return (
    <dialog className="trip" id="trip" aria-labelledby="triph">
      <div className="triptop">
        <h2 id="triph">Your trip list</h2>
        <button id="tripx" type="button" aria-label="Close">×</button>
      </div>
      {' '}
      <p className="tripsum" id="tripsum" />
      {' '}
      <div className="tripact" id="tripact">
        <a className="btn" id="triproute" target="_blank" rel="noopener">Route in Google Maps</a>
        {' '}
        <button id="tripshare" type="button">Share list</button>
        {' '}
        <button id="tripkeep" type="button" hidden>Save these to my list</button>
        {' '}
        <button id="tripclear" className="quiet" type="button">Clear list</button>
      </div>
      {' '}
      <p className="tripnote" id="tripnote" />
      {' '}
      <ol className="triplist" id="triplist" />
      {' '}
      <p className="tripfollow">
        Going? Follow{' '}
        <a href="https://www.instagram.com/lim.karhong/" data-where="trip">@lim.karhong</a>
        {' '}to see when each place is at its best.
      </p>
    </dialog>
  );
}
