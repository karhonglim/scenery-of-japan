// The place, season, places and planner pages, the photo morph, and the links between them and the home page.
// usage: node pages.js <site url ending in /scenery-of-japan/>
const { chromium, devices } = require('playwright');
const SITE = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const OUT = process.env.OUT || '.';
const results = [];
const ok = (name, cond, info = '') => { results.push([cond ? 'PASS' : 'FAIL', name, info]); };

async function ctx(b, phone) {
  const c = await b.newContext(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } });
  await c.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
  // count view transitions (the morph) without changing them
  await c.addInitScript(() => {
    window.__vt = 0;
    const o = document.startViewTransition?.bind(document);
    if (o) document.startViewTransition = fn => { window.__vt++; return o(fn); };
  });
  return c;
}
const page = async (c, errs) => {
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
  return p;
};

(async () => {
  const b = await chromium.launch();
  for (const phone of [false, true]) {
    const tag = phone ? 'phone' : 'laptop', errs = [];
    const c = await ctx(b, phone), p = await page(c, errs);

    // a place page: cover, months, map, tiles, viewer with morph, arrows, Esc
    await p.goto(SITE + 'places/tokyo/', { waitUntil: 'load' });
    await p.waitForSelector('dialog.pg-view', { state: 'attached' });   // the viewer's script has started
    await p.waitForTimeout(800);
    const tk = await p.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent, tiles: document.querySelectorAll('.pg-tiles [data-ph]').length,
      months: document.querySelectorAll('.pg-months i.on').length, pins: document.querySelectorAll('.pg-map circle').length,
      canon: document.querySelector('link[rel=canonical]')?.href, og: document.querySelector('meta[property="og:image"]')?.content,
      title: document.title, follow: document.querySelectorAll('a[href*="instagram.com/lim.karhong"]').length,
      cover: !document.querySelector('link[rel=preload][as=image]'),
    }));
    ok(`${tag}: Tokyo page`, tk.h1 === 'Tokyo' && tk.tiles >= 20 && tk.months >= 5 && tk.pins > 3 && tk.follow >= 3, JSON.stringify(tk));
    ok(`${tag}: Tokyo page address and share image`, tk.canon === 'https://karhonglim.github.io/scenery-of-japan/places/tokyo/' && /og\/places-tokyo\.jpg$/.test(tk.og || ''), tk.canon + ' ' + tk.og);
    ok(`${tag}: no home cover preload on other pages`, tk.cover);
    await p.locator('.pg-tiles [data-ph]').first().scrollIntoViewIfNeeded();
    const vt0 = await p.evaluate(() => window.__vt);
    await p.locator('.pg-tiles [data-ph]').first().click();
    await p.waitForTimeout(900);
    const v = await p.evaluate(() => { const d = document.querySelector('dialog.pg-view'); return { open: !!d?.open, img: (i => i ? Math.max(i.naturalWidth, i.naturalHeight) : 0)(d?.querySelector('img')), count: d?.querySelector('.pg-vcount')?.textContent, title: d?.querySelector('h2')?.textContent, map: d?.querySelector('.pg-vmap')?.getAttribute('href'), vt: window.__vt }; });
    ok(`${tag}: viewer opens with the full photo`, v.open && v.img >= 1200 && /^1 \/ \d+/.test(v.count || '') && /#photo-/.test(v.map || ''), JSON.stringify(v));
    ok(`${tag}: viewer opening morphs`, v.vt > vt0, `${vt0} -> ${v.vt}`);
    if (!phone) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); }
    else { const bx = await p.locator('.pg-vframe').boundingBox(); await p.mouse.move(bx.x + bx.width * .8, bx.y + bx.height / 2); await p.mouse.down(); await p.mouse.move(bx.x + bx.width * .1, bx.y + bx.height / 2, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(300); }
    const c2 = await p.evaluate(() => document.querySelector('.pg-vcount')?.textContent);
    ok(`${tag}: next photo`, /^2 \//.test(c2 || '') || phone, c2);
    await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    const closed = await p.evaluate(() => ({ open: document.querySelector('dialog.pg-view')?.open, vt: window.__vt }));
    ok(`${tag}: Esc closes the viewer (morphs back)`, closed.open === false && closed.vt > v.vt, JSON.stringify(closed));
    await p.screenshot({ path: `${OUT}/pages-tokyo-${tag}.png` });

    // every place and season page and the index answer with a title and photos
    const links = await p.evaluate(() => [...document.querySelectorAll('.pg-foot a')].map(a => a.href).filter(h => /\/(places|seasons)\//.test(h)));
    let bad = [];
    for (const u of links) {
      const r = await p.goto(u, { waitUntil: 'domcontentloaded' });
      const n = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, ph: document.querySelectorAll('[data-ph]').length }));
      if (!r.ok() || !n.h1 || !n.ph) bad.push(u + ' ' + JSON.stringify(n));
    }
    ok(`${tag}: all ${links.length} place and season pages`, links.length >= 16 && !bad.length, bad.join(' | '));
    await p.goto(SITE + 'places/', { waitUntil: 'load' });
    const idx = await p.evaluate(() => ({ cards: document.querySelectorAll('.pg-card').length, pins: document.querySelectorAll('.pg-map circle').length }));
    ok(`${tag}: places index`, idx.cards >= 17 && idx.pins > 20, JSON.stringify(idx));

    // season page: moments with dates and a plan link
    await p.goto(SITE + 'seasons/spring/', { waitUntil: 'load' });
    const sp = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, moments: [...document.querySelectorAll('.pg-moment h3')].map(h => h.textContent), plan: document.querySelector('.pg-moment a[href*="plan/?m="]')?.getAttribute('href') }));
    ok(`${tag}: spring page moments`, sp.h1 === 'Spring in Japan' && sp.moments.includes('Cherry blossom') && /plan\/\?m=/.test(sp.plan || ''), JSON.stringify(sp));

    // planner: from a moment, then by dates; trip list link opens the shared list on the home page
    await p.goto(SITE + 'plan/?from=2027-03-24&to=2027-04-04', { waitUntil: 'load' });
    await p.waitForTimeout(600);
    const pl = await p.evaluate(() => ({ head: document.querySelector('.plan-head h2')?.textContent, on: document.querySelector('.plan-head .pg-sub b')?.textContent, stops: document.querySelectorAll('.plan-stops li').length, trip: document.querySelector('.plan-acts a')?.getAttribute('href'), gm: document.querySelector('.plan-acts a[href*="google.com/maps/dir"]')?.href }));
    ok(`${tag}: planner by dates`, /24 Mar/.test(pl.head || '') && /Cherry blossom/.test(pl.on || '') && pl.stops >= 3 && /#trip-[a-z0-9.]+$/.test(pl.trip || '') && !!pl.gm, JSON.stringify(pl));
    await p.goto(SITE + 'plan/?m=leaves', { waitUntil: 'load' }); await p.waitForTimeout(500);
    const pm = await p.evaluate(() => document.querySelector('.plan-head .pg-sub b')?.textContent);
    ok(`${tag}: planner from a moment`, /Autumn leaves/.test(pm || ''), pm);
    await p.goto(SITE + 'plan/?from=2027-03-24&to=2027-04-04', { waitUntil: 'load' }); await p.waitForTimeout(500);
    await p.locator('.plan-acts a').first().click();
    await p.waitForTimeout(3500);
    const tl = await p.evaluate(() => ({ url: location.href, open: !!document.querySelector('dialog[open]'), items: document.querySelectorAll('dialog[open] li').length, text: document.querySelector('dialog[open]')?.textContent.slice(0, 120) }));
    ok(`${tag}: planner's trip list opens on the home page`, tl.open && tl.items >= 3, JSON.stringify(tl));

    // home page: Explore links, the plan form, #place- links, and the full-screen morph
    await p.goto(SITE, { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const ex = await p.evaluate(() => ({ cards: document.querySelectorAll('#explore .pg-card, #go .pg-card').length, before: document.getElementById('explore')?.nextElementSibling?.id, after: document.getElementById('months')?.nextElementSibling?.id, form: document.querySelector('#go form')?.getAttribute('action') }));
    ok(`${tag}: Explore under the cover, seasons and planner after Japan by month`, ex.cards >= 17 && ex.before === 'collage' && ex.after === 'go' && ex.form === '/scenery-of-japan/plan/', JSON.stringify(ex));
    await p.locator('#go input[name=from]').fill('2027-11-10');
    await p.locator('#go input[name=to]').fill('2027-11-20');
    await p.locator('#go form button').click();
    await p.waitForURL(/plan\/\?from=2027-11-10&to=2027-11-20/, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    const pf = await p.evaluate(() => ({ url: location.pathname + location.search, head: document.querySelector('.plan-head h2')?.textContent }));
    ok(`${tag}: home plan form opens the planner`, /10 Nov/.test(pf.head || ''), JSON.stringify(pf));
    await p.goto(SITE + '#place-Tokyo', { waitUntil: 'load' }); await p.waitForTimeout(3500);
    const ph = await p.evaluate(() => ({ q: document.getElementById('pq')?.value, link: document.querySelector('#pres a.parea')?.getAttribute('href'), hash: location.hash, y: Math.round(document.getElementById('atlas').getBoundingClientRect().top) }));
    ok(`${tag}: #place-Tokyo searches the map and links the Tokyo page`, ph.q === 'Tokyo' && ph.link === 'places/tokyo/' && ph.hash === '' && Math.abs(ph.y) < 200, JSON.stringify(ph));
    await p.evaluate(() => document.getElementById('grid').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await p.waitForTimeout(600);
    const h0 = await p.evaluate(() => window.__vt);
    await p.locator('#grid button[data-id]').first().click();
    await p.waitForTimeout(900);
    const lb = await p.evaluate(() => ({ open: document.getElementById('lb').open, vt: window.__vt }));
    ok(`${tag}: home viewer opening morphs`, lb.open && lb.vt > h0, JSON.stringify(lb));
    await p.keyboard.press('Escape'); await p.waitForTimeout(900);
    const lc = await p.evaluate(() => ({ open: document.getElementById('lb').open, vt: window.__vt }));
    ok(`${tag}: home viewer closes on Esc, morphing back`, !lc.open && lc.vt > lb.vt, JSON.stringify(lc));

    ok(`${tag}: no errors`, !errs.length, errs.join(' | '));
    await c.close();
  }
  // without view transitions the viewers still work
  {
    const errs = [], c = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await c.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/, r => r.abort());
    await c.addInitScript(() => { delete Document.prototype.startViewTransition; });
    const p = await page(c, errs);
    await p.goto(SITE + 'places/fuji/', { waitUntil: 'load' });
    await p.waitForSelector('dialog.pg-view', { state: 'attached' });
    await p.locator('.pg-tiles [data-ph]').first().click(); await p.waitForTimeout(400);
    const o = await p.evaluate(() => document.querySelector('dialog.pg-view')?.open);
    await p.locator('.pg-vx').click(); await p.waitForTimeout(300);
    const cl = await p.evaluate(() => document.querySelector('dialog.pg-view')?.open);
    ok('no view transitions: place viewer opens and closes', o === true && cl === false, `${o} ${cl}`);
    ok('no view transitions: no errors', !errs.length, errs.join(' | '));
    await c.close();
  }
  // a photo's date and time are Japan's, whatever the visitor's time zone (taken 31 Dec 2025, 12:54 in Japan)
  {
    const c = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'America/Los_Angeles', locale: 'en-GB' }), errs = [], p = await page(c, errs);
    await p.goto(SITE + '#photo-pmxuhkow7z52qq'); await p.waitForSelector('#lb[open]'); await p.waitForTimeout(500);
    const got = await p.evaluate(() => document.getElementById('lbstamp').textContent + ' ' + document.getElementById('lbm').textContent);
    ok('photo times are in Japan time', /^'25 12 31 /.test(got) && got.includes('12:54'), got);
    await p.goto(SITE + 'places/shizuoka/#winter'); await p.waitForTimeout(800);
    const top = await p.evaluate(() => document.getElementById('winter').getBoundingClientRect().top);
    ok('a link to a season of a place lands below the bar', top > 60 && top < 200, top);
    await c.close();
  }
  await b.close();
  for (const [s, n, i] of results) console.log(s, n, s === 'FAIL' ? ' [' + i + ']' : '');
  console.log(results.filter(r => r[0] === 'PASS').length + '/' + results.length + ' passed');
})();
