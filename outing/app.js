{
// ---------- Trip data ----------
const DAY = [2026, 11, 21]; // Monday, Dec 21 2026 (month is 0-based)
const MIN = 60000;
const at = (hhmm, nextDayIfEarly) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(DAY[0], DAY[1], DAY[2], h, m).getTime();
  return nextDayIfEarly && h < 6 ? d + 1440 * MIN : d;
};

const HOBOKEN = { lat: 40.7393, lng: -74.0277 }; // W Hoboken, 225 River St

// Each stop has options; the chosen option supplies place, hours and links.
const STOPS = [
  { id: 'home', name: 'Leave Lakewood', fixed: true, dur: 0, on: true, opts: [
    { id: 'home', label: 'Home', addr: 'Lakewood, NJ', lat: 40.0960, lng: -74.2177,
      wiki: ['Lakewood_Township,_New_Jersey'],
      facts: ['Planned for 3:30 PM. Leaving earlier only helps: the page reshuffles itself.', 'GSP North to the Turnpike. Bring the Top of the Rock tickets.'] }] },
  { id: 'hotel', name: 'Hotel check-in', dur: 15, on: true, hotel: true, opts: [
    { id: 'hotel', label: 'Hotel', addr: 'Hoboken, NJ', ...HOBOKEN,
      wiki: ['W_Hoboken'],
      facts: ['Quick check-in: drop bags and leave the car here for the night.', 'Sunset is 4:31 PM. If you get here by about 4:20, walk to Pier A first (2 min away).', 'Then order an Uber to 57th St & Madison Ave.'] }] },
  { id: 'pier', name: 'Pier A Park: sunset and skyline', dur: 20, on: false, opts: [
    { id: 'pier', label: 'Pier A Park', addr: 'Pier A Park, Hoboken, NJ', lat: 40.7375, lng: -74.0270,
      wiki: ['Pier_A_Park'],
      facts: ['Sunset is 4:31 PM. The sky stays lit until about 5:03.', 'Only if you reach the hotel by about 4:20. Otherwise see the lit-up skyline when you get back tonight.'] }] },
  { id: 'lv', name: 'Louis Vuitton', dur: 45, on: true, minDur: 30, opts: [
    { id: '57', label: '57th Street (Fifth Ave)',
      gain: 'The main pick. Ten minutes\' walk down Fifth Ave to the tree, Saks and Top of the Rock.', cap: 'Fifth Avenue (sample photo, not the store)',
      addr: '6 E 57th St, New York, NY', where: '6 E 57th St, between 5th & Madison', lat: 40.7628, lng: -73.9741, closes: '20:00', phone: '212-758-8877', appt: '17:45',
      drop: { lat: 40.7623, lng: -73.9728, name: '57th St & Madison Ave' },
      wiki: ['Louis_Vuitton', 'Fifth_Avenue'],
      facts: ['Open Monday 10 AM to 8 PM.', 'Appointment around 5:45 PM. Walk-ins are fine if you\'re early or late.', 'Uber drop-off: 57th St & Madison Ave.', 'Plan 45 min. If you\'re running late, the page cuts this (never under 30 min) so you make Top of the Rock.'] },
    { id: 'hy', label: 'Hudson Yards (backup)',
      gain: 'Backup. Same mall as Edge, but far from the tree, Saks and Top of the Rock.', cap: 'The Shops at Hudson Yards (LV is inside)',
      addr: '20 Hudson Yards, New York, NY', lat: 40.7536, lng: -74.0010, closes: '20:00',
      wiki: ['Hudson_Yards_(development)'],
      facts: ['Plaza level of the Hudson Yards mall. Open until 8 PM Monday.', 'Pairs with Edge, not with Top of the Rock.'] }] },
  { id: 'saks', name: 'Fifth Ave walk, the tree and the Saks light show', dur: 20, on: true, opts: [
    { id: 'saks', label: 'Tree + Saks light show', addr: 'Saks Fifth Avenue, 611 5th Ave, New York, NY', where: 'Saks, 611 5th Ave at 50th St, across from the tree', lat: 40.7580, lng: -73.9772, closes: '23:00',
      wiki: ['Saks_snowflakes'],
      facts: ['From LV it\'s about a 10-min walk down Fifth Ave.', 'The light show runs every 10 min from 5 to 11 PM and lasts about 3–4 min.', 'Running early: this goes before Top of the Rock and uses up the extra time. Running late: it moves to right after.'] }] },
  { id: 'obs', name: 'Observation deck', dur: 60, on: true, opts: [
    { id: 'totr', label: 'Top of the Rock', lock: true,
      gain: 'The main pick. Timed 7:00 PM ticket, includes up-close tree access, steps from Saks.',
      addr: '30 Rockefeller Plaza, New York, NY', where: '30 Rockefeller Plaza · entrance on W 50th St between 5th & 6th Aves', lat: 40.7593, lng: -73.9794, closes: '24:00',
      wiki: ['Top_of_the_Rock'],
      facts: ['Holiday hours (Dec 3 to Jan 3): 8 AM to midnight, last entry 11:10 PM.', 'Security is required, and they don\'t let you in before your ticket time. Be at the entrance 20 min early.', 'Plan about 1 hour up there. The holiday ticket includes up-close access to the Rockefeller Center tree.'],
      links: [['Tickets', 'https://www.rockefellercenter.com/attractions/top-of-the-rock-observation-deck/']] },
    { id: 'edge', label: 'Edge (backup)',
      gain: 'Backup. Highest outdoor deck with a glass floor, but across town at Hudson Yards.',
      addr: '30 Hudson Yards, New York, NY', lat: 40.7539, lng: -74.0013, closes: '23:00',
      wiki: ['Edge_(Hudson_Yards)'],
      facts: ['1,100 ft outdoor deck with a glass floor. Enter from the 4th floor of the mall.', 'Not timed to the minute like Top of the Rock: get a Flex ticket.'],
      links: [['Tickets', 'https://www.edgenyc.com/']] }] },
  { id: 'times', name: 'Times Square', dur: 30, on: true, opts: [
    { id: 'ts', label: 'Times Square', addr: 'Times Square, New York, NY', lat: 40.7580, lng: -73.9855,
      wiki: ['Times_Square'],
      facts: ['About a 10-min walk from Top of the Rock.', 'Packed this week. Keep bags close.', 'Running late? Shorten this one: it has no closing time.'] }] },
  { id: 'food', name: 'Dinner (kosher dairy)', dur: 10, on: true, opts: [
    { id: 'bravo', label: 'Bravo Kosher Pizza',
      gain: 'Classic New York pizza shop. Closes at 10 PM, so don\'t be late.', cap: 'Sample photo, not this shop',
      addr: '378 5th Ave, New York, NY', where: '378 5th Ave, by 35th–36th St', lat: 40.7493, lng: -73.9843, closes: '22:00', phone: '212-268-4499',
      wiki: ['Pizza'],
      facts: ['OK certified, Cholov Yisroel, mashgiach on site.', 'Monday 11 AM to 10 PM. Little seating.', 'About a 15-min walk from Times Square.'] },
    { id: 'tiberias', label: 'Tiberias',
      gain: 'Wood-fired pizza, sushi, pasta and fish. Open until 1 AM, so no rush, and it\'s a real place to sit and eat.', cap: 'Sample photo, not this restaurant',
      addr: '45 E 34th St, New York, NY', where: '45 E 34th St, near Madison Ave', lat: 40.7477, lng: -73.9817, closes: '01:00', phone: '212-481-4222',
      wiki: ['Sushi'],
      facts: ['Dairy and fish. OK, Cholov Yisroel, Pas Yisroel; mashgiach there the whole time it\'s open.', 'Monday noon to 1 AM. Takeout orders until midnight.', 'About a 15-min walk from Times Square.'] }] },
  { id: 'back', name: 'Back at the hotel', dur: 0, on: true, hotel: true, end: true, opts: [
    { id: 'hotel', label: 'Hotel', addr: 'Hoboken, NJ', ...HOBOKEN,
      wiki: ['W_Hoboken'],
      facts: ['Uber from dinner: about 40 min.', 'Stay until midnight, then drive home (about 65 min at night).', 'Pier A is 2 min away if you want the lit-up skyline.'] }] },
];
const HOME_DRIVE = 65;

