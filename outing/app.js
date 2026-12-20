{
// =====================================================================
// Shragy & Oscar's Outing — Monday, Dec 21, 2026
// Top of the Rock is fixed (7:30 PM, entrance by 7:15). Everything else
// flexes around it, recalculated from taps, GPS and live traffic.
// =====================================================================
const DAY = [2026, 11, 21];
const MIN = 60000;
// "HH:MM" on the trip day; hours before 6 (and 24:00) roll to the next day
const at = hhmm => { const [h, m] = hhmm.split(':').map(Number); return new Date(DAY[0], DAY[1], DAY[2] + (h < 6 ? 1 : 0), h, m).getTime(); };

const TICKET = at('19:30'), ENTRANCE = at('19:15'), LEAVE_HOTEL = at('24:00');
const SAKS_OPEN = at('17:00'), SAKS_CLOSE = at('23:00'), LV_CLOSE = at('20:00'), LV_APPT = at('18:00');
const BRAVO_LATEST = at('21:40'), BRAVO_CLOSE = at('22:00'), SUNSET_NOTE_BY = at('16:20');
const UBER_WAIT = 5;

// ---------- Places ----------
const PL = {
  home: { label: 'Home', addr: 'Lakewood, NJ', lat: 40.0960, lng: -74.2177, wiki: 'Lakewood_Township,_New_Jersey' },
  hotel: { label: 'W Hoboken', addr: '225 River St, Hoboken, NJ 07030', lat: 40.7393, lng: -74.0277, wiki: 'W_Hoboken' },
  pier: { label: 'Pier A Park', addr: 'Pier A Park, Hoboken, NJ', lat: 40.7375, lng: -74.0270, wiki: 'Pier_A_Park' },
  lv57: { label: 'LV 57th Street', addr: '6 E 57th St, New York, NY', where: '6 E 57th St, between 5th & Madison', lat: 40.7628, lng: -73.9741,
    phone: '212-758-8877', drop: { lat: 40.7623, lng: -73.9728, name: '57th St & Madison Ave' }, wiki: 'Louis_Vuitton', cap: 'Fifth Avenue (sample photo, not the store)',
    gain: 'The plan. A 10-min walk down Fifth Ave to the tree, Saks and Top of the Rock.',
    facts: ['Open Monday 10 AM to 8 PM. Appointment 6:00 PM; walk-ins are fine.', 'Uber drop-off: 57th St & Madison Ave.', 'Plan 45 min. Early: up to 60. Late: down to 30.'] },
  lvhy: { label: 'LV Hudson Yards (backup)', addr: '20 Hudson Yards, New York, NY', lat: 40.7536, lng: -74.0010, wiki: 'Hudson_Yards_(development)', cap: 'The Shops at Hudson Yards (LV is inside)',
    gain: 'Backup only. Across town from Top of the Rock: Ubers both ways.',
    facts: ['Plaza level of the Hudson Yards mall. Open until 8 PM Monday.', 'No appointment there: walk in.'] },
  saks: { label: 'Tree + Saks light show', addr: 'Saks Fifth Avenue, 611 5th Ave, New York, NY', where: 'Rockefeller Center tree, and Saks at 611 5th Ave at 50th St', lat: 40.7580, lng: -73.9772, wiki: 'Rockefeller_Center_Christmas_Tree',
    facts: ['The light show runs every 10 min from 5 to 11 PM and lasts 3–4 min.', 'Best view: the Channel Gardens, facing Saks across Fifth Ave.'] },
  totr: { label: 'Top of the Rock', addr: '50 W 50th St, New York, NY', where: '50 W 50th St · entrance on 50th St between 5th & 6th Aves', lat: 40.7590, lng: -73.9790, phone: '212-698-2000', wiki: 'Top_of_the_Rock',
    facts: ['Be at the entrance by 7:15 for security. They don\'t let you in before 7:30.', 'Plan 1 hr 15 min up there.', 'The Beam (69th floor) and SKYLIFT (70th floor): scan the ticket QR code at the kiosk near each one.', 'The pass includes up-close tree access.'] },
  ts: { label: 'Times Square', addr: 'Times Square, New York, NY', lat: 40.7580, lng: -73.9855, wiki: 'Times_Square',
    facts: ['Walk it. Plan 30 min (can shrink to 15).', 'Packed this week. Keep bags close. Order Ubers from a side street.'] },
  bravo: { label: 'Bravo Kosher Pizza', addr: '378 5th Ave, New York, NY', where: '378 5th Ave, by 35th–36th St', lat: 40.7493, lng: -73.9843, phone: '212-268-4499', wiki: 'Pizza', cap: 'Sample photo, not this shop',
    gain: 'Classic New York pizza shop. Closes at 10 PM.',
    facts: ['OK certified, Cholov Yisroel, mashgiach on site.', 'Monday 11 AM to 10 PM. Little seating.'] },
  tiberias: { label: 'Tiberias', addr: '45 E 34th St, New York, NY', where: '45 E 34th St, near Madison Ave', lat: 40.7477, lng: -73.9817, phone: '212-481-4222', wiki: 'Sushi', cap: 'Sample photo, not this restaurant',
    gain: 'Wood-fired pizza, sushi, pasta and fish. Open until 1 AM (takeout until midnight).',
    facts: ['Dairy and fish. OK, Cholov Yisroel, Pas Yisroel; mashgiach the whole time it\'s open.', 'Monday noon to 1 AM; takeout orders until midnight.'] },
};

// ---------- Stops ----------
const STOPS = {
  home: { name: 'Leave Lakewood', facts: ['Our car. GSP North to the Turnpike.', 'Planned 3:30 PM; leaving earlier only helps.'] },
  hotel: { name: 'W Hoboken: quick check-in', dur: 15, min: 10, max: 30, facts: ['Drop bags. Leave the car here for the night.', 'Then order an Uber on the spot (don\'t reserve ahead).'] },
  pier: { name: 'Pier A Park: sunset', dur: 15, min: 10, max: 30, facts: ['Sunset 4:31 PM. A 2-min walk from the W; about 20 min with the walk.'] },
  lv: { name: 'Louis Vuitton', dur: 45, min: 30, max: 60, opts: ['lv57', 'lvhy'] },
  saks: { name: 'The tree + Saks light show', dur: 15, min: 10, max: 60 },
  totr: { name: 'Top of the Rock', dur: 75, fixed: true },
  ts: { name: 'Times Square', dur: 30, min: 15, max: 60 },
  food: { name: 'Dinner', opts: ['bravo', 'tiberias'] },
  back: { name: 'Back at W Hoboken', end: true, facts: ['Stay until midnight, then drive home (about 65 min at night).', 'Pier A is a 2-min walk if you want the lit-up skyline.'] },
};

// Backup travel times [minutes, how] when there's no live traffic.
const T = {
  'home>hotel': [90, 'car'], 'hotel>home': [65, 'car'],
  'hotel>pier': [5, 'walk'], 'pier>hotel': [5, 'walk'],
  'hotel>lv57': [45, 'uber'], 'pier>lv57': [45, 'uber'], 'hotel>lvhy': [35, 'uber'], 'pier>lvhy': [35, 'uber'],
  'lv57>saks': [10, 'walk'], 'lv57>ts': [15, 'walk'], 'lv57>totr': [10, 'walk'], 'lv57>bravo': [15, 'uber'], 'lv57>tiberias': [15, 'uber'],
  'lvhy>saks': [20, 'uber'], 'lvhy>ts': [20, 'walk'], 'lvhy>totr': [20, 'uber'], 'lvhy>bravo': [15, 'uber'], 'lvhy>tiberias': [18, 'uber'],
  'saks>totr': [3, 'walk'], 'totr>saks': [3, 'walk'], 'saks>ts': [10, 'walk'], 'ts>saks': [10, 'walk'],
  'ts>totr': [10, 'walk'], 'totr>ts': [10, 'walk'],
  'ts>bravo': [15, 'walk'], 'ts>tiberias': [20, 'walk'],
  'totr>bravo': [15, 'uber'], 'totr>tiberias': [15, 'uber'], 'saks>bravo': [15, 'uber'], 'saks>tiberias': [15, 'uber'],
  'bravo>totr': [15, 'uber'], 'tiberias>totr': [15, 'uber'],
  'bravo>hotel': [40, 'uber'], 'tiberias>hotel': [40, 'uber'], 'ts>hotel': [35, 'uber'],
};
const ORDERS = {
  normal: ['lv', 'saks', 'totr', 'ts', 'food', 'back'],
  late: ['lv', 'totr', 'saks', 'ts', 'food', 'back'],
  A: ['lv', 'ts', 'saks', 'totr', 'food', 'back'],
  B: ['lv', 'food', 'totr', 'saks', 'ts', 'back'],
};
const ORDER_NAMES = { normal: 'Normal order', late: 'Normal order (tree after the deck)', A: 'Times Square first', B: 'Dinner first' };
const CHECKS = [
  ['totr', 'Top of the Rock: DONE', '7:30 PM Monday · All-Inclusive Pass · 2 guests · confirmation 8T1NRRR4'],
  ['lv', 'Louis Vuitton 57th St: appointment 6:00 PM', 'Call 212-758-8877. Walk-ins are fine if you\'re early or late.'],
  ['uber', 'Uber: don\'t reserve ahead', 'Order on the spot. In Midtown, walk to a side street first.'],
  ['food', 'Dinner: order 30 min before pickup', 'The page reminds you. Bravo 212-268-4499 · Tiberias 212-481-4222.'],
  ['key', 'Live traffic key (optional)', 'Settings → Live traffic. Without it, the page uses the backup times.'],
  ['lunch', 'Eat a real lunch', 'Dinner is around 9:40 PM.'],
  ['coats', 'Coats, hats, comfortable shoes', 'Wind up top, and about 2 miles of walking.'],
  ['charge', 'Charge phones', 'GPS drains batteries. Bring a power bank.'],
];
const COLORS = { travel: '#5cc8ff', stop: '#ff4d5e', hotel: '#4ade80' };

// ---------- State ----------
const KEY = 'outing-v3', TKEY = 'outing-traffic-key';
const fresh = () => ({
  start: '15:30', hotelName: 'W Hoboken',
  dur: { hotel: 15, lv: 45, saks: 15, ts: 30, pier: 15 },
  choice: { lv: 'lv57', food: 'bravo' }, foodHow: 'pickup', pier: false, order: 'auto',
  legMin: {}, act: {}, checks: { totr: true }, gps: true,
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = fresh(); }
S.dur = Object.assign(fresh().dur, S.dur); S.choice = Object.assign(fresh().choice, S.choice);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Geometry and travel ----------
function miles(a, b) {
  const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.sqrt(h));
}
const walkMin = (a, b) => Math.max(2, Math.round(miles(a, b) * 1.3 * 20));
function backup(a, b) {
  if (T[a + '>' + b]) return T[a + '>' + b];
  const d = miles(PL[a], PL[b]);
  if (d < 0.8) return [walkMin(PL[a], PL[b]), 'walk'];
  const nj = p => p.lng < -74.015;
  return [Math.round((nj(PL[a]) !== nj(PL[b]) ? 20 : 4) + d * 1.35 * 5) + UBER_WAIT, 'uber'];
}
const dest = p => PL[p].drop || PL[p];
let LIVE = {}; // 'a>b' -> {min, t}  (drive minutes, no Uber wait)
const fresh8 = x => x && Date.now() - x.t < 12 * MIN;
function travel(a, b) {
  const k = a + '>' + b, [bm, mode] = backup(a, b);
  if (S.legMin[k] != null) return { min: S.legMin[k], mode, src: 'you', key: k, backup: bm };
  const L = LIVE[k];
  if (mode !== 'walk' && fresh8(L)) return { min: Math.round(L.min) + (mode === 'uber' ? UBER_WAIT : 0), mode, src: 'live', key: k, backup: bm };
  return { min: bm, mode, src: 'backup', key: k, backup: bm };
}
// ETA in minutes from where the phone is now, for the leg in progress
let GPS = null;
function gpsEta(from, to, leg) {
  if (!GPS || !S.gps || Date.now() - GPS.t > 10 * MIN) return null;
  const left = miles(GPS, dest(to)), total = Math.max(0.05, miles(PL[from], dest(to)));
  if (leg.mode === 'walk') return { min: walkMin(GPS, dest(to)), src: 'gps' };
  const waiting = leg.mode === 'uber' && miles(GPS, PL[from]) < 0.15;
  const L = LIVE['gps>' + to];
  if (fresh8(L) && Date.now() - L.t < 6 * MIN) return { min: Math.round(L.min) + (waiting ? UBER_WAIT : 0), src: 'live' };
  if (leg.src === 'you') return null;
  const drive = leg.min - (leg.mode === 'uber' ? UBER_WAIT : 0);
  return { min: Math.round(drive * Math.min(1.2, left / total)) + (waiting ? UBER_WAIT : 0), src: 'gps' };
}

// ---------- Schedule engine ----------
const placeOf = id => id === 'lv' || id === 'food' ? S.choice[id] : id === 'back' ? 'hotel' : id;
const foodDur = () => S.foodHow === 'eat' ? 45 : 10;
const baseDu = () => ({ hotel: S.dur.hotel, pier: S.dur.pier, lv: S.dur.lv, saks: S.dur.saks, totr: 75, ts: S.dur.ts, food: foodDur() });
const prefix = () => ['hotel', ...(S.pier || S.act.pier?.arr ? ['pier'] : [])];
const visited = () => Object.keys(S.act).filter(k => k !== 'home' && S.act[k].arr).sort((x, y) => S.act[x].arr - S.act[y].arr);
const consistent = seq => visited().every((v, i) => seq[i] === v);
const open = id => !S.act[id]?.dep; // can still change how long we stay

function simulate(seq, du) {
  const now = Date.now(), rows = [];
  let t = S.act.home?.dep ?? at(S.start), prev = 'home', prevDone = !!S.act.home?.dep, liveSet = false, walk = 0;
  rows.push({ id: 'home', place: 'home', dep: t });
  for (const id of seq) {
    const pl = placeOf(id), a = S.act[id] || {}, leg = travel(prev, pl);
    let arr;
    if (a.arr) arr = a.arr;
    else {
      arr = t + leg.min * MIN;
      if (prevDone && !liveSet) {
        liveSet = true;
        const g = gpsEta(prev, pl, leg);
        if (g) { arr = now + g.min * MIN; leg.src = g.src; leg.now = true; }
        arr = Math.max(arr, now);
      }
    }
    let start = arr;
    if (id === 'saks' && !a.arr && arr < SAKS_OPEN) start = SAKS_OPEN;
    if (id === 'totr') start = Math.max(arr, TICKET);
    const d = du[id] ?? 0;
    let dep;
    if (STOPS[id].end) dep = a.dep ?? Math.max(LEAVE_HOTEL, arr);
    else if (a.dep) dep = a.dep;
    else { dep = start + d * MIN; if (a.arr && now > dep) dep = now; }
    if (leg.mode === 'walk') walk += leg.min;
    rows.push({ id, place: pl, leg, arr, start, dep, du: d, from: prev });
    prevDone = !!a.dep; if (a.arr && !a.dep) liveSet = true;
    t = dep; prev = pl;
  }
  const tr = rows.find(r => r.id === 'totr'), back = rows.find(r => r.id === 'back');
  return { rows, seq, spare: Math.floor((ENTRANCE - tr.arr) / MIN), back: back.arr, homeArr: back.dep + travel('hotel', 'home').min * MIN, walk };
}

// Early versions (A / B): do they still make 7:15, and when are we back?
function early(kind) {
  const seq = [...prefix(), ...ORDERS[kind]];
  if (!consistent(seq)) return null;
  const du = baseDu();
  if (kind === 'A') { if (open('ts')) du.ts = Math.min(du.ts, 20); if (open('saks')) du.saks = Math.min(du.saks, 10); }
  if (kind === 'B' && open('food')) du.food = 30;
  let P = simulate(seq, du);
  if (P.spare < 0) return { kind, fits: false, P, du, baseSpare: P.spare };
  let s = P.spare; const baseSpare = s;
  if (kind === 'A') {
    const add = open('ts') ? Math.min(s, 30 - du.ts) : 0; du.ts += add; s -= add;
    if (open('saks')) du.saks += s;
  } else if (open('lv')) du.lv += Math.min(s, 60 - du.lv);
  P = simulate(seq, du);
  return { kind, fits: P.spare >= 0, P, du, baseSpare };
}

function normal() {
  const notes = [];
  let kind = ['normal', 'late', 'A', 'B'].find(k => consistent([...prefix(), ...ORDERS[k]])) || 'normal';
  let seq = [...prefix(), ...ORDERS[kind]], du = baseDu(), P = simulate(seq, du);
  const baseSpare = P.spare;
  if (P.spare >= 0) {
    let s = P.spare;
    if (kind === 'normal' && open('lv') && s > 0) {
      const add = Math.min(s, 60 - du.lv);
      if (add > 0) { du.lv += add; s -= add; notes.push(['ok', `Running early: ${add} more min at Louis Vuitton (${du.lv} min)`]); }
    }
    if (kind === 'normal' && open('saks') && s > 0) { du.saks += s; notes.push(['ok', `Running early: ${s} more min at the tree and light show`]); }
    P = simulate(seq, du);
  } else {
    if (kind === 'normal' && consistent([...prefix(), ...ORDERS.late])) {
      kind = 'late'; seq = [...prefix(), ...ORDERS.late]; P = simulate(seq, du);
      notes.push(['warn', 'Running late: the tree and light show moved to right after Top of the Rock']);
    }
    if (P.spare < 0 && open('lv') && du.lv > 30) {
      const cut = Math.min(-P.spare, du.lv - 30); du.lv -= cut; P = simulate(seq, du);
      notes.push(['warn', `Running late: Louis Vuitton cut to ${du.lv} min`]);
    }
    if (P.spare < 0 && open('hotel') && du.hotel > 10) {
      const cut = Math.min(-P.spare, du.hotel - 10); du.hotel -= cut; P = simulate(seq, du);
      notes.push(['warn', `Running late: hotel check-in cut to ${du.hotel} min`]);
    }
    if (P.spare < 0) notes.push(['bad', `Even with every cut you'd reach Top of the Rock about ${-P.spare} min after 7:15 (${fmt(ENTRANCE - P.spare * MIN)}). Decide: skip Louis Vuitton, or go straight there and hope security is quick.`]);
  }
  return { kind, P, du, notes, baseSpare };
}

function plan() {
  const base = normal();
  const alts = {};
  if (open('lv')) for (const k of ['A', 'B']) { const e = early(k); if (e) alts[k] = e; }
  let main = base;
  if ((S.order === 'A' || S.order === 'B') && consistent([...prefix(), ...ORDERS[S.order]])) {
    const e = alts[S.order] || early(S.order);
    if (e) {
      main = { kind: S.order, P: e.P, du: e.du, baseSpare: e.baseSpare, notes: e.fits ? [] : [['bad', `"${ORDER_NAMES[S.order]}" no longer makes 7:15 (${-e.P.spare} min late). Tap "Normal order" to switch back.`]] };
    }
  }
  const offer = base.kind === 'normal' && base.P.spare >= 0 ? ['A', 'B'].filter(k => alts[k]?.fits) : [];
  const P = main.P;
  // extra checks
  const food = P.rows.find(r => r.id === 'food');
  if (food && food.place === 'bravo' && food.start > BRAVO_LATEST) main.notes.push(['bad', `Bravo pickup would be ${fmt(food.start)}, after 9:40 (it closes at 10). Switch dinner to Tiberias (open until 1 AM).`]);
  const lv = P.rows.find(r => r.id === 'lv');
  if (lv && lv.dep > LV_CLOSE && !S.act.lv?.dep) main.notes.push(['bad', `Louis Vuitton closes at 8:00 PM, but the plan has you there until ${fmt(lv.dep)}.`]);
  return Object.assign(P, { kind: main.kind, du: main.du, notes: main.notes, baseSpare: main.baseSpare ?? P.spare, alts, offer, normalBack: base.P.back });
}

// ---------- Formatting ----------
const fmt = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dur = m => { m = Math.round(m); const h = Math.floor(Math.abs(m) / 60), r = Math.abs(m) % 60; return (m < 0 ? '−' : '') + (h ? `${h}h ${String(r).padStart(2, '0')}m` : `${r} min`); };
function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
  if (h >= 48) return `${Math.floor(h / 24)} days`;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
const HOW = { walk: 'walk', uber: 'Uber', car: 'our car' };
const SRC = { live: 'live traffic', gps: 'from your location', backup: 'backup estimate', you: 'your minutes' };
const gq = p => encodeURIComponent(PL[p].addr);
const mapsDir = (from, to, mode) => `https://www.google.com/maps/dir/?api=1${from ? '&origin=' + gq(from) : ''}&destination=${gq(to)}&travelmode=${mode === 'walk' ? 'walking' : 'driving'}`;
const uberLink = p => { const d = dest(p); return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${d.lat}&dropoff[longitude]=${d.lng}&dropoff[nickname]=${encodeURIComponent(d.name || PL[p].label)}&dropoff[formatted_address]=${gq(p)}`; };
const spareText = s => s >= 0 ? `${s} min to spare before 7:15` : `${-s} min late for 7:15`;
// The buffer before 7:15 with the planned stop lengths (extra time gets used for LV / the tree)
function spareInfo(P) {
  const s = P.spare, b = P.baseSpare;
  if (s < 0) return { n: s, text: `${-s} min late for 7:15`, note: 'even after the cuts' };
  if (b < 0) return { n: 0, text: 'On time for 7:15 after cuts', note: `${-b} min trimmed from the plan` };
  return { n: b, text: `${b} min to spare before 7:15`, note: b > s ? 'being used for extra time at your stops' : '' };
}
const nameOf = r => r.id === 'lv' || r.id === 'food' ? `${STOPS[r.id].name}: ${PL[r.place].label}` : r.id === 'hotel' ? `${S.hotelName || 'W Hoboken'}: quick check-in` : r.id === 'back' ? `Back at ${S.hotelName || 'W Hoboken'}` : STOPS[r.id].name;

// ---------- Photos ----------
const W = 'https://commons.wikimedia.org/wiki/File:';
const LOCAL = {
  'Lakewood_Township,_New_Jersey': ['lakewood.jpg', W + 'The_old_Beis_Madrash_Building_of_BMG.jpg'],
  'W_Hoboken': ['w-hoboken.jpg', W + 'W_Hoboken_(55191650525).jpg'],
  'Pier_A_Park': ['pier-a.jpg', W + 'Hoboken_Pier_A_Park.jpg'],
  'Hudson_Yards_(development)': ['hudson-yards-shops.jpg', W + 'The_Shops_%26_Restaurants_at_Hudson_Yards_-_2026_(55380944758).jpg'],
  'Louis_Vuitton': ['fifth-ave.jpg', W + 'Photograph_of_Fifth_Avenue_from_the_Metropolitan%E2%80%94New_York_City.jpg'],
  'Top_of_the_Rock': ['totr-view.jpg', W + 'NYC_-_Top_of_the_Rock_-_view_of_Midtown_South_Central_%E2%80%93_Empire_State_Buildung_-_panoramio_(1).jpg'],
  'Rockefeller_Center_Christmas_Tree': ['tree.jpg', W + 'Rockefeller_Christmas_Tree.jpg'],
  'Times_Square': ['times-square.jpg', W + 'New_york_times_square-terabass.jpg'],
  'Pizza': ['pizza.jpg', W + 'Pizza-3007395.jpg'],
  'Sushi': ['sushi.jpg', W + 'Sushi_platter.jpg'],
};
function fillPhotos(root) {
  root.querySelectorAll('[data-wiki]').forEach(el => {
    const v = LOCAL[el.dataset.wiki]; if (!v) return;
    const img = el.querySelector('img'); if (!img || img.getAttribute('src') === 'img/' + v[0]) return;
    img.onload = () => img.classList.add('on'); img.src = 'img/' + v[0]; el.href = v[1];
  });
}

// ---------- Rendering ----------
function tagsFor(r, P) {
  const out = [], a = S.act[r.id] || {};
  if (r.id === 'hotel' && r.arr <= SUNSET_NOTE_BY && !S.pier && !a.dep) out.push(['ok', 'Here by 4:20: sunset is 4:31. Walk to Pier A first (adds about 20 min).', '<button class="btn" data-pier="1">Add Pier A</button>']);
  if (r.id === 'lv') {
    if (r.place === 'lv57' && !a.arr) { const off = Math.round((r.arr - LV_APPT) / MIN); out.push(['', Math.abs(off) <= 5 ? 'On time for the 6:00 appointment' : `${Math.abs(off)} min ${off < 0 ? 'early' : 'late'} for the 6:00 appointment (walk-ins are fine)`]); }
    if (r.du !== S.dur.lv) out.push([r.du < S.dur.lv ? 'warn' : 'ok', `${r.du} min here (planned ${S.dur.lv})`]);
    out.push(r.dep > LV_CLOSE ? ['bad', 'Closes 8:00 PM before you leave'] : ['ok', `Closes 8:00 PM · ${dur((LV_CLOSE - r.dep) / MIN)} spare`]);
  }
  if (r.id === 'saks') {
    if (r.start > r.arr) out.push(['warn', 'The show starts at 5:00 PM: wait or walk around']);
    if (r.start > SAKS_CLOSE) out.push(['bad', 'The light show ends at 11 PM']);
    if (r.du > S.dur.saks) out.push(['ok', `Running early: ${r.du} min here`]);
    const idx = P.seq.indexOf('saks'), ti = P.seq.indexOf('totr');
    out.push(['', idx < ti ? 'Before Top of the Rock' : 'Right after Top of the Rock']);
  }
  if (r.id === 'totr' && !a.arr) out.push(P.spare >= 0 ? ['ok', `At the entrance ${fmt(r.arr)}: ${spareInfo(P).text}`] : ['bad', `Arrive ${fmt(r.arr)}: ${spareText(P.spare)}`]);
  if (r.id === 'ts' && r.du !== S.dur.ts) out.push(['', `${r.du} min here`]);
  if (r.id === 'food') {
    if (!a.arr) out.push(['warn', `${S.foodHow === 'eat' || r.du === 30 ? 'Call ahead' : 'Order'} at ${fmt(r.arr - 30 * MIN)} (30 min before)`]);
    if (r.place === 'bravo') out.push(r.start > BRAVO_LATEST ? ['bad', `After 9:40: Bravo closes at 10`, '<button class="btn" data-choose="food" data-opt="tiberias">Switch to Tiberias</button>'] : ['ok', `Bravo closes 10:00 PM · ${dur((BRAVO_CLOSE - r.dep) / MIN)} spare`]);
  }
  return out;
}

function legHTML(r) {
  if (!r.leg) return '';
  const l = r.leg;
  return `<li class="leg" aria-label="Travel">
    <span><b>${dur(l.min)}</b> ${HOW[l.mode]}</span> <span class="src ${l.src === 'live' ? 'live' : ''}">${SRC[l.src]}${l.now ? ', now' : ''}</span>
    <input type="number" inputmode="numeric" min="0" max="300" data-legmin="${l.key}" value="${l.src === 'you' ? l.min : ''}" placeholder="${l.backup}" aria-label="Minutes for this trip"><span>min</span>
    <a href="${esc(mapsDir(r.from, r.place, l.mode))}" target="_blank" rel="noopener">Google Maps ›</a>
  </li>`;
}

function compare(stopId) {
  const keep = S.choice[stopId];
  const res = STOPS[stopId].opts.map(o => { S.choice[stopId] = o; const P = plan(); return { o, back: P.back, spare: P.spare, walk: P.walk, bad: P.notes.filter(n => n[0] === 'bad').length }; });
  S.choice[stopId] = keep;
  const cur = res.find(q => q.o === keep);
  return `<ul class="cmp">${res.map(q => {
    const d = Math.round((q.back - cur.back) / MIN), isCur = q.o === keep;
    const txt = isCur ? 'Your pick' : [d === 0 ? 'same time back at the hotel' : d > 0 ? `${d} min later back at the hotel` : `${-d} min sooner back at the hotel`, q.spare !== cur.spare ? spareText(q.spare) : ''].filter(Boolean).join(' · ');
    return `<li class="${isCur ? 'cur' : d < 0 ? 'win' : d > 0 ? 'lose' : ''}"><button data-choose="${stopId}" data-opt="${q.o}" aria-pressed="${isCur}">${esc(PL[q.o].label)}</button>
      <div><b>${esc(txt)}</b>${q.bad > cur.bad && !isCur ? ' · <span class="tag bad">causes a problem</span>' : ''}<br><span>${esc(PL[q.o].gain || '')}</span></div></li>`;
  }).join('')}</ul>`;
}

function renderStops(P) {
  const cur = currentRow(P);
  let html = '';
  for (const r of P.rows) {
    const a = S.act[r.id] || {}, st = STOPS[r.id], pl = PL[r.place], isHome = r.id === 'home';
    let time = isHome ? `Leave ${fmt(r.dep)}` : r.id === 'totr' ? `Entrance by 7:15 · up 7:30 → ${fmt(r.dep)}` : st.end ? `${fmt(r.arr)} → 12:00 AM` : `${fmt(r.arr)} → ${fmt(r.dep)}`;
    const sub = isHome ? (a.dep ? 'Left at ' + fmt(a.dep) : 'Planned departure') :
      st.end ? `${dur((r.dep - r.arr) / MIN)} at the hotel · home about ${fmt(P.homeArr)}` :
      r.id === 'totr' ? `Arrive ${fmt(r.arr)} · 1 hr 15 min up top` :
      `${dur(r.du)} here${a.arr ? ' · arrived ' + fmt(a.arr) : ''}${a.dep ? ' · left ' + fmt(a.dep) : ''}`;
    const tags = tagsFor(r, P).map(([c, t, extra]) => `<span class="tag ${c}">${esc(t)}</span>${extra || ''}`).join('');
    const facts = [...(pl.facts && !isHome && !st.end && r.id !== 'hotel' ? pl.facts : st.facts || [])];
    const links = [];
    if (!isHome) {
      links.push(`<a class="btn" href="${esc(mapsDir(null, r.place, r.leg?.mode))}" target="_blank" rel="noopener">Directions</a>`);
      if (r.leg?.mode === 'uber') links.push(`<a class="btn" href="${esc(uberLink(r.place))}" target="_blank" rel="noopener">Uber</a>`);
    }
    if (pl.phone && !isHome) links.push(`<a class="btn" href="tel:${pl.phone.replace(/\D/g, '')}">Call ${esc(pl.phone)}</a>`);
    let live;
    if (isHome) live = a.dep ? `<button class="btn ghost" data-undo="home">Undo "leaving home"</button>` : `<button class="btn go" data-left="home">Leaving home</button>`;
    else if (!a.arr) live = `<button class="btn go" data-arr="${r.id}">We're here</button>`;
    else if (!a.dep) live = `<button class="btn red" data-left="${r.id}">${st.end ? 'Leaving for home' : 'Leaving now'}</button><button class="btn ghost" data-undo="${r.id}">Undo</button>`;
    else live = `<button class="btn ghost" data-undo="${r.id}">Undo</button>`;
    const extra =
      st.opts ? `<p class="cmpH">Choose one: what each gains or loses</p>${compare(r.id)}` : '';
    const how = r.id === 'food' ? `<p class="cmpH">Pick up or eat there</p><div class="chips">${[['pickup', 'Pick up (10 min)'], ['eat', 'Eat there (45 min)']].map(([v, l]) => `<button data-foodhow="${v}" aria-pressed="${S.foodHow === v}">${l}</button>`).join('')}</div>${P.kind === 'B' ? '<p class="hint">Dinner first: plan about 30 min eating there.</p>' : ''}` : '';
    const ticket = r.id === 'totr' ? `<div class="ticket">All-Inclusive Pass · 2 guests · Mon 12/21, 7:30 PM<br>Confirmation <span class="code">8T1NRRR4</span><br>Includes the tree up close, The Beam (69th fl.) and SKYLIFT (70th fl.): scan the ticket QR at each kiosk.</div>` : '';
    const edit = st.min && open(r.id) ? `<div class="tools"><span>Planned time here</span>
      <span class="step"><button data-dur="${r.id}" data-by="-5" aria-label="5 minutes less">−</button><span>${dur(S.dur[r.id])}</span><button data-dur="${r.id}" data-by="5" aria-label="5 minutes more">+</button></span>
      ${r.id === 'hotel' ? `<label><input type="checkbox" data-pier="toggle" ${S.pier ? 'checked' : ''}> Pier A first</label>` : ''}
      ${r.id === 'pier' ? `<button class="mini" data-pier="0" style="padding:0 10px">Remove</button>` : ''}</div>` : '';
    const cls = ['stop', cur && cur.id === r.id ? 'cur' : '', a.dep ? 'done' : ''].join(' ');
    html += legHTML(r) + `<li class="${cls}" id="s-${r.id}">
      <a class="pic" data-wiki="${esc(pl.wiki)}" target="_blank" rel="noopener" aria-label="Photo source"><img alt="${esc(pl.label)}"><span class="time">${esc(time)}</span>${pl.cap ? `<span class="cap">${esc(pl.cap)}</span>` : ''}</a>
      <div class="body">
        <div class="head"><div><h3>${esc(isHome ? STOPS.home.name : nameOf(r))}</h3><p class="t">${esc(sub)}</p></div></div>
        ${extra}${how}
        <div>${tags}</div>
        <ul class="facts"><li><b>${esc(pl.where || pl.addr)}</b></li>${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        ${ticket}
        <div class="acts">${live}${links.join('')}</div>
        ${edit}
      </div></li>`;
  }
  $('stops').innerHTML = html;
  fillPhotos($('stops'));
}

