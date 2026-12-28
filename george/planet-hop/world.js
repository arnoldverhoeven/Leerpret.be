'use strict';
/* Planet Hop: the planets. Every planet is a flat map that starts again at its edge (L by L metres). The picture is bent around a ball (see bend in
   engine.js), so you see a little round planet and can walk all the way round it. x = east, z = south, y = 0 is the ground, 1 unit is about 1 metre. */
const SUN = V.norm([.46, .74, .42]), HGS = 1, WDEF = {}, BLD = {}, SPACE_C = [0, 0];
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => (a % n + n) % n;
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };
// noise that fits all around a planet. u, v: place on the map (1 = once around), n: how many bumps go around
const pn = (u, v, n, s = 0) => { const X = mod(u, 1) * n, Z = mod(v, 1) * n, i = Math.floor(X), j = Math.floor(Z), fx = X - i, fz = Z - j, a = fx * fx * (3 - 2 * fx), b = fz * fz * (3 - 2 * fz), i1 = (i + 1) % n + s * 131, j1 = (j + 1) % n + s * 71, i0 = i + s * 131, j0 = j + s * 71; return lerp(lerp(hash2(i0, j0), hash2(i1, j0), a), lerp(hash2(i0, j1), hash2(i1, j1), a), b); };
const C3 = h => { const v = hx(h); return [v[0], v[1], v[2]]; }, mix3c = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/* ---------- the ten planets. L: once around the map, grav: how hard it pulls, sp: where it hangs in space, sr: how big it looks from there ---------- */
const ZONES = [
  { id: 'cheese', L: 160, grav: .55, free: 1, sp: [0, 0, 0], sr: 24 },
  { id: 'jelly', L: 160, grav: .9, free: 1, sp: [168, 26, -96], sr: 25 },
  { id: 'fizz', L: 160, grav: .85, free: 1, sp: [-176, 38, -70], sr: 23 },
  { id: 'disco', L: 160, grav: .9, sp: [-352, -18, -210], sr: 27 },
  { id: 'volcano', L: 160, grav: 1, sp: [330, -30, -250], sr: 28 },
  { id: 'icecream', L: 160, grav: .85, sp: [20, 62, -300], sr: 27 },
  { id: 'dino', L: 192, grav: 1, sp: [-190, -52, -420], sr: 30 },
  { id: 'pirate', L: 192, grav: .95, sp: [226, 44, -470], sr: 31 },
  { id: 'toy', L: 192, grav: .9, sp: [-360, 14, -590], sr: 33 },
  { id: 'rainbow', L: 192, grav: .75, sp: [40, -20, -660], sr: 37 }
].map((Z, i) => ({ ...Z, c: [4000 + i % 5 * 400, Math.floor(i / 5) * 400 - 200], R: Z.L / Math.PI }));
const zoneOf = id => ZONES.find(Z => Z.id === id);

