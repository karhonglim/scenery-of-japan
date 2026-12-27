// The cover: the year in 72 small seasons (app/components/SmallSeasons.tsx). A swipe goes to the next one; sliding along
// the marks at its foot turns the whole year under a thumb. It never moves by itself.
// Wrapped in a function so its names never clash with the atlas script.
// Started by app/components/Behaviour.tsx once React has taken over the page.
import { seasonCard } from './season-card';

export function start() {
(() => {
const hero = document.getElementById('hero'), year = document.getElementById('year'), rule = hero.querySelector('.rule');
const all = [...year.children], EDGE = all.findIndex(s => !s.classList.contains('edge')), N = all.length - 2 * EDGE;
const days = all.slice(EDGE, EDGE + N), marks = [...rule.querySelectorAll('i')], months = [...rule.querySelectorAll('span')];
const live = document.getElementById('live'), hint = hero.querySelector('.hint'), acts = hero.querySelector('.acts');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, touchUI = matchMedia('(hover: none)').matches;
const today = window.__now72.t, wrap = k => (k + N) % N;

// The year goes round: past each end stand copies of the pages at the other end. Once one has come to rest, the real one takes its place.
all.forEach((s, x) => {
  if (!s.classList.contains('edge')) return;
  const from = all[EDGE + wrap(x - EDGE)];
  s.className = from.className.replace(/\bon\b/, '') + ' edge';
  s.style.cssText = from.style.cssText;
  s.innerHTML = from.innerHTML;
  s.dataset.photo = from.dataset.photo || '';
  s.inert = true;
  s.querySelectorAll('.motion').forEach(c => c.remove());
  s.querySelector('img')?.classList.remove('in');
});

const place = x => all[x].offsetLeft - (year.clientWidth - all[x].offsetWidth) / 2;
const step = () => all[1].offsetLeft - all[0].offsetLeft;
const index = () => Math.min(all.length - 1, Math.max(0, Math.round((year.scrollLeft - place(0)) / step())));

/* ---------- photos ---------- */
// Each loads when its page comes near, one after the other: the one on show, the next, then the one before. The rest of the
// page's photos wait for the first two ('cover-next', explore.js) or for all three ('cover-done').
const first = s => `gallery/first/${s.dataset.photo}.avif`;
const tiny = s => { if (s.dataset.photo && !s.style.getPropertyValue('--first')) s.style.setProperty('--first', `url("${new URL(first(s), document.baseURI).href}")`); };
function load(s) {
  const img = s?.querySelector('img');
  if (!img || s.dataset.loaded) return;
  s.dataset.loaded = '1';
  tiny(s);
  const src = s.querySelector('source');
  img.onload = () => img.classList.add('in');
  img.onerror = () => { const x = s.querySelector('source'); if (x) { x.remove(); img.src = img.dataset.src + '#jpg'; } };   // no AVIF: the JPEG
  if (src) src.srcset = src.dataset.srcset;
  img.src = img.dataset.src;
}
// far from the page on show a full photo only takes up the phone's memory
function drop(s) {
  if (!s.dataset.loaded || s.dataset.motion) return;
  delete s.dataset.loaded;
  const img = s.querySelector('img');
  img.classList.remove('in'); img.onload = img.onerror = null;
  s.querySelector('source')?.removeAttribute('srcset'); img.removeAttribute('src');
}
let turnOf = 0;
function loadAround(x) {
  const mine = ++turnOf, wide = Math.ceil(year.clientWidth / step() / 2);
  const list = [all[x], all[x + 1], all[x - 1]];
  for (let k = 2; k <= wide; k++) list.push(all[x + k], all[x - k]);
  const tell = (flag, name) => { if (!window[flag]) { window[flag] = true; dispatchEvent(new Event(name)); } };
  all.forEach((s, k) => { if (Math.abs(k - x) > 8) drop(s); });
  const next = k => {
    if (mine !== turnOf) return;            // moved on to another page meanwhile
    if (k === 2) tell('coverNext', 'cover-next');
    if (k >= list.length) { tell('coverDone', 'cover-done'); later(); return; }
    const s = list[k], img = s?.querySelector('img');
    load(s);
    if (!img || (img.complete && img.getAttribute('src'))) { next(k + 1); return; }
    const on = () => { img.removeEventListener('load', on); img.removeEventListener('error', on); next(k + 1); };
    img.addEventListener('load', on); img.addEventListener('error', on);
  };
  next(0);
}

/* ---------- turning ---------- */
// The tiny copies of all the photos (7 KB each) are kept ready to draw, so a thumb can run through the year without a wait.
// They come when the cover's own photos are in, nearest first; on a data-saving phone only once the marks are touched.
const flip = hero.querySelector('.flip'), pen = flip.getContext('2d'), prints = new Map();
let asked = false, idle = 0;
function later() { if (!asked && !idle && !navigator.connection?.saveData) idle = (window.requestIdleCallback || setTimeout)(fetchPrints); }
function fetchPrints() {
  if (asked) return;
  asked = true;
  const c = wrap(index() - EDGE), far = k => Math.min(Math.abs(k - c), N - Math.abs(k - c));
  const queue = days.map((s, k) => k).filter(k => days[k].dataset.photo).sort((a, b) => far(a) - far(b));
  const one = async () => {
    for (let k; (k = queue.shift()) != null;) {
      try {
        const im = new Image(); im.src = first(days[k]); await im.decode();
        prints.set(k, window.createImageBitmap ? await createImageBitmap(im) : im);
        if (turning) draw();
      } catch (e) { /* its colour stands in */ }
    }
  };
  for (let k = 0; k < 4; k++) one();
}
function draw() {
  const box = flip.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
  if (flip.width !== w || flip.height !== h) { flip.width = w; flip.height = h; }
  const at = index(), reach = Math.ceil(year.clientWidth / step() / 2);
  for (let x = Math.max(0, at - reach); x <= Math.min(all.length - 1, at + reach); x++) {
    const s = all[x], left = Math.round((s.offsetLeft - year.scrollLeft) * dpr), sw = Math.round(s.offsetWidth * dpr), im = prints.get(wrap(x - EDGE));
    if (s.classList.contains('blank')) continue;
    pen.fillStyle = s.style.getPropertyValue('--c') || '#222'; pen.fillRect(left, 0, sw, h);
    if (!im) continue;
    const up = parseFloat(s.style.getPropertyValue('--up') || 0) / 100 * h;
    const k = Math.max(sw / im.width, h / im.height), pos = parseFloat(s.querySelector('img').style.objectPosition || '50') / 100;
    const cw = sw / k, ch = h / k;
    pen.drawImage(im, (im.width - cw) * pos, (im.height - ch) / 2, cw, ch, left, -up, sw, h);
    if (up) { pen.fillStyle = s.style.getPropertyValue('--cs'); pen.fillRect(left, h - up, sw, up); }
  }
}
let turning = false, showing = -1, waved = [];
function begin() {
  if (turning) return;
  turning = true; clearTimeout(still); setOpen(false); hideHint();
  hero.classList.add('turning');
  fetchPrints();
}
// k: which small season, 0 to 71
function turnTo(k) { year.scrollLeft = place(k + EDGE); show(k); draw(); wave(k); }
function wave(k) {
  waved.forEach(m => m.style.removeProperty('--h'));
  waved = [];
  for (const [d, h] of [[1, .84], [2, .66], [3, .52]]) for (const x of [k - d, k + d]) if (marks[x]) { marks[x].style.setProperty('--h', h); waved.push(marks[x]); }
}
function end() {
  if (!turning) return;
  waved.forEach(m => m.style.removeProperty('--h')); waved = [];
  const x = index();
  for (let k = x - 2; k <= x + 2; k++) if (all[k]) tiny(all[k]);
  settle();
  turning = false;
  // the drawn photos stay behind the pages until the real one is in
  const img = all[x].querySelector('img'), off = () => { if (!turning) hero.classList.remove('turning'); };
  if (!img || img.classList.contains('in')) setTimeout(off, 200); else { img.addEventListener('load', () => setTimeout(off, 460), { once: true }); }
}
// runs through the pages in between: from a tap on a mark, and from "Find your season"
let run = 0;
function glide(k) {
  const from = wrap(index() - EDGE), d = k - from;
  cancelAnimationFrame(run);
  if (!d) return;
  begin();
  if (reduce) { turnTo(k); end(); return; }
  const ms = Math.min(1500, 260 + 26 * Math.abs(d)), t0 = performance.now();
  let last = from;
  const frame = now => {
    const u = Math.min(1, (now - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, at = Math.round(from + d * e);
    if (at !== last) { last = at; turnTo(at); }
    if (u < 1) run = requestAnimationFrame(frame); else end();
  };
  run = requestAnimationFrame(frame);
}

/* ---------- the page on show ---------- */
let on = all[index()];
function show(k) {
  if (k === showing) return;
  showing = k;
  const s = days[k];
  hero.style.setProperty('--now-ct', s.style.getPropertyValue('--ct'));
  hero.style.setProperty('--now-cs', s.style.getPropertyValue('--cs'));
  rule.querySelector('i.at')?.classList.remove('at');
  marks[k].classList.add('at');
  hero.classList.toggle('away', k !== today);
  hero.classList.toggle('nophoto', !s.dataset.photo);
  rule.setAttribute('aria-valuenow', k + 1);
  rule.setAttribute('aria-valuetext', words(s));
  if (hero.classList.contains('open')) fit(s);
}
const words = s => { const c = s.querySelector('.cap'); return `${c.children[0].textContent}. ${c.children[1].textContent} ${c.children[2].textContent}`; };
let still = 0;
function update() {
  const x = index();
  if (all[x] !== on) { on?.classList.remove('on'); on = all[x]; on.classList.add('on'); if (!turning) load(on); }
  if (!turning) { show(wrap(x - EDGE)); clearTimeout(still); still = setTimeout(settle, 130); }
}
let settled = -1;
function settle() {
  let x = index();
  if (!turning && Math.abs(year.scrollLeft - place(x)) > 2) return;   // still on its way
  if (all[x].classList.contains('edge')) {                            // round the end of the year: the real page takes over
    const real = EDGE + wrap(x - EDGE);
    load(all[real]); year.style.scrollSnapType = 'none'; year.scrollLeft = place(real); year.style.scrollSnapType = '';
    x = real; update();
  }
  if (x === settled) { load(all[x]); return; }
  if (settled >= 0 && !document.body.classList.contains('past-hero')) live.textContent = words(all[x]);
  settled = x;
  days.forEach(s => { s.inert = s !== all[x]; });
  loadAround(x);
}
year.addEventListener('scroll', update, { passive: true });
const go = (x, smooth = !reduce) => year.scrollTo({ left: place(Math.min(all.length - 1, Math.max(0, x))), behavior: smooth ? 'smooth' : 'auto' });
let width = innerWidth;
addEventListener('resize', () => { const k = Math.max(0, showing); go(k + EDGE, false); if (innerWidth !== width) { width = innerWidth; settled = -1; settle(); } });

/* ---------- the marks ---------- */
const markAt = x => { const r = marks[0].getBoundingClientRect(), q = marks[N - 1].getBoundingClientRect(); return Math.min(N - 1, Math.max(0, Math.round((x - r.left - r.width / 2) / (q.left - r.left) * (N - 1)))); };
let from = null, drag = false, told = false;
rule.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(run); from = e.clientX; drag = false; rule.setPointerCapture(e.pointerId); fetchPrints(); });
rule.addEventListener('pointermove', e => {
  if (from == null) return;
  if (!drag) { if (Math.abs(e.clientX - from) < 4) return; drag = true; begin(); if (!told) { told = true; window.track?.('turn-the-year'); } }
  const k = markAt(e.clientX);
  if (k !== showing) { turnTo(k); navigator.vibrate?.(4); }
});
rule.addEventListener('pointerup', e => { if (from == null) return; from = null; if (drag) end(); else glide(near(markAt(e.clientX))); });
rule.addEventListener('pointercancel', () => { from = null; if (drag) end(); });
// a tap close to today's mark means today
const near = k => Math.abs(k - today) <= (innerWidth < 700 ? 2 : 0) && showing !== today ? today : k;
rule.addEventListener('keydown', e => {
  const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 }[e.key];
  if (by) { e.preventDefault(); e.stopPropagation(); hideHint(); Math.abs(by) === 1 ? go(index() + by, false) : glide(wrap(showing + by)); }
  if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); glide(e.key === 'Home' ? 0 : N - 1); }
});
// a month's name gives way to "Today"
const layMonths = () => { const w = marks[1].getBoundingClientRect().left - marks[0].getBoundingClientRect().left; months.forEach(m => m.classList.toggle('near', Math.abs(+m.style.getPropertyValue('--k') - today) * w < 34)); };
layMonths(); addEventListener('resize', layMonths);

