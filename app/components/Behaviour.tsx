'use client';
import { useEffect } from 'react';

// The scripts of the home page and /album/ (app/behaviour/) start once React has taken over the page (hydration),
// in the order they are listed. Starting earlier would change the page under React and
// make it redraw everything. Each is its own file: all download at once, then start in turn.
const count = () => import('../behaviour/count');    // visit counting and Follow taps (GoatCounter)
const atlas = () => import('../behaviour/atlas');    // the map, place search, colour, chapters, full-screen viewer
const extras = () => import('../behaviour/extras');  // toast, months, wallpapers, edits, press and hold
const trip = () => import('../behaviour/trip');      // the trip list
const PAGES = {
  home: [count, atlas,
    () => import('../behaviour/year'),     // the cover slideshow
    () => import('../behaviour/panels'),   // wide screens: the four season panels on the cover
    extras, trip,
    () => import('../behaviour/explore'),  // the Explore row's photos load when near; it moves with the page
    () => import('../behaviour/menu'),     // the menu sheet
    () => import('../behaviour/motion'),   // snow, petals and leaves over the cover photos
  ],
  album: [count, atlas, extras, trip,
    () => import('../behaviour/chapters'), // phones: the trip's sideways row, its position and first nudge
    () => import('../behaviour/seasons'),  // the collage
    () => import('../behaviour/menu'),
  ],
};
let started = false;

export function Behaviour({ page }: { page: keyof typeof PAGES }) {
  useEffect(() => {
    if (started) return;
    started = true;
    const ready = PAGES[page].map(load => load());
    (async () => {
      for (const step of ready) {
        try {
          (await step).start();
        } catch (e) {
          console.error(e);   // one part failing should not stop the rest
        }
      }
    })();
  }, [page]);
  return null;
}
