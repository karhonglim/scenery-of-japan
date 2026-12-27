// One tap on a button as soon as it is on the screen, on a slow phone (1.6 Mbit/s, 150 ms, a processor four times slower): it is remembered
// and does its work, once, when the script is ready (TAPS in app/head.ts).
//   node tests/taps.js http://localhost:8822/scenery-of-japan/     (serve it with gzip, as GitHub does, or the scripts take twice as long)
const { chromium } = require('playwright');
const U = process.argv[2] || 'https://karhonglim.github.io/scenery-of-japan/';
const TAPS = [   // page, button, what is there once it has worked
  ['', '#menuopen', '#menu[open]'], ['', '#pfind', '#psearch:not([hidden])'], ['fuji/', '#menuopen', '#menu[open]'], ['fuji/', '.pl.top button', 'dialog[open]'],
  ['places/kyoto/', '[data-ph]', 'dialog[open]'], ['book/winter/', '.bk-more', 'dialog[open]'],
  ['where/', '.wh-months button:nth-child(4)', '.wh-months button:nth-child(4)[aria-pressed=true]'],
];
(async () => {
  const b = await chromium.launch(), results = [];
  const run = async ([path, button, done]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 776 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }), errs = [];
    await c.route(/gc\.zgo\.at/, r => r.abort());
    const p = await c.newPage(), net = await c.newCDPSession(p);
    p.on('pageerror', e => errs.push(e.message));
    await net.send('Network.enable');
    await net.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 9e4 });
    await net.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.addInitScript(([button, done]) => {
      window.__opens = 0;
      const wait = setInterval(() => {
        const e = document.querySelector(button);
        if (!e || !performance.getEntriesByName('first-contentful-paint').length) return;
        clearInterval(wait); e.click(); window.__shown = 'wait' in e.dataset;
        let was = false;
        setInterval(() => { const now = !!document.querySelector(done); if (now && !was) window.__opens++; was = now; }, 30);
      }, 20);
    }, [button, done]);
    await p.goto(U + path, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__opens, null, { timeout: 12000 }).catch(() => {});
    await p.waitForTimeout(600);
    const m = await p.evaluate(() => ({ shown: window.__shown, opens: window.__opens, left: document.querySelectorAll('[data-wait]').length }));
    results.push([m.shown && m.opens === 1 && !m.left && !errs.length ? 'PASS' : 'FAIL', `${path || 'home'} ${button}`, JSON.stringify(m), ...errs]);
    await c.close();
  };
  await Promise.all([0, 1].map(async z => { for (const [i, t] of TAPS.entries()) if (i % 2 === z) await run(t); }));
  await b.close();
  for (const r of results) console.log(...r);
  console.log(results.some(r => r[0] === 'FAIL') ? 'FAILED' : `all ${results.length} passed`);
})();
