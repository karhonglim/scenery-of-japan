// "Find your season" under the cover (app/components/Yours.tsx): a birthday in, the small season it falls in out, as the picture
// that goes on a Story. It starts on today's date in Japan, and is drawn once it comes near.
import { drawSeason, seasonCard } from './season-card';

let started = false;
export function start() {
  if (started) return; started = true;
  const box = document.getElementById('yours');
  if (!box) return;
  const [d, m] = box.querySelectorAll('select'), card = box.querySelector('.yo-card'), pages = [...document.querySelectorAll('#year .slide:not(.edge)')];
  const T = window.__at72, now = new Date(Date.now() + 9 * 3600e3);
  const pad = v => String(v).padStart(2, '0');
  let page = null, near = false;
  const find = () => {
    const last = new Date(2028, +m.value, 0).getDate();     // 29 February is a birthday
    [...d.options].forEach(o => { o.hidden = o.disabled = +o.value > last; });
    if (+d.value > last) d.value = last;
    const md = pad(m.value) + pad(d.value);
    let k = T.reduce((a, v, i) => v > T[a] ? i : a, 0), best = '';
    T.forEach((v, i) => { if (v <= md && v >= best) { best = v; k = i; } });
    page = pages[k];
    const c = page.querySelector('.cap').children;
    card.setAttribute('aria-label', `I was born when ${c[0].textContent[0].toLowerCase()}${c[0].textContent.slice(1)}. ${c[2].textContent.split(',')[0]} in Japan.`);
    if (near) drawSeason(card, page, true);
  };
  d.value = now.getUTCDate(); m.value = now.getUTCMonth() + 1;
  find();
  let first = true;
  box.querySelector('form').addEventListener('change', () => { near = true; find(); if (first) { first = false; window.track?.('find-your-season'); } });
  box.querySelector('form').addEventListener('submit', e => e.preventDefault());
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (!near) { near = true; find(); } } }, { rootMargin: '300px 0px' });
  io.observe(card);
  box.querySelector('.yo-story').addEventListener('click', e => { const p = page; window.storyShare?.({ draw: () => seasonCard(p, true), name: 'season-' + p.dataset.n, key: 'born-' + p.dataset.n, from: 'born', button: e.currentTarget }); });
  box.querySelector('.yo-see').addEventListener('click', () => window.seasonOnCover?.(+page.dataset.n));
}