const MODES = [
  ['uber', 'Uber / cabs', 'Car stays at the hotel. Don\'t reserve ahead: order on the spot. In Midtown expect a 5–10 min wait this week.'],
  ['car', 'Our own car', 'You drive and park. Adds about 8 min to park and 8 min for the valet each time.'],
  ['driver', 'Hired driver', 'Black car by the hour (about $150/hr for an SUV, 3-hour minimum). The driver waits at each stop.'],
  ['path', 'PATH train', 'Hoboken to 33rd St in 14 minutes, then walking. Short hops in Manhattan switch to Uber automatically.'],
];
const LEGMODES = [['auto', 'Auto'], ['walk', 'Walk'], ['uber', 'Uber'], ['car', 'Our car'], ['driver', 'Driver'], ['path', 'PATH']];
const CHECKS = [
  ['totr', 'Top of the Rock: official holiday ticket, 7:00 PM', 'Book on the official Rockefeller Center site. Be at the W 50th St entrance by 6:40.'],
  ['lv', 'Louis Vuitton 57th St: appointment around 5:45 PM', 'Call 212-758-8877. Walk-ins are fine if you end up early or late.'],
  ['uber', 'Uber: don\'t reserve ahead', 'Just order on the spot from the hotel. In Midtown, walk to a side street first.'],
  ['food', 'Dinner: call around 8:30 PM', 'Order about 30 min before pickup. Bravo 212-268-4499 · Tiberias 212-481-4222.'],
  ['lunch', 'Eat a real lunch', 'Dinner will be around 9 PM.'],
  ['coats', 'Coats, hats, comfortable shoes', 'About 2 miles of walking, plus wind up top.'],
  ['charge', 'Charge phones', 'Bring a power bank: GPS and photos drain batteries.'],
];
const WAYS = [
  ['uber', 'Uber or cabs', 4, 5, 'The plan. Door to door, no parking. You wait 3–10 min per ride.'],
  ['driver', 'Hired driver', 5, 5, 'Safest and smoothest. Driver waits at every stop. About $750 for the night in an SUV.'],
  ['car', 'Your own car', 3, 5, 'No waiting for rides, but parking, valet waits and Midtown traffic.'],
  ['path', 'PATH train', 3, 3, 'Quick (14 min) and patrolled by Port Authority police. Calmer than the subway.'],
];
const COLORS = { travel: '#5cc8ff', stop: '#ff4d5e', hotel: '#4ade80' };

// ---------- State ----------
const KEY = 'outing-v2';
const fresh = () => ({
  start: '15:30', leaveHotel: '00:00', ticket: '19:00', saksPlace: 'auto', foodHow: 'pickup', hotelName: 'W Hoboken', hotelAddr: '225 River St, Hoboken, NJ 07030', mode: 'uber',
  stops: STOPS.map(s => ({ id: s.id, on: s.on, dur: s.dur, choice: s.opts[0].id })),
  legs: {}, act: {}, checks: {}, gps2: true,
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = fresh(); }
// keep saved order but make sure every stop exists
for (const s of STOPS) if (!S.stops.find(x => x.id === s.id)) S.stops.splice(S.stops.length - 1, 0, { id: s.id, on: s.on, dur: s.dur, choice: s.opts[0].id });
S.stops = S.stops.filter(x => STOPS.find(s => s.id === x.id));
if (!S.hotelName) S.hotelName = 'W Hoboken';
if (!S.hotelAddr) S.hotelAddr = '225 River St, Hoboken, NJ 07030';
if (S.gps2 === undefined) S.gps2 = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const def = id => STOPS.find(s => s.id === id);
const optOf = st => { const d = def(st.id); return d.opts.find(o => o.id === st.choice) || d.opts[0]; };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);

