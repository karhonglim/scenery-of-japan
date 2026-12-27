// The cover, the year in 72 small seasons, and "Find your season" under it, on a phone and a laptop.
//   node tests/small-seasons.js http://localhost:8822/scenery-of-japan/
const { chromium } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/', OUT = process.env.OUT || '/tmp/site-checks/';
require('fs').mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (yes, what, more = '') => { if (!yes) bad++; console.log((yes ? 'PASS ' : 'FAIL ') + what + (yes || !more ? '' : ': ' + JSON.stringify(more))); };
const on = p => p.evaluate(() => { const s = document.querySelector('#year .slide.on'); return { n: +s.dataset.n, name: s.querySelector('h2').textContent, edge: s.classList.contains('edge'), full: !!s.querySelector('img.in'), blank: s.classList.contains('blank'), at: +document.querySelector('.rule').getAttribute('aria-valuenow'), left: Math.round(s.getBoundingClientRect().left) }; });
// the clock is held at a day in Japan
const at = async (c, iso) => c.addInitScript(t => { const D = Date, off = t - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; }, Date.parse(iso));
async function open(b, opt, iso, hash = '') {
  const c = await b.newContext(opt), errors = [];
  if (iso) await at(c, iso);
  const p = await c.newPage();
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(U + hash); await p.waitForTimeout(1500);
  return { c, p, errors };
}
(async () => {
  const b = await chromium.launch();
  const phone = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, laptop = { viewport: { width: 1440, height: 900 } };
  await Promise.all([
    (async () => {   // the date decides the page, by the date in Japan
      for (const [iso, n] of [['2026-12-27T03:00:00Z', 65], ['2026-12-31T16:00:00Z', 66], ['2027-01-03T12:00:00Z', 66], ['2027-02-03T12:00:00Z', 72], ['2027-02-03T15:30:00Z', 1], ['2027-08-20T00:00:00Z', 39]]) {
        const { c, p } = await open(b, phone, iso), s = await on(p);
        ok(s.n === n && s.at === n && Math.abs(s.left) < 2, `opens on small season ${n} at ${iso}`, s);
        await c.close();
      }
    })(),
    (async () => {   // links
      for (const [hash, n] of [['#season-58', 58], ['#s-spring-1-sakura-hill', 13]]) {
        const { c, p } = await open(b, phone, null, hash), s = await on(p);
        ok(s.n === n, `${hash} opens small season ${n}`, s); await c.close();
      }
      const { c, p } = await open(b, phone, null, '#s-autumn-2-kiyomizu-light-up');
      ok(await p.evaluate(() => document.getElementById('lb')?.open), 'a link to a photo that used to be on the cover opens the photo'); await c.close();
    })(),
    (async () => {   // a phone: swipe, slide along the marks, tap a mark, round the end of the year
      const { c, p, errors } = await open(b, phone, '2026-12-27T03:00:00Z');
      const cdp = await c.newCDPSession(p);
      const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      const swipe = async (x0, x1, y = 300) => { await touch('touchStart', x0, y); for (let i = 1; i <= 8; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 8, y); await p.waitForTimeout(14); } await touch('touchEnd'); await p.waitForTimeout(900); };
      await p.waitForTimeout(900);
      ok(await p.locator('#hero .hint.show').count() === 1, 'the first visit says what the marks are');
      await swipe(330, 60); let s = await on(p); ok(s.n === 66 && !s.left, 'a swipe goes to the next small season', s);
      ok(await p.locator('#hero .hint.show').count() === 0, 'and the line is gone');
      await swipe(60, 330); s = await on(p); ok(s.n === 65, 'a swipe back returns', s);
      const m = k => p.evaluate(k => { const r = document.querySelectorAll('.rule i')[k].getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 6]; }, k);
      const [x0, y0] = await m(64), [x1] = await m(38), seen = [];
      await touch('touchStart', x0, y0);
      for (let i = 1; i <= 30; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 30, y0); await p.waitForTimeout(16); if (i % 6 === 0) seen.push((await on(p)).n); }
      ok(await p.locator('#hero.turning').count() === 1 && seen.every((n, i) => !i || n < seen[i - 1]), 'sliding along the marks turns the year', seen);
      await p.screenshot({ path: OUT + 'turning.png' });
      await touch('touchEnd'); await p.waitForTimeout(900); s = await on(p);
      ok(s.n === 39 && s.blank && !s.left, 'and rests on the page under the thumb, a blank one', s);
      ok(await p.locator('#hero.turning').count() === 0, 'and the pages are back');
      const [x2, y2] = await m(57);
      await p.touchscreen.tap(x2, y2); await p.waitForTimeout(2300); s = await on(p);
      ok(s.n === 58 && s.full, 'a tap on a mark runs to it', s);
      await p.touchscreen.tap((await m(64))[0], y2); await p.waitForTimeout(1500); s = await on(p); ok(s.n === 65, 'a tap on Today returns', s);
      await p.evaluate(() => window.seasonOnCover(72)); await p.waitForTimeout(2200);
      await swipe(330, 60); s = await on(p); ok(s.n === 1 && !s.edge && !s.left, 'the year goes round from 72 to 1', s);
      await swipe(60, 330); s = await on(p); ok(s.n === 72 && !s.edge, 'and back from 1 to 72', s);
      await p.touchscreen.tap(180, 260); await p.waitForTimeout(700);
      ok(await p.evaluate(() => document.getElementById('hero').classList.contains('open') && +getComputedStyle(document.querySelector('.acts')).opacity === 1), 'a tap brings up Story, Share and Book');
      ok(/book\/(winter|spring)\/$/.test(await p.locator('.tobook').getAttribute('href')), 'Book leads to the season\'s book');
      await p.screenshot({ path: OUT + 'menu.png' });
      await p.touchscreen.tap(180, 260); await p.waitForTimeout(500);
      ok(await p.locator('#hero.open').count() === 0, 'a second tap puts them away');
      await p.touchscreen.tap(180, 260); await p.touchscreen.tap(180, 260); await p.waitForTimeout(150);
      ok(await p.locator('#hero .heart').count() === 1, 'a double tap is a like');
      await touch('touchStart', 180, 260); await p.waitForTimeout(700);
      ok(await p.evaluate(() => document.body.classList.contains('clean')), 'holding clears the words'); await touch('touchEnd');
      // from the marks a finger can still scroll the page
      await p.waitForTimeout(300);
      ok(await p.evaluate(() => getComputedStyle(document.querySelector('.rule')).touchAction) === 'pan-y', 'the page scrolls from the marks too');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing sticks out sideways');
      ok(!errors.length, 'no errors on the phone', errors);
      await c.close();
    })(),
    (async () => {   // the birthday
      const { c, p, errors } = await open(b, { ...phone, acceptDownloads: true }, '2026-12-27T03:00:00Z');
      ok(await p.evaluate(() => { const [d, m] = document.querySelectorAll('.yours select'); return d.value === '27' && m.value === '12'; }), 'Find your season starts on today');
      await p.locator('.yours').scrollIntoViewIfNeeded();
      const label = () => p.locator('.yo-card').getAttribute('aria-label');
      for (const [d, m, want] of [['24', '11', 'rainbows hide'], ['20', '8', 'thick fog comes down'], ['29', '2', 'mist begins to drift'], ['3', '2', 'hens begin to lay'], ['4', '2', 'the east wind melts the ice'], ['1', '1', 'wheat sprouts under the snow']]) {
        await p.selectOption('.yours [name=m]', m); await p.selectOption('.yours [name=d]', d);
        ok((await label()).startsWith('I was born when ' + want), `${d}/${m}: ${want}`, await label());
      }
      await p.selectOption('.yours [name=d]', '24'); await p.selectOption('.yours [name=m]', '11'); await p.waitForTimeout(1200);
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 9000 }), p.click('.yo-story')]);
      await dl.saveAs(OUT + 'born.jpg'); ok(/season|born/.test(dl.suggestedFilename()), 'the Story picture is made', dl.suggestedFilename());
      await p.screenshot({ path: OUT + 'yours.png' });
      await p.click('.yo-see'); await p.waitForTimeout(3200);
      ok((await on(p)).n === 58 && await p.evaluate(() => scrollY < 5), 'See it on the cover turns the cover to it', await on(p));
      ok(!errors.length, 'no errors', errors);
      await c.close();
    })(),
    (async () => {   // a laptop
      const { c, p, errors } = await open(b, laptop, '2026-12-27T03:00:00Z');
      const mid = async () => { const r = await p.evaluate(() => { const r = document.querySelector('.slide.on').getBoundingClientRect(); return (r.left + r.right) / 2; }); return Math.abs(r - 720) < 3; };
      let s = await on(p); ok(s.n === 65 && await mid(), 'laptop: today in the middle', s);
      await p.mouse.click(1250, 400); await p.waitForTimeout(1100); s = await on(p); ok(s.n === 66 && await mid(), 'laptop: a click on the page beside it turns to it', s);
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); s = await on(p); ok(s.n === 67 && s.blank, 'laptop: the arrow keys turn too', s);
      await p.focus('.rule'); await p.keyboard.press('Home'); await p.waitForTimeout(2200); s = await on(p); ok(s.n === 1 && await mid(), 'laptop: Home on the marks goes to the first', s);
      const x = await p.evaluate(() => [...document.querySelectorAll('.rule i')].map(i => i.getBoundingClientRect().left));
      await p.mouse.move(x[0], 835); await p.mouse.down(); await p.mouse.move(x[20], 835, { steps: 25 }); await p.waitForTimeout(80); await p.screenshot({ path: OUT + 'laptop-turning.png' });
      await p.mouse.move(x[52], 835, { steps: 30 }); await p.mouse.up(); await p.waitForTimeout(1200); s = await on(p); ok(s.n === 53 && await mid() && s.full, 'laptop: dragging along the marks', s);
      await p.screenshot({ path: OUT + 'laptop.png' });
      ok(!errors.length, 'laptop: no errors', errors);
      await c.close();
    })(),
  ]);
  await b.close();
  console.log(bad ? bad + ' failed' : 'all passed');
  process.exit(bad ? 1 : 0);
})();
