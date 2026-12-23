// The site's navigation, the same on every page: Places, Map, Seasons and Menu, with Follow beside them. On phones it is a
// bar at the foot of the screen, on wider screens a slim bar at the top. The season books are the only pages without it.
// On the home page the first three go to their part of the page; elsewhere they open it (Places has a page of its own).
// Styles: "the site's bar" in app/site.css. Behaviour: app/behaviour/menu.js, and year.js marks the part being read.
import { MENU } from '../data/site';

const B = '/scenery-of-japan';
const IG = 'https://www.instagram.com/lim.karhong/';
export type Here = 'places' | 'seasons';

export function SiteBar({ home, here }: { home?: boolean; here?: Here }) {
  const tabs: [string, string, React.ReactNode, Here?][] = [
    ['Places', home ? '#explore' : `${B}/places/`, <path d="M3.5 5.5q8.5 1.6 17 0M5.5 10.5h13M8 6.4V20M16 6.4V20" />, 'places'],
    ['Map', home ? '#atlas' : `${B}/#atlas`, <><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>],
    ['Seasons', home ? '#where' : `${B}/#where`, <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>, 'seasons'],
  ];
  return (
    <>
      {/* phones: the name at the top of the page, as the bar is at the foot of the screen */}
      {!home && <header className="pg-top"><a className="bar-name" href={`${B}/`}>Lim Kar Hong</a></header>}
      <nav className="bar" id="bar" aria-label="Site">
        <a className="bar-name" href={home ? '#hero' : `${B}/`}>Lim Kar Hong</a>
        {' '}
        <div className="bar-links">
          {tabs.map(([name, href, icon, key]) => (
            <a key={name} href={href} aria-current={key && key === here ? 'true' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
              <span>{name}</span>
            </a>
          ))}
          {/* the rest of the site, on a sheet: SiteMenu, app/behaviour/menu.js */}
          <button id="menuopen" type="button" aria-haspopup="dialog" aria-controls="menu">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8h16M4 16h16" />
            </svg>
            <span>Menu</span>
          </button>
        </div>
        {' '}
        <a className="bar-follow" data-where="bar" href={IG}>Follow</a>
      </nav>
    </>
  );
}

export function SiteMenu({ home }: { home?: boolean }) {
  return (
    <dialog className="ask menu" id="menu" aria-labelledby="menuh">
      <button className="ask-x" type="button" aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
      </button>
      <div tabIndex={-1}>
        <h2 id="menuh">Menu</h2>
        {MENU.map(([group, links]) => (
          <nav key={group} aria-label={group}>
            <h3>{group}</h3>
            {links.map(([name, href]) => <a key={name} href={home && !href ? '#hero' : `${B}/${href}`}>{name}</a>)}
          </nav>
        ))}
      </div>
    </dialog>
  );
}
