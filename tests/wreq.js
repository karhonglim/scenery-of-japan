const { chromium, devices } = require('playwright');
const S = (process.env.OUT || '/tmp/') + '';
const U = process.argv[2] || 'http://localhost:8811/';
(async () => {
  const b = await chromium.launch();
  for (const [n, o] of [['ph', { ...devices['iPhone 13'] }], ['phd', { ...devices['iPhone 13'], colorScheme: 'dark' }], ['dt', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }]]) {
    const ctx = await b.newContext(o); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    await ctx.route(/ig\.me|instagram\.com/, r => r.fulfill({ status: 200, contentType: 'text/html', body: 'instagram stub' }));
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(U).origin });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.__ev = []; window.goatcounter = { count: o => window.__ev.push(o.path) }; });
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    if (!await p.$('#wreqd')) { console.log(n, 'wallpapers are switched off (app/data/site.ts)', 'errors', errs); await ctx.close(); continue; }
    await p.evaluate(() => { window.track = x => window.__ev.push(x); const d = document.getElementById('wreqd'); d.scrollIntoView({ block: 'center', behavior: 'instant' }); window.__folded = !d.open; });
    const folded = await p.evaluate(() => window.__folded); console.log(n, 'request box folded at first:', folded);
    if (folded) await p.click('#wreqd summary');
    await p.waitForTimeout(500);
    await p.screenshot({ path: S + 'wreq-' + n + '.png' });
    if (n === 'ph') {
      await p.click('#wreq button'); await p.waitForTimeout(300);
      const empty = await p.evaluate(() => ({ toast: document.getElementById('toast').textContent, focus: document.activeElement.id }));
      await p.fill('#wreqt', 'The red Jizo statues in Nikko');
      const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null), p.click('#wreq button')]);
      await p.waitForTimeout(400);
      const clip = await p.evaluate(() => navigator.clipboard.readText());
      console.log('empty submit:', empty);
      console.log('chat opened:', pop && pop.url(), '| clipboard:', clip, '| toast:', await p.evaluate(() => document.getElementById('toast').textContent), '| events:', await p.evaluate(() => window.__ev.filter(x => /request/.test(x))));
    }
    console.log(n, 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
