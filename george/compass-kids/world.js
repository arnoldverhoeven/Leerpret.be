'use strict';
/* The whole world as one big toy map: real continents, real directions (north is up on the map), and 17 places to visit.
   Countries are placed where they lie on a world map; Europe is stretched a little so the countries have room. */
const SUN = V.norm([.4, .85, .3]);
const WORLD_R = 640, SURF = 95, HALF = 600, SEA = -9;
// c: position on the map (x = east, z = south); lat/lon are the real ones, used for compass questions
const ZONES = [
  { id: 'belgium', name: 'Belgium', cont: 'Europe', c: [-95, -290], r: 48, h: 2.4, free: true, ground: '#7cc46a', lat: 50.8, lon: 4.4 },
  { id: 'egypt', name: 'Egypt', cont: 'Africa', c: [15, -65], r: 48, h: 2.2, free: true, ground: '#ead08f', lat: 26.8, lon: 30.8 },
  { id: 'japan', name: 'Japan', cont: 'Asia', c: [385, -160], r: 44, h: 2.4, free: true, ground: '#8cce72', lat: 36.2, lon: 138.3 },
  { id: 'canada', name: 'Canada', cont: 'North America', c: [-430, -265], r: 50, h: 2.6, free: true, ground: '#6fba6a', lat: 56.1, lon: -106.3 },
  { id: 'brazil', name: 'Brazil', cont: 'South America', c: [-225, 145], r: 52, h: 2.2, free: true, ground: '#4fae4a', lat: -10.3, lon: -51.9 },
  { id: 'australia', name: 'Australia', cont: 'Oceania', c: [330, 185], r: 52, h: 2.2, free: true, ground: '#d98f55', lat: -25.3, lon: 133.8 },
  { id: 'antarctica', name: 'Antarctica', cont: 'Antarctica', c: [-40, 470], r: 52, h: 2.6, free: true, ground: '#eef4ff', slippy: true, lat: -82, lon: 0 },
  { id: 'france', name: 'France', cont: 'Europe', c: [-125, -195], r: 46, h: 2.4, ground: '#93cf6a', lat: 46.6, lon: 2.2 },
  { id: 'italy', name: 'Italy', cont: 'Europe', c: [-30, -165], r: 42, h: 2.4, ground: '#b9cf7a', lat: 42.8, lon: 12.6 },
  { id: 'kenya', name: 'Kenya', cont: 'Africa', c: [40, 65], r: 48, h: 2.4, ground: '#d8bb66', lat: 0.0, lon: 37.9 },
  { id: 'india', name: 'India', cont: 'Asia', c: [160, -40], r: 48, h: 2.4, ground: '#cdb46a', lat: 21.0, lon: 78.9 },
  { id: 'china', name: 'China', cont: 'Asia', c: [255, -165], r: 50, h: 2.6, ground: '#9acb6e', lat: 35.9, lon: 104.2 },
  { id: 'usa', name: 'USA', cont: 'North America', c: [-415, -150], r: 50, h: 2.4, ground: '#8cc66e', lat: 39.8, lon: -98.6 },
  { id: 'mexico', name: 'Mexico', cont: 'North America', c: [-430, -45], r: 44, h: 2.4, ground: '#d9bb78', lat: 23.6, lon: -102.5 },
  { id: 'colombia', name: 'Colombia', cont: 'South America', c: [-330, 45], r: 42, h: 2.6, ground: '#5fbf5a', lat: 4.6, lon: -74.3 },
  { id: 'peru', name: 'Peru', cont: 'South America', c: [-345, 150], r: 44, h: 2.6, ground: '#a8b878', lat: -9.2, lon: -75.0 },
  { id: 'newzealand', name: 'New Zealand', cont: 'Oceania', c: [480, 290], r: 40, h: 2.4, ground: '#6fd06a', lat: -41.3, lon: 174.8 }
];
for (const Z of ZONES) Z.who = Z.id;
const PL = ZONES;
// land outside the countries: blobs that join neighbours into continents [x, z, r]
const LAND = [
  // North America
  [-500, -230, 70], [-360, -260, 60], [-470, -330, 55], [-340, -330, 45], [-500, -150, 55], [-350, -150, 50], [-395, -95, 45], [-470, -60, 40], [-385, -5, 30], [-360, 15, 26],
  // South America
  [-300, 100, 45], [-280, 210, 55], [-300, 300, 42], [-310, 370, 26], [-180, 120, 40],
  // Europe and Asia
  [-175, -170, 35], [-30, -250, 50], [40, -285, 55], [130, -260, 70], [220, -270, 70], [310, -270, 55], [80, -180, 45], [110, -120, 40], [200, -90, 45], [180, -170, 50], [300, -110, 30],
  // Africa
  [-60, -40, 55], [-100, 25, 45], [-40, 60, 50], [10, 140, 50], [40, 200, 38], [-10, -5, 40],
  // Oceania
  [395, 205, 48], [280, 210, 40], [345, 245, 35], [505, 320, 28],
  // Antarctica: a long icy strip along the bottom
  ...Array.from({ length: 13 }, (_, k) => [-560 + k * 95, 545, 75])
];
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const zoneW = (Z, x, z) => sstep(Z.r * 1.5, Z.r * .95, Math.hypot(x - Z.c[0], z - Z.c[1]));
const MOUNTS = [[-470, -210, 26, 22], [-500, -170, 22, 18], [-330, 220, 22, 24], [-300, 260, 18, 18], [200, -230, 30, 26], [150, -230, 22, 18], [-50, -230, 18, 12], [420, 330, 16, 14]];
function landAmt(x, z) {
  let m = 0; const wob = Math.sin(x * .05 + Math.sin(z * .04) * 2) * 6 + Math.sin(z * .07 + x * .02) * 4;
  for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]); m = Math.max(m, 1 - (d - wob) / (Z.r * 1.55)); }
  for (const [lx, lz, r] of LAND) { const d = Math.hypot(x - lx, z - lz); m = Math.max(m, 1 - (d - wob) / r); }
  return m; // > 0 is land
}
// real rivers carved into the land (the sea water fills them): [zone, x(t), z(t)] sampled as a polyline
const RIVERS = (() => { const Zb = id => ZONES.find(Z => Z.id === id), out = [];
  const add = (id, f, w, quay) => { const Z = Zb(id), pts = []; for (let k = 0; k <= 40; k++) pts.push(f(Z.c[0], Z.c[1], Z.r, k / 40)); out.push({ id, pts, w, quay }); };
  add('belgium', (cx, cz, r, t) => [cx - r * .95 + Math.sin(t * 3.2 + .4) * 5 - Math.max(0, t - .62) ** 2 * r * 5, cz - r * 1.6 + t * r * 2.75], 6.5, true);   // the Scheldt, with a bend past the old town
  add('egypt', (cx, cz, r, t) => [cx + r * .92 + Math.sin(t * 2.4) * 4, cz - r * 1.6 + t * r * 3.2], 5.5);          // the Nile, flowing north
  add('brazil', (cx, cz, r, t) => [cx - r * 1.6 + t * r * 3.2, cz + r * .9 + Math.sin(t * 3.5) * 5], 7.5);         // the Amazon, wide and lazy
  for (const R of out) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of R.pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } R.box = [a - 20, b + 20, c - 20, d + 20]; }
  return out; })();
function riverD(R, x, z) { let best = 1e9, bt = 0; const P = R.pts;
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bt = (i + t) / (P.length - 1); } }
  return [best, bt]; }
const riverAt = (R, t) => { const P = R.pts, f = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; };
function gh(x, z) { return carve(x, z, gh0(x, z)); }
function carve(x, z, h) {
  for (const R of RIVERS) { const [a, b, c, d] = R.box; if (x < a || x > b || z < c || z > d) continue;
    const [dd] = riverD(R, x, z); const ww = R.quay ? 1.4 : 7; if (dd < R.w + ww) { const bed = -2.4, k = sstep(R.w + ww, R.w - (R.quay ? .2 : 1.5), dd); h = lerp(h, Math.min(h, bed), k); } }
  return h; }
