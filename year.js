// Swipe or tap through every photo. The season row shows where you are.
// Photos load on demand: the one on screen first, then its neighbours.
const year = document.getElementById('year');
const tabs = [...document.querySelectorAll('.seasons a')];
const slides = [...year.querySelectorAll('.slide')];
const live = document.getElementById('live');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastIndex = -1;

tabs.forEach(t => {
  t.insertAdjacentHTML('beforeend', '<span class="count"><i></i></span>');
  t.classList.toggle('off', !slides.some(s => s.dataset.season === t.dataset.season));
});

function load(slide) {
  if (!slide || slide.dataset.loaded) return;
  slide.dataset.loaded = '1';
  const src = slide.querySelector('source'), img = slide.querySelector('img');
  if (src) src.srcset = src.dataset.srcset;
  img.addEventListener('load', () => {
    img.classList.add('in');
    slide.style.setProperty('--photo', `url("${img.currentSrc}")`);
  }, { once: true });
  img.addEventListener('error', () => slide.remove(), { once: true });
  img.src = img.dataset.src;
}

const index = () => Math.min(slides.length - 1, Math.max(0, Math.round(year.scrollLeft / year.clientWidth)));
function go(i, smooth = !reduce) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  year.scrollTo({ left: i * year.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
}

function update() {
  const i = index(), s = slides[i];
  if (!s) return;
  [i, i + 1, i - 1, i + 2].forEach(n => load(slides[n]));
  const group = slides.filter(x => x.dataset.season === s.dataset.season);
  const k = group.indexOf(s);
  tabs.forEach(t => {
    const on = t.dataset.season === s.dataset.season;
    on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    if (on) { const bar = t.querySelector('.count i'); bar.style.left = (k / group.length * 100) + '%'; bar.style.width = (100 / group.length) + '%'; }
  });
  if (i !== lastIndex) {
    if (lastIndex !== -1) live.textContent = `${s.dataset.season[0].toUpperCase() + s.dataset.season.slice(1)}, ${k + 1} of ${group.length}: ${s.querySelector('.cap').textContent}`;
    lastIndex = i;
  }
}
year.addEventListener('scroll', update, { passive: true });

// Touch: tap the left third to go back, anywhere else on the photo to go forward.
year.addEventListener('click', e => {
  go(index() + (e.clientX < innerWidth / 3 ? -1 : 1));
});
document.querySelector('.prev').addEventListener('click', () => go(index() - 1));
document.querySelector('.next').addEventListener('click', () => go(index() + 1));
tabs.forEach(t => t.addEventListener('click', e => {
  e.preventDefault();
  go(slides.findIndex(s => s.dataset.season === t.dataset.season));
}));
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') go(index() + 1);
  if (e.key === 'ArrowLeft') go(index() - 1);
});
// Mouse wheel on a computer moves one photo at a time.
let wheelLock = 0;
addEventListener('wheel', e => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;   // let trackpads swipe sideways
  e.preventDefault();
  if (Date.now() < wheelLock) return;
  wheelLock = Date.now() + 600;
  go(index() + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });
addEventListener('resize', () => go(lastIndex < 0 ? 0 : lastIndex, false));

// Open on the season it is now in Japan (spring Mar–May, summer Jun–Aug,
// autumn Sep–Nov, winter Dec–Feb), loading that photo before any other.
const now = ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
const start = Math.max(0, slides.findIndex(s => s.dataset.season === now));
load(slides[start]);
slides[start].querySelector('img').fetchPriority = 'high';
go(start, false);
update();

// The tagline fades once the visitor starts browsing.
const tagline = document.querySelector('.tagline');
year.addEventListener('scroll', () => { if (index() !== start) tagline.style.opacity = 0; }, { passive: true, once: false });

// First visit only: once the first photo is showing, a gentle nudge and hint
// so people know there is more to see.
let hintTimers = [];
function cancelHint() {
  hintTimers.forEach(clearTimeout); hintTimers = [];
  year.style.scrollSnapType = '';
  document.querySelector('.hint').classList.remove('show');
  try { localStorage.setItem('seen-hint', '1'); } catch (e) {}   // they've found their way around
}
['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, cancelHint, { passive: true, capture: true }));
function hintOnce() {
  try {
    if (localStorage.getItem('seen-hint') || reduce) return;
    hintTimers.push(setTimeout(() => {
      if (index() !== start) return;
      const hint = document.querySelector('.hint');
      hint.classList.add('show');
      // peek at the next photo, then settle back
      const x = year.scrollLeft;
      year.style.scrollSnapType = 'none';
      year.scrollTo({ left: x + 70, behavior: 'smooth' });
      hintTimers.push(setTimeout(() => year.scrollTo({ left: x, behavior: 'smooth' }), 650));
      hintTimers.push(setTimeout(() => { year.style.scrollSnapType = ''; }, 1300));
      hintTimers.push(setTimeout(() => hint.classList.remove('show'), 2200));
      localStorage.setItem('seen-hint', '1');
    }, 1200));
  } catch (e) {}
}
const firstImg = slides[start].querySelector('img');
firstImg.complete && firstImg.naturalWidth ? hintOnce() : firstImg.addEventListener('load', hintOnce, { once: true });
