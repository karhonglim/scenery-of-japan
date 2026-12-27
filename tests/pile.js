// The pages where prints land on each other and one thing never moves: /fuji/ and /book/people/, and the way in on the home page.
//   node tests/pile.js http://localhost:8822/scenery-of-japan/
const { chromium } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const results = [];
const ok = (name, cond, info = '') => results.push([cond ? 'PASS' : 'FAIL', name, info]);
const PAGES = { fuji: ['fuji/', 24], people: ['book/people/', 15] };
const SIZES = { small: [320, 568], app: [375, 553], phone: [390, 776], sideways: [844, 390], tablet: [820, 1106], laptop: [1440, 820], wide: [1920, 1000] };

(async () => {
  const b = await chromium.launch();
  const open = async (path, [width, height], extra = {}) => {
    const phone = width < 900, c = await b.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, ...extra }), errs = [];
    await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(U + path, { waitUntil: 'load' });
    return { c, p, errs };
  };
  // scroll to print n (N: the sheet), as pile.js counts them
  const to = (p, n) => p.evaluate(n => { const w = document.querySelector('.pw'), N = w.querySelectorAll('.pl').length, s = (w.offsetHeight - w.querySelector('.pw-stage').offsetHeight) / (N + .4);
    scrollTo({ top: Math.ceil(n * s), behavior: 'instant' }); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, n);

  // every print, at every size: whole, on top, its point in the same place, its words clear of it and of the bar; then the sheet
  const fits = Object.entries(PAGES).flatMap(([id, [path, N]]) => Object.entries(SIZES).map(async ([tag, size]) => {
    const { c, p, errs } = await open(path, size, { reducedMotion: 'reduce' }), bad = [], points = new Set();
    await p.waitForFunction(() => document.body.style.backgroundColor);
    for (let n = 0; n < N; n++) {
      await to(p, n);
      const m = await p.evaluate(n => {
        const r = e => e.getBoundingClientRect(), l = document.querySelectorAll('.pl'), v = l[n], q = r(v), st = r(document.querySelector('.pw-stage')), bar = r(document.querySelector('.bar'));
        const lines = [...document.querySelectorAll(n ? '.pw-big, .pw-say p' : '.pw-big, .pw-say p, .pw h1, .pw header p')].filter(e => e.offsetHeight).map(e => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; }).flat();
        const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, low = bar.top > innerHeight / 2 ? bar.top : innerHeight, high = bar.top > innerHeight / 2 ? 0 : bar.bottom;
        const cue = [...document.querySelectorAll('.pw-cue:not(.gone) svg')].map(r);
        return { top: v.matches('.top.in') && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)?.closest('.pl') === v,
          at: [q.left + q.width * v.style.getPropertyValue('--x'), q.top + q.height * v.style.getPropertyValue('--y')].map(Math.round).join(),
          whole: q.left >= 5 && q.right <= innerWidth - 5 && q.top >= high + 5 && q.bottom <= low - 5, big: q.width * q.height / innerWidth / innerHeight,
          words: lines.every(t => t.left >= 0 && t.right <= innerWidth && t.top >= high - 1 && t.bottom <= low + 1 && !hit(t, q) && !cue.some(k => hit(t, k))), said: document.querySelector('.pw-say p b').textContent === v.dataset.place,
          size: Math.min(...['.pw h1', '.pw-big'].map(e => parseFloat(getComputedStyle(document.querySelector(e)).fontSize))) };
      }, n);
      points.add(m.at);
      if (!m.top || !m.whole || !m.words || !m.said || m.big < (tag === 'sideways' ? .06 : .08) || m.size < 24) bad.push(n + 1 + ' ' + JSON.stringify(m));
    }
    ok(`${id}, ${tag}: all ${N} prints are whole, in turn, with their words beside them`, !bad.length, bad.join(' | '));
    // a pixel to either side is rounding
    const xy = [...points].map(s => s.split(',').map(Number)), far = k => Math.max(...xy.map(v => v[k])) - Math.min(...xy.map(v => v[k]));
    ok(`${id}, ${tag}: the point never moves`, far(0) <= 1 && far(1) <= 1, [...points].join(' '));
    await to(p, N);
    const s = await p.evaluate(async () => {
      const l = [...document.querySelectorAll('.pl')].map(e => e.getBoundingClientRect()), a = document.querySelector('.pw-all').getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), low = bar.top > innerHeight / 2 ? bar.top : innerHeight;
      const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const imgs = [...document.querySelectorAll('.pl img')]; await Promise.all(imgs.map(i => i.decode().catch(() => {})));
      return { over: l.some((q, i) => l.slice(i + 1).some(k => hit(q, k)) || hit(q, a)), out: l.some(q => q.left < 0 || q.right > innerWidth || q.top < 0 || q.bottom > low), tap: Math.min(...l.map(q => Math.max(q.width, q.height))), lost: imgs.filter(i => !i.naturalWidth).length, wide: document.documentElement.scrollWidth - innerWidth };
    });
    ok(`${id}, ${tag}: the sheet shows them all, apart from each other`, !s.over && !s.out && s.tap >= 44 && !s.lost && s.wide <= 0, JSON.stringify(s));
    ok(`${id}, ${tag}: no errors`, !errs.length, errs.join(' | '));
    await c.close();
  }));

  // by hand: swipes, the full-screen photo, the sheet, keys and Back
  const used = Object.entries(PAGES).map(async ([id, [path, N]]) => {
    const { c, p, errs } = await open(path, SIZES.phone);
    await p.waitForFunction(() => document.body.style.backgroundColor);
    const top = () => p.evaluate(() => [...document.querySelectorAll('.pl')].findIndex(e => e.matches('.top')));
    const s = await c.newCDPSession(p);
    const touch = (type, y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 190, y }] });
    for (let k = 0; k < 2; k++) { await touch('touchStart', 600); for (let i = 1; i <= 12; i++) { await touch('touchMove', 600 - i * 40); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(700); }
    const n = await top();
    ok(`${id}: a swipe lays more prints down`, n >= 2, n);
    await p.locator('.pl.top button').tap(); await p.waitForSelector('dialog.pg-view[open]'); await p.waitForTimeout(700);
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await p.waitForTimeout(900);
    ok(`${id}: a tap opens the photo, and the pile follows to the next one`, await top() === n + 1 && !await p.evaluate(() => !!document.querySelector('dialog[open]')), [n, await top()]);
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(900);
    ok(`${id}: the arrow keys turn the pile`, await top() === n, [n, await top()]);
    await to(p, N); await p.waitForTimeout(1600);
    const box = await p.locator('.pl').nth(4).boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(1500);
    ok(`${id}: a tap on the sheet goes back to that photo`, await top() === 4 && !await p.evaluate(() => !!document.querySelector('dialog[open]')), await top());
    await p.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await p.waitForTimeout(700);
    ok(`${id}: Follow is at the end`, await p.evaluate(() => { const f = document.querySelector('footer a[href*="instagram"]').getBoundingClientRect(); return f.top > 0 && f.bottom < innerHeight; }));
    ok(`${id}: no errors by hand`, !errs.length, errs.join(' | '));
    await c.close();
  });

  // the way in, right under the cover
  const door = ['small', 'phone', 'tablet', 'laptop'].map(async tag => {
    const { c, p, errs } = await open('', SIZES[tag]);
    await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('#fuji').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(1200);
    const m = await p.evaluate(() => { const f = document.querySelector('#fuji'), l = [...f.querySelectorAll('img')]; return { parts: [...document.querySelectorAll('#site main > section')].map(e => e.id).slice(0, 2).join(), n: l.length, lost: l.filter(i => !i.naturalWidth).length, out: l.some(i => { const r = i.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }), wide: document.documentElement.scrollWidth - innerWidth }; });
    ok(`home, ${tag}: four prints under the cover`, m.parts === 'hero,fuji' && m.n === 4 && !m.lost && !m.out && m.wide <= 0, JSON.stringify(m));
    await p.evaluate(() => document.querySelector('#fuji b').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(300);
    const y = await p.evaluate(() => scrollY);
    await p.locator('#fuji b').click(); await p.waitForURL(/\/fuji\/$/); await p.waitForTimeout(700); await p.goBack(); await p.waitForTimeout(2000);
    ok(`home, ${tag}: it opens the page, and Back returns to it`, Math.abs(await p.evaluate(() => scrollY) - y) < 60, [y, await p.evaluate(() => scrollY)]);
    ok(`home, ${tag}: no errors`, !errs.length, errs.join(' | '));
    await c.close();
  });

  await Promise.all([...fits, ...used, ...door]);
  await b.close();
  for (const [r, n, i] of results) console.log(r, n, r === 'FAIL' ? i : '');
  console.log(`${results.filter(r => r[0] === 'PASS').length} of ${results.length} passed`);
})();
