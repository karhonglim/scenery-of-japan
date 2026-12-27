// The season books and the book of people: the way in from the cover, swiping, the last page, "When and where", Back, and small screens.
// usage: node book.js <site url ending in /scenery-of-japan/>
const { chromium } = require('playwright');
const SITE = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const results = [];
const ok = (name, cond, info = '') => results.push([cond ? 'PASS' : 'FAIL', name, info]);
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

(async () => {
  const b = await chromium.launch();
  const sizes = { small: [320, 568], app: [360, 620], phone: [390, 844], sideways: [844, 390], tablet: [820, 1180], laptop: [1440, 900], short: [1280, 640] };
  await Promise.all(Object.entries(sizes).map(async ([tag, [width, height]]) => {
    const phone = !['laptop', 'short'].includes(tag), errs = [];
    const c = await b.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
    await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });

    // cover: the link is clear of Follow and on the screen, for every season and the last page
    await p.goto(SITE); await p.waitForTimeout(900);
    const door = await p.evaluate(() => { const f = document.querySelector('#hero .follow').getBoundingClientRect(), y = document.getElementById('year').getBoundingClientRect();
      return [...document.querySelectorAll('.slide .into')].map(a => { const s = a.closest('.slide').getBoundingClientRect(), r = a.getBoundingClientRect(); return { gap: Math.round(r.left - s.left + y.left - f.right), over: Math.round(r.right - s.right), h: r.height, t: a.textContent }; }); });
    ok(`${tag}: cover links fit`, door.length === 5 && door.every(d => d.gap >= 8 && d.over <= 0 && d.h >= 44), JSON.stringify(door));

    for (const s of [...SEASONS, 'people']) {
      await p.goto(SITE + `book/${s}/`); await p.waitForFunction(() => document.querySelector('.bk-strip.ready'));
      const n = await p.evaluate(() => +document.querySelector('.bk').dataset.count);
      const bad = [];
      for (let i = 0; i <= n; i++) {
        await p.evaluate(i => { const p = document.querySelectorAll('.bk-page')[i]; p.scrollIntoView({ inline: getComputedStyle(p).scrollSnapAlign === 'center' ? 'center' : 'start', block: 'nearest', behavior: 'instant' }); }, i);
        await p.waitForFunction(i => document.querySelectorAll('.bk-page')[i].classList.contains('on'), i, { timeout: 3000 }).catch(() => bad.push(`${i}: not in place`));
        const m = await p.evaluate(i => { const p = document.querySelectorAll('.bk-page')[i], r = p.querySelector('.bk-print').getBoundingClientRect(), k = p.querySelector('.bk-cap').getBoundingClientRect(), h = document.querySelector('.bk-head').getBoundingClientRect(), t = p.querySelector('.bk-cap p')?.getBoundingClientRect(), a = p.querySelector('.bk-more');
          const spans = [...p.querySelectorAll('.bk-cap p span')].map(x => { const g = document.createRange(); g.selectNodeContents(x); return g.getBoundingClientRect(); }), ar = a?.getBoundingClientRect(), say = p.querySelector('.bk-say');
          if (say?.offsetHeight) { const g = document.createRange(); g.selectNodeContents(say); spans.push(...g.getClientRects()); }   // the story, line by line
          const edge = p.classList.contains('wide') && innerWidth < 800 && innerHeight > innerWidth ? 2 : 0;   // a wide photo on a phone goes from edge to edge
          return { l: r.left + edge, r: innerWidth - r.right + edge, top: r.top - h.bottom, b: innerHeight - k.bottom, hit: !!ar && spans.some(x => x.right > ar.left - 4 && x.bottom > ar.top + 12), w: p.querySelector('h2').scrollWidth - k.width, say: !a || !!say?.offsetHeight }; }, i);
        if (m.l < 0 || m.r < 0 || m.top < -1 || m.b < 0 || m.hit || m.w > 1 || (!m.say && height >= 600)) bad.push(i + ' ' + JSON.stringify(m));
      }
      ok(`${tag}: ${s}, all ${n} photos and the last page fit`, !bad.length, bad.join(' | '));
      const end = await p.evaluate(() => ({ paper: +document.querySelector('.bk-paper').style.opacity, next: document.querySelector('.bk-end a').getAttribute('href'), wide: document.documentElement.scrollWidth - innerWidth }));
      const after = s === 'people' ? SEASONS : [SEASONS[(SEASONS.indexOf(s) + 1) % 4]];   // the book of people ends on the season it is now
      ok(`${tag}: ${s} ends on the next season`, end.paper > .98 && after.some(x => end.next.endsWith(`/book/${x}/`)) && end.wide <= 0, JSON.stringify(end));
      const head = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); document.querySelector('.bk-n').style.visibility = 'visible'; return { left: Math.round(r('.bk-head h1').left - r('.bk-x svg').right), right: Math.round(r('.bk-n').left - r('.bk-head h1').right) }; });
      ok(`${tag}: ${s}, its name is clear of the cross and the count`, head.left >= 4 && head.right >= 4, JSON.stringify(head));
      const imgs = await p.evaluate(async () => { const l = [...document.querySelectorAll('.bk-page img')]; await Promise.all(l.map(i => i.decode().catch(() => {}))); return l.filter(i => !i.naturalWidth).length; });
      ok(`${tag}: ${s} photos load`, imgs === 0, imgs + ' missing');
    }

    // the sheet, the link out and Back
    await p.goto(SITE + 'book/winter/#p4'); await p.waitForSelector('.bk-strip.ready'); await p.waitForTimeout(500);
    ok(`${tag}: a link to page 4 opens it`, await p.evaluate(() => /^4 of/.test(document.querySelector('.bk-n').textContent)));
    await p.locator('.bk-page.on .bk-more').click(); await p.waitForTimeout(400);
    const sh = await p.evaluate(() => { const d = document.querySelector('.bk-sheet'), r = d.getBoundingClientRect(); return { open: d.open, text: d.textContent, fits: r.top >= 0 && r.bottom <= innerHeight + 1 }; });
    ok(`${tag}: When and where`, sh.open && sh.fits && /Usually late December|When to go/.test(sh.text), JSON.stringify(sh));
    await p.locator('.bk-sheet nav a', { hasText: 'photos of' }).click(); await p.waitForURL(/places\/nagano/); await p.goBack(); await p.waitForSelector('.bk-strip.ready'); await p.waitForTimeout(400);
    ok(`${tag}: Back returns to the same photo`, await p.evaluate(() => /^4 of/.test(document.querySelector('.bk-n').textContent)));
    if (await p.evaluate(() => document.querySelector('.bk-sheet').open)) await p.keyboard.press('Escape');
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900);
    ok(`${tag}: arrow key turns the page`, await p.evaluate(() => /^5 of/.test(document.querySelector('.bk-n').textContent)), await p.locator('.bk-n').textContent());
    // the cross of the book of people leads back to the page it was opened from
    await p.goto(SITE + 'seasons/autumn/'); await p.locator('.pg-band').click(); await p.waitForURL(/book\/people/); await p.waitForSelector('.bk-strip.ready'); await p.locator('.bk-x').click(); await p.waitForURL(/seasons\/autumn/);
    ok(`${tag}: the cross of the book of people goes back`, await p.evaluate(() => scrollY > 500), await p.evaluate(() => scrollY));
    await p.goto('about:blank'); await p.goto(SITE + 'book/people/'); await p.waitForSelector('.bk-strip.ready'); await p.locator('.bk-x').click(); await p.waitForURL(u => u.pathname === '/scenery-of-japan/');
    ok(`${tag}: opened from a link, its cross leads to the cover`, true);
    ok(`${tag}: no errors`, !errs.length, errs.join(' | '));
    await c.close();
  }));
  await b.close();
  for (const [r, n, i] of results) console.log(r, n, r === 'FAIL' ? i : '');
  console.log(`${results.filter(r => r[0] === 'PASS').length} of ${results.length} passed`);
})();
