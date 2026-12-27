import type { Metadata } from 'next';
import { SITE } from './components/sub/meta';
import { SiteBar, SiteMenu } from './components/Nav';
import { AtlasCover, Publish, Drop, Viewer, Toast } from './components/Atlas';
import { PhotoMap } from './components/PhotoMap';
import { HEAD, SmallSeasons } from './components/SmallSeasons';
import { Yours } from './components/Yours';
import { Instagram } from './components/Instagram';
import { Footer } from './components/About';
import { TripPill, TripList } from './components/Trip';
import { Behaviour } from './components/Behaviour';
import { Explore, Months } from './components/Explore';
import './cover.css';   // the cover and what is under it, only on this page

// Sections that used to be on this page: links to them, from before 23 December 2026, go where they live now.
const MOVED = `(()=>{const h=location.hash.slice(1);if(h==='months')location.replace('where/');else if(/^(collage|chapters|mood|wallpapers|edits|about)$/.test(h))location.replace('album/'+location.search+(h==='collage'?'':'#'+h));else if(h==='go')location.replace('#where')})()`;

// Closing a season's book: the cover swings shut over it (pages.css). Only when the cover is what the visitor comes back to.
const SHUT = `addEventListener('pagereveal',e=>{if(e.viewTransition&&/\\/book\\//.test(window.navigation?.activation?.from?.url||'')&&!/^#(photo|place)-/.test(location.hash))e.viewTransition.types?.add('shut')})`;

// The canonical address: links from Instagram arrive with ?fbclid=... and the like, and search engines should count them as this page
export const metadata: Metadata = {
  title: 'Scenery of Japan, season by season · Photos by Lim Kar Hong',
  description: 'Photos of Japan by Lim Kar Hong (@lim.karhong): sakura, summer hydrangeas, autumn leaves and winter snow, with when to go and how to get there.',
  alternates: { canonical: SITE },
};

// The home page: the cover with the visitor's own small season under it, Japan place by place, the map and Japan season by season, then the latest Instagram posts and the foot. Everything else is on
// /album/ (app/album/page.tsx) and the other pages, one tap away in the menu. The scripts that bring each part to
// life are loaded after it.
export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: [MOVED, SHUT, HEAD].join(';') }} />
      <div id="site" style={{ display: 'contents' }}>
        <SiteBar home />
        <AtlasCover />
        <main>
          <SmallSeasons />
          <Yours />
          <Explore />
          <PhotoMap />
          <Months />
          <Instagram />
        </main>
        <Publish />
        <Footer />
        <Drop />
        <Viewer />
        <Toast />
        <SiteMenu home />
        <TripPill />
        <TripList />
      </div>
      <Behaviour page="home" />
    </>
  );
}
