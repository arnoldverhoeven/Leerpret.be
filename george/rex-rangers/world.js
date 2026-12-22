'use strict';
/* Rex Rangers: Educational Game — Dino Islands: a big toy archipelago with 14 dinosaur places to visit.
   North is up on the map (-z). The four places on Ranger Island are free; the wildest places are part of the full game. */
const SUN = V.norm([.4, .85, .3]);
const WORLD_R = 640, SURF = 95, HALF = 600, SEA = -9;
// c: position on the map (x = east, z = south)
const ZONES = [
  { id: 'camp', name: 'Ranger Camp', cont: 'Ranger Island', c: [0, 40], r: 52, h: 2.4, free: true, ground: '#8cc46a' },
  { id: 'fern', name: 'Fern Forest', cont: 'Jurassic', c: [-118, -52], r: 50, h: 2.4, free: true, ground: '#4fae4a' },
  { id: 'desert', name: 'Red Rock Desert', cont: 'Triassic', c: [122, -48], r: 48, h: 2.2, free: true, ground: '#e3b47a' },
  { id: 'eggbeach', name: 'Egg Beach', cont: 'Cretaceous', c: [18, 168], r: 44, h: 2.2, free: true, ground: '#d9d88a' },
  { id: 'volcano', name: 'T-Rex Volcano', cont: 'Cretaceous', c: [360, -150], r: 58, h: 2.6, ground: '#6a5650' },
  { id: 'canyon', name: 'Raptor Canyon', cont: 'Cretaceous', c: [330, 150], r: 52, h: 2.4, ground: '#d98f55' },
  { id: 'lake', name: 'Long Neck Lake', cont: 'Jurassic', c: [-330, 150], r: 58, h: 2.4, ground: '#5fbf5a' },
  { id: 'plains', name: 'Three Horn Plains', cont: 'Cretaceous', c: [-120, 360], r: 54, h: 2.2, ground: '#bfcf6a' },
  { id: 'swamp', name: 'Spino Swamp', cont: 'Cretaceous', c: [-370, -120], r: 54, h: 2.0, ground: '#5f8a4a' },
  { id: 'cliffs', name: 'Pterosaur Peaks', cont: 'Jurassic', c: [-215, -300], r: 50, h: 2.8, ground: '#8fbf6a' },
  { id: 'bay', name: 'Turtle Bay', cont: 'Cretaceous', c: [200, 400], r: 46, h: 2.0, ground: '#eedca0' },
  { id: 'rocks', name: 'Boulder Garden', cont: 'Cretaceous', c: [470, 330], r: 44, h: 2.4, ground: '#c9b98a' },
  { id: 'honk', name: 'Honk Valley', cont: 'Cretaceous', c: [-450, 370], r: 46, h: 2.4, ground: '#8fd06a' },
  { id: 'ice', name: 'Mammoth Glacier', cont: 'Ice Age', c: [70, -440], r: 58, h: 2.6, ground: '#eef4ff', slippy: true }
];
for (const Z of ZONES) Z.who = Z.id;
const PL = ZONES;
// land outside the places: blobs that join neighbours into islands [x, z, r]
const LAND = [
  // Ranger Island (the free heart of the map)
  [0, 0, 80], [-60, -40, 60], [60, -40, 60], [0, 100, 60], [-50, 70, 45], [50, 80, 45], [10, 140, 45],
  // west: swamp and lake
  [-300, -60, 60], [-420, -40, 50], [-300, 60, 50], [-400, 220, 55], [-260, 230, 45], [-230, 110, 35],
  // north-west: the peaks
  [-160, -250, 50], [-280, -330, 50], [-210, -390, 40],
  // north: the glacier
  [-20, -430, 70], [160, -420, 70], [70, -520, 60], [220, -480, 40],
  // east: the volcano
  [280, -120, 55], [430, -170, 55], [380, -60, 40], [440, -260, 35],
  // south-east: canyon, bay and boulders
  [260, 160, 50], [400, 120, 50], [390, 260, 45], [500, 380, 40], [270, 380, 45], [150, 450, 35],
  // south-west: plains and Honk Valley
  [-40, 340, 50], [-200, 400, 50], [-330, 370, 45], [-520, 330, 40], [-450, 450, 40]
];
const LAKES = [[-318, 128, 17]];
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const zoneW = (Z, x, z) => sstep(Z.r * 1.5, Z.r * .95, Math.hypot(x - Z.c[0], z - Z.c[1]));
const MOUNTS = [[300, -230, 34, 30], [450, -100, 26, 22], [-120, -300, 28, 26], [-300, -360, 26, 30], [-190, -400, 22, 20], [-40, -510, 34, 26], [210, -520, 30, 24],
  [440, 180, 22, 18], [-480, -20, 22, 16], [-560, 330, 22, 18], [-30, -120, 16, 9]];
function landAmt(x, z) {
  let m = 0; const wob = Math.sin(x * .05 + Math.sin(z * .04) * 2) * 6 + Math.sin(z * .07 + x * .02) * 4;
  for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]); m = Math.max(m, 1 - (d - wob) / (Z.r * 1.55)); }
  for (const [lx, lz, r] of LAND) { const d = Math.hypot(x - lx, z - lz); m = Math.max(m, 1 - (d - wob) / r); }
  return m; // > 0 is land
}
// rivers carved into the land (the sea water fills them)
const RIVERS = (() => { const Zb = id => ZONES.find(Z => Z.id === id), out = [];
  const add = (id, f, w) => { const Z = Zb(id), pts = []; for (let k = 0; k <= 40; k++) pts.push(f(Z.c[0], Z.c[1], Z.r, k / 40)); out.push({ id, pts, w }); };
  add('swamp', (cx, cz, r, t) => [cx - r * 1.6 + t * r * 3.2, cz - r * .55 + Math.sin(t * 4) * 7], 6.5);   // the lazy fishing river
  add('fern', (cx, cz, r, t) => [cx + r * .85 + Math.sin(t * 3.4) * 4, cz - r * 1.5 + t * r * 2.6], 3.2);   // a little forest stream
  for (const R of out) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of R.pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } R.box = [a - 20, b + 20, c - 20, d + 20]; }
  return out; })();
function riverD(R, x, z) { let best = 1e9, bt = 0; const P = R.pts;
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bt = (i + t) / (P.length - 1); } }
  return [best, bt]; }
