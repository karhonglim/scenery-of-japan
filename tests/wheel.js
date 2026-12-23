// The colour wheel on /album/: petals, tapping, dragging, moods, keys and opening a photo, on a phone and a laptop.
//   node tests/wheel.js http://localhost:8822/scenery-of-japan/
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
let bad = 0, all = 0; const ok = (n, c, i = '') => { all++; if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + n, c ? '' : i); };
(async () => {
  const b = await chromium.launch();
  const run = async (tag, opts) => {
    const c = await b.newContext(opts); await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U + 'album/'); await p.waitForFunction(() => window.atlasData && document.querySelector('#wheel .d'));
    const see = async () => { await p.evaluate(() => { const r = document.querySelector('.wh-dial').getBoundingClientRect(); scrollBy({ top: r.top - 70, behavior: 'instant' }); }); await p.waitForTimeout(1600); };
    await see();
    const dial = () => p.evaluate(() => { const r = document.querySelector('.wh-dial').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; });
    const spot = async (a, k = .8) => { const d = await dial(); return [d.x + Math.sin(a) * d.r * k, d.y - Math.cos(a) * d.r * k]; };
    const now = () => p.evaluate(() => ({ id: document.querySelector('#wheel .sel')?.dataset.id, cap: document.querySelector('#whcap b')?.textContent, img: (i => i.classList.contains('ok') && i.naturalWidth > 0)(document.querySelector('#whpic img')), lit: document.querySelectorAll('#wheel .d:not(.off)').length }));
    const n = await p.evaluate(() => window.atlasData.photos.filter(x => x.ar < 1).length);
    let s = await now(); ok(`${tag}: a petal for every vertical photo, one shown`, s.lit === n && s.img && s.cap, JSON.stringify(s));
    ok(`${tag}: nothing wider than the screen`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // each petal can be reached: 24 places round the circle give different photos
    const ids = new Set();
    for (let k = 0; k < 24; k++) { const q = await spot(k / 24 * Math.PI * 2 + .05); if (opts.hasTouch) await p.touchscreen.tap(...q); else await p.mouse.move(...q); await p.waitForTimeout(60); ids.add((await now()).id); }
    ok(`${tag}: going round shows different photos`, ids.size >= 22, ids.size);
    ok(`${tag}: ... without opening one`, !await p.evaluate(() => document.getElementById('lb').open));
    if (opts.hasTouch) {
      const cdp = await c.newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      const drag = async (x0, y0, dx, dy) => { await t('touchStart', x0, y0); for (let k = 1; k <= 12; k++) { await t('touchMove', x0 + dx * k / 12, y0 + dy * k / 12); await p.waitForTimeout(16); } await t('touchEnd'); await p.waitForTimeout(500); };
      const d = await dial(), was = (await now()).id; await drag(d.x + 40, d.y, -90, 4); ok(`${tag}: a sideways drag on the photo goes on`, (await now()).id !== was);
      ok(`${tag}: ... and doesn't open it`, !await p.evaluate(() => document.getElementById('lb').open));
      const y = await p.evaluate(() => scrollY), [sx, sy] = await spot(1.6), id = (await now()).id; await drag(sx, sy, 2, -160);
      ok(`${tag}: an up and down drag scrolls the page and leaves the photo`, await p.evaluate(() => scrollY) > y + 60 && (await now()).id === id, await p.evaluate(() => scrollY) - y);
      await see();
    }
    // a mood
    await p.evaluate(() => document.querySelector('#chips [data-m=forest]').click()); await p.waitForTimeout(900);
    s = await now(); const f = await p.evaluate(id => ({ mood: window.atlasData.photos.find(x => x.id === id).mood, n: +document.querySelector('#chips [data-m=forest] b').textContent, same: [...document.querySelectorAll('#grid [data-id]')].map(x => x.dataset.id).join() === [...document.querySelectorAll('#wheel .d:not(.off)')].map(x => x.dataset.id).join() }), s.id);
    ok(`${tag}: a mood keeps only its own petals, and shows one of them`, f.mood === 'forest' && s.lit === f.n, JSON.stringify([s, f]));
    ok(`${tag}: the grid is in the wheel's order`, f.same);
    // keys
    await p.focus('#wheel'); const k0 = (await now()).id; for (let k = 0; k < f.n; k++) await p.keyboard.press('ArrowRight'); ok(`${tag}: the arrow keys go all the way round`, (await now()).id === k0);
    await p.keyboard.press('ArrowRight'); ok(`${tag}: ... one at a time, said aloud`, (await now()).id !== k0 && await p.evaluate(() => document.getElementById('wheel').getAttribute('aria-valuetext').startsWith(document.querySelector('#whcap b').textContent)));
    // the photo in the middle opens
    await see(); const cap = (await now()).cap; if (opts.hasTouch) await p.tap('#whpic'); else await p.click('#whpic'); await p.waitForTimeout(900);
    const lb = await p.evaluate(() => ({ open: document.getElementById('lb').open, t: document.getElementById('lbt').textContent })); ok(`${tag}: the photo in the middle opens full screen`, lb.open && lb.t.replace(/\W/g, '').startsWith(cap.split(',')[0].replace(/\W/g, '')), JSON.stringify([lb, cap]));
    ok(`${tag}: no errors`, !errs.length, errs.join()); await c.close();
  };
  await Promise.all([run('phone', devices['iPhone 13']), run('small', { ...devices['iPhone SE'] }), run('laptop', { viewport: { width: 1440, height: 900 } }), run('calm', { ...devices['iPhone 13'], reducedMotion: 'reduce' })]);
  await b.close(); console.log(bad ? `${bad} FAILED` : `${all}/${all} passed`); process.exit(bad ? 1 : 0);
})();