/* ---------- heights ---------- */
let HP = null; // the planet whose map is in use now (nothing: you are in space)
const wrapD = (d, L) => d - L * Math.round(d / L), near2 = (x, z) => { if (HP) { if (x - HP.c[0] >= HP.L / 2) x -= HP.L; else if (x - HP.c[0] < -HP.L / 2) x += HP.L; if (z - HP.c[1] >= HP.L / 2) z -= HP.L; else if (z - HP.c[1] < -HP.L / 2) z += HP.L; } return [x, z]; };
// height of the ground at a place, exactly as it is drawn
function gh(x, z) { const P = HP; if (!P) return -999; const n = P.n, G_ = P.hg, fx = mod((x - P.c[0]) / HGS + n / 2, n), fz = mod((z - P.c[1]) / HGS + n / 2, n), i = Math.min(n - 1, fx | 0), j = Math.min(n - 1, fz | 0), u = fx - i, w = fz - j, i1 = i + 1 === n ? 0 : i + 1, j1 = j + 1 === n ? 0 : j + 1, b = G_[j * n + i1], c = G_[j1 * n + i]; if (u + w < 1) { const a = G_[j * n + i]; return a + (b - a) * u + (c - a) * w; } const d = G_[j1 * n + i1]; return d + (c - d) * (1 - u) + (b - d) * (1 - w); }
const gn = (x, z, e = 1.2) => V.norm([gh(x - e, z) - gh(x + e, z), 2 * e, gh(x, z - e) - gh(x, z + e)]), flatAt = (x, z, k = .8) => gn(x, z, 1.8)[1] > k, atG = (x, z, off = 0) => [x, gh(x, z) + off, z];
// what a planet can use to make its hills and colours: N(n, s) = noise with n bumps around the planet, d(x, z) = how far a place is (also the other way round)
function mapAt(P, dx, dz) { const L = P.L, u = dx / L + .5, v = dz / L + .5; return { x: dx, z: dz, L, N: (n, s) => pn(u, v, n, s), d: (x, z) => Math.hypot(wrapD(dx - x, L), wrapD(dz - z, L)), dx: x => wrapD(dx - x, L), dz: z => wrapD(dz - z, L), crater(x, z, r, dep, rim = .3) { const d = this.d(x, z) / r; return d > 1.7 ? 0 : (d < 1 ? -dep * (1 - d * d) * (1 - d * d * .35) : 0) + dep * rim * Math.exp(-Math.pow((d - 1.06) / .2, 2)); }, hill(x, z, r, h, p = 1) { const d = this.d(x, z) / r; return d >= 1 ? 0 : h * Math.pow(1 - d * d, 1 + p); }, table(x, z, r, h, e = 2.4) { return h * sstep(r + e, r, this.d(x, z)); }, line(pts) { let b = 1e9; for (let k = 0; k < pts.length - 1; k++) { const ax = wrapD(dx - pts[k][0], L), az = wrapD(dz - pts[k][1], L), vx = pts[k + 1][0] - pts[k][0], vz = pts[k + 1][1] - pts[k][1], t = clamp((ax * vx + az * vz) / (vx * vx + vz * vz || 1), 0, 1); b = Math.min(b, Math.hypot(ax - vx * t, az - vz * t)); } return b; } }; }
function makeHeights(P) {
  const D = P.def, n = P.n = Math.round(P.L / HGS), hg = P.hg = new Float32Array(n * n), h2 = P.L / 2; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) hg[k] = D.H ? D.H(mapAt(P, i * HGS - h2, j * HGS - h2)) : 0;
  for (const [x, z, r, h, e = 5] of [...(D.pad ? [[D.pad[0], D.pad[1], 5.6, null, 5]] : []), ...(D.flats || [])]) { const R = r + e, H = h ?? gh(x + P.c[0], z + P.c[1]); for (let j = Math.floor((z - R + h2) / HGS); j <= (z + R + h2) / HGS; j++) for (let i = Math.floor((x - R + h2) / HGS); i <= (x + R + h2) / HGS; i++) { const d = Math.hypot(i * HGS - h2 - x, j * HGS - h2 - z); if (d < R) { const q = mod(j, n) * n + mod(i, n); hg[q] = lerp(hg[q], H, sstep(R, r, d)); } } }
}

