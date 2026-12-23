const { chromium, devices } = require('playwright');
const S = (process.env.OUT || '/tmp/') + '';
const U = process.argv[2] || 'http://localhost:8811/';
(async () => {
  const b = await chromium.launch();
  for (const [n, o] of [['ph', devices['iPhone 13']], ['dt', { viewport: { width: 1440, height: 900 } }], ['dk', { ...devices['Pixel 7'], colorScheme: 'dark' }]]) {
    const ctx = await b.newContext(o); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U, { waitUntil: 'load' }); await p.waitForTimeout(1200);
    const st = () => p.evaluate(() => ({ pill: !document.getElementById('trippill').hidden, n: document.getElementById('tripn').textContent, v: document.querySelector('.pm-save').textContent, vh: document.querySelector('.pm-save').hidden, saved: localStorage.getItem('trip-list') }));
    await p.evaluate(() => document.getElementById('atlas').scrollIntoView({ behavior: 'instant' })); await p.waitForSelector('.pm-print');
    await p.evaluate(() => document.querySelector('.pm-print[data-a=toyama]').click()); await p.waitForTimeout(1200);   // an area opens; its photo can be saved
    console.log(n, 'before', await st());
    await p.click('.pm-save'); await p.waitForTimeout(300);
    console.log(n, 'after map save', await st());
    // save 3 more from the full-screen view: Kyoto, Fuji, Nikko-ish via search ids
    const ids = await p.evaluate(() => { const ph = window.atlasData.photos; const pick = re => ph.find(x => re.test(window.atlasData.label(x)))?.id; return [pick(/Kyoto/), pick(/Fuji/), pick(/Nikko/), pick(/Kanazawa/)].filter(Boolean) });
    for (const id of ids) {
      await p.evaluate(id => window.atlasData.openLb(id), id); await p.waitForTimeout(300);
      await p.click('#lbask'); await p.waitForTimeout(350); await p.click('#lbtrip'); await p.waitForTimeout(200);
      await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    }
    console.log(n, 'lb button now', await p.evaluate(() => document.getElementById('lbtrip').textContent), 'toast', await p.evaluate(() => document.getElementById('toast').textContent));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('where').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(500);
    await p.click('#trippill'); await p.waitForTimeout(600);
    const panel = await p.evaluate(() => ({ open: document.getElementById('trip').open, sum: document.getElementById('tripsum').textContent, rows: [...document.querySelectorAll('#triplist li')].map(li => li.querySelector('b').textContent + ' | ' + li.querySelector('span').textContent), route: document.getElementById('triproute').href, routeHidden: document.getElementById('triproute').hidden, maps: document.querySelector('#triplist a[data-maps]')?.href }));
    console.log(n, 'panel', JSON.stringify(panel, null, 1));
    await p.screenshot({ path: S + 'trip-' + n + '.png' });
    // remove one row
    await p.click('#triplist [data-drop]'); await p.waitForTimeout(300);
    console.log(n, 'after remove', await p.evaluate(() => document.querySelectorAll('#triplist li').length), await st());
    // open a photo from the list
    await p.click('#triplist [data-open]'); await p.waitForTimeout(500);
    console.log(n, 'opened photo', await p.evaluate(() => [document.getElementById('lb').open, document.getElementById('lbt').textContent, document.getElementById('trip').open]));
    await p.keyboard.press('Escape');
    // shared link in a fresh visitor
    const saved = JSON.parse((await st()).saved);
    const ctx2 = await b.newContext(o); await ctx2.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    const q = await ctx2.newPage(); q.on('pageerror', e => errs.push('shared: ' + e.message));
    await q.goto(U + '#trip-' + saved.join('.'), { waitUntil: 'load' }); await q.waitForTimeout(1500);
    console.log(n, 'shared view', await q.evaluate(() => [document.getElementById('trip').open, document.getElementById('triph').textContent, document.querySelectorAll('#triplist li').length, document.getElementById('tripkeep').hidden, document.getElementById('tripshare').hidden]));
    if (n === 'ph') await q.screenshot({ path: S + 'trip-shared.png' });
    await q.click('#tripkeep'); await q.waitForTimeout(400);
    console.log(n, 'shared saved', await q.evaluate(() => [localStorage.getItem('trip-list'), location.hash, document.getElementById('triph').textContent]));
    await ctx2.close();
    console.log(n, 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
