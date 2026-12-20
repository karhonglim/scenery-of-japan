const { chromium, devices } = require('playwright');
const S = (process.env.OUT || '/tmp/') + '';
const U = process.argv[2] || 'http://localhost:8811/';
(async () => {
  const b = await chromium.launch();
  for (const [n, o] of [['ph', { ...devices['iPhone 13'] }], ['dt', { viewport: { width: 1440, height: 900 } }]]) {
    const ctx = await b.newContext(o); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.__ev = []; localStorage.setItem('seen-hint', '1'); });
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await p.evaluate(() => { window.track = x => window.__ev.push(x); document.getElementById('psearch').scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy(0, -90); });
    await p.waitForTimeout(400);
    const state = () => p.evaluate(() => ({
      status: document.getElementById('status').textContent,
      chips: [...document.querySelectorAll('#pchips button')].map(b => b.textContent.trim()).join(' | '),
      res: document.getElementById('pres').hidden ? '' : document.getElementById('pres').textContent,
      strip: document.querySelectorAll('#pstrip button').length,
      grid: document.getElementById('gcount').textContent,
      pins: document.querySelectorAll('#map .pin').length,
      wheelOn: document.querySelectorAll('#wheel circle.d:not(.off)').length,
      months: document.getElementById('msum').textContent,
      viewer: document.querySelector('#viewer h3, #vtitle, .vplace')?.textContent || '',
    }));
    if (n === 'ph') console.log('start', await state());
    await p.screenshot({ path: S + 'srch-' + n + '-0.png' });
    await p.fill('#pq', 'kyoto'); await p.waitForTimeout(600);
    console.log(n, 'typed kyoto', await state());
    await p.screenshot({ path: S + 'srch-' + n + '-1.png' });
    await p.click('#pchips button[data-w="Fuji"]'); await p.waitForTimeout(800);
    console.log(n, 'chip Fuji', await state(), 'input:', await p.inputValue('#pq'));
    await p.screenshot({ path: S + 'srch-' + n + '-2.png' });
    if (n === 'ph') {
      // open a result: an unplaced photo now shows its place
      await p.click('#pstrip button[data-id]'); await p.waitForTimeout(1200);
      console.log('lightbox title:', await p.evaluate(() => document.getElementById('lbt').textContent), '| of', await p.evaluate(() => document.getElementById('lbn').textContent));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await p.fill('#pq', 'zzz'); await p.waitForTimeout(600);
      console.log('no match', await state());
      await p.click('#pclear'); await p.waitForTimeout(600);
      console.log('cleared', await state());
    }
    console.log(n, 'events', await p.evaluate(() => window.__ev), 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
