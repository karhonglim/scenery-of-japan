// One page per season (/seasons/spring/ ...): a chapter for each thing that is in season, with when to go and the photos of it,
// chosen by hand in app/data/season-pages.ts.
import { Hero } from '../../components/sub/Hero';
import { FIRST } from '../../cover-media';
import type { Metadata } from 'next';
import { areas, chaptersOf, inArea, seasonPhotos, SEASONS } from '../../data/photos';
import type { Moment, Season } from '../../data/moments';
import { CURRENT, lineOf, YEAR } from '../../data/forecast';
import { Page, B } from '../../components/sub/Shell';
import { Chapter } from '../../components/sub/Tiles';
import { KANJI, PeopleBook, SeasonCard, SlidePic, seasonSlide, seasonVt } from '../../components/sub/Cards';
import { ogImage, SITE } from '../../components/sub/meta';

export const dynamicParams = false;
export const generateStaticParams = () => SEASONS.map(s => ({ season: s.key }));
// a moment's name inside a sentence; Fuji and Tokyo keep their capitals
const inText = (n: string) => n[0].toLowerCase() + n.slice(1);
const find = (k: string) => SEASONS.find(s => s.key === k)!;
// "late December to February" -> "Dec to Feb"
const months = (m: Moment) => m.when.match(/[A-Z]\w+/g)!.map(x => x.slice(0, 3)).join(' to ');

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const s = find((await params).season);
  const title = `${s.name} in Japan: when and where to go · Photos by Lim Kar Hong`;
  const url = `${SITE}seasons/${s.key}/`;
  const what = chaptersOf(s.key).map(c => inText(c.moment.name)).join(', ');
  return {
    title, description: `${s.line} When to go for ${what}.`, alternates: { canonical: url },
    openGraph: { type: 'article', url, title: `${s.name} in Japan`, description: s.line, images: [ogImage(`seasons-${s.key}`)] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function SeasonPage({ params }: { params: Promise<{ season: string }> }) {
  const s = find((await params).season), key = s.key as Season, name = s.name.toLowerCase();
  const sl = seasonSlide(key), chapters = chaptersOf(key), all = seasonPhotos(key);
  // the place pages that have more of this season than is shown here
  const where = areas().map(a => ({ a, n: all.filter(p => inArea(p, a)).length })).filter(x => x.n).sort((x, y) => y.n - x.n);
  const others = SEASONS.filter(x => x.key !== key);
  return (
    <Page here="seasons" season={s.key} end={{ title: `See ${name} in Japan as it arrives`, line: 'New photos go up on Instagram first: sakura, fireworks, autumn leaves and snow.', where: `season-${key}` }}>
      <Hero photo={<SlidePic s={key} file={sl.file} eager sizes="(max-width: 640px) 100vw, 50vw" alt={sl.alt} />} ar={.75} first={`photos/${key}/${sl.file}${FIRST}`} color={sl.color} vt={seasonVt(key)}
        title={<h1>{s.name} <span>in Japan</span></h1>} char={KANJI[key]}>
        <p>{s.line}</p>
        <nav className="pg-list" aria-label="On this page">{chapters.map(({ moment: m }) => <a key={m.key} href={`#${m.key}`}><b>{m.name}</b> <span>{months(m)}</span></a>)}</nav>
      </Hero>

      <div className="pg-in" data-group="season">
        {chapters.map(({ moment: m, rows }) => (
          <Chapter key={m.key} id={m.key} title={m.name} rows={rows}>
            <p className="pg-when">{m.when[0].toUpperCase() + m.when.slice(1)}</p>
            <p>{m.line}{lineOf(m.key) && <> {lineOf(m.key)}</>}</p>
            {CURRENT && <><a className="pg-plan" href={`${B}/forecast/#${m.key}`}>Dates for {YEAR}</a>{' '}</>}
            <a className="pg-plan" href={`${B}/plan/?m=${m.key}`}>Plan a trip for {inText(m.name)}</a>
          </Chapter>
        ))}
        <p className="pg-small">These are typical dates. They move a week or two from year to year, and come later further north and higher up.</p>

        {where.length > 0 && <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">More of {name}, by place</h2></div>
          <ul className="pg-chips">{where.map(({ a, n }) => <li key={a.slug}><a href={`${B}/places/${a.slug}/#${key}`}><span>{a.name}</span> <small>{n}</small></a></li>)}</ul>
        </section>}

        <section className="pg-sec"><PeopleBook /></section>

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">The other seasons</h2></div>
          <div className="pg-cards pg-trio">{others.map(x => <SeasonCard key={x.key} s={x} />)}</div>
        </section>
      </div>
    </Page>
  );
}
