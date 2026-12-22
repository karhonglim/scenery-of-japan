// Moving snow, petals, leaves and water over the cover photos.
// A slide asks for one with "motion" in app/slides.json (snow, petals, leaves or water); it is drawn on a canvas
// between the photo and the type. It starts once the photo is showing, runs only while the slide is on
// screen, fades out while the photo is held, and never starts for people who ask for less motion.
// Every flake's place is worked out from the clock alone, so a scene is already in full flow when it appears.

const { sin, cos, min, max, floor, PI, abs } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const mix = (a, b, u) => a + (b - a) * u;
// the same "random" number every time for piece i on its nth fall, k-th question
const rnd = (i, n, k) => { const v = sin(i * 127.1 + n * 311.7 + k * 74.7 + 1.3) * 43758.5453; return v - floor(v); };
// a breeze that comes and goes, shared by everything in a scene (px)
const breeze = t => 16 * sin(t * 0.37) + 9 * sin(t * 0.83 + 1);

function sprite(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  draw(g, size / 2);
  return c;
}
// out of focus: the shape is drawn off the edge and only its soft shadow lands on the sprite
function soften(source, blur) {
  const s = source.width, c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  // the shadow only carries the shape, so the colour is laid over it afterwards
  g.shadowBlur = blur; g.shadowColor = '#000'; g.shadowOffsetX = s * 2;
  const pad = s * 0.16;
  g.drawImage(source, pad - s * 2, pad, s - pad * 2, s - pad * 2);
  g.shadowColor = 'transparent';
  g.globalCompositeOperation = 'source-in';
  g.imageSmoothingQuality = 'high';
  const tiny = document.createElement('canvas');
  tiny.width = tiny.height = 1;
  tiny.getContext('2d').drawImage(source, s * 0.3, s * 0.3, s * 0.4, s * 0.4, 0, 0, 1, 1);
  g.drawImage(tiny, 0, 0, s, s);
  return c;
}
const flake = (core) => sprite(64, (g, r) => {
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, 'rgba(255,255,255,1)');
  f.addColorStop(core, 'rgba(252,253,255,.9)');
  f.addColorStop(mix(core, 1, 0.5), 'rgba(248,250,255,.3)');
  f.addColorStop(1, 'rgba(245,248,255,0)');
  g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2);
});
const petal = (light, deep) => sprite(96, (g, r) => {
  r *= 0.92;
  g.beginPath();
  g.moveTo(0, r);
  g.bezierCurveTo(-r * 0.75, r * 0.45, -r * 0.8, -r * 0.55, -r * 0.24, -r);
  g.lineTo(0, -r * 0.74);                         // the notch at a cherry petal's tip
  g.lineTo(r * 0.24, -r);
  g.bezierCurveTo(r * 0.8, -r * 0.55, r * 0.75, r * 0.45, 0, r);
  const f = g.createLinearGradient(0, -r, 0, r);
  f.addColorStop(0, light); f.addColorStop(1, deep);
  g.fillStyle = f; g.fill();
});
const maple = (light, deep) => sprite(160, (g, r) => {
  r *= 0.9;
  const lobes = [[-128, 0.42], [-84, 0.74], [-42, 0.94], [0, 1], [42, 0.94], [84, 0.74], [128, 0.42]];
  const at = (deg, d) => [sin(deg * PI / 180) * r * d, -cos(deg * PI / 180) * r * d];
  g.beginPath();
  g.moveTo(...at(180, 0.1));
  lobes.forEach(([a, d], i) => {
    const before = i ? (lobes[i - 1][0] + a) / 2 : -160, after = i < 6 ? (a + lobes[i + 1][0]) / 2 : 160;
    g.lineTo(...at(before, i ? 0.3 : 0.14));
    g.quadraticCurveTo(...at(a - 15 , d * 0.68), ...at(a, d));
    g.quadraticCurveTo(...at(a + 15 , d * 0.68), ...at(after, i < 6 ? 0.3 : 0.14));
  });
  g.closePath();
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, light); f.addColorStop(1, deep);
  g.fillStyle = f; g.fill();
  g.lineCap = 'round'; g.strokeStyle = deep; g.lineWidth = r * 0.035;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.03, r * 0.3, r * 0.12, r * 0.62); g.stroke();
  g.globalAlpha = 0.45; g.lineWidth = r * 0.018;
  for (const [a, d] of lobes) { g.beginPath(); g.moveTo(0, 0); g.lineTo(...at(a, d * 0.8)); g.stroke(); }
});

