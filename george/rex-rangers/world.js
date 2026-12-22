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
  [-40, 340, 50], [-200, 400, 50], [-330, 370, 45], [-520, 330, 40], [-450, 450, 40],
  // mountain islands between the places (big ranges, rivers and waterfalls)
  [70, -220, 55], [160, -270, 45], [330, -360, 55], [420, -400, 40], [480, 40, 45], [-470, -210, 50], [-540, -120, 35],
  [-470, 250, 40], [60, 430, 40], [-130, 190, 35], [520, -260, 35], [-300, -470, 40]
];
const LAKES = [[-318, 128, 17]];
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const zoneW = (Z, x, z) => sstep(Z.r * 1.5, Z.r * .95, Math.hypot(x - Z.c[0], z - Z.c[1]));
const MOUNTS = [[300, -230, 34, 30], [450, -100, 26, 22], [-120, -300, 28, 26], [-300, -360, 26, 30], [-190, -400, 22, 20], [-40, -510, 34, 26], [210, -520, 30, 24],
  [440, 180, 22, 18], [-480, -20, 22, 16], [-560, 330, 22, 18], [-30, -120, 16, 9]];
function landAmt(x, z) {
  let m = 0; const wob = Math.sin(x * .05 + Math.sin(z * .04) * 2) * 6 + Math.sin(z * .07 + x * .02) * 4;
  for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]); m = Math.max(m, 1 - (d - wob) / (Z.r * 1.55)); }
  for (const [lx, lz, r] of LAND) { const d = Math.hypot(x - lx, z - lz); m = Math.max(m, 1 - (d - wob) / (r * 1.32)); }
  return m; // > 0 is land
}

/* ---------- noise for the mountains ---------- */
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };
// ridged noise: long sharp mountain ridges with valleys in between (0..1)
const ridged = (x, z) => { let s = 0, a = 1, f = 1 / 130, w = 1, tot = 0; for (let o = 0; o < 5; o++) { let n = 1 - Math.abs(vnoise(x * f + o * 17.3, z * f - o * 9.1) * 2 - 1); n *= n; s += n * a * w; w = clamp(n * 1.3, 0, 1); tot += a; a *= .5; f *= 2.05; } return s / tot; };
// mountains grow in the middle of the islands, never on top of a play area
const mountMask = (x, z, m) => { let zf = 1; for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]); if (d < Z.r * 2) zf = Math.min(zf, sstep(Z.r * 1.18, Z.r * 2, d)); } return sstep(.12, .7, m) * zf; };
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
// the ground height. Once the land is built we read it from a height grid (fast, and exactly the ground you see)
let HG = null; const HGS = 4, HGN = Math.round(HALF * 2 / HGS);
function gh(x, z) {
  if (HG) { const fx = (x + HALF) / HGS, fz = (z + HALF) / HGS; if (fx >= 0 && fz >= 0 && fx < HGN && fz < HGN) { const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * (HGN + 1) + i;
      return u + w < 1 ? HG[k] + (HG[k + 1] - HG[k]) * u + (HG[k + HGN + 1] - HG[k]) * w : HG[k + HGN + 2] + (HG[k + HGN + 1] - HG[k + HGN + 2]) * (1 - u) + (HG[k + 1] - HG[k + HGN + 2]) * (1 - w); } }
  return carve(x, z, gh0(x, z)); }
let MRIV = []; // mountain rivers (filled in below, once the land exists)
// a mountain river at (x,z)? returns [distance, water height, river] for the closest one
function mrivAt(x, z) { let best = [1e9, 0, null, 0]; for (const R of MRIV) { const [a, b, c, d] = R.box; if (x < a || x > b || z < c || z > d) continue; const [dd, t] = riverD(R, x, z); if (dd < best[0]) best = [dd, R.sAt(t), R, t]; } return best; }
function carve(x, z, h) {
  for (const R of RIVERS) { const [a, b, c, d] = R.box; if (x < a || x > b || z < c || z > d) continue;
    const [dd] = riverD(R, x, z); const ww = 5; if (dd < R.w + ww) { const bed = -2.4, k = sstep(R.w + ww, R.w - 1.5, dd); h = lerp(h, Math.min(h, bed), k); } }
  for (const [lx, lz, lr] of LAKES) { const d = Math.hypot(x - lx, z - lz); if (d < lr + 6) h = lerp(h, Math.min(h, -2.6), sstep(lr + 5, lr - 2, d)); }
  if (MRIV.length) { const [d, s, R, t] = mrivAt(x, z); if (R && d < R.w + 34) { const w = R.w;
      h = lerp(h, Math.min(h, s + .5 + Math.max(0, d - w - 1.5) * .62), sstep(w + 34, w + 4, d)); // the valley the river cut
      if (d < w + 4) h = Math.max(h, s + .35 * sstep(w + .6, w + 2.2, d));                         // little banks, so the water never spills
      if (d < w + 1.6) h = lerp(h, Math.min(h, s - R.dAt(t)), sstep(w + 1.6, w - .4, d)); } }       // the river bed
  return h; }
