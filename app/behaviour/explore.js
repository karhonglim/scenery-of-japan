// Explore on the home page: the row of place cards moves with the page: scrolling down carries it to the right, towards the last card,
//    and scrolling up brings it back (follow, off for visitors who ask for less motion). It never moves by itself
//    or loops, and a swipe by hand always wins: the page then carries on from wherever the visitor left it.
let started = false;
export function start() {
  if (started) return; started = true;
  loadCards();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  follow();
}

// The place cards' photos (data-src, see Pic in app/components/sub/Tiles.tsx). The row sits right under the
// cover, so the cards seen first load as soon as the cover's first two photos have arrived, and the rest
// once the cover has all of its photos. As soon as the visitor scrolls they all load at once, so a quick
// swipe never shows a gap. The Instagram pictures further down wait for the same moment.
function loadCards() {
  const rail = document.querySelector('#explore .ex-rail');
  if (!rail) return;
  const cards = [...rail.children];
  const show = list => list.forEach(card => {
    card.querySelectorAll('source[data-srcset], img[data-src]').forEach(el => {
      if (el.dataset.srcset) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); }
      if (el.dataset.src) { el.src = el.dataset.src; el.removeAttribute('data-src'); }
    });
  });
  const inView = () => show(cards.slice(0, Math.ceil(rail.clientWidth / (cards[0]?.offsetWidth || 160))));
  const all = () => show([...cards, ...document.querySelectorAll('#fuji .pile, #instagram .ig-rail')]);
  if (window.coverDone || scrollY > 0) { all(); return; }
  if (window.coverNext) inView(); else addEventListener('cover-next', inView, { once: true });
  ['cover-done', 'scroll'].forEach(ev => addEventListener(ev, all, { once: true, passive: true }));
}

function follow() {
  const rail = document.querySelector('#explore .ex-rail');
  if (!rail) return;
  const SPEED = 1.3;          // how far the row moves for each pixel the page scrolls
  const FROM = 0.6;           // it starts once the middle of the row is this far down the screen, so Tokyo is seen first
  rail.classList.add('follows');
  // where the page's scrolling alone would have put the row
  const wanted = () => {
    const r = rail.getBoundingClientRect(), start = innerHeight * FROM - r.height / 2;
    return Math.max(0, Math.min(start - r.top, start + r.height)) * SPEED;
  };
  const max = () => rail.scrollWidth - rail.clientWidth;
  let was = wanted(), cur = rail.scrollLeft, to = cur, raf = 0;
  if (!cur && was) { cur = to = Math.min(was, max()); rail.scrollLeft = cur; }   // opened part way down the page

  const step = () => {
    cur += (to - cur) * 0.3;                       // a short ease, so a mouse wheel's jumps look smooth
    if (Math.abs(to - cur) < 0.5) cur = to;
    rail.scrollLeft = cur;
    raf = cur === to ? 0 : requestAnimationFrame(step);
  };
  addEventListener('scroll', () => {
    const now = wanted(), d = now - was;
    was = now;
    // a card reached with the keyboard must not slide away from under the focus
    if (!d || rail.querySelector(':focus-visible')) return;
    to = Math.max(0, Math.min(to + d, max()));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  // the visitor moved the row: forget our own move and go on from there
  rail.addEventListener('scroll', () => {
    if (Math.abs(rail.scrollLeft - cur) < 3) return;   // our own move (the browser rounds to whole pixels)
    cancelAnimationFrame(raf); raf = 0;
    cur = to = rail.scrollLeft;
  }, { passive: true });
  addEventListener('resize', () => { was = wanted(); });
}
