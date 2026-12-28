'use strict';
/* Rex Rangers: Dino Islands. The ground, the sea, the rivers and the volcano. North is up on the map (-z), 1 unit is about 1 metre.
   The shape of the ground comes from landdata.js; near you it is drawn finely, far away with a few big triangles. */
const SUN = V.norm([.52, .74, .46]), SURF = 118, HALF = 600, COLD_Z = -375;
// c: position on the map (x = east, z = south). g: colour of the ground, g2: of the land around it, rk: of its rocks
const ZONES = [
  { id: 'camp', name: 'Ranger Camp', cont: 'Ranger Island', c: [0, 40], r: 52, free: true, ground: '#86c552', g2: '#6fb346', rk: '#a39a8c' },
  { id: 'fern', name: 'Fern Forest', cont: 'Jurassic', c: [-118, -52], r: 50, free: true, ground: '#549c3e', g2: '#4f9a3c', rk: '#8d9486' },
  { id: 'desert', name: 'Red Rock Desert', cont: 'Triassic', c: [122, -48], r: 48, free: true, ground: '#e2ab6c', g2: '#c4a456', rk: '#c8683c', sand: 1 },
  { id: 'eggbeach', name: 'Egg Beach', cont: 'Cretaceous', c: [18, 168], r: 44, free: true, ground: '#e6d595', g2: '#94be52', rk: '#b0a284', sand: .8 },
  { id: 'volcano', name: 'T-Rex Volcano', cont: 'Cretaceous', c: [360, -150], r: 58, ground: '#6d5c52', g2: '#57683c', rk: '#544844' },
  { id: 'canyon', name: 'Raptor Canyon', cont: 'Cretaceous', c: [330, 150], r: 52, ground: '#d99c5e', g2: '#b9a350', rk: '#c96a3e', sand: .55 },
  { id: 'lake', name: 'Long Neck Lake', cont: 'Jurassic', c: [-330, 150], r: 58, ground: '#66b84a', g2: '#5aa842', rk: '#949a90' },
  { id: 'plains', name: 'Three Horn Plains', cont: 'Cretaceous', c: [-120, 360], r: 54, ground: '#c3c257', g2: '#a3b84c', rk: '#a89a80' },
  { id: 'swamp', name: 'Spino Swamp', cont: 'Cretaceous', c: [-370, -120], r: 54, ground: '#6b8a44', g2: '#5a8a44', rk: '#7c8274' },
  { id: 'cliffs', name: 'Pterosaur Peaks', cont: 'Jurassic', c: [-215, -300], r: 50, ground: '#8dbc5c', g2: '#74ac50', rk: '#a8a294' },
  { id: 'bay', name: 'Turtle Bay', cont: 'Cretaceous', c: [200, 400], r: 46, ground: '#f0dda0', g2: '#86bf52', rk: '#b4a68a', sand: 1 },
  { id: 'rocks', name: 'Boulder Garden', cont: 'Cretaceous', c: [470, 330], r: 44, ground: '#c6bb84', g2: '#a9b45e', rk: '#a39884', sand: .25 },
  { id: 'honk', name: 'Honk Valley', cont: 'Cretaceous', c: [-450, 370], r: 46, ground: '#8ccc58', g2: '#72b848', rk: '#a29c8e' },
  { id: 'ice', name: 'Mammoth Glacier', cont: 'Ice Age', c: [70, -440], r: 58, ground: '#eef4ff', g2: '#eef4ff', rk: '#8d96a8', slippy: true }
];
for (const Z of ZONES) Z.who = Z.id;
const zoneOf = id => ZONES.find(Z => Z.id === id), VOLC = { x: 366, z: -240, y: 57, r: 9.6 }, LAKES = [[-318, 128, 17]];
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const zoneW = (Z, x, z) => sstep(Z.r * 1.4, Z.r * .95, Math.hypot(x - Z.c[0], z - Z.c[1]));
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };

