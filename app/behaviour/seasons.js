// Started by app/components/Behaviour.tsx once React has taken over the page.
export function start() {
/* Seasons: the collage under the cover, the page colour that follows the section on screen,
   and the "Next in Japan" card. */
(() => {
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = name => window.track?.(name);

/* ---------- Collage: photos drift at different speeds around the statement ---------- */
const col = $('collage');
if (col) {
  const figs = [...col.querySelectorAll('.cl-ph')];
  // photos load as soon as the cover's opening photo has arrived (so they never hold it up) and the
  // collage is within a screen of view, which on a fresh visit is straight away: it sits right under the cover
  const near = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    near.disconnect();
    col.querySelectorAll('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
    col.querySelectorAll('img[data-src]').forEach((im, i) => {
      if (i < 4) im.fetchPriority = 'high';   // the first four are the ones seen first
      im.addEventListener('load', () => im.classList.add('in'), { once: true });
      im.src = im.dataset.src; im.removeAttribute('data-src');
      if (im.complete && im.naturalWidth) im.classList.add('in');
    });
  }, { rootMargin: '0px 0px 100% 0px' });
  let go = () => { go = () => {}; near.observe(col); };
  const cover = document.querySelector('#year .slide[data-loaded] img');
  if (document.readyState === 'complete' || !cover || (cover.complete && cover.naturalWidth)) go();
  else { cover.addEventListener('load', () => go(), { once: true }); addEventListener('load', () => go(), { once: true }); setTimeout(() => go(), 2500); }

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

/* ---------- Page colour: follows whichever section is in the middle of the screen ---------- */
// The colours themselves are in style.css (body[data-tone=...]); each section's blurred photo
// fades out at its top and bottom edges, so neighbouring sections meet in this colour.
{
  const ids = ['collage', 'atlas', 'chapters', 'months', 'mood', 'wallpapers', 'edits', 'about'];
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) document.body.dataset.tone = e.target.id || 'foot';
  }, { rootMargin: '-50% 0px -50% 0px' });
  ids.map($).filter(Boolean).forEach(el => io.observe(el));
  const foot = document.querySelector('#site > footer, body > footer');
  if (foot) io.observe(foot);
}

/* ---------- "Next in Japan": a small pinned card counting down to the next season ---------- */
{
  const card = $('nextcard'), best = window.nextMoment;
  const PHOTO = { 'Sakura season': 'pmxuhk08ikhg6x', 'Summer fireworks': 'pmxuhhx73jrkyr', 'Autumn leaves': 'pmxuhkz8x0vp3x', 'Snow season': 'pmxuhkow7z52qq' };
  const KEY = 'nextcard-hidden';
  const hiddenUntil = +localStorage.getItem(KEY) || 0;
  if (card && best && Date.now() > hiddenUntil) {
    $('ncname').textContent = best.name;
    $('ncdays').innerHTML = best.days === 0 ? 'starts about now' : best.days === 1 ? 'starts tomorrow'
      : `in about <span class="cd">${best.days}</span> days`;
    card.setAttribute('aria-label', `Next in Japan: ${best.name}, ${$('ncdays').textContent}`);
    const img = $('ncimg');
    // shown past the cover while the collage or the end of the page fills the middle of the screen,
    // so it never sits over the map, the photo grids or the month strip
    let closed = false;
    const months = $('months'), ZONES = ['collage', 'about'];   // not over the footer's links
    const update = () => {
      const want = document.body.classList.contains('past-hero') && ZONES.includes(document.body.dataset.tone) && !below.size && !closed;
      if (want && card.hidden) {
        if (!img.src) img.src = `gallery/thumb/${PHOTO[best.name] || PHOTO['Sakura season']}.jpg`;
        card.hidden = false;
        card.offsetWidth;   // let it start from its hidden pose so it slides in
      }
      card.classList.toggle('on', want);
    };
    new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-tone'] });
    // and steps aside as soon as another section comes up under it (the bottom quarter of the screen)
    const below = new Set();
    const bio = new IntersectionObserver(es => { for (const e of es) below[e.isIntersecting ? 'add' : 'delete'](e.target); update(); },
      { rootMargin: '-75% 0px 0px 0px' });
    [...['atlas', 'chapters', 'months', 'explore', 'mood', 'wallpapers', 'edits'].map($), document.querySelector('.endnav')]
      .filter(Boolean).forEach(el => bio.observe(el));
    // on phones the card is as wide as the collage's headline, so it also waits for that to pass
    if (matchMedia('(max-width:640px)').matches) { const say = document.querySelector('.cl-say'); if (say) bio.observe(say); }
    $('ncgo').addEventListener('click', () => {
      track('nextcard-open');
      if (!months || months.hidden) return;
      months.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      // the month it starts in, or the next month that has photos
      const pick = $('mpick');
      for (let k = 0; k < 12; k++) {
        const b = pick?.querySelector(`[data-m="${(best.m + k) % 12}"]:not(:disabled)`);
        if (b) { b.click(); break; }
      }
    });
    $('ncx').addEventListener('click', () => {
      localStorage.setItem(KEY, String(Date.now() + 7 * 864e5));   // out of the way for a week
      closed = true;
      update();
      track('nextcard-hide');
    });
    update();
  }
}
})();
}