function renderOrder(P) {
  let h = `<p><b>Tonight's order:</b> ${esc(ORDER_NAMES[P.kind])}${S.order !== 'auto' && P.kind === S.order ? ' (your choice)' : ''}</p>`;
  if (P.notes.length) h += `<ul class="notes">${P.notes.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join('')}</ul>`;
  const show = [...P.offer];
  if ((S.order === 'A' || S.order === 'B') && !show.includes(S.order) && P.alts[S.order]) show.push(S.order);
  if (show.length) {
    h += `<p class="hint">You're running early. ${show.length > 1 ? 'Both of these' : 'This'} still get${show.length > 1 ? '' : 's'} you to the entrance by 7:15. Tap to choose:</p><div class="orders">
      <button data-order="auto" aria-pressed="${S.order === 'auto'}"><b>Normal order</b><span>Back at the hotel ${fmt(P.normalBack)}</span></button>
      ${show.map(k => { const e = P.alts[k]; return `<button data-order="${k}" aria-pressed="${S.order === k}"><b>${ORDER_NAMES[k]}</b><span>${k === 'A' ? 'LV → Times Square → tree + show → Top of the Rock → Uber to dinner' : 'LV → Uber to dinner (eat ~30 min) → Top of the Rock → tree + show → Times Square'}<br>Back at the hotel ${fmt(e.P.back)} · ${e.baseSpare} min to spare before 7:15</span></button>`; }).join('')}
    </div>`;
  } else if (S.order !== 'auto') h += `<p><button class="btn" data-order="auto">Back to the normal order</button></p>`;
  $('orderBox').innerHTML = h;
}

