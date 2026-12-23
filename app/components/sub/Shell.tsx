// The frame of the place, season and planner pages: the bar (Nav.tsx), and the last page.
import { Footer } from '../About';
import { SiteBar, SiteMenu, type Here } from '../Nav';
import { SubBehaviour } from './SubBehaviour';

export const B = '/scenery-of-japan';

/** What the page signs off with, above Follow (Footer in About.tsx). */
export type End = { title: string; line: string; where: string };

export function Page({ here, season, end, children }: { here?: Here; season?: string; end: End; children: React.ReactNode }) {
  return (
    <div className="pg" data-now={season}>
      <SiteBar here={here} />
      <main>{children}</main>
      <Footer {...end} base={`${B}/`} />
      <SiteMenu />
      <SubBehaviour />
    </div>
  );
}
