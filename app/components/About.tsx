// About Kar Hong (on /album/), and the foot of the home page.
import { photos } from '../data/photos';
import { followers } from '../data/instagram';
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
          <p className="ab-stats">{all.length} photos from {places} places, {y0 === y1 ? y0 : `${y0}–${y1}`}</p>
          {' '}
          <p>New photos go up on Instagram first. Join {followers()} people following.</p>
          {' '}
          <a className="ffollow" data-where="about" href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
        </div>
      </div>
    </section>
  );
}

// The last page, the same on every page: a line, Follow, and the way to the rest. The home page signs off with who took the
// photos; the place, season and planner pages say what to follow for. On /album/ About comes right before it, so there it holds only the links.
export function Footer({ title = 'I’m Kar Hong.', line = 'I photograph Japan through its seasons, from the first sakura to the deepest snow.', where = 'footer', base = '', bare }: {
  title?: string; line?: string; where?: string; base?: string; bare?: boolean;
}) {
  return (
    <footer className={bare ? 'band endfoot end-bare' : 'band endfoot'} id="end">
      <div className="end-page">
        {!bare && <div>
          <h2>{title}</h2>
          <p>{line}</p>
          <div className="end-go">
            <a className="ffollow" data-where={where} href="https://www.instagram.com/lim.karhong/">Follow @lim.karhong</a>
            <span>{followers()} followers</span>
          </div>
        </div>}
        <nav aria-label="More">{MORE.map(([name, href]) => <a key={href} href={base + href}>{name}</a>)}</nav>
        <small>© {new Date().getFullYear()} Lim Kar Hong. Map: Natural Earth and Geospatial Information Authority of Japan.</small>
      </div>
    </footer>
  );
}
