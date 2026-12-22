// Explore on the home page, two motions (both off for visitors who ask for less motion):
// 1. The row of place cards glides along on its own, without stopping, and loops: a hidden copy of
//    the cards follows the real ones, so the end runs straight on into Tokyo again. It waits while
//    the row is off screen or the tab is hidden, stops while a finger or the mouse is on it, and
//    rests for REST ms after the visitor scrolls it themselves. Speed: PX_PER_S.
// 2. The season cards move with the page: as they pass through the screen, scrolling up or down,
//    each photo drifts inside its frame and the cards rise and settle at slightly different speeds.
let started = false;
export function start() {
  if (started) return; started = true;
  if (document.readyState === 'complete') nearLoad(); else addEventListener('load', nearLoad, { once: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  glide();
  drift();
}

// The place cards' photos (data-src, see Pic in app/components/sub/Tiles.tsx) load all at once, copies
// included, so the gliding row never shows a gap. The row sits right under the cover, so it first lets the
// page finish loading: the cover's photo comes first.
function nearLoad() {
  const sec = document.getElementById('explore');
  if (!sec) return;
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    sec.querySelectorAll('img[data-src]').forEach(im => {
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src; im.removeAttribute('data-src');
    });
  }, { rootMargin: '150% 0px' });
  io.observe(sec);
}

function glide() {
  const rail = document.querySelector('#explore .ex-rail');
  if (!rail) return;
  const PX_PER_S = matchMedia('(max-width:820px)').matches ? 42 : 54, REST = 6000;
  const cards = [...rail.children];
  if (cards.length < 3) return;
  // the copy: not read out, not tabbable, and without the morph names (two of a name would stop the morph)
  for (const c of cards) {
    const k = c.cloneNode(true);
    k.setAttribute('aria-hidden', 'true');
    k.dataset.copy = '';
    k.querySelectorAll('a').forEach(a => a.tabIndex = -1);
    k.querySelectorAll('[style]').forEach(e => e.style.viewTransitionName = '');
    rail.appendChild(k);
  }
  rail.classList.add('gliding');
  const loopW = () => rail.children[cards.length].offsetLeft - rail.children[0].offsetLeft;
  let W = loopW(), pos = rail.scrollLeft, last = 0, onScreen = false, held = false, restUntil = 0;
  addEventListener('resize', () => { W = loopW(); });

  const frame = t => {
    const dt = last ? Math.min(t - last, 64) : 0; last = t;
    if (onScreen && !held && !document.hidden && Date.now() > restUntil && W > 0) {
      pos += PX_PER_S * dt / 1000;
      if (pos >= W) pos -= W;
      rail.scrollLeft = pos;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }, { threshold: 0.3 }).observe(rail);
  const hold = () => { held = true; };
  const release = () => { held = false; restUntil = Date.now() + REST; pos = rail.scrollLeft; };
  rail.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(); });
  rail.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') release(); });
  rail.addEventListener('touchstart', hold, { passive: true });
  rail.addEventListener('touchend', release, { passive: true });
  rail.addEventListener('focusin', hold);
  rail.addEventListener('focusout', release);
  rail.addEventListener('scroll', () => {
    if (Math.abs(rail.scrollLeft - pos) < 3) return;   // our own move (the browser rounds to whole pixels)
    // the visitor scrolled it: give them time, and if they went into the copy, carry on from there
    restUntil = Date.now() + REST;
    if (W > 0 && rail.scrollLeft >= W) { rail.scrollLeft -= W; }
    pos = rail.scrollLeft;
  }, { passive: true });
}

function drift() {
  const cards = [...document.querySelectorAll('#go .ex-seasons .pg-card')];
  if (!cards.length) return;
  document.querySelector('#go .ex-seasons').classList.add('drifting');
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // -1 as the card enters at the bottom, 0 mid-screen, 1 as it leaves at the top
      const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
      const lift = (i % 2 ? 26 : 12) * -p;          // neighbours move at different speeds
      const settle = 1 - Math.min(Math.abs(p), 1) * 0.06;
      c.style.transform = `translate3d(0,${lift.toFixed(1)}px,0) scale(${settle.toFixed(3)})`;
      c.style.setProperty('--pan', `${(p * 9).toFixed(2)}%`);
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}
