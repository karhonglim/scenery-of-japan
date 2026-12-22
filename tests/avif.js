const { chromium, devices } = require('playwright');
// usage: node avif.js <url> [<url2> ...]  -> image bytes for the same visit on each
async function visit(b, url, phone) {
  const ctx = await b.newContext(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } }); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const img = { avif: 0, jpg: 0, nAvif: 0, nJpg: 0, bad: [] };
  p.on('response', async r => {
    const u = r.url(); if (!/\.(avif|jpg)(\?|$)/.test(u) || u.includes('/bg/')) return;
    if (r.status() >= 400) { img.bad.push(r.status() + ' ' + u); return; }
    let n = 0; try { n = (await r.body()).length; } catch (e) {}
    if (/\.avif/.test(u)) { img.avif += n; img.nAvif++; } else { img.jpg += n; img.nJpg++; }
  });
  await p.goto(url, { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(5000);                                   // two or three slides
  const slide = await p.evaluate(() => document.querySelector('#hero .slide img.in')?.currentSrc || '');
  for (let y = 0; y < 9000; y += 600) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(250); }
  await p.waitForTimeout(1500);
  const atlas = await p.evaluate(() => ({ print: document.querySelector('.pm-print img')?.currentSrc || '', thumb: document.querySelector('#grid button img')?.currentSrc || '', month: document.querySelector('#mstrip img')?.currentSrc || '' }));
  // open one photo full screen
  await p.evaluate(() => scrollTo({ top: document.getElementById('grid').getBoundingClientRect().top + scrollY - 200, behavior: 'instant' }));
  await p.waitForTimeout(500);
  await p.click('#grid button[data-id]').catch(e => errs.push('click ' + e.message));
  await p.waitForTimeout(2500);
  const lb = await p.evaluate(() => { const d = document.querySelector('dialog[open] img'); return d ? { src: d.currentSrc || d.src, w: d.naturalWidth } : null; });
  await ctx.close();
  const k = x => Math.round(x / 1024) + ' KB';
  console.log((phone ? 'phone ' : 'laptop') + ' ' + url.replace(/\?.*/, ''));
  console.log('  images: avif', img.nAvif, k(img.avif), '| jpg', img.nJpg, k(img.jpg), '| total', k(img.avif + img.jpg));
  console.log('  slideshow', slide.split('/').slice(-2).join('/'), '| map', atlas.print.split('/').slice(-2).join('/'), '| grid', atlas.thumb.split('/').slice(-2).join('/'), '| month', atlas.month.split('/').slice(-2).join('/'));
  console.log('  full screen', lb && lb.src.split('/').slice(-2).join('/'), 'width', lb && lb.w);
  console.log('  missing', img.bad, 'errors', errs.filter(e => !/jsdelivr|zgo/.test(e)));
}
(async () => {
  const b = await chromium.launch();
  for (const u of process.argv.slice(2)) for (const ph of [true, false]) await visit(b, u, ph);
  await b.close();
})();