function currentRow(P) {
  for (const r of P.rows) { const a = S.act[r.id] || {}; if (!a.dep) return r; }
  return null;
}

function renderNow(P) {
  const now = Date.now(), r = currentRow(P), el = $('now');
  let lab = '', big = '', what = '', sub = '', late = false, btns = '';
  const atTotr = !!S.act.totr?.arr;
  if (!r) { lab = 'All done'; big = 'Home'; what = 'Hope it was a great night!'; }
  else {
    const a = S.act[r.id] || {};
    if (r.id === 'home') {
      const ms = r.dep - now; late = ms < 0;
      lab = late ? 'Planned departure was' : 'Leave Lakewood in';
      big = late ? fmt(r.dep) : clock(ms);
      what = `Planned ${fmt(r.dep)} · hotel about ${fmt(P.rows[1].arr)}`;
      if (GPS && S.gps) { const L = LIVE['gps>hotel']; sub = `From here to the hotel now: ${fresh8(L) ? dur(L.min) + ' (live traffic)' : 'about ' + dur(travel('home', 'hotel').min)}`; }
      btns = `<button class="btn go" data-left="home">Leaving home</button>`;
    } else if (!a.arr) {
      lab = 'On the way to'; what = nameOf(r); big = clock(r.arr - now);
      sub = `ETA ${fmt(r.arr)} · ${SRC[r.leg.src]}${GPS && S.gps ? ` · ${miles(GPS, dest(r.place)).toFixed(1)} mi away` : ''}`;
      btns = `<button class="btn go" data-arr="${r.id}">We're here</button><a class="btn" href="${esc(mapsDir(null, r.place, r.leg.mode))}" target="_blank" rel="noopener">Directions</a>`;
      if (r.leg.mode === 'uber') btns += `<a class="btn" href="${esc(uberLink(r.place))}" target="_blank" rel="noopener">Uber</a>`;
    } else if (r.id === 'totr' && now < TICKET) {
      lab = 'At Top of the Rock. You go up at 7:30 in'; what = 'Have the ticket QR ready: 8T1NRRR4'; big = clock(TICKET - now);
      btns = `<button class="btn red" data-left="totr">Leaving now</button>`;
    } else {
      const ms = r.dep - now; late = ms <= 0 && !STOPS[r.id].end;
      lab = STOPS[r.id].end ? 'Hotel time left' : 'You\'re here. Leave in'; what = STOPS[r.id].end ? 'Head home at 12:00 AM' : nameOf(r);
      big = late ? 'Time to go' : clock(ms);
      btns = `<button class="btn red" data-left="${r.id}">${STOPS[r.id].end ? 'Leaving for home' : 'Leaving now'}</button>`;
    }
  }
  const f = P.rows.find(x => x.id === 'food');
  if (f && !S.act.food?.arr && S.act.home?.dep && now >= f.arr - 35 * MIN && now < f.arr) {
    sub += `${sub ? ' · ' : ''}Order dinner now: ${PL[f.place].label} ${PL[f.place].phone}`;
    btns += `<a class="btn" href="tel:${PL[f.place].phone.replace(/\D/g, '')}">Call ${esc(PL[f.place].label)}</a>`;
  }
  const si = spareInfo(P), spare = !atTotr && r ? `<span class="spare ${si.n < 0 ? 'late' : ''}">${esc(si.text)}</span>${si.note ? ` <small class="hint">${esc(si.note)}</small>` : ''}` : '';
  el.className = late ? 'late' : '';
  el.innerHTML = `<p class="lab">${esc(lab)}</p><p class="big">${esc(big)}</p><p class="what">${esc(what)}</p>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${spare}<div class="row">${btns}<a class="btn ghost" href="#s-${r ? r.id : 'back'}">See stop</a></div>`;
}

