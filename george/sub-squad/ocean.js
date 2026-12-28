'use strict';
/* Sub Squad: the sea. One big world: the sea bed with its ten places, the islands that stick out of the water, the surface (from above and from below)
   and the light under water. x = east, z = south, y = 0 is the surface of the sea. 1 unit is about 1 metre. */
const SUN = V.norm([.34, .86, .32]), HALF = 600, HGS = 1.5, HGN = 800, HW = HGN + 1, HG = new Float32Array(HW * HW), WDEF = {}, BLD = {};
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };
const C3 = h => { const v = hx(h); return [v[0], v[1], v[2]]; }, mix3c = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/* ---------- the ten places. c: middle, r: how big, h: depth of the bottom, g: colour of the ground, rk: of the rocks.
   Light: a = from above, b = around you, c_ = below, vis = how far you can see, cau = dancing light on the bottom, sun = how bright ---------- */
const ZONES = [
  { id: 'cheese', c: [0, 0], r: 70, h: -9, free: 1, g: '#ecd29a', rk: '#b59a86', a: [.5, 1.0, .93], b: [.075, .52, .6], c_: [.05, .33, .4], vis: 140, cau: 1.1, sun: 1.15 },
  { id: 'jelly', c: [250, -125], r: 72, h: -24, free: 1, g: '#b9b27a', rk: '#7f8a68', a: [.55, .95, .5], b: [.05, .34, .27], c_: [.012, .1, .085], vis: 105, cau: .75, sun: 1.05 },
  { id: 'fizz', c: [-240, -140], r: 70, h: -18, free: 1, g: '#e4bda0', rk: '#c48a86', a: [.42, .8, .95], b: [.06, .4, .64], c_: [.035, .2, .38], vis: 130, cau: 1, sun: .98 },
  { id: 'disco', c: [-390, 145], r: 72, h: -34, g: '#7f78c8', rk: '#5b4f9a', a: [.25, .26, .72], b: [.055, .06, .36], c_: [.02, .012, .13], vis: 100, cau: .4, sun: .62 },
  { id: 'volcano', c: [390, 180], r: 74, h: -38, g: '#9a8278', rk: '#6b5a58', a: [.66, .56, .52], b: [.19, .16, .21], c_: [.18, .06, .03], vis: 100, cau: .3, sun: .95 },
  { id: 'icecream', c: [50, -390], r: 76, h: -14, g: '#b9cfe4', rk: '#86a8c8', a: [.42, .66, .92], b: [.1, .38, .64], c_: [.05, .2, .42], vis: 125, cau: .8, sun: .84 },
  { id: 'dino', c: [-50, 390], r: 78, h: -78, g: '#59607e', rk: '#40455f', a: [.055, .17, .32], b: [.008, .034, .082], c_: [.002, .006, .018], vis: 76, cau: 0, sun: .27 },
  { id: 'pirate', c: [390, -315], r: 80, h: -20, g: '#dcc084', rk: '#a89272', a: [.56, .95, .8], b: [.07, .42, .44], c_: [.035, .2, .22], vis: 120, cau: .95, sun: 1.0 },
  { id: 'toy', c: [-380, -340], r: 84, h: -44, g: '#a9b6bf', rk: '#7f8c98', a: [.36, .8, .88], b: [.03, .22, .33], c_: [.01, .07, .13], vis: 115, cau: .5, sun: .82 },
  { id: 'rainbow', c: [235, 430], r: 84, h: -28, g: '#cdb0e6', rk: '#a684c4', a: [.5, .6, .86], b: [.14, .22, .6], c_: [.07, .07, .3], vis: 125, cau: .85, sun: .98 }
];
const WILD = { a: [.32, .82, .9], b: [.03, .3, .47], c_: [.008, .08, .18], vis: 115, cau: .65, sun: .95 };
const zoneOf = id => ZONES.find(Z => Z.id === id), zoneAt = (x, z, k = 1.1) => ZONES.find(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k) || null;
// land that comes out of the water. k: sand, volcano, rock, ice; p: the shape from the middle to the foot [how far (1 = the water line), height]
const ISL = [
  { id: 'home', x: -48, z: -34, r: 25, h: 4.6, k: 'sand', s: 1 }, { id: 'volcano', x: 508, z: 286, r: 52, h: 42, k: 'volcano', s: 2 }, { id: 'pirate', x: 456, z: -396, r: 36, h: 8, k: 'sand', s: 3 }, { id: 'berg', x: 78, z: -418, r: 21, h: 15, k: 'ice', s: 4 },
  { id: 'light', x: -128, z: 62, r: 11, h: 4.4, k: 'rock', s: 5 }, { id: 'palm1', x: 136, z: 128, r: 13, h: 2.8, k: 'sand', s: 6 }, { id: 'palm2', x: -492, z: -70, r: 15, h: 3.2, k: 'sand', s: 7 }, { id: 'palm3', x: 332, z: 352, r: 12, h: 2.6, k: 'sand', s: 8 }, { id: 'rock2', x: 180, z: -270, r: 9, h: 5, k: 'rock', s: 9 }, { id: 'berg2', x: -30, z: -500, r: 15, h: 9, k: 'ice', s: 10 }
];
const islandR = (I, a) => I.r * (1 + .13 * Math.sin(a * 3 + I.s * 2.1) + .07 * Math.sin(a * 5 + I.s) + (I.k === 'ice' || I.k === 'rock' ? .06 * Math.sin(a * 9 + I.s * 3) : 0)), PROF = { sand: [[0, 1], [.4, .86], [.68, .5], [.86, .2], [1, -.02], [1.2, -.5], [1.5, -1.5]], rock: [[0, 1], [.45, .9], [.75, .6], [.95, .15], [1.03, -.4], [1.3, -1.6], [1.6, -2.6]], ice: [[0, 1], [.35, .93], [.6, .7], [.86, .5], [.985, .28], [1.05, -.45], [1.25, -.85], [1.6, -1.1]], volcano: [[0, .8], [.1, .8], [.17, 1], [.3, .78], [.55, .4], [.8, .12], [1, -.005], [1.18, -.2], [1.5, -.86], [1.7, -1]] };
const profAt = (P, t) => { for (let i = 0; i < P.length - 1; i++) if (t < P[i + 1][0]) { const u = (t - P[i][0]) / (P[i + 1][0] - P[i][0]), q = u * u * (3 - 2 * u); return lerp(P[i][1], P[i + 1][1], lerp(u, q, .5)); } return P[P.length - 1][1]; };
const islandAt = (x, z, k = 1.1) => ISL.find(I => Math.hypot(x - I.x, z - I.z) < I.r * k) || null;
// a deep gorge runs through the south
const GORGE = [[-640, 470], [-420, 452], [-240, 430], [-50, 392], [40, 470], [130, 556], [300, 582], [460, 560], [640, 480]];
const lineD = (P, x, z) => { let best = 1e9, bi = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bi = i + t; } } return [best, bi]; };

