// One page per place (/places/tokyo/ ...), made at build time from the atlas photos: the top photo with a line of contents, the
// other photos by season, then when to go with a small map, the places within it and how to get there, and the places nearby.
import { Hero } from '../../components/sub/Hero';
import type { Metadata } from 'next';
import { altOf, areas, MOMENTS, MONTHS, MONTHS_LONG, openerOf, SEASONS, spots, type Photo } from '../../data/photos';
import { STRONG } from '../../data/season-pages';
import { Page, B } from '../../components/sub/Shell';
import { Chapter, phoneRows, Pic, when, tileData } from '../../components/sub/Tiles';
import { MonthLetters, Year } from '../../components/sub/Year';
import { MiniMap } from '../../components/sub/MiniMap';
import { PlaceCard, placeHero, placeVt } from '../../components/sub/Cards';
import { FujiBand } from '../../components/Prints';
import { CURRENT, linesFor, YEAR } from '../../data/forecast';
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

// A part of the page: its opening photo, then the others. A long one shows eight more, the strongest, and keeps the rest behind a button.
function parts(list: Photo[]) {
  const first = openerOf(list), rest = list.filter(p => p !== first);
  const best = rest.length > 10 ? [...rest.filter(p => STRONG.has(p.id)), ...rest.filter(p => !STRONG.has(p.id))].slice(0, 8) : rest;
  return { rows: [[first], ...phoneRows(rest.filter(p => best.includes(p)))], more: phoneRows(rest.filter(p => !best.includes(p))) };
}

// "Getting there": the places here that have an answer (app/data/visit.json), the most photographed first
function guide(list: Photo[]) {
  const by = new Map<string, Photo[]>();
  for (const p of list) if (p.placed && answerFor(p.label)) by.set(p.label, [...(by.get(p.label) || []), p]);
  return [...by].map(([label, ps]) => ({ name: label.split(',')[0], ahead: linesFor(label), p: ps.find(p => p.ar < 1) || ps[0], n: ps.length, a: answerFor(label)! })).sort((x, y) => y.n - x.n);
}