// ---------- Travel estimates ----------
const P33 = { lat: 40.7490, lng: -73.9882 }, PHOB = { lat: 40.7353, lng: -74.0291 };
function miles(a, b) {
  const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.sqrt(h));
}
const nj = p => p.lng < -74.015;
const cross = (a, b) => nj(a) !== nj(b);
const walkMin = (a, b) => Math.max(2, Math.round(miles(a, b) * 1.3 * 20));
// Typical traffic for a December weekday by hour: rush 3-7 PM, busy until 9, lighter late.
function traffic(when) {
  const h = new Date(when).getHours();
  return h >= 15 && h < 19 ? [1.15, 'rush hour'] : h >= 19 && h < 22 ? [1.05, 'busy evening'] : h >= 22 || h < 6 ? [0.9, 'light late-night'] : [1, 'normal'];
}
function driveMin(a, b, when) {
  const d = miles(a, b) * 1.35, f = traffic(when ?? Date.now())[0];
  if (d > 15) return Math.round((d / 50 * 60 + 8) * (1 + (f - 1) * 0.8));
  if (cross(a, b)) return Math.round((16 + d * 4) * f);
  return Math.round((3 + d * 6) * f);
}
function estimate(a, b, mode, moving, when) {
  const d = miles(a, b);
  if (mode === 'auto') mode = d < 0.75 && !cross(a, b) ? 'walk' : S.mode;
  if (mode === 'walk') return { min: walkMin(a, b), mode, how: 'walk' };
  if (mode === 'path') {
    if (cross(a, b)) {
      const [s1, s2] = nj(a) ? [PHOB, P33] : [P33, PHOB];
      return { min: (moving ? 0 : walkMin(a, s1) + 6) + 14 + walkMin(s2, b), mode, how: 'PATH + walk' };
    }
    if (d < 1.2) return { min: walkMin(a, b), mode: 'walk', how: 'walk' };
    mode = 'uber';
  }
  let m = driveMin(a, b, when);
  if (mode === 'uber' && !moving) m += 6;
  if (mode === 'driver' && !moving) m += 2;
  if (mode === 'car') { if (!nj(b)) m += 8; if (!nj(a) && !moving) m += 8; }
  return { min: m, mode, how: { uber: 'Uber', car: 'our car', driver: 'driver' }[mode], traffic: traffic(when ?? Date.now())[1] };
}

// ---------- Schedule ----------
let GPS = null; // {lat,lng,acc,t}
const ENTRY_LEAD = 20; // be at the Top of the Rock entrance this many minutes before the ticket
function build(o2) {
  const now = Date.now(), rows = [];
  let gpsUsed = null, walk = 0;
  // order: Saks/tree goes right before or right after the observation deck
  const order = S.stops.filter(x => x.id !== 'saks'), saks = S.stops.find(x => x.id === 'saks');
  const oi = order.findIndex(x => x.id === 'obs');
  order.splice(o2.saksAfter ? oi + 1 : oi, 0, saks);
  const home = order.find(s => s.id === 'home');
  let t = S.act.home?.dep ?? at(S.start), prev = optOf(home), prevActual = !!S.act.home?.dep, liveSet = false;
  rows.push({ st: home, d: def('home'), o: prev, arr: null, dep: t });
  const obsSt = S.stops.find(x => x.id === 'obs'), obsO = optOf(obsSt);
  const ticket = obsSt.on && obsO.lock ? at(S.ticket) : null;
  for (const st of order) {
    if (st.id === 'home') continue;
    const d = def(st.id), o = optOf(st);
    if (!st.on || o.none) { rows.push({ st, d, o, skip: true }); continue; }
    const a = S.act[st.id] || {};
    const firstLeg = prev === optOf(home);
    const lmode = firstLeg ? 'car' : (S.legs[st.id]?.mode || 'auto');
    const est = estimate(prev, o, lmode, false, t);
    const legMin = S.legs[st.id]?.min ?? est.min;
    let arr;
    if (a.arr) arr = a.arr;
    else {
      arr = t + legMin * MIN;
      if (prevActual && !liveSet) {
        liveSet = true;
        if (GPS && S.gps2 && now - GPS.t < 10 * MIN) { arr = now + estimate(GPS, o, est.mode, true, now).min * MIN; gpsUsed = st.id; }
        arr = Math.max(arr, now);
      }
    }
    let du = st.dur, extra = {};
    if (st.id === 'lv' && o2.lvDur != null) du = o2.lvDur;
    let dep;
    if (d.end) dep = a.dep ?? Math.max(at(S.leaveHotel, true), arr);
    else if (a.dep) dep = a.dep;
    else if (o.lock && ticket) {
      // timed ticket: wait for it, go up at ticket time, stay `du` minutes
      dep = Math.max(ticket, arr) + du * MIN;
      if (a.arr && now > dep) dep = now;
    } else {
      if (st.id === 'saks' && !o2.saksAfter && ticket && !a.dep) du = Math.min(8, du); // one light-show cycle minimum, stretched below
      dep = arr + du * MIN;
      if (st.id === 'saks' && !o2.saksAfter && ticket && !a.dep) {
        // running early: stay longer at the tree/light show so you reach the entrance right on time
        const walkOn = estimate(o, obsO, 'auto', false, dep).min;
        const target = ticket - ENTRY_LEAD * MIN - walkOn * MIN;
        if (target > dep) { dep = target; du = Math.round((dep - arr) / MIN); if (du > st.dur) extra.stretch = du - st.dur; }
      }
      if (a.arr && now > dep) dep = now;
    }
    if (o.lock && ticket) extra.lock = { entrance: ticket - ENTRY_LEAD * MIN, up: ticket };
    if (est.mode === 'walk') walk += legMin;
    rows.push({ st, d, o, du, ...extra, leg: { ...est, min: legMin, auto: S.legs[st.id]?.min == null, firstLeg }, arr, dep });
    prevActual = !!a.dep;
    if (a.arr && !a.dep) liveSet = true;
    t = dep; prev = o;
  }
  const last = rows.filter(r => !r.skip).at(-1);
  return { rows, homeArr: last.dep + HOME_DRIVE * MIN, walk, gpsUsed, back: rows.find(r => r.d.end && !r.skip) };
}
function plan() {
  const lockRow = P => P.rows.find(r => r.lock && !r.skip);
  const obsSt = S.stops.find(x => x.id === 'obs'), locked = obsSt.on && optOf(obsSt).lock;
  let saksAfter = S.saksPlace === 'after', why = S.saksPlace === 'auto' ? '' : 'your choice';
  if (S.saksPlace === 'auto') {
    if (S.act.saks?.arr && !S.act.obs?.arr) { saksAfter = false; why = 'you went before'; }
    else if (S.act.obs?.arr && !S.act.saks?.arr) { saksAfter = true; why = 'after the deck'; }
    else if (locked) {
      const r = lockRow(build({ saksAfter: false }));
      saksAfter = r.arr > r.lock.entrance;
      why = saksAfter ? 'running late, so it moved after the deck' : 'you have time, so it goes first';
    } else { saksAfter = true; why = 'no timed ticket'; }
  }
  let P = build({ saksAfter }), trim = 0;
  const lvSt = S.stops.find(x => x.id === 'lv'), r = locked && lockRow(P);
  if (r && r.arr > r.lock.entrance && lvSt.on && !S.act.lv?.dep) {
    const late = Math.ceil((r.arr - r.lock.entrance) / MIN), min = Math.min(def('lv').minDur, lvSt.dur);
    const lvDur = Math.max(min, lvSt.dur - late);
    if (lvDur < lvSt.dur) { trim = lvSt.dur - lvDur; P = build({ saksAfter, lvDur }); }
  }
  return Object.assign(P, { saksAfter, saksWhy: why, lvTrim: trim });
}

