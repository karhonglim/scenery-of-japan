// "Where should I go?" (/where/): every month and mood gives an answer that fits, on phone and laptop.
// usage: node where.js <site url ending in /scenery-of-japan/>
const { chromium, devices } = require('playwright');
const SITE = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const out = [], ok = (n, c, i = '') => out.push([c ? 'PASS' : 'FAIL', n, i]);
(async () => {
  const b = await chromium.launch();
  await Promise.all([true, false].map(async phone => {
    const tag = phone ? 'phone' : 'laptop', errs = [];
    const c = await b.newContext(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } });
    await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    const ready = () => p.waitForSelector('.wh-three h2');
    await p.goto(SITE + 'where/'); await ready();
    const now = new Date(Date.now() + 9 * 36e5).getUTCMonth() + 1;
    ok(`${tag}: opens on this month in Japan with three places`, await p.locator('.wh-three h2').count() === 3 && await p.locator('.wh-months button').nth(now - 1).getAttribute('aria-pressed') === 'true');
    // all 12 months x (no mood + 6 moods)
    const bad = await p.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 15)), bad = [], q = s => [...document.querySelectorAll(s)];
      for (const m of q('.wh-months button')) {
        m.click(); await wait();
        const read = d => {
          const n = q('.wh-three h2').map(e => e.textContent), few = !!document.querySelector('.wh-next p');
          if (!n.length || (n.length < 3 && !few) || new Set(n).size !== n.length || n.some(x => /Unplaced/.test(x))) bad.push(`${m.textContent} ${d}: ${n}`);
        };
        read('any');
        for (const d of q('.wh-moods button')) { if (d.disabled) { bad.push(`${m.textContent} ${d.textContent} off`); continue; } d.click(); await wait(); read(d.textContent); d.click(); await wait(); }
      }
      return bad;
    });
    ok(`${tag}: all 84 choices answer`, !bad.length, bad.join(' | '));
    await p.goto(SITE + 'where/?m=1&mood=quiet'); await ready();
    const names = () => p.locator('.wh-three h2').allTextContents();
    const a = await names();
    ok(`${tag}: the address sets the choice and the season's paper`, await p.locator('.wh-moods [aria-pressed=true]').textContent() === 'Quiet' && await p.evaluate(() => document.documentElement.dataset.now) === 'winter');
    await p.getByText('Show me others').click(); await p.waitForTimeout(700);
    const n2 = await names(); ok(`${tag}: others are different`, n2.length > 0 && !n2.some(x => a.includes(x)), `${a} / ${n2}`);
    ok(`${tag}: photos load`, await p.evaluate(async () => { const i = document.querySelector('.wh-three img'); await i.decode(); return i.naturalWidth > 300; }));
    ok(`${tag}: nothing wider than the screen, taps at least 44 px`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.wh button,.wh a')].every(e => e.getBoundingClientRect().height >= 43.5)));
    await p.waitForSelector('dialog.pg-view', { state: 'attached' });
    await p.locator('.wh-print').first().click(); await p.waitForTimeout(800);
    ok(`${tag}: a photo opens full screen`, await p.evaluate(() => document.querySelector('dialog.pg-view').open));
    await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    await p.locator('.wh-plan').click(); await p.waitForSelector('.plan-head h2');
    ok(`${tag}: the planner opens on that month`, /Jan/.test(await p.locator('.plan-head h2').textContent()));
    await p.goto(SITE); await p.waitForTimeout(1500);
    // one photo for each season on the home page: they wait until near, then load
    const pics = () => p.evaluate(() => [...document.querySelectorAll('#where .yr-k img')].map(i => i.hasAttribute('src') ? i.naturalWidth : -1));
    const far = await pics();
    await p.evaluate(() => document.getElementById('where').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('.yr-s:last-child').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(900);
    const near = await pics();
    ok(`${tag}: four season photos load when near`, far.length === 4 && far.every(w => w === -1) && near.every(w => w > 400), `${far} / ${near}`);
    const q = await c.newPage(); await q.goto(SITE + 'where/'); await q.waitForSelector('.wh-three h2');
    ok(`${tag}: the six mood photos load`, await q.evaluate(() => [...document.querySelectorAll('.wh-moods img')].filter(i => i.naturalWidth).length === 6)); await q.close();
    await p.locator('#where nav a').nth(1).click(); await ready();
    ok(`${tag}: a month on the home page opens it`, /m=4/.test(p.url()) && await p.locator('.wh-months [aria-pressed=true]').textContent() === 'Apr');
    ok(`${tag}: no errors`, !errs.length, errs.join(' | '));
    await c.close();
  }));
  await b.close();
  for (const [s, n, i] of out) console.log(s, n, s === 'FAIL' ? ` [${i}]` : '');
  console.log(out.filter(r => r[0] === 'PASS').length + '/' + out.length + ' passed');
})();