/* ---------- the menu, holding, liking ---------- */
let open = false;
function setOpen(yes) { if (yes === open) return; open = yes; hero.classList.toggle('open', yes); if (yes) fit(days[showing]); }
function fit(s) {
  hero.style.setProperty('--cap-h', s.querySelector('.cap').offsetHeight + 'px');
  const m = new Date(Date.UTC(2027, 1, 4) + 864e5 * 5.07 * showing).getUTCMonth();
  acts.querySelector('.tobook').href = `book/${['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m]}/`;
}
acts.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) setOpen(true); });
acts.addEventListener('focusout', e => { if (e.relatedTarget && !acts.contains(e.relatedTarget)) setOpen(false); });
let peek = 0;
hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  if (!hero.classList.contains('stirred')) { hero.classList.add('stirred'); fit(days[showing]); }
  clearTimeout(peek);
  if (!e.target.closest('.acts')) peek = setTimeout(() => hero.classList.remove('stirred'), 2500);
});
hero.addEventListener('pointerleave', () => { clearTimeout(peek); hero.classList.remove('stirred'); });

// Touch and hold (or hold the mouse button) hides the text so the photo is clear.
let holdTimer = 0, held = false;
addEventListener('pointerdown', e => {
  if (!hero.contains(e.target) || e.target.closest('a, .acts, .rule')) return;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => { held = true; document.body.classList.add('clean'); }, 380);
});
['pointerup', 'pointercancel', 'blur'].forEach(ev => addEventListener(ev, () => {
  clearTimeout(holdTimer);
  if (held) setTimeout(() => { held = false; }, 0);   // let the click after a hold be ignored
  document.body.classList.remove('clean');
}));
year.addEventListener('scroll', () => { clearTimeout(holdTimer); if (!turning) hideHint(); }, { passive: true });
hero.addEventListener('contextmenu', e => { if (held || document.body.classList.contains('clean')) e.preventDefault(); });