// ---------- Formatting ----------
const fmt = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dur = m => { m = Math.round(m); const h = Math.floor(Math.abs(m) / 60), r = Math.abs(m) % 60; return (m < 0 ? '−' : '') + (h ? `${h}h ${String(r).padStart(2, '0')}m` : `${r} min`); };
function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
  if (h >= 48) return `${Math.floor(h / 24)} days`;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
const gmode = m => ({ walk: 'walking', path: 'transit' }[m] || 'driving');
const placeQ = o => (o.addr === 'Hoboken, NJ' && (S.hotelAddr || S.hotelName)) ? (S.hotelAddr || S.hotelName + ', Hoboken NJ') : (o.addr || `${o.lat},${o.lng}`);
const mapsDir = (from, to, mode) => `https://www.google.com/maps/dir/?api=1${from ? '&origin=' + encodeURIComponent(placeQ(from)) : ''}&destination=${encodeURIComponent(placeQ(to))}&travelmode=${gmode(mode)}`;
const uberLink = o => `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${(o.drop || o).lat}&dropoff[longitude]=${(o.drop || o).lng}&dropoff[nickname]=${encodeURIComponent(o.drop ? o.drop.name : o.label === 'Hotel' ? (S.hotelName || 'Hotel, Hoboken') : o.label)}&dropoff[formatted_address]=${encodeURIComponent(placeQ(o))}`;
const titleOf = (r) => r.d.hotel ? (r.d.end ? `Back at ${S.hotelName || 'the hotel'}: eat and relax` : `Check in at ${S.hotelName || 'the hotel'}`) : r.d.name;

// ---------- Photos (live from Wikipedia) ----------
const IMGKEY = 'outing-img-v1';
let imgCache = {}; try { imgCache = JSON.parse(localStorage.getItem(IMGKEY) || '{}'); } catch {}
const pending = {};
const W = 'https://commons.wikimedia.org/wiki/File:';
const LOCAL = {
  'Lakewood_Township,_New_Jersey': ['lakewood.jpg', W + 'The_old_Beis_Madrash_Building_of_BMG.jpg'],
  'W_Hoboken': ['w-hoboken.jpg', W + 'W_Hoboken_(55191650525).jpg'],
  'Pier_A_Park': ['pier-a.jpg', W + 'Hoboken_Pier_A_Park.jpg'],
  'Hudson_Yards_(development)': ['hudson-yards-shops.jpg', W + 'The_Shops_%26_Restaurants_at_Hudson_Yards_-_2026_(55380944758).jpg'],
  'Louis_Vuitton': ['fifth-ave.jpg', W + 'Photograph_of_Fifth_Avenue_from_the_Metropolitan%E2%80%94New_York_City.jpg'],
  'Edge_(Hudson_Yards)': ['edge-deck.jpg', W + 'Edge_NYC_observation_deck_at_30_Hudson_Yards.jpg'],
  'Top_of_the_Rock': ['totr-view.jpg', W + 'NYC_-_Top_of_the_Rock_-_view_of_Midtown_South_Central_%E2%80%93_Empire_State_Buildung_-_panoramio_(1).jpg'],
  'One_Vanderbilt': ['summit.jpg', W + 'SUMMIT_One_Vanderbilt_-_Affinity_-_NYC.jpg'],
  'Empire_State_Building': ['esb-deck.jpg', W + 'EmpireStateBuilding202086thFloorExteriorEastSideTourists.jpg'],
  'Saks_snowflakes': ['saks-snowflakes.jpg', W + '2005-12-22_-_US_-_New_York_-_City_of_New_York_-_Rockefeller_Center_-_Snowflakes_-_Black_a_(4888532410).jpg'],
  'Rockefeller_Center_Christmas_Tree': ['tree.jpg', W + 'Rockefeller_Christmas_Tree.jpg'],
  'Times_Square': ['times-square.jpg', W + 'New_york_times_square-terabass.jpg'],
  'New_York–style_pizza': ['pizza.jpg', W + 'Pizza-3007395.jpg'],
  'Pizza': ['pizza.jpg', W + 'Pizza-3007395.jpg'],
  'Sushi': ['sushi.jpg', W + 'Sushi_platter.jpg'],
  'Croissant': ['croissant.jpg', W + 'Croissant-Petr_Kratochvil.jpg'],
};
function photo(titles) {
  for (const t of titles) if (LOCAL[t]) return Promise.resolve({ big: 'img/' + LOCAL[t][0], small: 'img/' + LOCAL[t][0], page: LOCAL[t][1] });
  return webPhoto(titles);
}
function webPhoto(titles) {
  const k = titles.join('|');
  if (imgCache[k]) return Promise.resolve(imgCache[k]);
  return pending[k] ??= (async () => {
    for (const t of titles) {
      try {
        const r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t));
        if (!r.ok) continue;
        const j = await r.json();
        const src = j.thumbnail?.source || j.originalimage?.source;
        if (!src) continue;
        const v = { big: src.replace(/\/\d+px-/, '/960px-'), small: src, page: j.content_urls?.desktop?.page || 'https://en.wikipedia.org/wiki/' + t };
        imgCache[k] = v; try { localStorage.setItem(IMGKEY, JSON.stringify(imgCache)); } catch {}
        return v;
      } catch {}
    }
    return null;
  })();
}
function fillPhotos(root) {
  root.querySelectorAll('[data-wiki]').forEach(el => {
    photo(el.dataset.wiki.split('|')).then(v => {
      if (!v) return;
      const img = el.querySelector('img'); if (!img) return;
      img.onload = () => img.classList.add('on');
      img.onerror = () => { if (img.src !== v.small) img.src = v.small; };
      img.src = v.big;
      if (el.tagName === 'A') el.href = v.page;
    });
  });
}

