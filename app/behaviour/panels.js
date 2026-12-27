// Wide screens: the four seasons side by side on the cover. The layout itself is window.__pnl.L, an
// inline script in app/components/Slideshow.tsx (PANELS) that also runs before the first photo shows.
// This keeps it in step as the slideshow moves on or the window changes size, and makes a tap on
// another season's panel go to that season (the same as its link in the season row).
let started = false;
export function start() {
  if (started) return; started = true;
  const P = window.__pnl, hero = document.getElementById('hero'), year = document.getElementById('year');
  if (!P || !hero || !year) return;
  let raf = 0;
  const lay = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; P.L(); }); };
  year.addEventListener('scroll', lay, { passive: true });
  addEventListener('resize', lay);
  P.mq.addEventListener('change', () => { P.L(); P.load(); });
  P.load();   // in case the first photo had already loaded before the inline script could ask
  P.L();
  hero.querySelector('.panels')?.addEventListener('click', e => {
    const p = e.target.closest('.pn:not(.on)');
    if (!p) return;
    e.stopPropagation();
    hero.querySelector(`.seasons a[data-season="${p.dataset.season}"]`)?.click();
    window.track?.('cover-panel-' + p.dataset.season);
  });
}
