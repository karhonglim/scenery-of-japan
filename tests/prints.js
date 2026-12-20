const { chromium, devices } = require('playwright');
const S = (process.env.OUT || '/tmp/') + '';
const U = process.argv[2] || 'http://localhost:8811/';
(async () => {
  const b = await chromium.launch();
  for (const [n, o] of [['ph', devices['iPhone 13']], ['dt', { viewport: { width: 1440, height: 900 } }]]) {
    const ctx = await b.newContext(o); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
    const st = () => p.evaluate(() => {
      const m = document.getElementById('map'), r = m.getBoundingClientRect(), v = m.viewBox.baseVal;
      const ims = [...document.querySelectorAll('#pins image')];
      return { scale: +(Math.max(v.width / r.width, v.height / r.height)).toFixed(3), prints: m.classList.contains('prints'),
        circles: document.querySelectorAll('#pins circle').length, images: ims.length,
        badges: document.querySelectorAll('#pins g.pin:not(.print)').length, sel: !!document.querySelector('#pins .print.sel') };
    });
    await p.evaluate(() => document.getElementById('map').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(300);
    console.log(n, 'all', await st()); let shot = 0;
    for (let i = 1; i <= 6; i++) {
      await p.click('#zin'); await p.waitForTimeout(150);
      const z = await st(); console.log(n, 'zin' + i, z);
      if (z.prints && !shot) { shot = 1; await p.waitForTimeout(1500); await p.screenshot({ path: S + 'prints-' + n + '-first.png' });
        const box = await p.evaluate(() => { const g = document.querySelector('#pins .print[data-id]:not(.sel)'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: g.dataset.id } });
        if (box) { if (n === 'ph') await p.touchscreen.tap(box.x, box.y); else await p.mouse.click(box.x, box.y); await p.waitForTimeout(600);
          console.log(n, 'TAP', box.id, '=>', await p.evaluate(() => document.querySelector('#pins .print.sel')?.dataset.id), await p.evaluate(() => document.getElementById('vplace').textContent));
          await p.screenshot({ path: S + 'prints-' + n + '-tap.png' }); } }
    }
    await p.click('#zfit'); await p.waitForTimeout(800);
    await p.evaluate(() => { document.getElementById('psearch').scrollIntoView({ block: 'start', behavior: 'instant' }) });
    await p.fill('#pq', 'tokyo'); await p.press('#pq', 'Enter'); await p.waitForTimeout(1200);
    await p.evaluate(() => document.getElementById('map').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.click('#zin'); await p.waitForTimeout(1500);
    console.log(n, 'tokyo', await st(), 'loaded', await p.evaluate(() => [...document.querySelectorAll('#pins image')].length));
    await p.screenshot({ path: S + 'prints-' + n + '-tokyo.png' });
    /* tap a single print */
    const box = await p.evaluate(() => { const g = document.querySelector('#pins .print[data-id]:not(.sel)'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: g.dataset.id } });
    if (box) {
      if (n === 'ph') await p.touchscreen.tap(box.x, box.y); else await p.mouse.click(box.x, box.y);
      await p.waitForTimeout(600);
      console.log(n, 'tapped', box.id, 'selected now', await p.evaluate(() => document.querySelector('#pins .print.sel')?.dataset.id), 'label', await p.evaluate(() => [...document.querySelectorAll('#pins text:not(.n)')].map(t => t.textContent).join('|')));
      await p.screenshot({ path: S + 'prints-' + n + '-sel.png' });
    }
    /* tap a cluster badge zooms in */
    const bb = await p.evaluate(() => { const g = document.querySelector('#pins g.pin:not(.print)'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
    if (bb) { const s0 = (await st()).scale; if (n === 'ph') await p.touchscreen.tap(bb.x, bb.y); else await p.mouse.click(bb.x, bb.y); await p.waitForTimeout(500); console.log(n, 'badge tap scale', s0, '->', (await st()).scale); }
    await p.click('#zfit'); await p.waitForTimeout(900);
    console.log(n, 'fit', await st());
    console.log(n, 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