/* ---------- heights ---------- */
function hRaw(x, z) {
  const n1 = vnoise(x * .0085 + 3, z * .0085), n2 = vnoise(x * .026, z * .026 + 9), n3 = vnoise(x * .1 + 4, z * .1), rd = 1 - Math.abs(vnoise(x * .0145 + 20, z * .0145 - 6) - .5) * 2.4; let y = -34 + (n1 - .5) * 27 + (n2 - .5) * 9 + (n3 - .5) * 1.5 + (rd > .5 ? Math.pow((rd - .5) * 2, 3) * 15 : 0); const d0 = Math.hypot(x, z);
  y = lerp(y, -15 + (n2 - .5) * 8 + (n3 - .5), .7 * sstep(230, 80, d0)); { const [g] = lineD(GORGE, x, z); if (g < 74) y = lerp(Math.min(y, -84 + (n2 - .5) * 9), y, sstep(17, 60, g + (n2 - .5) * 16)); } y = lerp(y, -62 + (n1 - .5) * 10, sstep(505, 590, Math.max(Math.abs(x), Math.abs(z), d0 * .86)));
  for (const Z of ZONES) { const dx = x - Z.c[0], dz = z - Z.c[1], d = Math.hypot(dx, dz); if (d > Z.r * 1.62) continue; const D = WDEF[Z.id], w = sstep(Z.r * 1.6, Z.r * 1.02, d + (n2 - .5) * 14), f = Z.h + (n2 - .5) * 2.4 + (n3 - .5) * .7 + (D && D.H ? D.H(dx, dz, d) : 0); y = lerp(y, f, w); }
  for (const I of ISL) { const dx = x - I.x, dz = z - I.z; if (Math.abs(dx) > I.r * 2.4 || Math.abs(dz) > I.r * 2.4) continue; const R = islandR(I, Math.atan2(dx, dz)), t = Math.hypot(dx, dz) / R, P = PROF[I.k], e = P[P.length - 1][0]; if (t > e + .6) continue; const h = profAt(P, t) * I.h * (t > .9 && I.k === 'sand' ? 1.25 : 1) + (I.k === 'ice' || I.k === 'rock' ? (n3 - .5) * 1.8 * sstep(1.1, .8, t) : I.k === 'volcano' ? (n2 - .5) * 9 * sstep(.2, .5, t) * sstep(1.1, .7, t) : (n3 - .5) * .5 * sstep(.95, .7, t)); y = t < e - .25 ? Math.max(h, y < h ? y : Math.min(y, h)) : lerp(h, y, sstep(e - .25, e + .6, t)); }
  return y;
}
// height of the ground at a place, exactly as it is drawn
function gh(x, z) { const fx = clamp((x + HALF) / HGS, 0, HGN - .001), fz = clamp((z + HALF) / HGS, 0, HGN - .001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * HW + i; return u + w < 1 ? HG[k] + (HG[k + 1] - HG[k]) * u + (HG[k + HW] - HG[k]) * w : HG[k + HW + 1] + (HG[k + HW] - HG[k + HW + 1]) * (1 - u) + (HG[k + 1] - HG[k + HW + 1]) * (1 - w); }
const gn = (x, z, e = 1.2) => V.norm([gh(x - e, z) - gh(x + e, z), 2 * e, gh(x, z - e) - gh(x, z + e)]), flatAt = (x, z, k = .8) => gn(x, z, 1.8)[1] > k, atG = (x, z, off = 0) => [x, gh(x, z) + off, z];
// flat spots that a place asks for: [x, z, r, height, soft edge]
const FLATS = [];
async function makeHeights(br, prog) { for (let j = 0, k = 0; j < HW; j++) { const z = j * HGS - HALF; for (let i = 0; i < HW; i++, k++) HG[k] = hRaw(i * HGS - HALF, z); if (j % 60 === 59) { prog(j / HW); await br(); } } for (const [x, z, r, h, e = 5] of FLATS) { const R = r + e, H = h ?? gh(x, z); for (let j = Math.floor((z - R + HALF) / HGS); j <= (z + R + HALF) / HGS; j++) for (let i = Math.floor((x - R + HALF) / HGS); i <= (x + R + HALF) / HGS; i++) { if (i < 0 || j < 0 || i > HGN || j > HGN) continue; const d = Math.hypot(i * HGS - HALF - x, j * HGS - HALF - z); if (d < R) { const q = j * HW + i; HG[q] = lerp(HG[q], H, sstep(R, r, d)); } } } }

/* ---------- colours of the ground. gives [r, g, b, rock 0..1, sand (+) or snow (-), ash] ---------- */
const ZC = ZONES.map(Z => ({ Z, g: C3(Z.g), rk: C3(Z.rk) })), LC = { sand: C3('#d9c594'), deep: C3('#8d8f9a'), rock: C3('#80786f'), rock2: C3('#6a6f78'), alga: C3('#7a9a52'), alga2: C3('#a85f86'), beach: C3('#f8e8b8'), grass: C3('#74b84a'), grass2: C3('#a4cc58'), ice: C3('#f2f8ff'), iceb: C3('#b4dcf6'), ash: C3('#574b48'), ashr: C3('#463b39') };
function landCol(x, z, y, ny) {
  const steep = 1 - ny, big = vnoise(x * .021 + 7, z * .021), sm = vnoise(x * .11, z * .11), mi = vnoise(x * .35 + 2, z * .35); let c = mix3c(LC.sand, LC.deep, sstep(-22, -62, y)), rc = mix3c(LC.rock, LC.rock2, vnoise(x * .06, y * .2 + z * .06)), sd = 1, ash = 0, rock = Math.max(sstep(.13, .34, steep + (sm - .5) * .12), sstep(.66, .78, big + (sm - .5) * .3) * .85);
  rc = mix3c(rc, big > .5 ? LC.alga : LC.alga2, sstep(.45, .8, sm) * .45 * sstep(-58, -30, y));
  for (const q of ZC) { const dx = x - q.Z.c[0], dz = z - q.Z.c[1], r = q.Z.r, d = Math.hypot(dx, dz); if (d > r * 1.75) continue; const w = sstep(r * 1.7, r * 1.02, d + (big - .5) * 26); c = mix3c(c, q.g, w); rc = mix3c(rc, q.rk, w); rock = lerp(rock, sstep(.15, .34, steep + (sm - .5) * .1), w); if (q.Z.id === 'volcano') ash = Math.max(ash, w); if (q.Z.id === 'icecream') sd = lerp(sd, -.9, w * sstep(.3, .6, sm + .25)); const D = WDEF[q.Z.id]; if (D && D.col && w > .3) { const e = D.col(dx, dz, y, ny, c, sm, mi); if (e) { c = e; if (e[3] !== undefined) rock = Math.max(rock * (1 - w), e[3]); if (e[4] !== undefined) sd = e[4]; } } }
  c = mix3c(c, [c[0] * .82, c[1] * .84, c[2] * .86], sstep(.4, .75, mi) * .5);
  if (y > -5) { const I = islandAt(x, z, 1.7); if (I) { const e = sstep(-5, -1.5, y); if (I.k === 'ice') { c = mix3c(c, y < .3 ? LC.iceb : LC.ice, e); rc = mix3c(rc, LC.iceb, e); sd = lerp(sd, -1, e); rock *= 1 - e; } else if (I.k === 'volcano') { c = mix3c(c, y < 1.5 ? C3('#6b625c') : LC.ash, e); rc = mix3c(rc, LC.ashr, e); ash = 1; if (y > 2 && y < 17 && steep < .5) { const g = sstep(2, 4, y) * sstep(17, 10, y + (sm - .5) * 8) * .85; c = mix3c(c, LC.grass, g); sd = lerp(1, 0, g); } else sd = .5; rock = Math.max(rock, sstep(.2, .4, steep)); }
    else { c = mix3c(c, LC.beach, e); const g = sstep(1.2, 1.9, y + (sm - .5) * .7) * (I.k === 'rock' ? .7 : 1); if (g > 0) { c = mix3c(c, mix3c(LC.grass, LC.grass2, big), g); sd = 1 - g; } rock = I.k === 'rock' ? Math.max(sstep(.16, .34, steep), rock * (1 - g)) : lerp(rock, sstep(.3, .5, steep), e); } } }
  if (rock > 0) c = mix3c(c, rc, rock); const n = .94 + .12 * sm; return [c[0] * n, c[1] * n, c[2] * n, rock, sd, ash > .5 ? 1 : 0];
}

/* ---------- the ground in pieces: four versions of each, from fine to coarse ---------- */
const CHN = 40, CHM = CHN * HGS, CHC = Math.ceil(HGN / CHN), LODS = [1, 2, 4, 8], CHUNKS = [], hAt = (i, j) => HG[clamp(j, 0, HGN) * HW + clamp(i, 0, HGN)];
function makeChunks() { for (let cj = 0; cj < CHC; cj++) for (let ci = 0; ci < CHC; ci++) { let mx = -999, mn = 999; for (let j = 0; j <= CHN; j += 2) for (let i = 0; i <= CHN; i += 2) { const h = hAt(ci * CHN + i, cj * CHN + j); mx = Math.max(mx, h); mn = Math.min(mn, h); } CHUNKS.push({ ci, cj, mx, mn, c: [(ci + .5) * CHM - HALF, (mx + mn) / 2, (cj + .5) * CHM - HALF], m: [null, null, null, null], lod: -1 }); } }
function chunkMesh(C, L) {
  const st = LODS[L], n = CHN / st, b = new Build(), i0 = C.ci * CHN, j0 = C.cj * CHN, e = Math.max(1, st >> 1), K = [], V_ = (i, j, dy = 0) => { i = clamp(i, 0, HGN); j = clamp(j, 0, HGN); const y = hAt(i, j), x = i * HGS - HALF, z = j * HGS - HALF, N = V.norm([(hAt(i - e, j) - hAt(i + e, j)), 2 * e * HGS, (hAt(i, j - e) - hAt(i, j + e))]), c = landCol(x, z, y, N[1]), cv = (hAt(i - 3, j) + hAt(i + 3, j) + hAt(i, j - 3) + hAt(i, j + 3)) / 4 - y; return b.vert(x, y - dy, z, N[0], N[1], N[2], clamp(c[0], 0, 255), clamp(c[1], 0, 255), clamp(c[2], 0, 255), 255 * clamp(1 - Math.max(0, cv) * .2, .5, 1), MT.land, 0, 0, c[5], c[3], c[4]); };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) K.push(V_(i0 + i * st, j0 + j * st)); const at_ = (i, j) => K[j * (n + 1) + i];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = at_(i, j), c = at_(i, j + 1), d = at_(i + 1, j), f = at_(i + 1, j + 1); b.I.push(a, c, d, d, c, f); } const ns = b.I.length;
  // a skirt hides the cracks between fine and coarse pieces
  const sk = (q, flip) => { let p = null; for (const [i, j] of q) { const t = V_(i0 + i * st, j0 + j * st, .02 * st), o = V_(i0 + i * st, j0 + j * st, 1.2 + st * .9); if (p) flip ? b.I.push(p[0], t, p[1], t, o, p[1]) : b.I.push(p[0], p[1], t, t, p[1], o); p = [t, o]; } }, R = Array.from({ length: n + 1 }, (_, k) => k);
  sk(R.map(k => [k, 0]), true); sk(R.map(k => [k, n]), false); sk(R.map(k => [0, k]), false); sk(R.map(k => [n, k]), true); const m = b.mesh(); m.ns = ns; m.key = 'land' + L; m.noSh = L > 1; return m;
}
function landNeed(C, L) { if (!C.m[L]) { const m = C.m[L] = chunkMesh(C, L); m.hide = true; E.stat.push(m); return true; } return false; }
// shows the right version of every piece. budget: how many new ones may be made now
function landTick(eye, budget = 1) {
  const k = E.q === 0 ? .6 : E.q === 1 ? .85 : 1, need = [], up = eye[1] > 0, D0 = up ? [150, 320, 600] : [58, 100, 170], far = up ? 1500 : 185;
  for (const C of CHUNKS) { const d = Math.max(0, Math.hypot(C.c[0] - eye[0], C.c[2] - eye[2]) - CHM * .62); let L = up && C.mx < (d < 170 ? -13.8 : -6) || d > far ? -1 : d < D0[0] * k ? 0 : d < D0[1] * k ? 1 : d < D0[2] * k ? 2 : 3; if (L >= 0 && L < C.lod && C.lod >= 0 && d > D0[L] * k - 9) L = C.lod; // not to and fro on the border
    if (L < 0) { if (C.lod >= 0) { if (C.m[C.lod]) C.m[C.lod].hide = true; C.lod = -1; } continue; }
    if (!C.m[L]) { need.push([d, C, L]); if (budget > 99) landNeed(C, L); else { let q = -1; for (let i = L + 1; i < 4 && q < 0; i++) if (C.m[i]) q = i; for (let i = L - 1; i >= 0 && q < 0; i--) if (C.m[i]) q = i; if (q < 0) { landNeed(C, 3); q = 3; } L = q; } }
    if (L !== C.lod) { if (C.lod >= 0 && C.m[C.lod]) C.m[C.lod].hide = true; C.m[L].hide = false; C.lod = L; } }
  if (need.length && budget <= 99) { need.sort((a, b) => a[0] - b[0]); for (const [, C, L] of need.slice(0, budget)) landNeed(C, L); } // the closest first
}