// Touch: a tap opens or closes the menu; a quick second tap is a like, so a single tap waits a moment.
// Mouse: a click on a page beside the one on show turns to it; on the page itself the left third goes back, the rest forward.
let tapTimer = 0, lastTap = 0, liked = false;
year.addEventListener('click', e => {
  if (held || e.target.closest('a, button')) return;
  const x = index(), box = all[x].getBoundingClientRect();   // the pages beside it are inert, so the place of the click says which one it was
  const beside = Math.round((e.clientX - (box.left + box.right) / 2) / step());
  if (beside) { go(x + beside); return; }
  // some Android phones say they have a mouse, so ask the click itself first
  const touch = e.pointerType ? e.pointerType !== 'mouse' : touchUI, now = performance.now();
  if (touch && now - lastTap < 320) { clearTimeout(tapTimer); lastTap = 0; like(e); return; }
  lastTap = now;
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => { if (!touch) go(x + (e.clientX - box.left < box.width / 3 ? -1 : 1)); else setOpen(!open && !!days[showing].dataset.photo); }, touch ? 260 : 0);
});
function like(e) {
  if (!days[showing].dataset.photo) return;
  const h = document.createElement('span'), follow = document.querySelector('.bar-follow');
  h.className = 'heart';
  h.style.left = e.clientX + 'px';
  h.style.top = (e.clientY - hero.getBoundingClientRect().top) + 'px';
  hero.appendChild(h);
  setTimeout(() => h.remove(), 1000);
  navigator.vibrate?.(12);
  window.track?.('like');
  follow.classList.remove('nudge'); void follow.offsetWidth; follow.classList.add('nudge');
  if (!liked) { liked = true; toast('Glad you like it. Follow for more.'); }
}

