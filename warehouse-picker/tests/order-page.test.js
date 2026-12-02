// An order's own page (test address) is a whole page under the blue bar, even after the orders were scrolled down
// (and the phone's address bar hid, which resizes the screen): nothing of the list shows above it; the title and
// Back stay put while only the details scroll below them.
const { chromium } = require('playwright'); require('./noauth')(chromium);
const BASE = process.argv[2] || 'http://localhost:8765/index.html';
let bad = 0; const ok = (l, c, x = '') => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${x ? '  (' + x + ')' : ''}`); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 780 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('pick-and-sort-test-features', '1'); }); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => showPage('orders')); await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(150);
  ok('the orders list is scrolled down', await p.evaluate(() => scrollY) > 300, String(await p.evaluate(() => scrollY)));
  await p.setViewportSize({ width: 412, height: 860 }); await p.waitForTimeout(300); // the address bar hides
  const num = await p.evaluate(() => aoOrders()[aoOrders().length - 1].number);
  await p.evaluate(n => openOrderPage(n), num); await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const bar = document.querySelector('header.top').getBoundingClientRect(); const pg = document.getElementById('orderPage').getBoundingClientRect();
    const body = document.querySelector('#orderPage .opbody'); return { bar: bar.bottom, top: pg.top, bottom: pg.bottom, h: innerHeight, head: getComputedStyle(document.querySelector('#orderPage .detailhead')).position, scrolls: getComputedStyle(body).overflowY, panel: getComputedStyle(document.getElementById('orderPage')).overflowY }; });
  ok("the order's page starts right under the blue bar and reaches the bottom (a whole page)", Math.abs(r.top - r.bar) < 2 && Math.abs(r.bottom - r.h) < 2, JSON.stringify(r));
  ok('the title and Back stay put, only the details scroll', r.head === 'static' && r.scrolls === 'auto' && r.panel === 'hidden', JSON.stringify(r));
  ok('Back closes it', await p.evaluate(() => { document.querySelector('#orderPage .detailhead button').click(); return !document.getElementById('orderPage'); }));
  ok('no page errors', !errs.length, errs.join(' / '));
  console.log(bad ? `${bad} FAILED` : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
