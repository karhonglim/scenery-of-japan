// Phones: the trip's chapters sit in a sideways row (see "#chlist" in app/site.css). Under it,
// "2 / 9" and a thin bar show where you are, and the first time the row comes into view it
// nudges sideways a little to show that it swipes. atlas.js draws (and redraws) the chapters.
let started = false;
export function start() {
  if (started) return; started = true;
  const list = document.getElementById('chlist'), pos = document.getElementById('chpos');
  if (!list || !pos || !matchMedia('(max-width:640px)').matches) return;
  pos.innerHTML = '<span></span><i><b></b></i><span>Swipe</span>';
  const [at, , hint] = pos.children, bar = pos.querySelector('b');
  const update = () => {
    const n = list.children.length;
    if (!document.body.classList.contains('pub') || n < 2) { pos.hidden = true; return; }
    pos.hidden = false;
    const w = list.children[0].getBoundingClientRect().width + 14;
    const i = Math.min(n - 1, Math.round(list.scrollLeft / w));
    at.textContent = `${i + 1} / ${n}`;
    bar.style.width = `${((i + 1) / n) * 100}%`;
    hint.textContent = i === n - 1 ? 'The end' : 'Swipe →';
  };
  list.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  new MutationObserver(update).observe(list, { childList: true });
  update();
  // a small nudge, once, when the row first shows
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