function gh0(x, z) {
  const m = landAmt(x, z), shore = sstep(-.12, .12, m);
  let h = lerp(SEA, 1.6, shore);
  if (m > .1) { const hill = (Math.sin(x * .06 + Math.sin(z * .05) * 1.4) * Math.cos(z * .055) * 1.8 + Math.sin(x * .15 + z * .11) * .5) * sstep(.1, .5, m); h += Math.max(0, hill) + sstep(.15, .6, m) * 1.2;
    const mk_ = mountMask(x, z, m); if (mk_ > 0) h += mk_ * (5 + 92 * Math.pow(ridged(x, z), 2.3)); }
  let w = 0, hs = 0; for (const Z of ZONES) { const k = zoneW(Z, x, z); if (k > 0) { w = Math.max(w, k); hs = Z.h + Math.sin(x * .09) * Math.cos(z * .08) * .25; } }
  if (w > 0) h = lerp(h, hs, w);
  const edge = Math.max(Math.abs(x), Math.abs(z)); if (edge > HALF - 10) h = lerp(h, SEA - 2, sstep(HALF - 10, HALF + 20, edge));
  return h;
}
/* ---------- mountain rivers: water runs downhill from the peaks to the sea ---------- */
MRIV = (() => {
  const C = 8, N = Math.round(HALF * 2 / C), o = -HALF, E = new Float32Array(N * N), F = new Float32Array(N * N), dn = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N);
  const inPlay = (x, z, k = 1.12) => ZONES.some(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k), H0 = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = o + i * C, z = o + j * C, h = gh0(x, z); H0[j * N + i] = h; E[j * N + i] = h > 0 && inPlay(x, z, 1.2) ? h + 400 : h; } // water flows around the play areas
  // priority flood from the sea: every land cell gets a downhill neighbour that leads to the sea (pits are filled)
  const heap = [], push = (k, v) => { heap.push([v, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } },
    pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (let k = 0; k < N * N; k++) if (E[k] < 0) { done[k] = 1; F[k] = E[k]; push(k, E[k]); }
  while (heap.length) { const [v, k] = pop(), i = k % N, j = (k - i) / N;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if ((!di && !dj) || ii < 0 || jj < 0 || ii >= N || jj >= N) continue; const q = jj * N + ii; if (done[q]) continue;
      done[q] = 1; F[q] = Math.max(E[q], v + .02); dn[q] = k; push(q, F[q]); } }
  const cand = []; for (let k = 0; k < N * N; k++) if (E[k] > 22 && E[k] < 300) cand.push(k); cand.sort((a, b) => E[b] - E[a]);
  const out = [];
  for (const k0 of cand) {
    if (out.length >= 18) break;
    const x0 = o + (k0 % N) * C, z0 = o + Math.floor(k0 / N) * C; if (out.some(R => Math.hypot(R.src[0] - x0, R.src[1] - z0) < 75)) continue;
    // walk downhill, starting a little below the peak
    let k = k0, path = [], bad = false; for (let n = 0; n < 400 && k >= 0; n++) { const x = o + (k % N) * C, z = o + Math.floor(k / N) * C; if (inPlay(x, z)) { bad = true; break; } const join = out.find(R => R.pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 10)); path.push([x, z, F[k]]); if (join || E[k] < 0) break; k = dn[k]; } // a side stream may join a bigger river
    if (bad || path.length < 9) continue;
    path = path.slice(3); // the spring sits just below the top
    // smooth the zig-zag (Chaikin), then lay the water surface: always flowing down
    let P = path; for (let it = 0; it < 3; it++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25, a[2] * .75 + b[2] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75, a[2] * .25 + b[2] * .75]); } Q.push(P[P.length - 1]); P = Q; }
    let lvl = 1e9; const S = P.map(p => { lvl = Math.min(lvl, gh0(p[0], p[1]) - 1.1, p[2] - 1.1); return Math.max(lvl, -.45); });
    for (let i = S.length - 2; i >= 0; i--) S[i] = Math.max(S[i], S[i + 1]); // never uphill
    const pts = P.map(p => [p[0], p[1]]), w = 3.4 + Math.min(2.4, path.length * .06);
    const R = { id: 'm' + out.length, src: [x0, z0], pts, S, w, falls: [] };
    R.D = S.map((q, i) => { const j = Math.min(S.length - 1, i + 3), run = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) || 1; return 1.1 + clamp((q - S[j]) / run, 0, 2) * 3.2; }); // deeper where it is steep, so no rock pokes through
    for (let i = 1; i < R.D.length - 1; i++) R.D[i] = Math.max(R.D[i], (R.D[i - 1] + R.D[i + 1]) * .45);
    R.dAt = t => { const f = clamp(t, 0, 1) * (R.D.length - 1), i = Math.min(R.D.length - 2, Math.floor(f)); return lerp(R.D[i], R.D[i + 1], f - i); };
    R.sAt = t => { const f = clamp(t, 0, 1) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)); return lerp(S[i], S[i + 1], f - i); };
    for (let i = 0, last = -99; i < S.length - 1; i++) { let j = i + 1, len = 0; while (j < S.length - 1 && len < 5) { len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); j++; } if ((S[i] - S[j]) / Math.max(len, 1) > .6 && S[i] - S[j] > 2.5 && i - last > 8) { R.falls.push([i, j]); last = i; } }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } R.box = [a - 40, b + 40, c - 40, d + 40];
    out.push(R);
  }
  return out; })();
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
  const S = HGS, N = HGN, o = -HALF, v = [], idx = [], H = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = carve(o + i * S, o + j * S, gh0(o + i * S, o + j * S));
  HG = H; const hAt = (i, j) => H[clamp(j, 0, N) * (N + 1) + clamp(i, 0, N)];
  const grass = lin('#68ad45'), grass2 = lin('#8ec456'), forest = lin('#3f8a3a'), sand = lin('#f0dca0'), sea = lin('#2a7a9a'), snow = lin('#f6f9ff'), rock = lin('#8f8477'), rock2 = lin('#6f665e'), dirt = lin('#a08a62'), zc = ZONES.map(Z => lin(Z.ground));
  const mixc = (a, b, k) => a.map((q, m) => lerp(q, b[m], k));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = o + i * S, z = o + j * S, y = hAt(i, j), n = V.norm([(hAt(i - 1, j) - hAt(i + 1, j)) / (2 * S), 1, (hAt(i, j - 1) - hAt(i, j + 1)) / (2 * S)]), steep = 1 - n[1];
    let c = y < -.2 ? mixc(sea, sand, sstep(-6, -.2, y)) : y < 1.1 ? sand.slice() : mixc(grass, grass2, sstep(.35, .7, vnoise(x * .02, z * .02)));
    if (y > -.2 && y < 1.9) c = mixc(sand, c, sstep(.9, 1.9, y));
    if (y > 6) c = mixc(c, forest, sstep(6, 14, y) * (1 - sstep(24, 32, y)));
    const cold = sstep(COLD_Z + 30, COLD_Z - 20, z); if (y > 0) c = mixc(c, snow, cold);
    const rk = Math.max(sstep(.3, .5, steep), sstep(26, 36, y)); if (rk > 0) c = mixc(c, mixc(rock, rock2, vnoise(x * .08, y * .3)), rk);
    if (steep > .12 && steep < .3 && y > 3) c = mixc(c, dirt, .25);
    const snowLine = z < -200 ? 20 : 34; if (y > snowLine - 6) c = mixc(c, snow, sstep(snowLine - 4, snowLine + 4, y + vnoise(x * .1, z * .1) * 6) * (1 - sstep(.55, .75, steep)));
    ZONES.forEach((Z, k) => { const w = zoneW(Z, x, z); if (w > 0.001) c = mixc(c, zc[k], w); });
    const nz = .92 + .16 * vnoise(x * .3, z * .3); c = c.map(q => q * nz);
    v.push(x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], steep > .38 || (y > 24 && steep > .2) ? 8 : y > .5 ? 1 : 2, 0, 0);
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
const landSpot = () => { for (let t = 0; t < 800; t++) { const x = (RW() - .5) * (HALF * 2 - 80), z = (RW() - .5) * (HALF * 2 - 80); if (gh(x, z) > 1 && gh(x, z) < 6 && !inZone(x, z, 1.6) && !(mrivAt(x, z)[0] < 12)) return [x, z]; } return [0, -250]; };
const STARS = [], SHEEP = [], ROCKS = [], CHESTS = [], RINGS = [], SCHOOLS = [], AIRS = [], CLOUDS = [], GULLS = [];
// star trails from Ranger Camp to the other places, high in the sky where the balloon flies
ZONES.slice(1).forEach((Z, k) => { if (k % 2) return; const a = [ZONES[0].c[0], 0, ZONES[0].c[1]], b = [Z.c[0], 0, Z.c[1]];
  for (let i = 3; i <= 14; i++) { const q = mix3(a, b, i / 17); STARS.push({ p: [q[0], Math.max(26 + Math.sin(i * .8) * 3, gh(q[0], q[2]) + 8), q[2]], got: 0 }); } });
