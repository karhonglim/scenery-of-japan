// Extras below the atlas: visit counting, Japan by month, wallpapers,
// before-and-after edits and the About block. Wrapped so its names stay private.
// Started by app/components/Behaviour.tsx once React has taken over the page.
export function start() {
(() => {
const $ = id => document.getElementById(id);

/* ---------- counting visits and Follow taps (GoatCounter) ----------
   Off until a GoatCounter site code is put in <meta name="goatcounter" content="...">.
   No cookies, nothing personal: it counts page views and named events only. */
const gc = (document.querySelector('meta[name="goatcounter"]')?.content || '').trim();
const queue = [];
window.track = name => {
  if (!gc) return;
  if (window.goatcounter?.count) window.goatcounter.count({ path: name, title: name, event: true });
  else queue.push(name);
};
// Tagged links (?ref=instagram, ?ref=ig-story...) show up in GoatCounter as where visitors came from.
// Page views are counted without the tag, so they all add up under one page.
const ref = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
if (gc) {
  window.goatcounter = { path: p => p.split('?')[0] };   // events keep their own names
  if (ref) window.track('from-' + ref);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${gc}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(window.track);
  document.head.appendChild(s);
}
// Once counted, tidy the address so a visitor who copies it doesn't pass the tag on.
// (this script starts once the page is on screen, which can be after the page has finished loading)
const tidy = () => setTimeout(() => {
  history.replaceState(history.state, '', location.pathname + location.hash);
}, 2000);
if (ref) { if (document.readyState === 'complete') tidy(); else addEventListener('load', tidy, { once: true }); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="instagram.com/lim.karhong"]');
  if (a) window.track('follow-' + (a.dataset.where || 'link'));
}, true);

/* ---------- a short message at the top of the screen ---------- */
// once a full-screen photo closes, the message goes back to the page
document.addEventListener('close', ev => { if (toastEl && ev.target.contains?.(toastEl)) document.body.appendChild(toastEl); }, true);
const toastEl = $('toast');
let toastTimer = 0;
function toast(text) {
  if (!toastEl) return;
  const host = document.querySelector('dialog[open]') || document.body;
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
const PEEK = '#chlist button[data-id], #mstrip button[data-id], #pstrip button[data-id], #grid button[data-id], .wall';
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

/* ---------- Instagram Story image (1080 x 1920) ----------
   The photo on a blurred copy of itself, its name and date, and @lim.karhong.
   Phones get the share sheet (Instagram Stories is one of the choices); elsewhere it downloads.
   Instagram covers the top and bottom ~250 px with its own buttons, so text stays clear of them. */
const SW = 1080, SH = 1920;
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function cover(x, img, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  x.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}
function lines(x, text, max, most) {
  const words = text.split(/\s+/), out = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width <= max || !line) line = t; else { out.push(line); line = w; }
  }
  if (line) out.push(line);
  if (out.length > most) { out.length = most; out[most - 1] = out[most - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}
function rounded(x, X, Y, w, h, r) {
  x.beginPath();
  if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h);
}
// the page's fonts come from next/font, which gives them generated family names: read them from the page
const fam = (v, alt) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || alt;
async function storyCard({ src, title, sub, stamp }) {
  const M = fam('--mplus', '"M PLUS 2"'), D = fam('--dotgothic', '"DotGothic16"');
  await Promise.all([`800 64px ${M}`, `500 34px ${M}`, `40px ${D}`]
    .map(f => document.fonts?.load(f).catch(() => {})));
  const img = await loadImg(src);
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  // background: the same photo, blurred (drawn tiny and stretched where canvas blur isn't available)
  if ('filter' in x) { x.filter = 'blur(48px)'; x.save(); x.translate(SW / 2, SH / 2); x.scale(1.2, 1.2); x.translate(-SW / 2, -SH / 2); cover(x, img, SW, SH); x.restore(); x.filter = 'none'; }
  else { const t = document.createElement('canvas'); t.width = 27; t.height = 48; cover(t.getContext('2d'), img, 27, 48); x.drawImage(t, 0, 0, SW, SH); }
  x.fillStyle = 'rgba(8,10,12,.42)'; x.fillRect(0, 0, SW, SH);
  // the photo, as large as fits
  const r = img.naturalWidth / img.naturalHeight, maxW = 920, maxH = 1040;
  const pw = Math.round(r >= maxW / maxH ? maxW : maxH * r), ph = Math.round(pw / r);
  x.font = `800 64px ${M}, sans-serif`;
  const tl = title ? lines(x, title, 920, 2) : [];
  const block = ph + (tl.length ? 64 + tl.length * 76 : 0) + (sub ? 52 : 0);
  const top = Math.max(250, Math.round(250 + (1300 - block) / 2)), left = Math.round((SW - pw) / 2);
  x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 60; x.shadowOffsetY = 18;
  rounded(x, left, top, pw, ph, 28); x.fillStyle = '#111'; x.fill(); x.restore();
  x.save(); rounded(x, left, top, pw, ph, 28); x.clip(); x.drawImage(img, left, top, pw, ph); x.restore();
  if (stamp) {                              // the orange date stamp, as on the site
    x.font = `40px ${D}, monospace`; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.fillStyle = '#ff8a2e';
    x.fillText(stamp, left + pw - 28, top + ph - 28); x.shadowBlur = 0;
  }
  // name, date, handle
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
  let y = top + ph + 64 + 58;
  x.font = `800 64px ${M}, sans-serif`;
  for (const l of tl) { x.fillText(l, SW / 2, y); y += 76; }
  if (sub) {                                // just under the name (or the photo, if there is no name)
    x.font = `500 34px ${M}, sans-serif`; x.fillStyle = 'rgba(255,255,255,.8)';
    x.fillText(sub, SW / 2, tl.length ? y - 76 + 60 : top + ph + 64 + 34);
  }
  x.fillStyle = '#fff'; x.font = `800 46px ${M}, sans-serif`; x.fillText('@lim.karhong', SW / 2, 1606);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `500 30px ${M}, sans-serif`; x.fillText('Japan, season by season', SW / 2, 1652);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.9));
}
const stories = new Map();
let storyBusy = false;
window.storyShare = async opts => {
  if (storyBusy) return;
  const key = opts.name;
  let file = stories.get(key);
  if (!file) {
    storyBusy = true; opts.button?.classList.add('busy');
    try {
      const blob = await storyCard(opts);
      file = new File([blob], 'lim-karhong-' + key + '-story.jpg', { type: 'image/jpeg' });
      stories.set(key, file);
    } catch (err) { toast('That didn’t work. Try again in a moment.'); return; }
    finally { storyBusy = false; opts.button?.classList.remove('busy'); }
  }
  window.track('story-' + opts.from);
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); }
    catch (err) { if (err.name === 'NotAllowedError') toast('Your Story image is ready. Tap Story again to share it.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast('Story image saved. Post it to your Story and tag @lim.karhong.');
};

/* the full-screen photo gets "Story" and "Ask for wallpaper" on the published site */
function photoButtons() {
  const A = window.atlasData, sBtn = $('lbstory'), wBtn = $('lbwall');
  if (!A || !sBtn || !wBtn) return;
  const current = () => { const m = /#photo-([a-z0-9]+)/i.exec(location.hash); return m && A.photos.find(p => p.id === m[1]); };
  sBtn.hidden = wBtn.hidden = false;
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
  wBtn.addEventListener('click', () => {
    const p = current(); if (!p) return;
    const url = new URL('p/' + p.id + '/', location.href).href;
    askWallpaper('Hi! Could you make a phone wallpaper of this photo: ' + $('lbt').textContent + ' ' + url, 'wallpaper-request-photo');
  });
}
if (window.atlasData) photoButtons(); else addEventListener('atlas-ready', photoButtons, { once: true });

/* ---------- before and after (pairs listed in edits.json) ---------- */
fetch('edits.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(list => {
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
  if (!A) return;
  const { photos, openLb, esc, nf, label } = A;
  // Where these sections sit: after the trip chapters, then wallpapers, edits, About.
  const order = ['months', 'mood', 'wallpapers', 'edits', 'about'];
  let prev = $('chapters');
  order.forEach(id => { prev.after($(id)); prev = $(id); });
  ['months', 'wallpapers', 'about'].forEach(id => { $(id).hidden = false; });

  // Months follow the place search above the map (A.hit), when there is one.
  let byMonth = [];
  const pick = $('mpick');
  function build() {
    byMonth = MONTHS.map(() => []);
    photos.filter(p => Number.isFinite(p.time) && !p.timeGuess && (!A.hit || A.hit(p))).forEach(p => byMonth[jstMonth(p.time)].push(p));
    byMonth.forEach(l => l.sort((a, b) => a.time - b.time));
    pick.innerHTML = MONTHS.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="false"${byMonth[i].length ? '' : ' disabled'} aria-label="${m}${byMonth[i].length ? ', ' + byMonth[i].length + ' photos' : ', no photos yet'}">${m.slice(0, 3)}</button>`).join('');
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
    for (const im of (e.target.closest('.wgrid') || e.target.parentNode).querySelectorAll('img[data-near]:not([src])')) { io.unobserve(im); im.src = im.dataset.near; }
  }), { rootMargin: '400px 0px' });
  document.querySelectorAll('img[data-near]').forEach(im => io.observe(im));
}
}
