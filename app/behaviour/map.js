// The photo map (app/components/PhotoMap.tsx). atlas.js owns the photos, the search and the mood filter, and
// tells the map when they change; the map owns the season, the camera, the strip of photos and the trip replay.
//
// It is always in one of four modes:
//   home    all of Japan, one print per area (app/data/map-areas.json), each with a line to its place;
//           holding one enlarges it until it is let go, a tap goes to the area
//   area    one area's photos: the strip and the camera move together
//   search  the photos a place search found, shown the same way
//   replay  one photo per day of travel, in order, with the route drawn between them
import AREAS from '../data/map-areas.json';

const $ = id => document.getElementById(id);
const DAY = 864e5, JST = 9 * 3600e3;
// longitude and latitude to map units, the same as app/data/land.ts
const K = 40, C = Math.cos(36 * Math.PI / 180);
const X = lon => (lon - 122) * K * C, Y = lat => (46 - lat) * K;
const LON = x => x / (K * C) + 122, LAT = y => 46 - y / K;
const FUJI = [X(138.7274), Y(35.3606)];
const HOME = { x: 212, y: 10, w: 566, h: 700, print: 64 };   // the part of the map seen at home, and a print's width
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const seasonOfMonth = m => ['winter', 'spring', 'summer', 'autumn'][Math.floor(m % 12 / 3)];   // 1 to 12
const monthOf = t => new Date(t + JST).getUTCMonth() + 1;
const seasonOf = p => p.time != null ? seasonOfMonth(monthOf(p.time)) : p.season;
const dayOf = t => Math.floor((t + JST) / DAY);

/** Which area a photo belongs to: by position, with a few places filed under the name visitors know them by. */
function areaAt(p, name) {
  const { lat, lon } = p;
  if (lat > 41) return 'hokkaido';
  if (lat > 37.5) return 'tohoku';
  if (lon < 131.5 && lat < 34) return 'kyushu';
  if (lon < 133.5) return 'hiroshima';
  if (lon > 136.8 && lon < 137.6 && lat > 34.9 && lat < 35.6) return 'nagoya';
  if (lon < 136.9 && lat < 35.6) return 'kyoto';
  if (lon < 137.7 && lat > 36.2) return 'toyama';
  if (lon < 138.47) return 'nagano';
  if (lon < 139.3 && lat < 35.6) return 'fuji';
  if (lat < 35.38 || (/Kamakura/.test(name) && lat < 35.4)) return 'kamakura';
  if (lat > 36.25 || (lon > 140 && lat > 35.7)) return 'nikko';
  return 'tokyo';
}

/**
 * A: what the map needs from atlas.js. photos(), selected(), select(id), inFilter(p) (mood and search),
 * label(p), esc, nf, openLb(id, list), filterName(), clearFilter(), clearSearch(), place(lat, lon) or null.
 */