// ---------- Rendering ----------
function tagsFor(r, P) {
  const out = [];
  if (r.skip) return out;
  if (r.lock) {
    const spare = Math.round((r.lock.entrance - r.arr) / MIN);
    out.push(spare < -ENTRY_LEAD + 5 ? ['bad', `${-spare} min after ${fmt(r.lock.entrance)}: you may miss the ${fmt(r.lock.up)} ticket`] : spare < 0 ? ['warn', `${-spare} min after the ${fmt(r.lock.entrance)} target: still before ${fmt(r.lock.up)}, so hurry`] : ['ok', `Locked: be at the entrance by ${fmt(r.lock.entrance)} · ${dur(spare)} spare`]);
  }
  if (r.st.id === 'lv' && r.o.appt) {
    const off = Math.round((r.arr - at(r.o.appt)) / MIN);
    out.push(['', Math.abs(off) <= 10 ? `Right on time for the ~${fmt(at(r.o.appt))} appointment` : `${Math.abs(off)} min ${off < 0 ? 'early' : 'late'} for the ~${fmt(at(r.o.appt))} appointment (walk-ins are fine)`]);
  }
  if (r.st.id === 'lv' && P?.lvTrim) out.push(['warn', `Cut to ${r.du} min (from ${r.st.dur}) so you make Top of the Rock`]);
  if (r.st.id === 'saks' && P) out.push(['', `${P.saksAfter ? 'After' : 'Before'} Top of the Rock: ${P.saksWhy}`]);
  if (r.stretch) out.push(['ok', `${r.stretch} extra min here: you're early`]);
  if (r.st.id === 'hotel' && !r.d.end && r.arr <= at('16:20')) out.push(['ok', 'Here by 4:20: walk to Pier A first for the 4:31 sunset']);
  if (r.st.id === 'food') {
    const by = r.arr - 30 * MIN;
    out.push(['warn', `${S.foodHow === 'eat' ? 'Call ahead' : 'Order'} by about ${fmt(by)} (30 min before you get there)`]);
  }
  if (!r.o.closes) return out;
  const close = at(r.o.closes, true), spare = (close - r.dep) / MIN, arrSpare = (close - r.arr) / MIN;
  if (arrSpare < 0) out.push(['bad', `Closed by the time you arrive (${fmt(close)})`]);
  else if (spare < 0) out.push(['bad', `Closes ${fmt(close)}: ${Math.round(-spare)} min short`]);
  else if (spare < 20) out.push(['warn', `Closes ${fmt(close)}: only ${Math.round(spare)} min spare`]);
  else out.push(['ok', `Closes ${fmt(close)} · ${dur(spare)} spare`]);
  return out;
}

