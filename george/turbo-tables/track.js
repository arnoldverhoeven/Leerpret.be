'use strict';
/* The circuits. A track is a closed line through points; every metre knows where it is, what is up, right and forward, how wide it is and how sharp it bends.
   Karts live in track coordinates (distance along the line, sideways, height), so loops, slides and ceilings simply work. */
class Track {
  /* pts: [x, y, z, { w: half width, up: [..] (for loops), b: extra bank in degrees, st: road style, br: bridge, gap: no road, tn: tunnel, rail }] */
  constructor(pts, o = {}) {
    this.o = o; const n = pts.length, D = pts.map(p => ({ p: [p[0], p[1], p[2]], w: o.w || 5, b: 0, ...(p[3] || {}) })); let raw = [];
    const knot = (a, b) => Math.pow(Math.max(1e-4, V.dist(a, b)), .5);
    for (let i = 0; i < n; i++) { const a = D[(i - 1 + n) % n], b = D[i], c = D[(i + 1) % n], d = D[(i + 2) % n], t0 = 0, t1 = t0 + knot(a.p, b.p), t2 = t1 + knot(b.p, c.p), t3 = t2 + knot(c.p, d.p), Q = Math.max(6, Math.ceil(V.dist(b.p, c.p) / .5));
      for (let k = 0; k < Q; k++) { const u = k / Q, t = t1 + (t2 - t1) * u, L = (p, q, x, y) => p.map((v, j) => ((y - t) * v + (t - x) * q[j]) / (y - x)); const A1 = L(a.p, b.p, t0, t1), A2 = L(b.p, c.p, t1, t2), A3 = L(c.p, d.p, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3), C = L(B1, B2, t1, t2);
        const e = ease(u); raw.push({ p: C, w: lerp(b.w, c.w, e), b: lerp(b.b, c.b, e), up: b.up || c.up ? V.mix(b.up || [0, 1, 0], c.up || [0, 1, 0], u) : null, hk: b.up && c.up ? 1 : b.up ? 1 - u : c.up ? u : 0, d: b, u }); } }
    // round off: every bend gets a flowing line (loops keep their exact shape)
    { const c = [0]; for (let i = 0; i < raw.length; i++) c.push(c[i] + V.dist(raw[i].p, raw[(i + 1) % raw.length].p)); const L = c[raw.length], N = Math.round(L), q = []; for (let i = 0, j = 0; i < N; i++) { const s = i * L / N; while (c[j + 1] < s) j++; const a = raw[j], b = raw[(j + 1) % raw.length], u = (s - c[j]) / (c[j + 1] - c[j] || 1); q.push({ ...a, p: V.mix(a.p, b.p, u), w: lerp(a.w, b.w, u), b: lerp(a.b, b.b, u), hk: lerp(a.hk, b.hk, u), up: a.up && b.up ? V.mix(a.up, b.up, u) : a.up || b.up }); }
      const R = o.round ?? 7; for (let t = 0; t < 3; t++) { const src = q.map(x => x.p); for (let i = 0; i < N; i++) { let k = 0; for (let j = -R - 2; j <= R + 2; j++) k = Math.max(k, q[(i + j + N) % N].hk); if (k > .001) continue; const m = [0, 0, 0]; for (let j = -R; j <= R; j++) { const p = src[(i + j + N) % N]; m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; } q[i].p = m.map(v => v / (2 * R + 1)); } } raw = q; }
    const cum = [0]; for (let i = 0; i < raw.length; i++) cum.push(cum[i] + V.dist(raw[i].p, raw[(i + 1) % raw.length].p)); const L = this.L = cum[raw.length], N = this.N = Math.round(L / 1), ds = this.ds = L / N;
    const S = []; for (let i = 0, j = 0; i < N; i++) { const s = i * ds; while (cum[j + 1] < s) j++; const a = raw[j], b = raw[(j + 1) % raw.length], u = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); S.push({ p: V.mix(a.p, b.p, u), w: lerp(a.w, b.w, u), b: lerp(a.b, b.b, u), up: a.up && b.up ? V.mix(a.up, b.up, u) : a.up || b.up, hk: lerp(a.hk, b.hk, u), d: a.d }); }
    const g = i => S[(i + N * 4) % N];
    for (let i = 0; i < N; i++) S[i].f = V.norm(V.sub(g(i + 1).p, g(i - 1).p));
    // bend (positive = to the right), smoothed, gives the banking of the road
    const kr = []; for (let i = 0; i < N; i++) { const a = g(i - 2).f, b = g(i + 2).f, f = S[i].f, u0 = S[i].up && S[i].hk > .5 ? V.norm(S[i].up) : [0, 1, 0], r = V.cross(f, u0); kr.push(V.dot(V.sub(b, a), r) / (4 * ds)); }
    const sm = (a, k) => a.map((_, i) => { let s = 0, w = 0; for (let j = -k; j <= k; j++) { const q = 1 - Math.abs(j) / (k + 1); s += a[(i + j + N * 4) % N] * q; w += q; } return s / w; });
    const K = sm(kr, 4), Kb = sm(kr, 9), mb = (o.bank ?? 14) * Math.PI / 180;
    this.S = S; this.n = N; const F3 = () => new Float32Array(N * 3); this.P = F3(); this.F = F3(); this.U = F3(); this.R = F3(); this.W = new Float32Array(N); this.K = new Float32Array(N); this.Sl = new Float32Array(N);
    for (let i = 0; i < N; i++) { const s = S[i], f = s.f; let u = s.up ? V.norm(s.up) : [0, 1, 0]; u = V.norm(V.sub(u, V.mul(f, V.dot(u, f)))); let r = V.cross(f, u); const a = (clamp(Kb[i] * 9, -1, 1) * mb) * (1 - clamp(s.hk * 2, 0, 1)) + s.b * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); const u2 = V.add(V.mul(u, c), V.mul(r, q)), r2 = V.sub(V.mul(r, c), V.mul(u, q)); s.u = u2; s.r = r2; s.k = K[i];
      for (let j = 0; j < 3; j++) { this.P[i * 3 + j] = s.p[j]; this.F[i * 3 + j] = f[j]; this.U[i * 3 + j] = u2[j]; this.R[i * 3 + j] = r2[j]; } this.W[i] = s.w; this.K[i] = K[i]; this.Sl[i] = f[1]; s.i = i; s.s = i * ds; const d = s.d; s.br = d.br; s.gap = d.gap; s.tn = d.tn; s.st = d.st ?? o.st ?? 0; s.rail = d.rail; s.loop = s.hk > .02; }
    // quick search for the closest piece of road
    this.cell = 8; this.H = new Map(); for (const s of S) { if (s.br || s.gap || s.loop) continue; const k = Math.floor(s.p[0] / 8) + ',' + Math.floor(s.p[2] / 8); if (!this.H.has(k)) this.H.set(k, []); this.H.get(k).push(s); }
    this.HA = new Map(); for (const s of S) { const k = Math.floor(s.p[0] / 8) + ',' + Math.floor(s.p[2] / 8); if (!this.HA.has(k)) this.HA.set(k, []); this.HA.get(k).push(s); }
  }
  wrap(s) { s %= this.L; return s < 0 ? s + this.L : s; }
  // everything about a spot on the track; x = sideways (right is positive), y = height above the road
  at(s, x = 0, y = 0) {
    s = this.wrap(s); const q = s / this.ds, i = Math.floor(q) % this.N, j = (i + 1) % this.N, t = q - Math.floor(q), g = A => [A[i * 3] + (A[j * 3] - A[i * 3]) * t, A[i * 3 + 1] + (A[j * 3 + 1] - A[i * 3 + 1]) * t, A[i * 3 + 2] + (A[j * 3 + 2] - A[i * 3 + 2]) * t];
    const p = g(this.P), f = V.norm(g(this.F)), u = V.norm(g(this.U)), r = V.norm(g(this.R)); return { p: [p[0] + r[0] * x + u[0] * y, p[1] + r[1] * x + u[1] * y, p[2] + r[2] * x + u[2] * y], f, u, r, w: this.W[i] + (this.W[j] - this.W[i]) * t, k: this.K[i] + (this.K[j] - this.K[i]) * t, sl: this.Sl[i] + (this.Sl[j] - this.Sl[i]) * t, i };
  }
  // matrix for something standing on the road, looking forward (yaw turns it)
  mat(s, x = 0, y = 0, yaw = 0, sc = 1) { const a = this.at(s, x, y), l = V.mul(a.r, -1); const M = frame(a.p, l, a.u, a.f, sc); return yaw ? X(M, T(0, 0, 0, 0, yaw, 0)) : M; }
  // closest ground road for a place on the map
  near(x, z, max = 30, all = false) { const H = all ? this.HA : this.H, R = Math.ceil(max / 8), cx = Math.floor(x / 8), cz = Math.floor(z / 8); let b = null, bd = 1e9; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const c = H.get((cx + i) + ',' + (cz + j)); if (c) for (const s of c) { const d = (s.p[0] - x) ** 2 + (s.p[2] - z) ** 2; if (d < bd) { bd = d; b = s; } } } return b && bd < max * max ? { s: b, d: Math.sqrt(bd), x: (x - b.p[0]) * b.r[0] + (z - b.p[2]) * b.r[2] } : null; }
}

