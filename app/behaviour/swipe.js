// Full-screen photos follow the finger (the viewers in atlas.js and viewer.js). Sideways, the next photo comes in
// beside the one on screen; at the last photo it gives a little and springs back. Downwards, the photo comes along
// and the page shows through behind it; let go and it closes. The arrows and keys use step(), a short slide.
// stage: the area around the photo, frame: the photo. peek(d): the photo d places on, as { src, ar, color }, or null
// at the end of the row. go(d): show that photo. close(): shut the viewer.
const GAP = 16, EASE = 'cubic-bezier(.2,.8,.2,1)';

export function follow({ dialog, stage, frame, peek, go, close }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let from = null, axis = '', dx = 0, dy = 0, dragged = 0, side = 0, next = null, extras = [], runs = [];

  const at = (x, y = 0, s = 1) => `translate(${x}px,${y}px) scale(${s})`;
  // a stand-in for a photo, laid over the stage where the frame would put it
  function stand(css, w, h) {
    const el = document.createElement('div'), s = stage.getBoundingClientRect(), f = frame.getBoundingClientRect();
    el.setAttribute('aria-hidden', 'true');
    // f is where the frame is now; its own place is without the drag
    const cx = f.left + f.width / 2 - s.left - dx, cy = f.top + f.height / 2 - s.top - dy;
    el.style.cssText = `position:absolute;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;background:center/cover no-repeat;pointer-events:none`;
    Object.assign(el.style, css);
    stage.append(el); extras.push(el);
    return el;
  }
  function clear() {
    runs.forEach(a => a.cancel()); runs = [];
    extras.forEach(el => el.remove()); extras = [];
    next = null; side = 0; dx = dy = 0;
    frame.style.transform = ''; dialog.style.removeProperty('--mat');
  }
  // the photo on screen, as it looks now
  function copy() {
    const img = frame.querySelector('img'), w = frame.offsetWidth, h = frame.offsetHeight, bg = getComputedStyle(frame);
    const shown = img?.classList.contains('ok') && img.currentSrc ? `url("${img.currentSrc}"),` : '';
    return stand({ backgroundImage: shown + bg.backgroundImage, backgroundColor: bg.backgroundColor }, w, h);
  }
  // how far the photos travel: far enough that both are off the screen at the ends
  const far = w => (innerWidth + Math.max(frame.offsetWidth, w)) / 2 + GAP;
  function bring(d) {
    if (side === d) return;
    next?.el.remove(); next = null; side = d;
    const p = peek(d);
    if (!p) return;
    // the largest size that fits where the frame sits
    const box = getComputedStyle(stage), W = stage.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight),
      H = stage.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom), w = Math.min(W, H * p.ar);
    next = { el: stand({ backgroundImage: p.src.map(u => `url("${u}")`).join(','), backgroundColor: p.color || '' }, w, w / p.ar), far: far(w) };
  }
  const run = (el, frames, ms) => { const a = el.animate(frames, { duration: ms, easing: EASE, fill: 'both' }); runs.push(a); return a; };
  const after = a => { const mine = runs; a.finished.then(() => { if (runs === mine) clear(); }, () => {}); };

  // let go: the photos carry on to their places
  function land() {
    const d = side, x = dx, D = next.far, old = copy(), coming = next.el;
    old.after(coming);
    go(d);                      // the frame is now the next photo, underneath its stand-in
    frame.style.transform = '';
    const ms = Math.max(140, 300 * (1 - Math.abs(x) / D));
    run(old, [{ transform: at(x) }, { transform: at(-d * D) }], ms);
    run(coming, [{ transform: at(x + d * D) }, { transform: at(0) }], ms);
    after(run(frame, [{ transform: at(x + d * D) }, { transform: at(0) }], ms));
  }
  function back() {
    const x = dx, y = dy, ms = reduce ? 0 : 260;
    if (next) run(next.el, [{ transform: at(x + side * next.far) }, { transform: at(side * next.far) }], ms);
    const s = frame.style.transform;
    frame.style.transform = '';
    dialog.style.removeProperty('--mat');
    after(run(frame, [{ transform: s || at(x, y) }, { transform: at(0) }], ms));
  }

  const zoomed = () => (window.visualViewport?.scale || 1) > 1.02;
  // zoomed in with two fingers: one finger looks around the photo instead
  window.visualViewport?.addEventListener('resize', () => stage.classList.toggle('zoomed', zoomed()));
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary) { if (axis) { back(); } from = null; axis = ''; return; }   // a second finger: a pinch, not a swipe
    if (e.button || zoomed() || e.target.closest('button, a')) return;
    from = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    axis = '';
  });
  stage.addEventListener('pointermove', e => {
    if (!from || e.pointerId !== from.id) return;
    const x = e.clientX - from.x, y = e.clientY - from.y;
    if (!axis) {
      if (Math.max(Math.abs(x), Math.abs(y)) < 8) return;
      if (Math.abs(x) <= Math.abs(y) && (y < 0 || e.pointerType === 'mouse')) { from = null; return; }
      clear();
      axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (axis === 'x') {
      bring(x < 0 ? 1 : -1);
      dx = next ? x : x * 0.25;
      frame.style.transform = at(dx);
      if (next) next.el.style.transform = at(dx + side * next.far);
    } else {
      dx = x * 0.6; dy = Math.max(0, y);
      const u = Math.min(1, dy / innerHeight);
      frame.style.transform = at(dx, dy, 1 - u * 0.35);
      dialog.style.setProperty('--mat', String(1 - Math.min(0.8, u * 2)));
    }
  });
  stage.addEventListener('pointerup', e => {
    if (!from || e.pointerId !== from.id) return;
    const quick = e.timeStamp - from.t < 300, was = axis;
    from = null; axis = '';
    if (!was) return;
    dragged = performance.now();
    if (was === 'x') {
      if (next && Math.abs(dx) > (quick ? 30 : Math.min(120, innerWidth * 0.25))) { if (reduce) { const d = side; clear(); go(d); } else land(); }
      else back();
    } else if (dy > (quick ? 50 : 90)) {
      close();                  // shrinks into its place on the page from where it was let go
      setTimeout(() => { if (dialog.open && !axis) clear(); }, 700);
    } else back();
  });
  stage.addEventListener('pointercancel', () => { from = null; if (axis) { axis = ''; back(); } });
  // the click that ends a drag is not a tap
  stage.addEventListener('click', e => { if (performance.now() - dragged < 100) { e.stopPropagation(); e.preventDefault(); } }, true);
  dialog.addEventListener('close', () => { from = null; axis = ''; clear(); });

  return {
    step(d) {
      if (!peek(d)) return;
      clear();
      if (reduce) return go(d);
      const old = copy();
      go(d);
      run(old, [{ transform: at(0), opacity: 1 }, { transform: at(-d * 36), opacity: 0 }], 200);
      after(run(frame, [{ transform: at(d * 36), opacity: 0 }, { transform: at(0), opacity: 1 }], 280));
    },
  };
}
