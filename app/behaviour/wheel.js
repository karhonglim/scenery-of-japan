// The colour wheel in Colour and mood: one petal for each photo, in the photo's own colour, in the order of the rainbow (greys
// last, light to dark). The more vivid the photo, the longer its petal. The photo chosen shows in the middle and its petal opens wide.
// Tap a petal or drag sideways to go round it; with a mouse, point at one. The photo in the middle opens full screen.
// A mood folds the other petals away. The markup is Mood in app/components/Atlas.tsx, the look "colour wheel" in app/atlas.css.
const R0 = 62, R1 = 98, TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
function hsv(hex) {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, d, v: max };
}
// The photo's colour on the wheel: its main colour (p.sw), or a livelier one of its five if that is the same hue. The last of
// the five covers the least of the photo, so it counts for less.
export function petal(p) {
  if (p._petal) return p._petal;
  const main = /^#[0-9a-f]{6}$/i.test(p.sw) ? p.sw : '#888888', m = hsv(main);
  let best = { c: main, ...m };
  if (m.d >= .08) {
    const live = (x, i) => x.d * (.5 + .5 * Math.min(1, x.v / .6)) * (i === 4 ? .6 : 1); let top = live(m);
    (p.pal || []).forEach((c, i) => {
      if (!/^#[0-9a-f]{6}$/i.test(c)) return;
      const x = hsv(c), far = Math.abs((x.h - m.h + 540) % 360 - 180), l = live(x, i);
      if (far < 35 && l > top) { top = l; best = { c, ...x }; }
    });
  }
  best.grey = m.d < .08;
  return p._petal = best;
}
// Round the wheel: from red through the rainbow back to pink, then the greys. The grid's "by colour" is the same order.
const turn = x => (x.h + 15) % 360;
export const byColour = (a, b) => { const x = petal(a), y = petal(b); return x.grey - y.grey || (x.grey ? y.v - x.v : turn(x) - turn(y)); };

export function makeWheel({ svg, pic, cap, label, when, pick, open }) {
  const box = svg.parentNode, img = pic.querySelector('img');
  let ps = [], at = -1, phi = 0, grown = calm.matches ? 1 : 0, raf = 0, last = 0, fresh = true;

  // where each petal rests before the chosen one opens: a = its middle, w = its share of the circle
  const rest = key => { let sum = 0; for (const q of ps) sum += .22 + .78 * q[key]; let a = 0; return ps.map(q => { const w = (.22 + .78 * q[key]) / sum * TAU, m = a + w / 2; a += w; return { a: m, w }; }); };
  const gap = (a, b) => ((a - b + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const xy = (r, a) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;

  function draw() {
    const base = rest('o'), lit = Math.max(...base.map(b => b.w), .001), k = 3.2 * Math.min(1, .07 / lit), s = Math.max(lit * 1.25, .05);
    const bump = base.map(b => at < 0 ? 0 : Math.exp(-((gap(b.a, phi) / s) ** 2)));
    const w = base.map((b, i) => b.w * (1 + k * bump[i] * ps[i].o)), f = TAU / (w.reduce((x, y) => x + y, 0) || 1);
    // the open petal stays where it was; the others make room on both sides
    let a = 0, here = 0; const edge = w.map((x, i) => { const from = a; a += x * f; const b = base[i], t = (phi - (b.a - b.w / 2)) / b.w; if (t >= 0 && t < 1) here = from + t * x * f; return from; });
    const shift = phi - here;
    ps.forEach((q, i) => {
      const late = Math.min(1, Math.max(0, grown * 1.7 - .7 * i / ps.length)), ease = 1 - (1 - late) ** 3;
      const a0 = edge[i] + shift, a1 = a0 + w[i] * f, g = Math.min(.006, (a1 - a0) * .12), l = a0 + g, r = a1 - g;
      const long = q.len + (R1 - R0 - q.len) * bump[i], tip = R0 + .1 + (3 + (long - 3) * q.o) * ease, soft = Math.min(3, (r - l) * tip * .3) * q.o;
      q.el.setAttribute('d', `M${xy(R0, l)}L${xy(Math.max(R0, tip - soft), l)}Q${xy(tip + soft, (l + r) / 2)} ${xy(Math.max(R0, tip - soft), r)}L${xy(R0, r)}A${R0} ${R0} 0 0 0 ${xy(R0, l)}Z`);
      q.el.style.opacity = (.35 + .65 * q.o).toFixed(2);
    });
  }
  // everything eases towards where it should be, and stops when it is there
  function step(now) {
    const dt = Math.min(50, now - last || 16), e = calm.matches ? 1 : 1 - Math.exp(-dt / 70); last = now; let busy = false;
    for (const q of ps) { const d = q.on - q.o; if (Math.abs(d) > .004) { q.o += d * e; busy = true; } else q.o = q.on; }
    if (at >= 0) { const d = gap(rest('on')[at].a, phi); if (Math.abs(d) > .0008) { phi += d * e; busy = true; } else phi += d; phi = (phi + TAU) % TAU; }
    if (started && grown < 1) { grown = Math.min(1, grown + dt / 900); busy = true; }
    draw(); raf = busy ? requestAnimationFrame(step) : 0;
  }
  const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };

  // the petals open one after another the first time the wheel is on screen
  let started = calm.matches;
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); started = true; load(); go(); } }, { threshold: .3 }).observe(box);

  function load() {
    const q = ps[at]; if (!q || !started) return;
    const p = q.p, src = p.turl || p.url; if (img.dataset.id === p.id) return;
    img.dataset.id = p.id; img.classList.remove('ok');
    if (p.murl) { img.sizes = '(max-width:860px) 34vw, 165px'; img.srcset = `${p.turl} 400w, ${p.murl} 800w`; } else img.removeAttribute('srcset');
    img.src = src; if (img.complete && img.naturalWidth) img.classList.add('ok');
  }
  img.addEventListener('load', () => img.classList.add('ok'));

  function show(id) {
    const i = ps.findIndex(q => q.p.id === id); if (i < 0) return;
    if (at < 0) phi = rest('on')[i].a;
    at = i; const { p, x } = ps[i], ar = Math.min(p.ar || .75, 1.5), name = label(p);
    pic.hidden = false; pic.style.width = (R0 * .94 * ar / Math.hypot(1, ar)).toFixed(2) + '%'; pic.style.aspectRatio = ar; pic.style.background = x.c;
    pic.setAttribute('aria-label', `Open ${name}`);
    cap.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), Object.assign(document.createElement('span'), { textContent: when(p) }));
    ps.forEach((q, j) => q.el.classList.toggle('sel', j === i));
    const lit = ps.filter(q => q.on);
    svg.setAttribute('aria-valuemax', lit.length); svg.setAttribute('aria-valuenow', lit.indexOf(ps[i]) + 1); svg.setAttribute('aria-valuetext', [name, when(p)].filter(Boolean).join(', '));
    load(); go();
  }
  function set(list, on, sel) {
    const same = list.length === ps.length && list.every((p, i) => p === ps[i].p);
    if (!same) {
      svg.replaceChildren(); at = -1;
      ps = list.map(p => { const x = petal(p), el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('class', 'd'); el.dataset.id = p.id; el.setAttribute('fill', x.c); svg.append(el); const v = on(p) ? 1 : 0; return { p, x, el, on: v, o: v, len: 9 + 24 * Math.sqrt(Math.min(1, x.d / .85)) }; });
    }
    for (const q of ps) { q.on = on(q.p) ? 1 : 0; q.el.classList.toggle('off', !q.on); }
    if (fresh && ps.some(q => q.on)) { fresh = false; sel = ps.filter(q => q.on).reduce((x, y) => y.len > x.len ? y : x).p.id; return pick(sel); }   // it opens on the most vivid photo
    const was = ps.findIndex(q => q.p.id === sel);
    if (was >= 0 && ps[was].on) show(sel);
    else { const i = near(was >= 0 ? rest('on')[was].a : 0); if (i >= 0) pick(ps[i].p.id); else go(); }   // the chosen photo isn't in this mood: the nearest one that is
  }

  /* ---- finger, mouse and keys ---- */
  function near(a) { let best = -1, d = 9; rest('on').forEach((b, i) => { const x = Math.abs(gap(b.a, a)); if (ps[i].on && x < d) { d = x; best = i; } }); return best; }
  const point = e => { const b = box.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; return { r: Math.hypot(x, y), a: (Math.atan2(x, -y) + TAU) % TAU }; };
  let used = false;
  const choose = i => { if (i < 0 || i === at) return; pick(ps[i].p.id); if (!used) { used = true; window.track?.('wheel'); } };
  const by = n => { const lit = ps.map((q, i) => i).filter(i => ps[i].on); if (lit.length) choose(lit[((lit.indexOf(at) + n) % lit.length + lit.length) % lit.length]); };
  let from = null, dragged = false, touch = false;
  box.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; dragged = false; from = touch ? { x: e.clientX, id: e.pointerId, ring: point(e).r > R0 / 100, n: 0 } : null; });
  box.addEventListener('pointermove', e => {
    const q = point(e);
    if (e.pointerType === 'mouse') { if (q.r > R0 / 100 && q.r <= 1) choose(near(q.a)); return; }
    if (!from || e.pointerId !== from.id) return;
    const dx = e.clientX - from.x; if (!dragged && Math.abs(dx) < 8) return; dragged = true;
    if (from.ring) { if (q.r > .3) choose(near(q.a)); }                                   // on the petals: the one under the finger
    else { const n = Math.trunc(dx / 18); if (n !== from.n) { by(from.n - n); from.n = n; } }   // on the photo: like turning pages
  });
  // up and down stays with the page (touch-action in atlas.css), so the wheel never traps a scroll
  for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { from = null; });
  box.addEventListener('click', e => {
    if (dragged) { dragged = false; e.preventDefault(); return; }
    if (e.target.closest('button')) { if (at >= 0) open(ps[at].p.id); return; }
    const q = point(e); if (q.r <= R0 / 100 || q.r > 1.02) return;
    choose(near(q.a)); if (!touch && at >= 0) open(ps[at].p.id);
  });
  svg.addEventListener('keydown', e => {
    const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (n) { e.preventDefault(); by(n); } else if ((e.key === 'Enter' || e.key === ' ') && at >= 0) { e.preventDefault(); open(ps[at].p.id); }
  });
  return { set, show };
}