// lost dino eggs floating on little clouds above the sea (a clumsy pterosaur dropped them)
for (let k = 0; k < 14; k++) { const [x, z] = seaSpot(); SHEEP.push({ id: k, p: [x, 18 + RW() * 22, z], ph: RW() * TAU }); }
// treasure: fossil crates on land between the places
for (let k = 0; k < 12; k++) { const [x, z] = landSpot(); CHESTS.push({ id: k, x, z, p: atG(x, z), yaw: RW() * 6 }); }
// golden rings in the sky to fly through
for (let k = 0; k < 18; k++) { const [x, z] = seaSpot(-1); RINGS.push({ p: [x, 22 + RW() * 30, z], yaw: RW() * TAU, t: 0 }); }
for (let k = 0; k < 26; k++) { const [x, z] = k % 2 ? seaSpot(-1) : landSpot(); CLOUDS.push({ p: [x, 55 + RW() * 30, z], s: .8 + RW() * 1.4, ph: RW() * 9 }); }
for (let k = 0; k < 10; k++) { const [x, z] = seaSpot(); GULLS.push({ c: [x, 12 + RW() * 10, z], r: 8 + RW() * 10, ph: RW() * 9 }); }
const edgeM = mk(b => {});

/* ---------- the water of the mountain rivers (a ribbon that follows the river down, white where it falls) ---------- */
const riverM = (() => {
  const v = [], idx = [], blue = lin('#3aa6e0'), deep = lin('#2a86c8'), foam = lin('#eaf8ff');
  for (const R of MRIV) {
    const P = R.pts, S = R.S, base = v.length / 12;
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      const j = Math.min(S.length - 1, i + 2), run = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) || 1, slope = (S[i] - S[j]) / run, f = sstep(.25, .9, slope);
      const w = R.w + 1.1 + f * .4, y = S[i] - .18, mouth = sstep(6, 0, P.length - 1 - i);
      for (const sd of [-1, 0, 1]) { const c = (sd ? blue : deep).map((q, m) => lerp(q, foam[m], Math.max(f, sd ? .15 : 0))); v.push(P[i][0] + nx * w * sd, y - mouth * .25 + (sd ? 0 : -.03), P[i][1] + nz * w * sd, 0, 1, 0, c[0], c[1], c[2], f > .5 ? 4 : 5, 0, 0); }
    }
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 2; k++) { const a = base + i * 3 + k, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  return v.length ? E.mesh(v, idx) : mk(b => {});
})();
const foamM = mk(b => b.add(G.sphere(10, 7), T(), '#ffffff', 4));
const fleckM = mk(b => b.add(G.sphere(8, 5), T(0, 0, 0, 0, 0, 0, 1, .25, 2.2), '#ffffff', 4));