function Guide({ items }: { items: ReturnType<typeof guide> }) {
  return (
    <ul className="pg-guide">
      {items.map(({ name, p, a, ahead }) => (
        <li key={p.id}>
          <button type="button" {...tileData(p)} aria-label={`Open ${name}`} style={{ '--c': p.sw } as React.CSSProperties}>
            <picture>{p.avif && <source type="image/avif" srcSet={`${B}/${p.thumb}.avif`} />}<img src={`${B}/${p.thumb}.jpg`} alt="" loading="lazy" decoding="async" /></picture>
          </button>
          <div>
            <h3>{name}</h3>
            <p>{a.when}</p>
            {ahead.length > 0 && <p className="pg-ahead">{ahead.map((l, i) => <span key={l}>{i === 0 && <b>{YEAR}</b>} {l}</span>)}</p>}
            <details><summary>How to get there</summary><p>{a.how}</p>{a.know && <p>{a.know}</p>}</details>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = find((await params).slug);
  const list = a.photos, hero = placeHero(a), below = list.filter(p => p !== hero);   // the top photo is not shown again
  const on = MONTHS.map((_, m) => list.some(p => p.month === m + 1));
  const moments = MOMENTS.filter(m => m.ids.some(id => list.some(p => p.id === id)));
  // seasons of photos whose date isn't known, unless a dated photo already covers that season
  const undated = SEASONS.filter(s => list.some(p => !p.month && p.season === s.key) && !list.some(p => p.month && p.season === s.key)).map(s => s.name.toLowerCase());
  // the five places nearest to this one: the middle of the photos taken there
  const mid = (l: Photo[]) => { const c = l.filter(p => p.lat != null), n = c.length || 1; return [c.reduce((s, p) => s + p.lat!, 0) / n, c.reduce((s, p) => s + p.lon!, 0) / n]; };
  const here = mid(list), far = (x: { photos: Photo[] }) => { const m = mid(x.photos); return Math.hypot(m[0] - here[0], (m[1] - here[1]) * .81); };
  const others = areas().filter(x => x.slug !== a.slug).sort((x, y) => far(x) - far(y)).slice(0, 5);
  const go = guide(list), SHOW = 4, checked = go.map(g => g.a.checked).sort()[0];
  const also = spots(list).map(([n]) => n).filter(n => n !== a.name && !go.some(g => g.name === n));
  const bySeason = (k: string) => below.filter(p => p.season === k);
  const few = below.filter(p => bySeason(p.season).length < 3);
  // with all the photos in one part there is nothing to choose between
  const seasons = few.length === below.length ? [] : SEASONS.filter(s => bySeason(s.key).length);
  return (
    <Page here="places" end={{ title: `See ${a.name} each season as it arrives`, line: 'New photos go up on Instagram first: sakura, fireworks, autumn leaves and snow.', where: `place-${a.slug}` }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeLd(a, hero)) }} />
      <div data-group="place">
      {/* links to a season whose only photo here is the top one */}
      {SEASONS.filter(s => hero.season === s.key && !bySeason(s.key).length).map(s => <span key={s.key} id={s.key} />)}
      <Hero photo={<Pic p={hero} size="hero" sizes="(max-width: 640px) 100vw, 50vw" eager alt={`${altOf(hero)}, ${when(hero)}`} />} ar={hero.ar} first={`gallery/first/${hero.id}.avif`} color={hero.sw}
        open={{ ...tileData(hero), 'aria-label': `Open ${hero.label}, ${when(hero)}` }} vt={placeVt(a.slug)} title={<h1>{a.name}</h1>} char={a.kanji} left={a.charLeft}>
        <p>{a.lead}</p>
        <nav className="pg-toc" aria-label="On this page">
          {seasons.length > 0 && <div>{seasons.map(s => <a key={s.key} href={`#${s.key}`}>{s.name}</a>)}</div>}
          <div><a href="#when">When to go</a>{go.length > 0 && <a href="#go">How to get there</a>}</div>
        </nav>
      </Hero>

      <div className="pg-in">
        {SEASONS.filter(s => bySeason(s.key).length >= 3).map(s => {
          const l = bySeason(s.key);
          return (
            <Chapter key={s.key} id={s.key} title={`${s.name} in ${a.name}`} {...parts(l)} local>
              <p>{l.every(p => p.month) && <>Taken in {monthList(l)}. </>}<a href={`${B}/seasons/${s.key}/`}>{s.name} in Japan</a></p>
            </Chapter>
          );
        })}
        {/* links to one of the seasons with only one or two photos here land on the part they share (the season books have some) */}
        {SEASONS.filter(s => few.some(p => p.season === s.key)).map(s => <span key={s.key} id={s.key} />)}
        {few.length > 0 && <Chapter title={few.length === below.length ? `Photos of ${a.name}` : `More of ${a.name}`} {...parts(few)} local>
          {few.every(p => p.month) && <p>Taken in {monthList(few)}.</p>}
        </Chapter>}

        {a.slug === 'fuji' && <FujiBand lazy />}

        <div className="pg-facts" id="when">
          <div>
            <h2 className="pg-h2">When to go</h2>
            <p className="pg-sub">I photographed {a.name} {on.every(Boolean) ? 'all year round' : `in ${monthList(list)}`}{undated.length > 0 && `, and in ${undated.join(' and ')}`}.{moments.length > 0 && ' The lines show what is usually in season.'}</p>
            {moments.length > 0 && <><MonthLetters on={on} /><Year moments={moments} href={m => `${B}/seasons/${m.season}/#${m.key}`} />
              {CURRENT && <a className="pg-plan" href={`${B}/forecast/`}>Dates for {YEAR}</a>}</>}
          </div>
          <MiniMap list={list} label={`Map of the places photographed around ${a.name}`} link={{ href: `#place-${a.q[0]}`, text: 'Open on the big map' }} />
        </div>

        {go.length > 0 && <section className="pg-sec" id="go">
          <div className="pg-sechead"><h2 className="pg-h2">Places in {a.name}</h2><p>When to go, and how to get there.</p></div>
          <Guide items={go.slice(0, SHOW)} />
          {go.length > SHOW && <details className="pg-rest"><summary>Show {go.length - SHOW} more</summary><Guide items={go.slice(SHOW)} /></details>}
          <p className="pg-small">{also.length > 0 && <>Also photographed: {also.join(', ')}. </>}Checked in {MONTHS_LONG[+checked.slice(5) - 1]} {checked.slice(0, 4)}. Times and dates can change.</p>
        </section>}

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Places nearby</h2><p><a href={`${B}/places/`}>All {areas().length} places</a></p></div>
          <div className="pg-cards pg-five">{others.map(x => <PlaceCard key={x.slug} a={x} />)}</div>
        </section>
      </div>
      </div>
    </Page>
  );
}