/* ---------- the surface: from above flat, with the depth in every corner (for the colour and the foam); from below a silver ceiling ---------- */
const SEAM = []; let seaUp = null;
function buildSea() {
  const b = new Build(), id = new Map(), v = (x, z) => { const k = x * 4096 + z; let q = id.get(k); if (q === undefined) { const h = Math.abs(x) > HALF || Math.abs(z) > HALF ? -14 : gh(x, z), dp = Math.min(14, -h); q = b.vert(x, 0, z, 0, 1, 0, 255, 255, 255, 255, MT.sea, 0, 0, 0, dp, 0); id.set(k, q); } return q; }, quad = (x, z, s) => { const a = v(x, z), c = v(x, z + s), d = v(x + s, z), f = v(x + s, z + s); b.I.push(a, c, d, d, c, f); };
  for (let z = -HALF; z < HALF; z += 20) for (let x = -HALF; x < HALF; x += 20) { let mn = 99, mx = -99; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) { const h = gh(x + i * 2, z + j * 2); mn = Math.min(mn, h); mx = Math.max(mx, h); } if (mn > .3) continue; if (mx < -3.2) { quad(x, z, 20); continue; } for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { let m = 99; for (let q = 0; q <= 2; q++) for (let w = 0; w <= 2; w++) m = Math.min(m, gh(x + i * 2 + q, z + j * 2 + w)); if (m < .3) quad(x + i * 2, z + j * 2, 2); } }
  const O = 3000, S_ = 300; for (let z = -O; z < O; z += S_) for (let x = -O; x < O; x += S_) if (x < -HALF || z < -HALF || x >= HALF || z >= HALF) quad(x, z, S_);
  for (const m of E.cells(b, 200, 'sea')) { m.noSh = 1; m.blend = 1; m.alpha = .999; m.thin = null; m.cell = 0; m.hide = true; SEAM.push(m); E.stat.push(m); }
  const u = new Build(), n = 18, s = 24, K = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) K.push(u.vert((i - n / 2) * s, 0, (j - n / 2) * s, 0, 1, 0, 255, 255, 255, 255, MT.sea, 0, 0, 0, 9, 0)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; u.I.push(K[a], K[a + 1], K[c], K[a + 1], K[c + 1], K[c]); } seaUp = u.mesh(); seaUp.key = 'seaup';
}

