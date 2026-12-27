// Extras below the atlas: visit counting, wallpapers,
// before-and-after edits and the About block. Wrapped so its names stay private.
// Started by app/components/Behaviour.tsx once React has taken over the page.
import { B } from './root';
import { storyShare } from './story';
export function start() {
(() => {
const $ = id => document.getElementById(id);

/* ---------- counting visits and Follow taps: app/behaviour/count.js (started by Behaviour.tsx) ---------- */

/* ---------- a short message at the top of the screen ---------- */
// once a full-screen photo closes, the message goes back to the page
document.addEventListener('close', ev => { if (toastEl && ev.target.contains?.(toastEl)) ([...document.querySelectorAll('dialog[open]')].pop() || document.body).appendChild(toastEl); }, true);
const toastEl = $('toast');
let toastTimer = 0;
function toast(text) {
  if (!toastEl) return;
  const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body;   // the one on top: the sheet over a photo comes later in the page
  if (toastEl.parentNode !== host) host.appendChild(toastEl);
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}
window.toast = toast;   // trip.js uses it too

/* ---------- press and hold a photo to see it big ----------
   Works on the trip, colour grid and wallpapers. Let go and it shrinks back;
   a quick tap still does what it did before (opens full screen, or saves a wallpaper). */
const PEEK = '#chlist button[data-id], #pmstrip button[data-id], #grid button[data-id], .wall';
const peekEl = document.createElement('div');
peekEl.className = 'peek';
peekEl.setAttribute('aria-hidden', 'true');
peekEl.innerHTML = '<img alt=""><p></p>';
document.body.appendChild(peekEl);
const peekImg = peekEl.querySelector('img'), peekCap = peekEl.querySelector('p');
let holdT = 0, held = null, peeking = false, swallowClick = false;

function peekCaption(t, p) {
  if (t.classList.contains('chlead')) return t.closest('.ch')?.querySelector('h3')?.textContent || '';
  if (!p) return t.querySelector('.wname')?.textContent || '';
  const place = window.atlasData.label(p);
  if (!/^unplaced/i.test(place)) return place;
  return Number.isFinite(p.time) && !p.timeGuess
    ? new Date(p.time + 9 * 3600e3).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : '';
}
function showPeek(t) {
  const shown = t.querySelector('img');
  const p = t.dataset.id && window.atlasData?.photos.find(x => x.id === t.dataset.id);
  peekImg.src = shown?.currentSrc || shown?.src || '';
  const big = p ? (p.full || p.murl) : t.getAttribute('href');      // sharper copy, swapped in once loaded
  if (big && big !== peekImg.src) { const pre = new Image(); pre.onload = () => { if (peeking) peekImg.src = big; }; pre.src = big; }
  peekCap.textContent = peekCaption(t, p);
  peeking = true;
  peekEl.classList.add('on');
  document.body.classList.add('peeking');
  navigator.vibrate?.(10);
  window.track('peek');
}
function endHold() {
  clearTimeout(holdT);
  held = null;
  if (!peeking) return;
  peeking = false;
  peekEl.classList.remove('on');
  document.body.classList.remove('peeking');
  swallowClick = true;                                               // letting go isn't a tap
  setTimeout(() => { swallowClick = false; }, 400);
}
document.addEventListener('pointerdown', e => {
  const t = e.target.closest(PEEK);
  if (!t || e.button > 0) return;
  held = { x: e.clientX, y: e.clientY };
  clearTimeout(holdT);
  holdT = setTimeout(() => showPeek(t), 380);
});
document.addEventListener('pointermove', e => {                      // moving first means scrolling, not holding
  if (held && !peeking && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 10) { clearTimeout(holdT); held = null; }
}, { passive: true });
['pointerup', 'pointercancel', 'blur'].forEach(ev => addEventListener(ev, endHold));
document.addEventListener('touchmove', e => { if (peeking) e.preventDefault(); }, { passive: false });
document.addEventListener('click', e => {
  if (swallowClick && e.target.closest(PEEK)) { e.preventDefault(); e.stopImmediatePropagation(); swallowClick = false; }
}, true);
document.addEventListener('contextmenu', e => { if (e.target.closest(PEEK)) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.closest(PEEK)) e.preventDefault(); });   // a held link would start dragging
document.querySelectorAll('.wall').forEach(a => { a.draggable = false; });

/* ---------- wallpapers ---------- */
function clocks() {
  const t = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
  document.querySelectorAll('.wclock').forEach(c => { c.textContent = t; });
}
clocks();
setInterval(clocks, 20000);
document.querySelectorAll('.wall').forEach(a => a.addEventListener('click', () => {
  window.track('wallpaper-' + a.dataset.wall);
  toast('Saving the wallpaper. Follow @lim.karhong for more.');
}));

/* Asking for a different wallpaper: the site has no server, so the request goes to an
   Instagram chat. The message is copied first; Instagram can't take it pre-filled. */
// wide screens have room beside the phones, so the request box is open there from the start
if ($('wreqd') && matchMedia('(min-width:1180px)').matches) $('wreqd').open = true;
const wreq = $('wreq');
if (wreq) wreq.addEventListener('submit', e => {
  e.preventDefault();
  const box = $('wreqt'), want = box.value.trim();
  if (!want) { box.focus(); toast('Tell me which photo first.'); return; }
  askWallpaper('Hi! Could you make a phone wallpaper of: ' + want, 'wallpaper-request');
});
function askWallpaper(msg, event) {
  navigator.clipboard?.writeText(msg).catch(() => {});
  window.track(event);
  window.open('https://ig.me/m/lim.karhong', '_blank', 'noopener');
  toast('Message copied. Paste it in the Instagram chat.');
}

window.storyShare = opts => storyShare(opts, toast);   // story.js; year.js uses it too

/* the full-screen photo gets "Story" and "Ask for wallpaper" on the published site */
function photoButtons() {
  const A = window.atlasData, sBtn = $('lbstory'), wBtn = $('lbwall');
  if (!A || !sBtn) return;
  const current = () => { const m = /#photo-([a-z0-9]+)/i.exec(location.hash); return m && A.photos.find(p => p.id === m[1]); };
  sBtn.hidden = false;
  if (wBtn) wBtn.hidden = false;   // not there while wallpapers are switched off (app/data/site.ts)
  sBtn.addEventListener('click', () => {
    const p = current(); if (!p) return;
    let sub = '', stamp = '';
    if (p.time != null && !p.timeGuess) {
      const d = new Date(p.time);
      sub = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Tokyo' });
      const j = new Date(p.time + 9 * 3600e3);
      stamp = "'" + String(j.getUTCFullYear()).slice(2) + ' ' + (j.getUTCMonth() + 1) + ' ' + j.getUTCDate();
    }
    window.storyShare({ src: p.full || p.murl || p.turl, title: $('lbt').textContent, sub, stamp, name: p.id, from: 'photo', button: sBtn });
  });
  wBtn?.addEventListener('click', () => {
    const p = current(); if (!p) return;
    const url = new URL(B + '/p/' + p.id + '/', location.href).href;
    askWallpaper('Hi! Could you make a phone wallpaper of this photo: ' + $('lbt').textContent + ' ' + url, 'wallpaper-request-photo');
  });
}
if (window.atlasData) photoButtons(); else addEventListener('atlas-ready', photoButtons, { once: true });

/* ---------- before and after (pairs listed in edits.json) ---------- */
if ($('edits')) fetch(B + '/edits.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(list => {
  list = (Array.isArray(list) ? list : []).filter(x => x && x.before && x.after);
  if (!list.length) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  $('egrid').innerHTML = list.map((x, i) => `<figure class="ba" style="--x:50%">
    <div class="ba-frame">
      <img src="${esc(x.after)}" alt="${esc(x.title || 'Edited photo')}, edited" loading="lazy">
      <img class="ba-before" src="${esc(x.before)}" alt="${esc(x.title || 'Photo')}, straight from the camera" loading="lazy">
      <span class="ba-line" aria-hidden="true"></span>
      <span class="ba-tag ba-tag-b" aria-hidden="true">Before</span><span class="ba-tag ba-tag-a" aria-hidden="true">After</span>
      <input type="range" min="0" max="100" value="50" aria-label="Compare before and after${x.title ? ': ' + esc(x.title) : ''}" data-i="${i}">
    </div>
    ${x.title ? `<figcaption>${esc(x.title)}</figcaption>` : ''}
  </figure>`).join('');
  let counted = false;
  $('egrid').addEventListener('input', e => {
    const r = e.target.closest('input[type=range]');
    if (!r) return;
    r.closest('.ba').style.setProperty('--x', r.value + '%');
    if (!counted) { counted = true; window.track('before-after'); }
  });
  // An image decides the frame's shape.
  $('egrid').querySelectorAll('.ba-frame img:first-child').forEach(img => {
    const set = () => img.naturalWidth && img.closest('.ba-frame').style.setProperty('aspect-ratio', img.naturalWidth + '/' + img.naturalHeight);
    img.complete ? set() : img.addEventListener('load', set, { once: true });
  });
  $('edits').hidden = false;
}).catch(() => {});

/* ---------- the parts of /album/ that wait for the photos ---------- */
function setup() {
  if (!window.atlasData || !$('about')) return;   // on /album/ only
  ['wallpapers', 'about'].filter($).forEach(id => { $(id).hidden = false; });
  // a link to one section (/album/#mood): the sections above it have only now taken their places
  const goal = /^#[a-z]+$/.test(location.hash) && $(location.hash.slice(1));
  if (goal) {
    const jump = () => goal.scrollIntoView({ behavior: 'instant' });
    jump(); requestAnimationFrame(() => requestAnimationFrame(jump));
  }
}
if (window.atlasData) setup(); else addEventListener('atlas-ready', setup, { once: true });
})();

// ---- Images marked data-near load only when within about a screen of view ----
// (the browser's own lazy loading reaches up to 2,500 px ahead on slow connections,
// which made far-down photos compete with the ones on screen)
{
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    // a sideways row (the wallpapers) loads together, so swiping never shows an empty frame
    for (const im of (e.target.closest('.wgrid') || e.target.parentNode).querySelectorAll('img[data-near]:not([src])')) { io.unobserve(im); im.parentNode.querySelectorAll('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset; }); im.src = im.dataset.near; }
  }), { rootMargin: '400px 0px' });
  document.querySelectorAll('img[data-near]').forEach(im => io.observe(im));
}
}
