// The frame of the place, season and planner pages: the bar (Nav.tsx), the follow band and the footer.
import { areas, SEASONS } from '../../data/photos';
import { SiteBar, SiteMenu, type Here } from '../Nav';
import { SubBehaviour } from './SubBehaviour';

const IG = 'https://www.instagram.com/lim.karhong/';
export const B = '/scenery-of-japan';

export function FollowBand({ title, line, where }: { title: string; line: string; where: string }) {
  return (
    <section className="pg-cta" aria-label="Follow on Instagram">
      <div><h2>{title}</h2><p>{line}</p></div>
      <a className="pg-follow" data-where={where} href={IG}>Follow @lim.karhong</a>
    </section>
  );
}

export function Foot() {
  return (
    <footer className="pg-foot">
      <div className="pg-in">
        <h2>Places</h2>
        <nav aria-label="Places">{areas().map(a => <a key={a.slug} href={`${B}/places/${a.slug}/`}>{a.name}</a>)}</nav>
        <h2>Seasons</h2>
        <nav aria-label="Seasons">
          {SEASONS.map(s => <a key={s.key} href={`${B}/seasons/${s.key}/`}>{s.name} in Japan</a>)}
          <a href={`${B}/where/`}>Where should I go?</a>
          <a href={`${B}/plan/`}>Plan a trip by date</a>
          <a href={`${B}/#atlas`}>The map of every photo</a>
          <a href={`${B}/album/`}>The trip, months and colours</a>
        </nav>
        <p>© {new Date().getFullYear()} Lim Kar Hong. Every photo taken in Japan by me. <a data-where="footer" href={IG}>@lim.karhong on Instagram</a></p>
      </div>
    </footer>
  );
}

export function Page({ here, season, children }: { here?: Here; season?: string; children: React.ReactNode }) {
  return (
    <div className="pg" data-now={season}>
      <SiteBar here={here} />
      <main>{children}</main>
      <Foot />
      <SiteMenu />
      <SubBehaviour />
    </div>
  );
}
