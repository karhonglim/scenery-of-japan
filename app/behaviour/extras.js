// Extras below the atlas: visit counting, Japan by month, wallpapers,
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
   Works on the trip, months, colour grid and wallpapers. Let go and it shrinks back;
   a quick tap still does what it did before (opens full screen, or saves a wallpaper). */
const PEEK = '#chlist button[data-id], #mstrip button[data-id], #pmstrip button[data-id], #grid button[data-id], .wall';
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

/* ---------- Japan by month (built from the published atlas) ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const jstMonth = t => new Date(t + 9 * 3600e3).getUTCMonth();   // months as they are in Japan

function setup() {
  const A = window.atlasData;
  if (!A || !$('months')) return;   // on /album/ only
  const { photos, openLb, esc, nf, label } = A;
  ['months', 'wallpapers', 'about'].filter($).forEach(id => { $(id).hidden = false; });

  let byMonth = [];
  const pick = $('mpick');
  function build() {
    byMonth = MONTHS.map(() => []);
    photos.filter(p => Number.isFinite(p.time) && !p.timeGuess && (!A.hit || A.hit(p))).forEach(p => byMonth[jstMonth(p.time)].push(p));
    byMonth.forEach(l => l.sort((a, b) => a.time - b.time));
    pick.innerHTML = MONTHS.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="false"${byMonth[i].length ? '' : ' disabled'} aria-label="${m.slice(0, 3)}${byMonth[i].length ? ', ' + byMonth[i].length + ' photos' : ', no photos yet'}">${m.slice(0, 3)}</button>`).join('');
  }
  build();

  let stripNear = false;
  const fillStrip = () => $('mstrip').querySelectorAll('img[data-src]:not([src])').forEach(im => { im.src = im.dataset.src; });
  function show(m, user) {
    const list = byMonth[m];
    pick.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
    const on = pick.querySelector(`[data-m="${m}"]`);
    pick.scrollLeft = on.offsetLeft - pick.offsetLeft - (pick.clientWidth - on.offsetWidth) / 2;   // keep the chosen month in view
    // the landmark only ("Kiyosu Castle", not "Kiyosu Castle, Aichi"), most photographed first
    const short = n => n.split(',')[0].replace(/ and (Mount Fuji|Tateyama)$/, '').trim();
    const seen = new Map();
    for (const n of list.map(label)) if (!/^unplaced/i.test(n)) seen.set(short(n), (seen.get(short(n)) || 0) + 1);
    const places = [...seen].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 4);
    const said = places.length > 1 ? places.slice(0, -1).join(', ') + ' and ' + places[places.length - 1] : places[0];
    $('msum').textContent = `${nf(list.length)} photo${list.length === 1 ? '' : 's'} from ${MONTHS[m]}.` +
      (places.length ? ` Places include ${said}.` : '');
    // the next time this month comes round: this year's if it isn't over, otherwise next year's
    const now = new Date(), y = now.getFullYear() + (m < now.getMonth() ? 1 : 0);
    const pad = n => String(n).padStart(2, '0'), first = m === now.getMonth() && y === now.getFullYear() ? now.getDate() : 1;
    const plan = $('mplan');
    if (plan) {
      plan.href = `${B}/plan/?from=${y}-${pad(m + 1)}-${pad(first)}&to=${y}-${pad(m + 1)}-${pad(new Date(y, m + 1, 0).getDate())}`;
      plan.textContent = `Plan a trip in ${MONTHS[m]}`; plan.hidden = !list.length;
    }
    const strip = $('mstrip');
    strip.innerHTML = list.map(p => {
      const ar = Math.min(Math.max(p.ar || 1.5, 0.6), 1.8);
      return `<button type="button" data-id="${esc(p.id)}" style="aspect-ratio:${ar.toFixed(3)};background:${esc(p.sw || '#ccc')}" aria-label="Open ${esc(label(p))}"><img data-src="${esc(p.murl || p.turl)}" alt="${esc(label(p))}" loading="lazy" decoding="async"></button>`;
    }).join('');
    strip.scrollLeft = 0;
    if (stripNear) fillStrip();
    if (user) { navigator.vibrate?.(8); window.track('month-' + MONTHS[m].toLowerCase()); }
  }
  pick.addEventListener('click', e => { const b = e.target.closest('button:not(:disabled)'); if (b) show(+b.dataset.m, true); });
  // the strip's photos wait until the visitor comes near this section, so they never slow down the grid above it
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { stripNear = true; fillStrip(); } }, { rootMargin: '300px 0px' }).observe($('mstrip'));
  $('mstrip').addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const m = +pick.querySelector('[aria-pressed=true]').dataset.m;
    openLb(b.dataset.id, byMonth[m]);
  });
  // Open on this month, or the next one that has photos.
  const now = jstMonth(Date.now());
  let m = now;
  for (let k = 0; k < 12 && !byMonth[m].length; k++) m = (now + k) % 12;
  show(m, false);
  // a link to one section (/album/#months): the sections above it have only now taken their places
  const goal = /^#[a-z]+$/.test(location.hash) && $(location.hash.slice(1));
  if (goal) {
    stripNear = true; fillStrip();   // the row of photos takes its height before the jump, not after
    const jump = () => goal.scrollIntoView({ behavior: 'instant' });
    jump(); requestAnimationFrame(() => requestAnimationFrame(jump));
  }
  addEventListener('atlas-filter', () => {
    const cur = +(pick.querySelector('[aria-pressed=true]')?.dataset.m ?? now);
    build();
    let k = byMonth[cur].length ? cur : byMonth.findIndex(l => l.length);
    if (k < 0) { $('msum').textContent = 'No photos from this place yet.'; $('mstrip').innerHTML = ''; return; }
    show(k, false);
  });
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