function renderStops(P) {
  const now = Date.now(), cur = currentRow(P);
  let html = '';
  P.rows.forEach((r, i) => {
    const d = r.d, st = r.st, o = r.o, a = S.act[st.id] || {};
    const legHTML = (!r.skip && r.leg) ? `<li class="leg" aria-label="Travel">
      <span><b>${dur(r.leg.min)}</b> by ${esc(r.leg.how)}${r.leg.traffic && r.leg.mode !== 'walk' ? ` <small>(${esc(r.leg.traffic)} traffic)</small>` : ''}</span>
      ${r.leg.firstLeg ? '<span>(drive from Lakewood)</span>' : `<select data-legmode="${st.id}" aria-label="How to get there">${LEGMODES.map(([v, l]) => `<option value="${v}" ${(S.legs[st.id]?.mode || 'auto') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`}
      <input type="number" inputmode="numeric" min="0" max="300" data-legmin="${st.id}" value="${r.leg.auto ? '' : r.leg.min}" placeholder="${r.leg.min}" aria-label="Minutes to get there">
      <span>min</span>
      <a href="${esc(mapsDir(prevPlace(P, i), o, r.leg.mode))}" target="_blank" rel="noopener">Live traffic ›</a>
    </li>` : '';
    const choices = d.opts.length > 1 ? `<p class="cmpH">Choose one: what each option gains or loses versus your pick</p>${renderCompare(st)}` : '';
    const isHome = st.id === 'home';
    const timeTxt = r.skip ? (o.none ? 'Skipped: brought from home' : 'Turned off') :
      isHome ? `Leave ${fmt(r.dep)}` : r.lock ? `Entrance ${fmt(r.lock.entrance)} · up ${fmt(r.lock.up)} → ${fmt(r.dep)}` : `${fmt(r.arr)} → ${fmt(r.dep)}`;
    const sub = r.skip ? '' : isHome ? (a.dep ? 'Left at ' + fmt(a.dep) : 'Planned departure') :
      d.end ? `${dur((r.dep - r.arr) / MIN)} at the hotel, then home about ${fmt(P.homeArr)}` :
      `${r.lock ? `arrive ${fmt(r.arr)} · ` : ''}${dur(r.du ?? st.dur)} ${r.lock ? 'up top' : 'here'}${a.arr ? ' · arrived ' + fmt(a.arr) : ''}${a.dep ? ' · left ' + fmt(a.dep) : ''}`;
    const tags = tagsFor(r, P).map(([c, t]) => `<span class="tag ${c}">${esc(t)}</span>`).join('');
    const links = [];
    if (!r.skip && !isHome && !o.none) {
      links.push(`<a class="btn" href="${esc(mapsDir(null, o, r.leg?.mode || 'car'))}" target="_blank" rel="noopener">Directions</a>`);
      if (!r.leg?.firstLeg) links.push(`<a class="btn" href="${esc(uberLink(o))}" target="_blank" rel="noopener">Uber</a>`);
    }
    if (o.phone) links.push(`<a class="btn" href="tel:${o.phone.replace(/\D/g, '')}">Call ${esc(o.phone)}</a>`);
    for (const [l, u] of o.links || []) links.push(`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`);
    let live = '';
    if (!r.skip) {
      if (isHome) live = a.dep ? `<button class="btn ghost" data-undo="home">Undo "we left"</button>` : `<button class="btn go" data-left="home">We're leaving now</button>`;
      else if (!a.arr) live = `<button class="btn go" data-arr="${st.id}">We're here</button>`;
      else if (!a.dep) live = `<button class="btn red" data-left="${st.id}">${d.end ? 'Leaving for home' : 'Leaving now'}</button><button class="btn ghost" data-undo="${st.id}">Undo</button>`;
      else live = `<button class="btn ghost" data-undo="${st.id}">Undo</button>`;
    }
    const cls = ['stop', !st.on ? 'off' : '', cur && cur.st.id === st.id ? 'cur' : '', a.dep ? 'done' : ''].join(' ');
    const canEdit = !isHome && !d.end;
    html += legHTML + `<li class="${cls}" id="s-${st.id}">
      <a class="pic" data-wiki="${esc(o.wiki.join('|'))}" target="_blank" rel="noopener" aria-label="Photo source"><img alt="${esc(o.label)}"><span class="time">${esc(timeTxt)}</span>${o.cap ? `<span class="cap">${esc(o.cap)}</span>` : ''}</a>
      <div class="body">
        <div class="head"><div><h3>${esc(titleOf(r))}${d.opts.length > 1 && !o.none ? ': ' + esc(o.label) : ''}</h3><p class="t">${esc(sub)}</p></div></div>
        ${choices}
        ${extraChips(st)}
        <div>${tags}</div>
        <ul class="facts">${o.addr ? `<li><b>${esc(o.where || placeQ(o))}</b></li>` : ''}${o.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <div class="acts">${live}${links.join('')}</div>
        ${canEdit ? `<div class="tools">
          <span>Time here</span>
          <span class="step"><button data-dur="${st.id}" data-by="-5" aria-label="5 minutes less">−</button><span>${dur(st.dur)}</span><button data-dur="${st.id}" data-by="5" aria-label="5 minutes more">+</button></span>
          ${st.id === 'saks' ? '' : `<span class="mv"><button class="mini" data-move="${st.id}" data-by="-1" aria-label="Move earlier">↑</button>
          <button class="mini" data-move="${st.id}" data-by="1" aria-label="Move later">↓</button></span>`}
          <label><input type="checkbox" data-on="${st.id}" ${st.on ? 'checked' : ''}> Include</label>
        </div>` : ''}
      </div></li>`;
  });
  $('stops').innerHTML = html;
  fillPhotos($('stops'));
}
function extraChips(st) {
  const row = (lab, key, list) => `<p class="cmpH">${lab}</p><div class="chips" role="group">${list.map(([v, l]) => `<button data-${key}="${v}" aria-pressed="${(key === 'saks' ? S.saksPlace : S.foodHow) === v}">${l}</button>`).join('')}</div>`;
  if (st.id === 'saks') return row('When to see it', 'saks', [['auto', 'Automatic'], ['before', 'Before Top of the Rock'], ['after', 'After Top of the Rock']]);
  if (st.id === 'food') return row('Pick up or eat there', 'foodhow', [['pickup', 'Pick up (10 min)'], ['eat', 'Eat there (45 min)']]);
  return '';
}
function compare(st) {
  const d = def(st.id), keep = st.choice, base = plan();
  const res = d.opts.map(x => {
    st.choice = x.id; const P = plan(), r = P.rows.find(q => q.st.id === st.id);
    return { x, back: P.back?.arr, walk: P.walk, bad: P.rows.flatMap(x => tagsFor(x, P)).filter(t => t[0] === 'bad').length, here: r };
  });
  st.choice = keep;
  const cur = res.find(q => q.x.id === keep);
  return res.map(q => ({ ...q, dBack: Math.round((q.back - cur.back) / MIN), dWalk: Math.round(q.walk - cur.walk), cur: q.x.id === keep }));
}
function deltaText(q) {
  if (q.cur) return 'Your pick';
  const out = [];
  out.push(q.dBack === 0 ? 'same time back at the hotel' : q.dBack > 0 ? `${q.dBack} min less at the hotel` : `${-q.dBack} min more at the hotel`);
  if (q.dWalk) out.push(q.dWalk > 0 ? `${q.dWalk} min more walking` : `${-q.dWalk} min less walking`);
  return out.join(' · ');
}
function renderCompare(st) {
  return `<ul class="cmp">${compare(st).map(q => `<li class="${q.cur ? 'cur' : q.dBack < 0 ? 'win' : q.dBack > 0 ? 'lose' : ''}">
    <button data-choose="${st.id}" data-opt="${q.x.id}" aria-pressed="${q.cur}">${esc(q.x.label)}</button>
    <div><b>${esc(deltaText(q))}</b>${q.bad && !q.cur ? ' · <span class="tag bad">closes before you get there</span>' : ''}<br><span>${esc(q.x.gain || '')}</span></div></li>`).join('')}</ul>`;
}
function prevPlace(P, i) { for (let j = i - 1; j >= 0; j--) if (!P.rows[j].skip) return P.rows[j].o; return null; }

function currentRow(P) {
  const rows = P.rows.filter(r => !r.skip);
  for (const r of rows) { const a = S.act[r.st.id] || {}; if (r.st.id === 'home') { if (!a.dep) return r; continue; } if (!a.dep) return r; }
  return null;
}