export function makeMap(A) {
  const section = $('atlas'), map = $('pm'), strip = $('pmstrip'), dots = $('pmdots'), tray = $('pmtray');
  let mode = 'home', area = null, list = [], shown = null;
  let season = seasonOfMonth(monthOf(Date.now()));
  let view = null, frame = 0;             // view: the map unit at the middle of the box, and pixels per unit
  let days = [], timer = 0, holdUntil = 0;

  const xy = p => [X(p.lon), Y(p.lat)];
  const placed = p => p?.lat != null && p.lon != null;
  // Nagoya's print takes Kyoto's place on the map, so its photos go with Kyoto's when there are both
  let withKyoto = true;
  const areaOf = p => { const a = areaAt(p, A.label(p)); return a === 'nagoya' && withKyoto ? 'kyoto' : a; };
  const inSeason = p => season === 'all' || seasonOf(p) === season;
  const onMap = () => A.photos().filter(p => placed(p) && A.inFilter(p));
  const byTime = l => l.slice().sort((a, b) => (a.time ?? 9e15) - (b.time ?? 9e15));
  const short = p => A.label(p).split(',')[0];

  /* ---------- camera ---------- */
  const free = () => map.clientHeight - tray.offsetHeight + 30;      // height of the map left above the strip
  function homeView() {
    const w = map.clientWidth, h = map.clientHeight, k = Math.min(w / HOME.w, (h - 8) / HOME.h);
    return { x: HOME.x + HOME.w / 2, y: HOME.y + HOME.h / 2 + (h / k - HOME.h) * 0.16, k };
  }
  function viewOf(p) {
    const w = map.clientWidth, h = map.clientHeight, f = free(), ps = list.filter(placed);
    if (!placed(p)) return view || homeView();                       // no known place: the map stays where it is
    let k;
    if (mode === 'replay') k = Math.min(w / 190, 4);
    else {
      const xs = ps.map(q => X(q.lon)), ys = ps.map(q => Y(q.lat));
      const span = Math.max((Math.max(...xs) - Math.min(...xs)) / w, (Math.max(...ys) - Math.min(...ys)) / f);
      k = Math.min(Math.max(1 / Math.max(span * 1.5, 1e-6), w / 200), w / 125, f / 62);   // not so far out that one distant photo shrinks the rest, nor so close that no coast shows
    }
    const [x, y] = xy(p);
    return { x, y: y + (h / 2 - (f / 2 + 16)) / k, k };
  }
  const resting = () => mode === 'home' ? homeView() : viewOf(shown);
  /* zoom and move together, along a straight line */
  function glide(to, ms) {
    cancelAnimationFrame(frame); frame = 0;
    if (!view || calm() || !map.clientWidth) { view = to; paint(); return; }
    const from = view, t0 = performance.now(), zooms = Math.abs(to.k / from.k - 1) > 0.01;
    const step = now => {
      const u = Math.min(1, Math.max(0, (now - t0) / ms));
      if (u >= 1) { frame = 0; view = to; paint(); return; }
      const e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
      const k = from.k * (to.k / from.k) ** e;
      const m = zooms ? (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k) : e;
      view = { x: from.x + (to.x - from.x) * m, y: from.y + (to.y - from.y) * m, k };
      frame = requestAnimationFrame(step); paint();
    };
    frame = requestAnimationFrame(step);
  }

  /* ---------- drawing ---------- */
  function paint() {
    const w = map.clientWidth, h = map.clientHeight, v = view;
    if (!v || !w) return;
    const px = (x, y) => [(x - v.x) * v.k + w / 2, (y - v.y) * v.k + h / 2];
    $('pmland').setAttribute('transform', `translate(${w / 2 - v.x * v.k} ${h / 2 - v.y * v.k}) scale(${v.k})`);
    if (mode === 'home' || frame) for (const el of $('pmprints').children) {
      const { at, print } = AREAS[el.dataset.a], [ax, ay] = px(...at), [bx, by] = px(...print), half = HOME.print * 0.6 * v.k;
      el.style.setProperty('--w', HOME.print * v.k + 'px');
      el.style.transform = `translate(${bx}px,${by - half}px)`;
      // the line leaves from under the name when the print is up and to the left of its place
      const under = print[0] < 500 && print[1] < at[1] - 60, l = $('pml-' + el.dataset.a);
      l.setAttribute('x1', bx); l.setAttribute('y1', under ? by - half + el.offsetHeight + 3 : by);
      l.setAttribute('x2', ax); l.setAttribute('y2', ay);
      $('pmp-' + el.dataset.a).style.transform = `translate(${ax}px,${ay}px)`;
    }
    for (const el of dots.children) { [el.x, el.y] = px(+el.dataset.x, +el.dataset.y); el.style.transform = `translate(${el.x}px,${el.y}px)`; }
    const f = $('pmfuji'); [f.x, f.y] = px(...FUJI); f.style.transform = `translate(${f.x}px,${f.y}px)`;
    if (mode !== 'home') names(w);
  }
  /* the other places are named where there is room; the one on show is named under its photo */
  function names(w) {
    const bottom = free() - 10, f = $('pmfuji');
    const taken = [[0, 0, 170, 66], [w - 160, 0, w, 66], [f.x - 45, f.y - 22, f.x + 45, f.y + 22]];
    const clash = b => taken.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const fits = b => b[0] > 6 && b[2] < w - 6 && b[1] > 6 && b[3] < bottom && !clash(b);
    for (const d of dots.children) { const s = d.classList.contains('on') ? 16 : 7; taken.push([d.x - s, d.y - s, d.x + s, d.y + s]); }
    const on = [...dots.children].find(d => d.classList.contains('on'));
    for (const d of dots.children) {
      const t = d.lastElementChild;
      // a mark under the one on show stays unnamed: its name would read as the name of the photo shown
      if (d === on || on && Math.hypot(d.x - on.x, d.y - on.y) < 24) { t.hidden = true; continue; }
      if (!d.w) { t.hidden = false; d.w = t.offsetWidth; }
      const right = [d.x + 10, d.y - 13, d.x + 10 + d.w, d.y + 13], left = [d.x - 10 - d.w, d.y - 13, d.x - 10, d.y + 13];
      const box = fits(right) ? right : fits(left) ? left : null;
      t.hidden = !box; d.classList.toggle('left', box === left);
      if (box) taken.push(box);
    }
  }
  function drawPrints() {
    const all = onMap(), ps = byTime(all.filter(inSeason)), { esc } = A;
    withKyoto = ps.some(p => areaAt(p, A.label(p)) === 'kyoto');
    for (const b of $('pmseasons').children) b.disabled = !!A.filterName() && b.dataset.s !== 'all' && !all.some(p => seasonOf(p) === b.dataset.s);
    const here = Object.keys(AREAS).map(a => {
      const l = ps.filter(p => areaOf(p) === a), own = AREAS[a].photo[season];
      return l.length && { a, n: l.length, own, p: l.find(p => p.id === own) || l.find(p => p.ar < 1) || l[0] };
    }).filter(Boolean);
    unpeek();
    $('pmlines').innerHTML = here.map(({ a }) => `<line id="pml-${a}"/>`).join('');
    $('pmpoints').innerHTML = here.map(({ a }) => `<i id="pmp-${a}"></i>`).join('');
    $('pmprints').innerHTML = here.map(({ a, n, own, p }) => `<button type="button" class="pm-print" data-a="${a}" data-id="${esc(p.id)}" aria-label="${esc(AREAS[a].name)}, ${n} photo${n === 1 ? '' : 's'}">`
      + `<img loading="lazy" decoding="async" src="${p.id === own && !p.sample ? `gallery/print/${esc(p.id)}.webp` : esc(p.turl)}" alt="" style="background:${esc(p.sw)}"><span>${esc(AREAS[a].name)}</span></button>`).join('');
  }
  /* ---------- a photo on the map, enlarged ---------- */
  const peek = $('pmpeek');
  let peeked = null;
  function unpeek() {
    if (!peeked) return;
    peeked.classList.remove('on');
    for (const id of ['pml-', 'pmp-']) $(id + peeked.dataset.a)?.classList.remove('on');
    peeked = null; peek.classList.remove('open'); section.classList.remove('peeking');
  }
  function enlarge(b, touch) {
    if (b === peeked || mode !== 'home') return;
    unpeek();
    const { at, print: slot } = AREAS[b.dataset.a], p = A.photos().find(q => q.id === b.dataset.id), w = map.clientWidth, img = peek.querySelector('img');
    // over its small photo, but whole: inside the map, and clear of the bars at the top and foot of the screen
    const m = map.getBoundingClientRect(), wide = innerWidth >= 900, side = wide ? 300 : Math.min(230, w * 0.62), ar = Math.min(Math.max(p.ar || 1.5, 0.56), 1.8);
    const top = Math.max(8, 8 - m.top + (wide ? 56 : 0)), foot = Math.min(map.clientHeight, innerHeight - m.top - (wide ? 0 : 76)) - 8;
    let pw = Math.min(ar < 1 ? side * Math.sqrt(ar / 0.75) * (wide ? 0.9 : 1) : side * (wide ? 1.2 : 1.12), Math.max(120, foot - top - 114) * ar), ph = pw / ar;
    peek.style.width = pw + 'px';
    img.style.aspectRatio = ar;
    img.style.background = `${p.sw} url("${b.firstChild.currentSrc || b.firstChild.src}") center/cover`;   // the small one, until the large one is here
    img.src = p.turl; img.srcset = p.murl ? `${p.turl} 400w, ${p.murl} 800w` : ''; img.sizes = Math.round(pw) + 'px';
    const [name, more] = peek.querySelector('span').children;
    name.textContent = A.label(p);
    const all = onMap().filter(q => inSeason(q) && areaOf(q) === b.dataset.a).length;
    more.textContent = all > 1 ? `${touch ? 'Tap' : 'Click'} for ${all} photos` : '';
    let h = peek.offsetHeight;
    if (h > foot - top) { pw = Math.max(110, pw - (h - foot + top + 24) * ar); ph = pw / ar; peek.style.width = pw + 'px'; h = peek.offsetHeight; }   // a long name on a small phone
    const v = view, px = ([x, y]) => [(x - v.x) * v.k + w / 2, (y - v.y) * v.k + map.clientHeight / 2];
    const [bx, by] = px(slot), [ax, ay] = px(at);
    const clamp = (x, a, z) => Math.max(a, Math.min(z, x));
    // clear of the finger holding it, above or below, where there is room
    const over = by - h - 34, under = by + 40;
    const below = over < top && under + h <= foot;
    const y = clamp(!touch ? by - ph / 2 : below ? under : over, top, Math.max(top, foot - h));
    peek.classList.toggle('name-first', !!touch && !below);           // the finger is at its foot, so the name goes on top
    let x = clamp(bx - pw / 2, 10, w - pw - 10);
    if (ax > x - 14 && ax < x + pw + 14 && ay > y - 14 && ay < y + h + 14) {   // step aside to leave the place itself in view, where there is room
      const aside = bx > ax ? ax + 16 : ax - 16 - pw;
      if (aside >= 10 && aside <= w - pw - 10 && Math.abs(aside + pw / 2 - bx) < pw / 2 + 20) x = aside;
    }
    peek.style.left = x + 'px'; peek.style.top = y + 'px';
    peek.style.transformOrigin = `${bx - x}px ${by - y}px`;
    peek.style.setProperty('--from', (HOME.print * v.k / pw).toFixed(3));
    peek.style.transition = 'none'; peek.classList.remove('open'); void peek.offsetWidth; peek.style.transition = '';             // start again from the small photo
    peeked = b; b.classList.add('on'); peek.classList.add('open'); section.classList.add('peeking');
    for (const id of ['pml-', 'pmp-']) $(id + b.dataset.a).classList.add('on');
  }
  function paper(s) {                     // the colours of a season, and its character lit
    section.dataset.season = s;
    for (const b of $('pmseasons').children) b.setAttribute('aria-pressed', String(b.dataset.s === s));
  }
  function filterTag() {
    const n = A.filterName(), b = $('pmfilter');
    b.hidden = !n;
    b.textContent = n ? `${n} only ×` : '';
    b.setAttribute('aria-label', n ? `Showing ${n} only. Show every mood` : '');
  }

  /* ---------- the strip and its photo ---------- */
  function openList(m, l, first) {
    const { esc } = A;
    unpeek(); mode = m; list = l; shown = null;
    if (m !== 'replay') endReplay();
    const at = new Map();                 // one mark per place
    for (const p of list) if (placed(p)) { const k = short(p) + p.lat.toFixed(2) + p.lon.toFixed(2); if (!at.has(k)) at.set(k, { p, ids: [] }); at.get(k).ids.push(p.id); }
    dots.innerHTML = [...at.values()].map(({ p, ids }) => `<button type="button" class="pm-dot" data-ids="${esc(ids.join(' '))}" data-x="${X(p.lon).toFixed(2)}" data-y="${Y(p.lat).toFixed(2)}" aria-label="${esc(short(p))}"><i></i><span>${esc(short(p))}</span></button>`).join('');
    strip.innerHTML = list.map(p => {
      const ar = Math.min(Math.max(p.ar || 1.5, 0.56), 2);
      return `<button type="button" data-id="${esc(p.id)}" style="--ar:${ar.toFixed(3)};background:${esc(p.sw || '#888')}" aria-label="Open ${esc(A.label(p))} full screen">`
        + `<img loading="lazy" decoding="async" src="${esc(p.murl || p.turl || p.url)}"${p.murl ? ` srcset="${esc(p.turl)} 400w, ${esc(p.murl)} 800w" sizes="${Math.round(220 * ar)}px"` : ''} alt=""></button>`;
    }).join('');
    section.classList.add('near');
    section.classList.toggle('replaying', m === 'replay');
    show(first || list[0], 800);
    scrollTo(shown.id, false);
  }
  function show(p, ms = 450) {
    if (!p || p === shown) return;
    shown = p;
    for (const b of strip.children) b.classList.toggle('on', b.dataset.id === p.id);
    for (const d of dots.children) d.classList.toggle('on', d.dataset.ids.split(' ').includes(p.id));
    const i = list.indexOf(p), [place, small] = $('pmcap').children;
    const date = p.time != null && !p.timeGuess ? new Date(p.time + JST).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
    place.textContent = A.label(p);
    small.textContent = [date, mode === 'replay' ? `day ${i + 1} of ${A.nf(list.length)}` : list.length > 1 && `${A.nf(i + 1)} of ${A.nf(list.length)}`, !placed(p) && 'not on the map'].filter(Boolean).join(', ');
    if (mode === 'replay') { $('day').value = i; paper(seasonOf(p)); route(i); }
    if (A.selected() !== p.id) A.select(p.id);
    glide(viewOf(p), ms);
  }
  function scrollTo(id, smooth = true) {
    const b = [...strip.children].find(x => x.dataset.id === id);
    if (!b) return;
    smooth = smooth && !calm();
    holdUntil = performance.now() + (smooth ? 700 : 80);              // our own scrolling is not a swipe
    strip.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - strip.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' });
  }
  const pick = id => { show(list.find(p => p.id === id)); scrollTo(id); };
  const openArea = (a, id) => {
    const l = byTime(onMap().filter(p => inSeason(p) && areaOf(p) === a));
    if (!l.length) return home();
    area = a;
    openList('area', l, l.find(p => p.id === (id || AREAS[a].photo[season])) || l.find(p => p.ar < 1));
  };
  function home() {
    mode = 'home'; area = null; list = []; shown = null; endReplay();
    section.classList.remove('near', 'replaying');
    paper(season); drawPrints(); filterTag();
    glide(homeView(), 650);
  }
  function setSeason(s) {
    const was = mode === 'area' ? area : null;
    season = s;
    paper(s); drawPrints(); filterTag();
    if (was && onMap().some(p => inSeason(p) && areaOf(p) === was)) openArea(was); else home();
  }

  /* ---------- trip replay: one photo a day ---------- */
  function route(n) {                     // the line breaks where more than 2 days pass between photos
    let d = '', last = null;
    for (const p of list.slice(0, n + 1)) {
      const [x, y] = xy(p);
      d += (last == null || p.time - last > 2 * DAY ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1); last = p.time;
    }
    for (const r of section.querySelectorAll('.route')) r.setAttribute('d', d);
  }
  function stop() { clearInterval(timer); timer = 0; $('play').textContent = mode === 'replay' ? 'Continue' : 'Replay my trips'; }
  function endReplay() { stop(); for (const r of section.querySelectorAll('.route')) r.removeAttribute('d'); $('day').hidden = true; }
  function play() {
    if (timer) return stop();
    if (mode !== 'replay') {
      season = 'all'; A.clearSearch();
      const l = daysOf(); if (l.length < 2) return;
      $('day').max = l.length - 1; $('day').hidden = false;
      openList('replay', l, l[0]);
    } else if (shown === list.at(-1)) pick(list[0].id);
    const r = map.getBoundingClientRect();   // the map must be on screen: replay stops when it scrolls away
    if (r.bottom < r.height * .6 || r.top > innerHeight - r.height * .6) map.scrollIntoView({ block: 'center' });
    $('play').textContent = 'Pause';
    timer = setInterval(() => { const n = list[list.indexOf(shown) + 1]; if (n) pick(n.id); else home(); }, 1500);
  }
  function daysOf() { const m = new Map(); for (const p of byTime(onMap())) if (p.time != null) m.set(dayOf(p.time), p); return [...m.values()]; }

  /* ---------- taps, swipes and keys ---------- */
  let ticking = 0;
  strip.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = requestAnimationFrame(() => {
      ticking = 0;
      if (mode === 'home' || performance.now() < holdUntil) return;
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      let best = null, gap = Infinity;
      for (const b of strip.children) { const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = b; } }
      if (best) show(list.find(p => p.id === best.dataset.id));
    });
  }, { passive: true });
  const taken = () => { holdUntil = 0; if (timer) stop(); };           // the visitor takes over
  strip.addEventListener('pointerdown', taken);
  strip.addEventListener('wheel', taken, { passive: true });
  strip.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.id === shown?.id) A.openLb(shown.id, list); else pick(b.dataset.id);
  });
  dots.addEventListener('click', e => { const d = e.target.closest('.pm-dot'); if (d) { taken(); pick(d.dataset.ids.split(' ')[0]); } });
  $('pmprints').addEventListener('click', e => {
    const b = e.target.closest('.pm-print');
    if (b && !held) { navigator.vibrate?.(8); window.track?.('map-' + b.dataset.a); openArea(b.dataset.a); }
    held = false;
  });
  // press and hold: the photo is large for as long as it is held; a quick tap opens the area (above)
  const prints = $('pmprints');
  let hold = 0, held = false, since = 0;
  const release = () => { clearTimeout(hold); hold = 0; unpeek(); };
  prints.addEventListener('pointerdown', e => {
    const b = e.target.closest('.pm-print');
    release(); held = false;
    if (!b || !e.isPrimary || e.button) return;
    const touch = e.pointerType !== 'mouse';
    since = performance.now();
    hold = setTimeout(() => { hold = 0; navigator.vibrate?.(8); window.track?.('map-enlarge'); enlarge(b, touch); }, 180);
  });
  addEventListener('pointerup', () => { held = !!peeked && performance.now() - since > 300; release(); setTimeout(() => { held = false; }, 60); });   // a slightly slow tap is still a tap
  addEventListener('pointercancel', release);                          // the finger scrolls the page
  addEventListener('blur', release);
  prints.addEventListener('touchmove', e => { if (peeked) e.preventDefault(); }, { passive: false });   // a held photo stays put
  prints.addEventListener('contextmenu', e => { if (hold || peeked) e.preventDefault(); });
  prints.addEventListener('dragstart', e => e.preventDefault());
  $('pmseasons').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    window.track?.('map-' + b.dataset.s);
    if (mode === 'search') { season = b.dataset.s; A.clearSearch(); home(); }
    else if (mode === 'replay') { season = b.dataset.s; home(); }
    else setSeason(b.dataset.s);
  });
  $('pmback').addEventListener('click', () => { if (mode === 'search') A.clearSearch(); home(); });
  $('pmfilter').addEventListener('click', () => A.clearFilter());
  $('play').addEventListener('click', () => { if (!timer) window.track?.('map-replay'); play(); });
  $('day').addEventListener('input', e => { const v = +e.target.value; taken(); if (list[v]) { show(list[v]); scrollTo(list[v].id, false); } });
  addEventListener('keydown', e => {
    if (mode === 'home' || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea')) return;
    const r = map.getBoundingClientRect();
    if (r.bottom < 100 || r.top > innerHeight - 100) return;
    if (e.key === 'Escape') { if (mode === 'search') A.clearSearch(); return home(); }
    const n = list[list.indexOf(shown) + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : NaN)];
    if (n) { e.preventDefault(); taken(); pick(n.id); }
  });
  // the atlas tool: a click on the map places the photo chosen
  $('pmsvg').addEventListener('click', e => {
    if (!A.placing()) return;
    const r = map.getBoundingClientRect();
    A.place(LAT((e.clientY - r.top - r.height / 2) / view.k + view.y), LON((e.clientX - r.left - r.width / 2) / view.k + view.x));
  });

  /* ---------- start ---------- */
  let width = 0;
  new ResizeObserver(() => {
    if (!map.clientWidth) return;
    unpeek();
    cancelAnimationFrame(frame); frame = 0; view = resting(); paint();
    if (shown && map.clientWidth !== width) scrollTo(shown.id, false);
    width = map.clientWidth;
  }).observe(map);
  document.fonts?.ready.then(() => { for (const d of dots.children) d.w = 0; paint(); });
  // the outline is a file of its own, fetched when the map is a few screens away
  const near = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    near.disconnect();
    import('./outline.js').then(o => { const [land, pref] = $('pmland').children; land.setAttribute('d', o.COAST); pref.setAttribute('d', o.PREFECTURES); }).catch(console.error);
  }, { rootMargin: '1500px 0px' });
  near.observe(section);
  new IntersectionObserver(es => { if (timer && !es.at(-1).isIntersecting) stop(); }).observe(map);
  paper(season);

  return {
    /** The photos or the filters changed. */
    refresh() {
      const l = onMap();
      $('play').disabled = daysOf().length < 2;
      if (l.length && !l.some(inSeason)) season = 'all';              // nothing in this season: show the year
      if (mode === 'search') return filterTag();
      if (mode === 'area' && l.some(p => inSeason(p) && areaOf(p) === area)) { filterTag(); drawPrints(); paper(season); openArea(area, shown?.id); } else home();
    },
    /** Show what a place search found, with or without a known place; null ends the search. */
    search(l) {
      if (l?.length) { season = 'all'; paper('all'); openList('search', byTime(l), l.find(placed)); }
      else if (mode === 'search') home();
    },
    /** Another part of the page chose a photo: follow it if it is in the strip. */
    follow(id) { const p = mode !== 'home' && list.find(q => q.id === id); if (p && p !== shown) { stop(); show(p); scrollTo(id, false); } },
    /** Go to a photo on the map. False when its place isn't known. */
    goTo(id) {
      const p = A.photos().find(q => q.id === id);
      if (!placed(p) || !A.inFilter(p)) return false;
      if (!inSeason(p)) season = 'all';
      paper(season); drawPrints(); openArea(areaOf(p), id);
      section.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      return true;
    },
  };
}
