// Slideshow at the top of the page (the photo atlas follows below).
// Wrapped in a function so its names never clash with the atlas script.
// Started by app/components/Behaviour.tsx once React has taken over the page.
export function start() {
(() => {
const hero = document.getElementById('hero');
// Swipe through the seasons. A tap brings up the menu: the other seasons, Story, Share, Play and Map.
// Photos load on demand, one at a time: the one on screen first, then the next one, then its other neighbours.
const year = document.getElementById('year');
const tabs = [...hero.querySelectorAll('.seasons a')];
const slides = window.__pnl.S();   // in the order they play, from the season it is now (Slideshow.tsx)
const photos = slides.filter(s => !s.classList.contains('end'));
const endCard = year.querySelector('.slide.end');
const follow = hero.querySelector('.follow');
const live = document.getElementById('live');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastIndex = -1;

tabs.forEach(t => {
  t.classList.toggle('off', !photos.some(s => s.dataset.season === t.dataset.season));
});

function load(slide) {
  if (!slide || slide.dataset.loaded) return;
  slide.dataset.loaded = '1';
  if (slide !== endCard) window.__pnl.F(slide);   // the last page is blank paper until its photo arrives
  const img = slide.querySelector('img');
  slide.querySelectorAll('source').forEach(s => { s.srcset = s.dataset.srcset; });
  img.addEventListener('load', () => {
    img.classList.add('in');
    slide.style.setProperty('--photo', `url("${img.currentSrc}")`);
  }, { once: true });
  img.addEventListener('error', function fail() {
    // no AVIF copy yet (tools/avif.py not run): drop the AVIF sources and use the JPEG
    if (/\.avif$/.test(img.currentSrc) && slide.querySelector('source[type="image/avif"]')) {
      slide.querySelectorAll('source[type="image/avif"]').forEach(s => s.remove());
      img.src = img.dataset.src + '#jpg';
      return;
    }
    img.removeEventListener('error', fail);
    if (slide !== endCard) slide.remove();
  });
  img.src = img.dataset.src;
}

// photos/spring/1-skytree-sakura.jpg -> spring-1-skytree-sakura (the name of its share page)
function slug(s) { return (s.querySelector('img')?.dataset.src || '').replace(/^photos\//, '').replace(/\.jpg$/, '').replace('/', '-'); }
const index = () => Math.min(slides.length - 1, Math.max(0, Math.round(year.scrollLeft / year.clientWidth)));
function go(i, smooth = !reduce) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  // wide screens: the other season's panel opens on its own photo, so the slideshow underneath is put in place at once
  const season = slides[i].dataset.season || slides[i].dataset.next;
  if (hero.classList.contains('pnl') && season && season !== hero.querySelector('.pn.on')?.dataset.season) { window.__pnl.L(i); smooth = false; }
  if (hero.classList.contains('pnl') && Math.abs(i - index()) > 1) smooth = false;   // no rushing past the seasons in between
  year.scrollTo({ left: i * year.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
}

// Loads photos one after the other, so the next one is never held up by the ones after it. The rest of the
// page's photos wait: the first Explore cards for the first two (explore.js listens for 'cover-next'), the
// others for all of them ('cover-done', also in seasons.js).
let turn = 0;
function loadInTurn(list) {
  const mine = ++turn;
  const tell = (flag, name) => { if (!window[flag]) { window[flag] = true; dispatchEvent(new Event(name)); } };
  const step = k => {
    if (mine !== turn) return;            // moved on to another photo meanwhile
    if (k === 2) tell('coverNext', 'cover-next');
    if (k >= list.length) { tell('coverDone', 'cover-done'); return; }
    const s = list[k], im = s?.querySelector('img');
    load(s);
    if (!im || im.complete) { step(k + 1); return; }
    const on = () => { im.removeEventListener('load', on); im.removeEventListener('error', on); step(k + 1); };
    im.addEventListener('load', on);
    im.addEventListener('error', on);
  };
  step(0);
}

let liveSlide = null, asked = false;
function update() {
  const i = index(), s = slides[i];
  if (!s) return;
  // the photo on screen slowly zooms and pans (style.css); its neighbours keep where they got to,
  // so nothing jumps mid-swipe, and photos further away reset to move again next time
  if (s !== liveSlide) {
    liveSlide = s;
    slides.forEach((x, n) => { if (Math.abs(n - i) > 1) x.classList.remove('live'); });
    s.classList.add('live');
    // after the last slide the slideshow goes back to the first, so "next" wraps around
    loadInTurn([s, slides[(i + 1) % slides.length], slides[i - 1], slides[(i + 2) % slides.length]]);
  }
  const atEnd = s === endCard;
  document.body.classList.toggle('at-end', atEnd);
  follow.dataset.where = atEnd ? 'end-card' : 'slideshow';
  if (atEnd) {
    setOpen(false);
    // the first time round, Follow moves once, after the photo has come up
    if (!asked) { asked = true; setTimeout(() => { if (document.body.classList.contains('at-end')) nudge(); }, 1500); }
    tabs.forEach(t => t.removeAttribute('aria-current'));
    if (i !== lastIndex) { live.textContent = [...endCard.querySelectorAll('.cap p')].map(p => p.textContent).join('. '); lastIndex = i; }
    return;
  }
  fitMenu(s);
  const group = slides.filter(x => x.dataset.season === s.dataset.season);
  const k = group.indexOf(s);
  tabs.forEach(t => {
    const on = t.dataset.season === s.dataset.season;
    on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    // the menu lists the other seasons in the order they come after this one
    t.style.order = (tabs.indexOf(t) - tabs.findIndex(x => x.dataset.season === s.dataset.season) + tabs.length) % tabs.length;
  });
  if (i !== lastIndex) {
    if (lastIndex !== -1) live.textContent = `${s.dataset.season[0].toUpperCase() + s.dataset.season.slice(1)}${group.length > 1 ? `, ${k + 1} of ${group.length}` : ''}: ${s.querySelector('.cap').textContent}`;
    lastIndex = i;
  }
}
year.addEventListener('scroll', update, { passive: true });

// The menu. While it is open the photo is dimmed and the slideshow waits.
let open = false;
function setOpen(on) {
  if (on === open) return;
  open = on;
  hero.classList.toggle('open', on);
  if (on) fitMenu(slides[index()]);
}
// the buttons sit just above the caption, however many lines it takes
function fitMenu(s) {
  const cap = s?.querySelector('.cap');
  if (cap) hero.style.setProperty('--cap-h', cap.offsetHeight + 'px');
}
const MENU = '.acts, .seasons';
hero.addEventListener('focusin', e => { if (e.target.closest(MENU) && e.target.matches(':focus-visible')) setOpen(true); });
hero.addEventListener('focusout', e => { if (e.target.closest(MENU) && e.relatedTarget && !e.relatedTarget.closest(MENU)) setOpen(false); });
// With a mouse the buttons simply show while it moves, without dimming or stopping anything.
let peekTimer = 0;
hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  hero.classList.add('stirred');
  clearTimeout(peekTimer);
  if (!e.target.closest(MENU)) peekTimer = setTimeout(() => hero.classList.remove('stirred'), 2500);
});
hero.addEventListener('pointerleave', () => { clearTimeout(peekTimer); hero.classList.remove('stirred'); });

// Touch and hold (or hold the mouse button) hides the text so the photo is clear.
let holdTimer = 0, held = false;
function holdStart(e) {
  if (!hero.contains(e.target) || e.target.closest('a, .seasons, .acts, .follow, .again') || document.body.classList.contains('at-end')) return;
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => { held = true; document.body.classList.add('clean'); }, 380);
}
function holdEnd() {
  clearTimeout(holdTimer);
  if (held) setTimeout(() => { held = false; }, 0);   // let the click after a hold be ignored
  document.body.classList.remove('clean');
}
addEventListener('pointerdown', holdStart);
['pointerup', 'pointercancel', 'blur'].forEach(ev => addEventListener(ev, holdEnd));
year.addEventListener('scroll', () => clearTimeout(holdTimer), { passive: true });
hero.addEventListener('contextmenu', e => { if (held || document.body.classList.contains('clean')) e.preventDefault(); });

// Touch: a tap opens or closes the menu; a quick second tap is a like, so a single tap waits a moment.
// Mouse: a click on the left third of the photo goes back, anywhere else goes forward.
const touchUI = matchMedia('(hover: none)').matches;
let tapTimer = 0, lastTap = 0, liked = false;
year.addEventListener('click', e => {
  if (held || e.target.closest('a, button')) return;
  // some Android phones say they have a mouse, so ask the click itself first
  const touch = e.pointerType ? e.pointerType !== 'mouse' : touchUI;
  const box = year.getBoundingClientRect(), now = performance.now(), dir = e.clientX - box.left < box.width / 3 ? -1 : 1;
  if (touch && now - lastTap < 320) { clearTimeout(tapTimer); lastTap = 0; like(e); return; }
  lastTap = now;
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => {
    if (!touch) go(index() + dir);
    else if (slides[index()] !== endCard) setOpen(!open);
  }, touch ? 260 : 0);
});
function nudge() { follow.classList.remove('nudge'); void follow.offsetWidth; follow.classList.add('nudge'); }
function like(e) {
  if (slides[index()] === endCard) return;
  const h = document.createElement('span');
  h.className = 'heart';
  h.style.left = e.clientX + 'px';
  h.style.top = (e.clientY - hero.getBoundingClientRect().top) + 'px';
  hero.appendChild(h);
  setTimeout(() => h.remove(), 1000);
  navigator.vibrate?.(12);
  window.track?.('like');
  nudge();
  elapsed = 0;                       // give a liked photo its full time again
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

// Share: the phone's own share sheet, or copy the link where there isn't one.
hero.querySelector('.share').addEventListener('click', async e => {
  e.stopPropagation();
  const s = slides[index()], cap = s.querySelector('.cap')?.textContent;
  const url = s === endCard ? new URL('./', location.href).href : new URL('p/' + slug(s) + '/', location.href).href;
  window.track?.('share-slideshow');
  const data = { title: 'Lim Kar Hong · Japan, season by season', text: cap ? cap + ', photographed by @lim.karhong' : 'Japan, season by season, by @lim.karhong', url };
  if (navigator.share) { try { await navigator.share(data); } catch (err) {} return; }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (err) { toast('Copy the address bar to share this page'); }
});
// Story: a 9:16 image of this photo with its caption and @lim.karhong (made in extras.js).
hero.querySelector('.story').addEventListener('click', e => {
  e.stopPropagation();
  const s = slides[index()];
  if (s === endCard || !window.storyShare) return;
  const img = s.querySelector('img'), season = s.dataset.season;
  window.storyShare({ src: img.currentSrc || img.src, title: s.querySelector('.cap')?.textContent || '',
    sub: season[0].toUpperCase() + season.slice(1) + ' in Japan', name: slug(s), from: 'slideshow', button: e.currentTarget });
});
hero.querySelector('.prev').addEventListener('click', () => { if (!held) go(index() - 1); });
hero.querySelector('.next').addEventListener('click', () => { if (!held) go(index() + 1); });
endCard.querySelector('.again').addEventListener('click', () => go(0));
tabs.forEach(t => t.addEventListener('click', e => {
  e.preventDefault();
  navigator.vibrate?.(8);
  setOpen(false);
  go(slides.findIndex(s => s.dataset.season === t.dataset.season));
}));
addEventListener('keydown', e => {
  if (!inView || document.querySelector('dialog[open]') || e.target.closest('input, textarea, select')) return;
  if (e.key === 'Escape') setOpen(false);
  if (e.key === 'ArrowRight') go(index() + 1);
  if (e.key === 'ArrowLeft') go(index() - 1);
});
// Vertical scrolling moves down the page to the map; sideways trackpad swipes still move photos.
addEventListener('resize', () => go(lastIndex < 0 ? 0 : lastIndex, false));

// Open on the season it is now in Japan (spring Mar–May, summer Jun–Aug,
// autumn Sep–Nov, winter Dec–Feb), loading that photo before any other.
const now = ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
// A link ending in #s-<season>-<photo> (from a shared photo page) opens on that photo.
const fromLink = /^#s-([a-z0-9-]+)$/.exec(location.hash);
const linked = fromLink ? slides.findIndex(s => slug(s) === fromLink[1]) : -1;
const start = linked >= 0 ? linked : Math.max(0, slides.findIndex(s => s.dataset.season === now));
// The last page: the next big moment of Japan's year (app/data/next.ts), its photo, its season's ink and paper, and the days until then.
(() => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let next = null;
  for (const n of JSON.parse(endCard.dataset.soon)) for (const y of [0, 1]) {
    const days = Math.round((new Date(today.getFullYear() + y, n.at[0] - 1, n.at[1]) - today) / 864e5);
    if (days >= 0 && (!next || days < next.days)) next = { ...n, days };
  }
  const img = endCard.querySelector('img'), a = endCard.querySelector('.end-when a');
  endCard.dataset.next = next.season;
  endCard.style.setProperty('--ct', next.text); endCard.style.setProperty('--cs', next.shade);
  endCard.querySelector('source').dataset.srcset = `gallery/full/${next.photo}.avif`;
  img.dataset.src = `gallery/full/${next.photo}.jpg`;
  img.alt = next.alt;
  if (next.pos) img.style.objectPosition = next.pos;
  a.href = next.href;
  a.textContent = next.name + (next.days < 2 ? ', any day now' : ` in about ${next.days} days`);
  const first = slides[0].dataset.season;
  if (first !== next.season) endCard.querySelector('.again').textContent = 'Back to ' + first;
})();
load(slides[start]);
slides[start].querySelector('img').fetchPriority = 'high';
go(start, false);
update();

// ---- Slideshow: each photo plays for a few seconds, like Instagram Stories ----
// Pauses while held, while the tab is hidden, or when the pause button is used.
// Tapping or swiping just moves on and restarts the clock for that photo.
const PHOTO_MS = 2000, END_MS = 7000;
// Only play while at least a third of the slideshow is on screen.
let inView = true;
new IntersectionObserver(([en]) => { inView = en.intersectionRatio > 0.33; document.body.classList.toggle('past-hero', en.intersectionRatio < 0.1 && en.boundingClientRect.top < 0); }, { threshold: [0, 0.1, 0.33, 0.66, 1] }).observe(hero);
const playBtn = hero.querySelector('.play');
let paused = reduce || linked >= 0;  // less motion asked for, or opened from a shared photo: start paused
let elapsed = 0, shownIndex = -1, lastTick = performance.now();

function setPaused(p) {
  paused = p;
  playBtn.classList.toggle('paused', p);
  playBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
  const l = playBtn.querySelector('.ilbl'); if (l) l.textContent = p ? 'Play' : 'Pause';
}
setPaused(paused);
playBtn.addEventListener('click', e => { e.stopPropagation(); setPaused(!paused); if (!paused) setOpen(false); });

function ready(s) {                  // don't count time until the photo is actually showing
  return s === endCard || !s.isConnected || !!s.querySelector('img.in');   // (a photo that failed is taken out of the page)
}
function tick(now) {
  const dt = Math.min(now - lastTick, 100); lastTick = now;
  const i = index(), s = slides[i];
  if (i !== shownIndex) { shownIndex = i; elapsed = 0; }
  const running = !paused && !open && inView && !document.hidden && !document.body.classList.contains('clean') && ready(s);
  if (running) elapsed += dt;
  const limit = s === endCard ? END_MS : PHOTO_MS;
  // on a slow connection, stay on this photo until the next one has arrived
  if (elapsed >= limit && ready(slides[(i + 1) % slides.length])) { elapsed = 0; i + 1 < slides.length ? go(i + 1) : go(0, false); }   // after the end card, jump back to the first photo
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// First visit only: a short hint once the first photo is showing.
function hintOnce() {
  try {
    if (localStorage.getItem('seen-menu-hint')) return;
    localStorage.setItem('seen-menu-hint', '1');
    const hint = hero.querySelector('.hint');
    setTimeout(() => hint.classList.add('show'), 600);
    setTimeout(() => hint.classList.remove('show'), 3400);
  } catch (e) {}
}
const firstImg = slides[start].querySelector('img');
firstImg.complete && firstImg.naturalWidth ? hintOnce() : firstImg.addEventListener('load', hintOnce, { once: true });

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