/* ---------- decor: things glued together per square of the map, copies grouped per square ---------- */
class Decor {
  constructor(cell = 44) { this.cell = cell; this.B = new Map(); this.In = new Map(); this.out = []; this.meshes = []; }
  key(x, z) { return Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell); }
  b(x, z, layer = '') { const k = layer + '|' + this.key(x, z); let b = this.B.get(k); if (!b) this.B.set(k, b = new Build()); return b; }
  put(m, q, o = {}) { const c = o.cell || this.cell, k = (m.id || (m.id = ++Decor.n)) + '|' + Math.floor(q[0] / c) + ',' + Math.floor(q[2] / c) + '|' + (o.lod || 0); let g = this.In.get(k); if (!g) this.In.set(k, g = { m, l: [], o }); g.l.push(q); }
  add(m, o) { if (o) Object.assign(m, o); this.out.push(m); this.meshes.push(m); return m; }
  done() { for (const [k, b] of this.B) { const m = b.mesh(), L = k.split('|')[0]; if (L === 'soft') m.noSh = 1; if (L === 'water') m.noSh = 1; if (L === 'glass') { m.noSh = 1; m.blend = 1; m.alpha = .35; } if (m.mx[1] - m.mn[1] < 15) m.cell = 1; m.key = 'cel' + L; if (b.I.length > 1500 && L !== 'water' && L !== 'glass') m.thin = E.thin(m, b, .42); this.out.push(m); } for (const g of this.In.values()) this.out.push(E.inst(g.m, g.l, g.o.lod ? { ...g.o, lo: g.m.mkLow() } : g.o)); this.B.clear(); this.In.clear(); return this.out; }
}
Decor.n = 0;