function gh0(x, z) {
  const m = landAmt(x, z), shore = sstep(-.12, .12, m);
  let h = lerp(SEA, 1.6, shore);
  if (m > .1) { const hill = (Math.sin(x * .06 + Math.sin(z * .05) * 1.4) * Math.cos(z * .055) * 1.8 + Math.sin(x * .15 + z * .11) * .5) * sstep(.1, .5, m); h += Math.max(0, hill) + sstep(.15, .6, m) * 1.2;
    for (const [mx, mz, r, ht] of MOUNTS) { const d = Math.hypot(x - mx, z - mz); if (d < r) h += ht * Math.pow(1 - d / r, 1.6); } }
  let w = 0, hs = 0; for (const Z of ZONES) { const k = zoneW(Z, x, z); if (k > 0) { w = Math.max(w, k); hs = Z.h + Math.sin(x * .09) * Math.cos(z * .08) * .25; } }
  if (w > 0) h = lerp(h, hs, w);
  const edge = Math.max(Math.abs(x), Math.abs(z)); if (edge > HALF - 10) h = lerp(h, SEA - 2, sstep(HALF - 10, HALF + 20, edge));
  return h;
}
const gn = (x, z) => V.norm([gh(x - .5, z) - gh(x + .5, z), 1, gh(x, z - .5) - gh(x, z + .5)]);
const at = (x, z, off = 0) => [x, Math.max(gh(x, z), 0) + off, z];
const atG = (x, z, off = 0) => [x, gh(x, z) + off, z];
const G0 = (x, z, off = 0, spin = 0, s = 1) => T(x, gh(x, z) + off, z, 0, spin, 0, s);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const zoneAt = (x, z, k = 1.15) => ZONES.find(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k) || null;
const isLand = (x, z) => gh(x, z) > .35;

/* ---------- compass words ---------- */
const DIR8 = ['NORTH', 'NORTH-EAST', 'EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST'];
const DIRA = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const DIRARROW = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
// angle on the map: 0 = north (-z), clockwise
const bearing = (from, to) => (Math.atan2(to[0] - from[0], -(to[2] - from[2])) + TAU) % TAU;
const dir8 = a => Math.round(a / (TAU / 8)) % 8;
// the real-world direction between two countries (for quiz questions)
function realBearing(A, B) { const dx = (B.lon - A.lon) * Math.cos((A.lat + B.lat) / 2 * Math.PI / 180), dy = B.lat - A.lat; return (Math.atan2(dx, dy) + TAU) % TAU; }

/* ---------- the land itself ---------- */
const terrainM = (() => {
  const S = 4, N = Math.round(HALF * 2 / S), o = -HALF, v = [], idx = [];
  const grass = lin('#7ab65a'), sand = lin('#f0dca0'), sea = lin('#2a6a9a'), snow = lin('#f4f8ff'), rock = lin('#8a8478'), zc = ZONES.map(Z => lin(Z.ground));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = o + i * S, z = o + j * S, y = gh(x, z), n = gn(x, z);
    let c = y < -.2 ? sea.map((q, m) => lerp(q, sand[m], sstep(-6, -.2, y))) : y < 1.1 ? sand.slice() : grass.slice();
    if (y > -.2 && y < 1.9) c = c.map((q, m) => lerp(sand[m], q, sstep(.9, 1.9, y)));
    const cold = Math.max(sstep(-300, -360, z), sstep(420, 480, z)); if (y > 0) c = c.map((q, m) => lerp(q, snow[m], cold));
    if (y > 7) c = c.map((q, m) => lerp(q, rock[m], sstep(7, 12, y))); if (y > 15) c = c.map((q, m) => lerp(q, snow[m], sstep(15, 19, y)));
    ZONES.forEach((Z, k) => { const w = zoneW(Z, x, z); if (w > 0.001) c = c.map((q, m) => lerp(q, zc[k][m], w)); });
    const nz = .9 + .2 * Math.sin(x * .31 + Math.sin(z * .27) * 2) * Math.sin(z * .23); c = c.map(q => q * nz);
    v.push(x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], y > .5 ? 1 : 2, 0, 0);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return E.mesh(v, idx);
})();
const seaM = mk(b => { b.add(G.rbox(1, 1, 1, 0), T(0, -.5, 0, 0, 0, 0, HALF * 2.6, .02, HALF * 2.6), '#3aa0e0', 5); });

const spotsIn = (Z, count, f0, f1, gap = 5) => {
  const R = Z.rr, out = []; let tries = 0;
  while (out.length < count && tries++ < 5000) {
    const a = R() * TAU, d = Z.r * (f0 + R() * (f1 - f0)), x = Z.c[0] + Math.cos(a) * d, z = Z.c[1] + Math.sin(a) * d;
    const relax = tries > 3500 ? .4 : tries > 2000 ? .7 : 1; // a crowded country: squeeze a little
    if (!isLand(x, z) || Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < (gap + (u[2] || 0)) * relax)) continue;
    out.push([x, z]); Z.used.push([x, z]);
  }
  return out;
};

/* ---------- facts for the quizzes ---------- */
const FACT = {
  belgium: { flag: '🇧🇪', capital: 'Brussels', hello: 'Hallo!', lang: 'Dutch', money: 'euro', food: 'waffles and fries', animal: 'pigeon' },
  france: { flag: '🇫🇷', capital: 'Paris', hello: 'Bonjour!', lang: 'French', money: 'euro', food: 'croissants', animal: 'rooster' },
  italy: { flag: '🇮🇹', capital: 'Rome', hello: 'Ciao!', lang: 'Italian', money: 'euro', food: 'pizza', animal: 'hedgehog' },
  egypt: { flag: '🇪🇬', capital: 'Cairo', hello: 'Ahlan!', lang: 'Arabic', money: 'Egyptian pound', food: 'flatbread', animal: 'camel' },
  kenya: { flag: '🇰🇪', capital: 'Nairobi', hello: 'Jambo!', lang: 'Swahili', money: 'Kenyan shilling', food: 'ugali', animal: 'giraffe' },
  japan: { flag: '🇯🇵', capital: 'Tokyo', hello: 'Konnichiwa!', lang: 'Japanese', money: 'yen', food: 'sushi', animal: 'snow monkey' },
  china: { flag: '🇨🇳', capital: 'Beijing', hello: 'Nǐ hǎo!', lang: 'Chinese', money: 'yuan', food: 'dumplings', animal: 'panda' },
  india: { flag: '🇮🇳', capital: 'New Delhi', hello: 'Namaste!', lang: 'Hindi', money: 'rupee', food: 'curry', animal: 'elephant' },
  canada: { flag: '🇨🇦', capital: 'Ottawa', hello: 'Hello! Bonjour!', lang: 'English and French', money: 'Canadian dollar', food: 'maple syrup', animal: 'moose' },
  usa: { flag: '🇺🇸', capital: 'Washington, D.C.', hello: 'Hello!', lang: 'English', money: 'US dollar', food: 'burgers', animal: 'eagle' },
  mexico: { flag: '🇲🇽', capital: 'Mexico City', hello: '¡Hola!', lang: 'Spanish', money: 'Mexican peso', food: 'tacos', animal: 'axolotl' },
  colombia: { flag: '🇨🇴', capital: 'Bogotá', hello: '¡Hola!', lang: 'Spanish', money: 'Colombian peso', food: 'arepas', animal: 'hummingbird' },
  peru: { flag: '🇵🇪', capital: 'Lima', hello: '¡Hola!', lang: 'Spanish and Quechua', money: 'sol', food: 'potatoes (over 3000 kinds!)', animal: 'llama' },
  brazil: { flag: '🇧🇷', capital: 'Brasília', hello: 'Olá!', lang: 'Portuguese', money: 'real', food: 'açaí', animal: 'toucan' },
  australia: { flag: '🇦🇺', capital: 'Canberra', hello: 'G\'day!', lang: 'English', money: 'Australian dollar', food: 'pavlova', animal: 'kangaroo' },
  newzealand: { flag: '🇳🇿', capital: 'Wellington', hello: 'Kia ora!', lang: 'English and Māori', money: 'New Zealand dollar', food: 'kiwifruit', animal: 'kiwi bird' },
  antarctica: { flag: '🐧', capital: 'none — only penguins!', hello: 'Squawk!', lang: 'Penguin', money: 'none', food: 'fish', animal: 'penguin' }
};
const ZEM = Object.fromEntries(ZONES.map(Z => [Z.id, FACT[Z.id].flag]));
const LANDMARK = { belgium: 'the Brabo fountain', france: 'the Eiffel Tower', italy: 'the Colosseum', egypt: 'the pyramids', kenya: 'the savanna', japan: 'Mount Fuji', china: 'the Great Wall', india: 'the Taj Mahal', canada: 'the Rocky Mountains', usa: 'the Statue of Liberty', mexico: 'Chichén Itzá', colombia: 'the coffee hills', peru: 'Machu Picchu', brazil: 'the Amazon rainforest', australia: 'the Sydney Opera House', newzealand: 'the green hills', antarctica: 'the South Pole' };
const mc = (q, right, wrongs) => ({ q, opts: [right, ...shuffleA(wrongs).slice(0, 3)] });
const shuffleA = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const otherF = (id, key) => ZONES.filter(Y => Y.id !== id && Y.id !== 'antarctica').map(Y => FACT[Y.id][key]).filter((v, i, a) => v !== FACT[id][key] && a.indexOf(v) === i);
const zoneOf = id => ZONES.find(Z => Z.id === id);
function dirQ(fromId) { // which way is country X from here? (real world)
  const A = zoneOf(fromId); for (let t = 0; t < 30; t++) { const B = pick(ZONES.filter(Y => Y !== A)), a = realBearing(A, B), k = dir8(a);
    if (Math.abs(a - k * TAU / 8 + (k === 0 && a > Math.PI ? TAU : 0)) > .3) continue; // only clear cases
    return mc(`From ${A.name}, which way is ${B.name}? 🧭`, DIR8[k], DIR8.filter((_, i) => i !== k)); }
  return mc('Which way does the sun come up? ☀️', 'EAST', ['WEST', 'NORTH', 'SOUTH']);
}
const flagQ = id => mc(`Which flag belongs to ${zoneOf(id).name}?`, FACT[id].flag, otherF(id, 'flag'));
const capQ = id => mc(`What is the capital of ${zoneOf(id).name}?`, FACT[id].capital, otherF(id, 'capital'));
const helloQ = id => mc(`How do you say hello in ${zoneOf(id).name}?`, FACT[id].hello, otherF(id, 'hello'));
const contQ = id => mc(`On which continent is ${zoneOf(id).name}?`, zoneOf(id).cont, ['Europe', 'Africa', 'Asia', 'North America', 'South America', 'Oceania'].filter(c => c !== zoneOf(id).cont));
const moneyQ = id => mc(`What money do people use in ${zoneOf(id).name}?`, FACT[id].money, otherF(id, 'money'));
const geoQ = id => pick([flagQ, capQ, helloQ, contQ, dirQ, moneyQ])(id);

