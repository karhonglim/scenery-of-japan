// With the menu open, the cover's photo and what moves over it are dimmed as one: no paler strip around the water.
//   node tests/dim.js http://localhost:8822/scenery-of-japan/
const { chromium, devices } = require('playwright');
(async () => {
  const U = process.argv[2] || 'http://localhost:8811/', b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const ok = (name, pass, info = '') => console.log(pass ? 'PASS' : 'FAIL', name, info);
  await Promise.all(Object.entries({ phone: devices['iPhone 13'], laptop: { viewport: { width: 1440, height: 900 } } }).map(async ([kind, opts]) => {
    const ctx = await b.newContext(opts); await ctx.route(/gc\.zgo\.at/, r => r.abort());
    const p = await ctx.newPage(), S = '.slide[data-motion=water]';
    await p.addInitScript(() => localStorage.setItem('seen-hint', '1'));
    await p.goto(U, { waitUntil: 'load' });
    // once the slideshow has started, stop it and go to the cover with the water
    await p.waitForSelector('#hero .slide.live'); await p.waitForTimeout(400);
    await p.evaluate(() => { const play = document.querySelector('#hero .play'); if (!play.classList.contains('paused')) play.click(); });
    await p.evaluate(s => document.getElementById('year').scrollTo({ left: document.querySelector(s).offsetLeft, behavior: 'instant' }), S);
    await p.waitForSelector(`${S}.live .motion.in`, { timeout: 20000 }); await p.waitForTimeout(900);
    // two patches of petals beside the stream, in photo pixels (water.js): one on the strip the water is drawn on, one just outside it
    const patch = await p.evaluate(s => {
      const r = document.querySelector(s).getBoundingClientRect(), i = document.querySelector(s + ' img'), k = Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight), u = k * i.naturalWidth / 1500;
      const at = (x, y) => [r.x + (r.width - i.naturalWidth * k) / 2 + x * u, r.y + (r.height - i.naturalHeight * k) / 2 + y * u];
      const box = (x0, x1) => { const [x, y] = at(x0, 900), [x2, y2] = at(x1, 1120); return { x, y, width: x2 - x, height: y2 - y }; };
      return { water: box(739, 748), beside: box(712, 721) };
    }, S);
    const runs = await p.evaluate(s => { const c = document.querySelector(s + ' .motion'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let n = 3; n < d.length; n += 4) if (d[n]) return true; return false; }, S);
    ok(`${kind}: the water runs`, runs);
    const colour = async clip => { const png = (await p.screenshot({ clip })).toString('base64'); return p.evaluate(async src => {
      const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, sum = [0, 0, 0]; for (let n = 0; n < d.length; n += 4) for (const q of [0, 1, 2]) sum[q] += d[n + q];
      return sum.map(v => v / (d.length / 4)); }, png); };
    const both = async () => ({ water: await colour(patch.water), beside: await colour(patch.beside) });
    const shut = await both();
    if (opts.hasTouch) await p.touchscreen.tap(120, 200); else await p.locator('#hero .share').focus();   // a tap opens the menu; on a laptop, reaching its buttons by keyboard
    await p.waitForFunction(() => document.getElementById('hero').classList.contains('open')); await p.waitForTimeout(700);
    const open = await both(), shade = await p.evaluate(s => getComputedStyle(document.querySelector(s)).backgroundColor.match(/\d+/g).map(Number), S);
    // how much of the photo is left over its season's shade
    const left = k => [0, 1, 2].reduce((t, q) => t + (open[k][q] - shade[q]) / (shut[k][q] - shade[q]), 0) / 3;
    ok(`${kind}: the open menu dims the water and the photo beside it alike`, Math.abs(left('water') - left('beside')) < 0.04, `${left('water').toFixed(2)} and ${left('beside').toFixed(2)}`);
    await ctx.close();
  }));
  await b.close();
})();