/* ---------- light. Under water it depends on where you are and how deep ---------- */
let ENV = { sun: SUN, sunC: [1, 1, 1], sky: [.5, .6, .7], gnd: [.3, .3, .3], fog: .016, fogMin: 10, fill: .85, disc: 0 }, UND = 1, LOOK = null; // UND: is the camera under water?
const AIR = { sun: SUN, sunC: [1.3, 1.18, .96], sky: [.52, .64, .84], gnd: [.36, .4, .38], fog: .00125, fogMin: 150, fill: .8, disc: 1, cau: .5, uw: { on: 0, abs: .06, sh: 1, a: [0, 0, 0], b: [0, 0, 0], c: [0, 0, 0] } };
function lightAt(x, y, z) {
  const o = { a: [0, 0, 0], b: [0, 0, 0], c_: [0, 0, 0], vis: 0, cau: 0, sun: 0 }; let s = 0, m = 0; const put = (Z, w) => { s += w; for (const k of ['a', 'b', 'c_']) for (let i = 0; i < 3; i++) o[k][i] += Z[k][i] * w; o.vis += Z.vis * w; o.cau += Z.cau * w; o.sun += Z.sun * w; };
  for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]); if (d > Z.r * 1.9) continue; let w = sstep(Z.r * 1.85, Z.r * .95, d); if (Z.id === 'dino') w *= sstep(-24, -58, y); if (w > 0) { put(Z, w); m = Math.max(m, w); } } if (m < 1) put(WILD, 1 - m); for (const k of ['a', 'b', 'c_']) for (let i = 0; i < 3; i++) o[k][i] /= s; o.vis /= s; o.cau /= s; o.sun /= s; return o;
}
function lightTick(dt, snap) {
  const e = camE, u = e[1] < 0 ? 1 : 0; if (u !== UND) { UND = u; for (const m of SEAM) m.hide = !!u; bakeNow = 1; } if (!u) { ENV = AIR; LOOK = null; return; }
  const t = lightAt(e[0], e[1], e[2]), k = snap || !LOOK ? 1 : 1 - Math.exp(-dt * 1.7); if (!LOOK) LOOK = JSON.parse(JSON.stringify(t)); for (const q of ['a', 'b', 'c_']) for (let i = 0; i < 3; i++) LOOK[q][i] = lerp(LOOK[q][i], t[q][i], k); for (const q of ['vis', 'cau', 'sun']) LOOK[q] = lerp(LOOK[q], t[q], k);
  const L = LOOK, dp = Math.max(0, -e[1]), f = Math.exp(-dp * .0062), g = .55 + .45 * f, s = L.sun * (.5 + .5 * f), up = v => v.map(q => q * (.35 + .65 * f)), lum = (L.b[0] + L.b[1] + L.b[2]) / 3; // deeper is darker
  ENV = { sun: SUN, sunC: [.92 * s, .9 * s, .82 * s], sky: [(.17 + L.a[0] * .34) * g, (.2 + L.a[1] * .34) * g, (.24 + L.a[2] * .35) * g], gnd: [.08 + L.b[0] * .9, .1 + L.b[1] * .6, .12 + L.b[2] * .55], fog: 2.05 / (L.vis - 9), fogMin: 9, fill: .72 + Math.min(.2, lum * .4), disc: 0, cau: L.cau * sstep(62, 12, dp) * .95, shK: 1, uw: { on: 1, abs: .012, sh: .25 + .75 * f, a: up(L.a), b: L.b.map(q => q * g), c: L.c_ } };
}
/* ---------- the sky above the sea ---------- */
let SKYID = ''; const SKIES = {
  day() { return SKY.make([[90, '#2a86dc'], [45, '#55aaf0'], [18, '#9ad4fa'], [5, '#d4f0fc'], [0, '#eefaff'], [-2, '#8fd0ea'], [-20, '#2f86b4']], g => { SKY.glow(g, skyX(SUN), 60, 420, 'rgba(255,244,200,.8)', .6); SKY.clouds(g, 11, 8, 26, 26, 62, '#ffffff', '#bcd8f2', 5); SKY.clouds(g, 7, 30, 52, 30, 60, '#ffffff', '#c8def4', 9, .85); }); },
  polar() { const c = SKY.make([[90, '#22306e'], [50, '#3f5aa8'], [22, '#8a8fd0'], [8, '#f0b8c8'], [1, '#ffe2c4'], [-2, '#a8c4dc'], [-20, '#3a6a94']], g => { SKY.stars(g, 160, 8); SKY.aurora(g); SKY.clouds(g, 6, 6, 12, 18, 34, '#fff2f0', '#c8b4d4', 3, .8); }); return c; },
  smoky() { return SKY.make([[90, '#3a5a9a'], [45, '#7a86b0'], [20, '#e0a080'], [6, '#ffc888'], [0, '#ffe4b8'], [-2, '#c09a80'], [-20, '#4a5a78']], g => { SKY.glow(g, skyX(SUN), 50, 420, 'rgba(255,190,110,.8)', .6); SKY.clouds(g, 10, 9, 30, 26, 60, '#fff0dc', '#a88a94', 11); }); },
  bow() { return SKY.make([[90, '#2a7ad8'], [45, '#6ab4f4'], [18, '#b0dcfc'], [5, '#ffe6f2'], [0, '#fff6fa'], [-2, '#a0cfe8'], [-20, '#3a80b0']], g => { SKY.rainbow(g, 620, 300, 9, .7); SKY.clouds(g, 10, 7, 24, 26, 58, '#ffffff', '#d4d0f0', 15); }); }
};
const skyWant = (x, z) => { const Z = zoneAt(x, z, 1.7); return Z ? { icecream: 'polar', volcano: 'smoky', rainbow: 'bow' }[Z.id] || 'day' : 'day'; }, setSky = id => { if (SKYID === id) return; SKYID = id; E.setSky(SKIES[id]()); };

