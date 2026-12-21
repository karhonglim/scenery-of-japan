// Explore: the row of place cards moves on by itself, one card every 3 seconds, and starts again
// from Tokyo after the last one. It waits while the row is off screen or the tab is hidden, stops
// while a finger or the mouse is on it (and for 8 seconds after the visitor scrolls it themselves),
// and stays still for visitors who ask for less motion.
let started = false;
export function start() {
  if (started) return; started = true;
  const rail = document.querySelector('#explore .ex-rail');
  if (!rail || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 3000, REST = 8000;
  let onScreen = false, held = false, restUntil = 0, ours = 0;

  const advance = () => {
    if (!onScreen || held || document.hidden || Date.now() < restUntil) return;
    const max = rail.scrollWidth - rail.clientWidth;
    if (max <= 4) return;
    const card = rail.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 0) : rail.clientWidth / 2;
    ours = Date.now();
    rail.scrollTo({ left: rail.scrollLeft >= max - 4 ? 0 : Math.min(max, rail.scrollLeft + step), behavior: 'smooth' });
  };
  setInterval(advance, STEP);

  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }, { threshold: 0.5 }).observe(rail);
  const hold = () => { held = true; };
  const release = () => { held = false; restUntil = Date.now() + REST; };
  rail.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(); });
  rail.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') release(); });
  rail.addEventListener('touchstart', hold, { passive: true });
  rail.addEventListener('touchend', release, { passive: true });
  rail.addEventListener('focusin', hold);
  rail.addEventListener('focusout', release);
  // a scroll that isn't ours (trackpad, keyboard) also gives the visitor time
  rail.addEventListener('scroll', () => { if (Date.now() - ours > 1200) restUntil = Date.now() + REST; }, { passive: true });
}
