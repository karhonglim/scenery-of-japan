// Started by app/components/Behaviour.tsx once React has taken over the page.
export function start() {
/* Seasons: the collage that opens /album/. */
(() => {
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = name => window.track?.(name);

/* ---------- Collage: photos drift at different speeds around the statement ---------- */
const col = $('collage');
if (col) {
  const figs = [...col.querySelectorAll('.cl-ph')];
  // photos load once the collage is within a screen of view
  const near = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    near.disconnect();
    col.querySelectorAll('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
    col.querySelectorAll('img[data-src]').forEach(im => {
      im.addEventListener('load', () => im.classList.add('in'), { once: true });
      im.src = im.dataset.src; im.removeAttribute('data-src');
      if (im.complete && im.naturalWidth) im.classList.add('in');
    });
  }, { rootMargin: '0px 0px 100% 0px' });
  near.observe(col);

  if (!reduce) {
    let on = false, raf = 0;
    // each photo also pans inside its frame (the picture moves against the frame as it crosses the
    // screen) and settles from a slight zoom the first time it comes into view
    const pics = figs.map(f => f.querySelector('picture'));
    const drift = () => {
      raf = 0;
      const phone = innerWidth <= 640, H = innerHeight;
      const r = col.getBoundingClientRect();
      const d = H / 2 - (r.top + r.height / 2);   // 0 when the section is centred
      const mid = r.left + r.width / 2;
      figs.forEach((f, i) => {
        const b = f.getBoundingClientRect();
        const t = Math.max(-1, Math.min(1, (b.top + b.height / 2 - H / 2) / H));   // -1 above .. 1 below the screen's middle
        // laptops: each photo at its own speed around the line; phones: the two columns at two speeds,
        // so photos in one column never run into each other
        const y = phone ? (t + 1) / 2 * (b.left + b.width / 2 < mid ? 14 : 40) : d * f.dataset.speed;   // phones: only downwards, so nothing rises into the line above
        f.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        if (pics[i]) pics[i].style.setProperty('--pan', (t * -6).toFixed(2) + '%');
      });
    };
    const ask = () => { if (on && !raf) raf = requestAnimationFrame(drift); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; ask(); }).observe(col);
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    figs.forEach(f => { f.classList.add('reveal'); seen.observe(f); });
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    drift();
  }

  col.addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    const A = window.atlasData;
    if (!b || !A) return;
    const list = figs.map(f => A.photos.find(p => p.id === f.querySelector('button').dataset.id)).filter(Boolean);
    if (!list.some(p => p.id === b.dataset.id)) return;
    A.openLb(b.dataset.id, list);
    track('collage-open');
  });
}

// the contour-line texture (style.css, body.ready::before) waits for the page to load too
if (document.readyState === 'complete') document.body.classList.add('ready');
else addEventListener('load', () => document.body.classList.add('ready'), { once: true });

})();
}
