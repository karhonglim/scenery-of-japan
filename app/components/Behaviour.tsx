'use client';
import { useEffect } from 'react';

// The page's scripts start once React has taken over the page (hydration), in the order the
// old page ran them: the atlas, the slideshow, the extras, the trip list, the seasons.
// Starting earlier would change the page under React and make it redraw everything.
const SCRIPTS = ['legacy/atlas.js', 'legacy/year.js', 'legacy/extras.js', 'legacy/trip.js', 'legacy/seasons.js'];
let started = false;

export function Behaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    for (const src of SCRIPTS) {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;   // run in this order
      document.body.appendChild(s);
    }
  }, []);
  return null;
}
