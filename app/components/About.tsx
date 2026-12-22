// About Kar Hong (on /album/), and the foot of the home page.
import { Instagram } from './Instagram';
import { photos } from '../data/photos';
import { MORE } from '../data/site';

export function About() {
  // worked out from the photos at build time, so it stays right as photos are added
  const all = photos();
  const places = new Set(all.filter(p => p.placed).map(p => p.label)).size;
  const years = all.map(p => p.year).filter(Boolean), y0 = Math.min(...years), y1 = Math.max(...years);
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
          <p className="ab-stats">{all.length} photos · {places} places · {y0 === y1 ? y0 : `${y0}–${y1}`}</p>
          {' '}
          <p>New photos go up on Instagram first. Join 4,700+ people following.</p>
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

// The last page of the home page: who took the photos, Follow, and the way to everything the home page leaves out.
export function Footer() {
  return (
    <footer className="band endfoot" id="end">
      <div className="end-page">
        <div>
          <h2>I’m Kar Hong.</h2>
          <p>I photograph Japan through its seasons, from the first sakura to the deepest snow.</p>
          <a className="ffollow" data-where="footer" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
        </div>
        <nav aria-label="More">{MORE.map(([name, href]) => <a key={href} href={href}>{name}</a>)}</nav>
        <small>© {new Date().getFullYear()} Lim Kar Hong. Map: Natural Earth and Geospatial Information Authority of Japan.</small>
      </div>
    </footer>
  );
}