/* ---------- the road itself ---------- */
/* look: { col, col2 (under), curb: [a, b], cw: curb width, ch: curb height, skirt, st, mat, thick } */
function roadMesh(tr, look, dec) {
  const N = tr.N, CH = 32, prof = [-1, -.9, -.62, -.33, 0, .33, .62, .9, 1], c0 = hx(look.col), cc = look.curb.map(hx), sk = hx(look.skirt || shade(look.col, -.35)), cw = look.cw ?? .55, ch = look.ch ?? .16, th = look.thick ?? .8, cm = look.cm ?? MT.gloss;
  for (let a = 0; a < N; a += CH) { const b = new Build(), e = Math.min(N, a + CH);
    const at = i => tr.S[i % N], V1 = (s, x, y) => [s.p[0] + s.r[0] * x + s.u[0] * y, s.p[1] + s.r[1] * x + s.u[1] * y, s.p[2] + s.r[2] * x + s.u[2] * y];
    const strip = (fn, m, em = 0, ex = 0, flip) => { let prev = null; for (let i = a; i <= e; i++) { const s = at(i), gap = s.gap || (i > a && at(i - 1).gap); const row = fn(s, i).map(([p, n, c, u, ao = 255]) => b.vert(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], ao, typeof m === 'function' ? m(s) : m, em, 0, typeof ex === 'function' ? ex(s) : ex, u, i * tr.ds)); if (prev && !gap) for (let k = 0; k < row.length - 1; k++) { const p = prev[k], q = prev[k + 1], r = row[k], t = row[k + 1]; if (flip) b.I.push(p, r, q, q, r, t); else b.I.push(p, q, r, q, t, r); } prev = row; } };
    const wob = look.wave || (() => 0);
    strip(s => prof.map(x => [V1(s, x * s.w, .03 * (1 - x * x) + wob(s, x)), s.u, s.d.col ? hx(s.d.col) : c0, x * .5 + .5]), look.mat ?? MT.road, 0, s => s.st);
    for (const q of [-1, 1]) { // curbs with a rounded top, two colours in turn
      const col = i => cc[Math.floor(i / 2) % cc.length]; let prev = null;
      for (let i = a; i < e; i++) { const s = at(i), t = at(i + 1); if (s.gap || t.gap || s.d.nocurb) continue; const c = col(i), P = [[0, 0, -.7], [.12, ch * .85, -.35], [cw * .5, ch, 0], [cw - .1, ch * .85, .35], [cw, 0, .9], [cw, -th, 1]];
        for (let k = 0; k < P.length - 1; k++) { const [x0, y0, n0] = P[k], [x1, y1, n1] = P[k + 1], id = [[s, x0, y0, n0], [s, x1, y1, n1], [t, x0, y0, n0], [t, x1, y1, n1]].map(([w, x, y, m]) => { const p = V1(w, q * (w.w + x), y), n = V.norm(V.add(V.mul(w.u, 1 - Math.abs(m) * .7), V.mul(w.r, m * q))), cl = k === 4 ? sk : c; return b.vert(p[0], p[1], p[2], n[0], n[1], n[2], cl[0], cl[1], cl[2], k === 4 && y < 0 ? 120 : 255, k === 4 ? MT.matte : cm, 0, 0, 0, 0, 0); }); if (q > 0) b.I.push(id[0], id[1], id[2], id[1], id[3], id[2]); else b.I.push(id[0], id[2], id[1], id[1], id[2], id[3]); } } }
    // underside for bridges, loops and jumps
    let any = false; for (let i = a; i < e; i++) if (at(i).br || at(i).loop) any = true; if (any) strip(s => [1, -1].map(x => [V1(s, x * (s.w + cw), -th), V.mul(s.u, -1), sk, 0, 200]), MT.matte);
    if (b.n) dec.add(b.mesh()).key = 'road';
  }
}

