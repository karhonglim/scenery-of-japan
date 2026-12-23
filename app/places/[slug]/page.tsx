// One page per place (/places/tokyo/ ...), made at build time from the atlas photos: the cover, when the
// photos were taken, a small map, the places within it, the photos by season, spot tips and the places nearby.
import { Hero } from '../../components/sub/Hero';
import type { Metadata } from 'next';
import { altOf, areas, MOMENTS, MONTHS, MONTHS_LONG, SEASONS, spots, tips, type Photo } from '../../data/photos';
import { Page, B } from '../../components/sub/Shell';
import { Tiles, Pic, when, tileData } from '../../components/sub/Tiles';
import { MonthLetters, Year } from '../../components/sub/Year';
import { MiniMap } from '../../components/sub/MiniMap';
import { PlaceCard, placeHero, placeVt } from '../../components/sub/Cards';
import { answerFor } from '../../data/visit';
import { ogImage, SITE } from '../../components/sub/meta';
import { placeLd } from '../../components/sub/ld';

export const dynamicParams = false;
export const generateStaticParams = () => areas().map(a => ({ slug: a.slug }));
const find = (slug: string) => areas().find(a => a.slug === slug)!;

// "March, May and December" from the months a list of photos was taken in
function monthList(list: Photo[]) {
  const ms = [...new Set(list.map(p => p.month).filter(Boolean))].sort((a, b) => a - b).map(m => MONTHS_LONG[m - 1]);
  return ms.length > 1 ? ms.slice(0, -1).join(', ') + ' and ' + ms.at(-1) : ms[0] || '';
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = find((await params).slug);
  const title = `${a.title || a.name}: photos and when to go · Lim Kar Hong`;
  const description = `${a.photos.length} photos of ${a.title || a.name}: ${a.lead} When to go and what each season looks like.`;
  const url = `${SITE}places/${a.slug}/`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'article', url, title: `${a.name}, season by season`, description: a.lead, images: [ogImage(`places-${a.slug}`)] },
    twitter: { card: 'summary_large_image' },
  };
}

// "Getting there": the places here that have an answer (app/data/visit.json), the most photographed first
function guide(list: Photo[]) {
  const by = new Map<string, Photo[]>();
  for (const p of list) if (p.placed && answerFor(p.label)) by.set(p.label, [...(by.get(p.label) || []), p]);
  return [...by].map(([label, ps]) => ({ name: label.split(',')[0], p: ps.find(p => p.ar < 1) || ps[0], n: ps.length, a: answerFor(label)! })).sort((x, y) => y.n - x.n);
}

