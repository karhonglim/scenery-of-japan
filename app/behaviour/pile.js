// /fuji/ and /book/people/: how far the visitor has scrolled decides which print lies on top (app/components/Pile.tsx, Prints.tsx, app/pile.css).
// The prints land and leave by themselves (CSS); at the end the pile is dealt out as one sheet, where a tap goes back to a photo.
let started = false;
export function start() {
  const way = document.querySelector('.pw');
  if (started || !way) return;
  started = true;
  const stage = way.querySelector('.pw-stage'), pg = way.closest('.pg'), $ = s => stage.querySelector(s);
  const prints = [...stage.querySelectorAll('.pl')], N = prints.length;
  const head = $('header'), cue = $('.pw-cue'), big = $('.pw-big'), place = $('.pw-say p b'), line = $('.pw-say p span'), all = $('.pw-all');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let now = 0, dealt = false, step = 1, top = 0;

  // how much of the page one print takes, and where the pile starts
  const measure = () => {
    step = (way.offsetHeight - stage.offsetHeight) / (N + .4);
    top = way.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
  };
  const go = (n, behavior = 'smooth') => scrollTo({ top: top + n * step, behavior: calm.matches ? 'instant' : behavior });

  // a print's photo, at the size it is shown at; the browser picks the file
  function load(n, width) {
    const print = prints[n], img = print?.querySelector('img');
    if (!img) return;
    const sizes = `${Math.ceil(width || print.offsetWidth)}px`;
    for (const el of print.querySelectorAll('source, img')) {
      if (parseFloat(sizes) > (parseFloat(el.dataset.sizes) || 0)) { el.sizes = sizes; el.dataset.sizes = sizes; }
      if (el.dataset.srcset) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); }
    }
    if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  }

  // the sheet: the grid with the largest cells that fits beside or above the words
  function deal() {
    const W = stage.clientWidth, H = stage.clientHeight, a = all.getBoundingClientRect(), s = stage.getBoundingClientRect(), side = W >= H;
    const gap = side ? 14 : 9, x0 = side ? a.right - s.left + 24 : 22, room = side ? H - 48 : a.top - s.top - 22, wide = W - x0 - (side ? 32 : 22);
    let w = 0, cols = 4;
    for (let c = 3; c <= 12; c++) { const r = Math.ceil(N / c), k = Math.min((wide - (c - 1) * gap) / c, (room - (r - 1) * gap) / r * .75); if (k > w) { w = k; cols = c; } }
    const h = w / .75, rows = Math.ceil(N / cols), left = x0 + (wide - cols * w - (cols - 1) * gap) / 2, up = (side ? 24 : 22) + (room - rows * h - (rows - 1) * gap) / 2;
    const box = getComputedStyle(prints[0]), px = parseFloat(box.left), py = parseFloat(box.top);
    prints.forEach((p, n) => {
      const pw = p.offsetWidth, ph = p.offsetHeight, k = Math.min(w / pw, h / ph), x = +p.style.getPropertyValue('--x'), y = +p.style.getPropertyValue('--y');
      // it shrinks towards its own point; then its middle goes to the middle of its cell
      p.style.setProperty('--gs', k.toFixed(4));
      p.style.setProperty('--gx', `${(left + n % cols * (w + gap) + w / 2 - px - (.5 - x) * pw * k).toFixed(1)}px`);
      p.style.setProperty('--gy', `${(up + Math.floor(n / cols) * (h + gap) + h / 2 - py - (.5 - y) * ph * k).toFixed(1)}px`);
      load(n, pw * k);
    });
  }

  function show(n, sheet) {
    if (n !== now) {
      now = n;
      prints.forEach((p, i) => { p.classList.toggle('in', i <= n); p.classList.toggle('under', i < n); });
      const d = prints[n].dataset;
      big.textContent = d.big; place.textContent = d.place; line.textContent = d.line;
      pg.style.setProperty('--paper', d.paper); pg.classList.toggle('night', 'night' in d);
      document.body.style.backgroundColor = d.paper;   // what shows when the page is pulled past its ends
      head.classList.toggle('gone', n > 0); cue.classList.toggle('gone', n > 0);
      for (let i = 0; i < 4; i++) load(n + i);
    }
    if (sheet !== dealt) {
      dealt = sheet;
      if (sheet) { deal(); window.track?.(`${way.dataset.pile}-end`); }
      stage.classList.toggle('all', sheet);
    }
    prints.forEach((p, i) => { p.classList.toggle('top', i === now && !dealt); p.firstElementChild.tabIndex = dealt || i === now ? 0 : -1; });
  }
  const read = () => { const at = Math.max(0, scrollY - top) / step; show(Math.min(N - 1, Math.floor(at + .45)), at >= N - .35); };

  // on the sheet a tap goes back to that view; on the pile it opens the photo full screen (viewer.js, which listens on the document)
  prints.forEach((p, n) => p.firstElementChild.addEventListener('click', e => { if (dealt) { e.stopPropagation(); go(n, 'instant'); } }));
  // the photo on show full screen is the one on top of the pile when it is closed. Closing goes back in the history, and the browser then
  // returns to where the photo was opened: for a moment the page is held where it is, unless the visitor scrolls
  let seen = false;
  stage.addEventListener('viewed', e => { const n = prints.indexOf(e.target.closest('.pl')); seen = true; if (n !== now) go(n, 'instant'); });
  addEventListener('popstate', () => {
    if (!seen) return;
    seen = false;
    const y = scrollY, hold = () => { if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); }, ends = ['touchstart', 'wheel', 'keydown'];
    const stop = () => { removeEventListener('scroll', hold); ends.forEach(e => removeEventListener(e, stop)); };
    addEventListener('scroll', hold); ends.forEach(e => addEventListener(e, stop, { passive: true })); setTimeout(stop, 700);
  });
  addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') || scrollY > top + (N + 1) * step) return;
    e.preventDefault(); go(Math.min(N, Math.max(0, (dealt ? N : now) + d)));
  });
  addEventListener('scroll', read, { passive: true });
  let wide = innerWidth;
  addEventListener('resize', () => {
    const at = dealt ? N : now, turned = innerWidth !== wide;
    wide = innerWidth; measure();
    if (turned && scrollY > top && scrollY < top + (N + 1) * step) go(at, 'instant');   // a phone turned on its side stays at its view
    if (dealt) deal();
    read();
  });

  document.body.style.backgroundColor = prints[0].dataset.paper;
  measure(); read();
  // the next photos, then a tiny copy of each, so that a quick thumb never lands an empty print
  const ahead = () => {
    for (let i = 1; i < 4; i++) load(now + i);
    prints.forEach(p => { const b = p.firstElementChild; b.style.setProperty('--first', `url("${b.dataset.full.replace('/full/', '/first/')}.avif")`); });
  };
  const img = prints[now].querySelector('img');
  if (img.complete && img.currentSrc) ahead(); else { img.addEventListener('load', ahead, { once: true }); setTimeout(ahead, 2500); }
}
