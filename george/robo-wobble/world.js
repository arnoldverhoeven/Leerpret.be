'use strict';
/* Robo Wobble: the ground, the walls and the floors of the world you are in. One world at a time: it is put together when you step through the portal.
   x = to the right (east), z = towards you (south), 1 unit is about 1 metre. */
const HALF = 84, HGS = .8, HGN = 210, HW = HGN + 1, HG = new Float32Array(HW * HW), WORLDS = [], WDEF = {}, BLD = {};
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const hash2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };
const C3 = h => { const v = hx(h); return [v[0], v[1], v[2]]; }, mix3c = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/* ---------- heights ---------- */
function gh(x, z) { const fx = clamp((x + HALF) / HGS, 0, HGN - .001), fz = clamp((z + HALF) / HGS, 0, HGN - .001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * HW + i; return u + w < 1 ? HG[k] + (HG[k + 1] - HG[k]) * u + (HG[k + HW] - HG[k]) * w : HG[k + HW + 1] + (HG[k + HW] - HG[k + HW + 1]) * (1 - u) + (HG[k + 1] - HG[k + HW + 1]) * (1 - w); }
const gn = (x, z, e = 1) => V.norm([gh(x - e, z) - gh(x + e, z), 2 * e, gh(x, z - e) - gh(x, z + e)]), flatAt = (x, z, k = .8) => gn(x, z, 1.5)[1] > k, atG = (x, z, off = 0) => [x, gh(x, z) + off, z];
/* ---------- the world itself: everything that belongs to the place where you are ---------- */
let W = null; // { id, def, act, pads, bounce, belts, infos, nuts, gear, npc, start, portal, mov, lamps, signs, use, winds, hot }
const DCELL = new Map(), WSOL = new Map(), dkey = (x, z) => Math.floor(x / 24) * 1000 + Math.floor(z / 24), wkey = (x, z) => Math.floor((x + HALF) / 12) * 200 + Math.floor((z + HALF) / 12);
/* ---------- decks: floors, steps and roofs you can stand on. { x, z, ry, w, d, y: height or a function of the local place, r: round } ---------- */
function deck(o) { o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); const R = o.r || Math.hypot(o.w, o.d) / 2, seen = new Set(); for (let x = o.x - R - 1; x < o.x + R + 25; x += 12) for (let z = o.z - R - 1; z < o.z + R + 25; z += 12) { const k = dkey(Math.min(x, o.x + R + 1), Math.min(z, o.z + R + 1)); if (!seen.has(k)) { seen.add(k); if (!DCELL.has(k)) DCELL.set(k, []); DCELL.get(k).push(o); } } return o; }
const inDeck = (o, x, z, m = 0) => { const dx = x - o.x, dz = z - o.z; if (o.r) return dx * dx + dz * dz <= (o.r + m) * (o.r + m); const a = dx * o.c - dz * o.s, b = dx * o.s + dz * o.c; return Math.abs(a) <= o.w / 2 + m && Math.abs(b) <= o.d / 2 + m; };
// the floor under your feet, and what it is: a deck if you are on it (not when you walk underneath), something that moves, or the ground
let FLR = null;
function floorAt(x, z, y = 1e9) { let h = gh(x, z); FLR = null; const L = DCELL.get(dkey(x, z)); if (L) for (const o of L) { if (o.off || !inDeck(o, x, z)) continue; let t = o.y; if (typeof t === 'function') { const dx = x - o.x, dz = z - o.z; t = t(dx * o.c - dz * o.s, dx * o.s + dz * o.c); } if (t > h && t < y + 1.1) { h = t; FLR = o; } } if (W) for (const o of W.mov) { if (o.off || !inDeck(o, x, z)) continue; if (o.y > h && o.y < y + 1.1) { h = o.y; FLR = o; } } return h; }
/* ---------- things you bump into: round { x, z, r } or square { x, z, ry, w, d }, h = height of the top, y0 = of the underside ---------- */
function solidAdd(s) { const R = s.r || Math.hypot(s.w, s.d) / 2; if (!s.r) { s.c = Math.cos(s.ry || 0); s.s = Math.sin(s.ry || 0); } for (let i = Math.floor((s.x - R + HALF) / 12); i <= Math.floor((s.x + R + HALF) / 12); i++) for (let j = Math.floor((s.z - R + HALF) / 12); j <= Math.floor((s.z + R + HALF) / 12); j++) { const k = i * 200 + j; if (!WSOL.has(k)) WSOL.set(k, []); WSOL.get(k).push(s); } return s; }
// pushes a round thing (p.x, p.z, radius) out of everything solid; y: height of the feet. Gives what you hit: { s, nx, nz }
function pushOutOf(p, rad, y, tall = 1.7) {
  let hit = null; const i0 = Math.floor((p.x + HALF) / 12), j0 = Math.floor((p.z + HALF) / 12);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const L = WSOL.get(i * 200 + j); if (!L) continue;
    for (const s of L) { if (s.off || y > s.h - .32 || s.y0 !== undefined && y + tall < s.y0) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const q = s.r + rad, l2 = dx * dx + dz * dz; if (l2 >= q * q || l2 < 1e-8) continue; const l = Math.sqrt(l2); p.x = s.x + dx / l * q; p.z = s.z + dz / l * q; hit = { s, nx: dx / l, nz: dz / l }; continue; }
      const a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, ex = s.w / 2 + rad - Math.abs(a), ez = s.d / 2 + rad - Math.abs(b); if (ex <= 0 || ez <= 0) continue;
      let na = 0, nb = 0; if (ex < ez) na = Math.sign(a) || 1; else nb = Math.sign(b) || 1; const m = Math.min(ex, ez), nx = na * s.c + nb * s.s, nz = -na * s.s + nb * s.c; p.x += nx * m; p.z += nz * m; hit = { s, nx, nz }; } }
  return hit;
}