/* ---------- decks: floors, steps and roofs you can stand on. { x, z, ry, w, d, y: height or a function of the local place, r: round } ---------- */
const DCELL = new Map(), WSOL = new Map(), dkey = (x, z) => Math.floor(x / 24) * 1000 + Math.floor(z / 24), wkey = (x, z) => Math.floor((x + HALF) / 12) * 200 + Math.floor((z + HALF) / 12);
function deck(o) { o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); const R = o.r || Math.hypot(o.w, o.d) / 2, seen = new Set(); for (let x = o.x - R - 1; x < o.x + R + 25; x += 12) for (let z = o.z - R - 1; z < o.z + R + 25; z += 12) { const k = dkey(Math.min(x, o.x + R + 1), Math.min(z, o.z + R + 1)); if (!seen.has(k)) { seen.add(k); if (!DCELL.has(k)) DCELL.set(k, []); DCELL.get(k).push(o); } } return o; }
const inDeck = (o, x, z, m = 0) => { const dx = x - o.x, dz = z - o.z; if (o.r) return dx * dx + dz * dz <= (o.r + m) * (o.r + m); const a = dx * o.c - dz * o.s, b = dx * o.s + dz * o.c; return Math.abs(a) <= o.w / 2 + m && Math.abs(b) <= o.d / 2 + m; };
// the floor under your feet, and what it is: a deck if you are on it (not when you are underneath), something that moves, or the ground
let FLR = null;
function floorAt(x, z, y = 1e9) { let h = gh(x, z); FLR = null; const L = DCELL.get(dkey(x, z)); if (L) for (const o of L) { if (o.off || !inDeck(o, x, z)) continue; let t = o.y; if (typeof t === 'function') { const dx = x - o.x, dz = z - o.z; t = t(dx * o.c - dz * o.s, dx * o.s + dz * o.c); } if (t > h && t < y + 1.1) { h = t; FLR = o; } } for (const P of ACT) for (const o of P.mov) { if (o.off || o.y === undefined || o.nodeck || !inDeck(o, x, z)) continue; if (o.y > h && o.y < y + 1.1) { h = o.y; FLR = o; } } return h; }
/* ---------- things you bump into: round { x, z, r } or square { x, z, ry, w, d }, h = height of the top, y0 = of the underside ---------- */
function solidAdd(s) { const R = s.r || Math.hypot(s.w, s.d) / 2; if (!s.r) { s.c = Math.cos(s.ry || 0); s.s = Math.sin(s.ry || 0); } for (let i = Math.floor((s.x - R + HALF) / 12); i <= Math.floor((s.x + R + HALF) / 12); i++) for (let j = Math.floor((s.z - R + HALF) / 12); j <= Math.floor((s.z + R + HALF) / 12); j++) { const k = i * 200 + j; if (!WSOL.has(k)) WSOL.set(k, []); WSOL.get(k).push(s); } return s; }
// pushes a round thing (p.x, p.z, radius) out of everything solid; y: height of the feet, tall: how high it is. Gives what you hit
function pushOutOf(p, rad, y, tall = 1.7) {
  let hit = null; const i0 = Math.floor((p.x + HALF) / 12), j0 = Math.floor((p.z + HALF) / 12), n = Math.ceil(rad / 12);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const L = WSOL.get(i * 200 + j); if (!L) continue;
    for (const s of L) { if (s.off || y > s.h - .32 || s.y0 !== undefined && y + tall < s.y0) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const q = s.r + rad, l2 = dx * dx + dz * dz; if (l2 >= q * q || l2 < 1e-8) continue; const l = Math.sqrt(l2); p.x = s.x + dx / l * q; p.z = s.z + dz / l * q; hit = { s, nx: dx / l, nz: dz / l }; continue; }
      const a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, ex = s.w / 2 + rad - Math.abs(a), ez = s.d / 2 + rad - Math.abs(b); if (ex <= 0 || ez <= 0) continue;
      let na = 0, nb = 0; if (ex < ez) na = Math.sign(a) || 1; else nb = Math.sign(b) || 1; const m = Math.min(ex, ez), nx = na * s.c + nb * s.s, nz = -na * s.s + nb * s.c; p.x += nx * m; p.z += nz * m; hit = { s, nx, nz }; } }
  return hit;
}
// the underside of something above your head: you cannot swim through a roof
function ceilAt(x, z, y) { let c = 1e9; const L = WSOL.get(wkey(x, z)); if (L) for (const s of L) { if (s.off || s.y0 === undefined || s.y0 < y - .2) continue; const dx = x - s.x, dz = z - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2) c = Math.min(c, s.y0); } return c; }

