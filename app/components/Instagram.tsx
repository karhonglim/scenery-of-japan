// "Latest on Instagram": the newest posts, at the bottom of the home page. Built from public/ig/latest.json, which
// tools/instagram.py writes during the GitHub Actions build (it needs the IG_TOKEN secret).
// Without that file the strip is left out and the page looks as before.
import fs from 'node:fs';
import path from 'node:path';

type Post = { id: string; url: string; img: string; avif?: string; alt: string; time: string; video?: boolean };

function latest(): Post[] {
  try {
    const f = path.join(process.cwd(), 'public', 'ig', 'latest.json');
    const posts = JSON.parse(fs.readFileSync(f, 'utf8')).posts as Post[];
    return Array.isArray(posts) ? posts.filter(p => p.img && p.url?.startsWith('https://www.instagram.com/')) : [];
  } catch {
    return [];
  }
}

const day = (t: string) => {
  const d = new Date(t);
  return isNaN(+d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Tokyo' });
};

export function Instagram() {
  const posts = latest();
  if (!posts.length) return null;
  return (
    <section className="ig" id="instagram" aria-labelledby="igh">
      <div className="ig-head">
        <h2 id="igh">Latest on Instagram</h2>
        <a className="ig-all" data-where="ig-strip" href="https://www.instagram.com/lim.karhong/">See all</a>
      </div>
      <ul className="ig-rail">
        {posts.map(p => (
          <li key={p.id}>
            <a href={p.url} data-ig={p.id} target="_blank" rel="noopener">
              {/* data-src: they wait for the cover's photos (app/behaviour/explore.js), or slow phones would load both at once */}
              <picture>
                {p.avif && <source type="image/avif" data-srcset={p.avif} />}
                <img data-src={p.img} alt={p.alt || 'Instagram post'} width={480} height={600} loading="lazy" decoding="async" />
              </picture>
              <time dateTime={p.time}>{day(p.time)}{p.video ? ', reel' : ''}</time>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
