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
      h1: document.querySelector('h1')?.textContent, tiles: document.querySelectorAll('main [data-ph]:not(.pg-guide *)').length,
      months: document.querySelectorAll('#when .pg-mlab b').length, pins: document.querySelectorAll('.pg-map circle').length,
      canon: document.querySelector('link[rel=canonical]')?.href, og: document.querySelector('meta[property="og:image"]')?.content,
      title: document.title, follow: document.querySelectorAll('a[href*="instagram.com/lim.karhong"]').length,
      cover: ![...document.querySelectorAll('link[rel=preload][as=image]')].some(l => l.href.includes('/photos/')),
      first: [...new Set([...document.querySelectorAll('link[rel=preload][as=image]')].map(l => l.href.split('/scenery-of-japan/')[1]))].join(),
      behind: getComputedStyle(document.querySelector('.pg-pic')).backgroundImage, held: 'hold' in document.documentElement.dataset,
    }));
    ok(`${tag}: Tokyo page`, tk.h1 === 'Tokyo' && tk.tiles >= 25 && tk.months >= 5 && tk.pins > 3 && tk.follow >= 2, JSON.stringify(tk));
    // the photos come first, then when to go and how to get there; the words under the big photo lead to each
    const toc = await p.evaluate(() => { const y = e => e.getBoundingClientRect().top, a = [...document.querySelectorAll('.pg-toc a')].map(a => document.querySelector(a.getAttribute('href')));
      return { n: a.length, found: a.every(Boolean), last: a.slice(0, -2).every(e => y(e) < y(document.getElementById('when'))) && y(document.getElementById('when')) < y(document.getElementById('go')) }; });
    ok(`${tag}: photos first, and the words under the title lead to each part`, toc.n >= 5 && toc.found && toc.last, JSON.stringify(toc));
    ok(`${tag}: Tokyo page address and share image`, tk.canon === 'https://karhonglim.github.io/scenery-of-japan/places/tokyo/' && /og\/places-tokyo\.jpg$/.test(tk.og || ''), tk.canon + ' ' + tk.og);
    ok(`${tag}: no home cover preload on other pages`, tk.cover, tk.first);
    ok(`${tag}: the big photo's tiny copy is preloaded and behind it, and the rows are let go`, /^gallery\/first\/\w+\.avif$/.test(tk.first) && tk.behind.includes(tk.first) && !tk.held, tk.first + ' ' + tk.behind + ' ' + tk.held);
    await p.locator('.pg-tiles [data-ph]').first().scrollIntoViewIfNeeded();
    const vt0 = await p.evaluate(() => window.__vt);
    await p.locator('.pg-tiles [data-ph]').first().click();
    await p.waitForTimeout(900);
    const v = await p.evaluate(() => { const d = document.querySelector('dialog.pg-view'); return { open: !!d?.open, img: (i => i ? Math.max(i.naturalWidth, i.naturalHeight) : 0)(d?.querySelector('img')), title: d?.querySelector('h2')?.textContent, src: d?.querySelector('img')?.src, more: d?.querySelector('.askb')?.offsetHeight, vt: window.__vt }; });
    ok(`${tag}: viewer opens with the full photo`, v.open && v.img >= 1200 && v.more >= 40, JSON.stringify(v));
    ok(`${tag}: name and Follow above the photo`, await p.evaluate(() => { const a = document.querySelector('.pg-vstage .vby'), r = a.getBoundingClientRect();
      return /^Lim Kar Hong\s*Follow$/.test(a.innerText.trim()) && /instagram\.com\/lim\.karhong/.test(a.href) && r.height >= 44 && r.bottom <= document.querySelector('.pg-vframe').getBoundingClientRect().top; }));
    ok(`${tag}: viewer opening morphs`, v.vt > vt0, `${vt0} -> ${v.vt}`);
    if (!phone) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); }
    else { const bx = await p.locator('.pg-vframe').boundingBox(), t = await p.context().newCDPSession(p), y = bx.y + bx.height / 2, at = k => [{ x: bx.x + bx.width * k, y }];   // a real touch, as a finger does it
      await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(.8) }); for (const k of [.6, .4, .2]) await t.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(k) });
      await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300); }
    const c2 = await p.evaluate(() => document.querySelector('dialog.pg-view img')?.src);
    ok(`${tag}: next photo`, c2 !== v.src, c2);
    // More: save to the trip list, Google Maps, link, Story, as on the home page
    await p.locator('.pg-vbar .askb').click(); await p.waitForTimeout(500);
    await p.locator('.ask .vsave').click();
    const ac = await p.evaluate(() => ({ save: document.querySelector('.vsave').textContent, kept: JSON.parse(localStorage.getItem('trip-list') || '[]').length, maps: document.querySelector('.vmaps').href,
      rows: ['.vcopy', '.vstory', '.vtrip'].every(s => document.querySelector(s).offsetHeight >= 44) }));
    ok(`${tag}: More saves, maps, shares and makes a Story`, /In your trip/.test(ac.save) && ac.kept === 1 && /google\.com\/maps/.test(ac.maps) && ac.rows, JSON.stringify(ac));
    await p.locator('.ask .vsave').click();
    ok(`${tag}: a second tap takes it out again`, await p.evaluate(() => localStorage.getItem('trip-list') === '[]' && document.querySelector('.vtrip').hidden));
    await p.locator('.ask:not(#menu) .ask-x').click();
    await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    const closed = await p.evaluate(() => ({ open: document.querySelector('dialog.pg-view')?.open, vt: window.__vt }));
    ok(`${tag}: Esc closes the viewer (morphs back)`, closed.open === false && closed.vt > v.vt, JSON.stringify(closed));
    await p.screenshot({ path: `${OUT}/pages-tokyo-${tag}.png` });

    // when to go and how to get there, on the page
    const gd = await p.evaluate(() => { const d = document.querySelector('.pg-guide details'); d.querySelector('summary').click(); return { rows: document.querySelectorAll('.pg-guide li').length, open: d.open && d.querySelector('p').offsetHeight > 0 }; });
    ok(`${tag}: places with when to go and how to get there`, gd.rows >= 10 && gd.open, JSON.stringify(gd));
    // the bar: nothing shows through it, on one line and nothing over anything else, down to the narrowest phones
    if (phone) {
      const was = p.viewportSize(), bad = [];
      for (const width of [320, 344, 360, 375, 390]) {
        await p.setViewportSize({ width, height: 700 });
        const r = await p.evaluate(() => { const k = [...document.querySelectorAll('.bar-links > *'), document.querySelector('.bar-follow')].map(e => e.getBoundingClientRect());
          return k.every((x, i) => !i || x.left >= k[i - 1].right - .5) && [...document.querySelectorAll('.bar-links span')].every(e => e.offsetWidth <= e.parentElement.clientWidth && e.offsetHeight < 26) && k.at(-1).right <= innerWidth && !/rgba|\/ 0/.test(getComputedStyle(document.querySelector('.bar')).backgroundColor); });
        if (!r) bad.push(width);
      }
      ok('phone: the tab bar fits', !bad.length, bad.join());
      await p.setViewportSize(was);
      // the menu is on every page
      await p.tap('#menuopen'); await p.waitForTimeout(400);
      ok('phone: the menu opens here too', await p.evaluate(() => document.getElementById('menu').open && document.querySelectorAll('#menu nav a').length === 9));
      await p.tap('#menu .ask-x');
    }

    // every place and season page and the index answer with a title and photos
    // a place page: the year's moments lead to their season, nothing is written on the photos, and it ends like every page
    const pp = await p.evaluate(() => ({ year: [...document.querySelectorAll('.pg-year a')].every(a => /\/seasons\/\w+\/#/.test(a.href)) && document.querySelectorAll('.pg-year a').length,
      words: [...document.querySelectorAll('.pg-fig')].every(f => !f.querySelector('button span') && (!f.offsetHeight || f.querySelector('figcaption').getBoundingClientRect().top >= f.querySelector('button').getBoundingClientRect().bottom)), near: document.querySelectorAll('.pg-five .pg-card').length, end: document.querySelectorAll('#end nav a').length }));
    ok(`${tag}: the year, clear photos, places nearby and the last page`, pp.year >= 5 && pp.words && pp.near === 5 && pp.end >= 6, JSON.stringify(pp));
    await p.goto(SITE + 'places/', { waitUntil: 'load' });
    const links = await p.evaluate(() => [...document.querySelectorAll('.pg-card')].map(a => a.href));
    let bad = [];
    for (const u of links) {
      const r = await p.goto(u, { waitUntil: 'domcontentloaded' });
      // each photo once, and whole: its box has the photo's own shape (the travel notes, .pg-guide, have small square-ish prints of some)
      const n = await p.evaluate(() => { const l = [...document.querySelectorAll('main [data-ph]:not(.pg-guide *)')]; return { h1: document.querySelector('h1')?.textContent, ph: l.length, once: new Set(l.map(e => e.dataset.ph)).size,
        cut: l.filter(e => { const r = e.getBoundingClientRect(); return r.height && Math.abs(r.width / r.height / e.dataset.ar - 1) > .02; }).map(e => e.dataset.ph), wide: document.documentElement.scrollWidth - innerWidth }; });
      if (!r.ok() || !n.h1 || !n.ph || n.once !== n.ph || n.cut.length || n.wide > 0) bad.push(u + ' ' + JSON.stringify(n));
    }
    ok(`${tag}: all ${links.length} place and season pages, every photo on them once and whole`, links.length >= 16 && !bad.length, bad.join(' | '));
    await p.goto(SITE + 'places/', { waitUntil: 'load' });
    const idx = await p.evaluate(() => ({ cards: document.querySelectorAll('.pg-card').length, pins: document.querySelectorAll('.pg-map circle').length }));
    ok(`${tag}: places index`, idx.cards >= 17 && idx.pins > 20, JSON.stringify(idx));

    // season page: a chapter for each moment, with its dates and a plan link; the list at the top and the years of the place pages lead to them
    await p.goto(SITE + 'seasons/spring/', { waitUntil: 'load' });
    const sp = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, moments: [...document.querySelectorAll('.pg-chap h2')].map(h => h.textContent), plan: document.querySelector('.pg-chap a[href*="plan/?m="]')?.getAttribute('href'),
      list: [...document.querySelectorAll('.pg-list a')].every(a => document.querySelector(a.getAttribute('href'))) && document.querySelectorAll('.pg-list a').length, book: document.querySelector('.pg-band')?.getAttribute('href') }));
    ok(`${tag}: spring page moments`, sp.h1 === 'Spring in Japan' && sp.moments.includes('Cherry blossom') && /plan\/\?m=/.test(sp.plan || '') && sp.list === sp.moments.length && /book\/people\/$/.test(sp.book || ''), JSON.stringify(sp));
    const lost = await p.evaluate(async links => { const out = [], got = {}, doc = async u => got[u] ??= new DOMParser().parseFromString(await (await fetch(u)).text(), 'text/html');
      for (const u of links) for (const a of (await doc(u)).querySelectorAll('.pg-year a')) { const [to, id] = a.getAttribute('href').split('#'); if (!(await doc(to)).getElementById(id)) out.push(to + '#' + id); }
      return [...new Set(out)]; }, links.filter(u => u.includes('/places/')));
    ok(`${tag}: every moment on a place page has its chapter on the season's page`, !lost.length, lost.join());

    // planner: from a moment, then by dates; trip list link opens the shared list on the home page
    await p.goto(SITE + 'plan/?from=2027-03-24&to=2027-04-04', { waitUntil: 'load' });
    await p.waitForTimeout(600);
    const pl = await p.evaluate(() => ({ head: document.querySelector('.plan-head h2')?.textContent, on: document.querySelector('.plan-head .pg-sub b')?.textContent, stops: document.querySelectorAll('.plan-stops li').length, trip: document.querySelector('.plan-acts a')?.getAttribute('href'), gm: document.querySelector('.plan-acts a[href*="google.com/maps/dir"]')?.href }));
    ok(`${tag}: planner by dates`, /24 Mar/.test(pl.head || '') && /Cherry blossom/.test(pl.on || '') && pl.stops >= 3 && /#trip-[a-z0-9.]+$/.test(pl.trip || '') && !!pl.gm, JSON.stringify(pl));
    // the stops fit the days: never more than there are days, all days used, no place twice, and nowhere that is closed
    const off = [];
    for (const [f, t, n] of [['2026-12-29', '2027-01-05', 8], ['2027-02-01', '2027-02-02', 2], ['2027-05-15', '2027-05-15', 1], ['2027-04-10', '2027-04-18', 9], ['2027-10-12', '2027-10-25', 14], ['2027-01-10', '2027-02-05', 27]]) {
      await p.goto(SITE + `plan/?from=${f}&to=${t}`, { waitUntil: 'load' }); await p.waitForSelector('.plan-stops li');
      const r = await p.evaluate(() => ({ names: [...document.querySelectorAll('.plan-stops h3')].map(h => h.firstChild.textContent), days: [...document.querySelectorAll('.plan-d')].reduce((s, d) => s + parseInt(d.textContent), 0), more: [...document.querySelectorAll('.plan-more a')].map(a => a.textContent), wide: document.documentElement.scrollWidth - innerWidth }));
      const all = [...r.names, ...r.more];
      if (r.days !== n || r.names.length > Math.min(10, Math.ceil(n * .7)) || new Set(all).size !== all.length || all.includes('Sakura Furusato Square') || r.wide > 0) off.push(f + ' ' + JSON.stringify(r));
    }
    ok(`${tag}: the planner's stops fit the days`, !off.length, off.join(' | '));
    // and a stop names only sights its days leave time for: no snow monkeys and Matsumoto in a day, no coast in two days of Kyoto
    const rush = [], FAR = { Nagano: [/Jigokudani/, /Matsumoto|Togakushi/], Kyoto: [/Kyoto|Fushimi|Arashiyama|Kiyomizu|To-ji|Daigo-ji|Gion/, /Ine|Yuragawa/], Ibaraki: [/Amabiki/, /Oarai/] };
    for (const [f, t] of [['2027-02-05', '2027-02-14'], ['2027-03-20', '2027-03-26'], ['2027-06-10', '2027-06-16']]) {
      await p.goto(SITE + `plan/?from=${f}&to=${t}`, { waitUntil: 'load' }); await p.waitForSelector('.plan-stops li');
      for (const [name, d, see] of await p.evaluate(() => [...document.querySelectorAll('.plan-stops li')].map(l => [l.querySelector('h3').firstChild.textContent, parseInt(l.querySelector('.plan-d').textContent), l.querySelector('p')?.textContent || '']))) {
        const [a, b] = FAR[name] || [];
        if (a && d <= (name === 'Kyoto' ? 2 : 1) && a.test(see) && b.test(see)) rush.push(`${f} ${name} ${d}: ${see}`);
      }
    }
    ok(`${tag}: a stop names only what its days leave time for`, !rush.length, rush.join(' | '));
    await p.goto(SITE + 'plan/', { waitUntil: 'load' }); await p.waitForTimeout(500);
    await p.locator('.pg-year button', { hasText: 'Wisteria' }).click(); await p.waitForTimeout(400);
    const py = await p.evaluate(() => ({ on: document.querySelector('.plan-head .pg-sub b')?.textContent, list: !!document.querySelector('.pg-year'), y: scrollY }));
    ok(`${tag}: a moment picked from the year fills in the plan`, /Wisteria/.test(py.on || '') && !py.list && py.y === 0, JSON.stringify(py));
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
    const ex = await p.evaluate(() => ({ cards: document.querySelectorAll('#explore .pg-card').length, parts: [...document.querySelectorAll('#site :is(main > section, footer)')].filter(e => e.offsetHeight).map(e => e.id).join(), months: document.querySelectorAll('#where nav a').length, seasons: document.querySelectorAll('#where .yr-k').length }));
    ok(`${tag}: home page has five parts and its foot`, ex.cards >= 13 && ex.parts.replace('instagram,', '') === 'hero,fuji,explore,atlas,where,end' && ex.months === 12 && ex.seasons === 4, JSON.stringify(ex));
    // links to sections that have moved
    for (const [h, id, at] of [['chapters', 'chapters', 'album/'], ['months', 'wh', 'where/'], ['mood', 'mood', 'album/'], ['about', 'about', 'album/'], ['collage', 'collage', 'album/'], ['go', 'where', '']]) {
      await p.goto('about:blank'); await p.goto(SITE + '#' + h, { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const m = await p.evaluate(id => ({ path: location.pathname, top: Math.round(document.getElementById(id)?.getBoundingClientRect().top ?? 1e4), end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 }), id);
      ok(`${tag}: old link #${h} still lands on its section`, m.path === '/scenery-of-japan/' + at && (Math.abs(m.top) < 90 || (m.end && m.top > 0 && m.top < 300)),   // the last section can sit lower: the page ends there
        JSON.stringify(m));
    }
    // the menu: opens, closes on a tap outside, and its links work
    await p.goto(SITE, { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.getElementById('where').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(800);
    await p.locator('#menuopen').click(); await p.waitForTimeout(400);
    const mn = await p.evaluate(async () => ({ open: document.getElementById('menu').open, bad: (await Promise.all([...document.querySelectorAll('#menu nav a')].map(async a => (await fetch(a.href)).ok ? '' : a.href))).filter(Boolean) }));
    await p.mouse.click(5, 5); await p.waitForTimeout(200);
    ok(`${tag}: the menu opens and closes, and its links work`, mn.open && !mn.bad.length && !await p.evaluate(() => document.getElementById('menu').open), JSON.stringify(mn));
    await p.goto(SITE + '#place-Tokyo', { waitUntil: 'load' }); await p.waitForTimeout(3500);
    const ph = await p.evaluate(() => ({ q: document.getElementById('pq')?.value, link: document.querySelector('#pres a.parea')?.getAttribute('href'), hash: location.hash, y: Math.round(document.getElementById('atlas').getBoundingClientRect().top) }));
    ok(`${tag}: #place-Tokyo searches the map and links the Tokyo page`, ph.q === 'Tokyo' && ph.link === '/scenery-of-japan/places/tokyo/' && ph.hash === '' && Math.abs(ph.y) < 200, JSON.stringify(ph));
    await p.goto(SITE + 'album/#mood', { waitUntil: 'load' }); await p.waitForTimeout(2000);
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
  // the season titles take as many lines before the font has arrived as after, so nothing moves
  for (const w of [360, 390, 1280]) {
    const lines = {};
    for (const font of [true, false]) {
      const c = await b.newContext({ viewport: { width: w, height: 844 } }), p = await c.newPage();
      if (!font) await p.route(/\.woff2/, r => r.abort());
      for (const s of ['spring', 'summer', 'autumn', 'winter']) {
        await p.goto(SITE + `seasons/${s}/`);
        (lines[font] ??= []).push(await p.evaluate(() => { const h = document.querySelector('.pg-hero h1'); return Math.round(h.clientHeight / parseFloat(getComputedStyle(h).lineHeight)); }));
      }
      await c.close();
    }
    ok(`${w} px: season titles take the same lines with and without the font`, `${lines[true]}` === `${lines[false]}`, JSON.stringify(lines));
  }
  // the large photo that opens a chapter shows its tiny copy until it has arrived
  {
    const c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage();
    await p.goto(SITE + 'seasons/winter/'); await p.waitForFunction(() => !('hold' in document.documentElement.dataset));
    const bad = await p.evaluate(async () => {
      const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = u; }), out = [];
      for (const e of document.querySelectorAll('.pg-open')) {
        const u = /url\("(.+)"\)/.exec(getComputedStyle(e).backgroundImage)?.[1] || '';
        if (!u.includes('/first/' + e.dataset.ph) || !await load(u)) out.push(e.dataset.ph + ' ' + u);
      }
      return document.querySelector('.pg-open') ? out : ['no large photos'];
    });
    ok('large photos have their tiny copy behind them', !bad.length, bad.join(' | '));
    await c.close();
  }
  // a link to one photo fetches that photo first; the cover behind it waits for it, and still arrives if the photo is gone
  for (const [hash, id] of [['#photo-pmxuhjhfrsyrg7', 'pmxuhjhfrsyrg7'], ['#s-autumn-2-kiyomizu-light-up', 'coverkiyomizu'], ['#photo-gone', null]]) {
    const c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), asked = [], errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('request', r => { const m = /\/(gallery\/full\/\w+|photos\/\w+\/[\w-]+)\.(avif|jpg)$/.exec(r.url()); if (m && !/-first$/.test(m[1])) asked.push(m[1]); });
    await p.goto(SITE + hash);
    if (id) await p.waitForSelector('#lbimg.ok');
    const cover = await p.waitForSelector('#year .slide img.in', { state: 'attached', timeout: 8000 }).then(() => true, () => false);
    const open = await p.evaluate(() => document.getElementById('lb').open && document.getElementById('lbimg').currentSrc);
    ok(`${hash}: the photo is asked for first, then the cover`, asked[0] === 'gallery/full/' + (id || 'gone') && cover && (id ? open.includes(id) : !open) && !errs.length, asked.slice(0, 3) + ' ' + cover + ' ' + open + ' ' + errs);
    await c.close();
  }
  // a photo's date and time are Japan's, whatever the visitor's time zone (taken 31 Dec 2025, 12:54 in Japan)
  {
    const c = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'America/Los_Angeles', locale: 'en-GB' }), errs = [], p = await page(c, errs);
    await p.goto(SITE + '#photo-pmxuhkow7z52qq'); await p.waitForSelector('#lb[open]'); await p.locator('#lbask').click(); await p.waitForTimeout(500);
    const got = await p.evaluate(() => document.querySelector('.ask-c').textContent);
    ok('photo times are in Japan time', /31 Dec(ember)? 2025/.test(got) && got.includes('12:54'), got);
    await p.goto(SITE + 'places/shizuoka/#winter'); await p.waitForTimeout(800);
    const top = await p.evaluate(() => document.getElementById('winter').getBoundingClientRect().top);
    ok('a link to a season of a place lands below the bar', top > 60 && top < 200, top);
    await c.close();
  }
  await b.close();
  for (const [s, n, i] of results) console.log(s, n, s === 'FAIL' ? ' [' + i + ']' : '');
  console.log(results.filter(r => r[0] === 'PASS').length + '/' + results.length + ' passed');
})();
