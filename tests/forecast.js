// Dates for 2027 (/forecast/), and the lines made from the same dates on the season and place pages, in the More sheet, the books and the planner.
// usage: node forecast.js <site url ending in /scenery-of-japan/>
const { chromium } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/', OUT = process.env.OUT || './';
const DATA = require('../app/data/forecast.json'), rows = DATA.rows, Y = DATA.year;
const SIZES = { phone: [390, 844], small: [320, 568], sideways: [844, 390], laptop: [1440, 900] };
let bad = 0; const ok = (n, c, i = '') => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : i); };

(async () => {
  // the dates themselves
  ok('dates in order, tested ones to the day', rows.every(r => r.best ? r.from < r.best && r.best < r.to : r.say && !r.within));
  const b = await chromium.launch();
  await Promise.all(Object.entries(SIZES).map(async ([tag, [width, height]]) => {
    const c = await b.newContext({ viewport: { width, height }, hasTouch: tag !== 'laptop', isMobile: tag !== 'laptop' }), errs = [];
    await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(U + 'forecast/'); await p.waitForTimeout(500);
    const f = await p.evaluate(() => {
      const inside = e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; };
      const li = [...document.querySelectorAll('.fc-rows li')];
      return { rows: li.length, wide: document.documentElement.scrollWidth - innerWidth, out: li.filter(l => ![l, ...l.querySelectorAll('b,small,span,.fc-on,.fc-best')].every(inside)).map(l => l.innerText),
        // a rough date never shows a day, a tested one always says about; the name never runs into the date
        sure: li.every(l => { const t = l.querySelector('span:not(small *)').textContent; return l.querySelector('.fc-rough') ? /^(early|mid|late) \w+$/.test(t) : l.querySelector('.fc-best') ? /^about \d+ \w+$/.test(t) : true; }),
        clash: li.filter(l => { const a = l.querySelector('b').getBoundingClientRect(), s = l.querySelector('span').getBoundingClientRect(); return a.right > s.left + 1 && a.bottom > s.top + 1 && s.bottom > a.top + 1; }).map(l => l.innerText),
        taps: [...document.querySelectorAll('.fc-rows a,.fc-h a,.pg-toc a')].filter(a => a.offsetHeight < 44).length,
        parts: [...document.querySelectorAll('.pg-toc a')].every(a => document.querySelector(a.hash)), photos: document.querySelectorAll('.fc-ph').length };
    });
    ok(`${tag}: every row is there, whole`, f.rows === rows.length && f.wide <= 0 && !f.out.length && !f.clash.length, JSON.stringify(f));
    ok(`${tag}: a day only where it was tested`, f.sure); ok(`${tag}: easy to tap, links lead to the seasons`, !f.taps && f.parts && f.photos === 4, JSON.stringify(f));
    for (const k of ['autumn', 'spring']) { await p.evaluate(k => document.getElementById(k).scrollIntoView({ behavior: 'instant' }), k); await p.waitForTimeout(700); ok(`${tag}: the page takes the paper of ${k}`, await p.evaluate(k => document.querySelector('.pg').dataset.now === k, k)); }
    await p.locator('#spring .pg-open').click(); await p.waitForTimeout(700);
    ok(`${tag}: its photo opens`, await p.evaluate(() => document.querySelector('.pg-view').open)); await p.keyboard.press('Escape');
    await p.screenshot({ path: `${OUT}forecast-${tag}.png` });
    // every link on the page works
    if (tag === 'laptop') {
      const links = await p.evaluate(b => [...new Set([...document.querySelectorAll('main a')].map(a => a.href).filter(h => h.startsWith(b)))], U), dead = [];
      for (const h of links) { await p.goto(h); if (!await p.evaluate(() => !location.hash || !!document.querySelector(location.hash))) dead.push(h); }
      ok(`links lead to a page and its part (${links.length})`, !dead.length, dead.join(' '));
      ok('its own preview picture and address', await p.goto(U + 'forecast/').then(() => p.evaluate(() => /og\/forecast\.jpg$/.test(document.querySelector('meta[property="og:image"]').content) && /\/forecast\/$/.test(document.querySelector('link[rel=canonical]').href))));
    }
    // the same dates elsewhere
    await p.goto(U + 'seasons/spring/'); ok(`${tag}: season page`, await p.evaluate(y => document.querySelector('#sakura').innerText.includes(`In ${y}, expect the best about 27 March in Tokyo`) && document.documentElement.scrollWidth <= innerWidth, Y));
    await p.goto(U + 'places/tokyo/'); ok(`${tag}: place page`, await p.evaluate(y => [...document.querySelectorAll('#go .pg-ahead')].some(e => e.innerText.includes(y) && e.innerText.includes('give or take')) && document.documentElement.scrollWidth <= innerWidth, Y));
    // planner: dates in that year get the list, the year after gets none, a long trip hides the rest behind a button
    await p.goto(U + `plan/?from=${Y}-03-28&to=${Y}-04-06`); await p.waitForSelector('[data-group=plan-dates] .fc-trip', { state: 'attached' });
    const g = await p.evaluate(() => ({ n: document.querySelectorAll('[data-group=plan-dates] li').length, wide: document.documentElement.scrollWidth - innerWidth, first: document.querySelector('[data-group=plan-dates] li').innerText }));
    ok(`${tag}: planner shows what is at its best`, g.n >= 10 && g.wide <= 0 && /Tokyo/.test(g.first), JSON.stringify(g));
    const stops = await p.$$eval('.plan-route li', l => l.map(e => e.innerText.replace(/\s+/g, ' ')));
    ok(`${tag}: a cherry blossom trip goes to Kyoto, and gives a single sight one day`, stops.some(s => /Kyoto/.test(s)) && !stops.some(s => /Kiyosu/.test(s) && !/ 1 day/.test(s)), stops.join(' / '));
    await p.goto(U + `plan/?from=${Y + 1}-03-28&to=${Y + 1}-04-06`); await p.waitForSelector('.plan-out');
    ok(`${tag}: and nothing for the year after`, !await p.locator('[data-group=plan-dates]').count());
    // More, on a photo with an answer and on one that only has dates
    await p.goto(U + '#photo-pmxuhjbewvw5vh'); await p.waitForSelector('#lb[open]'); await p.locator('#lbask').click(); await p.waitForSelector('.ask:not(#menu) dd');
    ok(`${tag}: More says it too`, await p.evaluate(y => { const s = document.querySelector('.ask:not(#menu)'); return s.innerText.includes(`And in ${y}?`) && /about 27 March, give or take 6 days/.test(s.innerText) && s.scrollWidth <= s.clientWidth; }, Y));
    await p.goto('about:blank'); await p.goto(U + '#photo-pmxuhkmyg7ob3w'); await p.waitForSelector('#lb[open]'); await p.locator('#lbask').click(); await p.waitForTimeout(700);
    const m = await p.evaluate(() => { const d = document.querySelector('.ask:not(#menu) dl'); return { hidden: d.hidden, dt: [...d.querySelectorAll('dt')].map(e => e.textContent), c: document.querySelector('.ask-c').textContent }; });
    ok(`${tag}: More on a photo that only has dates`, !m.hidden && m.dt.length === 1 && !/checked/.test(m.c), JSON.stringify(m));
    await p.goto(U + 'book/spring/'); await p.locator('.bk-more').first().click(); await p.waitForTimeout(400);
    ok(`${tag}: the photo book`, await p.evaluate(y => document.querySelector('.bk-sheet').innerText.includes(`In ${y}`), Y));
    ok(`${tag}: no errors`, !errs.length, errs.join('\n'));
  }));
  await b.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();
