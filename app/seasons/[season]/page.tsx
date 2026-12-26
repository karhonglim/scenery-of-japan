// One page per season (/seasons/spring/ ...): what's in season and when, where to go, and the photos by month.
import { Hero } from '../../components/sub/Hero';
import { FIRST } from '../../cover-media';
import type { Metadata } from 'next';
import { areas, byId, inArea, MONTHS_LONG, momentsOf, seasonPhotos, SEASONS, type Photo } from '../../data/photos';
import type { Season } from '../../data/moments';
import { Page, B } from '../../components/sub/Shell';
import { Chapter, Tiles, Pic, tileData } from '../../components/sub/Tiles';
import { KANJI, SeasonCard, SlidePic, seasonSlide, seasonVt } from '../../components/sub/Cards';
import { ogImage, SITE } from '../../components/sub/meta';

export const dynamicParams = false;
export const generateStaticParams = () => SEASONS.map(s => ({ season: s.key }));
// a moment's name inside a sentence; Fuji and Tokyo keep their capitals
const inText = (n: string) => n[0].toLowerCase() + n.slice(1);
const find = (k: string) => SEASONS.find(s => s.key === k)!;

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const s = find((await params).season);
  const title = `${s.name} in Japan: when and where to go · Photos by Lim Kar Hong`;
  const url = `${SITE}seasons/${s.key}/`;
  const what = momentsOf(s.key).map(m => inText(m.name)).join(', ');
  return {
    title, description: `${s.line} When to go for ${what}.`, alternates: { canonical: url },
    openGraph: { type: 'article', url, title: `${s.name} in Japan`, description: s.line, images: [ogImage(`seasons-${s.key}`)] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function SeasonPage({ params }: { params: Promise<{ season: string }> }) {
  const s = find((await params).season), key = s.key as Season;
  const list = seasonPhotos(key), sl = seasonSlide(key);
  const undated = list.filter(p => !p.month);   // cover photos whose date isn't known
  const moments = momentsOf(key);
  const where = areas().map(a => ({ a, n: list.filter(p => inArea(p, a)).length })).filter(x => x.n).sort((x, y) => y.n - x.n);
  const shown = moments.flatMap(m => m.ids.slice(0, 3));
  const others = SEASONS.filter(x => x.key !== key);
  return (
    <Page here="seasons" season={s.key} end={{ title: `See ${s.name.toLowerCase()} in Japan as it arrives`, line: 'New photos go up on Instagram first: sakura, fireworks, autumn leaves and snow.', where: `season-${key}` }}>
      <Hero first={`photos/${key}/${sl.file}${FIRST}`} color={sl.color}>
        <SlidePic s={key} file={sl.file} eager vt={seasonVt(key)} sizes="100vw" alt={sl.alt} />
        <div className="pg-in">
          <h1 className={key === 'summer' || key === 'autumn' ? 'two' : undefined}>{s.name} <span>in Japan</span></h1>
          <p>{s.line}</p>
        </div>
        <span className="pg-char pg-one" lang="ja" aria-hidden="true">{KANJI[key]}</span>
      </Hero>

      <div className="pg-in" data-group="season">
        <section className="pg-sec" style={{ borderTop: 0 }}>
          <div className="pg-sechead"><h2 className="pg-h2">What’s in season</h2>
            <p>Typical dates: they move a week or two from year to year, and come later further north and higher up.</p></div>
          <div className="pg-moments">
            {moments.map(m => {
              const ph = m.ids.map(byId).filter((p): p is Photo => !!p).slice(0, 3);
              return (
                <article className="pg-moment" key={m.key} id={m.key}>
                  <div className="pg-mph">
                    {ph.length ? ph.map(p => (
                      <button type="button" key={p.id} {...tileData(p)} aria-label={`Open ${p.label}`} style={{ '--c': p.sw } as React.CSSProperties}><Pic p={p} /></button>
                    )) : (m.slides || []).slice(0, 1).map(f => (
                      <div key={f}><SlidePic s={f.split('/')[0]} file={f.split('/')[1]} sizes="(max-width: 640px) 100vw, 400px" /></div>
                    ))}
                  </div>
                  <div>
                    <h3>{m.name}</h3>
                    <p className="pg-when">{m.when[0].toUpperCase() + m.when.slice(1)}</p>
                    <p>{m.line}</p>
                    <a href={`${B}/plan/?m=${m.key}`}>Plan a trip for {inText(m.name)}</a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {where.length > 0 && <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Where I went in {s.name.toLowerCase()}</h2></div>
          <ul className="pg-chips">{where.map(({ a, n }) => <li key={a.slug}><a href={`${B}/places/${a.slug}/`}><span>{a.name}</span> <small>{n}</small></a></li>)}</ul>
        </section>}

        {s.months.map(m => {
          const l = list.filter(p => p.month === m);
          if (!l.length) return null;
          return (
            <Chapter key={m} id={MONTHS_LONG[m - 1].toLowerCase()} title={MONTHS_LONG[m - 1]} count={`${l.length} photo${l.length === 1 ? '' : 's'}`} list={l} skip={shown} />
          );
        })}

        {undated.length > 0 && <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">More of {s.name.toLowerCase()}</h2><span>{undated.length} photo{undated.length === 1 ? '' : 's'}</span></div>
          <Tiles list={undated} />
        </section>}

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">The other seasons</h2></div>
          <div className="pg-cards pg-trio">{others.map(x => <SeasonCard key={x.key} s={x} />)}</div>
        </section>
      </div>
    </Page>
  );
}
