// One page per season (/seasons/spring/ ...): what's in season and when, where to go, and the photos by month.
// Only photos that need the season; the others are on /landmarks/ (app/data/landmarks.ts).
import type { Metadata } from 'next';
import { areas, byId, inArea, MONTHS_LONG, momentsOf, seasonPhotos, SEASONS, type Photo } from '../../data/photos';
import type { Season } from '../../data/moments';
import { Page, FollowBand, B } from '../../components/sub/Shell';
import { Tiles, Pic, tileData } from '../../components/sub/Tiles';
import { LandmarkCard, SeasonCard, SlidePic, seasonSlide, seasonVt } from '../../components/sub/Cards';
import { ogImage, SITE } from '../../components/sub/meta';

export const dynamicParams = false;
export const generateStaticParams = () => SEASONS.map(s => ({ season: s.key }));
const find = (k: string) => SEASONS.find(s => s.key === k)!;

// a moment shows here when one of its photos needs the season (clear views of Fuji are on /landmarks/)
const momentsHere = (k: Season) => momentsOf(k).map(m => ({ ...m, photos: m.ids.map(byId).filter((p): p is Photo => p?.only === k) })).filter(m => m.photos.length);

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const s = find((await params).season);
  const title = `${s.name} in Japan: when and where to go · Photos by Lim Kar Hong`;
  const url = `${SITE}seasons/${s.key}/`;
  const what = momentsHere(s.key).map(m => m.name.includes('Tokyo') ? m.name[0].toLowerCase() + m.name.slice(1) : m.name.toLowerCase()).join(', ');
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
  const moments = momentsHere(key);
  // the season's own months, and the one before or after where a photo of it was taken there
  const months = [-1, 0, 1, 2, 3].map(i => (s.months[0] + i + 11) % 12 + 1);
  const where = areas().map(a => ({ a, n: list.filter(p => inArea(p, a)).length })).filter(x => x.n).sort((x, y) => y.n - x.n);
  // with only a photo or two in some month, one set of photos reads better than a row for each month
  const thin = months.some(m => { const n = list.filter(p => p.month === m).length; return n > 0 && n < 3; });
  const others = SEASONS.filter(x => x.key !== key);
  return (
    <Page here="seasons" season={s.key}>
      <section className="pg-hero" style={{ '--hero-c': sl.color } as React.CSSProperties}>
        <SlidePic s={key} file={sl.file} eager vt={seasonVt(key)} sizes="100vw" alt={sl.alt} />
        <div className="pg-in">
          <div className="pg-kick">Season · {list.length} photos · {moments.length} moments</div>
          <h1>{s.name} in Japan</h1>
          <p>{s.line}</p>
        </div>
        <div className="pg-cred">{sl.caption}</div>
      </section>

      <div className="pg-in" data-group="season">
        <section className="pg-sec" style={{ borderTop: 0 }}>
          <div className="pg-sechead"><h2 className="pg-h2">What’s in season</h2>
            <p>Typical dates: they move a week or two from year to year, and come later further north and higher up.</p></div>
          <div className="pg-moments">
            {moments.map(m => {
              const ph = m.photos.slice(0, 3);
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
                    <div className="pg-kick">{m.when}</div>
                    <h3>{m.name}</h3>
                    <p>{m.line}</p>
                    <p style={{ marginTop: 10 }}><a href={`${B}/plan/?m=${m.key}`}>Plan a trip for {m.name.toLowerCase()} →</a></p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {where.length > 0 && <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Where I went in {s.name.toLowerCase()}</h2></div>
          <ul className="pg-chips">{where.map(({ a, n }) => <li key={a.slug}><a href={`${B}/places/${a.slug}/`}>{a.name} <b>{n}</b></a></li>)}</ul>
        </section>}

        {thin ? <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">Every {s.name.toLowerCase()} photo</h2><span>{list.length} photos</span></div>
          <Tiles list={[...months.flatMap(m => list.filter(p => p.month === m)), ...undated]} />
        </section> : <>
          {months.map(m => {
            const l = list.filter(p => p.month === m);
            if (!l.length) return null;
            return (
              <section className="pg-sec" key={m} id={MONTHS_LONG[m - 1].toLowerCase()}>
                <div className="pg-sechead"><h2 className="pg-h2">{MONTHS_LONG[m - 1]}</h2><span>{l.length} photo{l.length === 1 ? '' : 's'}</span></div>
                <Tiles list={l} />
              </section>
            );
          })}

          {undated.length > 0 && <section className="pg-sec">
            <div className="pg-sechead"><h2 className="pg-h2">More of {s.name.toLowerCase()}</h2><span>{undated.length} photo{undated.length === 1 ? '' : 's'}</span></div>
            <Tiles list={undated} />
          </section>}
        </>}

        <FollowBand title={`See ${s.name.toLowerCase()} in Japan as it arrives`} line="Follow along for sakura, fireworks, autumn leaves and snow as each one arrives." where={`season-${key}`} />

        <section className="pg-sec">
          <div className="pg-sechead"><h2 className="pg-h2">The other seasons, and landmarks</h2></div>
          <div className="pg-cards">{others.map(x => <SeasonCard key={x.key} s={x} />)}<LandmarkCard /></div>
        </section>
      </div>
    </Page>
  );
}