function renderSummary(P) {
  const back = P.rows.find(r => r.id === 'back'), hotelMin = (back.dep - back.arr) / MIN;
  let travelM = 0, stops = 0;
  P.rows.forEach(r => { if (r.leg) travelM += r.leg.min; if (r.id !== 'home' && r.id !== 'back') stops += (r.dep - r.arr) / MIN; });
  const bad = P.notes.filter(n => n[0] === 'bad').length, total = travelM + stops + hotelMin;
  $('summary').innerHTML = `<div class="sum">
    <div class="${spareInfo(P).n < 0 ? 'bad' : 'good'}"><b>${spareInfo(P).n < 0 ? '−' + -spareInfo(P).n : spareInfo(P).n} min</b><span>${S.act.totr?.arr ? 'Spare at Top of the Rock' : 'To spare before 7:15'}${spareInfo(P).note ? ' (' + spareInfo(P).note + ')' : ''}</span></div>
    <div><b>${fmt(back.arr)}</b><span>Back at the hotel</span></div>
    <div class="${hotelMin < 60 ? 'bad' : 'good'}"><b>${dur(hotelMin)}</b><span>Hotel time before 12:00</span></div>
    <div class="${bad ? 'bad' : 'good'}"><b>${bad ? bad + ' warning' + (bad > 1 ? 's' : '') : 'All fits'}</b><span>${bad ? 'See the plan below' : 'Ticket made, everything open'}</span></div>
  </div>
  <div class="bar" role="img" aria-label="Time split"><i style="width:${travelM / total * 100}%;background:${COLORS.travel}"></i><i style="width:${stops / total * 100}%;background:${COLORS.stop}"></i><i style="width:${hotelMin / total * 100}%;background:${COLORS.hotel}"></i></div>
  <div class="legend"><span><i style="background:${COLORS.travel}"></i>Getting there ${dur(travelM)}</span><span><i style="background:${COLORS.stop}"></i>At stops ${dur(stops)}</span><span><i style="background:${COLORS.hotel}"></i>Hotel at the end ${dur(hotelMin)}</span></div>`;
}

