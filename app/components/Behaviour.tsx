'use client';
import { useEffect } from 'react';

// The page's scripts start once React has taken over the page (hydration), in the order the
// old page ran them. Starting earlier would change the page under React and make it redraw
// everything. Each is downloaded as its own file, all at once, then started in turn.
type Step = string | (() => Promise<{ start: () => void }>);
const STEPS: Step[] = [
  'legacy/atlas.js',                    // the map, place search, colour, chapters, full-screen viewer
  () => import('../behaviour/year'),    // the cover slideshow
  'legacy/extras.js',                   // visit counting, toast, months, wallpapers, edits, press and hold
  'legacy/trip.js',                     // the trip list
  'legacy/seasons.js',                  // collage, page colour, next-season card (needs the slideshow's countdown)
];
let started = false;

function script(src: string) {
  return new Promise<void>((ok, fail) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => fail(new Error('could not load ' + src));
    document.body.appendChild(s);
  });
}

export function Behaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    // start every download now...
    const ready = STEPS.map(step => {
      if (typeof step !== 'string') return step();
      const l = document.createElement('link');
      l.rel = 'preload'; l.as = 'script'; l.href = step;
      document.head.appendChild(l);
      return null;
    });
    // ...and run them one after another, in order
    (async () => {
      for (let i = 0; i < STEPS.length; i++) {
        const step = STEPS[i];
        try {
          if (typeof step === 'string') await script(step);
          else (await ready[i]!).start();
        } catch (e) {
          console.error(e);   // one part failing should not stop the rest
        }
      }
    })();
  }, []);
  return null;
}
