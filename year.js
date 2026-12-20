// Swipe through every photo; the season row shows which season you're in,
// with a thin bar showing where you are within that season.
const year = document.getElementById('year');
const tabs = [...document.querySelectorAll('.seasons a')];
const all = [...year.querySelectorAll('.slide')];
let shown = [];

tabs.forEach(t => t.insertAdjacentHTML('beforeend', '<span class="count"><i></i></span>'));

function refresh() {
  shown = all.filter(s => !s.classList.contains('empty'));
  tabs.forEach(t => t.classList.toggle('off', !shown.some(s => s.dataset.season === t.dataset.season)));
  mark();
}
function current() { return shown[Math.min(shown.length - 1, Math.max(0, Math.round(year.scrollLeft / year.clientWidth)))]; }
function mark() {
  const s = current(); if (!s) return;
  const group = shown.filter(x => x.dataset.season === s.dataset.season);
  const i = group.indexOf(s);
  tabs.forEach(t => {
    const on = t.dataset.season === s.dataset.season;
    on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    if (on) { const bar = t.querySelector('.count i'); bar.style.left = (i / group.length * 100) + '%'; bar.style.width = (100 / group.length) + '%'; }
  });
}
function go(slide, smooth = true) {
  year.scrollTo({ left: shown.indexOf(slide) * year.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
}

const loads = all.map(s => new Promise(done => {
  const img = s.querySelector('img');
  const ok = () => { s.style.setProperty('--photo', `url("${img.getAttribute('src')}")`); done(); };
  const bad = () => { s.classList.add('empty'); done(); };
  if (img.complete) (img.naturalWidth ? ok : bad)();
  else { img.addEventListener('load', ok); img.addEventListener('error', bad); }
}));

year.addEventListener('scroll', mark, { passive: true });
tabs.forEach(t => t.addEventListener('click', e => {
  e.preventDefault();
  const first = shown.find(s => s.dataset.season === t.dataset.season);
  if (first) go(first);
}));
addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  year.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * year.clientWidth, behavior: 'smooth' });
});
addEventListener('resize', () => { const s = current(); if (s) go(s, false); });

// Open on the season it is now in Japan (spring Mar–May, summer Jun–Aug,
// autumn Sep–Nov, winter Dec–Feb), or the first season that has photos.
Promise.all(loads).then(() => {
  refresh();
  const m = new Date().getMonth();
  const now = ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][m];
  const start = shown.find(s => s.dataset.season === now) || shown[0];
  if (start) go(start, false);
  mark();
});