function renderStatic() {
  $('checks').innerHTML = CHECKS.map(([id, t, n]) => `<li class="${S.checks[id] ? 'done' : ''}"><input type="checkbox" id="c-${id}" data-check="${id}" ${S.checks[id] ? 'checked' : ''}><label for="c-${id}">${esc(t)}<small>${esc(n)}</small></label></li>`).join('');
  const rows = [['Lakewood → hotel', 'home', 'hotel', 'Normally 70–110 at 3:30 PM'], ['Hotel → LV 57th', 'hotel', 'lv57', 'Includes about 5 min Uber wait'], ['LV → tree/Saks', 'lv57', 'saks', ''], ['LV → Times Square', 'lv57', 'ts', ''],
    ['Times Square → Top of the Rock', 'ts', 'totr', ''], ['Times Square → Bravo', 'ts', 'bravo', ''], ['Times Square → Tiberias', 'ts', 'tiberias', ''], ['Top of the Rock or LV → dinner', 'totr', 'bravo', ''],
    ['Dinner → hotel', 'bravo', 'hotel', ''], ['Times Square → hotel', 'ts', 'hotel', ''], ['Hotel → Lakewood at midnight', 'hotel', 'home', '']];
  $('waysTable').innerHTML = `<thead><tr><th>Trip</th><th>How</th><th>Minutes</th></tr></thead><tbody>${rows.map(([l, a, b, n]) => { const [m, h] = backup(a, b); return `<tr><td>${esc(l)}${n ? `<br><small class="hint">${esc(n)}</small>` : ''}</td><td>${HOW[h]}</td><td>${m}</td></tr>`; }).join('')}</tbody>`;
  for (const k of ['start', 'hotelName']) if (document.activeElement !== $(k)) $(k).value = S[k];
  if (document.activeElement !== $('trafficKey')) $('trafficKey').value = localKey();
  $('gpsBtn').textContent = S.gps ? 'Stop using my location' : 'Use my location';
  const k = trafficKey();
  $('keyStatus').className = 'hint ' + (LSTAT.ok ? 'ok' : LSTAT.err ? 'bad' : '');
  $('keyStatus').textContent = !k ? 'No key yet: using the backup travel times below.' : LSTAT.err ? `Live traffic error: ${LSTAT.err}` : LSTAT.ok ? `Live traffic working (${k.startsWith('pk.') ? 'Mapbox' : 'Google'}) · last update ${fmt(LSTAT.ok)}` : `Key saved (${k.startsWith('pk.') ? 'Mapbox' : 'Google'}). Live traffic updates every 3 min while the page is open.`;
}