const riverAt = (R, t) => { const P = R.pts, f = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; };
function gh(x, z) { return carve(x, z, gh0(x, z)); }
function carve(x, z, h) {
  for (const R of RIVERS) { const [a, b, c, d] = R.box; if (x < a || x > b || z < c || z > d) continue;
    const [dd] = riverD(R, x, z); const ww = 5; if (dd < R.w + ww) { const bed = -2.4, k = sstep(R.w + ww, R.w - 1.5, dd); h = lerp(h, Math.min(h, bed), k); } }
  for (const [lx, lz, lr] of LAKES) { const d = Math.hypot(x - lx, z - lz); if (d < lr + 6) h = lerp(h, Math.min(h, -2.6), sstep(lr + 5, lr - 2, d)); }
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

/* ---------- the land itself ---------- */
const COLD_Z = -375; // north of this line everything is snowy (Mammoth Glacier)
const terrainM = (() => {
  const S = 4, N = Math.round(HALF * 2 / S), o = -HALF, v = [], idx = [];
  const grass = lin('#7ab65a'), sand = lin('#f0dca0'), sea = lin('#2a7a9a'), snow = lin('#f4f8ff'), rock = lin('#8a7e72'), zc = ZONES.map(Z => lin(Z.ground));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = o + i * S, z = o + j * S, y = gh(x, z), n = gn(x, z);
    let c = y < -.2 ? sea.map((q, m) => lerp(q, sand[m], sstep(-6, -.2, y))) : y < 1.1 ? sand.slice() : grass.slice();
    if (y > -.2 && y < 1.9) c = c.map((q, m) => lerp(sand[m], q, sstep(.9, 1.9, y)));
    const cold = sstep(COLD_Z + 30, COLD_Z - 20, z); if (y > 0) c = c.map((q, m) => lerp(q, snow[m], cold));
    if (y > 7) c = c.map((q, m) => lerp(q, rock[m], sstep(7, 12, y))); if (y > 18) c = c.map((q, m) => lerp(q, snow[m], sstep(18, 24, y) * (z < -200 ? 1 : .3)));
    ZONES.forEach((Z, k) => { const w = zoneW(Z, x, z); if (w > 0.001) c = c.map((q, m) => lerp(q, zc[k][m], w)); });
    const nz = .9 + .2 * Math.sin(x * .31 + Math.sin(z * .27) * 2) * Math.sin(z * .23); c = c.map(q => q * nz);
    v.push(x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], y > .5 ? 1 : 2, 0, 0);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return E.mesh(v, idx);
})();
const seaM = mk(b => { b.add(G.rbox(1, 1, 1, 0), T(0, -.5, 0, 0, 0, 0, HALF * 2.6, .02, HALF * 2.6), '#38a6d6', 5); });

const spotsIn = (Z, count, f0, f1, gap = 5) => {
  const R = Z.rr, out = []; let tries = 0;
  while (out.length < count && tries++ < 5000) {
    const a = R() * TAU, d = Z.r * (f0 + R() * (f1 - f0)), x = Z.c[0] + Math.cos(a) * d, z = Z.c[1] + Math.sin(a) * d;
    const relax = tries > 3500 ? .4 : tries > 2000 ? .7 : 1; // a crowded place: squeeze a little
    if (!isLand(x, z) || Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < (gap + (u[2] || 0)) * relax)) continue;
    out.push([x, z]); Z.used.push([x, z]);
  }
  return out;
};

/* ---------- dinosaur facts for the quizzes ----------
   len in metres, wt in tonnes, mya = million years ago */
const DINO = {
  camp: { em: '🏕️', dino: 'Professor Pip', animal: 'owlet', eats: 'mice and berries', era: 'today', len: 0.4 },
  fern: { em: '🌿', dino: 'Stegosaurus', animal: 'baby stego', eats: 'plants', era: 'Jurassic', len: 9, wt: 5, mya: 150, call: 'Stomp stomp!' },
  desert: { em: '🏜️', dino: 'Coelophysis', animal: 'little runner', eats: 'meat', era: 'Triassic', len: 3, wt: 0.03, mya: 215, call: 'Zoom zoom!' },
  eggbeach: { em: '🥚', dino: 'Maiasaura', animal: 'hatchling', eats: 'plants', era: 'Cretaceous', len: 9, wt: 3, mya: 77, call: 'Mama loves you!' },
  volcano: { em: '🌋', dino: 'T-Rex', animal: 'baby T-Rex', eats: 'meat', era: 'Cretaceous', len: 12, wt: 8, mya: 67, call: 'ROOOAR!' },
  canyon: { em: '🪶', dino: 'Velociraptor', animal: 'raptor chick', eats: 'meat', era: 'Cretaceous', len: 2, wt: 0.015, mya: 75, call: 'Skree-skree!' },
  lake: { em: '🦕', dino: 'Brachiosaurus', animal: 'baby long-neck', eats: 'plants', era: 'Jurassic', len: 22, wt: 40, mya: 150, call: 'Mmmmwoooo!' },
  plains: { em: '🌾', dino: 'Triceratops', animal: 'baby three-horn', eats: 'plants', era: 'Cretaceous', len: 9, wt: 9, mya: 67, call: 'Hrrumph!' },
  swamp: { em: '🐟', dino: 'Spinosaurus', animal: 'little spino', eats: 'fish', era: 'Cretaceous', len: 15, wt: 7, mya: 97, call: 'Splish splash!' },
  cliffs: { em: '🪽', dino: 'Pteranodon', animal: 'pterosaur chick', eats: 'fish', era: 'Cretaceous', len: 2, wt: 0.03, mya: 85, call: 'Kraa-kraa!' },
  bay: { em: '🐢', dino: 'Archelon', animal: 'baby turtle', eats: 'jellyfish', era: 'Cretaceous', len: 4, wt: 2, mya: 75, call: 'Bloop!' },
  rocks: { em: '🪨', dino: 'Ankylosaurus', animal: 'baby tank', eats: 'plants', era: 'Cretaceous', len: 7, wt: 6, mya: 67, call: 'Bonk bonk!' },
  honk: { em: '🎺', dino: 'Parasaurolophus', animal: 'little honker', eats: 'plants', era: 'Cretaceous', len: 10, wt: 3, mya: 75, call: 'HOOONK!' },
  ice: { em: '🦣', dino: 'Woolly Mammoth', animal: 'baby mammoth', eats: 'grass', era: 'Ice Age', len: 4, wt: 6, mya: 0.01, call: 'Pfrrrrooo!' }
};
const FACT = DINO; // older code calls the fact table FACT
const ZEM = Object.fromEntries(ZONES.map(Z => [Z.id, DINO[Z.id].em]));
const mc = (q, right, wrongs) => ({ q, opts: [right, ...shuffleA(wrongs).slice(0, 3)] });
const shuffleA = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const zoneOf = id => ZONES.find(Z => Z.id === id);
const DINOZ = ZONES.filter(Z => Z.id !== 'camp');
const eatsQ = id => { const d = DINO[id]; return mc(`What did the ${d.dino} eat?`, d.eats, ['plants', 'meat', 'fish', 'pizza', 'ice cream', 'jellyfish'].filter(x => x !== d.eats)); };
const eraQ = id => { const d = DINO[id]; return mc(`When did the ${d.dino} live?`, d.era === 'Ice Age' ? 'in the Ice Age' : `in the ${d.era}`, ['in the Triassic', 'in the Jurassic', 'in the Cretaceous', 'in the Ice Age', 'last summer'].filter(x => !x.includes(d.era))); };
const lenQ = id => { const d = DINO[id]; return { q: `A ${d.dino} was about ${d.len} metres long. George is 1 metre tall. How many Georges in a row is that?`, a: d.len, step: d.len > 10 ? 2 : 1 }; };
const plantQ = id => { const d = DINO[id], meat = d.eats === 'meat' || d.eats === 'fish'; return mc(`Was the ${d.dino} a plant-eater or a meat-eater?`, meat ? 'a meat-eater' : 'a plant-eater', [meat ? 'a plant-eater' : 'a meat-eater', 'a rock-eater', 'a cloud-eater']); };
const GENERAL = [
  () => mc('What do we call a scientist who digs up fossils?', 'a paleontologist', ['a pirate', 'a chef', 'a pilot']),
  () => mc('Dinosaur babies came out of...', 'eggs', ['boxes', 'flowers', 'clouds']),
  () => mc('A fossil is...', 'bones or shells that turned into stone', ['a kind of cookie', 'a dinosaur toy', 'a rock that sings']),
  () => mc('Which time came FIRST?', 'the Triassic', ['the Jurassic', 'the Cretaceous', 'the Ice Age']),
  () => mc('Which time came LAST?', 'the Ice Age', ['the Triassic', 'the Jurassic', 'the Cretaceous']),
  () => mc('Did people live at the same time as T-Rex?', 'no, much later', ['yes, as neighbours', 'yes, as T-Rex riders', 'only on Sundays']),
  () => mc('Birds are the great-great-grandchildren of...', 'dinosaurs', ['fish', 'cows', 'turtles']),
  () => mc('Which one is NOT a dinosaur?', 'a pterosaur (a flying reptile)', ['a T-Rex', 'a Triceratops', 'a Stegosaurus']),
  () => mc('What was the biggest plant-eating group?', 'the long-necks (sauropods)', ['the raptors', 'the mammoths', 'the turtles'])
];
const dinoQ = id => id === 'camp' ? pick(GENERAL)() : pick([eatsQ, eraQ, plantQ, eatsQ])(id);
const geoQ = dinoQ; // older code calls it geoQ
const dirQ = () => mc('If you walk NORTH and turn around, which way do you face?', 'SOUTH', ['EAST', 'WEST', 'NORTH']);