// Each scene: make() draws its sprites once, layers say how many pieces there are and how they move.
// Sizes and speeds are for a 400 px wide phone; larger screens scale them.
const SCENES = {
  snow: {
    make: () => ({ crisp: flake(0.35), soft: flake(0.12) }),
    layers: [
      { n: 200, size: [2, 3.6], speed: [34, 56], sway: 5, depth: 0.4, alpha: [0.5, 0.85], art: 'crisp' },
      { n: 84, size: [4.5, 8], speed: [62, 96], sway: 9, depth: 0.8, alpha: [0.7, 0.95], art: 'crisp' },
      { n: 20, size: [11, 18], speed: [105, 145], sway: 14, depth: 1.4, alpha: [0.6, 0.85], art: 'soft' },
      { n: 4, size: [36, 60], speed: [170, 220], sway: 18, depth: 2.2, alpha: [0.35, 0.5], art: 'soft' },
    ],
    draw(p, v) {
      const life = (v.h + 140) / p.speed, n = floor(p.clock / life), age = p.clock - n * life;
      p.y = -70 + p.speed * age;
      p.x = mix(-40, v.w + 40 + 14 * p.depth * life, p.r(n, 1)) - 14 * p.depth * age + breeze(v.t) * p.depth
        + p.sway * sin(age * p.w + p.ph);
    },
  },
  petals: {
    make: () => {
      const front = petal('#fff3f6', '#f6b9cb'), back = petal('#fbdfe7', '#eda3ba');
      return { front, back, softFront: soften(front, 9), softBack: soften(back, 9) };
    },
    layers: [
      // off the tree and down over the hill
      { n: 44, size: [4.5, 6.5], grow: 1.9, life: [9, 14], sway: 9, depth: 0.6, alpha: [0.85, 1], from: 'tree' },
      // carried past, nearer
      { n: 15, size: [12, 17], grow: 1.15, life: [8, 11], sway: 20, depth: 1.2, alpha: [0.9, 1], from: 'side' },
      { n: 3, size: [32, 44], grow: 1.1, life: [6, 8], sway: 26, depth: 2, alpha: [0.6, 0.75], from: 'side', soft: true },
    ],
    draw(p, v) {
      const n = floor(p.clock / p.life), u = p.clock / p.life - n, age = u * p.life, tree = p.from === 'tree';
      // the blossom's place in the photo, whatever the screen crops off
      const [x0, y0] = tree ? v.photo(mix(0.3, 0.82, p.r(n, 1)), mix(0.17, 0.31, p.r(n, 2)))
        : [v.w * mix(0.55, 1.45, p.r(n, 1)), v.h * mix(-0.08, 0.35, p.r(n, 2))];
      const dx = -v.w * (tree ? mix(0.3, 0.75, p.r(n, 3)) : mix(1, 1.6, p.r(n, 3)));
      const dy = v.h * mix(0.38, 0.62, p.r(n, 4));
      p.x = x0 + dx * u + breeze(v.t) * p.depth + p.sway * sin(age * p.w + p.ph);
      p.y = y0 + dy * u ** 1.35 + p.sway * 0.4 * sin(age * p.w * 1.7);
      p.scale = mix(1, p.grow, u);
      p.fade = clamp(u * 8) * clamp((1 - u) * 6);
      p.turn = p.ph + age * (0.5 + p.r(n, 5)) + 0.6 * sin(age * p.w);
      p.flip = cos(age * (1.6 + p.r(n, 6) * 1.6) + p.ph);
      p.art = (p.soft ? 'soft' : '') + (p.flip > 0 ? (p.soft ? 'Front' : 'front') : (p.soft ? 'Back' : 'back'));
    },
  },
  leaves: {
    make: () => {
      const a = [maple('#e8622c', '#b32d17'), maple('#f0a23c', '#cf5f1c'), maple('#f3c04e', '#d98a24')];
      return { a0: a[0], a1: a[1], a2: a[2], s0: soften(a[0], 10), s1: soften(a[1], 10), s2: soften(a[2], 10) };
    },
    layers: [
      { n: 7, size: [7, 10], life: [10, 14], sway: 16, depth: 0.6, alpha: [0.9, 1] },
      { n: 6, size: [19, 29], life: [8, 11], sway: 34, depth: 1.1, alpha: [1, 1] },
      { n: 1, size: [64, 76], life: [6.5, 7.5], sway: 44, depth: 2, alpha: [0.8, 0.85], soft: true },
    ],
    draw(p, v) {
      const n = floor(p.clock / p.life), u = p.clock / p.life - n, age = u * p.life, a = age * p.w * 1.3 + p.ph;
      const from = mix(0.05, 1.25, p.r(n, 1)) * v.w, drift = -v.w * mix(0.1, 0.4, p.r(n, 2));
      // a leaf swings from side to side, tipping into each swing and dropping a little faster through it
      p.x = from + drift * u + breeze(v.t) * p.depth + p.sway * sin(a);
      p.y = mix(-80, v.h + 80, u) - p.sway * 0.28 * cos(2 * a);
      p.turn = p.r(n, 3) * 6.3 + age * 0.35 * (p.r(n, 4) - 0.5) + 0.75 * cos(a);
      p.flip = mix(0.35, 1, abs(cos(age * 0.9 + p.ph)));
      p.art = (p.soft ? 's' : 'a') + floor(p.r(n, 5) * 3);
    },
  },
  water: { sheet: '-water.webp', make: makeWater, paint: paintWater, layers: [] },
};

