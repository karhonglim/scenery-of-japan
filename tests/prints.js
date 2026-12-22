// Prints (/prints/) and Work with me (/work/): photos, the print's own sheet, the copied message, and the ways in.
// usage: node prints.js <site url ending in /scenery-of-japan/>
const { chromium, devices } = require('playwright');
const SITE = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const out = [], ok = (n, c, i = '') => out.push([c ? 'PASS' : 'FAIL', n, i]);
(async () => {
  const b = await chromium.launch();
  await Promise.all([true, false].map(async phone => {
    const tag = phone ? 'phone' : 'laptop', errs = [];
    const c = await b.newContext({ ...(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } }), permissions: ['clipboard-read', 'clipboard-write'] });
    await c.route(/gc\.zgo\.at/, r => r.abort());
    await c.route(/ig\.me/, r => r.fulfill({ body: 'chat' }));
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    const copied = () => p.evaluate(() => navigator.clipboard.readText());
    const chat = async button => { const [w] = await Promise.all([c.waitForEvent('page'), button.click()]); const u = w.url(); await w.close(); await p.bringToFront(); return u; };
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

    await p.goto(SITE + 'prints/', { waitUntil: 'networkidle' });
    ok(`${tag}: twelve prints, page fits`, await p.locator('.pr').count() === 12 && await fits());
    const crop = await p.$$eval('.pr button', l => l.filter(x => { const r = x.getBoundingClientRect(); return Math.abs(r.width / r.height - x.dataset.ar) > .02; }).length);
    ok(`${tag}: no print is cropped`, !crop, crop);
    if (!phone) ok('laptop: prints in a row share a height', await p.$$eval('.pr-row', l => l.every(r => { const h = [...r.querySelectorAll('button')].map(x => x.offsetHeight); return Math.max(...h) - Math.min(...h) < 3; })));
    const name = await p.locator('.pr button').nth(2).getAttribute('data-label');
    await p.locator('.pr button').nth(2).click(); await p.waitForTimeout(700);
    ok(`${tag}: a print opens full screen with its own button`, await p.locator('.pg-view .askb').textContent() === 'Get this print');
    await p.locator('.pg-view .askb').click(); await p.waitForTimeout(400);
    ok(`${tag}: its sheet is about the print, not travel`, await p.locator('.ask #print-do').isVisible() && !await p.getByText('How do I get there?').isVisible());
    const u = await chat(p.locator('#print-do a'));
    ok(`${tag}: asks in the Instagram chat, naming the photo`, /ig\.me\/m\/lim\.karhong/.test(u) && (await copied()).includes(name), u);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
    ok(`${tag}: closes back to the wall`, !await p.locator('.pg-view').isVisible());

    await p.goto(SITE + 'work/', { waitUntil: 'networkidle' });
    ok(`${tag}: work page fits`, await fits());
    await chat(p.locator('.wk-write .pg-follow'));
    ok(`${tag}: work message copied, and says so`, /Where the photos will be used/.test(await copied()) && await p.getByText('Message copied').isVisible());
    await p.locator('.wk-shots button').first().click(); await p.waitForTimeout(700);
    ok(`${tag}: other photos keep More`, await p.locator('.pg-view .askb').textContent() === 'More');

    await p.goto(SITE, { waitUntil: 'load' });
    const links = await p.$$eval('#menu a', l => l.map(a => a.pathname));
    ok(`${tag}: both are in the home page's menu`, links.some(x => /\/prints\/$/.test(x)) && links.some(x => /\/work\/$/.test(x)));
    ok(`${tag}: no errors`, !errs.length, errs.slice(0, 3).join(' | '));
    await c.close();
  }));
  await b.close();
  out.forEach(l => console.log(...l));
  process.exit(out.some(l => l[0] === 'FAIL') ? 1 : 0);
})();
