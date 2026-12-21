// About Kar Hong, and the footer.
import { Instagram } from './Instagram';
import { areas } from '../data/photos';
import { SEASONS } from '../data/moments';

export function About() {
  return (
    <section className="band about" id="about" aria-labelledby="abh" hidden>
      <div className="wrap about-in">
        {/* To add a portrait: save it as public/me.jpg and put <img className="about-photo" src="me.jpg" alt="Lim Kar Hong"> here. */}
        {' '}
        <div>
          <h2 id="abh">I’m Kar Hong.</h2>
          {' '}
          <p>
            I photograph Japan through its seasons, from the first sakura to the deepest snow, mostly on a Fujifilm X-T5.
          </p>
          {' '}
          <p>New photos go up on Instagram first.</p>
          {' '}
          <a className="ffollow" data-where="about" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
        </div>
      </div>
      <div className="wrap">
        <Instagram />
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="band">
      <div className="wrap">
        {/* where to go next: the place and season pages, the planner and Instagram */}
        <div className="endnav">
          <div>
            <h3>Places</h3>
            <nav aria-label="Places">{areas().map(a => <a key={a.slug} href={`places/${a.slug}/`}>{a.name}</a>)}</nav>
          </div>
          <div>
            <h3>Seasons</h3>
            <nav aria-label="Seasons">{SEASONS.map(s => <a key={s.key} href={`seasons/${s.key}/`}>{s.name} in Japan</a>)}</nav>
          </div>
          <div>
            <h3>More</h3>
            <nav aria-label="More">
              <a href="plan/">Plan a trip by date</a>
              <a href="#wallpapers">Phone wallpapers</a>
              <a data-where="footer" href="https://www.instagram.com/lim.karhong/">@lim.karhong on Instagram</a>
            </nav>
          </div>
        </div>
        <p id="foot">
          Photos are read in your browser and never uploaded. They're kept on this device only, resized to 1600 px, so they're still here next time you open the page. Repeat copies are skipped when you add them, and lookalikes can be reviewed under Duplicates. The location, date and camera details come from each photo's own data; a photo without GPS can be placed by typing the place name, pasting coordinates or clicking the map. Base map: Natural Earth.
        </p>
      </div>
    </footer>
  );
}