// A short message at the bottom of the screen.
const toastEl = document.getElementById('toast');
let toastTimer = 0;
function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// Share: the phone's own share sheet, or copy the link where there isn't one. The link's preview is this small season (tools/share_pages.py).
hero.querySelector('.share').addEventListener('click', async () => {
  const s = days[showing], c = s.querySelector('.cap').children;
  const url = new URL(`p/season-${s.dataset.n}/`, location.href).href;
  window.track?.('share-cover');
  const data = { title: c[0].textContent, text: `${c[0].textContent}. ${c[1].textContent.replace('I found', '@lim.karhong found')}`, url };
  if (navigator.share) { try { await navigator.share(data); } catch (err) {} return; }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (err) { toast('Copy the address bar to share this page'); }
});
// Story: this page as a 9:16 picture (season-card.js)
hero.querySelector('.story').addEventListener('click', e => {
  const s = days[showing];
  window.storyShare?.({ draw: () => seasonCard(s), name: 'season-' + s.dataset.n, from: 'cover', button: e.currentTarget });
});
addEventListener('keydown', e => {
  if (!inView || document.querySelector('dialog[open]') || e.target.closest('input, textarea, select')) return;
  if (e.key === 'Escape') setOpen(false);
  if (e.key === 'ArrowRight') go(index() + 1);
  if (e.key === 'ArrowLeft') go(index() - 1);
});
let inView = true;
new IntersectionObserver(([en]) => { inView = en.intersectionRatio > 0.33; document.body.classList.toggle('past-hero', en.intersectionRatio < 0.1 && en.boundingClientRect.top < 0); }, { threshold: [0, 0.1, 0.33, 0.66, 1] }).observe(hero);