function Guide({ items }: { items: ReturnType<typeof guide> }) {
  return (
    <ul className="pg-guide">
      {items.map(({ name, p, a }) => (
        <li key={p.id}>
          <button type="button" {...tileData(p)} aria-label={`Open ${name}`} style={{ '--c': p.sw } as React.CSSProperties}>
            <img src={`${B}/${p.thumb}`} alt="" loading="lazy" decoding="async" />
          </button>
          <div>
            <h3>{name}</h3>
            <p>{a.when}</p>
            <details><summary>How to get there</summary><p>{a.how}</p>{a.know && <p>{a.know}</p>}</details>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = find((await params).slug);
  const list = a.photos, hero = placeHero(a);
  const per = MONTHS.map((_, m) => list.filter(p => p.month === m + 1).length), top = Math.max(...per);
  const moments = MOMENTS.filter(m => m.ids.some(id => list.some(p => p.id === id)));
  const tipList = tips().filter(t => list.some(p => p.id === t.id));
  // seasons of photos whose date isn't known, unless a dated photo already covers that season
  const undated = SEASONS.filter(s => list.some(p => !p.month && p.season === s.key) && !list.some(p => p.month && p.season === s.key)).map(s => s.name.toLowerCase());
  // the five places nearest to this one: the middle of the photos taken there
  const mid = (l: Photo[]) => { const c = l.filter(p => p.lat != null), n = c.length || 1; return [c.reduce((s, p) => s + p.lat!, 0) / n, c.reduce((s, p) => s + p.lon!, 0) / n]; };
  const here = mid(list), far = (x: { photos: Photo[] }) => { const m = mid(x.photos); return Math.hypot(m[0] - here[0], (m[1] - here[1]) * .81); };
  const others = areas().filter(x => x.slug !== a.slug).sort((x, y) => far(x) - far(y)).slice(0, 5);
  const go = guide(list), SHOW = 4, checked = go.map(g => g.a.checked).sort()[0];
  const rest = spots(list).map(([n]) => n).filter(n => n !== a.name && !go.some(g => g.name === n));
  const bySeason = (k: string) => list.filter(p => p.season === k);
  const few = list.filter(p => bySeason(p.season).length < 3);
  return (
    <Page here="places" end={{ title: `See ${a.name} each season as it arrives`, line: 'I post Japan as the seasons change: sakura, summer fireworks, autumn leaves and snow.', where: `place-${a.slug}` }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeLd(a, hero)) }} />
      <Hero first={`gallery/first/${hero.id}.avif`} color={hero.sw} pos={a.heroPos}>
        <Pic p={hero} size="hero" eager alt={`${altOf(hero)}, ${when(hero)}`} vt={placeVt(a.slug)} pos={a.heroPos} />
        <div className="pg-in">
          <h1>{a.name}</h1>
          <p>{a.lead}</p>
        </div>
        <span className="pg-char" lang="ja" aria-hidden="true">{a.kanji}</span>
      </Hero>

      <div className="pg-in" data-group="place">
        <div className="pg-facts">
          <div>
            <h2 className="pg-h2">When to go</h2>
            <p className="pg-sub">The months I photographed {a.name}{moments.length > 0 && ', and what is in season when'}.</p>
            <div className="pg-months" aria-hidden="true">
              {per.map((n, m) => <i key={m} className={n ? 'on' : ''} style={{ height: `${n ? 18 + 82 * n / top : 4}%` }} />)}
            </div>
            <MonthLetters on={per.map(Boolean)} />
            <p className="pg-say">Photographed in <b>{monthList(list)}</b>{undated.length > 0 && <>, and in <b>{undated.join(' and ')}</b></>}.</p>
            {moments.length > 0 && <Year moments={moments} href={m => `${B}/seasons/${m.season}/#${m.key}`} />}
          </div>
          <MiniMap list={list} label={`Map of the places photographed around ${a.name}`} link={{ href: `#place-${a.q[0]}`, text: 'Open on the big map' }} />
        </div>

        {go.length > 0 && <section className="pg-sec" id="go">
          <div className="pg-sechead"><h2 className="pg-h2">Places in {a.name}</h2><p>When to go, and how to get there.</p></div>
          <Guide items={go.slice(0, SHOW)} />
          {go.length > SHOW && <details className="pg-rest"><summary>Show {go.length - SHOW} more</summary><Guide items={go.slice(SHOW)} /></details>}
          <p className="pg-small">{rest.length > 0 && <>Also photographed: {rest.join(', ')}. </>}Checked in {MONTHS_LONG[+checked.slice(5) - 1]} {checked.slice(0, 4)}. Times and dates can change.</p>
        </section>}

        {SEASONS.filter(s => bySeason(s.key).length >= 3).map(s => {
          const l = bySeason(s.key);
          return (
            <section className="pg-sec" key={s.key} id={s.key}>
              <div className="pg-sechead">
                <h2 className="pg-h2">{s.name} in {a.name}</h2><span>{l.length} photos</span>
                <p>{l.every(p => p.month) && <>Taken in {monthList(l)}. </>}<a href={`${B}/seasons/${s.key}/`}>All of {s.name.toLowerCase()} in Japan</a></p>
              </div>
              <Tiles list={l} />
            </section>
          );
        })}
        {/* seasons with only one or two photos here share one section */}
        {few.length > 0 && <section className="pg-sec">
          {/* links to a season of this place land here (the season books have some) */}
          {SEASONS.filter(s => few.some(p => p.season === s.key)).map(s => <span key={s.key} id={s.key} />)}
          <div className="pg-sechead">
            <h2 className="pg-h2">{few.length === list.length ? `Photos of ${a.name}` : `More of ${a.name}`}</h2><span>{few.length} photo{few.length === 1 ? '' : 's'}</span>
            {few.every(p => p.month) && <p>Taken in {monthList(few)}.</p>}
          </div>
          <Tiles list={few} />
        </section>}

        {tipList.length > 0 && <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Where I stood</h2><p>Tips for taking the same shot.</p></div>
          <div className="pg-tips">
            {tipList.map(t => {
              const p = list.find(x => x.id === t.id)!;
              return (
                <div className="pg-tip" key={t.id}>
                  <button type="button" className="pg-tile" {...tileData(p)} aria-label={`Open ${t.name}`} style={{ '--c': p.sw } as React.CSSProperties}>
                    <Pic p={p} />
                  </button>
                  <div><h3>{t.name}</h3><p>{t.tip}</p></div>
                </div>
              );
            })}
          </div>
        </section>}

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Places nearby</h2><p><a href={`${B}/places/`}>All {areas().length} places</a></p></div>
          <div className="pg-cards pg-five">{others.map(x => <PlaceCard key={x.slug} a={x} />)}</div>
        </section>
      </div>
    </Page>
  );
}
