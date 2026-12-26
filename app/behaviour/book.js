// Turning the pages of a photo book (app/components/sub/Book.tsx). The pages are a native sideways scroller;
// this keeps the count, loads the photos ahead, remembers the page for Back, turns with the arrow keys,
// lets the next season's paper through on the last page, and opens "When and where".
import { B } from './root';

export function start(book) {
if (book.dataset.started) return; book.dataset.started = '1';
const strip = book.querySelector('.bk-strip'), pages = [...strip.children], count = +book.dataset.count, season = book.dataset.season;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = book.querySelector('.bk-n'), paper = book.querySelector('.bk-paper');
const prev = book.querySelector('.bk-prev'), next = book.querySelector('.bk-next');
let at = -1, ended = false;

// where the strip stands when page i is in place
const left = i => {
  const p = pages[i], pad = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
  const mid = getComputedStyle(p).scrollSnapAlign === 'center';
  const x = mid ? p.offsetLeft - (strip.clientWidth - p.offsetWidth) / 2 : p.offsetLeft - pad;
  return Math.max(0, Math.min(x, strip.scrollWidth - strip.clientWidth));
};
let stops = [];
const measure = () => { stops = pages.map((_, i) => left(i)); };
const go = (i, smooth = !reduce) => strip.scrollTo({ left: stops[Math.max(0, Math.min(pages.length - 1, i))], behavior: smooth ? 'smooth' : 'instant' });

function update() {
  const x = strip.scrollLeft;
  let i = 0;
  stops.forEach((s, k) => { if (Math.abs(s - x) < Math.abs(stops[i] - x)) i = k; });
  const a = stops[count - 1], b = stops[count];
  paper.style.opacity = b > a ? Math.max(0, Math.min(1, (x - a) / (b - a))) : 0;
  if (i === at) return;
  at = i;
  const end = i >= count;
  num.innerHTML = end ? '' : `<b>${i + 1}</b> of ${count}`;
  pages.forEach((p, k) => p.classList.toggle('on', k === i));
  prev.disabled = i === 0; next.disabled = i === pages.length - 1;
  // this photo, and once it has arrived the two after it, so that none is still arriving when it is turned to; the
  // tiny copies of the next three
  if (i) delete document.documentElement.dataset.hold;
  const pic = k => pages[k]?.querySelector('img'), get = k => pic(k)?.setAttribute('loading', 'eager'), rest = () => { get(i + 1); get(i + 2); };
  get(i);
  if (pic(i).complete && pic(i).naturalWidth) rest(); else pic(i).addEventListener('load', rest, { once: true });
  for (const k of [i, i + 1, i + 2, i + 3]) pages[k]?.classList.add('near');
  if (end && !ended) { ended = true; window.track?.(`book-end-${season}`); }
}
// the page is kept in the address, so Back from a place or the map returns to the same photo
let settle = 0;
strip.addEventListener('scroll', () => {
  update();
  clearTimeout(settle);
  settle = setTimeout(() => { try { history.replaceState(history.state, '', at ? `#p${at + 1}` : location.pathname); } catch (e) {} }, 250);
}, { passive: true });
new ResizeObserver(() => { const keep = Math.max(at, 0); measure(); go(keep, false); update(); }).observe(strip);

measure();
const fromAddress = () => { const m = /^#p(\d+)$/.exec(location.hash); if (m) go(m[1] - 1, false); };
fromAddress();
addEventListener('hashchange', fromAddress);
update();
strip.classList.add('ready');
window.track?.(`book-${season}`);

// the cross of the book of people goes back to where the visitor was on this site, else to the cover
book.querySelector('[data-back]')?.addEventListener('click', e => {
  if (history.length > 1 && document.referrer.startsWith(location.origin + B)) { e.preventDefault(); history.back(); }
});
prev.addEventListener('click', () => go(at - 1));
next.addEventListener('click', () => go(at + 1));
// a click on a photo that is waiting at the edge turns to it
strip.addEventListener('click', e => {
  const i = pages.indexOf(e.target.closest('.bk-page'));
  if (i >= 0 && i !== at && !e.target.closest('.bk-more')) { e.preventDefault(); go(i); }
});
const sheet = book.querySelector('.bk-sheet'), body = sheet.lastElementChild;
addEventListener('keydown', e => {
  if (sheet.open || !book.getClientRects().length || e.altKey || e.ctrlKey || e.metaKey) return;
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: pages.length - 1 }[e.key];
  if (to == null) return;
  e.preventDefault(); go(to);
});

strip.addEventListener('click', e => {
  const b = e.target.closest('.bk-more');
  if (!b) return;
  const p = b.closest('.bk-page');
  go(pages.indexOf(p));
  body.innerHTML = p.querySelector('.bk-info').innerHTML;
  sheet.showModal(); body.focus();
  window.track?.('book-details');
});
sheet.querySelector('.bk-shut').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
}