/* ---------- landscape ---------- */
/* o: { x0, z0, x1, z1, step, h(x, z), paint(x, z, y, slope, road) -> [colour, material, glow], edge: how far the ground bends to the road, tile } */
function landscape(tr, o, dec) {
  const st = o.step || 3, nx = Math.round((o.x1 - o.x0) / st), nz = Math.round((o.z1 - o.z0) / st), Y = new Float32Array((nx + 1) * (nz + 1)), D = new Float32Array(Y.length), ed = o.edge || 13;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = o.x0 + i * st, z = o.z0 + j * st; let y = o.h(x, z); const q = tr.near(x, z, ed + 9); let d = 99; if (q) { d = q.d - q.s.w; const lat = clamp(q.x, -q.s.w - 2, q.s.w + 2), ry = q.s.p[1] + q.s.r[1] * lat - .42; const t = sst(1.4, ed, d); y = lerp(ry, y, t); if (o.over) y = o.over(x, z, y, d); } Y[j * (nx + 1) + i] = y; D[j * (nx + 1) + i] = d; }
  const g = (i, j) => Y[clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)], tl = o.tile || 14;
  for (let tj = 0; tj < nz; tj += tl) for (let ti = 0; ti < nx; ti += tl) { const b = new Build(), ei = Math.min(nx, ti + tl), ej = Math.min(nz, tj + tl), w = ei - ti + 1; let vis = 0;
    for (let j = tj; j <= ej; j++) for (let i = ti; i <= ei; i++) { const x = o.x0 + i * st, z = o.z0 + j * st, y = g(i, j), n = V.norm([g(i - 1, j) - g(i + 1, j), 2 * st, g(i, j - 1) - g(i, j + 1)]), d = D[j * (nx + 1) + i], [c, m, em] = o.paint(x, z, y, 1 - n[1], d), k = hx(c), cv = clamp((g(i - 1, j) + g(i + 1, j) + g(i, j - 1) + g(i, j + 1)) / 4 - y, -1, 1); if (!o.cut || !o.cut(x, z)) vis++; b.vert(x, y, z, n[0], n[1], n[2], k[0], k[1], k[2], clamp(255 - cv * 110 - (d < 2.2 ? 46 : 0), 110, 255), m, em || 0, 0, 0, x * .1, z * .1); }
    if (!vis) continue; for (let j = 0; j < ej - tj; j++) for (let i = 0; i < ei - ti; i++) { if (o.cut && o.cut(o.x0 + (ti + i + .5) * st, o.z0 + (tj + j + .5) * st)) continue; const p = j * w + i; b.I.push(p, p + w, p + 1, p + 1, p + w, p + w + 1); } if (b.I.length) dec.add(b.mesh()).key = 'land'; }
  // beyond the edge the land goes on to the horizon
  if (o.skirt !== 0) { const b = new Build(), P = [], k = 5, cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2, hx2 = (o.x1 - o.x0) / 2, hz2 = (o.z1 - o.z0) / 2, R = [0, 24, 80, 190, 460], bs = o.skirtY ?? -1; for (let i = 0; i < nx; i += k) P.push([i, 0]); for (let j = 0; j < nz; j += k) P.push([nx, j]); for (let i = nx; i > 0; i -= k) P.push([i, nz]); for (let j = nz; j > 0; j -= k) P.push([0, j]); const n = P.length;
    P.forEach(([i, j]) => { const x = o.x0 + i * st, z = o.z0 + j * st, y = g(i, j), d = V.norm([Math.sign(x - cx) * Math.pow(Math.abs(x - cx) / hx2, 4), 0, Math.sign(z - cz) * Math.pow(Math.abs(z - cz) / hz2, 4)]), [c, m] = o.paint(x, z, y, 0, 99), q = hx(c); R.forEach((r, v) => { const X0 = x + d[0] * r, Z0 = z + d[2] * r, u = v / 4, h = v === 0 ? y - .05 : lerp(lerp(y, bs, Math.min(1, u * 1.6)), bs, u) + (v < 4 ? (fbm(X0 * .012 + 7, Z0 * .012 + 3) - .42) * 26 * Math.sin(Math.PI * Math.min(1, u * 1.15)) : -9); b.vert(X0, h, Z0, 0, 1, 0, q[0], q[1], q[2], 235, m === MT.road ? MT.matte : m, 0, 0, 0, X0 * .1, Z0 * .1); }); });
    for (let q = 0; q < n; q++) for (let v = 0; v < 4; v++) { const a = q * 5 + v, c = ((q + 1) % n) * 5 + v; b.I.push(a, c, a + 1, a + 1, c, c + 1); } G.smooth && 0; const F = b.f, N = new Float32Array(b.n * 3); for (let q = 0; q < b.I.length; q += 3) { const A = b.I[q] * 8, B = b.I[q + 1] * 8, D1 = b.I[q + 2] * 8, u = [F[B] - F[A], F[B + 1] - F[A + 1], F[B + 2] - F[A + 2]], w = [F[D1] - F[A], F[D1 + 1] - F[A + 1], F[D1 + 2] - F[A + 2]], c = V.cross(u, w); for (const z of [A, B, D1]) for (let e = 0; e < 3; e++) N[z / 8 * 3 + e] += c[e]; } let up = 0; for (let v = 0; v < b.n; v++) up += N[v * 3 + 1]; const sg = up < 0 ? -1 : 1; if (sg < 0) for (let q = 0; q < b.I.length; q += 3) { const t = b.I[q + 1]; b.I[q + 1] = b.I[q + 2]; b.I[q + 2] = t; } for (let v = 0; v < b.n; v++) { const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; for (let e = 0; e < 3; e++) F[v * 8 + 3 + e] = N[v * 3 + e] / l * sg; } const M1 = b.mesh(); M1.noSh = true; M1.far = 1e9; dec.add(M1); }
  const H = (x, z) => { const u = clamp((x - o.x0) / st, 0, nx - 1e-3), v = clamp((z - o.z0) / st, 0, nz - 1e-3), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return a + b < 1 ? g(i, j) + (g(i + 1, j) - g(i, j)) * a + (g(i, j + 1) - g(i, j)) * b : g(i + 1, j + 1) + (g(i, j + 1) - g(i + 1, j + 1)) * (1 - a) + (g(i + 1, j) - g(i + 1, j + 1)) * (1 - b); };
  return H;
}
// points for a loop-the-loop: starts at p, heading h (radians), radius r, shifts sideways by sh
function loopPts(p, h, r, sh, n = 10, o = {}) { const f = [Math.sin(h), 0, Math.cos(h)], rt = V.cross(f, [0, 1, 0]), out = []; for (let k = 0; k <= n; k++) { const a = k / n * TAU, q = V.add(V.add(p, V.mul(f, Math.sin(a) * r)), V.add(V.mul(rt, sh * k / n), [0, (1 - Math.cos(a)) * r, 0])); const up = V.norm(V.add(V.mul(f, -Math.sin(a)), [0, Math.cos(a), 0])); out.push([...q, { up, loopk: 1, ...o }]); } return out; }
