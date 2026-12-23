// /album/: what the home page used to hold below the map. The four seasons in one line, the trip in chapters, Japan by
// month, colour and mood, and about. The home page's menu and foot lead to each part (MORE in app/data/site.ts).
// It runs the home page's own scripts (Behaviour, page="album"): the same photos, full-screen view and trip list.
import type { Metadata } from 'next';
import { Chapters, Mood, Toast, Viewer } from '../components/Atlas';
import { About, Footer } from '../components/About';
import { Behaviour } from '../components/Behaviour';
import { Edits, Months } from '../components/Extras';
import { Collage } from '../components/Seasons';
import { TripList, TripPill } from '../components/Trip';
import { Wallpapers } from '../components/Wallpapers';
import { SiteBar, SiteMenu } from '../components/Nav';
import { B } from '../components/sub/Shell';
import { ogImage, SITE } from '../components/sub/meta';
import { WALLPAPERS } from '../data/site';

const title = 'More photos of Japan: the trip, month by month and by colour · Lim Kar Hong';
const description = 'Photos of Japan in the order I travelled, month by month, and by colour and mood, from sakura pink to blue hour.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}album/` },
  openGraph: { type: 'website', url: `${SITE}album/`, title: 'More photos of Japan', description, images: [ogImage('album')] },
  twitter: { card: 'summary_large_image' },
};

export default function Album() {
  return (
    <div className="pg">
      <SiteBar />
      <main id="site">
        <Collage />
        <Chapters />
        <Months />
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
