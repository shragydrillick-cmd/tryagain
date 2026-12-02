// Packing an order that's on the list (test address): each item scanned on the packing screen counts as sorted on the
// list; leaving with Back keeps what was scanned (coming back carries on, green ones still green); with everything
// scanned the order is Sorted, ready to pack, even without pressing Pack; items sorted with the sort scanner are
// still checked on the packing screen (and not counted twice); the order's page shows each item's status.
const { chromium } = require('playwright'); require('./noauth')(chromium);
const BASE = process.argv[2] || 'http://localhost:8765/index.html';
let bad = 0; const ok = (l, c, x = '') => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${x ? '  (' + x + ')' : ''}`); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1200, height: 850 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('pick-and-sort-test-features', '1'); }); await p.reload(); await p.waitForTimeout(300);
  // three orders with more than one item on the pick list, all picked
  const nums = await p.evaluate(() => { stage.clear(); aoOrders().filter(o => o.items.length >= 2).slice(0, 3).forEach(o => stage.set(o.number, o)); runStage('pick'); pickedDone = new Set(plan.picks.map(k => k.step)); return [...plan.orders.map(o => String(o.raw))]; });
  const n = nums[0];
  const items = await p.evaluate(n => findPackOrder(n).items.map(it => it.barcode), n);
  // scan the sheet and the first item, then Back
  await p.evaluate(n => { closeOverlays(); startPack(findPackOrder(n), false); }, n);
  await p.evaluate(([n, c]) => { packScan(n); packScan(c); }, [n, items[0]]);
  await p.evaluate(() => closePack());
  ok('one item scanned on the packing screen, then Back: the order is Started sorting (that item counts as sorted)', await p.evaluate(n => orderStage({ number: n }).text, n) === 'Started sorting', await p.evaluate(n => orderStage({ number: n }).text, n));
  // come back: carries on (sheet confirmed, the first item green)
  await p.evaluate(n => startPack(findPackOrder(n), false), n);
  ok('opened again: the sheet is still confirmed and that item still green', await p.evaluate(() => pk.paper && (pk.got.get(0) || 0) >= 1) && /Carrying on/.test(await p.innerText('#packScreen')));
  // scan the rest, then Back without pressing Pack
  await p.evaluate(([n, cs]) => { const o = findPackOrder(n); o.items.forEach((it, i) => { for (let k = (pk.got.get(i) || 0); k < it.qty; k++) packScan(it.barcode); }); closePack(); }, [n, items]);
  ok('everything scanned, Back (no Pack): Sorted, ready to pack', await p.evaluate(n => orderStage({ number: n }).text, n) === 'Sorted, ready to pack', await p.evaluate(n => orderStage({ number: n }).text, n));
  ok('…and the Packing screen lists it as ready to pack', await p.evaluate(n => { openPacking(); const r = /Ready to pack: (\d+)/.exec(document.getElementById('packPanel').innerText); closePacking(); return r && Number(r[1]) >= 1; }, n));
  // items sorted with the sort scanner show green when the order is opened for packing
  const n2 = nums[1];
  await p.evaluate(n2 => { const po = plan.orders.find(o => String(o.raw) === n2); const u = plan.unpack.find(x => x.label === po.label); unpackDone.add(u.step); }, n2);
  await p.evaluate(n2 => startPack(findPackOrder(n2), false), n2);
  ok('an item sorted with the sort scanner: still checked by scanning it on the packing screen (not green yet)', await p.evaluate(() => [...pk.got.values()].every(v => !v)));
  const before = await p.evaluate(n2 => orderStage({ number: n2 }).text, n2);
  await p.evaluate(n2 => { packScan(n2); const it = findPackOrder(n2).items.find(i => { const po = plan.orders.find(o => String(o.raw) === n2); return linesOfItem(n2, i).some(u => unpackDone.has(u.step)); }); packScan(it.barcode); }, n2);
  ok('…scanning it there does not count it twice on the list', await p.evaluate(n2 => orderStage({ number: n2 }).text, n2) === before, before);
  await p.evaluate(() => closePack());
  // the order's page: each item's status
  await p.evaluate(n => openOrderPage(n), n);
  ok("the order's page shows each item's status (Sorted)", /Sorted/.test(await p.innerText('#orderPage')));
  // the Packing screen: the top and the bottom (Scan / Find) stay put, only the orders scroll between them
  const lay = await p.evaluate(() => { closeOverlays(); openPacking(); const q = s => document.querySelector(s).getBoundingClientRect(); const L = document.querySelector('#packPanel .packscroll');
    const r = { barBottom: q('#packPanel .packfindbar').bottom, h: innerHeight, listTop: q('#packPanel .packscroll').top, topBottom: q('#packPanel .packtop').bottom, listBottom: q('#packPanel .packscroll').bottom, barTop: q('#packPanel .packfindbar').top,
      panelScrolls: getComputedStyle(document.getElementById('packPanel')).overflowY, listScrolls: getComputedStyle(L).overflowY }; closePacking(); return r; });
  ok('Packing: Scan / Find fixed at the very bottom, the list only between the top and the bottom', Math.abs(lay.barBottom - lay.h) < 2 && Math.abs(lay.listTop - lay.topBottom) < 2 && Math.abs(lay.listBottom - lay.barTop) < 2 && lay.panelScrolls === 'hidden' && lay.listScrolls === 'auto', JSON.stringify(lay));
  ok('no page errors', !errs.length, errs.join(' / '));
  console.log(bad ? `${bad} FAILED` : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
