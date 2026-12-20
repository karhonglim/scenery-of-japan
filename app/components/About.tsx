// About Kar Hong, and the footer.
import { Instagram } from './Instagram';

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
        <p id="foot">
          Photos are read in your browser and never uploaded. They're kept on this device only, resized to 1600 px, so they're still here next time you open the page. Repeat copies are skipped when you add them, and lookalikes can be reviewed under Duplicates. The location, date and camera details come from each photo's own data; a photo without GPS can be placed by typing the place name, pasting coordinates or clicking the map. Base map: Natural Earth.
        </p>
      </div>
    </footer>
  );
}