/* ---------- wild nature between the places: pine forests on the mountains, leafy woods below, boulders on the steep bits ---------- */
const PINE = (b, x, z, s, snowy, R) => { const y = gh(x, z), m = T(x, y, z, 0, R() * 6, 0, s); const dk = ['#2f7a3a', '#2a6e34', '#3a8a44'][Math.floor(R() * 3)];
  b.add(G.cyl(.32, .25, 1.6, 7), X(m, T(0, .8, 0)), '#6a4a32', 8);
  for (let k = 0; k < 3; k++) { const r = 1.9 - k * .5, h = 2.2 - k * .35, yy = 1.3 + k * 1.25; b.add(G.cyl(r, .05, h, 9), X(m, T(0, yy + h / 2, 0)), dk, 6); if (snowy) b.add(G.cyl(r * .55, .04, h * .45, 9), X(m, T(0, yy + h * .78, 0)), '#f6f9ff', 6); } };
const WILD = (() => {
  const R = seeded(4242), CH = 150, NC = Math.ceil(HALF * 2 / CH), cells = Array.from({ length: NC * NC }, () => []);
  for (let t = 0; t < 52000; t++) {
    const x = (R() - .5) * (HALF * 2 - 40), z = (R() - .5) * (HALF * 2 - 40), y = gh(x, z);
    if (y < 1.4 || inZone(x, z, 1.22)) continue;
    const [rd, , RR] = mrivAt(x, z); if (RR && rd < RR.w + 3.5) continue;
    if (RIVERS.some(Rv => { const [a, b, c, d] = Rv.box; return x > a && x < b && z > c && z < d && riverD(Rv, x, z)[0] < Rv.w + 4; })) continue;
    const n = gn(x, z), steep = 1 - n[1], dens = vnoise(x * .013 + 5, z * .013 - 3), cold = z < COLD_Z + 20 || y > 30;
    let kind = null;
    if (steep > .42) { if (R() < .1) kind = 'rock'; }
    else if (y > 40) { if (R() < .05) kind = 'rock'; }
    else if (dens > .38 && R() < (y > 8 ? .6 : .3)) kind = y > 9 || cold ? 'pine' : y < 3 ? 'palm' : R() < .5 ? 'tree' : 'pine';
    else if (R() < .04) kind = R() < .5 ? 'rock' : 'bush';
    if (!kind) continue;
    const c = cells[Math.min(NC - 1, Math.floor((z + HALF) / CH)) * NC + Math.min(NC - 1, Math.floor((x + HALF) / CH))];
    if (c.length > 650) continue; c.push([kind, x, z, cold, R() * 1e6]);
  }
  return cells.map((list, k) => { if (!list.length) return null; const cx = (k % NC + .5) * CH - HALF, cz = (Math.floor(k / NC) + .5) * CH - HALF;
    const mesh = mk(b => { for (const [kind, x, z, cold, seed] of list) { const r = seeded(Math.floor(seed));
      if (kind === 'pine') PINE(b, x, z, .8 + r() * .7, cold, r);
      else if (kind === 'tree') TREE(b, x, z, r, ['#4f9a3a', '#5fae4a', '#3f8a3a'][Math.floor(r() * 3)], .9 + r() * .5);
      else if (kind === 'palm') { const m = G0(x, z, 0, r() * 6, .8 + r() * .3); b.add(G.cyl(.25, .18, 4, 7), X(m, T(.3, 2, 0, 0, 0, -.12)), '#9a7a4a', 8); for (let q = 0; q < 6; q++) { const a = q / 6 * TAU; b.add(G.sphere(8, 5), X(m, T(.55 + Math.cos(a) * 1.1, 4.1 - .25, Math.sin(a) * 1.1, 0, -a, .45, 1.5, .1, .45)), '#4fae3a', 6); } }
      else if (kind === 'bush') BUSH(b, x, z, r, ['#5f9a3a', '#7ab04a'][Math.floor(r() * 2)]);
      else rocky(b, x, z, 1 + r() * 2.2, cold ? '#a8aab0' : ['#8a8278', '#7a7268', '#958a7c'][Math.floor(r() * 3)]); } });
    return { c: [cx, 0, cz], mesh }; }).filter(Boolean);
})();