function renderNow(P) {
  const now = Date.now(), r = currentRow(P), el = $('now');
  let lab = '', big = '', what = '', sub = '', late = false, btns = '';
  if (!r) { lab = 'All done'; big = 'Home'; what = 'Hope it was a great night!'; }
  else {
    const a = S.act[r.st.id] || {}, name = titleOf(r) + (r.d.opts.length > 1 && !r.o.none ? ': ' + r.o.label : '');
    if (r.st.id === 'home') {
      const ms = r.dep - now; late = ms < 0;
      lab = late ? 'You should have left' : 'Leave Lakewood in';
      big = late ? '+' + clock(-ms) : clock(ms);
      what = `Leave by ${fmt(r.dep)} · first stop ${fmt(P.rows.find(x => x.st.id === 'hotel').arr)}`;
      if (GPS && S.gps2) { const h = P.rows.find(x => x.st.id === 'hotel'); sub = `From where you are now: about ${dur(estimate(GPS, h.o, 'car', true, now).min)} to the hotel`; }
      btns = `<button class="btn go" data-left="home">We're leaving now</button>`;
    } else if (!a.arr) {
      lab = `On the way to`; what = name;
      big = clock(r.arr - now);
      sub = `ETA ${fmt(r.arr)}${GPS && S.gps2 ? ' · ' + miles(GPS, r.o).toFixed(1) + ' mi away' : ''}${P.gpsUsed === r.st.id ? ' · from your live location' : ' · estimated'}`;
      if (r.lock) sub += ` · be at the entrance by ${fmt(r.lock.entrance)}`;
      btns = `<button class="btn go" data-arr="${r.st.id}">We're here</button><a class="btn" href="${esc(mapsDir(null, r.o, r.leg?.mode))}" target="_blank" rel="noopener">Directions</a>`;
    } else {
      const ms = r.dep - now; late = ms <= 0 && !r.d.end;
      lab = r.d.end ? 'Hotel time left' : 'You\'re here. Leave in'; what = r.d.end ? `Head home at ${fmt(r.dep)}` : name;
      big = late ? 'Time to go' : clock(ms);
      const close = r.o.closes ? at(r.o.closes, true) : null;
      sub = close && close > now && !r.lock ? `Closes in ${dur((close - now) / MIN)} (${fmt(close)})` : '';
      if (r.lock && now < r.lock.up) sub = `You go up at ${fmt(r.lock.up)}: ${clock(r.lock.up - now)}`;
      btns = `<button class="btn red" data-left="${r.st.id}">${r.d.end ? 'Leaving for home' : 'Leaving now'}</button>`;
    }
  }
  const f = P.rows.find(x => x.st.id === 'food' && !x.skip);
  if (f && !(S.act.food || {}).arr && S.act.home?.dep && now >= f.arr - 40 * MIN && now < f.arr) {
    sub += `${sub ? ' · ' : ''}Order dinner now: ${f.o.label} ${f.o.phone}`;
    btns += `<a class="btn" href="tel:${f.o.phone.replace(/\D/g, '')}">Call ${esc(f.o.label)}</a>`;
  }
  el.className = late ? 'late' : '';
  el.innerHTML = `<p class="lab">${esc(lab)}</p><p class="big">${esc(big)}</p><p class="what">${esc(what)}</p>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}<div class="row">${btns}<a class="btn ghost" href="#s-${r ? r.st.id : 'back'}">See stop</a></div>`;
}

function renderSummary(P) {
  const rows = P.rows.filter(r => !r.skip);
  const back = rows.find(r => r.d.end);
  const hotelMin = back ? (back.dep - back.arr) / MIN : 0;
  let travel = 0, stops = 0;
  rows.forEach(r => { if (r.leg) travel += r.leg.min; if (!r.d.end && r.st.id !== 'home') stops += (r.dep - r.arr) / MIN; });
  const problems = rows.flatMap(x => tagsFor(x, P)).filter(t => t[0] === 'bad').length;
  const total = travel + stops + hotelMin;
  $('summary').innerHTML = `<div class="sum">
    <div><b>${back ? fmt(back.arr) : '–'}</b><span>Back at the hotel</span></div>
    <div class="${hotelMin < 60 ? 'bad' : 'good'}"><b>${dur(hotelMin)}</b><span>Hotel time at the end</span></div>
    <div><b>${fmt(P.homeArr)}</b><span>Home in Lakewood</span></div>
    <div class="${problems ? 'bad' : 'good'}"><b>${problems ? problems + ' issue' + (problems > 1 ? 's' : '') : 'All fits'}</b><span>${problems ? 'See the red tags below' : 'Every place is open and the ticket is made'}</span></div>
  </div>
  <div class="bar" role="img" aria-label="Time split: ${dur(travel)} travelling, ${dur(stops)} at stops, ${dur(hotelMin)} at the hotel">
    <i style="width:${travel / total * 100}%;background:${COLORS.travel}"></i><i style="width:${stops / total * 100}%;background:${COLORS.stop}"></i><i style="width:${hotelMin / total * 100}%;background:${COLORS.hotel}"></i></div>
  <div class="legend"><span><i style="background:${COLORS.travel}"></i>Getting there ${dur(travel)}</span><span><i style="background:${COLORS.stop}"></i>At stops ${dur(stops)}</span><span><i style="background:${COLORS.hotel}"></i>Hotel at the end ${dur(hotelMin)}</span></div>`;
}