function render() {
  const P = plan();
  renderNow(P); renderSummary(P); renderOrder(P); renderStops(P); renderStatic();
}
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2600); }
const commit = msg => { save(); render(); if (msg) toast(msg); };

// ---------- Live traffic ----------
const localKey = () => { try { return localStorage.getItem(TKEY) || ''; } catch { return ''; } };
const trafficKey = () => (localKey() || window.OUTING_TRAFFIC_KEY || '').trim();
let LSTAT = { ok: 0, err: '' };
async function routeMin(a, b) {
  const k = trafficKey();
  if (k.startsWith('pk.')) {
    const r = await fetch(`https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false&access_token=${encodeURIComponent(k)}`);
    if (!r.ok) throw new Error(`Mapbox said ${r.status}${r.status === 401 || r.status === 403 ? ' (check the token and its URL restriction)' : ''}`);
    const j = await r.json(); if (!j.routes?.length) throw new Error('Mapbox found no route');
    return j.routes[0].duration / 60;
  }
  const r = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': k, 'X-Goog-FieldMask': 'routes.duration' },
    body: JSON.stringify({ origin: { location: { latLng: { latitude: a.lat, longitude: a.lng } } }, destination: { location: { latLng: { latitude: b.lat, longitude: b.lng } } }, travelMode: 'DRIVE', routingPreference: 'TRAFFIC_AWARE' }),
  });
  if (!r.ok) throw new Error(`Google said ${r.status}${r.status === 403 ? ' (check the key, its website restriction and that the Routes API is on)' : ''}`);
  const j = await r.json(); if (!j.routes?.length) throw new Error('Google found no route');
  return parseInt(j.routes[0].duration, 10) / 60;
}
let busy = false;
async function refreshLive(force) {
  if (!trafficKey() || busy || (document.hidden && !force)) return;
  busy = true;
  try {
    const P = plan(), jobs = [];
    const r = currentRow(P);
    if (GPS && S.gps && r && !(S.act[r.id] || {}).arr && r.leg && r.leg.mode !== 'walk') jobs.push(['gps', r.place, GPS]);
    if (GPS && S.gps && r && r.id === 'home') jobs.push(['gps', 'hotel', GPS]);
    for (const x of P.rows) if (x.leg && x.leg.mode !== 'walk' && !(S.act[x.id] || {}).arr) jobs.push([x.from, x.place, PL[x.from]]);
    for (const [from, to, pos] of jobs) {
      const k = from + '>' + to;
      if (!force && fresh8(LIVE[k]) && Date.now() - LIVE[k].t < (from === 'gps' ? 3 : 10) * MIN) continue;
      LIVE[k] = { min: await routeMin(pos, dest(to)), t: Date.now() };
    }
    LSTAT = { ok: Date.now(), err: '' };
  } catch (e) { LSTAT = { ok: 0, err: e.message || String(e) }; }
  busy = false;
  render();
}