/* ---------- the ground in pieces ---------- */
const CHN = 32;
function chunkMesh(P, ci, cj) {
  const D = P.def, b = new Build(), n = P.n, hg = P.hg, K = [], h2 = P.L / 2, gm = D.gm ?? 0, mt = D.gmat ?? MT.plan, hAt = (i, j) => hg[mod(j, n) * n + mod(i, n)];
  for (let j = 0; j <= CHN; j++) for (let i = 0; i <= CHN; i++) { const I = ci * CHN + i, J = cj * CHN + j, y = hAt(I, J), x = I * HGS - h2, z = J * HGS - h2, N = V.norm([hAt(I - 1, J) - hAt(I + 1, J), 2 * HGS, hAt(I, J - 1) - hAt(I, J + 1)]), c = D.col(mapAt(P, x, z), y, N[1]), cv = (hAt(I - 2, J) + hAt(I + 2, J) + hAt(I, J - 2) + hAt(I, J + 2)) / 4 - y; K.push(b.vert(x + P.c[0], y, z + P.c[1], N[0], N[1], N[2], clamp(c[0], 0, 255), clamp(c[1], 0, 255), clamp(c[2], 0, 255), 255 * clamp(1 - Math.max(0, cv) * .3, .45, 1), mt, 0, 0, c[5] ?? gm, c[3] ?? 0, c[4] ?? 0)); }
  const at_ = (i, j) => K[j * (CHN + 1) + i]; for (let j = 0; j < CHN; j++) for (let i = 0; i < CHN; i++) { const a = at_(i, j), c = at_(i, j + 1), d = at_(i + 1, j), f = at_(i + 1, j + 1); b.I.push(a, c, d, d, c, f); } const m = b.mesh(); m.key = 'land'; return m;
}
function makeGround(P) { for (let cj = 0; cj < P.n / CHN; cj++) for (let ci = 0; ci < P.n / CHN; ci++) { const m = chunkMesh(P, ci, cj); m.for = null; E.stat.push(m); P.ground.push(m); } }
// flat water (or something like it) in a fine net, so that it bends along: from [x, z] with radius r, at height y. c: a colour, or a colour for every depth [r, g, b, 255 = no foam]
function poolMesh(P, x, z, r, y, c, mat, st = 2, ex) { const b = new Build(), n = Math.ceil(r / st), id = new Map(), v = (i, j) => { const k = i * 999 + j; let q = id.get(k); if (q === undefined) { const X_ = x + i * st + P.c[0], Z_ = z + j * st + P.c[1]; const w_ = clamp(y - gh(X_, Z_), 0, 14), C_ = typeof c === 'function' ? c(w_, X_ - P.c[0], Z_ - P.c[1]) : c; id.set(k, q = b.vert(X_, y, Z_, 0, 1, 0, C_[0], C_[1], C_[2], C_[3] ?? 255, mat, 0, 0, ex || 0, ex ? .5 : w_, 0)); } return q; }; for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) { if (r < 90 && Math.hypot((i + .5) * st, (j + .5) * st) > r + st) continue; let lo = 1e9; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) lo = Math.min(lo, gh(x + (i + p) * st + P.c[0], z + (j + q) * st + P.c[1])); if (lo > y + .1) continue; const a = v(i, j), e = v(i, j + 1), d = v(i + 1, j), f = v(i + 1, j + 1); b.I.push(a, e, d, d, e, f); } const m = b.mesh(); m.key = 'pool'; m.noSh = 1; m.for = null; return m; }