/* ---------- heights ---------- */
const HGS = LANDD.s, HGN = LANDD.n - 1, HW = LANDD.n;
const HG = (() => { // every height was guessed from its neighbours; the mistakes are in the text (see landdata.js)
  const n = LANDD.n, bin = atob(LANDD.d), L = bin.length, A = new Uint8Array(L), I = new Int32Array(n * n); for (let k = 0; k < L; k++) A[k] = bin.charCodeAt(k); let p = 0, acc = 0, nb = 0;
  const get = c => { let v = 0; while (c > 0) { if (!nb) { acc = A[p++]; nb = 8; } const t = Math.min(c, nb); v = v << t | acc >> nb - t & (1 << t) - 1; nb -= t; c -= t; } return v; };
  for (let s = 0; s < n * n; s += 24) { const K = get(4), e = Math.min(n * n, s + 24); for (let k = s; k < e; k++) { let v = 0; if (K < 15) { let q = 0; while (q < 20 && get(1)) q++; v = q < 20 ? q << K | get(K) : get(16); } const i = k % n, a = i ? I[k - 1] : k ? I[k - n] : 0, b = k >= n ? I[k - n] : a, c = i && k >= n ? I[k - n - 1] : a, g = i && k >= n ? Math.max(Math.min(a, b), Math.min(Math.max(a, b), a + b - c)) : a; I[k] = g + (v & 1 ? -(v + 1) / 2 : v / 2); } }
  const H = new Float32Array(n * n); for (let k = 0; k < n * n; k++) { const h = I[k] / 100; H[k] = h - .34 * sstep(.12, -.22, h); } LANDD.d = ''; return H; })(); // (the shore dips a bit faster: a neat water line)
// height of the ground at a place, exactly as it is drawn
function gh(x, z) { const fx = clamp((x + HALF) / HGS, 0, HGN - .001), fz = clamp((z + HALF) / HGS, 0, HGN - .001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * HW + i;
  return u + w < 1 ? HG[k] + (HG[k + 1] - HG[k]) * u + (HG[k + HW] - HG[k]) * w : HG[k + HW + 1] + (HG[k + HW] - HG[k + HW + 1]) * (1 - u) + (HG[k + 1] - HG[k + HW + 1]) * (1 - w); }
const gn = (x, z, e = 1) => V.norm([gh(x - e, z) - gh(x + e, z), 2 * e, gh(x, z - e) - gh(x, z + e)]);
/* ---------- decks: bridges, jetties, floors and steps you can walk on ---------- */
// { x, z, ry, w, d, y: height (or a function of the local place), r: round }
const DECKS = [], DCELL = new Map(), dkey = (x, z) => Math.floor(x / 24) * 1000 + Math.floor(z / 24);
function deck(o) { o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); DECKS.push(o); const R = o.r || Math.hypot(o.w, o.d) / 2; const seen = new Set(); for (let x = o.x - R - 1; x < o.x + R + 25; x += 12) for (let z = o.z - R - 1; z < o.z + R + 25; z += 12) { const k = dkey(Math.min(x, o.x + R + 1), Math.min(z, o.z + R + 1)); if (!seen.has(k)) { seen.add(k); if (!DCELL.has(k)) DCELL.set(k, []); DCELL.get(k).push(o); } } return o; }
// the floor under your feet: a deck if you are on it (not when you walk underneath), otherwise the ground
function floorAt(x, z, y = 1e9) { let h = gh(x, z); const L = DCELL.get(dkey(x, z)); if (L) for (const o of L) { const dx = x - o.x, dz = z - o.z, a = dx * o.c - dz * o.s, b = dx * o.s + dz * o.c; if (o.r ? dx * dx + dz * dz > o.r * o.r : Math.abs(a) > o.w / 2 || Math.abs(b) > o.d / 2) continue; const t = typeof o.y === 'function' ? o.y(a, b) : o.y; if (t > h && t < y + 1.1) h = t; } return h; }
const at = (x, z, off = 0) => [x, Math.max(gh(x, z), 0) + off, z];
const atG = (x, z, off = 0) => [x, gh(x, z) + off, z];
const G0 = (x, z, off = 0, spin = 0, s = 1) => T(x, gh(x, z) + off, z, 0, spin, 0, s);
const zoneAt = (x, z, k = 1.15) => ZONES.find(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k) || null;
const isLand = (x, z) => gh(x, z) > .35, flatAt = (x, z, k = .8) => gn(x, z, 1.5)[1] > k;