// ---------- Events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ds = b.dataset;
  if (ds.choose) { S.choice[ds.choose] = ds.opt; commit(ds.choose === 'food' ? 'Dinner: ' + PL[ds.opt].label : null); }
  else if (ds.foodhow) { S.foodHow = ds.foodhow; commit(); }
  else if (ds.order) { S.order = ds.order; commit(ds.order === 'auto' ? 'Normal order' : ORDER_NAMES[ds.order]); }
  else if (ds.pier) { S.pier = ds.pier === 'toggle' ? !S.pier : ds.pier === '1'; commit(S.pier ? 'Pier A added' : 'Pier A removed'); }
  else if (ds.dur) { const s = STOPS[ds.dur]; S.dur[ds.dur] = Math.min(s.max, Math.max(s.min, S.dur[ds.dur] + Number(ds.by))); commit(); }
  else if (ds.arr) { S.act[ds.arr] = { ...(S.act[ds.arr] || {}), arr: Date.now() }; commit('Got it: plan updated'); refreshLive(true); }
  else if (ds.left) {
    const a = S.act[ds.left] = { ...(S.act[ds.left] || {}) };
    if (!a.arr && ds.left !== 'home') a.arr = Date.now();
    a.dep = Date.now(); commit(ds.left === 'home' ? 'Have a great night! The day has started.' : 'Got it: everything after this moved'); refreshLive(true);
  }
  else if (ds.undo) { delete S.act[ds.undo]; commit('Undone'); }
  else if (b.id === 'gpsBtn') toggleGPS();
  else if (b.id === 'keySave') { try { localStorage.setItem(TKEY, $('trafficKey').value.trim()); } catch {} LIVE = {}; LSTAT = { ok: 0, err: '' }; render(); testKey(); }
  else if (b.id === 'keyClear') { try { localStorage.removeItem(TKEY); } catch {} LIVE = {}; LSTAT = { ok: 0, err: '' }; render(); }
  else if (b.id === 'resetLive') { S.act = {}; S.order = 'auto'; commit('Cleared'); }
  else if (b.id === 'resetAll') { const c = S.checks; S = fresh(); S.checks = c; commit('Back to the original plan'); }
});
async function testKey() {
  if (!trafficKey()) return;
  try { const m = await routeMin(PL.hotel, dest('lv57')); LIVE['hotel>lv57'] = { min: m, t: Date.now() }; LSTAT = { ok: Date.now(), err: '' }; toast(`Live traffic works: hotel → LV is ${Math.round(m)} min driving right now`); }
  catch (e) { LSTAT = { ok: 0, err: e.message }; toast('Live traffic didn\'t work. See Settings.'); }
  render(); refreshLive(true);
}
document.addEventListener('change', e => {
  const t = e.target, ds = t.dataset;
  if (ds.check) { S.checks[ds.check] = t.checked; commit(); }
  else if (ds.legmin) { if (t.value === '') delete S.legMin[ds.legmin]; else S.legMin[ds.legmin] = Math.max(0, Number(t.value)); commit(); }
  else if (t.id === 'start' || t.id === 'hotelName') { S[t.id] = t.value || fresh()[t.id]; commit(); }
});