function renderStatic() {
  $('modes').innerHTML = MODES.map(([v, l]) => `<button role="radio" data-mode="${v}" aria-checked="${S.mode === v}">${l}</button>`).join('');
  $('modeNote').textContent = MODES.find(m => m[0] === S.mode)[2];
  const keep = S.mode, cur = plan().back?.arr;
  $('modeCmp').innerHTML = MODES.map(([v, l]) => { S.mode = v; const b = plan().back?.arr; const dd = Math.round((b - cur) / MIN);
    return `<li><b>${esc(l)}</b>: back at the hotel ${fmt(b)}${v === keep ? ' (your pick)' : dd ? ` (${dd > 0 ? dd + ' min later' : -dd + ' min sooner'})` : ' (same)'}</li>`; }).join('');
  S.mode = keep;
  $('checks').innerHTML = CHECKS.map(([id, t, n]) => `<li class="${S.checks[id] ? 'done' : ''}"><input type="checkbox" id="c-${id}" data-check="${id}" ${S.checks[id] ? 'checked' : ''}><label for="c-${id}">${esc(t)}<small>${esc(n)}</small></label></li>`).join('');
  $('waysList').innerHTML = WAYS.map(([id, t, safe, ease, n]) => `<article class="${S.mode === id ? 'pick' : ''}"><h3>${esc(t)}${S.mode === id ? ' · your pick' : ''}</h3>
    <p>Safety</p><div class="meter"><i style="width:${safe * 20}%"></i></div><p>Ease</p><div class="meter"><i style="width:${ease * 20}%;background:var(--sky)"></i></div><p>${esc(n)}</p>
    ${MODES.find(m => m[0] === id) && S.mode !== id ? `<button class="btn" data-mode="${id}">Switch the plan to this</button>` : ''}</article>`).join('');
  for (const k of ['start', 'leaveHotel', 'ticket', 'hotelName', 'hotelAddr']) if (document.activeElement !== $(k)) $(k).value = S[k];
  $('gpsBtn').textContent = S.gps2 ? 'Stop using my location' : 'Use my location';
}

function render() {
  const P = plan();
  renderNow(P); renderSummary(P); renderStops(P); renderStatic();
}

function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2600); }
const commit = (msg) => { save(); render(); if (msg) toast(msg); };

// ---------- Events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ds = b.dataset, st = id => S.stops.find(s => s.id === id);
  if (ds.saks) { S.saksPlace = ds.saks; commit(); }
  else if (ds.foodhow) { S.foodHow = ds.foodhow; S.stops.find(x => x.id === 'food').dur = ds.foodhow === 'eat' ? 45 : 10; commit(); }
  else if (ds.choose) { st(ds.choose).choice = ds.opt; commit(); }
  else if (ds.dur) { const s = st(ds.dur); s.dur = Math.max(0, s.dur + Number(ds.by)); commit(); }
  else if (ds.move) {
    const i = S.stops.findIndex(s => s.id === ds.move), j = i + Number(ds.by);
    if (j < 1 || j >= S.stops.length - 1) return;
    [S.stops[i], S.stops[j]] = [S.stops[j], S.stops[i]]; commit('Order changed');
    $('s-' + ds.move)?.scrollIntoView({ block: 'center' });
  }
  else if (ds.arr) { S.act[ds.arr] = { ...(S.act[ds.arr] || {}), arr: Date.now() }; commit('Arrived: times updated'); }
  else if (ds.left) {
    const a = S.act[ds.left] = { ...(S.act[ds.left] || {}) };
    if (!a.arr && ds.left !== 'home') a.arr = Date.now();
    a.dep = Date.now(); commit('Got it: everything after this moved');
  }
  else if (ds.undo) { delete S.act[ds.undo]; commit('Undone'); }
  else if (ds.mode) { S.mode = ds.mode; commit('Now planning by ' + MODES.find(m => m[0] === ds.mode)[1]); }
  else if (b.id === 'gpsBtn') toggleGPS();
  else if (b.id === 'resetLive') { S.act = {}; commit('Cleared'); }
  else if (b.id === 'resetAll') { const c = S.checks; S = fresh(); S.checks = c; commit('Back to the original plan'); }
});
document.addEventListener('change', e => {
  const t = e.target, ds = t.dataset;
  if (ds.on) { S.stops.find(s => s.id === ds.on).on = t.checked; commit(); }
  else if (ds.check) { S.checks[ds.check] = t.checked; commit(); }
  else if (ds.legmode) { S.legs[ds.legmode] = { ...(S.legs[ds.legmode] || {}), mode: t.value }; delete S.legs[ds.legmode].min; commit(); }
  else if (ds.legmin) { const v = t.value === '' ? null : Math.max(0, Number(t.value)); S.legs[ds.legmin] = { ...(S.legs[ds.legmin] || {}) }; if (v == null) delete S.legs[ds.legmin].min; else S.legs[ds.legmin].min = v; commit(); }
  else if (['start', 'leaveHotel', 'ticket', 'hotelName', 'hotelAddr'].includes(t.id)) { S[t.id] = t.value || fresh()[t.id]; commit(); }
});

// ---------- GPS ----------
let watch = null;
function startGPS() {
  if (!('geolocation' in navigator)) { $('gpsMsg').textContent = 'This browser has no location.'; return; }
  watch = navigator.geolocation.watchPosition(p => {
    GPS = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() };
    $('gpsMsg').textContent = `Location on · accurate to about ${Math.round(GPS.acc)} m · updated ${fmt(GPS.t)}`;
    const P = plan(), r = currentRow(P);
    if (r && r.st.id !== 'home' && !(S.act[r.st.id] || {}).arr && miles(GPS, r.o) < 0.09 && nearAsked !== r.st.id) {
      nearAsked = r.st.id; toast(`Looks like you're at ${r.o.label}. Tap "We're here".`);
    }
    if (r && r.st.id === 'home' && miles(GPS, r.o) > 3 && Date.now() > at(S.start) - 60 * MIN) toast('You seem to be on the road. Tap "We\'re leaving now".');
    renderNow(P); renderSummary(P);
  }, err => { $('gpsMsg').textContent = 'Location blocked: ' + err.message + '. Allow location for this site in your browser settings.'; }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 30000 });
}
let nearAsked = null;
function toggleGPS() {
  S.gps2 = !S.gps2;
  if (S.gps2 && 'geolocation' in navigator) startGPS(); else { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; GPS = null; $('gpsMsg').textContent = ''; }
  commit();
}

// ---------- Boot ----------
render();
photo(['Times_Square']).then(v => { if (!v) return; const i = $('heroImg'); i.onload = () => i.classList.add('on'); i.src = v.big; i.onerror = () => { i.src = v.small; }; });
if (S.gps2) startGPS();
setInterval(() => renderNow(plan()), 1000);
setInterval(() => { if (!document.activeElement?.matches('input,select')) render(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
}
