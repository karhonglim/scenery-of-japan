const { chromium, devices } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const OUT = (process.env.OUT || '/tmp/') + 'au-';
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [
    ['ph', { ...devices['iPhone 13'], deviceScaleFactor: 1 }],
    ['phd', { ...devices['iPhone 13'], deviceScaleFactor: 1, colorScheme: 'dark' }],
    ['dt', { viewport: { width: 1440, height: 900 } }],
  ]) {
    const ctx = await b.newContext(opt); await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort()); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/zgo|jsdelivr|ERR_TUNNEL|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await p.goto(U + '?v=' + Date.now(), { waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(1200);
    await p.screenshot({ path: OUT + name + '-0hero.png' });
    // walk the page in viewport steps
    const H = await p.evaluate(() => document.documentElement.scrollHeight), vh = opt.viewport ? opt.viewport.height : 664;
    let k = 1;
    for (let y = vh; y < H; y += vh) {
      await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(700);
      await p.screenshot({ path: OUT + name + '-' + String(k++).padStart(2, '0') + '.png' });
    }
    const info = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const small = [...document.querySelectorAll('a,button,input,select,[role=button]')].filter(vis).map(e => { const r = e.getBoundingClientRect(); return { t: (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + [...e.classList].join('.')) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20) + '"', w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.w < 32 || x.h < 32);
      const uniq = {}; for (const s of small) { const k = s.t.replace(/".*"/, ''); uniq[k] = uniq[k] || { ...s, n: 0 }; uniq[k].n++; }
      const tiny = {}; for (const e of document.querySelectorAll('body *')) { if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; if (!vis(e)) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 12.5) { const k = e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + (e.id ? '#' + e.id : ''); tiny[k] = fs; } }
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && vis(e) && !e.closest('.mstrip,.wgrid,.mpick,.chips,[style*=overflow]'); }).slice(0, 8).map(e => e.tagName + '.' + e.className);
      const noalt = [...document.images].filter(i => !i.hasAttribute('alt')).map(i => i.src.slice(-40));
      const heads = [...document.querySelectorAll('h1,h2,h3')].filter(vis).map(h => h.tagName + ':' + h.textContent.trim().slice(0, 30));
      return { lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), docW: document.documentElement.scrollWidth, vw: innerWidth, small: Object.values(uniq), tiny, wide, noalt, heads };
    });
    console.log('==', name, JSON.stringify(info, null, 1), 'errors', errs, 'shots', k);
    await ctx.close();
  }
  await b.close();
})();