// ---------- GPS ----------
let watch = null, nearAsked = null;
function startGPS() {
  if (!('geolocation' in navigator)) { $('gpsMsg').textContent = 'This browser has no location.'; return; }
  watch = navigator.geolocation.watchPosition(onPos, onPosErr, { enableHighAccuracy: true, maximumAge: 30000, timeout: 30000 });
}
function onPos(p) {
    const first = !GPS;
    GPS = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() };
    $('gpsMsg').textContent = `Location on · accurate to about ${Math.round(GPS.acc)} m · updated ${fmt(GPS.t)}`;
    const P = plan(), r = currentRow(P);
    if (r && r.id !== 'home' && !(S.act[r.id] || {}).arr && miles(GPS, PL[r.place]) < 0.08 && nearAsked !== r.id) { nearAsked = r.id; toast(`Looks like you're at ${PL[r.place].label}. Tap "We're here".`); }
    if (r && r.id === 'home' && miles(GPS, PL.home) > 3 && Date.now() > at(S.start) - 60 * MIN && nearAsked !== 'home') { nearAsked = 'home'; toast('You seem to be on the road. Tap "Leaving home".'); }
    renderNow(P); renderSummary(P);
    if (first) refreshLive();
}
function onPosErr(err) { $('gpsMsg').textContent = 'Location blocked: ' + err.message + '. Allow location for this site in the browser settings.'; }
// a phone that isn't moving may not send updates: ask for a fresh fix before each traffic refresh
function pingGPS() { if (S.gps && 'geolocation' in navigator) navigator.geolocation.getCurrentPosition(onPos, () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 }); }
function toggleGPS() {
  S.gps = !S.gps;
  if (S.gps) startGPS(); else { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; GPS = null; $('gpsMsg').textContent = ''; }
  commit();
}

// ---------- Boot ----------
render();
{ const i = $('heroImg'); i.onload = () => i.classList.add('on'); i.src = 'img/times-square.jpg'; }
if (S.gps && 'geolocation' in navigator) startGPS();
refreshLive();
setInterval(() => renderNow(plan()), 1000);
setInterval(() => { if (!document.activeElement?.matches('input,select')) render(); }, 60000);
setInterval(() => { pingGPS(); setTimeout(() => refreshLive(), 4000); }, 3 * MIN);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); refreshLive(); } });
}