// Water: the photo's own drops, cut out by tools/summer_water.py, fall from the spout in slow motion.
// Each piece is [x, y, width, height] on the sheet, then where it sits in the photo (1500 x 2000).
const WATER = {
  strip: [0, 0, 62, 626, 735, 664], pool: [70, 0, 240, 170, 640, 1150],
  links: [[68, 176, 36, 44], [112, 176, 40, 60], [160, 176, 38, 50], [206, 176, 32, 82]],
  drops: [[246, 176, 32, 36], [286, 176, 31, 33], [68, 262, 30, 30], [106, 262, 28, 35]],
  beads: [[142, 262, 17, 17], [167, 262, 14, 22]],
};
// photo pixels and seconds: a new drop every GAP, leaving the spout at V0 and speeding up by G until it lands
const GAP = 0.16, V0 = 225, G = 228, SPOUT = [765, 674], LAND = [763, 1240];
const FALL = (Math.sqrt(V0 * V0 + 2 * G * (LAND[1] - SPOUT[1])) - V0) / G;
const heavy = n => rnd(1, floor(n / 6), 31) * 6 >> 0 === ((n % 6) + 6) % 6;   // one in six lands harder
const landsAt = n => LAND[0] + 16 * (rnd(2, n, 32) - 0.5);

function feathered(sheet, [sx, sy, w, h], cx, cy, rx, ry, core) {   // an oval of the pool, soft at its edge
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (sheet) { g.drawImage(sheet, sx, sy, w, h, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; }
  g.translate(cx, cy); g.scale(rx, ry);
  const f = g.createRadialGradient(0, 0, core, 0, 0, 1);
  f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent');
  g.fillStyle = f; g.fillRect(-9, -9, 18, 18);
  return c;
}
function makeWater(sheet) {
  const pool = document.createElement('canvas');
  pool.width = WATER.pool[2]; pool.height = WATER.pool[3];
  return { sheet, pool, mask: feathered(null, WATER.pool, 124, 82, 88, 64, 0.55),
    petals: [feathered(sheet, WATER.pool, 192, 98, 44, 36, 0.55), feathered(sheet, WATER.pool, 26, 42, 34, 44, 0.5)] };
}
function paintWater({ g, dpr, art, t, photo }) {
  const { sheet, pool, mask, petals } = art, [ox, oy] = photo(0, 0), k = (photo(1, 0)[0] - ox) / 1500 * dpr;
  const base = (a = 1, x = 0, y = 0, sx = 1, sy = 1) => { g.globalAlpha = a; g.setTransform(k * sx, 0, 0, k * sy, ox * dpr + x * k, oy * dpr + y * k); };
  const stamp = ([x, y, w, h]) => g.drawImage(sheet, x, y, w, h, -w / 2, -h / 2, w, h);
  const newest = floor(t / GAP), [, , pw, ph, px, py] = WATER.pool;

  // the photo without its frozen water
  base(); g.drawImage(sheet, ...WATER.strip.slice(0, 4), WATER.strip[4], WATER.strip[5], WATER.strip[2], WATER.strip[3]);

  // the pool trembles, and a ring spreads from each drop
  const w = pool.getContext('2d');
  w.globalCompositeOperation = 'source-over';
  w.clearRect(0, 0, pw, ph);
  for (let y = 0; y < ph; y += 2) {
    const dx = 1.7 * sin(y * 0.2 - t * 3.4) + 0.9 * sin(y * 0.47 + t * 2.3), dy = 1.3 * sin(y * 0.16 - t * 4.1);
    w.drawImage(sheet, WATER.pool[0], clamp(WATER.pool[1] + y + dy, 0, ph - 2), pw, 2, dx, y, pw, 2);
  }
  let dip = 0;
  const splashes = [];
  for (let n = newest; n * GAP + FALL > t - 1.6; n--) {
    const a = t - n * GAP - FALL, big = heavy(n);
    if (a < 0) continue;
    if (big) dip += 2.6 * Math.exp(-3.2 * a) * sin(9 * a);
    if (a < 0.8) splashes.push([n, a, big]);
    if (!big && n % 2) continue;
    const u = a / 1.5, r = 5 + (big ? 92 : 70) * u ** 0.8;
    for (const [shift, light] of [[0, true], [2.2, false]]) {
      w.beginPath();
      w.ellipse(landsAt(n) - px, LAND[1] - py + shift, r, r * 0.4, 0, 0, 2 * PI);
      w.globalAlpha = (big ? 0.6 : 0.34) * (1 - u) ** 1.6;
      w.lineWidth = mix(2.4, 1.2, u);
      w.strokeStyle = light ? '#eef0fa' : '#0c0a12';
      w.stroke();
    }
  }
  w.globalAlpha = 1; w.globalCompositeOperation = 'destination-in'; w.drawImage(mask, 0, 0);
  g.drawImage(pool, px, py);
  // the flowers at its edge dip when a heavy drop lands
  base(1, dip * 0.25, dip); g.drawImage(petals[0], px, py);
  base(1, -dip * 0.2, dip * 0.8); g.drawImage(petals[1], px, py);

  // joined up like a chain at the spout, coming apart into drops on the way down
  for (let n = floor((t - FALL) / GAP) + 1; n <= newest; n++) {
    const a = t - n * GAP, v = V0 + G * a, y = SPOUT[1] + V0 * a + G * a * a / 2, down = (y - SPOUT[1]) / (LAND[1] - SPOUT[1]);
    const x = mix(SPOUT[0], landsAt(n), down) + 1.6 * sin(y * 0.045 - t * 3) * (1 - down);
    const apart = clamp((y - 815 - 50 * rnd(3, n, 33)) / 55), big = heavy(n) ? 1.15 : 0.92;
    if (apart < 1) {
      const link = WATER.links[floor(rnd(4, n, 34) * 4)], flip = rnd(5, n, 35) < 0.5 ? -1 : 1;
      base(clamp((y - SPOUT[1] + 6) / 22) * (1 - apart), x, y, flip * mix(1, 0.72, down * 2.5), (v * GAP + 12) / (link[3] - 9));
      stamp(link);
    }
    if (apart > 0) {
      const wobble = 0.13 * sin(a * 15 + n) * (1 - down * 0.5), show = apart * clamp((LAND[1] + 4 - y) / 14);
      base(show, x, y, big * (1 + wobble), big * (1.04 - wobble));
      stamp(WATER.drops[floor(rnd(6, n, 36) * 4)]);
      if (rnd(7, n, 37) < 0.6) {
        base(show, x + 9 * (rnd(8, n, 38) - 0.5), y - v * GAP * mix(0.38, 0.6, rnd(9, n, 39)));
        stamp(WATER.beads[n & 1]);
      }
    }
  }
  // and a few tiny ones jump back up
  for (const [n, a, big] of splashes) for (let i = 0; i < (big ? 7 : 2); i++) {
    const r = q => rnd(20 + i, n, q), up = mix(60, big ? 165 : 105, r(41)), y = -up * a + G * a * a / 2;
    if (y > 4) continue;
    const size = mix(0.28, big ? 0.62 : 0.45, r(42));
    base(0.9 * clamp((4 - y) / 6), landsAt(n) + (r(43) - 0.5) * (big ? 150 : 90) * a, LAND[1] + y, size, size);
    stamp(WATER.beads[0]);
  }
}

function makePieces(scene, share) {
  const all = [];
  let i = 0;
  for (const l of scene.layers) for (let k = 0; k < max(1, l.n * share); k++) {
    const id = ++i, r = (n, q) => rnd(id, n, q);
    const pick = (range, q) => range && mix(range[0], range[1], r(0, q));
    all.push({ ...l, r, size: pick(l.size, 11), speed: pick(l.speed, 12), life: pick(l.life, 13), alpha: pick(l.alpha, 14),
      w: mix(0.8, 1.7, r(0, 15)), ph: r(0, 16) * 2 * PI, lag: r(0, 17) * 100, scale: 1, fade: 1, turn: 0, flip: 1 });
  }
  return all;
}

export function start() {
  const hero = document.getElementById('hero'), year = document.getElementById('year'), still = matchMedia('(prefers-reduced-motion: reduce)');
  if (!year || still.matches) return null;
  let quality = 1, frame = 0, last = 0, slow = 0, counted = 0;
  const shows = [];

  hero.querySelectorAll('.slide[data-motion]').forEach(slide => {
    const scene = SCENES[slide.dataset.motion], img = slide.querySelector('img');
    if (!scene || !img) return;
    const show = { slide, img, scene, seen: false, t: 60, art: null, pieces: null, canvas: null };
    shows.push(show);
    new IntersectionObserver(es => { show.seen = es.at(-1).isIntersecting; wake(); }).observe(slide);
    if (!img.classList.contains('in')) img.addEventListener('load', wake, { once: true });
  });

  function setUp(show) {
    const c = document.createElement('canvas');
    c.className = 'motion';
    c.setAttribute('aria-hidden', 'true');
    show.slide.querySelector('picture').after(c);
    show.canvas = c; show.g = c.getContext('2d');
    const begin = sheet => {
      show.art = show.scene.make(sheet);
      fit(show);
      new ResizeObserver(() => fit(show)).observe(show.slide);
      requestAnimationFrame(() => c.classList.add('in'));
    };
    if (!show.scene.sheet) return begin();
    // a scene made of pieces of the photo waits for them; without them the photo simply stays still
    const sheet = new Image();
    sheet.onload = () => begin(sheet);
    sheet.src = show.img.dataset.src.replace('.jpg', show.scene.sheet);
  }
  function fit(show) {
    const w = show.slide.clientWidth, h = show.slide.clientHeight;
    if (!w || !h) return;
    show.dpr = min(devicePixelRatio || 1, quality < 1 ? 1.25 : 2);
    show.canvas.width = Math.round(w * show.dpr); show.canvas.height = Math.round(h * show.dpr);
    show.w = w; show.h = h; show.unit = clamp(w / 400, 0.85, 1.7);
    show.cap = show.slide.querySelector('.cap')?.offsetTop ?? h;
    const iw = show.img.naturalWidth || 3, ih = show.img.naturalHeight || 4;
    const k = (getComputedStyle(show.img).objectFit === 'contain' ? min : max)(w / iw, h / ih);
    show.photo = (x, y) => [(w - iw * k) / 2 + x * iw * k, (h - ih * k) / 2 + y * ih * k];
    show.pieces = makePieces(show.scene, quality * clamp((w * h) / 340000, 0.6, 1.6));
  }
  function paint(show) {
    const { g, art, dpr, unit } = show;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, show.canvas.width, show.canvas.height);
    if (show.scene.paint) return show.scene.paint(show);
    for (const p of show.pieces) {
      p.clock = show.t + p.lag;
      show.scene.draw(p, show);
      const s = p.size * unit * p.scale;
      // the caption and Follow stay clear: everything melts away just above them
      const alpha = p.alpha * p.fade * clamp((show.cap - 6 - s / 2 - p.y) / 70);
      if (alpha < 0.01 || p.x < -s || p.x > show.w + s || p.y < -s) continue;
      const co = cos(p.turn) * s * dpr, si = sin(p.turn) * s * dpr;
      const f = p.flip < 0 ? min(-0.15, p.flip) : max(0.15, p.flip);
      g.globalAlpha = alpha;
      g.setTransform(co * f, si * f, -si, co, p.x * dpr, p.y * dpr);
      g.drawImage(art[p.art], -0.5, -0.5, 1, 1);
    }
  }
  // the slides next door touch the screen's edge, which the observer counts as seen, so look at the scroll too
  const ready = show => show.seen && show.img.classList.contains('in')
    && abs(show.slide.offsetLeft - year.scrollLeft) < year.clientWidth - 1;
  function tick(now) {
    frame = 0;
    const on = shows.filter(ready);
    if (!on.length) { last = 0; return; }
    const gap = last ? now - last : 16;
    last = now;
    for (const show of on) {
      if (!show.canvas) setUp(show);
      show.t += min(gap, 60) / 1000;
      if (show.pieces) paint(show);
    }
    // a phone that cannot keep up gets fewer pieces and a coarser canvas (twice at most)
    if (gap < 250) { slow += gap; counted++; }
    if (counted === 60) {
      if (slow / counted > 27 && quality > 0.4) { quality *= 0.6; shows.forEach(s => s.art && fit(s)); }
      slow = counted = 0;
    }
    frame = requestAnimationFrame(tick);
  }
  year.addEventListener('scroll', wake, { passive: true });
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }
  return { shows, paint, setUp };
}