/* ---------- rivers ---------- */
function riverD(P, x, z) { let best = 1e9, bt = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bt = (i + t) / (P.length - 1); } } return [best, bt]; }
const boxOf = (P, m) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of P) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return [a - m, b + m, c - m, d + m]; };
const RIVERS = LANDD.riv.map(r => ({ id: r.id, w: r.w, pts: r.p, box: boxOf(r.p, 20) })), riverAt = (R, t) => { const P = R.pts, f = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; };
const MRIV = LANDD.mriv.map((r, k) => { const S = r.s, N = S.length - 1; return { id: 'm' + k, w: r.w, pts: r.p, S, falls: r.f, src: r.p[0], box: boxOf(r.p, 40), sAt: t => { const f = clamp(t, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(S[i], S[i + 1], f - i); } }; });
// the closest mountain river: [distance, height of the water, river, how far along]
function mrivAt(x, z) { let best = [1e9, 0, null, 0]; for (const R of MRIV) { const [a, b, c, d] = R.box; if (x < a || x > b || z < c || z > d) continue; const [dd, t] = riverD(R.pts, x, z); if (dd < best[0]) best = [dd, R.sAt(t), R, t]; } return best; }
const PATHS = LANDD.paths, PBOX = PATHS.map(P => boxOf(P, 14)), pathD = (x, z) => { let m = 1e9; PATHS.forEach((P, k) => { const [a, b, c, d] = PBOX[k]; if (x > a && x < b && z > c && z < d) m = Math.min(m, riverD(P, x, z)[0]); }); return m; };
const nearRiver = (x, z, m) => { const [d, , R] = mrivAt(x, z); if (R && d < R.w + m) return true; return RIVERS.some(Q => { const [a, b, c, d1] = Q.box; return x > a && x < b && z > c && z < d1 && riverD(Q.pts, x, z)[0] < Q.w + m; }); };
// is there water here, and how high is it? (sea and lakes: 0)
function waterAt(x, z) { const h = gh(x, z); const [d, s, R] = mrivAt(x, z); if (R && d < R.w + .6 && s > h + .05 && s < h + 6) return s - .1; return h < -.02 ? 0 : null; }

/* ---------- colours of the ground ---------- */
const C3 = h => { const v = hx(h); return [v[0], v[1], v[2]]; }, mix3c = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const ZC = ZONES.map(Z => ({ Z, g: C3(Z.ground), g2: C3(Z.g2), rk: C3(Z.rk) })), LC = { grass: C3('#6db046'), grass2: C3('#9cc654'), forest: C3('#3f8a38'), sand: C3('#f3e0a6'), wet: C3('#cdb27c'), sea: C3('#7fae8c'), snow: C3('#f4f8ff'), rock: C3('#9a9184'), rock2: C3('#7c7468'), path: C3('#cfa871'), ash: C3('#5a4e4a') };
// gives [r, g, b, rock 0..1, sand (+) or snow (-)]
function landCol(x, z, y, ny) {
  const steep = 1 - ny, big = vnoise(x * .021 + 7, z * .021), sm = vnoise(x * .11, z * .11); let c = mix3c(LC.grass, LC.grass2, sstep(.35, .75, big)), rc = mix3c(LC.rock, LC.rock2, vnoise(x * .06, y * .2 + z * .06)), sd = 0;
  if (y > 6) c = mix3c(c, LC.forest, sstep(6, 15, y) * .75);
  let ash = 0; for (const q of ZC) { const dx = x - q.Z.c[0], dz = z - q.Z.c[1], r = q.Z.r, d = Math.hypot(dx, dz); if (d > r * 2.7) continue; const far = sstep(r * 2.7, r * 1.35, d + (big - .5) * 26); c = mix3c(c, q.g2, far * .8); rc = mix3c(rc, q.rk, far); const w = sstep(r * 1.34, r * 1.02, d + (sm - .5) * 12); if (w > 0) { c = mix3c(c, q.g, w); if (q.Z.sand) sd = Math.max(sd, q.Z.sand * w); } }
  const dv = Math.hypot(x - VOLC.x, z - VOLC.z); if (dv < 96) { ash = sstep(96, 58, dv + (sm - .5) * 20); c = mix3c(c, LC.ash, ash); rc = mix3c(rc, C3('#463b39'), ash); }
  const cold = Math.max(sstep(COLD_Z + 42, COLD_Z - 8, z + (big - .5) * 40), sstep(z < -190 ? 34 : 50, z < -190 ? 46 : 62, y + (sm - .5) * 14) * (1 - ash)); let rock = Math.max(sstep(.17, .36, steep), sstep(40, 60, y) * .5 * (1 - ash)); if (ash) rock = Math.max(rock, ash * sstep(10, 30, y));
  // beaches, and the bottom of the sea
  const b = sstep(1.9, 1.0, y + (sm - .5) * .7) * (1 - sstep(.2, .35, steep)); if (b > 0) { c = mix3c(c, ash > .4 ? C3('#6b625c') : LC.sand, b); sd = Math.max(sd, b); } if (y < .15) { c = mix3c(c, LC.wet, sstep(.15, -.5, y)); if (y < -.8) c = mix3c(c, LC.sea, sstep(-.8, -3, y)); sd = 1; }
  const p = y > .3 ? pathD(x, z) : 99; if (p < 4) { const w = sstep(2.7, 1.5, p + (sm - .5) * 1.4); c = mix3c(c, LC.path, w); sd = Math.max(sd, w * .55); }
  if (cold > 0 && y > .2) { const k = cold * sstep(.2, 1, y); c = mix3c(c, LC.snow, k * (1 - rock * .75)); sd = lerp(sd, -1, k * (1 - sstep(.3, .5, steep))); }
  if (rock > 0) c = mix3c(c, rc, rock); const n = .94 + .12 * sm; return [c[0] * n, c[1] * n, c[2] * n, rock, sd, ash > .5 ? 1 : 0];
}

/* ---------- the ground in pieces: four versions of each, from fine to coarse ---------- */
const CHN = 40, CHM = CHN * HGS, CHC = Math.ceil(HGN / CHN), LODS = [1, 2, 4, 8], LODD = [118, 270, 560], CHUNKS = [];
for (let cj = 0; cj < CHC; cj++) for (let ci = 0; ci < CHC; ci++) { let mx = -99; for (let j = 0; j <= CHN; j += 2) for (let i = 0; i <= CHN; i += 2) mx = Math.max(mx, HG[Math.min(HGN, cj * CHN + j) * HW + Math.min(HGN, ci * CHN + i)]); if (mx > -4.6) CHUNKS.push({ ci, cj, mx, c: [(ci + .5) * CHM - HALF, 0, (cj + .5) * CHM - HALF], m: [null, null, null, null], lod: -1 }); }
const hAt = (i, j) => HG[clamp(j, 0, HGN) * HW + clamp(i, 0, HGN)];
function chunkMesh(C, L) {
  const st = LODS[L], n = CHN / st, b = new Build(), i0 = C.ci * CHN, j0 = C.cj * CHN, e = Math.max(1, st >> 1), K = [], V_ = (i, j, dy = 0) => { i = clamp(i, 0, HGN); j = clamp(j, 0, HGN); const y = hAt(i, j), x = i * HGS - HALF, z = j * HGS - HALF, N = V.norm([(hAt(i - e, j) - hAt(i + e, j)), 2 * e * HGS, (hAt(i, j - e) - hAt(i, j + e))]), c = landCol(x, z, y, N[1]); return b.vert(x, y - dy, z, N[0], N[1], N[2], clamp(c[0], 0, 255), clamp(c[1], 0, 255), clamp(c[2], 0, 255), 255, MT.land, 0, 0, c[5], c[3], c[4]); };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) K.push(V_(i0 + i * st, j0 + j * st)); const at_ = (i, j) => K[j * (n + 1) + i];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = at_(i, j), c = at_(i, j + 1), d = at_(i + 1, j), f = at_(i + 1, j + 1); b.I.push(a, c, d, d, c, f); }
  const ns = b.I.length; // the skirts below throw no shadow
  // a skirt hides the cracks between fine and coarse pieces
  const sk = (q, flip) => { let p = null; for (const [i, j] of q) { const t = V_(i0 + i * st, j0 + j * st, .03 * st), o = V_(i0 + i * st, j0 + j * st, 1.2 + st * .9); if (p) flip ? b.I.push(p[0], t, p[1], t, o, p[1]) : b.I.push(p[0], p[1], t, t, p[1], o); p = [t, o]; } }, R = Array.from({ length: n + 1 }, (_, k) => k);
  sk(R.map(k => [k, 0]), true); sk(R.map(k => [k, n]), false); sk(R.map(k => [0, k]), false); sk(R.map(k => [n, k]), true);
  const m = b.mesh(); m.ns = ns; m.key = 'land' + L; m.noSh = L > 1; return m;
}
const LANDM = []; // all ground meshes that exist, for E.stat
function landNeed(C, L) { if (!C.m[L]) { const m = C.m[L] = chunkMesh(C, L); m.hide = true; LANDM.push(m); E.stat.push(m); return true; } return false; }
// shows the right version of every piece. budget: how many new ones may be made now
function landTick(eye, budget = 1) {
  const k = E.q === 0 ? .6 : E.q === 1 ? .85 : 1, need = [];
  for (const C of CHUNKS) { const d = Math.max(0, Math.hypot(C.c[0] - eye[0], C.c[2] - eye[2]) - CHM * .6) + Math.max(0, eye[1] - 40) * .5; let L = d < LODD[0] * k ? 0 : d < LODD[1] * k ? 1 : d < LODD[2] * k ? 2 : 3; if (L < C.lod && C.lod >= 0 && d > LODD[L] * k - 12) L = C.lod; // not to and fro on the border
    if (!C.m[L]) { need.push([d, C, L]); if (budget > 99) landNeed(C, L); else { let q = -1; for (let i = L + 1; i < 4 && q < 0; i++) if (C.m[i]) q = i; for (let i = L - 1; i >= 0 && q < 0; i--) if (C.m[i]) q = i; if (q < 0) landNeed(C, L); else L = q; } }
    if (L !== C.lod) { if (C.lod >= 0 && C.m[C.lod]) C.m[C.lod].hide = true; C.m[L].hide = false; C.lod = L; } }
  if (need.length && budget <= 99) { need.sort((a, b) => a[0] - b[0]); for (const [, C, L] of need.slice(0, budget)) landNeed(C, L); } // the closest first
}

