// Phones: the trip's chapters sit in a sideways row (see "#chlist" in app/site.css). Above it,
// "2 / 9" and a thin bar show where you are, and the first time the row comes into view it
// nudges sideways a little to show that it swipes. The row is as tall as the chapter on show, so
// a short one has no gap under it. atlas.js draws (and redraws) the chapters.
let started = false;
export function start() {
  if (started) return; started = true;
  const list = document.getElementById('chlist'), pos = document.getElementById('chpos');
  if (!list || !pos || !matchMedia('(max-width:640px)').matches) return;
  pos.innerHTML = '<span></span><i><b></b></i><span>Swipe</span>';
  const [at, , hint] = pos.children, bar = pos.querySelector('b');
  const now = () => Math.min(list.children.length - 1, Math.round(list.scrollLeft / (list.children[0].getBoundingClientRect().width + 14)));
  const update = () => {
    const n = list.children.length;
    if (!document.body.classList.contains('pub') || n < 2) { pos.hidden = true; return; }
    pos.hidden = false;
    const i = now();
    at.textContent = `${i + 1} / ${n}`;
    bar.style.width = `${((i + 1) / n) * 100}%`;
    hint.textContent = i === n - 1 ? 'The end' : 'Swipe';
  };
  // the row's height: that of the tallest neighbour from the moment a swipe starts, so nothing is cut off on the way,
  // and once it rests that of the chapter it rests on
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let moving = false, held = false, timer = 0;
  const tall = (chs, glide) => {
    const s = getComputedStyle(list);
    list.style.transition = glide && !still ? 'height .3s ease' : 'none';
    list.style.height = Math.ceil(Math.max(...chs.map(c => c.getBoundingClientRect().height)) + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)) + 'px';
  };
  const rest = glide => {
    if (!document.body.classList.contains('pub') || !list.children.length) { list.style.height = ''; return; }
    moving = false; list.scrollTop = 0; tall([list.children[now()]], glide);
  };
  const settle = () => { clearTimeout(timer); timer = setTimeout(() => { if (!held) rest(true); }, 140); };
  list.addEventListener('scroll', () => {
    requestAnimationFrame(update);
    if (!moving && list.style.height) { moving = true; const i = now(); tall([...list.children].slice(Math.max(0, i - 1), i + 2)); }
    settle();
  }, { passive: true });
  list.addEventListener('touchstart', () => { held = true; }, { passive: true });
  for (const e of ['touchend', 'touchcancel']) list.addEventListener(e, () => { held = false; if (moving) settle(); }, { passive: true });
  const sizes = new ResizeObserver(() => { if (!moving) rest(); });
  const drawn = () => { update(); sizes.disconnect(); for (const c of list.children) sizes.observe(c); rest(); };
  new MutationObserver(drawn).observe(list, { childList: true });
  drawn();
  // a small nudge, once, when the row first shows
  if (!still) {
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting || list.scrollLeft > 0) return;
      io.disconnect();
      setTimeout(() => {
        list.scrollTo({ left: 56, behavior: 'smooth' });
        setTimeout(() => list.scrollTo({ left: 0, behavior: 'smooth' }), 650);
      }, 500);
    }, { threshold: 0.6 });
    io.observe(list);
  }
}