/* ---------- missions ---------- */
// types: collect (find n items), find (one far-away thing), visit (talk to n little friends), compass (walk in a given direction to find it), ride, race
const QUESTS = {
  camp: [
    { title: 'Fossil spill', icon: '🦴', type: 'collect', mesh: 'bone', need: 6, text: n => `Find the fossil bones (${n}/6)`,
      intro: 'Hoo-hoo! My truck hit a bump and 6 fossil bones bounced out! Can you find them all, Ranger?',
      ask() { const k = R_(2, 5); return { q: `A skeleton needs ${6 + k} bones. You found 6. How many are still missing?`, a: k, step: 1 }; } },
    { title: 'Ranger school', icon: '🦉', type: 'visit', need: 3, text: n => `Teach the owlets (${n}/3)`,
      intro: 'My owlets are learning to be Rex Rangers too! Go and help all 3 with their homework.',
      ask() { return pick(GENERAL)(); } },
    { title: 'The runaway map', icon: '🗺️', type: 'compass', mesh: 'map', need: 1, dir: 1, far: true, text: () => 'Pip\'s map blew to the NORTH-EAST',
      intro: 'WHOOSH! The wind took my treasure map to the NORTH-EAST. That\'s between north and east. Use your compass 🧭!',
      ask() { return mc('NORTH-EAST is between...', 'north and east', ['south and west', 'north and west', 'south and east']); } }
  ],
  fern: [
    { title: 'Fern buffet', icon: '🌿', type: 'collect', mesh: 'fern', need: 8, text: n => `Find juicy fern leaves (${n}/8)`,
      intro: 'Stomp stomp! I\'m SO hungry. Can you find 8 juicy fern leaves for my breakfast?',
      ask() { const k = R_(3, 8); return { q: `Steggy eats 8 ferns for breakfast and ${k} for lunch. How many ferns is that?`, a: 8 + k, step: 1 }; } },
    { title: 'Little stegos', icon: '🦕', type: 'visit', need: 4, text: n => `Help the baby stegos (${n}/4)`,
      intro: 'My little ones are learning about dinosaurs. Can you help all 4 of them?',
      ask() { return pick([() => eatsQ('fern'), () => eraQ('fern'), () => mc('A Stegosaurus has big plates on its...', 'back', ['nose', 'feet', 'ears']), () => mc('The spikes on a Stegosaurus tail are called a...', 'thagomizer', ['toothbrush', 'thingamajig', 'tail-hat'])])(); } },
    { title: 'The lost plate', icon: '🔶', type: 'compass', mesh: 'plate', need: 1, dir: 6, far: true, text: () => 'Steggy\'s back plate rolled WEST',
      intro: 'Oh no! I sneezed and one of my back plates rolled away to the WEST! Use your compass 🧭!',
      ask() { const k = R_(14, 19); return { q: `Steggy has ${k} plates. One fell off. How many are still on her back?`, a: k - 1, step: 1 }; } }
  ],
  desert: [
    { title: 'Dust dash', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab the stars! (${n}/10)`,
      intro: 'Zoom zoom! I\'m the fastest dino in the desert! Can you grab 10 stars before the sand timer runs out?',
      ask() { return mc('The Triassic was...', 'the first time of the dinosaurs', ['the last time of the dinosaurs', 'a kind of sandwich', 'last week']); } },
    { title: 'Mystery tracks', icon: '🐾', type: 'collect', mesh: 'track', need: 6, text: n => `Find the dino footprints (${n}/6)`,
      intro: 'Somebody walked through my desert! Find 6 footprints and we\'ll find out who it was.',
      ask() { const k = R_(2, 5); return { q: `A dino takes ${k} big steps and leaves 2 footprints each step. How many footprints?`, a: k * 2, step: 2 }; } },
    { title: 'Speedy babies', icon: '💨', type: 'visit', need: 3, text: n => `Catch up with the little runners (${n}/3)`,
      intro: 'My babies are just as fast as me! Catch all 3 and answer their questions.',
      ask() { return pick([() => eraQ('desert'), () => plantQ('desert'), () => mc('Coelophysis was small and very...', 'fast', ['slow', 'sleepy', 'square'])])(); } }
  ],
  eggbeach: [
    { title: 'Egg-cellent rescue', icon: '🥚', type: 'collect', mesh: 'egg', need: 8, text: n => `Find the rolling eggs (${n}/8)`,
      intro: 'Help! A big wave rolled my 8 eggs out of the nest! Please bring them back before they hatch!',
      ask() { const k = R_(2, 5); return { q: `There are ${k} nests with 3 eggs in each nest. How many eggs?`, a: k * 3, step: 3 }; } },
    { title: 'Hatch day', icon: '🐣', type: 'visit', need: 4, text: n => `Say hello to the hatchlings (${n}/4)`,
      intro: 'My babies just hatched! They have SO many questions. Can you help them?',
      ask() { return pick([() => mc('Maiasaura means...', 'good mother lizard', ['big tooth lizard', 'egg thief', 'beach dancer']), () => eatsQ('eggbeach'), () => mc('Maiasaura made nests out of...', 'mud and plants', ['ice', 'pizza boxes', 'gold'])])(); } },
    { title: 'Shell sharing', icon: '🐚', type: 'collect', mesh: 'shell', need: 6, far: true, text: n => `Find shiny ammonite shells (${n}/6)`,
      intro: 'My babies want to play with ammonite shells. Find 6 on the far side of the beach!',
      ask() { const k = pick([2, 3]); return { q: `6 shells are shared fairly between ${k} babies. How many shells does each baby get?`, a: 6 / k, step: 1 }; } }
  ],
  volcano: [
    { title: 'Tiny arms, big problem', icon: '🍪', type: 'collect', mesh: 'cookie', need: 6, text: n => `Pick up Rexy's cookies (${n}/6)`,
      intro: 'ROOOAR! ...I mean, hello. I dropped my 6 cookies and my arms are too short to pick them up. Can you help?',
      ask() { return { q: 'A T-Rex has 2 fingers on each hand. How many fingers on 2 hands?', a: 4, step: 1 }; } },
    { title: 'Lava run', icon: '🌋', type: 'race', need: 10, time: 70, text: n => `Grab the stars before it erupts! (${n}/10)`,
      intro: 'The volcano is grumbling! Grab 10 stars before the next big BOOM! Ready?',
      ask() { return lenQ('volcano'); } },
    { title: 'Baby rexes', icon: '🦖', type: 'visit', need: 4, text: n => `Help the baby T-Rexes (${n}/4)`,
      intro: 'My babies want to be as smart as you. Can you help all 4?',
      ask() { return pick([() => mc('A T-Rex tooth was as big as a...', 'banana', ['grain of rice', 'school bus', 'pencil tip']), () => eraQ('volcano'), () => plantQ('volcano'), () => mc('Tyrannosaurus rex means...', 'king of the tyrant lizards', ['little cute lizard', 'banana eater', 'happy tooth'])])(); } }
  ],
  canyon: [
    { title: 'Raptor race', icon: '🏁', type: 'race', need: 10, time: 60, text: n => `Beat Rapto! (${n}/10)`,
      intro: 'Skree! Think you\'re faster than a raptor? Grab 10 stars in one minute!',
      ask() { return mc('Velociraptor was about as big as a...', 'turkey', ['house', 'mouse', 'whale']); } },
    { title: 'Fabulous feathers', icon: '🪶', type: 'collect', mesh: 'feather', need: 6, text: n => `Find Rapto's feathers (${n}/6)`,
      intro: 'Raptors had FEATHERS, did you know? I lost 6 of my best ones doing a cartwheel. Find them!',
      ask() { const k = R_(3, 6); return { q: `${k} raptors each lose 2 feathers. How many feathers is that?`, a: k * 2, step: 2 }; } },
    { title: 'The shiny claw', icon: '✨', type: 'compass', mesh: 'claw', need: 1, dir: 4, far: true, text: () => 'Rapto\'s golden claw is SOUTH',
      intro: 'My golden toe-claw trophy fell into the canyon to the SOUTH! Use your compass 🧭 to find it!',
      ask() { return mc('If the sun rises in the EAST, where does it go down?', 'WEST', ['NORTH', 'SOUTH', 'EAST']); } }
  ],
  lake: [
    { title: 'Long neck ride', icon: '🦕', type: 'ride', need: 1, text: () => 'Ride on Bruno\'s back all around the lake!',
      intro: 'Mmmwooo! My big brother Bruno gives the BEST rides. Climb on his back and go all the way around the lake!',
      ask() { return mc('A Brachiosaurus was as tall as...', 'a 4-storey building', ['a chair', 'a dog', 'a lamp post']); } },
    { title: 'Treetop snacks', icon: '🍃', type: 'collect', mesh: 'leaf', need: 8, text: n => `Find treetop leaves (${n}/8)`,
      intro: 'I eat leaves ALL day long. Can you find 8 extra big ones for me?',
      ask() { const k = R_(2, 5); return { q: `Bella eats 5 baskets of leaves every hour. How many baskets in ${k} hours?`, a: k * 5, step: 5 }; } },
    { title: 'Little long-necks', icon: '🦒', type: 'visit', need: 3, text: n => `Help the baby long-necks (${n}/3)`,
      intro: 'My babies have long necks and long questions! Go help them.',
      ask() { return pick([() => eatsQ('lake'), () => eraQ('lake'), () => lenQ('lake')])(); } }
  ],
  plains: [
    { title: 'Flower crowns', icon: '🌼', type: 'collect', mesh: 'flower', need: 8, text: n => `Pick flowers for Trixie (${n}/8)`,
      intro: 'Hrrumph! I want to make a flower crown for my big frill. Can you pick 8 flowers?',
      ask() { const k = R_(2, 5); return { q: `Every Triceratops has 3 horns. How many horns do ${k} Triceratops have?`, a: k * 3, step: 3 }; } },
    { title: 'Horn school', icon: '🦏', type: 'visit', need: 4, text: n => `Help the baby three-horns (${n}/4)`,
      intro: 'My babies are learning about their horns. Help all 4 of them!',
      ask() { return pick([() => mc('"Tri" in Triceratops means...', 'three', ['two', 'ten', 'tree']), () => eatsQ('plains'), () => eraQ('plains'), () => mc('The big shield on a Triceratops head is called a...', 'frill', ['hat', 'wing', 'fin'])])(); } },
    { title: 'Ring toss', icon: '⭕', type: 'compass', mesh: 'ring', need: 1, dir: 2, far: true, text: () => 'Trixie\'s ring rolled EAST',
      intro: 'I was playing ring toss with my horns and the ring rolled away to the EAST! Use your compass 🧭!',
      ask() { return mc('EAST is the opposite of...', 'WEST', ['NORTH', 'SOUTH', 'EAST']); } }
  ],
  swamp: [
    { title: 'Fishing trip', icon: '🐟', type: 'collect', mesh: 'fish', need: 8, text: n => `Catch fish for Spike (${n}/8)`,
      intro: 'Splish splash! The fish jumped out of my bucket. Can you find 8 fish for my dinner?',
      ask() { const k = R_(2, 5); return { q: `Spike catches 4 fish every hour. How many fish in ${k} hours?`, a: k * 4, step: 4 }; } },
    { title: 'Swim school', icon: '🏊', type: 'visit', need: 3, text: n => `Help the little spinos (${n}/3)`,
      intro: 'My babies are learning to swim AND to think. Help all 3!',
      ask() { return pick([() => eatsQ('swamp'), () => mc('Spinosaurus had a big sail on its...', 'back', ['nose', 'tail tip', 'belly']), () => lenQ('swamp')])(); } },
    { title: 'The lost fishing rod', icon: '🎣', type: 'find', mesh: 'rod', need: 1, far: true, text: () => 'Find Spike\'s fishing rod at the old tree',
      intro: 'I left my lucky fishing rod at the giant old tree. Can you get it for me?',
      ask() { return mc('Spinosaurus was really good at...', 'swimming and fishing', ['flying', 'knitting', 'skiing']); } }
  ],
  cliffs: [
    { title: 'Sun hats', icon: '👒', type: 'collect', mesh: 'hat', need: 6, text: n => `Find Petra's sun hats (${n}/6)`,
      intro: 'Kraa! The wind blew my 6 sun hats off the cliffs! Can you find them?',
      ask() { const k = R_(3, 9); return { q: `Petra has ${k + 6} hats. The wind blows ${k} away. How many are left?`, a: 6, step: 1 }; } },
    { title: 'Cliff dash', icon: '🏁', type: 'race', need: 10, time: 80, text: n => `Grab the stars! (${n}/10)`,
      intro: 'I fly, you run! Grab 10 stars on the peaks before the time runs out!',
      ask() { return mc('Pteranodons flew with wings made of...', 'skin', ['feathers', 'paper', 'leaves']); } },
    { title: 'Chirpy chicks', icon: '🐥', type: 'visit', need: 3, text: n => `Help the pterosaur chicks (${n}/3)`,
      intro: 'My chicks want to learn before their first flight. Help all 3!',
      ask() { return pick([() => mc('Was a Pteranodon a dinosaur?', 'no, a flying reptile', ['yes, a swimming dinosaur', 'no, a bird', 'no, a plane']), () => eatsQ('cliffs'), () => eraQ('cliffs')])(); } }
  ],
  bay: [
    { title: 'Ammonite hunt', icon: '🐚', type: 'collect', mesh: 'shell', need: 8, text: n => `Find ammonite shells (${n}/8)`,
      intro: 'Bloop! I collect ammonite shells. A storm scattered 8 of them. Can you find them?',
      ask() { const k = R_(10, 20); return { q: `Shelly has ${k} shells and finds 8 more. How many shells now?`, a: k + 8, step: 1 }; } },
    { title: 'Turtle tots', icon: '🐢', type: 'visit', need: 4, text: n => `Help the baby turtles (${n}/4)`,
      intro: 'My babies are off to the sea soon. Can you teach them something first?',
      ask() { return pick([() => mc('Archelon was a giant sea...', 'turtle', ['cat', 'tree', 'shark']), () => mc('Mosasaurus lived in the...', 'sea', ['desert', 'sky', 'volcano']), () => eatsQ('bay'), () => lenQ('bay')])(); } },
    { title: 'Message in a bottle', icon: '🍾', type: 'compass', mesh: 'bottle', need: 1, dir: 6, far: true, text: () => 'A bottle washed up in the WEST',
      intro: 'A bottle with a message washed up somewhere to the WEST! Use your compass 🧭 and bring it to me!',
      ask() { return mc('If you face NORTH, WEST is on your...', 'left', ['right', 'back', 'nose']); } }
  ],
  rocks: [
    { title: 'Crystal smash', icon: '💎', type: 'collect', mesh: 'crystal', need: 6, text: n => `Find the crystals (${n}/6)`,
      intro: 'BONK! I smashed a rock with my tail club and 6 crystals flew out! Can you collect them?',
      ask() { const k = R_(2, 5); return { q: `Tank smashes ${k} rocks. Each rock breaks into 3 pieces. How many pieces?`, a: k * 3, step: 3 }; } },
    { title: 'The drum', icon: '🥁', type: 'find', mesh: 'drum', need: 1, far: true, text: () => 'Get Tank\'s drum at the giant boulder',
      intro: 'I play the drums with my tail! I left my drum at the giant boulder. Can you get it?',
      ask() { return mc('Ankylosaurus had a big club on its...', 'tail', ['head', 'nose', 'foot']); } },
    { title: 'Tiny tanks', icon: '🛡️', type: 'visit', need: 3, text: n => `Help the baby tanks (${n}/3)`,
      intro: 'My babies are covered in armour, but they still need your help!',
      ask() { return pick([() => eatsQ('rocks'), () => eraQ('rocks'), () => mc('Why did Ankylosaurus have armour?', 'to stay safe from T-Rex', ['to look pretty', 'to swim faster', 'to stay warm'])])(); } }
  ],
  honk: [
    { title: 'Lost notes', icon: '🎵', type: 'collect', mesh: 'note', need: 8, text: n => `Find the music notes (${n}/8)`,
      intro: 'HOOONK! My song notes flew out of my crest! Find all 8 so I can sing again!',
      ask() { const s = pick([2, 5, 10]), a = R_(1, 4) * s; return { q: `Count on: ${a}, ${a + s}, ${a + s * 2}, ... What comes next?`, a: a + s * 3, step: s }; } },
    { title: 'The choir', icon: '🎶', type: 'visit', need: 4, text: n => `Help the little honkers (${n}/4)`,
      intro: 'My choir needs help with their homework before the big concert!',
      ask() { return pick([() => mc('Parasaurolophus used its crest to...', 'honk loudly', ['drink water', 'catch fish', 'dig holes']), () => eatsQ('honk'), () => eraQ('honk')])(); } },
    { title: 'Conga race', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab the stars! (${n}/10)`,
      intro: 'Let\'s dance! Grab 10 stars before the song ends!',
      ask() { return { q: 'A song has 4 beats in every bar. How many beats in 5 bars?', a: 20, step: 4 }; } }
  ],
  ice: [
    { title: 'Snowball fight', icon: '❄️', type: 'collect', mesh: 'snowball', need: 6, text: n => `Find snowballs (${n}/6)`,
      intro: 'Pfrrrooo! Let\'s have a snowball fight! First find 6 snowballs!',
      ask() { const k = R_(7, 12); return { q: `Woolly has ${k} snowballs and throws 6. How many are left?`, a: k - 6, step: 1 }; } },
    { title: 'Woolly babies', icon: '🦣', type: 'visit', need: 3, text: n => `Help the baby mammoths (${n}/3)`,
      intro: 'My babies want to know about the Ice Age. Can you help them?',
      ask() { return pick([() => mc('Did mammoths live with the dinosaurs?', 'no, much later', ['yes, as best friends', 'yes, in the sea', 'only in summer']), () => mc('Mammoths stayed warm with...', 'long thick hair', ['umbrellas', 'sunglasses', 'feathers']), () => eatsQ('ice')])(); } },
    { title: 'Frosty earmuffs', icon: '🎧', type: 'compass', mesh: 'earmuffs', need: 1, dir: 0, far: true, text: () => 'Woolly\'s earmuffs are NORTH',
      intro: 'Brrr! My earmuffs blew away to the NORTH. Use your compass 🧭 to find them!',
      ask() { return mc('On a map, NORTH is usually...', 'at the top', ['at the bottom', 'on the left', 'on the right']); } }
  ]
};

/* ---------- building every place ---------- */
const TREE = (b, x, z, R, col = '#4f9a3a', s = 1) => { const m = G0(x, z, 0, R() * 6, s); b.add(G.cyl(.3, .22, 2.2, 8), X(m, T(0, 1.1, 0)), '#7a5a3a', 8); for (let k = 0; k < 3; k++) b.add(G.sphere(12, 8), X(m, T(Math.cos(k * 2.1) * .5, 3 + k * .3, Math.sin(k * 2.1) * .5, 0, 0, 0, 1.4)), col, 3); };
const BUSH = (b, x, z, R, col) => b.add(G.sphere(12, 8), X(G0(x, z, .3, R() * 6), T(0, 0, 0, 0, 0, 0, 1.1, .8, 1.1)), col, 3);
const FLOWERS = (b, x, z, R) => { for (let k = 0; k < 5; k++) { const a = R() * TAU, d = R() * 1.5; b.add(G.sphere(8, 5), G0(x + Math.cos(a) * d, z + Math.sin(a) * d, .25, 0, .18), ['#ff5fa8', '#ffd21f', '#ffffff', '#b46bff'][k % 4], 5); } };
const rocky = (b, x, z, s, col) => b.add(rockGeo(x * 9 + z), G0(x, z, s * .3, x, s), col, 8);
const FERNS = (b, x, z, R, s = 1, col = '#3f9a3a') => { const m = G0(x, z, 0, R() * 6, s); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; b.add(G.sphere(10, 6), X(m, T(Math.cos(a) * .6, .55, Math.sin(a) * .6, Math.sin(a) * .7, 0, -Math.cos(a) * .7, .22, .08, .9)), col, 3); } };
const BIOME = { camp: 'park', fern: 'ferns', desert: 'redrock', eggbeach: 'beach', volcano: 'ash', canyon: 'canyon', lake: 'conifer', plains: 'plains', swamp: 'swamp', cliffs: 'peaks', bay: 'tropic', rocks: 'boulders', honk: 'meadow', ice: 'ice' };
const LAND_AT = {}; // where each landmark stands
for (const Z of ZONES) {
  const [cx, cz] = Z.c, r = Z.r, R = Z.rr = seeded(r * 977 + cx * 13 + cz);
  Z.home = [cx, cz + r * .1];
  Z.dock = [cx - r * .55, cz + r * .45];
  Z.air = [cx + r * .5, cz + r * .45];
  Z.used = [Z.home, Z.dock, Z.air, [cx, cz]];
  Z.solids = []; Z.bounce = []; Z.hot = []; Z.anim = []; Z.tiles = []; Z.props = [];
  const prop = (mesh, m, o) => Z.props.push({ mesh, m, o });
  const solid = (x, z, rad, off = 0) => { Z.solids.push({ c: atG(x, z, off), r: rad }); Z.used.push([x, z, rad + 1.5]); };
  const bouncer = (x, z, rad, pow, kind) => Z.bounce.push({ x, z, c: atG(x, z), r: rad, pow, kind, t: 9 });
  const sp = (n, f0 = .15, f1 = 1, gap = 5) => spotsIn(Z, n, f0, f1, gap);
  const herd = (who, n, s, rad = .5) => { for (let k = 0; k < n; k++) Z.anim.push({ k: 'herd', who, x: cx + Math.cos(k * 2.1 + 1) * r * rad, z: cz + Math.sin(k * 2.1 + 1) * r * rad, ph: k * 1.7, s }); };
  Z.mesh = mk(b => {
    // balloon port: a round landing pad with a yellow ring
    const [dx, dz] = Z.dock; b.add(G.cyl(4.5, 4.8, .4, 32), G0(dx, dz, .05), '#f2e6c8', 6); b.add(G.torus(3.8, .16, 0, TAU, 32, 6), X(G0(dx, dz, .27), T(0, 0, 0, Math.PI / 2)), '#7ad04a', 4);
    prop(gasM, G0(Z.air[0], Z.air[1], 0, Math.PI)); solid(Z.air[0], Z.air[1], 1.8);
    prop(signM, G0(cx - r * .2, cz + r * .3, 0, 0)); solid(cx - r * .2, cz + r * .3, .4);
    // the big sights: each one is also a 📸 photo spot with a fun fact
    const L = sp(1, .45, .6, 14)[0] || [cx + r * .5, cz - r * .3], [lx, lz] = L;
    Z.photos = [];
    const snap = (x, z, rad, name, fact, up = 9) => Z.photos.push({ id: Z.id + ':' + Z.photos.length, x, z, rad, name, fact, up });
    const lm = (mesh, x, z, spin, sc, rad, name, fact, up) => { prop(mesh, G0(x, z, 0, spin, sc)); solid(x, z, rad); Z.used.push([x, z]); if (name) snap(x, z, rad, name, fact, up); };
    const mark = (x, z, rad = 6) => { LAND_AT[Z.id] = [x, z, rad]; };
    if (Z.id === 'camp') {
      lm(museumM, cx + 4, cz - r * .55, 0, 1, 9, 'Ranger Museum', 'Museums keep real fossils safe. Scientists clean every bone with tiny brushes, very slowly!', 12); mark(cx + 4, cz - r * .55, 9);
      solid(cx + 4 - 7, cz - r * .55, 6); solid(cx + 4 + 7, cz - r * .55, 6);
      lm(rexSkelM, cx - r * .5, cz - r * .1, .8, 1.15, 4.5, 'T-Rex skeleton', 'A real T-Rex skeleton has about 300 bones. The most complete one ever found is called Sue!', 8);
      solid(cx - r * .5 + Math.sin(.8) * 3.5, cz - r * .1 + Math.cos(.8) * 3.5, 2.5); solid(cx - r * .5 - Math.sin(.8) * 3.5, cz - r * .1 - Math.cos(.8) * 3.5, 2.5);
      lm(towerM2, cx + r * .62, cz - r * .05, .3, 1, 2.6, 'Lookout tower', 'Rangers climb the lookout tower to watch over the whole island with binoculars!', 14);
      for (const [x, z, s] of [[cx - r * .3, cz + r * .55, 0], [cx - r * .15, cz + r * .7, .4], [cx + r * .22, cz + r * .68, -.3]]) { prop(tentM, G0(x, z, 0, s)); solid(x, z, 2.2); }
      prop(jeepM, G0(cx + r * .25, cz - r * .2, 0, 2.2)); solid(cx + r * .25, cz - r * .2, 2.4);
      prop(campfireM, G0(cx - r * .02, cz + r * .45)); Z.anim.push({ k: 'fire', x: cx - r * .02, z: cz + r * .45 }); solid(cx - r * .02, cz + r * .45, 1.2);
      for (const [x, z] of sp(4, .3, .9, 7)) prop(digM, G0(x, z, 0, R() * 6));
    }
    if (Z.id === 'fern') {
      lm(treeFernM, lx, lz, 0, 1.3, 3, 'Giant tree fern', 'Ferns grew on Earth long before the dinosaurs, and you can still find them in forests today!', 10); mark(lx, lz, 3);
      for (let k = 0; k < 5; k++) { const a = k * 1.3, x = lx + Math.cos(a) * 9, z = lz + Math.sin(a) * 9; prop(treeFernM, G0(x, z, 0, a, .8 + (k % 2) * .2)); solid(x, z, 1); }
      const [tx, tz] = sp(1, .4, .8, 14)[0] || [cx - 15, cz + 10]; snap(tx, tz, 4, 'Footprint trail', 'Footprints turned into stone show how dinosaurs walked. Some trails show whole herds walking together!', 3);
      for (let k = 0; k < 8; k++) prop(trackM, G0(tx + k * 2.2 - 8, tz + Math.sin(k) * .8, .06, -Math.PI / 2, 1.2));
      herd('fern', 2, .85, .55);
    }
    if (Z.id === 'desert') {
      for (const [x, z, s] of [[lx, lz, 1.2], [lx + 14, lz - 6, .8], [lx - 10, lz + 12, .9]]) { prop(mesaM, G0(x, z, -.5, x, s)); solid(x, z, 6 * s); }
      snap(lx, lz + 9, 4, 'Red rocks', 'In the Triassic the land was hot and dry. The first dinosaurs were small, fast and lived in places like this!', 8); mark(lx, lz, 7);
      const [bx, bz] = sp(1, .3, .7, 12)[0] || [cx + 10, cz + 10]; lm(bonesM, bx, bz, R() * 6, 1.2, 2.5, 'Buried bones', 'Most fossils are found when wind and rain wash away rock and a bone pokes out!', 3);
      herd('desert', 3, .8, .6);
    }
    if (Z.id === 'eggbeach') {
      for (const [x, z] of sp(6, .25, .8, 7)) { prop(nestLM, G0(x, z, 0, R() * 6)); solid(x, z, 1.4); Z.used.push([x, z]); }
      lm(hutM, lx, lz, Math.atan2(cx - lx, cz - lz), 1, 3.6, 'Hatchery hut', 'Some dinosaurs looked after their babies, like birds do. Maiasaura fed her babies in the nest!', 6); mark(lx, lz, 4);
      Z.far = [cx + r * .2, cz + r * .9];
    }
    if (Z.id === 'volcano') {
      const vx = cx + r * .1, vz = cz - r * .95; prop(volcanoM, G0(vx, vz, -2)); solid(vx, vz, 20); mark(vx, vz, 22); Z.anim.push({ k: 'smoke', x: vx, z: vz, y: 26 });
      snap(vx, vz + 24, 6, 'The volcano', 'There were LOTS of volcanoes in dinosaur times. Hot lava turns into black rock when it cools down!', 14);
      for (const [x, z] of sp(5, .3, .85, 9)) { prop(lavaPoolM, G0(x, z, .05, R() * 6, 1 + R() * .5)); Z.hot.push({ x, z, r: 2.2 }); Z.used.push([x, z, 2]); }
      for (const [x, z] of sp(8, .3, 1.1, 6)) rocky(b, x, z, .8 + R() * 1.2, '#3a3440');
      Z.anim.push({ k: 'stomp', x: cx - r * .35, z: cz + r * .1, ph: 0 });
    }
    if (Z.id === 'canyon') {
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .4, d = r * .75, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (Math.hypot(x - Z.dock[0], z - Z.dock[1]) < 12 || Math.hypot(x - Z.air[0], z - Z.air[1]) < 12) continue; prop(mesaM, G0(x, z, -.5, a, .9 + (k % 3) * .2)); solid(x, z, 5.5); }
      lm(bridgeM, lx, lz, R() * 3, 1, 0, 'Rope bridge', 'Raptors had sharp curved claws on their feet and were very good at jumping and climbing!', 6); mark(lx, lz, 3); Z.solids.pop();
      herd('canyon', 4, .9, .55);
    }
    if (Z.id === 'lake') {
      const [lkx, lkz, lkr] = LAKES[0]; mark(lkx, lkz, lkr); snap(lkx + lkr + 4, lkz + 6, 4, 'Long Neck Lake', 'Brachiosaurus could reach the treetops like a giraffe. It was as heavy as 6 elephants!', 5);
      Z.train = true; Z.trainC = [lkx, lkz]; Z.trainR = lkr + 9; Z.cars = 1; Z.seatH = 4.55;
      for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; Z.used.push([lkx + Math.cos(a) * Z.trainR, lkz + Math.sin(a) * Z.trainR, 2]); }
      
    }
    if (Z.id === 'plains') {
      for (let k = 0; k < 3; k++) { const x = lx + k * 3.5 - 3.5, z = lz; prop(postM, G0(x, z)); solid(x, z, .4); }
      snap(lx, lz + 4, 4, 'Ring toss', 'Triceratops used its horns to protect itself, and maybe to show off to friends!', 5); mark(lx, lz, 3);
      herd('plains', 5, .8, .55);
    }
    if (Z.id === 'swamp') {
      const [tx, tz] = sp(1, .35, .7, 14)[0] || [cx + 15, cz + 15]; lm(deadTreeM, tx, tz, R() * 6, 1.3, 2.2, 'The old swamp tree', 'Swamps were great places to find fossils: mud covers bones quickly and keeps them safe!', 10); mark(tx, tz, 2.5); Z.far = [tx, tz];
      { const RV = RIVERS.find(q => q.id === 'swamp'); for (let k = 0; k <= 40; k++) Z.used.push([...riverAt(RV, k / 40), RV.w + 4]); Z.anim.push({ k: 'fishjump', river: RV }); }
      { const RV = RIVERS.find(q => q.id === 'swamp'), [sx, sz] = riverAt(RV, .5); snap(sx, sz + RV.w + 3.5, 2.5, 'Fishing river', 'Spinosaurus had a long snout like a crocodile, perfect for catching slippery fish!', 3); }
      prop(fishHutM, G0(Z.home[0] + 7, Z.home[1] - 4, 0, .6)); solid(Z.home[0] + 7, Z.home[1] - 4, 2.4);
    }
    if (Z.id === 'cliffs') {
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .3, d = r * (.55 + (k % 2) * .25), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (Math.hypot(x - Z.dock[0], z - Z.dock[1]) < 11 || Math.hypot(x - Z.air[0], z - Z.air[1]) < 11) continue; prop(spireM, G0(x, z, -1, a, .9 + (k % 3) * .25)); solid(x, z, 4.5); }
      lm(spireM, lx, lz, 0, 1.4, 6, 'Pterosaur nest peak', 'Pteranodon had wings almost 7 metres wide: wider than a car is long!', 26); mark(lx, lz, 6);
      for (let k = 0; k < 4; k++) Z.anim.push({ k: 'ptero', x: cx, z: cz, ph: k * 1.6, rad: 20 + k * 6, y: 24 + k * 3 });
    }
    if (Z.id === 'bay') {
      lm(shipM, lx, lz, R() * 6, 1, 4.5, 'Old shipwreck', 'Long ago this was all sea. Scientists find sea fossils, like ammonite shells, high up on land!', 6); mark(lx, lz, 4.5);
      Z.anim.push({ k: 'mosa', x: cx + r * 1.35, z: cz + r * .2 });
      snap(cx + r * .95, cz + r * .15, 4, 'Mosasaurus water', 'Mosasaurus was a giant sea reptile, as long as a bus! It was not a dinosaur.', 3);
    }
    if (Z.id === 'rocks') {
      lm(bigRockM, lx, lz, 0, 1, 7, 'The giant boulder', 'Ankylosaurus was built like a tank: bony armour on its back and a heavy club on its tail!', 9); mark(lx, lz, 7); Z.far = [lx, lz];
      for (const [x, z] of sp(7, .2, .95, 6)) { prop(crystalM, G0(x, z, 0, R() * 6, .8 + R() * .5)); solid(x, z, 1); }
      for (const [x, z] of sp(4, .3, .8, 8)) bouncer(x, z, 1.6, 24, 'rock');
    }
    if (Z.id === 'honk') {
      lm(stageM, lx, lz, Math.atan2(cx - lx, cz - lz), 1, 6, 'Honk stage', 'Parasaurolophus had a long hollow crest. Air went through it and made a loud HONK, like a trumpet!', 8); mark(lx, lz, 6);
      herd('honk', 3, .8, .55);
    }
    if (Z.id === 'ice') {
      lm(iceArchM, lx, lz, Math.atan2(cx - lx, cz - lz), 1.2, 0, 'Ice arch', 'The Ice Age was after the dinosaurs. Woolly mammoths had thick hair and small ears to stay warm!', 10); mark(lx, lz, 4); Z.solids.pop();
      herd('ice', 3, .75, .55);
    }
    // nature last, so trees and rocks never grow inside a landmark
    const BIO = BIOME[Z.id];
    if (BIO === 'park') { for (const [x, z] of sp(14, .55, 1.3, 6)) { TREE(b, x, z, R, R() < .5 ? '#4f9a3a' : '#6ab04a', .9 + R() * .4); solid(x, z, .8); } for (const [x, z] of sp(12, .2, 1.2, 4)) FLOWERS(b, x, z, R); for (const [x, z] of sp(8, .3, 1.2, 4)) FERNS(b, x, z, R); }
    if (BIO === 'ferns') { for (const [x, z] of sp(18, .3, 1.35, 6)) { prop(R() < .5 ? treeFernM : cycadM, G0(x, z, 0, R() * 6, .8 + R() * .5)); solid(x, z, .8); } for (const [x, z] of sp(30, .1, 1.3, 3)) FERNS(b, x, z, R, .8 + R() * .6); }
    if (BIO === 'redrock') { for (const [x, z] of sp(10, .3, 1.3, 7)) rocky(b, x, z, .8 + R() * 1.4, '#c8683a'); for (const [x, z] of sp(10, .2, 1.3, 6)) { prop(horsetailM, G0(x, z, 0, R() * 6, .8 + R() * .4)); solid(x, z, .5); } }
    if (BIO === 'beach') { for (const [x, z] of sp(10, .4, 1.3, 7)) { prop(palmM, G0(x, z, 0, R() * 6, .9 + R() * .3)); solid(x, z, .6); } for (const [x, z] of sp(8, .2, 1.2, 4)) FERNS(b, x, z, R, .7); }
    if (BIO === 'ash') { for (const [x, z] of sp(10, .4, 1.35, 7)) { prop(deadTreeM, G0(x, z, 0, R() * 6, .6 + R() * .3)); solid(x, z, .6); } }
    if (BIO === 'canyon') { for (const [x, z] of sp(12, .2, 1.3, 5)) rocky(b, x, z, .7 + R() * 1.2, '#c8783a'); for (const [x, z] of sp(8, .2, 1.2, 6)) { prop(horsetailM, G0(x, z, 0, R() * 6)); solid(x, z, .5); } }
    if (BIO === 'conifer') { for (const [x, z] of sp(22, .45, 1.35, 6)) { prop(R() < .6 ? araucM : treeFernM, G0(x, z, 0, R() * 6, .9 + R() * .5)); solid(x, z, .8); } for (const [x, z] of sp(16, .2, 1.2, 3)) FERNS(b, x, z, R); }
    if (BIO === 'plains') { for (const [x, z] of sp(40, .1, 1.3, 3)) BUSH(b, x, z, R, R() < .5 ? '#a8b84a' : '#c9c25a'); for (const [x, z] of sp(16, .2, 1.3, 4)) FLOWERS(b, x, z, R); for (const [x, z] of sp(4, .6, 1.2, 12)) { prop(araucM, G0(x, z, 0, R() * 6, 1.1)); solid(x, z, .8); } }
    if (BIO === 'swamp') { for (const [x, z] of sp(14, .3, 1.35, 7)) { prop(deadTreeM, G0(x, z, 0, R() * 6, .7 + R() * .4)); solid(x, z, .6); } for (const [x, z] of sp(30, .1, 1.3, 3)) prop(reedM, G0(x, z, 0, R() * 6, .8 + R() * .5)); for (const [x, z] of sp(12, .1, 1.2, 3)) FERNS(b, x, z, R, .9, '#4f7a3a'); }
    if (BIO === 'peaks') { for (const [x, z] of sp(12, .2, 1.3, 5)) rocky(b, x, z, .8 + R() * 1.2, '#8a8a82'); for (const [x, z] of sp(10, .3, 1.2, 6)) { prop(araucM, G0(x, z, 0, R() * 6, .8)); solid(x, z, .8); } }
    if (BIO === 'tropic') { for (const [x, z] of sp(12, .3, 1.3, 7)) { prop(palmM, G0(x, z, 0, R() * 6, .9 + R() * .4)); solid(x, z, .6); } for (const [x, z] of sp(10, .3, 1.2, 4)) FLOWERS(b, x, z, R); }
    if (BIO === 'boulders') { for (const [x, z] of sp(14, .3, 1.35, 6)) rocky(b, x, z, 1 + R() * 2, '#9a9284'); for (const [x, z] of sp(8, .2, 1.2, 4)) FERNS(b, x, z, R, .8, '#6a8a4a'); }
    if (BIO === 'meadow') { for (const [x, z] of sp(24, .15, 1.3, 3)) FLOWERS(b, x, z, R); for (const [x, z] of sp(8, .55, 1.3, 7)) { prop(R() < .5 ? cycadM : treeFernM, G0(x, z, 0, R() * 6)); solid(x, z, .8); } for (const [x, z] of sp(6, .3, .9, 9)) { prop(mushM, G0(x, z, 0, R() * 6, .8 + R() * .5)); bouncer(x, z, 1.4, 22, 'mush'); Z.used.push([x, z, 2]); } }
    if (BIO === 'ice') { for (const [x, z] of sp(12, .3, 1.3, 9)) { const s = 2 + R() * 2.5; b.add(G.sphere(18, 10), T(x, gh(x, z) + s * .3, z, 0, 0, 0, s, s * .8, s), ['#e6f2ff', '#d6eaff', '#ffffff'][k3(R)], 6); solid(x, z, s * .9); } for (const [x, z] of sp(8, .5, 1.3, 7)) { prop(snowPineM, G0(x, z, 0, R() * 6, .9 + R() * .4)); solid(x, z, .8); } }
  });
  Z.homePos = atG(Z.home[0], Z.home[1]); Z.airPos = atG(Z.air[0], Z.air[1]); Z.dockPos = atG(Z.dock[0], Z.dock[1], .3);
  Z.secret = sp(1, .85, 1.15, 6)[0] || [cx, cz - r * .9];
  Z.quests = (QUESTS[Z.id] || []).map((q, qi) => {
    const Q = { ...q, qi, items: [] };
    if (q.type === 'collect' || q.type === 'find' || q.type === 'visit' || q.type === 'compass') {
      let ns;
      if (q.type === 'compass') { const a = q.dir * TAU / 8, d = r * 1.0; let x = cx + Math.sin(a) * d, z = cz - Math.cos(a) * d;
        for (let t = 0; t < 20 && (!isLand(x, z) || Z.solids.some(s => Math.hypot(s.c[0] - x, s.c[2] - z) < s.r + 1.5)); t++) { x = lerp(x, cx, .1); z = lerp(z, cz, .1); } ns = [[x, z]]; }
      else if (q.type === 'find' && LAND_AT[Z.id]) { const [x, z, lr] = LAND_AT[Z.id], a = Math.atan2(Z.home[1] - z, Z.home[0] - x); ns = [[x + Math.cos(a) * (lr + 4), z + Math.sin(a) * (lr + 4)]]; }
      if (!ns || !ns.length) ns = q.far && Z.far ? Array.from({ length: q.need }, (_, i) => [Z.far[0] + Math.cos(i * 1.6) * 9, Z.far[1] + Math.sin(i * 1.6) * 9]).filter(([x, z]) => isLand(x, z)) : q.type === 'visit' ? sp(q.need, .2, .7, 8) : sp(q.need, q.far ? .7 : .2, q.far ? 1.1 : .95, 6);
      if (!ns.length) ns = sp(q.need, .2, .95, 6);
      for (let i = 0; i < q.need; i++) { const [x, z] = ns[i % ns.length]; Q.items.push({ x, z, h: 0, pos: atG(x, z, 0), got: false }); }
    }
    return Q;
  });
}
function k3(R) { return Math.floor(R() * 3); }

/* ---------- things around the islands ---------- */
const RW = seeded(777);
const inZone = (x, z, k = 1.35) => ZONES.some(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k);
const seaSpot = (minH = -3) => { for (let t = 0; t < 800; t++) { const x = (RW() - .5) * (HALF * 2 - 120), z = (RW() - .5) * (HALF * 2 - 120); if (gh(x, z) < minH && !inZone(x, z, 1.8)) return [x, z]; } return [0, 300]; };
const landSpot = () => { for (let t = 0; t < 800; t++) { const x = (RW() - .5) * (HALF * 2 - 80), z = (RW() - .5) * (HALF * 2 - 80); if (gh(x, z) > 1 && gh(x, z) < 6 && !inZone(x, z, 1.6)) return [x, z]; } return [0, -250]; };
const STARS = [], SHEEP = [], ROCKS = [], CHESTS = [], RINGS = [], SCHOOLS = [], AIRS = [], CLOUDS = [], GULLS = [];
// star trails from Ranger Camp to the other places, high in the sky where the balloon flies
ZONES.slice(1).forEach((Z, k) => { if (k % 2) return; const a = [ZONES[0].c[0], 0, ZONES[0].c[1]], b = [Z.c[0], 0, Z.c[1]];
  for (let i = 3; i <= 14; i++) { const q = mix3(a, b, i / 17); STARS.push({ p: [q[0], 26 + Math.sin(i * .8) * 3, q[2]], got: 0 }); } });
// lost dino eggs floating on little clouds above the sea (a clumsy pterosaur dropped them)
for (let k = 0; k < 14; k++) { const [x, z] = seaSpot(); SHEEP.push({ id: k, p: [x, 18 + RW() * 22, z], ph: RW() * TAU }); }
// treasure: fossil crates on land between the places
for (let k = 0; k < 12; k++) { const [x, z] = landSpot(); CHESTS.push({ id: k, x, z, p: atG(x, z), yaw: RW() * 6 }); }
// golden rings in the sky to fly through
for (let k = 0; k < 18; k++) { const [x, z] = seaSpot(-1); RINGS.push({ p: [x, 22 + RW() * 30, z], yaw: RW() * TAU, t: 0 }); }
for (let k = 0; k < 26; k++) { const [x, z] = k % 2 ? seaSpot(-1) : landSpot(); CLOUDS.push({ p: [x, 55 + RW() * 30, z], s: .8 + RW() * 1.4, ph: RW() * 9 }); }
for (let k = 0; k < 10; k++) { const [x, z] = seaSpot(); GULLS.push({ c: [x, 12 + RW() * 10, z], r: 8 + RW() * 10, ph: RW() * 9 }); }
const edgeM = mk(b => {});
