const { chromium, devices } = require('playwright');
const fs = require('fs');
const S = (process.env.OUT || '/tmp/') + '';
const U = process.argv[2] || 'http://localhost:8811/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  await ctx.route(/ig\.me|instagram\.com/, r => r.fulfill({ status: 200, contentType: 'text/html', body: 'ig' }));
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(U).origin });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  // stand-in for the phone's share sheet: keep what was shared
  await p.addInitScript(() => {
    window.__shared = []; window.__ev = [];
    navigator.canShare = d => !!(d && d.files);
    navigator.share = async d => { for (const f of d.files || []) { const buf = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); window.__shared.push({ name: f.name, type: f.type, b64: btoa(s) }); } };
    localStorage.setItem('seen-hint', '1');
  });
  const saveShared = async tag => {
    const sh = await p.evaluate(() => window.__shared.splice(0));
    for (const f of sh) { fs.writeFileSync(S + 'story-' + tag + '.jpg', Buffer.from(f.b64, 'base64')); console.log('  shared', f.name, f.type, Math.round(f.b64.length * 0.75 / 1024) + ' KB'); }
    return sh.length;
  };
  await p.goto(U + '#s-winter-1-onsen-town-snowfall', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.track = x => window.__ev.push(x); });
  await p.screenshot({ path: S + 'st-hero.png' });
  console.log('hero buttons:', await p.evaluate(() => ['.story', '.share', '.play'].map(s => { const r = document.querySelector('#hero ' + s).getBoundingClientRect(); return s + '@' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width); }).join(' | ')));
  await p.tap('#year', { position: { x: 120, y: 330 } }); await p.waitForTimeout(800);   // a tap opens the menu
  await p.click('#hero .story'); await p.waitForTimeout(2500);
  console.log('slideshow story:', await saveShared('slide'));
  // the last page: how long until the next season
  console.log('last page:', await p.evaluate(() => document.querySelector('.end-when').textContent));
  // full-screen photo: a landscape one and a portrait one
  const ids = await p.evaluate(() => { const ph = window.atlasData.photos; return [ph.find(x => x.ar > 1.4 && x.time && x.lat != null).id, ph.find(x => x.ar < 0.9 && x.time && x.lat != null).id]; });
  for (const [k, id] of ids.entries()) {
    await p.evaluate(id => window.atlasData.openLb(id, window.atlasData.photos.map(x => x.id)), id); await p.waitForTimeout(1500);
    if (k === 0) await p.screenshot({ path: S + 'st-lb.png' });
    await p.click('#lbask'); await p.waitForTimeout(400); await p.click('#lbstory'); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    console.log('photo story', id, await saveShared('photo' + k));
  }
  if (await p.$('#lbwall')) {   // not there while wallpapers are switched off (app/data/site.ts)
    const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null), p.click('#lbwall')]);
    await p.waitForTimeout(400);
    console.log('wallpaper ask:', pop && pop.url(), '|', await p.evaluate(() => navigator.clipboard.readText()));
    console.log('toast inside open photo:', await p.evaluate(() => { const t = document.getElementById('toast'); return t.parentElement.id + ' ' + t.classList.contains('show') + ' "' + t.textContent + '"'; }));
    await p.screenshot({ path: S + 'st-lb-toast.png' });
  } else console.log('wallpapers are switched off');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  console.log('toast back on page:', await p.evaluate(() => document.getElementById('toast').parentElement.tagName));
  console.log('events:', await p.evaluate(() => window.__ev));
  // laptop: no share sheet, so it downloads
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }); await c2.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U, { waitUntil: 'networkidle' }); await q.waitForTimeout(1200);
  await q.screenshot({ path: S + 'st-hero-dt.png' });
  await q.mouse.move(1000, 500); await q.waitForTimeout(500);   // the buttons show while the mouse moves
  const [dl] = await Promise.all([q.waitForEvent('download', { timeout: 8000 }).catch(() => null), q.click('#hero .story')]);
  console.log('laptop download:', dl && dl.suggestedFilename());
  if (dl) await dl.saveAs(S + 'story-dt.jpg');
  // Instagram's own browser on Android: no share sheet and no downloads, so Story offers the phone's browser
  const c3 = await b.newContext({ ...devices['Pixel 7'], userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 Instagram 410.0.0.0 Android' });
  await c3.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  await c3.addInitScript(() => { delete Navigator.prototype.share; delete Navigator.prototype.canShare; });
  const g = await c3.newPage(); g.on('pageerror', e => errs.push(e.message));
  let saved = false; g.on('download', () => { saved = true; });
  const sheet = () => g.evaluate(() => { const d = document.getElementById('story-out'); return d?.open ? d.querySelector('.pg-follow').getAttribute('href') : 'NO SHEET'; });
  await g.goto(U + '#s-winter-1-onsen-town-snowfall', { waitUntil: 'networkidle' }); await g.waitForTimeout(1200);
  await g.tap('#year', { position: { x: 120, y: 330 } }); await g.waitForTimeout(800);
  await g.tap('#hero .story'); await g.waitForTimeout(700);
  console.log('Instagram browser, cover:', await sheet(), '| saved:', saved);
  await g.screenshot({ path: S + 'st-in-app.png' });
  await g.goto(U + 'places/tokyo/', { waitUntil: 'networkidle' });
  await g.tap('[data-ph]'); await g.waitForTimeout(1200); await g.tap('.pg-view .askb'); await g.waitForTimeout(600); await g.tap('.vstory'); await g.waitForTimeout(700);
  console.log('Instagram browser, place page:', await sheet(), '| saved:', saved);
  await g.screenshot({ path: S + 'st-in-app-place.png' });
  await g.tap('#story-out .ask-x'); await g.waitForTimeout(300);
  console.log('sheet closed, photo still open:', await g.evaluate(() => !document.getElementById('story-out').open && document.querySelector('.pg-view').open));
  // a phone that refuses the share for good saves the picture instead of doing nothing
  const c4 = await b.newContext({ ...devices['Pixel 7'], acceptDownloads: true }); await c4.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  await c4.addInitScript(() => { Navigator.prototype.canShare = () => true; Navigator.prototype.share = async () => { throw new DOMException('no', 'DataError'); }; });
  const f = await c4.newPage(); await f.goto(U + '#s-winter-1-onsen-town-snowfall', { waitUntil: 'networkidle' }); await f.waitForTimeout(1200);
  await f.tap('#year', { position: { x: 120, y: 330 } }); await f.waitForTimeout(800);
  const [fb] = await Promise.all([f.waitForEvent('download', { timeout: 8000 }).catch(() => null), f.tap('#hero .story')]);
  console.log('share refused, saved instead:', fb && fb.suggestedFilename());
  console.log('errors', errs);
  await b.close();
})();