/* ---------- places. Each one has its own lists; P = the open sea (always there) or one of the ten ---------- */
const mkPlace = (id, D, c, r) => ({ id, def: D, c, r, act: [], bounce: [], infos: [], stars: [], stamp: null, chest: null, little: [], qi: [], npc: null, mov: [], lamps: [], signs: [], flags: [], use: [], winds: [], used: [], fish: [], t: 0 });
const PLACES = {}; let SEA = null, W = null, ACT = [], OX = 0, OZ = 0, NEAR = false; // W: the place you are in (or the closest one), NEAR: are you really in it?
const setO = P => { OX = P ? P.c[0] : 0; OZ = P ? P.c[1] : 0; }, TL = (x, y, z, ...a) => T(x + OX, y, z + OZ, ...a), gl_ = (x, z) => gh(x + OX, z + OZ), LX = x => x + OX, LZ = z => z + OZ; // a place counts from its own middle
/* ---------- what stands where is remembered per square of 40 metres, and made when you come close ---------- */
const JC = 40, CC_ = 40, JCELL = new Map(), CCELL = new Map(); let DEC = null;
const cellOf = (M, s, x, z) => { const i = Math.floor((x + HALF) / s), j = Math.floor((z + HALF) / s), k = i * 100 + j; let c = M.get(k); if (!c) M.set(k, c = { k, i, j, x: (i + .5) * s - HALF, z: (j + .5) * s - HALF, s, L: [], m: null, n: 0, dec: null, y1: -999, W: 0 }); return c; };
const job = (nm, M, a, r = 0) => { const c = cellOf(JCELL, JC, M[12], M[14]); c.L.push([nm, M, a]); c.R = Math.max(c.R || 0, r); return M; };
const copyAt = (m, q, o = {}) => cellOf(CCELL, CC_, q[0], q[2]).L.push([m, q, o]);
const LAY = (l, M) => DEC.b(M[12], M[14], l); // a second pile for glass and other things without a shadow
function planner(P) {
  const D = P.def, R = rng(D.seed || P.id.length * 977 + P.id.charCodeAt(1) * 13), [cx, cz] = P.c, K = {
    P, D, R, cx, cz, y: (x, z) => gh(x + cx, z + cz),
    // a shape from BLD on the ground (or at height y); r: how far it sticks out
    put(nm, x, z, ry = 0, s = 1, ...a) { return this.putY(nm, x, z, gh(x + cx, z + cz), ry, s, ...a); }, putY(nm, x, z, y, ry = 0, s = 1, ...a) { return job(nm, T(x + cx, y, z + cz, 0, ry, 0, s), a, D.big || 12); },
    // copies of one mesh. o: { kind, tint, dy, sy }
    copy(m, x, z, ry = 0, s = 1, o = {}, y) { x += cx; z += cz; copyAt(m, [x, y ?? gh(x, z) + (o.dy || 0), z, ry, s, o.sy ?? s, R() * 7, o.kind || 0, ...(o.tint || [1, 1, 1])], o); },
    solid(x, z, r, h = 9, y0, y) { const g = y ?? gh(x + cx, z + cz), s = solidAdd({ x: x + cx, z: z + cz, r, h: g + h, ...(y0 !== undefined ? { y0: g + y0 } : {}) }); this.keep(x, z, r + 1.2); return s; }, box(x, z, ry, w, d, h = 9, y0, y) { const g = y ?? gh(x + cx, z + cz), s = solidAdd({ x: x + cx, z: z + cz, ry, w, d, h: g + h, ...(y0 !== undefined ? { y0: g + y0 } : {}) }); this.keep(x, z, Math.hypot(w, d) / 2 + .5); return s; },
    // a solid thing with a top you can stand on. h = height above the ground (or above o.y)
    block(x, z, ry, w, d, h, o = {}) { const y = o.y ?? gh(x + cx, z + cz); solidAdd({ x: x + cx, z: z + cz, ry, w, d, h: y + h, ...(o.y0 !== undefined ? { y0: y + o.y0 } : {}) }); deck({ x: x + cx, z: z + cz, ry, w, d, y: y + h }); if (!o.free) this.keep(x, z, Math.hypot(w, d) / 2 + .5); }, drum(x, z, r, h, o = {}) { const y = o.y ?? gh(x + cx, z + cz); solidAdd({ x: x + cx, z: z + cz, r, h: y + h, ...(o.y0 !== undefined ? { y0: y + o.y0 } : {}) }); deck({ x: x + cx, z: z + cz, r, y: y + h }); if (!o.free) this.keep(x, z, r + .8); },
    keep(x, z, q) { P.used.push([x, z, q]); },
    deck(x, z, ry, w, d, y, o = {}) { const g = o.abs ? 0 : gh(x + cx, z + cz); return deck({ x: x + cx, z: z + cz, ry, w, d, y: typeof y === 'function' ? (a, b) => g + y(a, b) : g + y, ...o }); },
    // a ramp from a to b (points [x, y, z], y = real height) of width w; steps: n
    ramp(a, b, w, o = {}) { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), f = o.n ? u => Math.ceil(u * o.n) / o.n : u => u; return deck({ x: (a[0] + b[0]) / 2 + cx, z: (a[2] + b[2]) / 2 + cz, ry, w, d: L + (o.over ?? .5), y: (p, q) => lerp(a[1], b[1], clamp(f(clamp(q / L + .5, 0, 1)), 0, 1)), ...o }); },
    // the next photo place (see FACTS in data.js). at: what is in the picture [x, y, z] with the real height, eye: where the camera stands
    photo(x, z, r, o = {}) { const n = P.infos.length, f = (FACTS[P.id] || [])[n], u = p => p && [p[0] + cx, p[1], p[2] + cz]; if (o.eye) this.keep(o.eye[0], o.eye[2], 1.6); if (f) P.infos.push({ id: P.id + ':' + n, n, x: x + cx, z: z + cz, rad: r, name: f[0], fact: f[1], y: o.y, at: u(o.at) || [x + cx, gh(x + cx, z + cz) + 3, z + cz], eye: u(o.eye), fov: o.fov, me: o.me && [o.me[0] + cx, o.me[1] + cz, o.me[2]], P }); },
    lamp(x, y, z, r, c = [1, .78, .45], o = {}) { const L = { p: [x + cx, y, z + cz], r, c, ...o }; P.lamps.push(L); return L; }, word(x, y, z, ry, txt, w, h, o) { P.signs.push({ M: T(x + cx, y, z + cz, o && o.rx || 0, ry, 0, w, h, 1), txt, o: o || {} }); },
    // you bounce up from it; pow: how hard
    bounce(x, z, r, pow, o = {}) { const y = o.y ?? gh(x + cx, z + cz), q = { x: x + cx, z: z + cz, r, pow, y, t: 9, c: o.c ?? '#ff8ab8', kind: o.kind || 'sponge', ...o, }; q.y = y; P.bounce.push(q); this.keep(x, z, r + 1); return q; },
    // a stream of water: upwards (vent) with o.v, or in a direction with o.dir
    wind(x, z, r, h, o = {}) { const q = { x: x + cx, z: z + cz, r, h, y: o.y ?? gh(x + cx, z + cz), ...o }; P.winds.push(q); return q; },
    mov(o) { o.x = (o.x || 0) + cx; o.z = (o.z || 0) + cz; o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); o.P = P; P.mov.push(o); return o; }, act(o) { P.act.push(o); return o; }, use(o) { if (o.x !== undefined) { o.x += cx; o.z += cz; } o.P = P; P.use.push(o); return o; }, fish(id, x, y, z, o = {}) { P.fish.push({ id, x: x + cx, y, z: z + cz, P, ...o }); },
    // places without anything else, for things that lie around
    sp(n, r0, r1, gap = 4, o = {}) { const out = []; let t = 0; while (out.length < n && t++ < 3000) { const a = R() * TAU, d = Math.sqrt(R() * (r1 * r1 - r0 * r0) + r0 * r0), x = (o.x || 0) + Math.cos(a) * d, z = (o.z || 0) + Math.sin(a) * d, f = t > 2000 ? .6 : 1; if (o.ok && !o.ok(x, z) || !flatAt(x + cx, z + cz, o.flat ?? .82) || gh(x + cx, z + cz) > (o.top ?? -3) || P.used.some(u => Math.hypot(u[0] - x, u[1] - z) < u[2] + gap * .5 * f)) continue; out.push([x, z]); P.used.push([x, z, gap * .5]); } return out; },
    scatter(m, n, r0, r1, gap, s0 = .8, s1 = 1.3, o = {}) { for (const [x, z] of this.sp(n, r0, r1, gap, o)) { const s = lerp(s0, s1, R()), q = Array.isArray(m) ? m[Math.floor(R() * m.length)] : m; this.copy(q, x, z, R() * TAU, s, { ...o, dy: (o.dy ?? -.06) * s, tint: o.tints ? o.tints[Math.floor(R() * o.tints.length)] : o.tint }); if (o.r) { solidAdd({ x: x + cx, z: z + cz, r: o.r * s, h: gh(x + cx, z + cz) + (o.h || 6) * s }); if (o.dk) deck({ x: x + cx, z: z + cz, r: o.r * s, y: gh(x + cx, z + cz) + o.h * s }); } } }
  }; return K;
}
/* ---------- making the shapes of a square, a few milliseconds at a time ---------- */
const GEOQ = () => E.q === 2 ? 1 : E.q ? .75 : .55;
function cellStep(c, ms) {
  if (!c.dec) { c.dec = new Decor(1e5); c.n = 0; } DEC = c.dec; const t0 = performance.now(); G.m = GEOQ(); try { while (c.n < c.L.length) { const [nm, M, a] = c.L[c.n++], r = Math.hypot(M[0], M[2]); if (!BLD[nm]) { console.warn('no shape ' + nm); continue; } BLD[nm](c.dec.b(M[12], M[14]), M, ...a); if (performance.now() - t0 > ms) return false; } } finally { G.m = 1; DEC = null; }
  c.m = c.dec.done(); c.dec = null; for (const m of c.m) { m.for = null; E.stat.push(m); } return true;
}
function copyStep(c) {
  if (!c.W) { c.W = 1; wildCell(c); } const M = new Map(); for (const [f, q, o] of c.L) { const m = typeof f === 'function' ? f() : f, k = (m.id || (m.id = ++Decor.n)) + (o.noSh ? 'n' : ''); let g = M.get(k); if (!g) M.set(k, g = { m, l: [], o }); g.l.push(q); }
  c.m = [...M.values()].map(({ m, l, o }) => { const w = E.inst(m, l, { lo: m.mkLow(), lod: o.lod || 26, ...(o.noSh ? { noSh: 1 } : {}), ...(o.kind === 5 ? { noSh: 1 } : {}) }); if (o.kind === 5) { w.r += 14; w.c = w.c.slice(); } if (o.kind === 6) w.r += 3; w.key = o.kind === 5 ? 'school' : 'copy'; w.for = null; return w; }); for (const m of c.m) E.stat.push(m);
}
const freeCell = c => { const del = new Set(c.m); for (const m of c.m) E.free(m); E.stat = E.stat.filter(m => !del.has(m)); c.m = null; };
// makes what comes close; ms: how long it may take now (999 = everything that is needed)
let cellT = 0;
function cellTick(eye, ms, R = 0) {
  const far = R || (eye[1] > 0 ? 230 : 158), all = ms > 99, ex = eye[0], ez = eye[2]; let L = []; for (const c of JCELL.values()) { const d = Math.hypot(c.x - ex, c.z - ez) - 28 - Math.min(24, (c.R || 0)); if (!c.m) { if (d < far) L.push([d, c, 0]); } else if (d > 330 && !all) { freeCell(c); return; } }
  const i0 = Math.floor((ex + HALF) / CC_), j0 = Math.floor((ez + HALF) / CC_), n = Math.ceil(far / CC_); for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { if (i < 0 || j < 0 || i * CC_ >= HALF * 2 || j * CC_ >= HALF * 2) continue; const c = cellOf(CCELL, CC_, (i + .5) * CC_ - HALF, (j + .5) * CC_ - HALF); if (!c.m) { const d = Math.hypot(c.x - ex, c.z - ez) - 28; if (d < far * .84) L.push([d + 4, c, 1]); } }
  if (!all && (cellT = (cellT + 1) % 40) === 0) for (const c of CCELL.values()) if (c.m && Math.hypot(c.x - ex, c.z - ez) > 330) { freeCell(c); break; }
  if (!L.length) return 0; L.sort((a, b) => a[0] - b[0]); const t0 = performance.now(); for (const [d, c, k] of L) { if (k) copyStep(c); else while (!cellStep(c, all ? 50 : ms)) if (!all) return L.length; if (!all && performance.now() - t0 > ms * .5) break; } return L.length;
}
