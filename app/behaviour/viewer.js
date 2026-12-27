// The full-screen viewer of the place, season and planner pages. A tap on any tile with data-ph opens it;
// the tile's photo grows into place (a view transition) and shrinks back into its tile on close.
// Started by app/components/sub/SubBehaviour.tsx.
import { ask, closeAsk, placeHtml } from './ask';
import { B } from './root';
import { follow } from './swipe';
import { load, store } from './trip-store';

let started = false;
export function start() {
if (started) return; started = true;
const IG = 'https://www.instagram.com/lim.karhong/';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// one transition at a time; a skipped one is not an error
let busy = false;
const morph = fn => {
  if (!document.startViewTransition || reduce || document.hidden || busy) { fn(); return null; }
  busy = true;
  const t = document.startViewTransition(fn);
  t.ready.catch(() => {}); t.finished.finally(() => { busy = false; });
  return t;
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let ext = '.jpg';
(window.avifOk || Promise.resolve(false)).then(ok => { if (ok) ext = '.avif'; });

const dlg = document.createElement('dialog');
dlg.className = 'pg-view'; dlg.setAttribute('aria-label', 'Photo');
dlg.innerHTML = `<div class="pg-vstage" tabindex="-1"><a class="vby" data-where="photo-top" href="${IG}"><span>Lim Kar Hong</span> <b>Follow</b></a><button type="button" class="pg-vx" aria-label="Close">×</button>
<button type="button" class="pg-vnav pg-vprev" aria-label="Previous photo">‹</button><div class="pg-vframe"><img alt=""></div>
<button type="button" class="pg-vnav pg-vnext" aria-label="Next photo">›</button></div>
<div class="pg-vbar"><div class="pg-vtext"><h2></h2><p></p></div><button type="button" class="askb" aria-haspopup="dialog">More</button></div>`;
document.body.appendChild(dlg);
// on the sheet that More opens (ask.js)
const acts = document.createElement('div'); acts.innerHTML = `<button type="button" class="vsave" aria-pressed="false"></button><a class="vmaps" target="_blank" rel="noopener">Google Maps</a>
<button type="button" class="vcopy">${navigator.share ? 'Share' : 'Copy link'}</button><button type="button" class="vstory" aria-label="Make an Instagram Story image of this photo">Story</button>
<a class="vtrip" href="${B}/#trip" hidden>See your trip list</a><p class="vsay" role="status"></p><a class="pg-follow" data-where="photo-page" href="${IG}">Follow @lim.karhong</a>`;
const frame = dlg.querySelector('.pg-vframe'), img = frame.querySelector('img'), q = s => dlg.querySelector(s);
let list = [], i = 0, pushed = false;

function show(n) {
  i = (n + list.length) % list.length;
  const t = list[i], d = t.dataset;
  frame.style.setProperty('--ar', d.ar); frame.style.setProperty('--c', d.c);
  frame.style.backgroundImage = `url("${d.mid}${ext}")`;
  img.classList.remove('ok'); img.alt = d.label; img.removeAttribute('src');
  img.onload = () => { img.classList.add('ok'); ahead(); };
  img.src = d.full + ext;
  t.dispatchEvent(new CustomEvent('viewed', { bubbles: true }));   // a pile of prints follows (pile.js)
  const here = d.area && location.pathname.startsWith(d.area);
  q('h2').innerHTML = d.area && !here ? `<a href="${esc(d.area)}">${placeHtml(d.label, esc)}</a>` : placeHtml(d.label, esc);
  q('p').textContent = d.cap || ''; q('p').hidden = !d.cap;
  ask(q('.askb'), { place: d.label, taken: [d.when, (d.set || '').replace(' · ', ', ')].filter(Boolean).join('. '), season: d.season, actions: acts });
  // Google Maps finds a place by its name, or by where the camera stood when that is known
  const a = s => acts.querySelector(s);
  a('.vmaps').hidden = a('.vsave').hidden = !d.gm;
  a('.vmaps').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.gm || '')}`;
  say(''); paintSave();
  dlg.querySelectorAll('.pg-vnav').forEach(b => { b.hidden = list.length < 2; });
}
const say = text => { acts.querySelector('.vsay').textContent = text; };
function paintSave() {
  const ids = load(), on = ids.includes(list[i].dataset.ph), b = acts.querySelector('.vsave');
  b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '✓ In your trip' : '+ Save to trip';
  acts.querySelector('.vtrip').hidden = !ids.length;
}
acts.querySelector('.vsave').onclick = () => {
  const id = list[i].dataset.ph, ids = load(), had = ids.includes(id);
  if (!store(had ? ids.filter(x => x !== id) : [...ids, id])) return say('This browser won’t keep a trip list.');
  if (!had) navigator.vibrate?.(8);
  window.track?.(had ? 'trip-remove' : 'trip-save'); say(''); paintSave();
};
acts.querySelector('.vcopy').onclick = async () => {
  const d = list[i].dataset, url = new URL(`${B}/p/${d.ph}/`, location.href).href;
  window.track?.('share-photo');
  if (navigator.share) { try { await navigator.share({ title: `${d.label} · Lim Kar Hong`, url }); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(url); say('Link copied.'); } catch (e) { say('The link couldn’t be copied.'); }
};
acts.querySelector('.vstory').onclick = async e => {
  const d = list[i].dataset, button = e.currentTarget;
  const { storyShare } = await import('./story');
  storyShare({ src: d.full + ext, title: d.label, sub: d.when, name: d.ph, from: 'photo', button }, say);
};
// once the photo on screen has arrived, the neighbours' 800 px copies
function ahead() { for (const d of [1, -1]) { const t = list[(i + d + list.length) % list.length]; if (t) new Image().src = t.dataset.mid + ext; } }

function open(tile) {
  const g = tile.closest('[data-group]');
  const seen = new Set();
  list = [...(g || document).querySelectorAll('[data-ph]')].filter(t => !seen.has(t.dataset.ph) && seen.add(t.dataset.ph));
  const from = tile.querySelector('img');
  if (from) from.style.viewTransitionName = 'pg-photo';
  const t = morph(() => {
    if (from) from.style.viewTransitionName = '';
    dlg.showModal(); q('.pg-vstage').focus({ preventScroll: true }); show(Math.max(0, list.findIndex(x => x.dataset.ph === tile.dataset.ph))); frame.style.viewTransitionName = 'pg-photo';
  });
  const done = () => { frame.style.viewTransitionName = ''; };
  t ? t.finished.finally(done) : done();
  if (!pushed) { history.pushState({ pgv: 1 }, ''); pushed = true; }
  window.track?.('page-photo');
}
let closing = false;
function close(fromHistory) {
  if (!dlg.open || closing) return;
  closing = true; closeAsk();
  const id = list[i]?.dataset.ph;
  const to = [...document.querySelectorAll(`[data-ph="${id}"] img`)].find(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width; });
  frame.style.viewTransitionName = 'pg-photo';
  const t = morph(() => { frame.style.viewTransitionName = ''; dlg.close(); if (to) to.style.viewTransitionName = 'pg-photo'; });
  const done = () => { if (to) to.style.viewTransitionName = ''; closing = false; };
  t ? t.finished.finally(done) : done();
  if (pushed && !fromHistory) { pushed = false; history.back(); }
  pushed = false;
}
addEventListener('popstate', () => { if (dlg.open && !closing) close(true); });

document.addEventListener('click', e => {
  const t = e.target.closest('[data-ph]');
  if (t && !dlg.contains(t)) { e.preventDefault(); open(t); }
});
q('.pg-vx').onclick = () => close();
const photo = d => { const t = list.length > 1 && list[(i + d + list.length) % list.length]; return t ? { src: [t.dataset.mid + ext], ar: +t.dataset.ar, color: t.dataset.c } : null; };
const { step } = follow({ dialog: dlg, stage: q('.pg-vstage'), frame, peek: photo, go: d => show(i + d), close: () => close() });
q('.pg-vprev').onclick = () => step(-1);
q('.pg-vnext').onclick = () => step(1);
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('pg-vstage')) close(); });
window.taps?.('[data-ph]');   // a tap that came too early (TAPS in app/head.ts)
}
