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
    await p.evaluate(() => { window.track = x => window.__ev.push(x); document.getElementById('atlas').scrollIntoView({ block: 'start', behavior: 'instant' }); });
    await p.waitForSelector('.pm-print'); await p.click('#pfind');   // the magnifying glass opens the search box
    await p.waitForTimeout(400);
    const state = () => p.evaluate(() => ({
      status: document.getElementById('pmcount').textContent,
      res: document.getElementById('pres').hidden ? '' : document.getElementById('pres').textContent,
      strip: document.querySelectorAll('#pmstrip button').length,
      pins: document.querySelectorAll('.pm-dot').length,
      viewer: document.getElementById('pmcap').textContent,
    }));
    if (n === 'ph') console.log('start', await state());
    await p.screenshot({ path: S + 'srch-' + n + '-0.png' });
    await p.fill('#pq', 'kyoto'); await p.waitForTimeout(600);
    console.log(n, 'typed kyoto', await state());
    await p.screenshot({ path: S + 'srch-' + n + '-1.png' });
    await p.fill('#pq', 'fuji'); await p.waitForTimeout(800);
    console.log(n, 'typed fuji', await state(), 'input:', await p.inputValue('#pq'));
    await p.screenshot({ path: S + 'srch-' + n + '-2.png' });
    if (n === 'ph') {
      // open a result: an unplaced photo now shows its place
      await p.click('#pmstrip button.on'); await p.waitForTimeout(1200);
      console.log('lightbox title:', await p.evaluate(() => document.getElementById('lbt').textContent));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await p.fill('#pq', 'zzz'); await p.waitForTimeout(600);
      console.log('no match', await state());
      await p.click('#pclear'); await p.waitForTimeout(600);
      console.log('cleared', await state());
      // subjects: what is in season, Mount Fuji, people, what can be seen; a place name still wins over the start of a subject
      const say = async q => { await p.fill('#pq', q); await p.waitForTimeout(500); return p.evaluate(() => [document.getElementById('pres').innerText.replace(/\s+/g, ' '), ...[...document.querySelectorAll('#pres a')].map(a => a.getAttribute('href').replace('/scenery-of-japan/', ''))].join(' | ')); };
      for (const [q, want] of [['sakura', /photos of cherry blossom .*seasons\/spring\/#/], ['sakura furusato', /photos? from sakura furusato/], ['snow', /photos of snow .*seasons\/winter\/#snow/], ['mount fuji', /photos of Mount Fuji .*\| fuji\/.*places\/fuji\//],
        ['people', /photos of people .*book\/people\//], ['train', /photos for train/], ['kyoto', /photos from kyoto .*places\/kyoto\//], ['qwerty', /^No photos for qwerty yet/]]) {
        const got = await say(q); console.log(want.test(got) ? 'PASS' : 'FAIL', 'subject', q, want.test(got) ? '' : got);
      }
      const top = () => p.evaluate(() => Math.round(document.getElementById('pq').getBoundingClientRect().top));
      await p.fill('#pq', ''); await p.waitForTimeout(400); const y = await top(); await p.keyboard.type('mount fuji', { delay: 40 }); await p.waitForTimeout(700);
      console.log(await top() === y ? 'PASS' : 'FAIL', 'the search box stays put while typing', y, await top());
    }
    console.log(n, 'events', await p.evaluate(() => window.__ev), 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
