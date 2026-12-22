// The photo map: areas, swiping, full screen, seasons, replay and the mood filter, on a phone and a laptop.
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
  const areas = await p.$$eval('.pm-print', l => l.map(e => e.dataset.a));
  ok(`${n}: a print for every area`, areas.length === 11, areas.join());
  let s, blank = [];
  for (const a of areas) {
    await p.evaluate(a => document.querySelector(`.pm-print[data-a=${a}]`).click(), a); await p.waitForTimeout(900);
    s = await st(); if (!s.near || !s.strip || !s.cap) blank.push(a);
    await p.click('#pmback'); await p.waitForTimeout(750);
  }
  ok(`${n}: every area opens with photos and a caption`, !blank.length, blank.join());
  await p.click('.pm-print[data-a=tokyo]'); await p.waitForTimeout(1000);
  const c1 = (await st()).cap;
  await p.evaluate(() => document.getElementById('pmstrip').scrollBy({ left: 500, behavior: 'instant' })); await p.waitForTimeout(900);
  const c2 = (await st()).cap; ok(`${n}: swiping changes the photo`, c1 !== c2, c1);
  await p.screenshot({ path: S + 'map-' + n + '.png' });
  await p.click('#pmstrip button.on'); await p.waitForTimeout(700);
  ok(`${n}: the middle photo opens full screen`, await p.evaluate(() => document.getElementById('lb').open));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.click('#pmback'); await p.waitForTimeout(800); await season('winter'); s = await st();
  ok(`${n}: winter shows fewer areas`, s.season === 'winter' && s.prints < 11 && s.prints > 0, JSON.stringify(s));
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
