// Full-screen photos follow the finger, on a place page and on /album/; and a season's book turns open.
//   node tests/swipe.js http://localhost:8822/scenery-of-japan/
const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
let bad = 0;
const ok = (name, good, note = '') => { if (!good) bad++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(note)); };
(async () => {
  const b = await chromium.launch();
  const open = async (path, opt, tile) => {
    const c = await b.newContext({ ...opt, serviceWorkers: 'block' }), p = await c.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(U + path); await p.waitForTimeout(1200);
    const s = await c.newCDPSession(p);
    if (tile) { await p.locator(tile).nth(3).scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.locator(tile).nth(3).click(); await p.waitForTimeout(1200); }
    return { c, p, s, errors };
  };
  const phone = devices['iPhone 13'], laptop = { viewport: { width: 1440, height: 900 } };
  const touch = (s, type, x, y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (p, s, x0, y0, x1, y1, hold) => {
    await touch(s, 'touchStart', x0, y0);
    for (let i = 1; i <= 12; i++) { await touch(s, 'touchMove', x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12); await p.waitForTimeout(30); }
    const mid = hold && await p.evaluate(hold);
    await touch(s, 'touchEnd'); await p.waitForTimeout(700);
    return mid;
  };
  const VIEWS = [
    { path: 'places/tokyo/', tile: '.pg-tiles [data-ph]', dlg: '.pg-view', stage: '.pg-vstage', frame: '.pg-vframe', name: 'place page' },
    { path: 'album/', tile: '#grid button', dlg: '#lb', stage: '#lbs', frame: '#lbf', name: 'album' },
  ];
  await Promise.all(VIEWS.flatMap(v => [
    (async () => {
      const { c, p, s, errors } = await open(v.path, phone, v.tile);
      const state = () => p.evaluate(v => { const d = document.querySelector(v.dlg), f = document.querySelector(v.frame), r = f.getBoundingClientRect();
        return { open: d.open, h: d.querySelector('h2').textContent, bg: f.style.backgroundImage, x: Math.round(r.left + r.width / 2), extra: document.querySelectorAll(`${v.stage} > div[aria-hidden]`).length, t: f.style.transform, mat: d.style.getPropertyValue('--mat') }; }, v);
      const hold = `(()=>{const f=document.querySelector('${v.frame}').getBoundingClientRect(),n=document.querySelector('${v.stage} > div[aria-hidden]')?.getBoundingClientRect();return {x:Math.round(f.left+f.width/2),next:n&&Math.round(n.left)}})()`;
      const a = await state();
      ok(`${v.name}: opens`, a.open && a.x === 195, a);
      let m = await drag(p, s, 300, 300, 140, 304, hold);
      ok(`${v.name}: photo follows the finger, the next beside it`, Math.abs(m.x - 35) < 12 && m.next > 100 && m.next < 390, m);
      const n = await state();
      ok(`${v.name}: let go, the next photo is in place`, n.bg !== a.bg && n.x === 195 && !n.extra && !n.t, n);
      await drag(p, s, 100, 300, 260, 300);
      ok(`${v.name}: back again`, (await state()).bg === a.bg, await state());
      await drag(p, s, 300, 300, 250, 300);
      const sm = await state();
      ok(`${v.name}: a small slow move springs back`, sm.bg === a.bg && sm.x === 195 && !sm.extra, sm);
      await drag(p, s, 200, 200, 205, 250);
      ok(`${v.name}: a small pull down springs back`, (await state()).open && !(await state()).mat, await state());
      // two fingers: zoom, then one finger looks around instead of turning
      const two = (type, d) => s.send('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: 195 - d, y: 300, id: 0 }, { x: 195 + d, y: 300, id: 1 }] : [] });
      await two('touchStart', 40); for (let i = 1; i <= 10; i++) { await two('touchMove', 40 + i * 6); await p.waitForTimeout(16); } await two('touchEnd'); await p.waitForTimeout(300);
      const z = await p.evaluate(() => visualViewport.scale);
      const z0 = await p.evaluate(() => visualViewport.pageLeft); await drag(p, s, 250, 300, 120, 300);
      const zs = await state(), z1 = await p.evaluate(() => visualViewport.pageLeft);
      ok(`${v.name}: zooms with two fingers and one finger moves around`, z > 1.5 && zs.bg === a.bg && z1 !== z0, { z, z0, z1 });
      await s.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 }); await p.waitForTimeout(400);
      await drag(p, s, 200, 200, 230, 420); await p.waitForTimeout(500);
      const e = await state();
      ok(`${v.name}: pulled down, it closes`, !e.open && !e.t && !e.mat, e);
      ok(`${v.name}: no errors (phone)`, !errors.length, errors); await c.close();
    })(),
    (async () => {
      const { c, p, errors } = await open(v.path, laptop, v.tile);
      const h = () => p.evaluate(v => document.querySelector(v.frame).style.backgroundImage, v), a = await h();
      for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight');
      for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowLeft');
      await p.waitForTimeout(600); const one = await h();
      await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(600);
      ok(`${v.name}: quick arrow keys keep count`, one !== a && await h() === a);
      ok(`${v.name}: nothing left behind`, await p.evaluate(v => !document.querySelector(`${v.stage} > div[aria-hidden]`), v));
      ok(`${v.name}: no errors (laptop)`, !errors.length, errors); await c.close();
    })(),
    (async () => {
      const { c, p, s } = await open(v.path, { ...phone, reducedMotion: 'reduce' }, v.tile);
      const h = () => p.evaluate(v => document.querySelector(v.frame).style.backgroundImage, v), a = await h();
      await touch(s, 'touchStart', 300, 300); for (let i = 1; i < 9; i++) await touch(s, 'touchMove', 300 - i * 20, 300);
      await touch(s, 'touchEnd'); await p.waitForTimeout(60);
      ok(`${v.name}: less motion: the photo changes without a slide`, await h() !== a && await p.evaluate(() => !document.getAnimations().some(x => x.effect.getTiming().duration > 50 && x.effect.target?.matches?.('.pg-vframe,#lbf'))));
      await c.close();
    })(),
  ]));
  // the book: which animation the page change runs
  const turned = async (opt, from, act) => {
    const { c, p, errors } = await open(from, opt);
    await c.addInitScript(() => addEventListener('pagereveal', e => { window.vt = e.viewTransition ? [] : null; e.viewTransition?.ready.then(() => { window.vt = document.getAnimations().map(a => a.animationName); }); }));
    await act(p); await p.waitForTimeout(1800);
    const r = await p.evaluate(() => window.vt).catch(() => 'gone'); await c.close();
    return { r, errors };
  };
  const into = p => p.evaluate(() => document.querySelector('#hero .slide.live .into').click());
  for (const [name, opt] of [['phone', phone], ['laptop', laptop]]) {
    const o = await turned(opt, '', into);
    ok(`${name}: the cover turns open into the book`, o.r?.includes('bk-turn') && !o.errors.length, o);
    const s = await turned(opt, 'book/winter/', p => p.locator('.bk-x').click());
    ok(`${name}: closing the book swings it shut`, s.r?.includes('bk-turn') && !s.errors.length, s);
  }
  const back = await turned(phone, 'book/winter/', async p => { await p.goto(U + 'places/tokyo/'); await p.evaluate(() => { history.back(); }); });
  ok('Back to a book: a plain fade', !back.r?.includes('bk-turn'), back);
  const less = await turned({ ...phone, reducedMotion: 'reduce' }, '', into);
  ok('less motion: no turn', !less.r?.length, less);
  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
})();