/* ---------- the sea: flat, with the depth in every corner (for the colour and the foam) ---------- */
const SEAM = [];
function buildSea() {
  const b = new Build(), id = new Map(), v = (x, z) => { const k = x * 4096 + z; let q = id.get(k); if (q === undefined) { const h = Math.abs(x) > HALF || Math.abs(z) > HALF ? -14 : gh(x, z), dp = Math.min(14, -h); q = b.vert(x, 0, z, 0, 1, 0, 255, 255, 255, 255, MT.sea, 0, 0, 0, dp, 0); id.set(k, q); } return q; };
  const quad = (x, z, s) => { const a = v(x, z), c = v(x, z + s), d = v(x + s, z), f = v(x + s, z + s); b.I.push(a, c, d, d, c, f); };
  for (let z = -HALF; z < HALF; z += 20) for (let x = -HALF; x < HALF; x += 20) { let mn = 99, mx = -99; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) { const h = gh(x + i * 2, z + j * 2); mn = Math.min(mn, h); mx = Math.max(mx, h); } if (mn > .3) continue; if (mx < -3.2) { quad(x, z, 20); continue; } for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { let m = 99; for (let q = 0; q <= 2; q++) for (let w = 0; w <= 2; w++) m = Math.min(m, gh(x + i * 4 + q * 2, z + j * 4 + w * 2)); if (m < .3) quad(x + i * 4, z + j * 4, 4); } }
  const O = 3000, S_ = 300; for (let z = -O; z < O; z += S_) for (let x = -O; x < O; x += S_) if (x < -HALF || z < -HALF || x >= HALF || z >= HALF) quad(x, z, S_);
  for (const m of E.cells(b, 160, 'sea')) { m.noSh = 1; m.blend = 1; m.alpha = .999; m.thin = null; m.cell = 0; SEAM.push(m); E.stat.push(m); }
}
/* ---------- mountain rivers: a ribbon of water that follows the bed, white where it falls ---------- */
// mossy (or snowy) boulders where a river comes out of the mountain, and here and there along its banks
const hexc = c => '#' + [0, 1, 2].map(k => Math.round(clamp(c[k], 0, 255)).toString(16).padStart(2, '0')).join('');
function riverRocks(R) {
  const b = new Build(), P = R.pts, S = R.S, q = rng(P.length * 7 + Math.abs(P[0][0]) * 3 + 11), put = (x, z, s, y0 = -1e9) => { const g = gh(x, z), y = Math.max(g, y0), top = landCol(x, z, Math.max(g, 1.5), .95); b.add(G.blob(Math.floor(q() * 9) + 1, .2, 11, 8), T(x, y + s * .22, z, q() * .5, q() * TAU, q() * .5, s * (1 + q() * .3), s * (.72 + q() * .3), s), '#857c70', MT.rock, { top: hexc(top.map(v => v * .75 + 45)), ao: .35 }); };
  const d = V.norm([P[2][0] - P[0][0], 0, P[2][1] - P[0][1]]), n = [-d[2], 0, d[0]]; for (let k = 0; k < 9; k++) { const a = (k / 8 - .5) * 3.7, r = R.w * (1.02 + q() * .22), s = .95 + q() * .75; put(P[0][0] - d[0] * Math.cos(a) * r * .75 + n[0] * Math.sin(a) * r, P[0][1] - d[2] * Math.cos(a) * r * .75 + n[2] * Math.sin(a) * r, s, S[0] - .75); }
  for (let i = 4; i < P.length - 7; i += 2) { const st = (S[i] - S[i + 2]) / 2.6, e = i % 4 ? 1 : -1; if (q() > (st > .25 ? .85 : .3)) continue; const D = V.norm([P[i + 1][0] - P[i - 1][0], 0, P[i + 1][1] - P[i - 1][1]]), w = R.w * (1.02 + q() * .2); put(P[i][0] - D[2] * w * e, P[i][1] + D[0] * w * e, .4 + q() * (st > .25 ? .75 : .45), S[i] - .45); }
  const m = b.mesh(); m.far = 300; m.key = 'riverrock'; E.stat.push(m);
}
function buildRivers() {
  for (const R of MRIV) { const b = new Build(), P = R.pts, S = R.S, W_ = 6, rows = []; let along = 0;
    for (let i = 0; i < P.length; i++) { if (i) along += Math.hypot(P[i][0] - P[i - 1][0], S[i] - S[i - 1], P[i][1] - P[i - 1][1]); const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, j = Math.min(S.length - 1, i + 2), run = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) || 1, f = i < 2 ? .8 : sstep(.22, .8, (S[i] - S[j]) / run), w = (R.w + 1.2 + f * .5) * (i < 4 ? Math.sqrt(1 - ((4 - i) / 4.4) ** 2) : 1), y = S[i] - .16 - sstep(6, 0, P.length - 1 - i) * .3, N = V.norm([dx / l * f, 1, dz / l * f]), row = [];
      for (let q = 0; q <= W_; q++) { const u = q / W_ * 2 - 1, e = Math.abs(u), k = clamp(f + (e > .8 ? .5 : 0), 0, 1), c_ = mix3c([84, 188, 214], [150, 214, 236], k); const X_ = P[i][0] + nx * w * u, Z_ = P[i][1] + nz * w * u; row.push(b.vert(X_, Math.max(y + (1 - u * u) * .05, e < .7 ? gh(X_, Z_) + .1 : -9), Z_, N[0], N[1], N[2], c_[0], c_[1], c_[2], 255 * (1 - k * .5), MT.water, 0, 0, 1, u, along)); } rows.push(row); }
    for (let i = 0; i < rows.length - 1; i++) for (let q = 0; q < W_; q++) { const a = rows[i][q], c = rows[i + 1][q], d = rows[i][q + 1], f = rows[i + 1][q + 1]; b.I.push(a, d, c, d, f, c); }
    const m = b.mesh(); m.noSh = 1; m.far = 620; m.key = 'river'; E.stat.push(m); riverRocks(R); }
}
/* ---------- lava: the lake in the crater, and a stream down to T-Rex Volcano ---------- */
const LAVA = [[0, 0]]; // the stream (filled below): x, z
function buildLava() {
  const b = new Build(); b.add(G.disc(40), T(VOLC.x, VOLC.y + 2.2, VOLC.z, 0, 0, 0, VOLC.r + 1.5, 1, VOLC.r + 1.5), '#ff7a1f', MT.lava); const z0 = zoneOf('volcano'); LAVA.length = 0; let x = VOLC.x - 6, z = VOLC.z + 12.5, vx = -.35, vz = 1; for (let k = 0; k < 40; k++) { LAVA.push([x, z]); const n = gn(x, z, 2.5); vx = lerp(vx, n[0] * 1.5 + (z0.c[0] - 14 - x) * .012, .35); vz = lerp(vz, n[2] * 1.5 + .45, .35); const l = Math.hypot(vx, vz); x += vx / l * 2; z += vz / l * 2; if (z > z0.c[1] - z0.r * .62) break; }
  for (let i = 0; i < LAVA.length - 1; i++) { const [ax, az] = LAVA[i], [cx, cz] = LAVA[i + 1], d = V.norm([cx - ax, 0, cz - az]), s = [-d[2], 0, d[0]], w0 = 1.1 + i / LAVA.length * 1.4 + Math.sin(i * .9) * .25, w1 = 1.1 + (i + 1) / LAVA.length * 1.4 + Math.sin((i + 1) * .9) * .25, q = (x, z, w, e) => { const X_ = x + s[0] * w * e, Z_ = z + s[2] * w * e; return b.vert(X_, Math.max(gh(X_, Z_), gh(x, z) - .1) + .16 + (1 - e * e) * .14, Z_, 0, 1, 0, 255, 122, 31, 255, MT.lava, 0, 0, 0, 0, 0); }; for (const [e, f] of [[-1, 0], [0, 1]]) { const a = q(ax, az, w0, e), c = q(cx, cz, w1, e), g = q(ax, az, w0, f), h = q(cx, cz, w1, f); b.I.push(a, g, c, g, h, c); } }
  const e = LAVA[LAVA.length - 1]; z0.lava = e; b.add(G.disc(28), T(e[0], gh(e[0], e[1]) + .22, e[1] + 1.5, 0, 0, 0, 4.6, 1, 3.9), '#ff7a1f', MT.lava); const m = b.mesh(); m.noSh = 1; m.key = 'lava'; E.stat.push(m); m.far = 1400;
}
