// The full-screen viewer of the place, season and planner pages. A tap on any tile with data-ph opens it;
// the tile's photo grows into place (a view transition) and shrinks back into its tile on close.
// Started by app/components/sub/SubBehaviour.tsx.
import { ask, closeAsk, placeHtml } from './ask';
import { B } from './root';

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
dlg.innerHTML = `<div class="pg-vstage"><button type="button" class="pg-vx" aria-label="Close">×</button>
<button type="button" class="pg-vnav pg-vprev" aria-label="Previous photo">‹</button><div class="pg-vframe"><img alt=""></div>
<button type="button" class="pg-vnav pg-vnext" aria-label="Next photo">›</button></div>
<div class="pg-vbar"><div class="pg-vtext"><h2></h2><p></p></div><button type="button" class="askb" aria-haspopup="dialog">More</button></div>`;
document.body.appendChild(dlg);
// on the sheet that More opens (ask.js)
const acts = document.createElement('div'); acts.className = 'one';
acts.innerHTML = `<a class="pg-vmap" href="#">See on the map</a><a class="pg-follow" data-where="photo-page" href="${IG}">Follow @lim.karhong</a>`;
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
  const here = d.area && location.pathname.startsWith(d.area);
  q('h2').innerHTML = d.area && !here ? `<a href="${esc(d.area)}">${placeHtml(d.label, esc)}</a>` : placeHtml(d.label, esc);
  q('p').textContent = d.cap || ''; q('p').hidden = !d.cap;
  ask(q('.askb'), { place: d.label, taken: [d.when, (d.set || '').replace(' · ', ', ')].filter(Boolean).join('. '), season: d.season, actions: acts });
  acts.querySelector('.pg-vmap').href = `${B}/#photo-${d.ph}`;
  dlg.querySelectorAll('.pg-vnav').forEach(b => { b.hidden = list.length < 2; });
}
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
    dlg.showModal(); show(Math.max(0, list.findIndex(x => x.dataset.ph === tile.dataset.ph))); frame.style.viewTransitionName = 'pg-photo';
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
q('.pg-vprev').onclick = () => show(i - 1);
q('.pg-vnext').onclick = () => show(i + 1);
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('pg-vstage')) close(); });
let x0 = null, y0 = 0;
frame.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
frame.addEventListener('pointerup', e => {
  if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(i + (dx < 0 ? 1 : -1));
  else if (dy > 90 && e.pointerType !== 'mouse') close();
});
}
