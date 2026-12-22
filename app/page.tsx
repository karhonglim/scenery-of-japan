import { SiteBar, AtlasCover, Mood, Chapters, Publish, Drop, Viewer, Toast } from './components/Atlas';
import { PhotoMap } from './components/PhotoMap';
import { Slideshow } from './components/Slideshow';
import { Collage, NextCard } from './components/Seasons';
import { Months, Edits } from './components/Extras';
import { Wallpapers } from './components/Wallpapers';
import { WALLPAPERS } from './data/site';
import { About, Footer } from './components/About';
import { TripPill, TripList } from './components/Trip';
import { Behaviour } from './components/Behaviour';
import { Explore, Go } from './components/Explore';

// The home page, top to bottom. The scripts that bring each part to life are loaded after it.
export default function Home() {
  return (
    <>
      <div id="site" style={{ display: 'contents' }}>
        <SiteBar />
        <Slideshow />
        <AtlasCover />
        <Explore />
        <Collage />
        <PhotoMap />
        <Mood />
        <Chapters />
        <Months />
        <Go />
        {WALLPAPERS && <Wallpapers />}
        <Edits />
        <About />
        <Publish />
        <Footer />
        <Drop />
        <Viewer />
        <Toast />
        <NextCard />
        <TripPill />
        <TripList />
      </div>
      <Behaviour />
    </>
  );
}
