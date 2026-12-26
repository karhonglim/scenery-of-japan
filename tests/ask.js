// "More" and its answers ("Ask about this photo") in both full-screen viewers. Needs approved answers, or a build made with ASK_DRAFTS=1.
//   node tests/ask.js http://localhost:8822/scenery-of-japan/
const { chromium } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
let n = 0, bad = 0;
const ok = (name, v, more = '') => { n++; if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', name, v ? '' : more); };
// the sheet slides up as it opens: wait for that, then measure
const still = p => p.evaluate(() => Promise.all(document.querySelector('.ask:not(#menu)').getAnimations().map(a => a.finished)).then(() => 1));
const SIZES = { phone: { width: 390, height: 844 }, small: { width: 320, height: 568 }, sideways: { width: 844, height: 390 }, laptop: { width: 1440, height: 900 } };
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.entries(SIZES).map(async ([tag, viewport]) => {
    const p = await (await b.newContext({ viewport, hasTouch: tag !== 'laptop' })).newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    if (process.env.DEBUG) { p.on('requestfailed', r => console.log(tag, 'failed', r.url(), r.failure().errorText)); p.on('response', r => r.url().includes('visit') && console.log(tag, r.status(), r.url())); }
    const sheet = () => p.evaluate(() => {
      const s = document.querySelector('.ask:not(#menu)'), r = s.getBoundingClientRect(), h = s.querySelector('h2').getBoundingClientRect();
      return { open: s.open, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1, title: h.top >= r.top, wide: s.scrollWidth <= s.clientWidth, parts: s.querySelectorAll('dd').length, now: s.dataset.now };
    });
    await p.goto(U + '#photo-pmxuhjtls3qnvk'); await p.waitForSelector('#lb[open]'); await p.locator('#lbask').click(); await still(p); await p.waitForSelector('.ask:not(#menu) dd');
    let s = await sheet();
    ok(`${tag}: sheet opens inside the screen, from its top`, s.open && s.inside && s.title && s.wide && s.parts >= 2 && s.now === 'autumn', JSON.stringify(s));
    const t = await p.textContent('#lbt'); await p.keyboard.press('ArrowRight');
    ok(`${tag}: arrow keys leave the photo alone`, t === await p.textContent('#lbt'));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(`${tag}: Escape closes only the sheet`, await p.evaluate(() => !document.querySelector('.ask:not(#menu)').open && document.querySelector('#lb').open));
    await p.goto(U + 'places/kamakura/'); await p.waitForSelector('.pg-view', { state: 'attached' }); await p.locator('[data-ph][data-label^="Meigetsu"]').first().click(); await p.locator('.pg-vbar .askb').click(); await still(p);
    s = await sheet(); ok(`${tag}: place page sheet`, s.open && s.inside && s.now === 'summer', JSON.stringify(s));
    await p.goBack(); await p.waitForTimeout(700);
    ok(`${tag}: Back closes the photo and the sheet`, await p.evaluate(() => !document.querySelector('.ask:not(#menu)').open && !document.querySelector('.pg-view').open));
    await p.goto(U + '#photo-pmxuhm1886sikl'); await p.waitForSelector('#lb[open]'); await p.locator('#lbask').click(); await still(p); await p.waitForTimeout(300);
    ok(`${tag}: a photo without an answer still offers the rest`, await p.evaluate(() => document.querySelector('.ask:not(#menu) dl').hidden && !document.querySelector('#lbcopy').hidden && document.querySelector('.ask .lba .pg-follow').offsetHeight >= 44));
    ok(`${tag}: no errors`, !errs.length, errs.join());
  }));
  console.log(`${n - bad}/${n} passed`); await b.close(); process.exit(bad ? 1 : 0);
})();
