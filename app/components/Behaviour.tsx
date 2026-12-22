'use client';
import { useEffect } from 'react';

// The page's scripts (app/behaviour/) start once React has taken over the page (hydration),
// in the order the old page ran them. Starting earlier would change the page under React and
// make it redraw everything. Each is its own file: all download at once, then start in turn.
const STEPS = [
  () => import('../behaviour/count'),   // visit counting and Follow taps (GoatCounter)
  () => import('../behaviour/atlas'),   // the map, place search, colour, chapters, full-screen viewer
  () => import('../behaviour/year'),    // the cover slideshow
  () => import('../behaviour/panels'),  // wide screens: the four season panels on the cover
  () => import('../behaviour/extras'),  // toast, months, wallpapers, edits, press and hold
  () => import('../behaviour/trip'),    // the trip list
  () => import('../behaviour/chapters'), // phones: the trip's sideways row, its position and first nudge
  () => import('../behaviour/explore'), // the Explore row's photos load when near; the season cards drift
  () => import('../behaviour/seasons'), // collage, page colour, next-season card (needs the slideshow's countdown)
  () => import('../behaviour/motion'),  // snow, petals and leaves over the cover photos
];
let started = false;

export function Behaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    const ready = STEPS.map(load => load());
    (async () => {
      for (const step of ready) {
        try {
          (await step).start();
        } catch (e) {
          console.error(e);   // one part failing should not stop the rest
        }
      }
    })();
  }, []);
  return null;
}