// The first time only: what the marks are, until the year has been turned.
function hideHint() { hint.classList.remove('show'); }
try { if (!localStorage.getItem('seen-72')) { localStorage.setItem('seen-72', '1'); setTimeout(() => { if (showing === today && !turning) hint.classList.add('show'); }, 1400); } } catch (e) {}

// for "Find your season" (yours.js) and links to one small season (#season-58)
window.seasonOnCover = n => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => glide(n - 1), reduce ? 0 : 420); };
addEventListener('hashchange', () => { const m = /^#season-(\d+)$/.exec(location.hash); if (m && days[m[1] - 1]) window.seasonOnCover(+m[1]); });

go(window.__now72.i + EDGE, false);
update(); settle();
})();

// The bar: mark the section being read.
(() => {
  const links = [...document.querySelectorAll('.bar-links a[href^="#"]')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const seen = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(en => seen.set(en.target, en.isIntersecting ? en.intersectionRect.height : 0));
    let best = null, h = 0;
    seen.forEach((v, k) => { if (v > h) { h = v; best = k; } });
    links.forEach(a => best && a.getAttribute('href') === '#' + best.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }, { threshold: [0, .1, .25, .5, .75, 1], rootMargin: '0px 0px -25% 0px' }   /* not what only peeks out under the cover */);
  secs.forEach(s => io.observe(s));
})();
}