/* ---------- light and sky ---------- */
let ENV = { sun: SUN, sunC: [1.2, 1.1, .95], sky: [.5, .6, .7], gnd: [.3, .3, .3], fog: .002, fogMin: 40, fill: .85, disc: 0, stars: 1 };
const DARK = { sun: SUN, sunC: [1.35, 1.26, 1.1], sky: [.34, .36, .56], gnd: [.2, .18, .3], fog: 0, fogMin: 999, fill: .75, disc: 1, stars: 1 };
// the night sky all around: dark blue with coloured clouds of dust, a band full of stars and some far planets. c: [top, middle], n: colours of the dust
function starSky(o = {}) {
  const cv = document.createElement('canvas'), k = E.q === 0 ? .5 : 1; cv.width = SKY.W * k; cv.height = SKY.H * k; const g = cv.getContext('2d'), W_ = SKY.W, H_ = SKY.H, r = rng(o.seed || 5); g.setTransform(k, 0, 0, k, 0, 0); const q = g.createLinearGradient(0, 0, 0, H_); for (const [t, c] of o.c || [[0, '#0a0a2e'], [.45, '#15124a'], [.62, '#1c1656'], [1, '#080820']]) q.addColorStop(t, c); g.fillStyle = q; g.fillRect(0, 0, W_, H_);
  g.globalCompositeOperation = 'screen'; const blob = (x, y, rx, ry, c, a) => { for (const X0 of [x, x - W_, x + W_]) { if (X0 + rx < 0 || X0 - rx > W_) continue; g.save(); g.translate(X0, y); g.scale(1, ry / rx); const z = g.createRadialGradient(0, 0, 0, 0, 0, rx); z.addColorStop(0, `rgba(${c},${a})`); z.addColorStop(.5, `rgba(${c},${a * .35})`); z.addColorStop(1, `rgba(${c},0)`); g.fillStyle = z; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); } }, band = x => H_ * .5 + Math.sin(x / W_ * TAU + 1) * H_ * (o.tilt ?? .2);
  for (let i = 0; i < 74; i++) { const x = r() * W_, y = band(x) + (r() + r() - 1) * H_ * .2, C = (o.n || ['120,60,255', '40,120,255', '255,70,190', '60,220,255'])[Math.floor(r() * 4) % (o.n || [1, 2, 3, 4]).length]; blob(x, y, 40 + r() * 170, 24 + r() * 90, C, (.05 + r() * .16) * (o.k ?? 1)); } for (let i = 0; i < 900; i++) { const x = r() * W_, y = i < 560 ? band(x) + (r() + r() + r() - 1.5) * H_ * .13 : r() * H_, s = .5 + r() * r() * 1.5; g.fillStyle = `rgba(${r() < .2 ? '190,215,255' : r() < .3 ? '255,226,190' : '255,255,255'},${.25 + r() * .6})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over'; if (o.paint) o.paint(g, r); return cv;
}

/* ---------- decks: floors, steps and roofs you can stand on. { x, z, ry, w, d, y: height or a function of the local place, r: round } ---------- */
const DCELL = new Map(), WSOL = new Map(), dkey = (x, z) => Math.floor(x / 24) * 4096 + Math.floor(z / 24), wkey = (x, z) => Math.floor(x / 12) * 4096 + Math.floor(z / 12);
const edgeCp = (x, z, R, m) => { const L = [], P = HP; if (P) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && Math.abs(x + i * P.L - P.c[0]) - R < P.L / 2 + m && Math.abs(z + j * P.L - P.c[1]) - R < P.L / 2 + m) L.push([i * P.L, j * P.L]); return L; };
function deck(o, cp) { o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); if (!cp) for (const [a, b] of edgeCp(o.x, o.z, o.r || Math.hypot(o.w, o.d) / 2, 1)) { const q = Object.create(o); q.x = o.x + a; q.z = o.z + b; deck(q, 1); } const R = o.r || Math.hypot(o.w, o.d) / 2, seen = new Set(); for (let x = o.x - R - 1; x < o.x + R + 25; x += 12) for (let z = o.z - R - 1; z < o.z + R + 25; z += 12) { const k = dkey(Math.min(x, o.x + R + 1), Math.min(z, o.z + R + 1)); if (!seen.has(k)) { seen.add(k); if (!DCELL.has(k)) DCELL.set(k, []); DCELL.get(k).push(o); } } return o; }
const inDeck = (o, x, z, m = 0) => { const dx = x - o.x, dz = z - o.z; if (o.r) return dx * dx + dz * dz <= (o.r + m) * (o.r + m); const a = dx * o.c - dz * o.s, b = dx * o.s + dz * o.c; return Math.abs(a) <= o.w / 2 + m && Math.abs(b) <= o.d / 2 + m; };
// the floor under your feet, and what it is: a deck if you are on it (not when you are underneath), something that moves, or the ground
let FLR = null;
function floorAt(x, z, y = 1e9) { [x, z] = near2(x, z); let h = gh(x, z); FLR = null; const L = DCELL.get(dkey(x, z)); if (L) for (const o of L) { if (o.off || !inDeck(o, x, z)) continue; let t = o.y; if (typeof t === 'function') { const dx = x - o.x, dz = z - o.z; t = t(dx * o.c - dz * o.s, dx * o.s + dz * o.c); } if (t > h && t < y + 1.1) { h = t; FLR = o; } } for (const P of ACT) for (const o of P.mov) { if (o.off || o.y === undefined || o.nodeck || !inDeck(o, x, z)) continue; if (o.y > h && o.y < y + 1.1) { h = o.y; FLR = o; } } return h; }
/* ---------- things you bump into: round { x, z, r } or square { x, z, ry, w, d }, h = height of the top, y0 = of the underside ---------- */
function solidAdd(s, cp) { const R = s.r || Math.hypot(s.w, s.d) / 2; if (!cp) for (const [a, b] of edgeCp(s.x, s.z, R, 4)) { const q = Object.create(s); q.x = s.x + a; q.z = s.z + b; solidAdd(q, 1); } if (!s.r) { s.c = Math.cos(s.ry || 0); s.s = Math.sin(s.ry || 0); } for (let i = Math.floor((s.x - R) / 12); i <= Math.floor((s.x + R) / 12); i++) for (let j = Math.floor((s.z - R) / 12); j <= Math.floor((s.z + R) / 12); j++) { const k = i * 4096 + j; if (!WSOL.has(k)) WSOL.set(k, []); WSOL.get(k).push(s); } return s; }
// pushes a round thing (p.x, p.z, radius) out of everything solid; y: height of the feet, tall: how high it is. Gives what you hit
function pushOutOf(p, rad, y, tall = 1.7) {
  let hit = null; const i0 = Math.floor(p.x / 12), j0 = Math.floor(p.z / 12), n = Math.ceil(rad / 12);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const L = WSOL.get(i * 4096 + j); if (!L) continue;
    for (const s of L) { if (s.off || y > s.h - .32 || s.y0 !== undefined && y + tall < s.y0) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const q = s.r + rad, l2 = dx * dx + dz * dz; if (l2 >= q * q || l2 < 1e-8) continue; const l = Math.sqrt(l2); p.x = s.x + dx / l * q; p.z = s.z + dz / l * q; hit = { s, nx: dx / l, nz: dz / l }; continue; }
      const a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, ex = s.w / 2 + rad - Math.abs(a), ez = s.d / 2 + rad - Math.abs(b); if (ex <= 0 || ez <= 0) continue;
      let na = 0, nb = 0; if (ex < ez) na = Math.sign(a) || 1; else nb = Math.sign(b) || 1; const m = Math.min(ex, ez), nx = na * s.c + nb * s.s, nz = -na * s.s + nb * s.c; p.x += nx * m; p.z += nz * m; hit = { s, nx, nz }; } }
  return hit;
}
// the underside of something above your head: you cannot swim through a roof
function ceilAt(x, z, y) { let c = 1e9; const L = WSOL.get(wkey(x, z)); if (L) for (const s of L) { if (s.off || s.y0 === undefined || s.y0 < y - .2) continue; const dx = x - s.x, dz = z - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2) c = Math.min(c, s.y0); } return c; }

/* ---------- places. Each one has its own lists; P = space or one of the ten planets. Only one of them is there at a time ---------- */
const mkPlace = (id, D, c, L) => ({ id, def: D, c, L, r: L / 2, ground: [], act: [], bounce: [], infos: [], stars: [], stamp: null, chest: null, little: [], qi: [], npc: null, mov: [], lamps: [], signs: [], flags: [], use: [], winds: [], used: [], fish: [], t: 0 });
const PLACES = {}; let SEA = null, W = null, ACT = [], OX = 0, OZ = 0, NEAR = false; // W: the place you are in (or the closest one), NEAR: are you really in it?
const setO = P => { OX = P ? P.c[0] : 0; OZ = P ? P.c[1] : 0; }, TL = (x, y, z, ...a) => T(x + OX, y, z + OZ, ...a), gl_ = (x, z) => gh(x + OX, z + OZ), LX = x => x + OX, LZ = z => z + OZ; // a place counts from its own middle
/* ---------- what stands where is remembered per square of 20 metres, and made when you land ---------- */
const JC = 20, CC_ = 20, JCELL = new Map(), CCELL = new Map(); let DEC = null;
const cellOf = (M, s, x, z) => { const i = Math.floor(x / s), j = Math.floor(z / s), k = i * 4096 + j; let c = M.get(k); if (!c) M.set(k, c = { k, i, j, x: (i + .5) * s, z: (j + .5) * s, s, L: [], m: null, n: 0, dec: null }); return c; };
const job = (nm, M, a, r = 0) => { const c = cellOf(JCELL, JC, M[12], M[14]); c.L.push([nm, M, a]); c.R = Math.max(c.R || 0, r); return M; };
const copyAt = (m, q, o = {}) => cellOf(CCELL, CC_, q[0], q[2]).L.push([m, q, o]);
const LAY = (l, M) => DEC.b(M[12], M[14], l); // a second pile for glass and other things without a shadow
function planner(P) {
  const D = P.def, R = rng(D.seed || P.id.length * 977 + P.id.charCodeAt(1) * 13), [cx, cz] = P.c, L_ = P.L, K = {
    P, D, R, cx, cz, L: L_, y: (x, z) => gh(x + cx, z + cz),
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
    photo(x, z, r, o = {}) { const n = P.infos.length, f = (FACTS[P.id] || [])[n], u = p => p && [p[0] + cx, p[1], p[2] + cz]; if (o.eye) { this.keep(o.eye[0], o.eye[2], 1.6); if (o.at) for (let k = 1; k < 6; k++) this.keep(lerp(o.eye[0], o.at[0], k / 6), lerp(o.eye[2], o.at[2], k / 6), 1.3); } if (f) P.infos.push({ id: P.id + ':' + n, n, x: x + cx, z: z + cz, rad: r, name: f[0], fact: f[1], y: o.y, at: u(o.at) || [x + cx, gh(x + cx, z + cz) + 3, z + cz], eye: u(o.eye), fov: o.fov, me: o.me && [o.me[0] + cx, o.me[1] + cz, o.me[2]], P }); },
    lamp(x, y, z, r, c = [1, .78, .45], o = {}) { const L = { p: [x + cx, y, z + cz], r, c, ...o }; P.lamps.push(L); return L; }, word(x, y, z, ry, txt, w, h, o) { P.signs.push({ M: T(x + cx, y, z + cz, o && o.rx || 0, ry, 0, w, h, 1), txt, o: o || {} }); },
    // you bounce up from it; pow: how hard
    bounce(x, z, r, pow, o = {}) { const y = o.y ?? gh(x + cx, z + cz), q = { x: x + cx, z: z + cz, r, pow, y, t: 9, c: o.c ?? '#ff8ab8', kind: o.kind || 'sponge', ...o, }; q.y = y; P.bounce.push(q); this.keep(x, z, r + 1); return q; },
    // a stream of water: upwards (vent) with o.v, or in a direction with o.dir
    wind(x, z, r, h, o = {}) { const q = { x: x + cx, z: z + cz, r, h, y: o.y ?? gh(x + cx, z + cz), ...o }; P.winds.push(q); return q; },
    mov(o) { o.x = (o.x || 0) + cx; o.z = (o.z || 0) + cz; o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); o.P = P; P.mov.push(o); return o; }, act(o) { P.act.push(o); return o; }, use(o) { if (o.x !== undefined) { o.x += cx; o.z += cz; } o.P = P; P.use.push(o); return o; }, fish(id, x, y, z, o = {}) { P.fish.push({ id, x: x + cx, y, z: z + cz, P, ...o }); },
    // places without anything else, for things that lie around
    free(x, z, gap = 1, o = {}) { return !(o.ok && !o.ok(x, z) || !flatAt(x + cx, z + cz, o.flat ?? .84) || gh(x + cx, z + cz) > (o.top ?? 99) || gh(x + cx, z + cz) < (o.low ?? D.low ?? -99) || P.used.some(u => Math.hypot(wrapD(u[0] - x, L_), wrapD(u[1] - z, L_)) < u[2] + gap * .5)); },
    sp(n, r0, r1, gap = 4, o = {}) { const out = [], h = L_ / 2 - 3; let t = 0; while (out.length < n && t++ < 3000) { const f = t > 2000 ? .6 : 1; let x, z; if (r1 === undefined || r1 === null) { x = (R() * 2 - 1) * h; z = (R() * 2 - 1) * h; } else { const a = R() * TAU, d = Math.sqrt(R() * (r1 * r1 - r0 * r0) + r0 * r0); x = (o.x || 0) + Math.cos(a) * d; z = (o.z || 0) + Math.sin(a) * d; if (Math.abs(x) > h || Math.abs(z) > h) continue; } if (!this.free(x, z, gap * f, o)) continue; out.push([x, z]); P.used.push([x, z, gap * .5]); } return out; },
    scatter(m, n, r0, r1, gap, s0 = .8, s1 = 1.3, o = {}) { for (const [x, z] of this.sp(n, r0, r1, gap, o)) { const s = lerp(s0, s1, R()), q = Array.isArray(m) ? m[Math.floor(R() * m.length)] : m; this.copy(q, x, z, R() * TAU, s, { ...o, dy: (o.dy ?? -.06) * s, tint: o.tints ? o.tints[Math.floor(R() * o.tints.length)] : o.tint }); if (o.r) { solidAdd({ x: x + cx, z: z + cz, r: o.r * s, h: gh(x + cx, z + cz) + (o.h || 6) * s }); if (o.dk) deck({ x: x + cx, z: z + cz, r: o.r * s, y: gh(x + cx, z + cz) + o.h * s }); } } }
  }; return K;
}
/* ---------- making the shapes of a square ---------- */
const GEOQ = () => E.q === 2 ? 1 : E.q ? .75 : .55;
function cellStep(c, ms) {
  if (!c.dec) { c.dec = new Decor(1e5); c.n = 0; } DEC = c.dec; const t0 = performance.now(); G.m = GEOQ(); try { while (c.n < c.L.length) { const [nm, M, a] = c.L[c.n++]; if (!BLD[nm]) { console.warn('no shape ' + nm); continue; } BLD[nm](c.dec.b(M[12], M[14]), M, ...a); if (performance.now() - t0 > ms) return false; } } finally { G.m = 1; DEC = null; }
  c.m = c.dec.done(); c.dec = null; for (const m of c.m) { m.for = null; E.stat.push(m); } return true;
}
function copyStep(c) {
  const M = new Map(); for (const [f, q, o] of c.L) { const m = typeof f === 'function' ? f() : f, k = (m.id || (m.id = ++Decor.n)) + (o.noSh ? 'n' : ''); let g = M.get(k); if (!g) M.set(k, g = { m, l: [], o }); g.l.push(q); }
  c.m = [...M.values()].map(({ m, l, o }) => { const w = E.inst(m, l, { lo: m.mkLow(), lod: o.lod || 26, ...(o.noSh ? { noSh: 1 } : {}) }); w.key = 'copy'; w.for = null; return w; }); for (const m of c.m) E.stat.push(m);
}
// everything of the old planet goes away, so the memory stays free
function freePlanet() { for (const m of E.stat) if (!m.keep) E.free(m); E.stat = E.stat.filter(m => m.keep); JCELL.clear(); CCELL.clear(); DCELL.clear(); WSOL.clear(); carpetClear(); E.unbake(); HP = null; E.bd = null; ACT = []; }
// one planet, ready to walk on. br: gives the page time to breathe, prog(0..1)
async function buildPlanet(id, br, prog) {
  freePlanet(); const Z = zoneOf(id), D = WDEF[id], P = PLACES[id] = mkPlace(id, D, Z.c, Z.L); P.Z = Z; P.R = Z.R; HP = P; W = P; ACT = [P]; E.id = id; E.plan(id); makeHeights(P); prog(.2); await br(); const K = P.K = planner(P); K.big = D.big; if (D.pad) padPlan(K, P, D); npcPlan(K, P, D); for (const q of D.little || []) K.keep(q[0], q[1], 2.2); for (const k in D.qat || {}) K.keep(D.qat[k][0], D.qat[k][2], 2.4); if (D.chest) K.keep(D.chest[0], D.chest[1], 2.2); D.plan(K, P); findPlan(K, P, D); prog(.32); await br();
  makeGround(P); prog(.45); await br(); const C = [...JCELL.values()], N = C.length + 1; for (let k = 0; k < C.length; k++) { while (!cellStep(C[k], 30)) await br(); prog(.45 + .4 * k / N); if (k % 3 === 2) await br(); } for (const c of CCELL.values()) copyStep(c); if (D.made) { setO(P); D.made(K, P); setO(null); } prog(.88); await br();
  while (!E.small()) await wait(.02); ENV = { ...DARK, ...D.light, air: D.air }; E.setSky(D.sky ? D.sky() : starSky()); const h = Z.L / 2 + 16; E.bake(ENV, [P.c[0] - h, P.c[1] - h, P.c[0] + h, P.c[1] + h], D.y0 ?? -12, D.y1 ?? 34, Z.L); return P;
}
