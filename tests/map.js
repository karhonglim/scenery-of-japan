// The photo map: enlarging a photo, areas, swiping, full screen, seasons, replay and the mood filter, on a phone and a laptop.
const { chromium, devices } = require('playwright');
const S = process.env.OUT || '/tmp/';
const U = process.argv[2] || 'http://localhost:8811/';
let bad = 0;
const ok = (name, pass, more = '') => { if (!pass) bad++; console.log(pass ? 'PASS' : 'FAIL', name, pass ? '' : more); };
const run = async (b, n, o) => {
  const ctx = await b.newContext(o); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(U, { waitUntil: 'load' });
  await p.evaluate(() => document.getElementById('atlas').scrollIntoView({ behavior: 'instant' }));
  await p.waitForSelector('.pm-print'); await p.waitForTimeout(1200);
  const st = () => p.evaluate(() => ({
    near: document.getElementById('atlas').classList.contains('near'), prints: document.querySelectorAll('.pm-print').length,
    strip: document.querySelectorAll('#pmstrip button').length, cap: document.getElementById('pmcap').textContent,
    play: document.getElementById('play').textContent, season: document.querySelector('#pmseasons [aria-pressed=true]')?.dataset.s }));
  const season = async s => { await p.click(`#pmseasons [data-s=${s}]`); await p.waitForTimeout(900); };
  await season('all');
  const pins = await p.$$eval('.pm-print', l => l.map(e => { const r = e.getBoundingClientRect(); return { a: e.dataset.a, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  const areas = [...new Set(pins.map(q => q.a))], w = await p.evaluate(() => innerWidth);
  ok(`${n}: a print for every area`, pins.length === 11 && areas.length === 11, pins.length + ' ' + areas.join());
  ok(`${n}: photos are on screen and large enough to tap`, pins.every((q, i) => q.x >= -1 && q.x + q.w <= w + 1 && q.w >= 43 && q.h >= 53), JSON.stringify(pins[0]));
  // each photo enlarges whole: inside the map, clear of the bars, with its place named; a finger's second tap opens the area
  await p.evaluate(() => { document.getElementById('atlas').scrollIntoView({ behavior: 'instant' }); }); await p.waitForTimeout(300);
  const peek = () => p.evaluate(() => { const e = document.getElementById('pmpeek'), m = document.getElementById('pm').getBoundingClientRect(), r = e.getBoundingClientRect();
    return { open: e.classList.contains('open'), text: e.textContent, img: e.querySelector('img').complete && /thumb|mid/.test(e.querySelector('img').currentSrc), w: r.width, in: r.left >= 0 && r.right <= innerWidth && r.top >= Math.max(0, m.top) && r.bottom <= innerHeight - (innerWidth < 900 ? 68 : 0) }; });
  // a real press, held until up(): touches go through the browser's own input, as a finger's do
  const cdp = await ctx.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const down = async q => { const x = q.x + q.w / 2, y = q.y + q.h / 2; if (o.hasTouch) return touch('touchStart', x, y); await p.mouse.move(x, y); await p.mouse.down(); };
  const up = () => o.hasTouch ? touch('touchEnd') : p.mouse.up();
  const near = () => p.evaluate(() => document.getElementById('atlas').classList.contains('near'));
  const wrong = [], now = await p.$$eval('.pm-print', l => l.map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, name: window.atlasData.label(window.atlasData.photos.find(p => p.id === e.dataset.id)) }; }));
  const bar = await p.evaluate(() => innerHeight - (innerWidth < 900 ? 76 : 0));
  for (const q of now.filter(q => q.y + q.h / 2 < bar)) {
    await down(q); await p.waitForTimeout(560); const k = await peek();
    if (!k.open || !k.in || k.w < 150 || !k.text.includes(q.name)) wrong.push(q.name + JSON.stringify(k));
    await up(); await p.waitForTimeout(60); if ((await peek()).open || await near()) wrong.push('not back to normal: ' + q.name);
  }
  ok(`${n}: every photo enlarges`, !wrong.length, wrong.join(' | '));
  if (!o.hasTouch) { await p.mouse.move(now[4].x + 20, now[4].y + 20); await p.waitForTimeout(400); ok(`${n}: resting the mouse does not enlarge`, !(await peek()).open); }
  await down(now[4]); await p.waitForTimeout(900); ok(`${n}: the large photo loads`, (await peek()).img, JSON.stringify(await peek()));
  await p.screenshot({ path: S + 'map-peek-' + n + '.png' });
  if (o.hasTouch) {
    const y0 = await p.evaluate(() => scrollY); await touch('touchMove', now[4].x + 20, now[4].y - 40); await touch('touchMove', now[4].x + 20, now[4].y - 120); await p.waitForTimeout(100);
    ok(`${n}: a finger that moves keeps the photo`, (await peek()).open && await p.evaluate(y => scrollY === y, y0)); await up(); await p.waitForTimeout(300);
    const m = now[4]; await touch('touchStart', m.x + 20, m.y + 20); for (let i = 1; i <= 8; i++) await touch('touchMove', m.x + 20, m.y + 20 - i * 15); await p.waitForTimeout(400);
    ok(`${n}: a swipe on a photo scrolls the page`, !(await peek()).open && await p.evaluate(y => scrollY > y, y0)); await up(); await p.waitForTimeout(700);
    await p.evaluate(() => document.getElementById('atlas').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(300);
  } else await up();
  await p.waitForTimeout(300);
  await down(now[4]); await p.waitForTimeout(60); await up(); await p.waitForTimeout(900);
  ok(`${n}: a quick tap opens the area`, await near() && !(await peek()).open);
  await p.click('#pmback'); await p.waitForTimeout(750);
  let s, blank = [];
  for (const a of areas) {
    await p.evaluate(a => document.querySelector(`.pm-print[data-a=${a}]`).click(), a); await p.waitForTimeout(900);
    s = await st(); if (!s.near || !s.strip || !s.cap) blank.push(a);
    await p.click('#pmback'); await p.waitForTimeout(750);
  }
  ok(`${n}: every area opens with photos and a caption`, !blank.length, blank.join());
  await p.evaluate(() => document.querySelector('.pm-print[data-a=tokyo]').click()); await p.waitForTimeout(1000);
  const c1 = (await st()).cap;
  await p.evaluate(() => document.getElementById('pmstrip').scrollBy({ left: 500, behavior: 'instant' })); await p.waitForTimeout(900);
  const c2 = (await st()).cap; ok(`${n}: swiping changes the photo`, c1 !== c2, c1);
  await p.screenshot({ path: S + 'map-' + n + '.png' });
  await p.click('#pmstrip button.on'); await p.waitForTimeout(700);
  ok(`${n}: the middle photo opens full screen`, await p.evaluate(() => document.getElementById('lb').open));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.click('#pmback'); await p.waitForTimeout(800); await season('winter'); s = await st();
  ok(`${n}: winter shows fewer photos`, s.season === 'winter' && s.prints < pins.length && s.prints > 0, JSON.stringify(s));
  // a real tap with the button just above the tab bar: p.click() may scroll the map away, which stops the replay by design
  const tapPlay = async () => {
    await p.evaluate(() => { const r = document.getElementById('play').getBoundingClientRect(); if (r.bottom > innerHeight - 80) scrollBy({ top: r.bottom - (innerHeight - 90), behavior: 'instant' }); });
    await p.waitForTimeout(300); const r = await p.locator('#play').boundingBox(), x = r.x + 30, y = r.y + 20;
    await (o.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  };
  await tapPlay(); await p.waitForTimeout(3600); s = await st();
  ok(`${n}: replay moves through the days`, s.play === 'Pause' && /day [3-9] of/.test(s.cap), JSON.stringify(s));
  await tapPlay(); await p.waitForTimeout(200); const day = (await st()).cap; await p.waitForTimeout(1900); s = await st();
  ok(`${n}: replay pauses`, s.play === 'Continue' && s.cap === day, JSON.stringify(s));
  await p.click('#pmback'); await p.waitForTimeout(800); s = await st();
  ok(`${n}: back to all of Japan`, !s.near && s.play === 'Replay my trips', JSON.stringify(s));
  ok(`${n}: nothing wider than the screen`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok(`${n}: no errors`, !errs.length, errs.join());
  await ctx.close();
};
(async () => {
  const b = await chromium.launch();
  await Promise.all([run(b, 'phone', devices['iPhone 13']), run(b, 'laptop', { viewport: { width: 1440, height: 900 } })]);
  await b.close(); process.exit(bad ? 1 : 0);
})();
