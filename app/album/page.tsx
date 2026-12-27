// /album/: what the home page used to hold below the map. The four seasons in one line, the trip in chapters,
// colour and mood, and about. The home page's menu and foot lead to each part (MORE in app/data/site.ts).
// It runs the home page's own scripts (Behaviour, page="album"): the same photos, full-screen view and trip list.
import type { Metadata } from 'next';
import { Chapters, Mood, Toast, Viewer } from '../components/Atlas';
import { About, Footer } from '../components/About';
import { Behaviour } from '../components/Behaviour';
import { Edits } from '../components/Extras';
import { Collage } from '../components/Seasons';
import { TripList, TripPill } from '../components/Trip';
import { Wallpapers } from '../components/Wallpapers';
import { SiteBar, SiteMenu } from '../components/Nav';
import { B } from '../components/sub/Shell';
import { ogImage, SITE } from '../components/sub/meta';
import { WALLPAPERS } from '../data/site';

const title = 'More photos of Japan: the trip, and photos by colour and mood · Lim Kar Hong';
const description = 'Photos of Japan in the order I travelled, and by colour and mood, from sakura pink to blue hour.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}album/` },
  openGraph: { type: 'website', url: `${SITE}album/`, title: 'More photos of Japan', description, images: [ogImage('album')] },
  twitter: { card: 'summary_large_image' },
};

// Japan by month used to be here. Its months are those of "Where should I go?"
const MOVED = `if(location.hash==='#months')location.replace('${B}/where/')`;

export default function Album() {
  return (
    <div className="pg">
      <script dangerouslySetInnerHTML={{ __html: MOVED }} />
      <SiteBar />
      <main id="site">
        <Collage />
        <Chapters />
        <Mood />
        {WALLPAPERS && <Wallpapers />}
        <Edits />
        <About />
        <Viewer />
        <Toast />
        <TripPill />
        <TripList />
      </main>
      <Footer bare base={`${B}/`} />
      <SiteMenu />
      <Behaviour page="album" />
    </div>
  );
}