/* ---------- missions ---------- */
// types: collect (find n items), find (one far-away thing), visit (talk to n little friends), compass (walk in a given direction to find it), ride, race
const QUESTS = {
  belgium: [
    { title: 'Waffle hunt', icon: '🧇', type: 'collect', mesh: 'waffle', need: 6, text: n => `Find Pieter's waffles (${n}/6)`,
      intro: 'Coo! The wind blew my waffles all over Antwerp! Can you find all 6?',
      ask() { const k = R_(2, 4); return { q: `You found 6 waffles. Pieter eats ${k}. How many are left?`, a: 6 - k, step: 1 }; } },
    { title: 'Little pigeons', icon: '🐦', type: 'visit', need: 4, text: n => `Say hello to the little pigeons (${n}/4)`,
      intro: 'My little cousins are learning about Belgium. Go and help all 4 of them!',
      ask() { return pick([() => helloQ('belgium'), () => capQ('belgium'), () => flagQ('belgium'), () => mc('Which big river flows through Antwerp?', 'the Scheldt', ['the Nile', 'the Amazon', 'the Thames'])])(); } },
    { title: 'Lost scarf', icon: '🧣', type: 'compass', mesh: 'scarf', need: 1, dir: 2, far: true, text: () => 'Pieter\'s scarf blew to the EAST',
      intro: 'My red scarf blew away! The wind came from the west, so it flew EAST. Use your compass 🧭 and walk east!',
      ask() { return mc('The wind blows from the WEST. Where does it push things?', 'EAST', ['WEST', 'NORTH', 'SOUTH']); } }
  ],
  france: [
    { title: 'Croissant crumbs', icon: '🥐', type: 'collect', mesh: 'croissant', need: 6, text: n => `Find Coco's croissants (${n}/6)`, intro: 'Mon dieu! My 6 croissants rolled away! Can you find them?',
      ask() { const k = R_(2, 5); return { q: `Coco bakes ${k} trays with 6 croissants each. How many croissants?`, a: k * 6, step: 6 }; } },
    { title: 'Tower trip', icon: '🗼', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Get a postcard at the Eiffel Tower', intro: 'Can you fetch me a postcard from the big iron tower?',
      ask() { return mc('In which city is the Eiffel Tower?', 'Paris', ['Rome', 'London', 'Brussels']); } },
    { title: 'Bonjour friends', icon: '🐓', type: 'visit', need: 3, text: n => `Help the little chicks (${n}/3)`, intro: 'My chicks have questions about France. Go help them!',
      ask() { return pick([() => helloQ('france'), () => capQ('france'), () => dirQ('france')])(); } }
  ],
  italy: [
    { title: 'Pizza party', icon: '🍕', type: 'collect', mesh: 'pizza', need: 8, text: n => `Find the pizza slices (${n}/8)`, intro: 'Mamma mia! 8 slices of pizza are missing! Find them, per favore!',
      ask() { const k = R_(2, 4); return { q: `One pizza has 8 slices. How many slices in ${k} pizzas?`, a: 8 * k, step: 8 }; } },
    { title: 'Gelato time', icon: '🍦', type: 'collect', mesh: 'gelato', need: 4, far: true, text: n => `Find the gelato cones (${n}/4)`, intro: 'It\'s hot! Find 4 gelato cones near the leaning tower!',
      ask() { return mc('Which tower in Italy is famous for leaning?', 'the Tower of Pisa', ['the Eiffel Tower', 'Big Ben', 'the CN Tower']); } },
    { title: 'Ciao, little ones', icon: '🦔', type: 'visit', need: 3, text: n => `Help the baby hedgehogs (${n}/3)`, intro: 'My babies are doing their homework. Help them!',
      ask() { return pick([() => helloQ('italy'), () => capQ('italy'), () => contQ('italy')])(); } }
  ],
  egypt: [
    { title: 'Papyrus scrolls', icon: '📜', type: 'collect', mesh: 'scroll', need: 6, text: n => `Find the papyrus scrolls (${n}/6)`,
      intro: 'AH-CHOO! Oops, I sneezed my scrolls all over the desert! Please find all 6!',
      ask() { const a = R_(3, 6), b = R_(2, 5); return { q: `A pyramid has ${a} rows of stones up front and ${b} more rows on top. How many rows?`, a: a + b, step: 1 }; } },
    { title: 'Desert friends', icon: '🐫', type: 'visit', need: 4, text: n => `Help the baby camels (${n}/4)`,
      intro: 'My little cousins want to learn about Egypt. Can you help them?',
      ask() { return pick([() => capQ('egypt'), () => helloQ('egypt'), () => mc('Which long river flows through Egypt?', 'the Nile', ['the Scheldt', 'the Amazon', 'the Ganges']), () => contQ('egypt')])(); } },
    { title: 'The golden scarab', icon: '🪲', type: 'compass', mesh: 'scarab', need: 1, dir: 4, far: true, text: () => 'Find the golden scarab in the SOUTH',
      intro: 'A golden scarab beetle crawled off to the SOUTH. Use your compass 🧭 to find it!',
      ask() { return mc('If you walk SOUTH and turn around, which way do you face?', 'NORTH', ['EAST', 'WEST', 'SOUTH']); } }
  ],
  kenya: [
    { title: 'Savanna race', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab the stars! (${n}/10)`, intro: 'Ready for a savanna race? Grab 10 stars before the time runs out!',
      ask() { return mc('Which animal is the tallest in the world?', 'the giraffe', ['the elephant', 'the camel', 'the moose']); } },
    { title: 'Feather friends', icon: '🪶', type: 'collect', mesh: 'feather', need: 6, text: n => `Find the colourful feathers (${n}/6)`, intro: 'The birds lost their feathers in the grass. Can you find 6?',
      ask() { const k = R_(2, 5); return { q: `A bird has ${k} red and 4 blue feathers. How many feathers?`, a: k + 4, step: 1 }; } },
    { title: 'Jambo!', icon: '🦒', type: 'visit', need: 3, text: n => `Help the baby giraffes (${n}/3)`, intro: 'My babies have questions about Kenya!',
      ask() { return pick([() => helloQ('kenya'), () => capQ('kenya'), () => contQ('kenya')])(); } }
  ],
  japan: [
    { title: 'Paper cranes', icon: '🕊️', type: 'collect', mesh: 'crane', need: 6, text: n => `Find the paper cranes (${n}/6)`,
      intro: 'Konnichiwa! I folded 6 paper cranes, but the wind blew them away. Can you find them?',
      ask() { const k = R_(2, 4); return { q: `Momo folds ${k} cranes every day. How many after 5 days?`, a: k * 5, step: 5 }; } },
    { title: 'Bullet train', icon: '🚄', type: 'ride', need: 1, text: () => 'Ride the bullet train all the way around!',
      intro: 'Hop on the bullet train! It\'s super fast. Ride it all the way around!',
      ask() { return mc('What is the capital of Japan?', 'Tokyo', ['Beijing', 'New Delhi', 'Canberra']); } },
    { title: 'The lost sandal', icon: '🩴', type: 'compass', mesh: 'sandal', need: 1, dir: 6, far: true, text: () => 'Momo\'s sandal is somewhere WEST',
      intro: 'I kicked off my sandal and it flew to the WEST! Use your compass 🧭!',
      ask() { return mc('The sun goes down in the...', 'WEST', ['EAST', 'NORTH', 'SOUTH']); } }
  ],
  china: [
    { title: 'Lantern festival', icon: '🏮', type: 'collect', mesh: 'lantern', need: 6, text: n => `Find the red lanterns (${n}/6)`, intro: 'Nǐ hǎo... *yawn*... can you find 6 lanterns for the festival?',
      ask() { const k = R_(2, 5); return { q: `There are ${k} rows with 6 lanterns each. How many lanterns?`, a: k * 6, step: 6 }; } },
    { title: 'Kite flying', icon: '🪁', type: 'collect', mesh: 'kite', need: 4, far: true, text: n => `Find the kites near the Great Wall (${n}/4)`, intro: 'Some kites got stuck near the Great Wall. Can you get 4?',
      ask() { return mc('The Great Wall is in...', 'China', ['India', 'Japan', 'Egypt']); } },
    { title: 'Wake-up call', icon: '🐼', type: 'visit', need: 3, text: n => `Wake up the baby pandas (${n}/3)`, intro: 'My babies are sleeping. Wake them up with a question!',
      ask() { return pick([() => helloQ('china'), () => capQ('china'), () => dirQ('china')])(); } }
  ],
  india: [
    { title: 'Spice market', icon: '🌶️', type: 'collect', mesh: 'spice', need: 6, text: n => `Find the spice pots (${n}/6)`, intro: 'Namaste! I need 6 pots of colourful spices!',
      ask() { const k = R_(3, 8); return { q: `${k} pots of spices and 6 more pots. How many?`, a: k + 6, step: 1 }; } },
    { title: 'Elephant splash', icon: '💦', type: 'visit', need: 4, text: n => `Splash the baby elephants (${n}/4)`, intro: 'Help my babies with their questions and they\'ll give you a splash!',
      ask() { return pick([() => helloQ('india'), () => capQ('india'), () => flagQ('india'), () => contQ('india')])(); } },
    { title: 'Palace visit', icon: '🕌', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Get a postcard at the white palace', intro: 'Fetch a postcard from the beautiful white Taj Mahal!',
      ask() { return mc('The Taj Mahal is made of white...', 'marble', ['chocolate', 'ice', 'sand']); } }
  ],
  canada: [
    { title: 'Maple leaves', icon: '🍁', type: 'collect', mesh: 'mapleleaf', need: 8, text: n => `Find the red maple leaves (${n}/8)`,
      intro: 'Hello, eh! My antlers knocked all the leaves off the trees. Can you find 8 maple leaves?',
      ask() { const k = R_(2, 6); return { q: `Maple finds 8 leaves and drops ${k}. How many are left?`, a: 8 - k, step: 1 }; } },
    { title: 'Forest friends', icon: '🦫', type: 'visit', need: 4, text: n => `Help the baby moose (${n}/4)`,
      intro: 'My little ones want to learn about Canada. Go and help them!',
      ask() { return pick([() => helloQ('canada'), () => capQ('canada'), () => flagQ('canada'), () => mc('What leaf is on the flag of Canada?', 'a maple leaf', ['an oak leaf', 'a palm leaf', 'a clover'])])(); } },
    { title: 'North star', icon: '⭐', type: 'compass', mesh: 'star', need: 1, dir: 0, far: true, text: () => 'Find the fallen star in the NORTH',
      intro: 'A star fell down somewhere to the NORTH! Use your compass 🧭 to find it!',
      ask() { return mc('On a map, NORTH is usually...', 'at the top', ['at the bottom', 'on the left', 'on the right']); } }
  ],
  usa: [
    { title: 'Star collector', icon: '⭐', type: 'collect', mesh: 'star', need: 8, text: n => `Find the stars (${n}/8)`, intro: 'Howdy! The flag has 50 stars, and 8 fell off! Find them!',
      ask() { const k = R_(10, 40); return { q: `The flag has 50 stars. ${k} are sewn on. How many are still missing?`, a: 50 - k, step: 1 }; } },
    { title: 'Statue trip', icon: '🗽', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Get a postcard at the big green statue', intro: 'Fetch a postcard from the Statue of Liberty!',
      ask() { return mc('What does the Statue of Liberty hold up high?', 'a torch', ['a fish', 'an umbrella', 'a pizza']); } },
    { title: 'Eaglets', icon: '🦅', type: 'visit', need: 3, text: n => `Help the baby eagles (${n}/3)`, intro: 'My eaglets have questions!',
      ask() { return pick([() => capQ('usa'), () => dirQ('usa'), () => contQ('usa')])(); } }
  ],
  mexico: [
    { title: 'Maraca music', icon: '🪇', type: 'collect', mesh: 'maraca', need: 6, text: n => `Find the maracas (${n}/6)`, intro: '¡Hola! We need 6 maracas for the fiesta!',
      ask() { const k = R_(2, 5); return { q: `Each band has 2 maracas. How many maracas for ${k} bands?`, a: k * 2, step: 2 }; } },
    { title: 'Pyramid climb', icon: '🏛️', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Get a postcard at the big step pyramid', intro: 'Fetch a postcard from Chichén Itzá!',
      ask() { return mc('In Mexico people speak...', 'Spanish', ['French', 'Japanese', 'Dutch']); } },
    { title: 'Smiley friends', icon: '😊', type: 'visit', need: 3, text: n => `Help the little axolotls (${n}/3)`, intro: 'My little friends want to learn!',
      ask() { return pick([() => helloQ('mexico'), () => capQ('mexico'), () => flagQ('mexico')])(); } }
  ],
  colombia: [
    { title: 'Coffee beans', icon: '☕', type: 'collect', mesh: 'bean', need: 8, text: n => `Find the coffee beans (${n}/8)`, intro: 'Bzz! The coffee farmers dropped 8 red coffee beans. Find them!',
      ask() { const k = R_(2, 6); return { q: `A coffee bush has ${k} branches with 4 beans each. How many beans?`, a: k * 4, step: 4 }; } },
    { title: 'Tallest palms', icon: '🌴', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Find the postcard at the tallest palm trees', intro: 'Colombia has the tallest palm trees in the world! Fetch the postcard there!',
      ask() { return mc('Colombia is in...', 'South America', ['Europe', 'Asia', 'Africa']); } },
    { title: 'Buzzing babies', icon: '🐦', type: 'visit', need: 3, text: n => `Help the baby hummingbirds (${n}/3)`, intro: 'My babies buzz with questions!',
      ask() { return pick([() => helloQ('colombia'), () => capQ('colombia'), () => flagQ('colombia')])(); } }
  ],
  peru: [
    { title: 'Woolly yarn', icon: '🧶', type: 'collect', mesh: 'yarn', need: 6, text: n => `Find the balls of llama wool (${n}/6)`, intro: 'My wool rolled down the mountain! Find 6 balls of yarn!',
      ask() { const k = R_(2, 5); return { q: `Lola knits a scarf from ${k} balls of yarn. How many for 3 scarves?`, a: k * 3, step: 3 }; } },
    { title: 'Mountain city', icon: '⛰️', type: 'find', mesh: 'postcard', need: 1, far: true, text: () => 'Get a postcard at Machu Picchu', intro: 'Climb up to the old city of Machu Picchu and get a postcard!',
      ask() { return mc('The big mountains in Peru are called the...', 'Andes', ['Alps', 'Rockies', 'Himalayas']); } },
    { title: 'Llama babies', icon: '🦙', type: 'visit', need: 3, text: n => `Help the baby llamas (${n}/3)`, intro: 'My babies have questions!',
      ask() { return pick([() => capQ('peru'), () => contQ('peru'), () => dirQ('peru')])(); } }
  ],
  brazil: [
    { title: 'Banana bunch', icon: '🍌', type: 'collect', mesh: 'banana', need: 8, text: n => `Find the bananas (${n}/8)`,
      intro: 'Olá! The monkeys hid my 8 bananas in the rainforest! Can you find them?',
      ask() { const k = R_(2, 5); return { q: `Tuca has 8 bananas and shares ${k}. How many are left?`, a: 8 - k, step: 1 }; } },
    { title: 'Rainforest friends', icon: '🦜', type: 'visit', need: 4, text: n => `Help the baby toucans (${n}/4)`,
      intro: 'My babies want to know all about Brazil! Go help them!',
      ask() { return pick([() => helloQ('brazil'), () => capQ('brazil'), () => mc('Which huge river flows through Brazil?', 'the Amazon', ['the Nile', 'the Thames', 'the Scheldt']), () => mc('In Brazil, people speak...', 'Portuguese', ['Spanish', 'English', 'French'])])(); } },
    { title: 'Lost feather', icon: '🪶', type: 'compass', mesh: 'feather', need: 1, dir: 1, far: true, text: () => 'Tuca\'s feather floated NORTH-EAST',
      intro: 'My best feather floated off to the NORTH-EAST! That\'s between north and east. Use your compass 🧭!',
      ask() { return mc('NORTH-EAST is between...', 'north and east', ['south and west', 'north and west', 'south and east']); } }
  ],
  australia: [
    { title: 'Gum leaves', icon: '🌿', type: 'collect', mesh: 'leaf', need: 6, text: n => `Find the gum leaves for the koalas (${n}/6)`,
      intro: 'G\'day! The koalas are hungry. Can you find 6 gum leaves?',
      ask() { const k = R_(2, 5); return { q: `Each koala eats ${k} leaves. How many leaves for 3 koalas?`, a: k * 3, step: 3 }; } },
    { title: 'Joeys', icon: '🦘', type: 'visit', need: 4, text: n => `Help the little joeys (${n}/4)`,
      intro: 'Baby kangaroos are called joeys. Mine have questions!',
      ask() { return pick([() => helloQ('australia'), () => capQ('australia'), () => contQ('australia'), () => mc('Where does a baby kangaroo live?', 'in its mum\'s pouch', ['in a tree', 'in the sea', 'in an igloo'])])(); } },
    { title: 'Big red rock', icon: '🪨', type: 'compass', mesh: 'postcard', need: 1, dir: 6, far: true, text: () => 'The postcard is WEST, at the big red rock',
      intro: 'There\'s a giant red rock to the WEST. Use your compass 🧭 and get the postcard there!',
      ask() { return mc('Australia is a country AND a...', 'continent', ['city', 'river', 'mountain']); } }
  ],
  newzealand: [
    { title: 'Kiwifruit', icon: '🥝', type: 'collect', mesh: 'kiwifruit', need: 6, text: n => `Find the kiwifruit (${n}/6)`, intro: 'Kia ora! Find 6 kiwifruit for my picnic!',
      ask() { const k = R_(2, 5); return { q: `There are 6 kiwifruit. Kiri eats ${k}. How many are left?`, a: 6 - k, step: 1 }; } },
    { title: 'Woolly sheep', icon: '🐑', type: 'collect', mesh: 'yarn', need: 5, far: true, text: n => `Find the balls of wool (${n}/5)`, intro: 'There are more sheep than people here! Find 5 balls of wool!',
      ask() { return mc('Which bird can NOT fly?', 'the kiwi', ['the eagle', 'the pigeon', 'the hummingbird']); } },
    { title: 'Kiwi chicks', icon: '🐣', type: 'visit', need: 3, text: n => `Help the kiwi chicks (${n}/3)`, intro: 'My chicks have questions!',
      ask() { return pick([() => helloQ('newzealand'), () => capQ('newzealand'), () => dirQ('newzealand')])(); } }
  ],
  antarctica: [
    { title: 'Fish supper', icon: '🐟', type: 'collect', mesh: 'fish', need: 6, text: n => `Find fish for the penguins (${n}/6)`,
      intro: 'Brrr-ello! The penguins are hungry! Can you find 6 fish on the ice?',
      ask() { const k = R_(2, 5); return { q: `${k} penguins each eat 2 fish. How many fish?`, a: k * 2, step: 2 }; } },
    { title: 'Penguin chicks', icon: '🐧', type: 'visit', need: 4, text: n => `Help the penguin chicks (${n}/4)`,
      intro: 'My chicks want to learn about the coldest place on Earth!',
      ask() { return pick([() => mc('Antarctica is the coldest place on Earth. Is it hot or cold?', 'very cold', ['very hot', 'warm', 'like a beach']), () => mc('Who lives in Antarctica?', 'penguins and scientists', ['camels', 'kangaroos', 'pandas']), () => mc('Is Antarctica in the NORTH or the SOUTH of the world?', 'SOUTH', ['NORTH', 'EAST', 'WEST'])])(); } },
    { title: 'Science station', icon: '🔬', type: 'compass', mesh: 'postcard', need: 1, dir: 2, far: true, text: () => 'The research station is EAST',
      intro: 'The scientists left a postcard at their station to the EAST. Use your compass 🧭!',
      ask() { return mc('At the South Pole, every direction is...', 'NORTH', ['SOUTH', 'EAST', 'WEST']); } }
  ]
};

/* ---------- building every country ---------- */
const TREE = (b, x, z, R, col = '#4f9a3a', s = 1) => { const m = G0(x, z, 0, R() * 6, s); b.add(G.cyl(.3, .22, 2.2, 8), X(m, T(0, 1.1, 0)), '#7a5a3a', 8); for (let k = 0; k < 3; k++) b.add(G.sphere(12, 8), X(m, T(Math.cos(k * 2.1) * .5, 3 + k * .3, Math.sin(k * 2.1) * .5, 0, 0, 0, 1.4)), col, 3); };
const BUSH = (b, x, z, R, col) => b.add(G.sphere(12, 8), X(G0(x, z, .3, R() * 6), T(0, 0, 0, 0, 0, 0, 1.1, .8, 1.1)), col, 3);
const FLOWERS = (b, x, z, R) => { for (let k = 0; k < 5; k++) { const a = R() * TAU, d = R() * 1.5; b.add(G.sphere(8, 5), G0(x + Math.cos(a) * d, z + Math.sin(a) * d, .25, 0, .18), ['#ff5fa8', '#ffd21f', '#ffffff', '#b46bff'][k % 4], 5); } };
const rocky = (b, x, z, s, col) => b.add(rockGeo(x * 9 + z), G0(x, z, s * .3, x, s), col, 8);
const BIOME = {
  belgium: 'park', france: 'park', italy: 'park', egypt: 'desert', kenya: 'savanna', japan: 'blossom', china: 'bamboo', india: 'warm', canada: 'pine', usa: 'park', mexico: 'desert2',
  colombia: 'coffee', peru: 'andes', brazil: 'jungle', australia: 'outback', newzealand: 'hills', antarctica: 'ice'
};
const LAND_AT = {}; // where each landmark stands
for (const Z of ZONES) {
  const [cx, cz] = Z.c, r = Z.r, R = Z.rr = seeded(r * 977 + cx * 13 + cz);
  const toS = V.norm([0, 0, 1]); // the balloon port is on the south side
  Z.home = [cx, cz + r * .1];
  Z.dock = [cx - r * .55, cz + r * .45];
  Z.air = [cx + r * .5, cz + r * .45];
  Z.used = [Z.home, Z.dock, Z.air, [cx, cz]];
  Z.solids = []; Z.bounce = []; Z.hot = []; Z.anim = []; Z.tiles = []; Z.props = [];
  const prop = (mesh, m, o) => Z.props.push({ mesh, m, o });
  const solid = (x, z, rad, off = 0) => { Z.solids.push({ c: atG(x, z, off), r: rad }); Z.used.push([x, z, rad + 1.5]); };
  const bouncer = (x, z, rad, pow, kind) => Z.bounce.push({ x, z, c: atG(x, z), r: rad, pow, kind, t: 9 });
  const sp = (n, f0 = .15, f1 = 1, gap = 5) => spotsIn(Z, n, f0, f1, gap);
  void toS;
  Z.mesh = mk(b => {
    // balloon port: a round landing pad with a yellow ring
    const [dx, dz] = Z.dock; b.add(G.cyl(4.5, 4.8, .4, 32), G0(dx, dz, .05), '#f2e6c8', 6); b.add(G.torus(3.8, .16, 0, TAU, 32, 6), X(G0(dx, dz, .27), T(0, 0, 0, Math.PI / 2)), '#ffd21f', 4);
    prop(gasM, G0(Z.air[0], Z.air[1], 0, Math.PI)); solid(Z.air[0], Z.air[1], 1.8);
    prop(signM, G0(cx - r * .2, cz + r * .3, 0, 0)); solid(cx - r * .2, cz + r * .3, .4);
    // the famous landmark(s): each one is also a 📸 photo spot with a fun fact
    const L = sp(1, .45, .6, 14)[0] || [cx + r * .5, cz - r * .3], [lx, lz] = L;
    Z.photos = [];
    const snap = (x, z, rad, name, fact, up = 9) => Z.photos.push({ id: Z.id + ':' + Z.photos.length, x, z, rad, name, fact, up });
    const lm = (mesh, x, z, spin, sc, rad, name, fact, up) => { prop(mesh, G0(x, z, 0, spin, sc)); solid(x, z, rad); Z.used.push([x, z]); if (name) snap(x, z, rad, name, fact, up); };
    const mark = (x, z, rad = 6) => { LAND_AT[Z.id] = [x, z, rad]; };
    if (Z.id === 'belgium') { // Antwerp: Grote Markt with Brabo, the cathedral, the MAS by the Scheldt, and the Atomium as a day trip
      const [bx, bz] = [cx + 6, cz - 8];
      lm(braboM, bx, bz, 0, 1.15, 6.2, 'Brabo fountain', 'Legend says the hero Brabo chased away a grumpy giant who bothered the boats on the river. Antwerp loves this story!', 8.5); mark(bx, bz, 6.2);
      Z.anim.push({ k: 'fount', x: bx, z: bz, s: 1.15 });
      prop(gableM, G0(bx, bz - 18, 0, 0, 1.2)); for (let k = -4; k <= 4; k++) solid(bx + k * 2.2, bz - 18, 2.2);
      snap(bx, bz - 17, 3, 'Guild houses', 'The Grote Markt has tall old guild houses with stepped roofs. Long ago every trade had its own house!', 14);
      lm(cathedralM, bx - 25, bz - 6, .3, 1, 4.2, 'Cathedral of Our Lady', 'Its tower is 123 metres tall: the highest church tower in Belgium! It took over 150 years to build.', 36); solid(bx - 25 - Math.sin(.3) * 9, bz - 6 - Math.cos(.3) * 9, 4.2); solid(bx - 25 - Math.sin(.3) * 15, bz - 6 - Math.cos(.3) * 15, 4.2);
      // the Scheldt: a river along the west side with a boat
      { const RV = RIVERS.find(q => q.id === 'belgium'); Z.anim.push({ k: 'boat', river: RV });
        // stone quay walls on both banks, with bollards and lamp posts on the town side (like the Antwerp kaaien)
        for (let k = 4; k < 30; k++) { const [x0, z0] = riverAt(RV, k / 40), [x1, z1] = riverAt(RV, (k + 1) / 40), ang = Math.atan2(x1 - x0, z1 - z0), ln = Math.hypot(x1 - x0, z1 - z0) + .5, nx = Math.cos(ang), nz = -Math.sin(ang), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
          for (const sd of [1, -1]) { const qx = mx + nx * sd * (RV.w + .5), qz = mz + nz * sd * (RV.w + .5), top = gh0(qx + nx * sd * 2, qz + nz * sd * 2); if (top < 1.2) continue;
            b.add(G.rbox(1.8, top + 1.6, ln, .08), T(qx, (top - 1.6) / 2, qz, 0, ang, 0), '#a8a092', 7);
            b.add(G.rbox(2.2, .25, ln, .08), T(qx + nx * sd * .1, top + .05, qz + nz * sd * .1, 0, ang, 0), '#d6cfc0', 6); }
          const bx = mx + nx * (RV.w + .3), bz = mz + nz * (RV.w + .3), top = Math.max(gh0(bx, bz), .6);
          if (k % 3 === 0 && k > 6 && k < 28) b.add(G.cyl(.2, .26, .6, 10), T(bx, top + .45, bz), '#3a3f53', 6);
          if (k % 6 === 0 && k > 6 && k < 28) { const lx2 = mx + nx * (RV.w + 1.1), lz2 = mz + nz * (RV.w + 1.1); b.add(G.cyl(.07, .07, 3.4, 8), T(lx2, top + 1.8, lz2), '#3a3f53', 6); b.add(G.sphere(10, 6), T(lx2, top + 3.6, lz2, 0, 0, 0, .32), '#fff1b0', 4); } }
        for (let k = 0; k <= 40; k++) Z.used.push([...riverAt(RV, k / 40), RV.w + 4]); }
      { const RV = RIVERS.find(q => q.id === 'belgium'), [sx, sz] = riverAt(RV, .62); snap(sx + RV.w + 3.5, sz, 2.5, 'River Scheldt', 'Huge ships sail up the Scheldt to the port of Antwerp, one of the biggest ports in Europe!', 3); }
      lm(masM, cx - r * .55, cz - r * .7, .3, 1, 5.5, 'MAS museum', 'The MAS is a museum stacked like a tower of boxes. You can go up to the roof for free and see all of Antwerp!', 23);
      lm(atomiumM, cx + r * .62, cz - r * .55, .5, 1.2, 6.5, 'Atomium (Brussels)', 'Built in 1958 in Brussels. It shows a tiny iron crystal made 165 billion times bigger!', 25);
    }
    if (Z.id === 'france') { lm(eiffelM, lx, lz, 0, 1, 6.5, 'Eiffel Tower', 'Built in 1889 in Paris. It is about 330 metres tall and gets a fresh coat of paint every 7 years!', 36); mark(lx, lz, 6.5); }
    if (Z.id === 'italy') { lm(colosseumM, lx, lz, 0, 1.25, 13, 'Colosseum', 'Almost 2,000 years old! About 50,000 Romans could sit here to watch the shows.', 12); mark(lx, lz, 13);
      const [px, pz] = sp(1, .5, .75, 16)[0] || [cx - 15, cz]; lm(pisaM, px, pz, 0, 1.1, 3, 'Leaning Tower of Pisa', 'It started to lean while it was still being built, because the ground under it is soft!', 22); Z.far = [px, pz]; }
    if (Z.id === 'egypt') { lm(pyramidM, lx, lz, 0, 1.1, 12, 'Pyramids of Giza', 'The Great Pyramid is about 4,500 years old. For almost 4,000 years it was the tallest building in the world!', 15); mark(lx, lz, 12);
      lm(pyramidM, lx + 24, lz + 6, 0, .75, 8.5); lm(pyramidM, lx + 11, lz + 24, 0, .55, 6);
      for (const t of [-4, 5, 10]) solid(lx - 16 + Math.sin(.4) * t, lz + 13 + Math.cos(.4) * t, 3.6);
      lm(sphinxM, lx - 16, lz + 13, .4, 1.6, 4.5, 'Great Sphinx', 'The Sphinx has the body of a lion and the head of a person. It guards the pyramids!', 9);
      { const RV = RIVERS.find(q => q.id === 'egypt'); for (let k = 0; k <= 40; k++) Z.used.push([...riverAt(RV, k / 40), RV.w + 4]); }
      { const RV = RIVERS.find(q => q.id === 'egypt'), [sx, sz] = riverAt(RV, .6); snap(sx - RV.w - 3.5, sz, 2.5, 'River Nile', 'The Nile is one of the longest rivers in the world. Almost everyone in Egypt lives close to it!', 3); } }
    if (Z.id === 'kenya') { const [kx, kz] = [cx - r * .15, cz - r * 1.05]; prop(fujiM, G0(kx, kz, -1.5, .7, .75)); solid(kx, kz, 12); snap(kx, kz + r * .28, 5, 'Mount Kenya', 'Mount Kenya is the second highest mountain in Africa: 5,199 metres! It has snow on top, right next to the equator.', 10);
      mark(lx, lz, 3); snap(lx, lz, 4, 'The savanna', 'On the Kenyan savanna you can see zebras, giraffes, lions and elephants. Every zebra has its own stripe pattern!', 4);
      for (let k = 0; k < 4; k++) Z.anim.push({ k: 'zebra', x: cx + Math.cos(k) * r * .5, z: cz + Math.sin(k) * r * .5, ph: k }); }
    if (Z.id === 'japan') { mark(cx, cz - r * 1.1, 20); prop(fujiM, G0(cx + r * .1, cz - r * 1.05, -1.5)); solid(cx + r * .1, cz - r * 1.05, 15); snap(cx + r * .1, cz - r * .75, 6, 'Mount Fuji', 'Mount Fuji is Japan\'s highest mountain: 3,776 metres! It is a sleeping volcano.', 12);
      prop(onsenM, G0(Z.home[0] + 6, Z.home[1] + 2)); snap(Z.home[0] + 6, Z.home[1] + 2, 4, 'Onsen hot spring', 'An onsen is a hot spring bath. In the snowy mountains even monkeys take a warm dip!', 3);
      Z.train = true; Z.trainR = r * .82; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; Z.used.push([cx + Math.cos(a) * Z.trainR, cz + Math.sin(a) * Z.trainR]); }
      for (let k = 0; k < 160; k++) { const a = k / 160 * TAU, x = cx + Math.cos(a) * Z.trainR, z = cz + Math.sin(a) * Z.trainR; b.add(G.rbox(2.2, .1, .3, .03), G0(x, z, .05, -a), '#8a7a6a', 6); for (const s of [-1, 1]) b.add(G.rbox(.12, .12, 1.6, .03), G0(cx + Math.cos(a) * (Z.trainR + s * .7), cz + Math.sin(a) * (Z.trainR + s * .7), .12, -a), '#c9d2e8', 5); } }
    if (Z.id === 'china') { mark(lx, lz, 4); prop(wallM, G0(lx, lz, 0, .3)); for (let k = 0; k < 26; k += 2) { const t = k / 25, x0 = (t - .5) * 46, z0 = Math.sin(t * 5) * 6, c = Math.cos(.3), s = Math.sin(.3); solid(lx + x0 * c + z0 * s, lz - x0 * s + z0 * c, 2.2); } Z.far = [lx, lz];
      snap(lx, lz, 4, 'Great Wall of China', 'The Great Wall is thousands of kilometres long. It was built over hundreds of years!', 16); }
    if (Z.id === 'india') { lm(tajM, lx, lz, Math.atan2(cx - lx, cz - lz), 1, 10, 'Taj Mahal', 'Made of white marble. It looks pink in the morning and golden at sunset!', 20); mark(lx, lz, 10); }
    if (Z.id === 'canada') { lm(cnTowerM, lx, lz, 0, .9, 3, 'CN Tower', 'The CN Tower in Toronto is 553 metres tall. Up high there is a glass floor you can stand on!', 38); mark(lx, lz, 3);
      const [mx, mz] = sp(1, .3, .6, 12)[0] || [cx, cz + 12]; snap(mx, mz, 3, 'Maple forest', 'The red maple leaf is on Canada\'s flag. Maple syrup is made from the sap of maple trees!', 6); }
    if (Z.id === 'usa') { lm(libertyM, lx, lz, Math.atan2(cx - lx, cz - lz), 1.1, 5, 'Statue of Liberty', 'A gift from France in 1886. She turned green because her copper skin changed colour over the years!', 26); mark(lx, lz, 5);
      const [tx, tz] = sp(1, .4, .7, 18)[0] || [cx - 15, cz]; prop(towerM, G0(tx, tz)); for (const dx of [-7, 0, 7]) for (const dz of [0, 7]) solid(tx + dx, tz + dz, 3.5);
      snap(tx, tz + 3, 6, 'Skyscrapers', 'New York has hundreds of skyscrapers. The Empire State Building has 102 floors!', 31); }
    if (Z.id === 'mexico') { lm(stepPyrM, lx, lz, 0, 1.05, 10.5, 'Chichén Itzá', 'At the start of spring, a shadow shaped like a snake seems to slide down the steps of this pyramid!', 17); mark(lx, lz, 10.5); }
    if (Z.id === 'colombia') { mark(lx, lz, 3); for (let k = 0; k < 6; k++) { const x = lx + Math.cos(k) * 8, z = lz + Math.sin(k) * 8; prop(waxPalmM, G0(x, z)); solid(x, z, .5); }
      snap(lx, lz, 4, 'Wax palms', 'The wax palm is Colombia\'s national tree. It is the tallest palm in the world: up to 60 metres!', 18);
      lm(casitaM, Z.home[0] - 6, Z.home[1] - 14, 0, 1.25, 10, 'Colourful houses', 'Many Colombian towns have houses painted in bright colours, with flowers on the balconies.', 6); }
    if (Z.id === 'peru') { lm(machuM, lx, lz, 0, 1, 9, 'Machu Picchu', 'An old Inca city high in the Andes mountains. The stones fit so well that no glue was needed!', 18); mark(lx, lz, 9); }
    if (Z.id === 'brazil') { lm(sugarloafM, lx, lz, 0, 1, 8.5, 'Sugarloaf Mountain', 'In Rio de Janeiro a cable car takes you all the way to the top of Sugarloaf Mountain!', 19); mark(lx, lz, 8.5);
      { const RV = RIVERS.find(q => q.id === 'brazil'); for (let k = 0; k <= 40; k++) Z.used.push([...riverAt(RV, k / 40), RV.w + 4]); }
      { const RV = RIVERS.find(q => q.id === 'brazil'), [sx, sz] = riverAt(RV, .5); snap(sx, sz - RV.w - 3.5, 2.5, 'Amazon river', 'The Amazon rainforest is the biggest rainforest in the world. Millions of animals live there!', 3); } }
    if (Z.id === 'australia') { lm(operaM, lx, lz, .4, 1.25, 11, 'Sydney Opera House', 'Its roofs look like sails and are covered with more than a million white tiles!', 14); mark(lx, lz, 11);
      const ux = cx - r * .8, uz = cz - r * .1; lm(uluruM, ux, uz, 0, 1, 12, 'Uluru', 'A giant red rock in the middle of Australia. It is a special place for the Aboriginal people (Anangu).', 10); Z.westRock = [ux + 15, uz]; }
    if (Z.id === 'newzealand') { const [tx, tz] = [cx + r * .2, cz + r * 1.05]; prop(fujiM, G0(tx, tz, -1.5, 2, .65)); solid(tx, tz, 10); snap(tx, tz - r * .3, 5, 'Mount Taranaki', 'Mount Taranaki is a volcano with an almost perfect cone shape. Its top is often white with snow.', 9);
      mark(lx, lz, 3); snap(lx, lz, 4, 'Green hills', 'New Zealand has about five times more sheep than people!', 4);
      for (let k = 0; k < 8; k++) Z.anim.push({ k: 'sheep', x: cx + Math.cos(k * .8) * r * .55, z: cz + Math.sin(k * .8) * r * .55, ph: k }); }
    if (Z.id === 'antarctica') { lm(iglooM, lx, lz, 0, 1.3, 5.4, 'Igloo', 'An igloo is a house made of snow blocks. Inside it is much warmer than outside!', 5); mark(lx, lz, 5.4);
      const sx = cx + r * .75, sz = cz - r * .05; lm(stationM, sx, sz, -.3, 1.3, 6.5, 'Research station', 'Scientists live here to study the ice, the weather and the penguins. Antarctica is the coldest place on Earth!', 8); Z.eastStation = [sx - 8, sz + 5];
      for (let k = 0; k < 10; k++) Z.anim.push({ k: 'peng', x: cx + Math.cos(k) * r * .6, z: cz + Math.sin(k * 1.3) * r * .5, ph: k }); }
    // nature last, so trees and rocks never grow inside a landmark
    const BIO = BIOME[Z.id];
    if (BIO === 'park') { for (const [x, z] of sp(18, .5, 1.3, 6)) { TREE(b, x, z, R, R() < .5 ? '#4f9a3a' : '#6ab04a', .9 + R() * .4); solid(x, z, .8); } for (const [x, z] of sp(14, .2, 1.2, 4)) FLOWERS(b, x, z, R); for (const [x, z] of sp(10, .3, 1.2, 4)) BUSH(b, x, z, R, '#5aa83a'); }
    if (BIO === 'desert' || BIO === 'desert2') { for (const [x, z] of sp(BIO === 'desert' ? 10 : 6, .4, 1.3, 7)) { prop(palmM, G0(x, z, 0, R() * 6, .9 + R() * .3)); solid(x, z, .6); }
      if (BIO === 'desert2') for (const [x, z] of sp(14, .3, 1.3, 6)) { prop(cactusM, G0(x, z, 0, R() * 6, .8 + R() * .5)); solid(x, z, .9); }
      for (const [x, z] of sp(10, .2, 1.3, 5)) rocky(b, x, z, .8 + R(), '#c8a868'); }
    if (BIO === 'savanna') { for (const [x, z] of sp(12, .3, 1.3, 9)) { prop(acaciaM, G0(x, z, 0, R() * 6, .9 + R() * .4)); solid(x, z, .6); } for (const [x, z] of sp(30, .1, 1.3, 3)) BUSH(b, x, z, R, '#b8a04a'); }
    if (BIO === 'blossom') { for (const [x, z] of sp(16, .4, 1.3, 6)) { prop(blossomM, G0(x, z, 0, R() * 6, .9 + R() * .4)); solid(x, z, .6); } }
    if (BIO === 'bamboo') { for (const [x, z] of sp(16, .3, 1.3, 6)) { prop(bambooM, G0(x, z, 0, R() * 6)); solid(x, z, 1.2); } }
    if (BIO === 'warm') { for (const [x, z] of sp(10, .4, 1.3, 7)) { prop(palmM, G0(x, z, 0, R() * 6)); solid(x, z, .6); } for (const [x, z] of sp(12, .2, 1.2, 4)) FLOWERS(b, x, z, R); }
    if (BIO === 'pine') { for (const [x, z] of sp(24, .35, 1.35, 6)) { prop(R() < .7 ? pineM : mapleM, G0(x, z, 0, R() * 6, .9 + R() * .5)); solid(x, z, .8); } for (const [x, z] of sp(3, .75, 1.2, 25)) prop(mountainM, G0(x, z, -1, R() * 6, 1.2)); }
    if (BIO === 'coffee') { for (const [x, z] of sp(24, .2, 1.2, 4)) { prop(coffeeM, G0(x, z, 0, R() * 6)); solid(x, z, .8); } for (const [x, z] of sp(6, .5, 1.2, 8)) { prop(jungleM, G0(x, z, 0, R() * 6, .7)); solid(x, z, .6); } }
    if (BIO === 'andes') { for (const [x, z] of sp(4, .75, 1.25, 22)) prop(mountainM, G0(x, z, -1, R() * 6, 1 + R() * .5)); for (const [x, z] of sp(10, .2, 1.2, 4)) rocky(b, x, z, .7 + R(), '#8a8478'); for (const [x, z] of sp(10, .2, 1.2, 4)) BUSH(b, x, z, R, '#8aa84a'); }
    if (BIO === 'jungle') { for (const [x, z] of sp(26, .35, 1.35, 6)) { prop(jungleM, G0(x, z, 0, R() * 6, .8 + R() * .5)); solid(x, z, .7); } for (const [x, z] of sp(20, .1, 1.2, 3)) BUSH(b, x, z, R, '#2f8a3a'); }
    if (BIO === 'outback') { for (const [x, z] of sp(12, .3, 1.3, 7)) { prop(gumM, G0(x, z, 0, R() * 6, .9 + R() * .4)); solid(x, z, .6); } for (const [x, z] of sp(14, .2, 1.3, 5)) rocky(b, x, z, .6 + R(), '#b8582a'); for (const [x, z] of sp(5, .3, .8, 10)) bouncer(x, z, 1.6, 26, 'spring'); }
    if (BIO === 'hills') { for (const [x, z] of sp(10, .3, 1.3, 6)) { TREE(b, x, z, R, '#3f9a3a'); solid(x, z, .8); } for (const [x, z] of sp(2, .8, 1.2, 25)) prop(mountainM, G0(x, z, -1, R() * 6, 1)); }
    if (BIO === 'ice') { for (const [x, z] of sp(12, .3, 1.3, 9)) { const s = 2 + R() * 2.5; b.add(G.sphere(18, 10), T(x, gh(x, z) + s * .3, z, 0, 0, 0, s, s * .8, s), ['#e6f2ff', '#d6eaff', '#ffffff'][k3(R)], 6); solid(x, z, s * .9); } }
  });
  Z.homePos = atG(Z.home[0], Z.home[1]); Z.airPos = atG(Z.air[0], Z.air[1]); Z.dockPos = atG(Z.dock[0], Z.dock[1], .3);
  Z.secret = sp(1, .85, 1.15, 6)[0] || [cx, cz - r * .9];
  Z.quests = (QUESTS[Z.id] || []).map((q, qi) => {
    const Q = { ...q, qi, items: [] };
    if (q.type === 'collect' || q.type === 'find' || q.type === 'visit' || q.type === 'compass') {
      let ns;
      if (q.type === 'compass') { const a = q.dir * TAU / 8, d = r * 1.0; let x = cx + Math.sin(a) * d, z = cz - Math.cos(a) * d;
        if (Z.id === 'australia' && Z.westRock) [x, z] = Z.westRock; if (Z.id === 'antarctica' && Z.eastStation) [x, z] = Z.eastStation;
        for (let t = 0; t < 20 && !isLand(x, z); t++) { x = lerp(x, cx, .1); z = lerp(z, cz, .1); } ns = [[x, z]]; }
      else if (q.type === 'find' && LAND_AT[Z.id]) { const [x, z, lr] = LAND_AT[Z.id], a = Math.atan2(Z.home[1] - z, Z.home[0] - x); ns = [[x + Math.cos(a) * (lr + 4), z + Math.sin(a) * (lr + 4)]]; }
      if (!ns || !ns.length) ns = q.far && Z.far ? Array.from({ length: q.need }, (_, i) => [Z.far[0] + Math.cos(i * 1.6) * 9, Z.far[1] + Math.sin(i * 1.6) * 9]) : q.type === 'visit' ? sp(q.need, .2, .7, 8) : sp(q.need, q.far ? .7 : .2, q.far ? 1.1 : .95, 6);
      for (let i = 0; i < q.need; i++) { const [x, z] = ns[i % ns.length]; Q.items.push({ x, z, h: 0, pos: atG(x, z, 0), got: false }); }
    }
    return Q;
  });
}
function k3(R) { return Math.floor(R() * 3); }

/* ---------- things around the world ---------- */
const RW = seeded(777);
const inZone = (x, z, k = 1.35) => ZONES.some(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k);
const seaSpot = (minH = -3) => { for (let t = 0; t < 800; t++) { const x = (RW() - .5) * (HALF * 2 - 120), z = (RW() - .5) * (HALF * 2 - 120); if (gh(x, z) < minH && !inZone(x, z, 1.8)) return [x, z]; } return [0, 300]; };
const landSpot = () => { for (let t = 0; t < 800; t++) { const x = (RW() - .5) * (HALF * 2 - 80), z = (RW() - .5) * (HALF * 2 - 80); if (gh(x, z) > 1 && gh(x, z) < 6 && !inZone(x, z, 1.6)) return [x, z]; } return [0, -250]; };
const STARS = [], SHEEP = [], ROCKS = [], CHESTS = [], RINGS = [], SCHOOLS = [], AIRS = [], CLOUDS = [], GULLS = [];
// star trails from Belgium to every free country, high in the sky where the balloon flies
ZONES.slice(1, 7).forEach((Z, k) => { const a = [ZONES[0].c[0], 0, ZONES[0].c[1]], b = [Z.c[0], 0, Z.c[1]];
  for (let i = 3; i <= 14; i++) { const q = mix3(a, b, i / 17); STARS.push({ p: [q[0], 26 + Math.sin(i * .8) * 3, q[2]], got: 0 }); } });
// lost suitcases floating on little clouds above the sea
for (let k = 0; k < 14; k++) { const [x, z] = seaSpot(); SHEEP.push({ id: k, p: [x, 18 + RW() * 22, z], ph: RW() * TAU }); }
// treasure: souvenir boxes on land between the countries
for (let k = 0; k < 12; k++) { const [x, z] = landSpot(); CHESTS.push({ id: k, x, z, p: atG(x, z), yaw: RW() * 6 }); }
// golden rings in the sky to fly through
for (let k = 0; k < 18; k++) { const [x, z] = seaSpot(-1); RINGS.push({ p: [x, 22 + RW() * 30, z], yaw: RW() * TAU, t: 0 }); }
for (let k = 0; k < 26; k++) { const [x, z] = k % 2 ? seaSpot(-1) : landSpot(); CLOUDS.push({ p: [x, 55 + RW() * 30, z], s: .8 + RW() * 1.4, ph: RW() * 9 }); }
for (let k = 0; k < 10; k++) { const [x, z] = seaSpot(); GULLS.push({ c: [x, 12 + RW() * 10, z], r: 8 + RW() * 10, ph: RW() * 9 }); }
const edgeM = mk(b => {});