/* ---------- plans: what stands where. Every world tells it with these words ---------- */
function planner(D) {
  const R = rng(D.seed || D.id.length * 977 + D.id.charCodeAt(1) * 13), Q = W.jobs = [], K = {
    D, R, y: gh,
    // a shape from BLD on the ground (or at height y)
    put(nm, x, z, ry = 0, s = 1, ...a) { return this.putY(nm, x, z, gh(x, z), ry, s, ...a); },
    putY(nm, x, z, y, ry = 0, s = 1, ...a) { if (typeof s !== 'number') { a = [s, ...a]; s = 1; } const M = T(x, y, z, 0, ry, 0, s); Q.push([nm, M, a]); return M; },
    // copies of one mesh: [x, y, z, yaw, scale]
    copy(m, x, z, ry = 0, s = 1, o = {}, y) { Q.push(['*', m, [x, y ?? gh(x, z) + (o.dy || 0), z, ry, s, o.sy ?? s, R() * 7, o.kind || 0, ...(o.tint || [1, 1, 1])], o]); },
    solid(x, z, r, h = 9, y0) { const s = solidAdd({ x, z, r, h: gh(x, z) + h, ...(y0 !== undefined ? { y0: gh(x, z) + y0 } : {}) }); this.keep(x, z, r + 1.2); return s; },
    box(x, z, ry, w, d, h = 9, y0) { const s = solidAdd({ x, z, ry, w, d, h: gh(x, z) + h, ...(y0 !== undefined ? { y0: gh(x, z) + y0 } : {}) }); this.keep(x, z, Math.hypot(w, d) / 2 + .5); return s; },
    // a solid thing with a top you can stand on
    block(x, z, ry, w, d, h, o = {}) { const y = o.y ?? gh(x, z); solidAdd({ x, z, ry, w, d, h: y + h, ...(o.y0 !== undefined ? { y0: y + o.y0 } : {}) }); deck({ x, z, ry, w, d, y: y + h }); if (!o.free) this.keep(x, z, Math.hypot(w, d) / 2 + .5); }, drum(x, z, r, h, o = {}) { const y = o.y ?? gh(x, z); solidAdd({ x, z, r, h: y + h, ...(o.y0 !== undefined ? { y0: y + o.y0 } : {}) }); deck({ x, z, r, y: y + h }); if (!o.free) this.keep(x, z, r + .8); },
    keep(x, z, q) { W.used.push([x, z, q]); },
    deck(x, z, ry, w, d, y, o = {}) { const g = o.abs ? 0 : gh(x, z); return deck({ x, z, ry, w, d, y: typeof y === 'function' ? (a, b) => g + y(a, b) : g + y, ...o }); },
    // a ramp from a to b (points [x, y, z]) of width w
    ramp(a, b, w, o = {}) { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz); return deck({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, ry, w, d: L + (o.over ?? .5), y: (p, q) => lerp(a[1], b[1], clamp(q / L + .5, 0, 1)), ...o }); },
    stairs(a, b, w, n, o = {}) { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz); return deck({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, ry, w, d: L + .3, y: (p, q) => lerp(a[1], b[1], clamp(Math.ceil(clamp(q / L + .5, 0, 1) * n) / n, 0, 1)), ...o }); },
    info(x, z, r) { const n = W.infos.length, f = FACTS[D.id][n]; W.infos.push({ id: D.id + ':' + n, x, z, rad: r, name: f[0], fact: f[1] }); } /* the next fact of this world, see data.js */, lamp(x, y, z, r, c = [1, .78, .45], o = {}) { W.lamps.push({ p: [x, gh(x, z) + y, z], r, c, ...o }); },
    word(x, y, z, ry, txt, w, h, o) { W.signs.push({ M: T(x, y, z, o && o.rx || 0, ry, 0, w, h, 1), txt, o: o || {} }); },
    bounce(x, z, r, pow, o = {}) { const y = o.y ?? gh(x, z), q = { x, z, r, pow, y, t: 9, c: o.c || '#38d6ff', kind: o.kind || 'spring' }; W.bounce.push(q); this.keep(x, z, r + 1); return q; }, wind(x, z, r, h, o = {}) { W.winds.push({ x, z, r, h, y: gh(x, z), ...o }); },
    // a belt that carries you along (sp metres per second, towards ry); y = height of the top at both ends
    belt(x, z, ry, w, d, y0, y1 = y0, sp = 4, o = {}) { const q = deck({ x, z, ry, w, d, y: (a, b) => lerp(y0, y1, clamp(b / d + .5, 0, 1)), vx: Math.sin(ry) * sp, vz: Math.cos(ry) * sp, ...o }); W.belts.push({ x, z, ry, w, d, y0, y1, sp, ...o }); return q; },
    // something that moves: { x, z, w, d | r, y, tick(o, dt, t), draw(o) }
    mov(o) { o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); W.mov.push(o); return o; }, act(o) { W.act.push(o); return o; }, use(o) { W.use.push(o); return o; },
    // places without anything else, for things that lie around
    sp(n, r0, r1, gap = 4, o = {}) { const out = []; let t = 0; while (out.length < n && t++ < 3000) { const a = R() * TAU, d = Math.sqrt(R() * (r1 * r1 - r0 * r0) + r0 * r0), x = (o.x || 0) + Math.cos(a) * d, z = (o.z || 0) + Math.sin(a) * d, f = t > 2000 ? .6 : 1; if (o.ok && !o.ok(x, z) || !flatAt(x, z, o.flat ?? .86) || W.used.some(u => Math.hypot(u[0] - x, u[1] - z) < u[2] + gap * .5 * f)) continue; out.push([x, z]); W.used.push([x, z, gap * .5]); } return out; },
    scatter(m, n, r0, r1, gap, s0 = .8, s1 = 1.3, o = {}) { for (const [x, z] of this.sp(n, r0, r1, gap, o)) { const s = lerp(s0, s1, R()), q = Array.isArray(m) ? m[Math.floor(R() * m.length)] : m; this.copy(q, x, z, R() * TAU, s, { lod: 30, ...o, dy: -.05 * s }); if (o.r) solidAdd({ x, z, r: o.r * s, h: gh(x, z) + (o.h || 6) * s }); if (o.dk) deck({ x, z, r: o.r * s, y: gh(x, z) + o.h * s }); } }
  }; return K;
}
/* ---------- a strip that lies on the ground: roads, rivers of oil, rails. pts [[x, z], ...] ---------- */
const spline = (P, n = 8, closed = false) => { const o = [], N = P.length, g = k => closed ? P[(k + N) % N] : P[clamp(k, 0, N - 1)]; for (let i = 0; i < (closed ? N : N - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } if (!closed) o.push(P[N - 1].slice()); return o; };
const lineD = (P, x, z) => { let best = 1e9, bi = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < best) { best = d; bi = i + t; } } return [best, bi]; };
// o: { lift, x (extra), closed, y: fixed height or function(x, z), m2: colour of the edge, uk: metres per v }
function strip(b, pts, w, col, mat, o = {}) { const n = o.seg || 4, c = C3(col), N = pts.length; let L = 0, prev = null; for (let i = 0; i < N; i++) { const a = pts[o.closed ? (i - 1 + N) % N : Math.max(0, i - 1)], d = pts[o.closed ? (i + 1) % N : Math.min(N - 1, i + 1)], dx = d[0] - a[0], dz = d[1] - a[1], l = Math.hypot(dx, dz) || 1, rx = dz / l, rz = -dx / l; if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const hw = typeof w === 'function' ? w(i / (N - 1)) : w, row = []; for (let k = 0; k <= n; k++) { const u = k / n * 2 - 1, x = pts[i][0] + rx * u * hw, z = pts[i][1] + rz * u * hw, y = o.y === undefined ? gh(x, z) + (o.lift ?? .05) : typeof o.y === 'function' ? o.y(x, z) : o.y, nn = o.y === undefined ? gn(x, z, .8) : [0, 1, 0]; row.push(b.vert(x, y, z, ...nn, c[0], c[1], c[2], 255, mat, 0, o.s || 0, o.x || 0, k / n, L)); } if (prev) for (let k = 0; k < n; k++) b.I.push(prev[k], row[k + 1], row[k], prev[k], prev[k + 1], row[k + 1]); prev = row; } return b; }
/* ---------- the ground in squares. D.ground(x, z, y, ny, m) gives { m: material, c: [r, g, b], x, u, v } ---------- */
function groundMesh(D, ci, cj, n = 30) {
  const B = new Map(), i0 = ci * n, j0 = cj * n, st = E.q === 0 ? 2 : 1, hA = (i, j) => HG[clamp(j, 0, HGN) * HW + clamp(i, 0, HGN)], N_ = (i, j) => V.norm([hA(i - 1, j) - hA(i + 1, j), 2 * HGS, hA(i, j - 1) - hA(i, j + 1)]);
  const vert = (i, j, m) => { let q = B.get(m); if (!q) B.set(m, q = { b: new Build(), v: new Map() }); const k = j * 4096 + i; let v = q.v.get(k); if (v !== undefined) return [q.b, v]; const x = i * HGS - HALF, z = j * HGS - HALF, y = hA(i, j), nn = N_(i, j), g = D.ground(x, z, y, nn[1], m), cv = (hA(i - 3, j) + hA(i + 3, j) + hA(i, j - 3) + hA(i, j + 3)) / 4 - y, ao = 255 * clamp(1 - Math.max(0, cv) * .34, .5, 1), c = g.c; v = q.b.vert(x, y, z, ...nn, clamp(c[0], 0, 255), clamp(c[1], 0, 255), clamp(c[2], 0, 255), ao, m, 0, 0, g.x || 0, g.u ?? x, g.v ?? z); q.v.set(k, v); return [q.b, v]; };
  for (let j = j0; j < Math.min(HGN, j0 + n); j += st) for (let i = i0; i < Math.min(HGN, i0 + n); i += st) { const x = (i + st / 2) * HGS - HALF, z = (j + st / 2) * HGS - HALF; if (D.hole && D.hole(x, z)) continue; const y = gh(x, z), nn = gn(x, z, .8), m = D.ground(x, z, y, nn[1]).m, a = vert(i, j, m), c = vert(i, j + st, m), d = vert(i + st, j, m), f = vert(i + st, j + st, m); a[0].I.push(a[1], c[1], d[1], d[1], c[1], f[1]); }
  const out = []; for (const { b } of B.values()) { if (!b.I.length) continue; const m = E.mesh(b); m.key = 'ground'; if (E.q < 2) m.thin = E.thin(m, b, .9); out.push(m); } return out;
}
/* ---------- loading: a few steps at a time, so the swirl of the portal keeps turning ---------- */
const FLAT0 = 6.4;
async function buildWorld(id, prog = () => {}, quick = 0) {
  const D = WDEF[id], br = quick ? async () => {} : () => new Promise(r => setTimeout(r, 0)); for (const m of E.stat) E.free(m); E.stat = []; E.unbake(); DCELL.clear(); WSOL.clear(); PT.clear(); E.plan(id); E.lights.length = 0;
  W = { id, def: D, i: WORLDS.findIndex(w => w.id === id), act: [], pads: [], bounce: [], belts: [], infos: [], nuts: [], gear: null, npc: null, mov: [], lamps: [], signs: [], use: [], winds: [], used: [], jobs: [], dec: new Decor(26), t: 0 };
  // heights: first the shape of the land, then everything that must stand flat
  const F = D.pads.map(([x, z], i) => { const P = parseLevel(LEVELS[id][i]); return [x, z, Math.hypot(P.w, P.h) * TS * .5 + 1.1]; }).concat([[...D.npc, 3], [...D.portal, 5.5]], D.flat || []).map(f => [...f, f[3] ?? D.H(f[0], f[1])]);
  for (let j = 0, k = 0; j < HW; j++) { const z = j * HGS - HALF; for (let i = 0; i < HW; i++, k++) { const x = i * HGS - HALF; let h = D.H(x, z); for (const [fx, fz, fr, fh, sw] of F) { const d = Math.hypot(x - fx, z - fz), q = sw || 5; if (d < fr + q) h = lerp(h, fh, sstep(fr + q, fr, d)); } HG[k] = h; } if (j % 40 === 39) { prog(.1 * j / HW); await br(); } }
  const K = planner(D); W.K = K; for (const [x, z, r] of F) K.keep(x, z, r + .8); D.pads.forEach(([x, z], i) => padPlan(K, i, x, z)); npcPlan(K, D); portalPlan(K, D); D.plan(K); nutPlan(K, D); prog(.18); await br();
  const nC = HGN / 30; for (let j = 0; j < nC; j++) { for (let i = 0; i < nC; i++) { const x = (i + .5) * 30 * HGS - HALF, z = (j + .5) * 30 * HGS - HALF; if (Math.hypot(x, z) > (D.far || 92)) continue; E.stat.push(...groundMesh(D, i, j)); } prog(.18 + .22 * (j + 1) / nC); await br(); }
  // the shapes
  G.m = E.q === 2 ? 1 : E.q ? .7 : .55; const J = W.jobs; let n = 0, t0 = performance.now(); for (const j of J) { if (j[0] === '*') W.dec.put(j[1], j[2], { cell: 34, ...j[3] }); else { const [nm, M, a] = j, x = M[12], z = M[14]; BLD[nm](W.dec.b(x, z), M, ...a); } n++; if (performance.now() - t0 > 24) { prog(.4 + .4 * n / J.length); await br(); t0 = performance.now(); } } W.jobs = null; G.m = 1;
  const L = W.dec.done(); for (const m of L) E.stat.push(m); W.dec = null; prog(.84); await br();
  { const c = D.sky(ENV = { ...D.env }); E.setSky(c); } while (!E.small()) await new Promise(r => setTimeout(r, 20)); E.bake(ENV, D.box || [-62, -62, 62, 62], D.y0 ?? -6, D.y1 ?? 30); prog(.9); await br(); W.ready = true; return W;
}
let ENV = { sun: [.5, .8, .4], sunC: [1.2, 1.1, .9], sky: [.5, .6, .8], gnd: [.3, .3, .3], fog: 0, fogMin: 90, fill: .8 };
