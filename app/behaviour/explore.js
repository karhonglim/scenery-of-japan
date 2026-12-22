// Explore on the home page:
// 1. The row of place cards is an ordinary row to swipe: it stops at the first and the last card and never
//    moves by itself (the owner's choice, December 2026). Only its photos wait to load until they are near.
// 2. The season cards move with the page (off for visitors who ask for less motion): as they pass through the
//    screen, scrolling up or down, each photo drifts inside its frame and the cards rise and settle at
//    slightly different speeds.
let started = false;
export function start() {
  if (started) return; started = true;
  if (document.readyState === 'complete') nearLoad(); else addEventListener('load', nearLoad, { once: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  drift();
}

// The place cards' photos (data-src, see Pic in app/components/sub/Tiles.tsx) load all at once,
// so a quick swipe never shows a gap. The row sits right under the cover, so it first lets the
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
