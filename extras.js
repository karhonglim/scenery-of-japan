// Extras below the atlas: visit counting, Japan by month, wallpapers,
// before-and-after edits and the About block. Wrapped so its names stay private.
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
if (ref) addEventListener('load', () => setTimeout(() => {
  history.replaceState(history.state, '', location.pathname + location.hash);
}, 2000), { once: true });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="instagram.com/lim.karhong"]');
  if (a) window.track('follow-' + (a.dataset.where || 'link'));
}, true);

/* ---------- a short message at the top of the screen ---------- */
const toastEl = $('toast');
let toastTimer = 0;
function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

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

  const byMonth = MONTHS.map(() => []);
  photos.filter(p => Number.isFinite(p.time) && !p.timeGuess).forEach(p => byMonth[jstMonth(p.time)].push(p));
  byMonth.forEach(l => l.sort((a, b) => a.time - b.time));
  const pick = $('mpick');
  pick.innerHTML = MONTHS.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="false"${byMonth[i].length ? '' : ' disabled'} aria-label="${m}${byMonth[i].length ? ', ' + byMonth[i].length + ' photos' : ', no photos yet'}">${m.slice(0, 3)}</button>`).join('');

  function show(m, user) {
    const list = byMonth[m];
    pick.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
    const on = pick.querySelector(`[data-m="${m}"]`);
    pick.scrollLeft = on.offsetLeft - pick.offsetLeft - (pick.clientWidth - on.offsetWidth) / 2;   // keep the chosen month in view
    const places = [...new Set(list.filter(p => p.lat != null).map(label))].slice(0, 4);
    $('msum').textContent = `${nf(list.length)} photo${list.length === 1 ? '' : 's'} from ${MONTHS[m]}.` +
      (places.length ? ` Places include ${places.join(', ')}.` : '');
    const strip = $('mstrip');
    strip.innerHTML = list.map(p => {
      const ar = Math.min(Math.max(p.ar || 1.5, 0.6), 1.8);
      return `<button type="button" data-id="${esc(p.id)}" style="aspect-ratio:${ar.toFixed(3)};background:${esc(p.sw || '#ccc')}" aria-label="Open ${esc(label(p))}"><img src="${esc(p.murl || p.turl)}" alt="${esc(label(p))}" loading="lazy" decoding="async"></button>`;
    }).join('');
    strip.scrollLeft = 0;
    if (user) { navigator.vibrate?.(8); window.track('month-' + MONTHS[m].toLowerCase()); }
  }
  pick.addEventListener('click', e => { const b = e.target.closest('button:not(:disabled)'); if (b) show(+b.dataset.m, true); });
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
}
if (window.atlasData) setup(); else addEventListener('atlas-ready', setup, { once: true });
})();
