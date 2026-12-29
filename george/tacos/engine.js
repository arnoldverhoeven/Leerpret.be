'use strict';
/* Taco Team. Own small 3D engine (WebGL2), no libraries.
   Soft toy look: baked sky with matching haze, shiny materials that mirror the sky, soft shadows, glow, instanced crowds and plants, particles, trails. */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const M4 = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 16; c += 4) { const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3]; o[c] = a[0] * x + a[4] * y + a[8] * z + a[12] * w; o[c + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w; o[c + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w; o[c + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w; } return o; },
  // move, turn (Y, then X, then Z), scale
  trs(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([(a * e + b * d * f) * sx, c * f * sx, (-b * e + a * d * f) * sx, 0, (-a * f + b * d * e) * sy, c * e * sy, (b * f + a * d * e) * sy, 0, b * c * sz, -d * sz, a * c * sz, 0, x, y, z, 1]);
  },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(s, n, f) { const o = M4.id(); o[0] = 1 / s; o[5] = 1 / s; o[10] = -2 / (f - n); o[14] = -(f + n) / (f - n); return o; },
  look(e, t, up = [0, 1, 0]) {
    const z = V.norm(V.sub(e, t)); let c = V.cross(up, z); if (Math.hypot(c[0], c[1], c[2]) < 1e-5) c = V.cross([1, 0, 0], z); const x = V.norm(c), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  },
  pt(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]]; }
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, len: a => Math.hypot(a[0], a[1], a[2]),
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
};
const T = M4.trs, X = (a, b) => M4.mul(a, b), X3 = (a, b, c) => M4.mul(M4.mul(a, b), c);
// matrix from an origin and three axes (x = right, y = up, z = forward)
const axes = (p, r, u, f, s = 1) => new Float32Array([r[0] * s, r[1] * s, r[2] * s, 0, u[0] * s, u[1] * s, u[2] * s, 0, f[0] * s, f[1] * s, f[2] * s, 0, p[0], p[1], p[2], 1]);
// matrix whose Y points along n
function basis(p, n, hint, s = 1) { const y = V.norm(n); let x = V.cross(y, hint || [0, 0, 1]); if (V.len(x) < 1e-3) x = V.cross(y, [1, 0, 0]); x = V.norm(x); return axes(p, x, y, V.cross(x, y), s); }
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hx = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const lin = h => (typeof h === 'string' ? hx(h) : h.map(v => v * 255)).map(v => Math.pow(v / 255, 2.2));
const mixc = (a, b, t) => { const A = typeof a === 'string' ? hx(a) : a, B = typeof b === 'string' ? hx(b) : b; return '#' + [0, 1, 2].map(k => Math.round(clamp(A[k] + (B[k] - A[k]) * t, 0, 255)).toString(16).padStart(2, '0')).join(''); };
const shade = (c, k) => k < 0 ? mixc(c, '#0a1030', -k) : mixc(c, '#ffffff', k);
// smooth noise for landscapes
const n2 = (() => { const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); }; })();
const fbm = (x, y, o = 4) => { let a = 0, w = .5; for (let k = 0; k < o; k++) { a += w * n2(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; w *= .5; } return a; };

/* ---------- materials ---------- */
const MT = { matte: 0, gloss: 1, metal: 2, candy: 3, glow: 4, soft: 5, grass: 6, rock: 7, snow: 8, wood: 9, tile: 10, road: 11, ice: 12, cloth: 13, lava: 14, water: 15, leaf: 16, arrows: 17, check: 18, holo: 19, flag: 20, foam: 21, sand: 22, brick: 23, choc: 24, stone: 25, roof: 26, blade: 27, plank: 28, paint: 29, strata: 30, jelly: 31, crust: 32, pane: 33, flat: 34, pitch: 35, conc: 36, led: 37, street: 38, paving: 39, rubber: 40, hedge: 41, turf: 42, hair: 43, paper: 44, marble: 45, lamp: 46, land: 47, skin: 48, fur: 49, bark: 50, thatch: 51, mesa: 52, sea: 53, rust: 54, plate: 55, dough: 56, tower: 57, plum: 58, glyph: 59, carpet: 60, mosaic: 61, brass: 62, earth: 63, coral: 64, fish: 65, plan: 66, halo: 67 };
for (const k in MT) MT[k] += 64;
const OLDM = [0, 6, 22, 16, 34, 1, 29, 25, 7, 48, 49], matN = m => m >= 64 ? m - 64 : OLDM[m] ?? 0;

/* ---------- shapes: {p, n, i, t} ---------- */
const G = {
  fine: 2.6, q: 1, m: 1, low: new Map(), sub: new Map(),
  // extra points in a profile, so gentle bends become round; sharp corners stay sharp
  curve(pr) {
    const N = pr.length, S = [], out = [], tv = []; for (let k = 0; k < N - 1; k++) { const x = pr[k + 1][0] - pr[k][0], y = pr[k + 1][1] - pr[k][1], l = Math.hypot(x, y); S.push({ x, y, l, a: Math.atan2(y, x) }); }
    const turn = k => { const a = S[k - 1], b = S[k]; if (!a || !b || a.l < 1e-6 || b.l < 1e-6 || Math.min(a.l, b.l) < .1 * Math.max(a.l, b.l)) return 9; let d = Math.abs(a.a - b.a); return d > Math.PI ? TAU - d : d; };
    const tan = k => { const a = S[k - 1], b = S[k]; if (a && b) { const d = turn(k); if (d > .92) return null; const x = a.x / a.l * b.l + b.x / b.l * a.l, y = a.y / a.l * b.l + b.y / b.l * a.l, l = Math.hypot(x, y) || 1; return [x / l, y / l, d]; } const e = a || b; if (pr[k][0] < 1e-6 && Math.abs(e.y) < Math.abs(e.x) * .75 && Math.abs(e.y) > Math.abs(e.x) * .04) return [Math.sign(e.x), 0, Math.atan2(Math.abs(e.y), Math.abs(e.x)) * 1.6]; return null; };
    for (let k = 0; k < N - 1; k++) { const e = S[k], A = tan(k), B = tan(k + 1), w = (A ? A[2] : 0) + (B ? B[2] : 0); out.push(pr[k]); tv.push(k / (N - 1)); if (e.l < 1e-6 || w < .2) continue; const n = w > 1 ? 4 : w > .5 ? 3 : 2, u = [e.x / e.l, e.y / e.l], T0 = A || (B ? [2 * (B[0] * u[0] + B[1] * u[1]) * u[0] - B[0], 2 * (B[0] * u[0] + B[1] * u[1]) * u[1] - B[1]] : u), T1 = B || [2 * (A[0] * u[0] + A[1] * u[1]) * u[0] - A[0], 2 * (A[0] * u[0] + A[1] * u[1]) * u[1] - A[1]];
      const f0 = A ? T0 : V.norm([u[0] * 2 + T0[0], u[1] * 2 + T0[1], 0]), f1 = B ? T1 : V.norm([u[0] * 2 + T1[0], u[1] * 2 + T1[1], 0]); for (let j = 1; j < n; j++) { const f = j / n, g = f * f, h = g * f, a = 2 * h - 3 * g + 1, b = h - 2 * g + f, c = 3 * g - 2 * h, d = h - g; out.push([Math.max(0, a * pr[k][0] + b * e.l * f0[0] + c * pr[k + 1][0] + d * e.l * f1[0]), a * pr[k][1] + b * e.l * f0[1] + c * pr[k + 1][1] + d * e.l * f1[1]]); tv.push((k + f) / (N - 1)); } }
    out.push(pr[N - 1]); tv.push(1); return [out, tv];
  },
  lathe(pr, seg = 20, a0 = 0, a1 = TAU, raw = false) { if (G.q < 1) seg = Math.max(4, Math.round(Math.min(seg, 32) * G.q)); else if (G.m < 1 && seg > 8) seg = Math.max(8, Math.round(seg * G.m));
    let tv = null; if (!raw && G.q >= 1 && seg >= 12 && pr.length > 2 && pr.length < 24) [pr, tv] = G.curve(pr);
    const p = [], n = [], i = [], t = [], L = pr.length;
    const sn = k => { if (k < 0 || k >= L - 1) return [0, 0]; const dr = pr[k + 1][0] - pr[k][0], dy = pr[k + 1][1] - pr[k][1], l = Math.hypot(dr, dy); return l < 1e-6 ? [0, 0] : [dy / l, -dr / l]; };
    for (let k = 0; k < L; k++) { const a = sn(k - 1), b = sn(k); let nr = a[0] + b[0], ny = a[1] + b[1]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let s = 0; s <= seg; s++) { const q = a0 + (a1 - a0) * s / seg, c = Math.cos(q), d = Math.sin(q); p.push(pr[k][0] * c, pr[k][1], pr[k][0] * d); n.push(nr * c, ny, nr * d); t.push(s / seg, tv ? tv[k] : k / (L - 1)); } }
    for (let k = 0; k < L - 1; k++) for (let s = 0; s < seg; s++) { const a = k * (seg + 1) + s, b = a + seg + 1; i.push(a, b, a + 1, a + 1, b, b + 1); }
    return { p, n, i, t };
  },
  sphere(seg = 20, ring = 12) { if (G.q < 1) ring = Math.max(3, Math.round(ring * G.q)); else if (G.m < 1 && ring > 6) ring = Math.max(5, Math.round(ring * G.m)); const pr = []; for (let k = 0; k <= ring; k++) { const t = -Math.PI / 2 + Math.PI * k / ring; pr.push([Math.max(Math.cos(t), 0), Math.sin(t)]); } const g = G.lathe(pr, seg, 0, TAU, true); g.n = g.p.slice(); return g; },
  dome(seg = 20, ring = 7) { if (G.q < 1) ring = Math.max(2, Math.round(ring * G.q)); const pr = []; for (let k = 0; k <= ring; k++) { const t = Math.PI / 2 * k / ring; pr.push([Math.max(Math.cos(t), 0), Math.sin(t)]); } const g = G.lathe(pr, seg, 0, TAU, true); g.n = g.p.slice(); return g; },
  capsule(r, len, seg = 14, q = 6) { if (G.q < 1) q = Math.max(2, Math.round(q * G.q)); else if (G.m < 1) q = Math.max(3, Math.round(q * G.m)); const pr = [], h = len / 2; for (let k = 0; k <= q; k++) { const t = -Math.PI / 2 + Math.PI / 2 * k / q; pr.push([r * Math.cos(t), -h + r * Math.sin(t)]); } for (let k = 0; k <= q; k++) { const t = Math.PI / 2 * k / q; pr.push([r * Math.cos(t), h + r * Math.sin(t)]); } return G.lathe(pr, seg, 0, TAU, true); },
  cyl(r0, r1, h, seg = 20) { return G.lathe([[0, -h / 2], [r0, -h / 2], [r0, -h / 2], [r1, h / 2], [r1, h / 2], [0, h / 2]], seg, 0, TAU, true); },
  // cylinder with soft edges
  puck(r, h, e = .08, seg = 24) { e = Math.min(e, h / 2, r); const pr = [[0, -h / 2]], N = G.m < 1 ? 2 : 4; for (let k = 0; k <= N; k++) { const a = -Math.PI / 2 + Math.PI / 2 * k / N; pr.push([r - e + e * Math.cos(a), -h / 2 + e + e * Math.sin(a)]); } for (let k = 0; k <= N; k++) { const a = Math.PI / 2 * k / N; pr.push([r - e + e * Math.cos(a), h / 2 - e + e * Math.sin(a)]); } pr.push([0, h / 2]); return G.lathe(pr, seg, 0, TAU, true); },
  disc(seg = 28) { return G.lathe([[1, 0], [0, 0]], seg, 0, TAU, true); }, ring(a, b, seg = 40) { return G.lathe([[b, 0], [a, 0]], seg, 0, TAU, true); },
  torus(R, r, a0 = 0, a1 = TAU, seg = 24, tube = 8) { if (G.q < 1) { seg = Math.max(5, Math.round(Math.min(seg, 32) * G.q)); tube = Math.max(3, Math.round(tube * G.q)); } else if (G.m < 1) { if (seg > 10) seg = Math.max(10, Math.round(seg * G.m)); if (tube > 5) tube = Math.max(5, Math.round(tube * G.m)); }
    const p = [], n = [], i = [], t = []; for (let s = 0; s <= seg; s++) { const q = a0 + (a1 - a0) * s / seg, c = Math.cos(q), d = Math.sin(q); for (let k = 0; k <= tube; k++) { const u = k / tube * TAU, w = R + r * Math.cos(u); p.push(w * c, w * d, r * Math.sin(u)); n.push(Math.cos(u) * c, Math.cos(u) * d, Math.sin(u)); t.push(s / seg, k / tube); } }
    for (let s = 0; s < seg; s++) for (let k = 0; k < tube; k++) { const a = s * (tube + 1) + k, b = a + tube + 1; i.push(a, b, a + 1, a + 1, b, b + 1); } return { p, n, i, t };
  },
  rbox(w, h, d, r = .05, s = 3) { if (G.q < 1) return G.box(w, h, d); if (G.m < 1) { if (r < .021 && Math.min(w, h, d) < .14) return G.box(w, h, d); s = Math.min(s, r > .13 ? 2 : 1); }
    r = Math.min(r, w / 2, h / 2, d / 2); const p = [], n = [], i = [], t = [], In = [w / 2 - r, h / 2 - r, d / 2 - r], us = [];
    for (let k = 0; k <= s; k++) us.push([-1 + k / s, -1]); for (let k = 0; k <= s; k++) us.push([k / s, 1]); const N = us.length;
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const base = p.length / 3;
      for (const [u, su] of us) for (const [v, sv] of us) { const q = [0, 0, 0], sn = [0, 0, 0], b = (ax + 1) % 3, c = (ax + 2) % 3; q[ax] = sg; q[b] = u; q[c] = v; sn[ax] = sg; sn[b] = su; sn[c] = sv; const m = V.norm(q); for (let k = 0; k < 3; k++) { p.push(sn[k] * In[k] + m[k] * r); n.push(m[k]); } t.push(su * .5 + .5, sv * .5 + .5); }
      for (let a = 0; a < N - 1; a++) for (let b = 0; b < N - 1; b++) { const x = base + a * N + b; i.push(x, x + N, x + 1, x + 1, x + N, x + N + 1); } }
    return { p, n, i, t };
  },
  // a plain box with sharp edges (few triangles)
  box(w, h, d) { const p = [], n = [], i = [], t = []; for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const b = (ax + 1) % 3, c = (ax + 2) % 3, B = p.length / 3, S = [w / 2, h / 2, d / 2]; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], m = [0, 0, 0]; q[ax] = s * S[ax]; q[b] = u * S[b]; q[c] = v * S[c]; m[ax] = s; p.push(...q); n.push(...m); t.push(u * .5 + .5, v * .5 + .5); } i.push(B, B + 1, B + 2, B, B + 2, B + 3); } return { p, n, i, t }; },
  quad(w = 1, h = 1) { return { p: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], t: [0, 1, 1, 1, 1, 0, 0, 0], i: [0, 1, 2, 0, 2, 3] }; },
  // any surface f(u,v) -> [x,y,z]; two = also the back side
  sheet(f, nu, nv, thick = 0, two = true) {
    const p = [], n = [], i = [], t = [], e = 1e-3;
    for (const side of two ? [1, -1] : [1]) { const base = p.length / 3;
      for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv, q = f(u, v); const m = V.mul(V.norm(V.cross(V.sub(f(Math.min(u + e, 1), v), f(Math.max(u - e, 0), v)), V.sub(f(u, Math.min(v + e, 1)), f(u, Math.max(v - e, 0))))), side); p.push(q[0] + m[0] * thick / 2, q[1] + m[1] * thick / 2, q[2] + m[2] * thick / 2); n.push(...m); t.push(u, v); }
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const x = base + a * (nv + 1) + b; i.push(x, x + nv + 1, x + 1, x + 1, x + nv + 1, x + nv + 2); } }
    return { p, n, i, t, two: two ? 1 : 0 };
  },
  // round tube along a list of points; r = number or function(u)
  tube(pts, r = .1, tube = 8, caps = true, closed = false) { if (G.q < 1) { tube = Math.max(3, Math.round(tube * G.q)); caps = false; } else if (G.m < 1) tube = Math.max(5, Math.round(tube * G.m));
    const p = [], n = [], i = [], t = [], N = pts.length; let up = [0, 1, 0];
    const dir = k => V.norm(V.sub(pts[closed ? (k + 1) % N : Math.min(N - 1, k + 1)], pts[closed ? (k - 1 + N) % N : Math.max(0, k - 1)]));
    { const d = dir(0); if (Math.abs(d[1]) > .9) up = [1, 0, 0]; }
    const ringAt = (c, d, x, y, rr, nk, u) => { for (let s = 0; s <= tube; s++) { const a = s / tube * TAU, cs = Math.cos(a), sn = Math.sin(a); const m = [x[0] * cs + y[0] * sn, x[1] * cs + y[1] * sn, x[2] * cs + y[2] * sn]; p.push(c[0] + m[0] * rr, c[1] + m[1] * rr, c[2] + m[2] * rr); const q = V.norm(V.mad(V.mul(m, nk[0]), d, nk[1])); n.push(...q); t.push(u, s / tube); } };
    const rings = []; const K = closed ? N + 1 : N;
    for (let k = 0; k < K; k++) { const kk = k % N, d = dir(kk); let x = V.sub(up, V.mul(d, V.dot(up, d))); if (V.len(x) < 1e-3) x = V.cross(d, [1, 0, 0]); x = V.norm(x); up = x; const y = V.cross(d, x), u = k / (K - 1), rr = typeof r === 'function' ? r(u) : r;
      if (caps && !closed && k === 0) for (let q = 0; q < 4; q++) { const a = Math.PI / 2 * q / 4; rings.push(1); ringAt(V.mad(pts[kk], d, -rr * Math.cos(a)), d, x, y, rr * Math.sin(a), [Math.sin(a), -Math.cos(a)], u); }
      rings.push(1); ringAt(pts[kk], d, x, y, rr, [1, 0], u);
      if (caps && !closed && k === K - 1) for (let q = 3; q >= 0; q--) { const a = Math.PI / 2 * q / 4; rings.push(1); ringAt(V.mad(pts[kk], d, rr * Math.cos(a)), d, x, y, rr * Math.sin(a), [Math.sin(a), Math.cos(a)], u); } }
    for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < tube; s++) { const a = k * (tube + 1) + s, b = a + tube + 1; i.push(a, b, a + 1, a + 1, b, b + 1); }
    return { p, n, i, t };
  },
  // flat outline (list of [x,y], counter-clockwise, star-shaped around c) pulled to a thickness, with a rounded rim
  slab(pts, d = .2, bev = .04, c = [0, 0]) {
    const p = [], n = [], i = [], t = [], N = pts.length; const add = (x, y, z, m) => { p.push(x, y, z); n.push(...V.norm(m)); t.push(x, y); return p.length / 3 - 1; };
    const out = pts.map((q, k) => { const a = pts[(k - 1 + N) % N], b = pts[(k + 1) % N], e = V.norm([b[1] - a[1], a[0] - b[0], 0]); return e; });
    const H = d / 2, R = [[-bev, H, 0, 1], [-bev * .3, H - bev * .3, .7, .7], [0, H - bev, 1, 0], [0, -H + bev, 1, 0], [-bev * .3, -H + bev * .3, .7, -.7], [-bev, -H, 0, -1]];
    const idx = R.map(([o, z, a, b]) => pts.map((q, k) => add(q[0] + out[k][0] * o, q[1] + out[k][1] * o, z, [out[k][0] * a, out[k][1] * a, b])));
    for (let r = 0; r < R.length - 1; r++) for (let k = 0; k < N; k++) { const a = idx[r][k], b = idx[r][(k + 1) % N], e = idx[r + 1][k], f = idx[r + 1][(k + 1) % N]; i.push(a, e, b, b, e, f); }
    for (const [r, s] of [[0, 1], [R.length - 1, -1]]) { const m = add(c[0], c[1], R[r][1], [0, 0, s]); for (let k = 0; k < N; k++) i.push(m, idx[r][k], idx[r][(k + 1) % N]); }
    return { p, n, i, t };
  },
  star(n = 5, R = 1, r = .5, d = .3) { const q = []; for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU + Math.PI / 2, l = k % 2 ? r : R; q.push([Math.cos(a) * l, Math.sin(a) * l]); } return G.slab(q, d, d * .25); },
  heart(s = 1, d = .4) { const q = []; for (let k = 0; k < 40; k++) { const t = -k / 40 * TAU; q.push([.06 * s * 16 * Math.sin(t) ** 3 * -1, .06 * s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return G.slab(q, d, d * .3); },
  // lumpy ball: rocks, bushes, clouds
  blob(seed = 1, amt = .25, seg = 16, ring = 10) { const g = G.sphere(seg, ring), P = g.p; for (let j = 0; j < P.length; j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2], k = 1 + amt * (Math.sin(x * 3.1 + seed) * Math.sin(y * 2.7 + seed * 2) + .6 * Math.sin(z * 4.3 + seed * 3) * Math.cos(x * 2.2) + .35 * Math.sin((x + y - z) * 6.3 + seed)); P[j] = x * k; P[j + 1] = y * k; P[j + 2] = z * k; } return G.smooth(g); },
  // new smooth normals (after bending a shape)
  smooth(g) { const n = new Float64Array(g.p.length), P = g.p, key = new Map(), id = []; for (let j = 0; j < P.length; j += 3) { const k = Math.round(P[j] * 1e4) + '|' + Math.round(P[j + 1] * 1e4) + '|' + Math.round(P[j + 2] * 1e4); if (!key.has(k)) key.set(k, j / 3); id.push(key.get(k)); }
    for (let q = 0; q < g.i.length; q += 3) { const a = g.i[q], b = g.i[q + 1], c = g.i[q + 2], A = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], m = V.cross(V.sub([P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], A), V.sub([P[c * 3], P[c * 3 + 1], P[c * 3 + 2]], A)); const s = m[0] * g.n[a * 3] + m[1] * g.n[a * 3 + 1] + m[2] * g.n[a * 3 + 2] < 0 ? -1 : 1; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) n[id[v] * 3 + k] += m[k] * s; }
    const N = []; for (let v = 0; v < id.length; v++) N.push(...V.norm([n[id[v] * 3], n[id[v] * 3 + 1], n[id[v] * 3 + 2]])); g.n = N; g.ok = 0; return g; },
  // same, for closed bodies whose triangles all turn the same way (also right for flat ends)
  solid(g) { const P = g.p, I = g.i; let vol = 0; for (let q = 0; q < I.length; q += 3) { const a = I[q] * 3, b = I[q + 1] * 3, c = I[q + 2] * 3; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); } if (vol < 0) for (let q = 0; q < I.length; q += 3) { const s = I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = s; }
    const key = new Map(), id = [], n = new Float64Array(P.length); for (let j = 0; j < P.length; j += 3) { const k = Math.round(P[j] * 500) + '|' + Math.round(P[j + 1] * 500) + '|' + Math.round(P[j + 2] * 500); if (!key.has(k)) key.set(k, j / 3); id.push(key.get(k)); }
    for (let q = 0; q < I.length; q += 3) { const a = I[q] * 3, b = I[q + 1] * 3, c = I[q + 2] * 3, m = V.cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]); for (const v of [I[q], I[q + 1], I[q + 2]]) for (let k = 0; k < 3; k++) n[id[v] * 3 + k] += m[k]; }
    g.n = []; for (let v = 0; v < id.length; v++) g.n.push(...V.norm([n[id[v] * 3], n[id[v] * 3 + 1], n[id[v] * 3 + 2]])); let y0 = 1e9, y1 = -1e9; for (let j = 1; j < P.length; j += 3) { if (P[j] < y0) y0 = P[j]; if (P[j] > y1) y1 = P[j]; } g.y0 = y0; g.y1 = y1; g.ok = 1; return g; },
  // bend, twist, taper: change every point
  warp(g, f) { const o = { p: [], n: g.n.slice(), i: g.i.slice(), t: g.t }; for (let j = 0; j < g.p.length; j += 3) o.p.push(...f(g.p[j], g.p[j + 1], g.p[j + 2])); return G.smooth(o); }
};
// all triangles turned the right way round, so the back sides can be skipped
function wind(g) { if (g.ok) return g; const P = g.p, N = g.n, I = g.i; for (let q = 0; q < I.length; q += 3) { const a = I[q] * 3, b = I[q + 1] * 3, c = I[q + 2] * 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const d = (uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]); if (d < 0) { const s = I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = s; } }
  let y0 = 1e9, y1 = -1e9; for (let j = 1; j < P.length; j += 3) { if (P[j] < y0) y0 = P[j]; if (P[j] > y1) y1 = P[j]; } g.y0 = y0; g.y1 = y1; g.ok = 1; return g; }

/* ---------- builder: glues shapes together into one mesh ---------- */
class Build {
  constructor() { this.cap = 1024; this.f = new Float32Array(this.cap * 8); this.b = new Uint8Array(this.cap * 8); this.I = []; this.n = 0; }
  grow(k) { if (this.n + k <= this.cap) return; while (this.n + k > this.cap) this.cap *= 2; const f = new Float32Array(this.cap * 8), b = new Uint8Array(this.cap * 8); f.set(this.f); b.set(this.b); this.f = f; this.b = b; }
  /* o: { top: colour at the top, ao: darker towards the bottom (0..1), e: glow 0..1, s: sway 0..1, x: 0..255 extra, uv: [su, sv, u0, v0] } */
  add(g, m, col, mat = 0, o) {
    if (G.q < 1 && g.big) { let l = G.low.get(g); if (!l) G.low.set(g, l = g.big()); g = l; } else if (G.m < 1 && G.sub.has(g)) g = G.sub.get(g); wind(g); const P = g.p, N = g.n, t = g.t, cnt = P.length / 3; this.grow(cnt); const F = this.f, B = this.b, base = this.n;
    mat = matN(mat); const c = typeof col === 'string' ? hx(col) : col.map(v => Math.pow(clamp(v, 0, 1), 1 / 2.2) * 255), c2 = o && o.top ? hx(o.top) : null, ao = o && o.ao || 0, em = o && o.e ? Math.round(o.e * 255) : 0, sw = o && o.s ? Math.round(o.s * 255) : 0, ex = o && o.x || 0, uv = o && o.uv;
    const k0 = m[0] * m[0] + m[1] * m[1] + m[2] * m[2], k1 = m[4] * m[4] + m[5] * m[5] + m[6] * m[6], k2 = m[8] * m[8] + m[9] * m[9] + m[10] * m[10], h = 1 / ((g.y1 - g.y0) || 1);
    for (let j = 0, q = 0, v = base; j < cnt; j++, q += 3, v++) {
      const x = P[q], y = P[q + 1], z = P[q + 2], a = N[q] / k0, b = N[q + 1] / k1, d = N[q + 2] / k2, w = v * 8;
      let nx = m[0] * a + m[4] * b + m[8] * d, ny = m[1] * a + m[5] * b + m[9] * d, nz = m[2] * a + m[6] * b + m[10] * d; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      F[w] = m[0] * x + m[4] * y + m[8] * z + m[12]; F[w + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; F[w + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; F[w + 3] = nx / l; F[w + 4] = ny / l; F[w + 5] = nz / l;
      F[w + 6] = t ? (uv ? t[j * 2] * uv[0] + (uv[2] || 0) : t[j * 2]) : 0; F[w + 7] = t ? (uv ? t[j * 2 + 1] * uv[1] + (uv[3] || 0) : t[j * 2 + 1]) : 0;
      const u = (y - g.y0) * h; B[w] = c2 ? c[0] + (c2[0] - c[0]) * u : c[0]; B[w + 1] = c2 ? c[1] + (c2[1] - c[1]) * u : c[1]; B[w + 2] = c2 ? c[2] + (c2[2] - c[2]) * u : c[2]; B[w + 3] = ao ? 255 * (1 - ao * (1 - sst(0, .7, u))) : 255;
      B[w + 4] = mat; B[w + 5] = em; B[w + 6] = sw; B[w + 7] = sw && g.two && j >= cnt / 2 ? 255 : ex;
    }
    const i0 = this.I.length, flip = (m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5])) < 0, I = this.I, gi = g.i;
    if (flip) for (let q = 0; q < gi.length; q += 3) I.push(base + gi[q], base + gi[q + 2], base + gi[q + 1]); else for (let q = 0; q < gi.length; q++) I.push(base + gi[q]);
    this.n += cnt; if (G.fine) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const F = this.f; for (let v = base; v < this.n; v++) { const x = F[v * 8], z = F[v * 8 + 2]; if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; } if (b - a > G.fine || d - c > G.fine) this.split(i0, G.fine); } return this;
  }
  // every edge that is longer than L (seen from above) is cut in two, until none is left
  split(i0, L) {
    const T = this.I.splice(i0), out = this.I, mid = new Map(), L2 = L * L, far = (a, b) => { const F = this.f, x = F[a * 8] - F[b * 8], z = F[a * 8 + 2] - F[b * 8 + 2]; return x * x + z * z; };
    const half = (a, b) => { const k = a < b ? a * 1048576 + b : b * 1048576 + a; let q = mid.get(k); if (q !== undefined) return q; this.grow(1); q = this.n++; const F = this.f, B = this.b; for (let j = 0; j < 8; j++) { F[q * 8 + j] = (F[a * 8 + j] + F[b * 8 + j]) / 2; B[q * 8 + j] = (B[a * 8 + j] + B[b * 8 + j]) / 2; } const l = Math.hypot(F[q * 8 + 3], F[q * 8 + 4], F[q * 8 + 5]) || 1; F[q * 8 + 3] /= l; F[q * 8 + 4] /= l; F[q * 8 + 5] /= l; mid.set(k, q); return q; };
    while (T.length) { const c = T.pop(), b = T.pop(), a = T.pop(), x = far(a, b), y = far(b, c), z = far(c, a), m = Math.max(x, y, z); if (m <= L2 || this.n > 1e6) out.push(a, b, c); else if (m === x) { const q = half(a, b); T.push(a, q, c, q, b, c); } else if (m === y) { const q = half(b, c); T.push(a, b, q, a, q, c); } else { const q = half(c, a); T.push(a, b, q, q, b, c); } }
  }
  // one loose corner: position, normal, colour (0..255), ao, material bytes, uv
  vert(x, y, z, nx, ny, nz, r, g, b, ao, mat, em, sw, ex, u, v) { mat = matN(mat); this.grow(1); const w = this.n * 8, F = this.f, B = this.b; F[w] = x; F[w + 1] = y; F[w + 2] = z; F[w + 3] = nx; F[w + 4] = ny; F[w + 5] = nz; F[w + 6] = u; F[w + 7] = v; B[w] = r; B[w + 1] = g; B[w + 2] = b; B[w + 3] = ao; B[w + 4] = mat; B[w + 5] = em; B[w + 6] = sw; B[w + 7] = ex; return this.n++; }
  mesh() { return E.mesh(this); }
}
const THIN = [30, 48, 75]; // metres from where the merged scenery is drawn in its light version
const mk = f => { const b = new Build(); f(b); const m = b.mesh(); m.mkLow = () => { if (!m.low) { G.q = .55; try { const l = new Build(); f(l); m.low = l.mesh(); } finally { G.q = 1; } LOWQ.delete(m); } return m.low; }; LOWQ.add(m); return m; };
// the simple versions of all models are made while loading, not during the race
const LOWQ = new Set(), makeLow = n => { let k = 0; for (const m of LOWQ) { if (m.n > 900) m.mkLow(); else LOWQ.delete(m); if (++k >= n) break; } return LOWQ.size; };

/* ---------- the engine ---------- */
// random numbers: a small one that only counts, and one that reads them from a table (one look-up instead of forty sums, so
// the big shader stays light). A dot in the table holds its own number and those of its three neighbours.
const HASH = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const NOISE = `uniform highp sampler2D uNz;
float hs(vec2 p){return texelFetch(uNz,ivec2(floor(p))&255,0).x;}
float no(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec4 t=texelFetch(uNz,ivec2(i)&255,0);t.xy=mix(t.xz,t.yw,f.x);return mix(t.x,t.y,f.y);}`;
const noiseT = gl => { const n = 256, r = rng(20261227), a = new Uint8Array(n * n), d = new Uint8Array(n * n * 4); for (let k = 0; k < a.length; k++) a[k] = Math.floor(r() * 256); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x + 1) % n, Y = (y + 1) % n; d[k++] = a[y * n + x]; d[k++] = a[y * n + X]; d[k++] = a[Y * n + x]; d[k++] = a[Y * n + X]; }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, n, n); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.activeTexture(gl.TEXTURE0); return t; };
const SKYUV = `vec2 suv(vec3 d){return vec2(atan(d.x,d.z)*.15915494+.5,1.-clamp((asin(clamp(d.y,-1.,1.))+1.570796)/3.141593,.001,.999));}`;
const BEND = `uniform vec4 uBd;vec3 bend(vec3 p){if(uBd.z<=0.)return p;vec2 d=p.xz-uBd.xy;float l=length(d);if(l<1e-4)return p;float R=1./uBd.z,t=min(l*uBd.z,3.1),q=(R+p.y)*sin(t)/l;return vec3(uBd.x+d.x*q,(R+p.y)*cos(t)-R,uBd.y+d.y*q);}`;
const VERT = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;layout(location=4) in vec4 aM;
layout(location=5) in vec4 iA;layout(location=6) in vec4 iB;layout(location=7) in vec4 iC;
uniform mat4 uM,uVP,uLS,uLB;uniform float uT,uPush,uCheer,uIns;uniform vec2 uOff;${BEND}uniform vec4 uOla;uniform vec3 uEye,uFan;
out vec3 vP,vN,vS,vB,vL;out vec4 vC;out vec2 vU;flat out vec4 vM;
void main(){vec3 p=aP,n=aN,w;int mt=int(aM.x*255.+.5);float sw=aM.z;
 // many copies at once
 if(uIns>.5){int kind=int(iB.w+.5);vec3 q=p*vec3(iB.x,abs(iB.y),iB.x);
 if(kind==1){float a=uT*5.2+iB.z,nr=smoothstep(30.,7.,distance(iA.xyz,uFan));float b=abs(sin(a))*uCheer*(1.+1.5*nr);q.y=q.y*(1.+.1*sin(a*2.)*uCheer)+b*.5*iB.y;q.x+=sin(uT*3.1+iB.z*1.7)*.08*q.y;if(uOla.w>0.){float o=length(iA.xz-uOla.xy)/uOla.z;o=exp(-o*o)*uOla.w;q.y=q.y*(1.+.35*o)+o*.42;}}
 if(kind==2){float w=sin(uT*1.7+iA.x*.33+iA.z*.27)+.45*sin(uT*3.7+iB.z*3.);float h=q.y*q.y;q.x+=w*h*sw*.13;q.z+=w*h*sw*.07;}
 if(kind==3){q.y+=sin(uT*1.3+iB.z)*.35;q.x+=sin(uT*.7+iB.z*2.)*.25;}
 // butterflies and birds: flapping wings, flying in circles
 if(kind==4){q.y+=abs(q.x)*sin(uT*(iB.x<1.5?15.:7.)+iB.z*9.)*.95;float a=uT*(iB.x<1.5?.9:.35)+iB.z,rd=iB.x<1.5?1.7:iB.x*4.;float c0=cos(-a),s0=sin(-a);q.xz=vec2(c0*q.x+s0*q.z,-s0*q.x+c0*q.z);q+=vec3(cos(a)*rd,sin(uT*1.6+iB.z*3.)*rd*.18+sin(uT*4.+iB.z)*.1,sin(a)*rd);}
 float yw=iA.w;vec3 of=vec3(0.);
 // a fish in a school: iA.w = how wide the circle is, iB.z = where it is on the circle, iB.y < 0: the other way round
 if(kind==5){float sg=iB.y<0.?-1.:1.,rd=iA.w,a=iB.z+uT*sg*(1.9/max(rd,3.)+.08);q=p*vec3(iB.x);q.x+=sin(uT*(7.+4./iB.x)+iB.z*31.+aP.z*4.)*(.45-aP.z)*.16*iB.x;of=vec3(cos(a)*rd*(1.+.22*sin(a*2.+iA.x)),sin(uT*.7+iB.z*9.)*.35+sin(a*3.)*.5,sin(a)*rd);yw=sg>0.?-a:3.14159-a;vec3 wp=iA.xyz+of-uFan;float dd=length(wp);of+=wp/max(dd,.01)*smoothstep(4.2,.6,dd)*2.6;}
 // kelp and other long weeds: a slow wave that runs up
 if(kind==6){float h=q.y,m=min(h*.1,1.5);q.x+=sin(uT*.8+iB.z+h*.22)*m;q.z+=cos(uT*.63+iB.z*1.7+h*.19)*m*.7;}
 if(iC.w>0.)q*=1.-smoothstep(iC.w*.7,iC.w,distance(iA.xyz+vec3(uOff.x,0.,uOff.y),uEye));
 vL=q;float cs=cos(yw),sn=sin(yw);w=iA.xyz+of+vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z);n=normalize(n/vec3(iB.x,abs(iB.y),iB.x));n=vec3(cs*n.x+sn*n.z,n.y,-sn*n.x+cs*n.z);
 vC=vec4(pow(aC.rgb,vec3(2.2))*mix(iC.rgb,vec3(1.),step(.5,aM.w)),aC.a);
 }else{
 if(mt==13&&sw>0.){float k=aU.x*sw,sd=aM.w>.5?-1.:1.;p+=n*sd*sin(uT*5.-aU.x*7.+aU.y*2.)*k*.35;p.y+=sin(uT*3.3-aU.x*5.)*k*.14;}
 if(mt==3&&sw>0.){p+=n*sin(uT*6.+p.y*3.+p.x*1.5)*sw*.12;}
 w=(uM*vec4(p,1.)).xyz;mat3 m=mat3(uM);m[0]/=dot(m[0],m[0]);m[1]/=dot(m[1],m[1]);m[2]/=dot(m[2],m[2]);n=normalize(m*n);
 if(mt==16&&sw>0.){float a=sin(uT*1.5+w.x*.3+w.z*.25)+.4*sin(uT*3.3+w.x*1.1+w.y);w.x+=a*sw*.35;w.z+=a*sw*.2;}
 if(mt==15){float a=sin(uT*1.4+w.x*.35)+sin(uT*1.1+w.z*.42+w.x*.13);w.y+=a*.07*sw*4.;}
 vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a);vL=aP;}
 vec3 w0=w;w.xz+=uOff;
 if(uPush>0.){vec3 q=w-uEye;float d=length(q);w+=n*uPush*max(1.,sqrt(d*.14))+q/d*uPush*2.2;}
 vP=w;vN=n;vU=aU;vM=aM*255.;vS=(uLS*vec4(w+n*.05,1.)).xyz*.5+.5;vB=(uLB*vec4(w0+n*.17,1.)).xyz*.5+.5;gl_Position=uVP*vec4(bend(w),1.);}`;
const FRAG = `in vec3 vP,vN,vS,vB,vL;in vec4 vC;in vec2 vU;flat in vec4 vM;out vec4 o;
uniform vec3 uSun,uSunC,uSkyC,uGndC,uEye,uUp;uniform vec4 uTint,uOut,uFoc;uniform float uTexOn,uFog,uT,uEnv,uShK,uEm,uFogMin,uBk,uFil;uniform sampler2D uTex,uSkyT;uniform highp sampler2DShadow uSh,uShB;uniform vec3 uCau;
uniform vec4 uL[6],uLd[6];uniform vec3 uLc[6];uniform int uLn;uniform float uNi,uWet,uSnow;float gSL;
#ifdef SSR
uniform sampler2D uPv;uniform highp sampler2D uPd;uniform mat4 uPM;uniform vec4 uSr;
#endif
${NOISE}${SKYUV}
vec3 tm(vec3 c){float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));const float s=.76;if(p<s)return c;float d=1.-s,q=1.-d*d/(p+d-s);c*=q/p;return mix(c,vec3(q),1.-1./(.12*(p-q)+1.));}
uniform vec4 uUw;uniform vec3 uWa,uWb,uWc;
// under water there is no sky: light from above, the colour of the sea around you, dark below
vec3 wat(vec3 d){vec3 q=mix(uWb,uWa,smoothstep(-.02,.92,d.y));q=mix(q,uWc,smoothstep(.04,-.7,d.y));return q+uWa*pow(max(dot(d,normalize(uSun+vec3(0.,.6,0.))),0.),7.)*.3*uUw.w;}
float nvq(vec3 n,vec3 V){return max(dot(n,V),0.);}
vec3 pal(int i){return i==0?vec3(.95,.95,.92):i==1?vec3(.03,.03,.05):i==2?vec3(1.,.66,.03):i==3?vec3(1.,.2,.03):i==4?vec3(.05,.22,.85):i==5?vec3(.08,.7,.85):i==6?vec3(.9,.1,.35):i==7?vec3(.35,.12,.65):i==8?vec3(.12,.5,.15):i==9?vec3(.75,.75,.8):i==10?vec3(.42,.2,.08):vec3(1.,.55,.6);}
vec3 cnd(int i){return i==0?vec3(1.,.62,.03):i==1?vec3(.03,.62,.95):i==2?vec3(.09,.72,.2):i==3?vec3(.95,.95,.95):i==4?vec3(.28,.1,.9):i==5?vec3(1.,.2,.03):vec3(.95,.06,.3);}
vec3 quil(int i){return i==0?vec3(.95,.3,.28):i==1?vec3(1.,.74,.2):i==2?vec3(.28,.68,.36):i==3?vec3(.2,.52,.9):i==4?vec3(.6,.36,.86):i==5?vec3(1.,.5,.18):vec3(.92,.86,.72);}
vec3 sk(vec3 d,float l){if(uUw.x>.5)return wat(d);return pow(textureLod(uSkyT,suv(d),l).rgb,vec3(2.2));}
#ifdef SSR
// mirror image: follows the ray through the previous picture. rgb = what you see there, a = how sure
float pz(vec2 u){float d=textureLod(uPd,u,0.).r*2.-1.;return uSr.z/(d+uSr.y);}
vec4 ssr(vec3 p,vec3 R){float st=.16,s=.05,a=0.;vec2 u;vec4 c;for(int i=0;i<20;i++){a=s;s+=st;st*=1.27;c=uPM*vec4(p+R*s,1.);if(c.w<.15)break;u=c.xy/c.w*.5+.5;if(u.x<.003||u.y<.003||u.x>.997||u.y>.997)break;float df=c.w-pz(u);if(df>.015&&df<st*1.1+.3){float b=s;for(int j=0;j<5;j++){float m=(a+b)*.5;c=uPM*vec4(p+R*m,1.);u=c.xy/c.w*.5+.5;if(c.w-pz(u)>.015)b=m;else a=m;}vec2 e=smoothstep(vec2(0.),vec2(.07,.1),min(u,1.-u));return vec4(pow(textureLod(uPv,u,0.).rgb,vec3(2.2)),e.x*e.y*(1.-smoothstep(.7,1.,float(i)/20.)));}}return vec4(0.);}
#endif
// relief: bends the light over little heights that only exist in the shader
vec3 gX,gY;vec4 gW;vec3 bmp(vec3 n,float hx,float hy,float k){vec3 r1=cross(gY,n),r2=cross(n,gX);float det=dot(gX,r1);vec3 g=sign(det)*(hx*r1+hy*r2);vec3 m=abs(det)*n-clamp(k,0.,1.)*g;return dot(m,m)>1e-20?normalize(m):n;}
// flat pattern on the side you look at, with its two directions in the world
vec3 gU,gV;vec2 side(vec3 n){vec3 a=abs(n);if(a.y>.62){gU=vec3(1,0,0);gV=vec3(0,0,1);return vP.xz;}if(a.x>a.z){gU=vec3(0,0,1);gV=vec3(0,1,0);return vP.zy;}gU=vec3(1,0,0);gV=vec3(0,1,0);return vP.xy;}
void onRoad(vec3 n){vec3 r1=cross(gY,n),r2=cross(n,gX);float det=dot(gX,r1),s=abs(det)>1e-12?1./det:0.;gU=(r1*gW.x+r2*gW.z)*s*2.;gV=(r1*gW.y+r2*gW.w)*s;}
vec3 tilt(vec3 n,vec2 g){vec3 q=gU*g.x+gV*g.y;return normalize(n-(q-n*dot(q,n)));}
// overlapping leaves: x = shade, yz = which way the leaf leans
vec3 leaves(vec2 p){vec2 i=floor(p);float bh=-1.,sh=.5;vec2 lg=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);float h=hs(g),a=h*6.28;vec2 c=g+.5+(vec2(hs(g+7.1),hs(g+3.7))-.5)*.8,d=p-c;float ca=cos(a),sa=sin(a);d=vec2(ca*d.x+sa*d.y,-sa*d.x+ca*d.y);float w=.36*sqrt(max(0.,1.-d.x*d.x*2.3)),e=abs(d.y)/max(w,.001);if(abs(d.x)<.66&&e<1.){float z=h+.35*(1.-e*e)-.2*abs(d.x);if(z>bh){bh=z;sh=(.66+.42*h)*(1.-.2*smoothstep(.045,.0,abs(d.y)))*(1.-.22*smoothstep(.7,1.,e))+.16*d.x;vec2 q=vec2(-.35*sign(d.x),-1.1*d.y/max(w,.05));lg=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);}}}return vec3(sh,lg);}
float hBr(vec2 b,vec2 k,float r){b.x+=mod(floor(b.y),2.)*.5;vec2 f=fract(b);float e=min(min(f.x,1.-f.x)*k.x,min(f.y,1.-f.y)*k.y);return smoothstep(0.,r,e);}
float hCo(vec2 g){g.x+=mod(floor(g.y),2.)*.5;vec2 f=abs(fract(g)-.5)*2.;f*=f;f*=f;return smoothstep(1.05,.35,max(f.x,f.y)+.5*min(f.x,f.y));}
float hTi(vec2 b){b.x+=mod(floor(b.y),2.)*.5;vec2 f=fract(b);float cu=f.y-.34*(1.-sqrt(max(0.,1.-pow(abs(f.x-.5)*2.,2.))));return smoothstep(-.02,.16,cu)*.6+(1.-f.y)*.5;}
float hWa(vec2 g){vec2 f=fract(g),e=min(f,1.-f);return smoothstep(.2,.07,min(e.x,e.y));}
void main(){gX=dFdx(vP);gY=dFdy(vP);gW=vec4(dFdx(vU),dFdy(vU));vec3 vd=vP-uEye;float D=length(vd);vec3 V=-vd/D;
 float fa=1.-exp(-pow(max(D-uFogMin,0.)*uFog,1.6));
 if(uFoc.w>0.&&int(vM.x+.5)!=53&&int(vM.x+.5)!=15){vec3 a=uFoc.xyz-uEye;float L=length(a),t=dot(vd,a)/L;if(t<L-1.1&&D<L){float f=max(smoothstep(uFoc.w*.55,uFoc.w,length(vd-a*(t/L))),smoothstep(L-2.,L-1.1,t))*smoothstep(1.,2.,D);if(f<.98&&f<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}
 if(uOut.a>0.){vec3 c=uOut.rgb;if(fa>.01)c=mix(c,sk(-V,4.5),fa);o=vec4(pow(tm(c),vec3(.4545)),0.);return;}
 vec3 n=normalize(vN),n0=n,c=vC.rgb*uTint.rgb;float ao=vC.a,al=uTint.a,gl=.05,pw=24.,rim=.4,env=0.,em=vM.y/255.+uEm,bl=.75,wrap=.25,H=0.,bk=0.,tl=0.,rf=0.;int k=int(vM.x+.5);
#ifdef LITE
 const float uDet=0.,near=0.,mid=0.;
#else
 const float uDet=1.;float near=smoothstep(48.,9.,D),mid=smoothstep(110.,30.,D);
#endif
 if(uTexOn>.5&&k!=63){vec4 t=texture(uTex,vU);if(t.a<.03)discard;c*=pow(t.rgb/max(t.a,.001),vec3(2.2));al*=t.a;}
 if(k==1){gl=.55;pw=70.;env=.32;}
 else if(k==2){gl=1.1;pw=90.;env=.85;rim=.2;}
 else if(k==3){gl=.8;pw=60.;env=.22;wrap=.6;c*=1.+.25*pow(1.-abs(dot(n,V)),2.);}
 else if(k==4){em=max(em,1.);}
 else if(k==5){rim=.55;wrap=.4;gl=.03;}
 else if(k==6){float a=no(vP.xz*.09),b=no(vP.xz*.7+3.);c*=.83+.27*a+.15*b;c=mix(c,c*vec3(1.2,1.1,.62),smoothstep(.55,.85,a)*.5);
  if(uDet>0.){vec2 g=vP.xz*7.;float d=no(g+no(vP.xz*2.3)*2.5),e=no(vP.xz*vec2(27.,33.));c*=1.+((d-.5)*.36+(e-.5)*.42)*near+(d-.5)*.12*mid;H=d*.55+e*.6;bk=.05*near;
   vec2 q=vP.xz*1.9,i=floor(q);float h=hs(i);vec2 f=fract(q)-.5-(vec2(hs(i+3.1),hs(i+7.7))-.5)*.62;float an=atan(f.y,f.x),r=length(f),pt=.085+.028*cos(an*5.+h*40.),patchy=smoothstep(.5,.7,no(vP.xz*.11+7.));float fl=step(.8,h)*patchy*uDet*smoothstep(60.,20.,D);vec3 fc=h>.95?vec3(1.,.38,.55):h>.88?vec3(1.,.78,.12):vec3(1.);c=mix(c,fc*.95,fl*smoothstep(pt,pt-.02,r));c=mix(c,vec3(1.,.62,.05),fl*smoothstep(.035,.02,r));}
  tl=.12;rim=.16;gl=0.;}
 else if(k==7){vec3 q=vP*.35;float a=no(q.xy)+no(q.yz+3.)+no(q.zx+7.);float b=no(q.xy*4.1)+no(q.yz*4.3)+no(q.zx*4.7);c*=.6+.2*a+.12*b;n=normalize(n+(vec3(no(vP.yz*1.7),no(vP.zx*1.7+5.),no(vP.xy*1.7+9.))-.5)*.5);vec2 s=side(n0);H=no(s*5.)+.5*no(s*13.);bk=.09*near;c=mix(c,vec3(.32,.46,.14),smoothstep(.55,.9,n0.y)*smoothstep(.45,.7,no(vP.xz*1.3))*.55);rim=.15;}
 else if(k==8){float s=hs(floor(vP.xz*9.)+floor(vP.y*9.));float a=no(vP.xz*.35);c*=.93+.1*a;c+=step(.985,s)*pow(max(dot(n,normalize(uSun+V)),0.),2.)*.9*smoothstep(50.,5.,D);vec2 q=side(n0);H=no(q*1.6)+.35*no(q*7.);bk=.12*near;rim=.5;wrap=.5;gl=.1;pw=12.;}
 else if(k==9||k==28){vec2 s=side(n0);vec2 q=k==28?vec2(s.x*.6,s.y*5.):vec2(dot(vP,vec3(1.3,.2,.4)),dot(vP,vec3(.1,.6,1.1)))*vec2(1.,6.);float a=no(q)+.5*no(q*3.1),g=sin(a*9.+q.y*1.7);c*=.78+.26*a+.05*g;if(k==28){float pl=fract(s.y*1.6);float sm=smoothstep(0.,.07,min(pl,1.-pl));c*=mix(.5,.86+.28*hs(vec2(floor(s.y*1.6),2.)),sm);n=tilt(n,vec2(0.,(pl<.07?1.:pl>.93?-1.:0.)*.5+(hs(vec2(floor(s.y*1.6),5.))-.5)*.14)*near*(vM.w>.5?.35:1.));if(vM.w>.5){float jo=fract(s.x*.42+hs(vec2(floor(s.y*1.6),9.))*7.);c*=mix(.6,1.,smoothstep(.0,.006,min(jo,1.-jo)));}}gl=.12;if(k==28&&vM.w>.5){gl=.45;pw=50.;env=.1;rf=.2*smoothstep(.8,.97,n0.y);}}
 else if(k==10){vec2 q=vU;vec2 f=abs(fract(q)-.5);float g=smoothstep(.5,.455,max(f.x,f.y));c*=mix(.72,1.,g)*(.95+.09*hs(floor(q)));gl=.5*g;pw=80.;env=.28*g;rim=.1;rf=.34*g*smoothstep(.7,.95,n0.y);}
 else if(k==11){float s=vM.w,x=vU.x*2.-1.,y=vU.y;float a=no(vP.xz*7.),b=no(vP.xz*.5);float ax=abs(x);
  if(s<.5){float gr=hs(floor(vP.xz*26.)),g2=no(vP.xz*21.);c*=.84+.12*a+.13*b+(gr-.5)*.16*near;c*=1.+(g2-.5)*.1*near;
   // tyre tracks, cracks and a repaired patch here and there
   float tr=smoothstep(.13,0.,abs(ax-.33))*.13*(.5+no(vec2(x*30.,y*.12)));c*=1.-tr;float ck=abs(no(vP.xz*.55+no(vP.xz*1.7)*.8)-.5);c*=1.-.2*smoothstep(.012,.0,ck)*smoothstep(.68,.84,b)*mid;vec2 pc=vec2(x*2.+3.,y/7.),pi=floor(pc),pf=fract(pc);float ph=step(.93,hs(pi+.5));float pe=smoothstep(.0,.03,min(min(pf.x,1.-pf.x),min(pf.y,1.-pf.y)*3.));c*=1.-.13*ph*pe;
   float wr=.62+.5*no(vP.xz*3.1);float l=smoothstep(.022,.012,abs(ax-.945));float dsh=step(fract(y/4.),.45)*smoothstep(.016,.008,abs(ax-.333));c=mix(c,vec3(.95),max(l,dsh)*min(1.,wr));gl=.1;pw=16.;}
  else if(s<1.5){float pl=floor(y/.8),f=fract(y/.8),g=no(vec2(x*3.,y*9.));c*=.8+.32*hs(vec2(pl,3.))+.14*g;float sm=smoothstep(0.,.08,min(f,1.-f));c*=mix(.45,1.,sm);float nail=smoothstep(.03,.015,length(vec2((ax-.86)*5.,(f-.5)*.8)));c=mix(c,vec3(.16,.13,.12),nail*.8);if(near>0.){onRoad(n);n=tilt(n,vec2(0.,(f<.08?1.:f>.92?-1.:0.)*.55+(hs(vec2(pl,8.))-.5)*.12)*near);}gl=.08;}
  else if(s<2.5){float f=fract(y/5.);float pf=smoothstep(.05,.0,min(f,1.-f)*5.)*step(fract(x*14.),.6);vec2 g=vec2(x*5.,y*1.1);vec2 h=fract(g)-.5;float em2=smoothstep(.33,.27,length(h))-smoothstep(.25,.19,length(h));c*=1.-.09*em2-.28*pf;c*=.96+.05*a;gl=0.;rim=.1;wrap=.5;}
  else if(s<3.5){float w=fract(y*.115+x*.62+.05*sin(y*.7));float st=smoothstep(.0,.03,w)*smoothstep(.5,.47,w);c=mix(c,mix(c,vec3(1.,.93,.95),.62),st);c*=.93+.09*b;c+=step(.985,hs(floor(vP.xz*13.)))*.3*near;float e=smoothstep(.022,.012,abs(ax-.92));c=mix(c,vec3(1.,.16,.34),e*.8);gl=.5;pw=50.;env=.14;rf=.24;}
  else if(s<4.5){float e=smoothstep(.86,1.,ax);vec2 g=abs(fract(vec2(x*3.,y*.5))-.5);float ln=smoothstep(.47,.5,max(g.x,g.y));c=mix(c,c*2.4+.05,max(ln*.6,e));em=max(ln*.45,e*.9);gl=.8;pw=90.;env=.35;rf=.34;}
  else if(s<5.5){float cr=smoothstep(.06,0.,abs(no(vP.xz*.8)-.5));c*=.92+.12*b;c=mix(c,vec3(.92,.97,1.),cr*.35);float l=smoothstep(.022,.012,abs(ax-.945));c=mix(c,vec3(1.,.35,.3),l*.8);gl=.8;pw=70.;env=.32;rf=.6;}
  else if(s<6.5){vec2 g=vec2(x*8.5,y/.72);g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),g0=vec2(x*8.5,y/.72);float fd=smoothstep(85.,14.,D),h0=hCo(g0),j=mix(.92,h0,fd);float v=hs(id);if(near>0.){onRoad(n);float e=.04;vec2 q=vec2(hCo(g0+vec2(e,0.))-h0,hCo(g0+vec2(0.,e))-h0)/e;n=tilt(n,(q*vec2(8.5,1./.72)*.075+(vec2(v,hs(id+3.))-.5)*.2)*near);}c*=mix(.46,.8+.4*v*fd+.08*b,j)*(.93+.15*a);c=mix(c,c*vec3(1.08,.93,.82),step(.7,hs(id+4.))*fd*.7);c=mix(c,vec3(.24,.34,.1),(1.-j)*smoothstep(.55,.8,b)*fd*.75);gl=.12;pw=18.;}
  else if(s<7.5){float ky=fract(y/1.6);float kid=floor(y/1.6);float m=mod(kid,7.);float bl=(m==0.||m==1.||m==3.||m==4.||m==5.)?step(.68,ky)+step(ky,-1.):0.;float prev=mod(kid-1.,7.);float bl2=(prev==0.||prev==1.||prev==3.||prev==4.||prev==5.)?step(ky,.32):0.;float bk2=max(bl,bl2)*step(x,.25);c=mix(vec3(.93,.92,.88),vec3(.03,.03,.05),bk2);c*=mix(.55,1.,smoothstep(0.,.03,min(ky,1.-ky))*(1.-bk2)+bk2);gl=.6;pw=80.;env=.2;}
  else if(s<8.5){c*=.86+.2*b+.1*a;gl=.2;}
  else if(s<9.5){vec2 g=fract(vec2(x*3.,y/1.75));vec2 e=min(g,1.-g);float r=smoothstep(.19,.08,min(e.x,e.y));c*=mix(.64,1.1,r)*(.88+.14*b+.08*a);c=mix(c,c*vec3(.72,.56,.4),smoothstep(.6,.9,no(vP.xz*1.7))*.45*r);float sy=smoothstep(.62,.72,no(vP.xz*.23+9.));c=mix(c,vec3(.34,.12,.02),sy*(1.-r*.55)*.85);if(mid>0.){onRoad(n);vec2 g0=vec2(x*3.,y/1.75);float q=.035,h0=hWa(g0);n=tilt(n,vec2(hWa(g0+vec2(q,0.))-h0,hWa(g0+vec2(0.,q))-h0)/q*vec2(3.,1./1.75)*.2*mid*(1.-sy*.6));}gl=.12+.7*sy;pw=50.;env=.22*sy;rf=.42*sy;}
  else if(s<10.5){vec2 g0=vec2(x*3.,y/2.3),g=g0;g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g);float fd=smoothstep(95.,18.,D),h0=hBr(g0,vec2(1.7,1.),.09),j=mix(.93,h0,fd),v=hs(id);if(near>0.){onRoad(n);float e=.03;n=tilt(n,(vec2(hBr(g0+vec2(e,0.),vec2(1.7,1.),.09)-h0,hBr(g0+vec2(0.,e),vec2(1.7,1.),.09)-h0)/e*vec2(3.,1./2.3)*.1+(vec2(v,hs(id+3.))-.5)*.13)*near);}c*=mix(.5,.8+.34*v*fd,j)*(.86+.24*a);c=mix(c,vec3(.17,.3,.12),(1.-j)*smoothstep(.45,.7,b)*fd*.8);gl=.1;}
  // 11 wet porcelain with foam along the edge
  else if(s<11.5){c*=.9+.08*b;c=mix(c,vec3(.32,.7,.84),smoothstep(.022,.012,abs(ax-.66))*.75);c=mix(c,vec3(1.,.5,.68),step(fract(y/5.),.5)*smoothstep(.02,.01,ax)*.7);vec2 g=vP.xz*1.25,i=floor(g);float h=hs(i);vec2 f=fract(g)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.5;float r=length(f),R=.08+.22*h,dr=step(.55,h)*smoothstep(R,R-.05,r)*mid;c=mix(c,c*.78+.1*smoothstep(R*.2,R,r),dr);c+=dr*smoothstep(.07,.03,length(f-vec2(-.3,.3)*R))*.5;float fo=smoothstep(.74,.98,ax+.3*(no(vP.xz*1.1)-.5)+.14*(a-.5));c=mix(c,vec3(.9,.95,.97)*(.88+.2*a),fo);gl=.6*(1.-fo);pw=90.;env=.24*(1.-fo);rf=.5*(1.-fo);}
  // 12 towel: stripes and thousands of little loops
  else if(s<12.5){vec3 w=vec3(.86,.87,.86);float t=fract(y/8.);c=mix(c,w,step(.5,t));c=mix(c,w,step(.76,ax)*step(ax,.83));c=mix(c,vec3(1.,.72,.16),step(.86,ax)*step(ax,.89));float lo=no(vP.xz*13.)*.55+no(vP.xz*27.)*.45;c*=mix(.95,.62+.72*lo,mid);H=lo;bk=.05*near;wrap=.5;rim=.3;gl=0.;}
  // 13 wooden toy track
  else if(s<13.5){float g=no(vec2(x*5.,y*.6))+.5*no(vec2(x*19.,y*1.7));c*=.82+.2*g;float sg=fract(y/8.);c*=mix(.5,1.,smoothstep(0.,.01,min(sg,1.-sg)));c*=1.-.38*smoothstep(.035,.018,abs(ax-.5));c=mix(c,vec3(.95,.97,1.),smoothstep(.02,.01,ax)*step(fract(y/4.),.5)*.8);gl=.28;pw=40.;env=.08;}
  // 14 chocolate bar
  else if(s<14.5){vec2 g0=vec2(x*3.,y/2.6);vec2 f=abs(fract(g0)-.5);float h0=smoothstep(.5,.34,max(f.x,f.y));if(mid>0.){onRoad(n);float e=.03;vec2 fa2=abs(fract(g0+vec2(e,0.))-.5),fb=abs(fract(g0+vec2(0.,e))-.5);n=tilt(n,vec2(smoothstep(.5,.34,max(fa2.x,fa2.y))-h0,smoothstep(.5,.34,max(fb.x,fb.y))-h0)/e*vec2(3.,1./2.6)*.2*mid);}c*=mix(.62,1.05,h0)*(.92+.12*b);gl=.55;pw=40.;env=.12;rim=.15;rf=.2*h0;}
  // 16 rock with fire in the cracks
  else if(s<16.5){float r1=abs(no(vP.xz*.36+no(vP.xz*.95)*.7)-.5),r2=abs(no(vP.xz*1.1+no(vP.xz*2.1)*.5+9.)-.5);float g=smoothstep(.04,.0,r1),g2=smoothstep(.03,.0,r2)*.5;c*=.74+.3*a+.18*no(vP.xz*2.7);c*=1.-.5*g2*mid;H=1.-g-.4*g2+.3*no(vP.xz*3.);bk=.12*near;float pu=.65+.35*sin(uT*1.7+y*.25+b*6.);c=mix(c,mix(vec3(1.,.16,.02),vec3(1.,.72,.12),g),smoothstep(.0,.6,g));em=max(em,g*pu*.92);float l=smoothstep(.024,.012,abs(ax-.94));c=mix(c,vec3(1.,.75,.2),l*.9);gl=.06;}
  // 17 packed snow with ski tracks
  else if(s<17.5){float tr=0.;for(int q=0;q<3;q++){float c0=sin(y*(.05+.02*float(q))+float(q)*2.1)*.55;tr=max(tr,max(smoothstep(.022,.008,abs(x-c0-.03)),smoothstep(.022,.008,abs(x-c0+.03))));}c*=.92+.08*a+.06*b;c*=1.-.14*tr*mid;H=.5*no(vP.xz*2.2)-tr*.6;bk=.09*near;c+=step(.988,hs(floor(vP.xz*11.)))*pow(max(dot(n,normalize(uSun+V)),0.),2.)*.8*smoothstep(45.,5.,D);float l=smoothstep(.026,.014,abs(ax-.93))*step(fract(y/3.),.62);c=mix(c,vec3(1.,.3,.28),l*.85);rim=.35;wrap=.45;gl=.12;pw=14.;}
  // 18 royal carpet
  else if(s<18.5){vec2 g=vec2(x*3.,y*.42);float d=abs(fract(g.x)-.5)+abs(fract(g.y)-.5);c=mix(c,c*1.55+.02,smoothstep(.24,.22,d));c=mix(c,c*.6,smoothstep(.12,.1,d));vec3 go=vec3(1.,.66,.12);c=mix(c,go,step(.78,ax)*step(ax,.82)+step(.9,ax)*step(ax,.92));float lo=no(vP.xz*11.);c*=.82+.34*lo;H=lo;bk=.03*near;gl=.02;wrap=.45;rim=.3;}
  // 19 glass with light lines
  else if(s>19.5){float w=no(vec2(x*2.4+.6*sin(y*.25),y*.22-uT*.9)),w2=no(vec2(x*5.+3.,y*.5-uT*1.4));c=mix(vec3(.5,.62,.96),vec3(.9,.93,1.),smoothstep(.25,.75,w*.7+w2*.4));float sp=step(.986,hs(floor(vec2(x*16.,y*2.4-uT*2.2))));c=mix(c,vec3(1.,.85,.35),sp*.9);float e=smoothstep(.8,.98,ax+.12*(w-.5));c=mix(c,vec3(.95,.97,1.),e*.6);H=w*.8+.4*w2;bk=.16*near;gl=.5;pw=60.;env=.1;em=max(sp*.8,.04);}
  else{vec2 q=vec2(x*5.2,y*.62);q.x*=1.1547;q.y+=mod(floor(q.x),2.)*.5;vec2 f=abs(fract(q)-.5);float hxe=abs(max(f.x*1.5+f.y,f.y*2.)-1.);float ln=smoothstep(.09,.02,hxe);float e=smoothstep(.88,.93,ax);float fl=.5+.5*sin(y*.35-uT*5.);vec3 nc=mix(vec3(.12,.85,1.),vec3(1.,.28,.85),.5+.5*sin(y*.045));c=mix(c*(.7+.35*b),nc,ln*(.35+.5*fl));c=mix(c,nc*1.1,e);float ch=smoothstep(.0,.05,fract(y*.1-uT*1.1+ax*.35))*smoothstep(.22,.17,fract(y*.1-uT*1.1+ax*.35))*step(ax,.42);c=mix(c,vec3(.75,.95,1.),ch*.5);em=max(ln*(.25+.45*fl),max(e*.95,ch*.5));gl=.9;pw=110.;env=.4;rf=.42;}
  ao*=mix(.72,1.,smoothstep(1.,.8,ax));rim=.08;
  // puddles after the rain, with little rings of wind on them
  if(uWet>0.&&(s<.5||(s>5.5&&s<6.5))&&n0.y>.92){float pn=no(vP.xz*.17+17.)+.16*(no(vP.xz*1.1)-.5),pu=smoothstep(.61,.645,pn)*uWet*smoothstep(130.,60.,D);c*=1.-.3*uWet*smoothstep(.53,.61,pn)*(1.-pu);if(pu>0.){vec2 rp=vP.xz*2.4;float r1=no(rp+vec2(uT*.6,uT*.4)),r2=no(rp*1.3-vec2(uT*.5,-uT*.45)+5.);c*=mix(1.,.42,pu);n=normalize(mix(n,normalize(n0+vec3(r1-.5,0.,r2-.5)*.05),pu));gl=mix(gl,1.5,pu);pw=mix(pw,240.,pu);env=mix(env,.72,pu);rf=max(rf,pu);}}
  }
 else if(k==12){gl=1.;pw=90.;env=.5;rf=.4*smoothstep(.6,.9,n0.y);float a=no(vP.xz*.7+vP.y);c*=.85+.25*a;rim=.8;}
 else if(k==13){vec2 q=vU*60.;float w=sin(q.x)*sin(q.y);c*=.93+.07*w;rim=.7;gl=.03;wrap=.4;}
 else if(k==14){vec2 q=vP.xz*.22+vec2(0.,uT*.12);float a=no(q+no(q*1.7+uT*.1)*1.3),b=no(q*3.3-uT*.15);float cr=smoothstep(.32,.62,a+.25*b);c=mix(vec3(1.,.55,.08),vec3(.55,.03,.01),cr);c=mix(c,vec3(.13,.03,.03),smoothstep(.62,.85,a+.2*b));em=1.-.85*smoothstep(.6,.8,a+.2*b);}
 else if(k==15){vec2 q=vP.xz*.28;float fl=step(.5,vM.w);if(fl>.5){q=vec2(vU.x*1.1,vU.y*.42-uT*.75);float s1=no(vec2(vU.x*7.,vU.y*.5-uT*1.9)),s2=no(vec2(vU.x*15.,vU.y*.9-uT*3.1));ao=mix(ao,ao-(s1*.5+s2*.35-.3)*(1.3-ao),.8);}float a=no(q+vec2(uT*.22,uT*.13)),b=no(q*2.1-vec2(uT*.2,-uT*.17)+5.),e=no(q*5.3+vec2(-uT*.5,uT*.4));n=normalize(vec3((a-.5)*.5+(e-.5)*.22,1.,(b-.5)*.5+(e-.5)*.16));float ca=pow(clamp(1.-abs(a-b)*3.4,0.,1.),5.),cb=pow(clamp(1.-abs(e-.5+(b-.5)*.5)*4.6,0.,1.),5.);c=c*(.78+.46*a)+vec3(.8,.95,1.)*(ca*.42*(.4+.6*mid)+cb*.2*near);float fm=smoothstep(.35,.95,(1.-ao)+(a+b-1.)*.55);ao=1.;c=mix(c,vec3(.95),fm);gl=1.4;pw=190.;env=.42;rim=.25;rf=.62;}
 else if(k==16){float a=no(vP.xz*2.3+vP.y*2.);if(uDet>0.){vec2 q=side(n0)*2.9;vec3 l=leaves(q);float f=smoothstep(90.,18.,D);c*=mix(.8+.38*a,(.42+.76*l.x)*(.86+.3*a),f);n=tilt(n,l.yz*.62*f);c=mix(c,c*vec3(1.28,1.12,.55),smoothstep(.62,.9,hs(floor(q*.5)))*f*.35);}else c*=.8+.38*a;rim=.3;wrap=.55;gl=.05;pw=14.;tl=.5;}
 else if(k==27){float a=no(vP.xz*2.3);c*=.86+.3*a;rim=.2;wrap=.7;gl=.02;tl=.7;}
 else if(k==17){float y=fract(vU.y*.5-uT*1.6),x=abs(vU.x*2.-1.);float v=fract(y+x*.35);float a=smoothstep(.0,.05,v)*smoothstep(.5,.45,v);vec3 hot=vM.w>.5?mix(vec3(.05,.9,1.),vec3(.6,.2,1.),vU.x):vec3(1.,.72,.05);c=mix(c*.55,hot,a);em=a*.62+.1;}
 else if(k==18){vec2 q=floor(vU);float a=mod(q.x+q.y,2.);c=mix(vec3(.02,.02,.04),vec3(.95),a);gl=.2;}
 else if(k==19){float h=vU.y*.13+vU.x*.4-uT*.35;c*=.55+.45*cos(TAU*(h+vec3(0.,.33,.67)));em=.75;}
 else if(k==20){vec2 q=floor(vU);float a=mod(q.x+q.y,2.);c=mix(c,vec3(.03,.03,.06),a);rim=.4;wrap=.5;}
 else if(k==21){float a=no(vP.xz*1.9+vP.y*1.7),b=no(vP.xz*5.+vP.y*4.);c*=.9+.12*a+.06*b;n=normalize(n+(vec3(a,b,no(vP.yz*3.))-.5)*.5);rim=.7;wrap=.6;}
 else if(k==22){float a=no(vP.xz*.35)*.5+no(vP.xz*1.7)*.3+no(vP.xz*19.)*.2;c*=.8+.4*a;float r=sin(vP.x*1.1+vP.z*2.3+no(vP.xz*.4)*7.);c*=1.+.035*r;H=no(vP.xz*15.)+.6*r;bk=.03*near;c*=1.+(hs(floor(vP.xz*17.))-.5)*.22*near;rim=.1;}
 else if(k==23||k==25){vec2 s=side(n0);vec2 bs=k==23?vec2(1.75,3.9):vec2(.85,1.75),b0=s*bs,b=b0;b.x+=mod(floor(b.y),2.)*.5;vec2 id=floor(b),kk=vec2(k==23?2.2:2.,1.);float fd=smoothstep(95.,22.,D)*smoothstep(.8,.3,max(fwidth(b0.x),fwidth(b0.y))),r0=k==23?.13:.1,h0=hBr(b0,kk,r0),m=mix(.93,h0,fd);float v=hs(id),w=no(s*9.);if(near>0.){float e=.03;vec2 g=vec2(hBr(b0+vec2(e,0.),kk,r0)-h0,hBr(b0+vec2(0.,e),kk,r0)-h0)/e;n=tilt(n,(g*bs*(k==23?.022:.05)+(vec2(v,hs(id+3.))-.5)*.16)*near);}c*=mix(k==23?.72:.6,(.84+.3*v*fd)+.1*(w-.5),m);c=mix(c,vec3(dot(c,vec3(.34)))*1.25,(1.-m)*.55);c=mix(c,c*vec3(1.12,.9,.8),step(.78,hs(id+9.))*fd*m);c*=.94+.12*no(s*.23);}
 else if(k==26){vec2 s=vec2(abs(n0.x)>abs(n0.z)?vP.z:vP.x,vP.y);vec2 b=s*vec2(2.1,3.1);b.x+=mod(floor(b.y),2.)*.5;vec2 id=floor(b),f=fract(b);float fd=smoothstep(120.,28.,D)*smoothstep(.75,.3,max(fwidth(s.x)*2.1,fwidth(s.y)*3.1)),cu=f.y-.34*(1.-sqrt(max(0.,1.-pow(abs(f.x-.5)*2.,2.))));float sh=mix(.9,mix(.4,1.,smoothstep(-.02,.14,cu))*(.86+.2*(1.-f.y)),fd);c*=sh*(.86+.3*hs(id)*fd);if(near>0.){vec2 b0=s*vec2(2.1,3.1);float e=.03,h0=hTi(b0);side(n0);n=tilt(n,vec2(hTi(b0+vec2(e,0.))-h0,hTi(b0+vec2(0.,e))-h0)/e*vec2(2.1,3.1)*.05*near);}gl=.12;pw=20.;}
 else if(k==24){gl=.6;pw=36.;env=.12;wrap=.35;c*=.94+.1*no(vP.xz*.8+vP.y);}
 // layers of cake on every slope, icing on top
 else if(k==30){float st=1.-n0.y,yy=vP.y*.55+no(vP.xz*.1)*1.6+no(vP.xz*.5)*.3,i=floor(yy),f=yy-i;float m=mod(i,5.);vec3 q=m<1.?vec3(.95,.28,.42):m<2.?vec3(.98,.82,.62):m<3.?vec3(.55,.24,.13):m<4.?vec3(1.,.52,.62):vec3(.97,.9,.8);float e=smoothstep(0.,.1,min(f,1.-f));q*=mix(.72,1.,e)*(.88+.22*no(side(n0)*1.7));float sl=smoothstep(.07,.2,st);vec3 tp=c*(.9+.14*no(vP.xz*.35))+step(.985,hs(floor(vP.xz*8.)))*.25*near;c=mix(tp,q,sl);gl=.12*(1.-sl)+.04;rim=.3;wrap=.4;if(near>0.)H=no(vP.xz*3.),bk=.05*near*(1.-sl);}
 else if(k==31){float w=no(vP.xz*.5+vP.y*.4+uT*.12);c*=.8+.35*w;gl=.9;pw=70.;env=.28;rim=.7;wrap=.7;tl=.45;}
 // cooled lava: dark plates, glow in between
 else if(k==32){vec2 s=side(n0);float r1=abs(no(s*.3+no(s*.8)*.8)-.5),g=smoothstep(.05,.0,r1)*smoothstep(.45,.7,no(s*.07+3.));c*=.62+.3*no(s*1.3)+.22*no(s*4.1);H=no(s*2.3)+.5*no(s*6.);bk=.12*near;float pu=.6+.4*sin(uT*1.3+no(s*.2)*9.);c=mix(c,mix(vec3(1.,.14,.01),vec3(1.,.62,.08),g),g);em=max(em,g*pu*.85);gl=.08;rim=.2;}
 // window: glass by day, warm light behind some of them at night
 else if(k==33){gl=1.;pw=90.;env=.5*(1.-.8*uNi);rim=.7;c*=.85+.25*no(vP.xz*.7+vP.y);if(uNi>0.){float h=fract(vM.w*.618);if(h>.32){float up=no(vP.xy*2.+vP.z);c=mix(c,mix(vec3(1.,.5,.13),vec3(1.,.74,.32),smoothstep(.4,.9,h))*(.82+.25*up),uNi);em=max(em,.97*uNi);}}}
 else if(k==29){vec2 s=side(n0);float w=no(s*3.);c*=.93+.1*w;gl=.18;pw=30.;env=.06;}
 else if(k==34){em=1.;bl=0.;c*=1.-.25*uNi;}
 else if(k==36){vec2 s=side(n0);float a=no(s*.9),b=no(s*5.3),d=no(s*vec2(3.,.35)+4.);c*=.84+.15*a+.1*b;vec2 g=abs(fract(s*vec2(.3333,.5))-.5);c*=1.-.24*smoothstep(.488,.496,max(g.x,g.y))*mid;c*=1.-.12*smoothstep(.55,.85,d)*(1.-abs(n0.y));H=no(s*11.);bk=.03*near;gl=.04;}
 else if(k==39){float s=vM.w;vec2 w=vP.xz;float fd=smoothstep(70.,14.,D)*smoothstep(.95,.35,length(fwidth(w))*(s<.5?3.3:s<1.5?4.6:s<2.5?.9:5.2)),a=no(w*.6),b=no(w*4.3),h=1.;vec2 id;
  if(s<.5){vec2 g=w*vec2(1.667,3.333);g.x+=mod(floor(g.y),2.)*.5;id=floor(g);vec2 f=fract(g),e=min(f,1.-f)*vec2(.6,.3);h=smoothstep(0.,.022,min(e.x,e.y));}
  else if(s<1.5){vec2 g=w*4.6;float k0=mod(floor(g.x)-floor(g.y),4.);vec2 f=fract(g);id=floor(g);vec2 e;if(k0<1.){e=vec2(f.x,min(f.y,1.-f.y));}else if(k0<2.){e=vec2(1.-f.x,min(f.y,1.-f.y));id.x-=1.;}else if(k0<3.){e=vec2(min(f.x,1.-f.x),1.-f.y);id.y-=1.;}else{e=vec2(min(f.x,1.-f.x),f.y);}h=smoothstep(0.,.13,min(e.x,e.y));}
  else if(s<2.5){vec2 g=w*.8333;id=floor(g);vec2 f=fract(g),e=min(f,1.-f)*1.2;h=smoothstep(0.,.03,min(e.x,e.y));}
  else{vec2 g=w*vec2(5.2,5.2);h=hCo(g);g.x+=mod(floor(g.y),2.)*.5;id=floor(g);}
  float v=hs(id+vec2(3.,11.));h=mix(.94,h,fd);c*=mix(.58,.86+.24*v*fd+.08*b,h)*(.9+.18*a);if(s>.5&&s<1.5)c=mix(c,c*vec3(1.14,.92,.86),step(.62,hs(id+5.))*fd);c=mix(c,vec3(.2,.3,.1),(1.-h)*smoothstep(.6,.85,a)*fd*.6);H=h+.12*b;bk=.045*near;gl=.05+.35*uWet;pw=20.;rim=.08;
  if(uWet>0.&&n0.y>.9){float pu=smoothstep(.6,.66,no(w*.21+7.))*uWet;c*=1.-.28*uWet;n=normalize(mix(n,n0,pu*.9));gl=mix(gl,1.4,pu);pw=mix(pw,220.,pu);env=mix(.08*uWet,.6,pu);rf=max(rf,pu*.9);}}
 else if(k==41){vec2 q=side(n0)*5.2;float a=no(vP.xz*1.3+vP.y);if(uDet>0.){vec3 l=leaves(q);float f=smoothstep(60.,10.,D);c*=mix(.82+.3*a,(.4+.8*l.x)*(.86+.3*a),f);n=tilt(n,l.yz*.5*f);}else c*=.82+.3*a;rim=.25;wrap=.5;gl=.04;pw=14.;tl=.3;}
 else if(k==43){float u=vU.x*7.,v=vU.y;u+=no(vec2(u*.9,v*1.6))*.8;float s1=no(vec2(u*2.6,v*1.3)),s2=no(vec2(u*8.3+5.,v*2.2)),f=smoothstep(14.,4.,D);c*=.7+.34*s1+mix(.16,.34*s2,f);float hl=exp(-pow((v-.72+.22*(s1-.5))*4.,2.))+.5*exp(-pow((v-1.55+.2*(s2-.5))*4.6,2.));c+=c*hl*(.18+.8*mix(.5,s2,f))*.75;H=s1+.6*s2;bk=.018*f;gl=.12;pw=18.;rim=.5;wrap=.4;}
 else if(k==44){float t=vM.w;vec2 s=side(n0);if(t<.5){float q=abs(fract(s.x*1.15)-.5);c*=mix(.94,1.03,smoothstep(.245,.255,q));c*=1.-.1*smoothstep(.02,.008,abs(q-.25));}else if(t<1.5){vec2 g=s*2.3;g.x+=mod(floor(g.y),2.)*.5;float r=length(fract(g)-.5);c=mix(c,min(c*1.24+.03,vec3(1.)),smoothstep(.17,.145,r));}else{vec2 g=s*vec2(1.35,1.05);vec2 f=fract(g)-.5;float e=abs(f.x)+abs(f.y);c*=1.-.07*smoothstep(.02,.008,abs(e-.5));float a=atan(f.y,f.x+1e-4);c*=1.+.06*smoothstep(.0,.02,.11+.045*cos(a*5.-1.57)-length(f));}c*=.965+.06*no(s*2.1);H=no(s*23.);bk=.012*near;gl=.03;rim=.12;}
 else if(k==45){vec2 s=side(n0);float v=abs(no(s*.62+no(s*1.7)*1.5)-.5),v2=abs(no(s*1.5+no(s*3.1)*.9+7.)-.5);c*=1.-.2*smoothstep(.06,.0,v)-.1*smoothstep(.05,.0,v2);c*=.95+.08*no(s*3.7);gl=.75;pw=95.;env=.18;rim=.25;rf=.36*smoothstep(.8,.97,n0.y);}
 else if(k==46){gl=.9;pw=80.;env=.25*(1.-uNi);c*=mix(.92,1.15,uNi);em=max(em,uNi);bl=.9;}
 else if(k==47){vec2 w=vP.xz;float a=no(w*.09),b=no(w*.7+3.),d=no(w*vec2(17.,23.)+no(w*3.)*2.),e=no(w*vec2(49.,57.)),m1=no(w*.23+11.);
  float rk=smoothstep(.3,.62,vU.x+(no(vP.xz*.31+vP.y*.23)-.5)*.6+(no(w*1.9)-.5)*.25),sn=smoothstep(.25,.6,-vU.y+(b-.5)*.35+(m1-.5)*.3),sd=smoothstep(.25,.65,vU.y+(b-.5)*.35);
  vec3 g=c*(.8+.28*a+.14*b);g=mix(g,g*vec3(1.22,1.1,.6),smoothstep(.55,.85,m1)*.45);g*=1.+((d-.5)*.34+(e-.5)*.46)*near+(d-.5)*.16*mid;
  float rp=sin(w.x*1.1+w.y*2.3+no(w*.4)*7.);vec3 q=c*(.86+.2*no(w*.35)+.1*no(w*1.7))*(1.+.05*rp*mid+(hs(floor(w*17.))-.5)*.2*near);
  vec2 s=side(n0);float r1=no(s*.3+vP.y*.05),r2=no(s*1.3),r3=no(s*4.7),ly=no(vec2(vP.y*.9+r1*2.,r1*3.)),ck=abs(no(s*.6+r2*.8)-.5);
  vec3 r=c*(.62+.34*r1+.22*r2+.2*r3)*(.8+.35*ly);r*=1.-.45*smoothstep(.035,.0,ck)*mid;r=mix(r,vec3(.25,.38,.1)*(.8+.4*r3),smoothstep(.5,.85,n0.y)*smoothstep(.5,.72,r2)*.6*(1.-sn)*(1.-step(.5,vM.w)*.93));
  vec3 z=mix(c,vec3(.9,.95,1.),.65)*(.93+.1*no(w*.35))+step(.985,hs(floor(w*9.)+floor(vP.y*9.)))*pow(max(dot(n,normalize(uSun+V)),0.),2.)*.9*smoothstep(50.,5.,D);
  c=mix(mix(mix(g,q,sd),r,rk),z,sn);H=mix(mix(mix(d*.5+e*.6,.6*rp+no(w*15.),sd),r2*1.6+r3+.5*no(s*13.),rk),no(w*1.6)*2.5,sn);bk=mix(mix(.04,.03,sd),.1,rk)*near;
  n=normalize(mix(n,normalize(n+(vec3(no(vP.yz*.9),no(vP.zx*.9+5.),no(vP.xy*.9+9.))-.5)*.9),rk));
  rim=mix(.12,.4,sn);wrap=mix(.25,.5,sn);tl=.1*(1.-rk)*(1.-sn)*(1.-sd);float wl=smoothstep(.75,.1,vP.y)*smoothstep(-1.3,-.1,vP.y)*(1.-sn);c*=1.-.38*wl;gl=.03+.55*wl+uWet*.4;pw=mix(24.,90.,max(wl,uWet));env=.12*wl;}
 else if(k==48){vec3 q=vL;float s=vM.w,a=(no(q.xy*1.3+q.z)+no(q.yz*1.7+3.))*.5,h1=no(vec2((q.x+q.z)*23.,q.y*5.)),h2=no(vec2((q.x-q.z)*41.,q.y*9.)),f2=smoothstep(18.,5.,D);c*=.88+.22*a;
  if(s>.5&&s<1.5||s>5.5&&s<7.5){vec3 u=q*(s<1.5?2.7:s<6.5?4.6:5.2),ci=floor(u-.5);float d1=9.,d2=9.;for(int i=0;i<8;i++){vec3 h=ci+vec3(i&1,(i>>1)&1,(i>>2)&1),r=vec3(hs(h.xy+h.z*37.),hs(h.yz+h.x*71.+3.),hs(h.zx+h.y*53.+7.));float d=length(h+.25+r*.5-u);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
   if(s<1.5)c=mix(c,vec3(.42,.155,.035)*(.85+.3*a),smoothstep(.05,.13,d2-d1));else if(s<6.5)c=mix(mix(c,c*vec3(.72,.55,.4),smoothstep(.2,.14,d1)),vec3(.045,.03,.025),smoothstep(.1,.055,abs(d1-.26)));else c=mix(c,vec3(.9,.95,1.),smoothstep(.24,.17,d1));}
  else if(s>1.5&&s<5.5){float w=no(vec2(q.y*1.7,q.z*1.1)+q.x)-.5,b=s<2.5||s>3.5&&s<4.5?q.z*(s<2.5?13.:9.)+abs(q.y)*1.2+w*(s<2.5?4.:5.):q.y*(s<3.5?17.:12.)+w*3.,v=sin(b),t=s<3.5?0.:.42+.5*no(vec2(q.y*2.3+3.,q.z*2.9));c=mix(c,vec3(.03,.026,.03),smoothstep(t-.1,t+.12,v));}
  else if(s>7.5&&s<8.5){c=mix(c,vec3(.035,.03,.035),smoothstep(.52,.57,no(q.xy*1.5+q.z*.8+3.)*.6+no(q.yz*1.9+7.)*.4));}
  else if(s>8.5){float r=no(vec2(q.x*2.+q.z*2.,q.y*13.))*.6+no(vec2(q.x*7.-q.z*7.,q.y*21.))*.4;c*=.82+.28*r;h1=r;h2=no(q.xz*17.+q.y*9.);}
  c*=mix(1.,.86+.17*h1+.09*h2,f2);H=h1*.7+h2*.4;bk=.0085*f2;gl=.07;pw=16.;rim=.55;wrap=.45;tl=.06;}
 else if(k==49){vec3 q=vL;float an=atan(q.x,q.z+.0001)*2.6*max(length(q.xz),.35),w=no(vec2(an*1.3,q.y*1.1)+3.)*2.2+no(vec2(an*3.1+7.,q.y*2.3)),y=q.y*2.6+w*1.3,i=floor(y),f=fract(y),st=no(vec2(an*7.+w*1.6+i*5.3,q.y*1.7)),s2=no(vec2(an*17.+w*2.+i*9.1,q.y*3.1)),tf=smoothstep(0.,.45,f)*smoothstep(1.,.72,f);c*=.8+.15*st+.13*s2*max(near,.35)+.1*tf;H=st*.8+.7*s2+.5*tf;bk=.022*near;gl=.05;pw=12.;rim=.8;wrap=.55;tl=.12;}
 // led screen: hundreds of little lamps (vM.w x 8 dots over the picture)
 else if(k==37){vec2 g=fract(vU*max(8.,vM.w*8.))-.5;c*=mix(1.02,.45+1.*smoothstep(.56,.26,length(g)),smoothstep(26.,7.,D));em=1.;bl=.16+.3*uNi;}
 // rubber: tyres, mats
 else if(k==40){float g=hs(floor(vP.xz*31.)),a=no(vP.xz*.7);c*=.86+.16*a+(g-.5)*.3*near;H=no(vP.xz*27.);bk=.02*near;gl=.03+.3*uWet;rim=.12;wrap=.4;}
 // old painted metal: rust comes through (vM.w = how much), with paint that peels
 else if(k==54){vec2 s=side(n0);float w=vM.w*.0055,a=no(s*.9+vP.y*.13),b=no(s*2.7+3.),d=no(s*11.),st=no(vec2(s.x*3.1,s.y*.35)),m=a*.5+b*.32+d*.18+.2*(st-.5)*(1.-abs(n0.y)),r=smoothstep(.7-w,.78-w,m),e=smoothstep(.62-w,.7-w,m)-r;
  vec3 ru=mix(vec3(.13,.045,.02),vec3(.5,.19,.055),b*.6+d*.5)*(.75+.5*no(s*23.));c*=.88+.16*b;c=mix(c,c*1.5+.06,clamp(e,0.,1.)*.35);c=mix(c,ru,r);H=(1.-r)*1.2+d*.8*r;bk=.03*near;gl=mix(.5,.05,r);pw=40.;env=.2*(1.-r);rim=.2;}
 // metal plates. 0 with bolts, 1 tread plate, 2 corrugated, 3 yellow and black stripes
 else if(k==55){float s=vM.w;vec2 q=side(n0);float a=no(q*.7),b=no(q*5.),fd=smoothstep(70.,12.,D);
  if(s<.5){vec2 g=q*.5,i=floor(g),f=fract(g),e=min(f,1.-f)*2.;float sm=mix(.93,smoothstep(0.,.035,min(e.x,e.y)),fd),bo=smoothstep(.06,.035,length(e-.15))*fd;c*=mix(.4,(.86+.16*hs(i))*(.9+.14*a+.05*b),sm);c*=1.+.3*bo;H=sm+bo*1.3;bk=.03*near;gl=.5;pw=36.;env=.22;}
  else if(s<1.5){vec2 g=q*4.6,i=floor(g),f=fract(g)-.5;if(mod(i.x+i.y,2.)>.5)f=f.yx;float z=smoothstep(.15,.08,abs(f.x))*smoothstep(.45,.34,abs(f.y))*fd;c*=.8+.14*a+.32*z;H=z;bk=.045*near;gl=.7;pw=50.;env=.3;}
  else if(s<2.5){float w=sin(q.x*13.);c*=.8+.17*w*fd+.12*a;H=w*.7;bk=.06*mid;gl=.45;pw=40.;env=.2;}
  else{float w=fract((q.x+q.y)*.85);c=mix(c,vec3(.03,.03,.045),smoothstep(.48,.5,w)*smoothstep(1.,.98,w));c*=.86+.12*a+.08*b;gl=.35;pw=30.;env=.1;}}
 // from the oven. 0 waffle, 1 biscuit, 2 icing with sprinkles, 3 candy with a swirl of stripes
 else if(k==56){float s=vM.w;vec2 q=side(n0);float a=no(q*.6),b=no(q*6.);
  if(s<.5){vec2 g=q*.9;float h0=hWa(g),e=.04;if(mid>0.)n=tilt(n,vec2(hWa(g+vec2(e,0.))-h0,hWa(g+vec2(0.,e))-h0)/e*.15*mid);c*=mix(.68,1.08,mix(.8,h0,mid))*(.86+.16*a+.08*b);gl=.12;}
  else if(s<1.5){float d=no(q*13.);c*=.84+.14*a+.12*b;c*=1.-.28*smoothstep(.62,.8,d)*mid;H=d+.5*no(q*29.);bk=.03*near;gl=.06;wrap=.4;}
  else if(s<2.5){c*=.95+.07*a;gl=.7;pw=60.;env=.15;wrap=.5;vec2 g=q*2.1,i=floor(g);float h=hs(i),an=h*6.28;vec2 f=fract(g)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.34;f=vec2(cos(an)*f.x+sin(an)*f.y,-sin(an)*f.x+cos(an)*f.y);f.x-=clamp(f.x,-.11,.11);float l=length(f),z=smoothstep(.062,.045,l)*step(.3,hs(i+11.))*smoothstep(60.,18.,D);vec3 p=.55+.5*cos(6.2832*(hs(i+17.)+vec3(0.,.33,.67)));c=mix(c,p,z);H=z*smoothstep(.06,.0,l);bk=.04*near;}
  else{float r=length(vL.xz),an=atan(vL.x,vL.z),w=sin(an*3.+r*5.);c=mix(c,vec3(.96),smoothstep(-.12,.12,w));gl=.9;pw=70.;env=.24;wrap=.5;}}
 // dance floor: tiles that light up to the beat
 else if(k==57){vec2 q=side(n0);float s=vM.w;if(abs(n0.y)>.62){c*=.82+.2*no(vP.xz*.8);gl=.1;}else{vec2 g=s<.5?q*vec2(.8,.5):s<1.5?q*vec2(.5,.36):q*vec2(1.1,.28),i=floor(g),f=fract(g),e=min(f,1.-f);float fd=smoothstep(.6,.2,max(fwidth(g.x),fwidth(g.y))),w=s<.5?smoothstep(.05,.08,e.x)*smoothstep(.1,.13,e.y):s<1.5?smoothstep(.2,.23,e.x)*smoothstep(.16,.19,e.y):smoothstep(.12,.16,e.x);w=mix(s<.5?.7:s<1.5?.38:.6,w,fd);float h=hs(i+floor(vC.r*40.));vec3 gc=mix(vec3(.05,.14,.25),vec3(.22,.46,.66),h*.6+.4*no(q*.11));c=mix(c*(.84+.2*no(q*.6)),gc,w);if(uNi>0.){float on=step(.45,h)*w;c=mix(c,vec3(1.,.78,.4),on*uNi);em=max(em,on*uNi*.9);}gl=.08+.9*w;pw=80.;env=.04+.46*w;rim=.2;}}
 // the field of a pinball machine: lacquer with rays, stars and lamps
 else if(k==58){float an=atan(vL.x,vL.z+.0001)*max(length(vL.xz),.22)*5.5;vec2 g=vec2(an,vL.y*6.5);g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g);float cu=f.y-.42*(1.-sqrt(max(0.,1.-pow(abs(f.x-.5)*2.,2.)))),e=smoothstep(-.03,.2,cu),fd=smoothstep(26.,6.,D)*smoothstep(.9,.4,max(fwidth(g.x),fwidth(g.y)));c*=mix(.97,(.82+.2*e)*(.94+.12*hs(floor(g)))*(.94+.1*no(vec2(g.x*9.,g.y*2.))),fd);H=e*.8;bk=.016*fd;gl=.07;pw=14.;rim=.6;wrap=.45;}
 // moon dust with craters; 1 = the black sky full of stars
 else if(k==59){vec2 q=side(n0)*1.25;float s=vM.w,a=no(q*.7),b=no(q*5.);vec2 i=floor(q),p=fract(q)-.5;float fd=smoothstep(60.,14.,D)*smoothstep(.5,.15,max(fwidth(q.x),fwidth(q.y))),h=hs(i+7.),z=9.;
  if(s<.5){float row=mod(i.y,4.);if(row>2.5)z=abs(abs(p.y)-.3)-.035;else if(h<.16)z=min(abs(length(p)-.2)-.04,length(p)-.05);else if(h<.32){vec2 u=p-vec2(0.,.12);u.x*=1.25;z=min(abs(length(u)-.12)-.035,min(max(abs(p.x)-.035,abs(p.y+.16)-.17),max(abs(p.x)-.16,abs(p.y+.06)-.035)));}else if(h<.48)z=max(abs(p.y-.07*sin(p.x*20.))-.04,abs(p.x)-.34);else if(h<.64)z=max(abs(p.x)*1.7+p.y-.22,-p.y-.24);else if(h<.8)z=min(max(abs(p.x)-.28,abs(p.y)-.035),min(length(p-vec2(.1,.17))-.08,length(p-vec2(-.1,-.18))-.08));else z=min(abs(length(p*vec2(1.,1.7))-.27)-.04,length(p)-.09);}
  else{float r=max(abs(p.x),abs(p.y));z=abs(r-.4)-.035;if(h<.34){vec2 u=vec2(abs(p.x),p.y);z=min(z,min(abs(length(u-vec2(.14,.1))-.07)-.028,max(abs(p.x)-.2,abs(p.y+.17)-.035)));}else if(h<.67)z=min(z,min(max(abs(p.x)-.24,abs(p.y-.2)-.035),min(max(abs(p.x-.2)-.035,abs(p.y)-.22),max(abs(p.x-.03)-.18,abs(p.y+.18)-.035))));else z=min(z,abs(length(p)-.2)-.045);}
  float g=smoothstep(.02,-.02,z)*fd;c*=(.8+.2*a+.1*b)*(1.-.36*g);H=b*.4-g*1.5;bk=.05*near;gl=.04;}
 // carpet. 0 plain, 1 stripes along vU.y, 2 checks, 3 dots
 else if(k==60){float s=vM.w;vec2 w=vP.xz;float lo=no(w*12.)*.55+no(w*26.)*.45;if(s>.5&&s<1.5){float t=fract(vU.y*.5);c=mix(c,vec3(.93,.9,.84),step(.5,t));}else if(s>1.5&&s<2.5){vec2 g=floor(w*.55);c=mix(c,c*.62,mod(g.x+g.y,2.));}else if(s>2.5){vec2 g=w*.6;g.x+=mod(floor(g.y),2.)*.5;c=mix(c,vec3(.97,.94,.86),smoothstep(.24,.2,length(fract(g)-.5)));}c*=mix(.95,.62+.72*lo,mid);H=lo;bk=.05*near;wrap=.5;rim=.3;gl=0.;}
 // circuit board: tracks with little lights that run along them
 else if(k==61){float s=vM.w;vec2 q=side(n0);float a=no(q*.7);
  if(s<.5){vec2 g=q*.72,p=fract(g)-.5;float r=length(p),an=atan(p.x,p.y+.0001),fd=smoothstep(60.,16.,D),pe=smoothstep(.02,-.02,r-.2-.09*cos(an*8.)),st=smoothstep(.02,.005,abs(r-.42)),ce=smoothstep(.09,.07,r);vec3 m1=vec3(.72,.09,.1),m2=vec3(.06,.33,.22);c=mix(c,mix(m2,m1,step(.5,fract(an*1.2732+.25))),pe*(1.-ce)*fd*.85);c=mix(c,vec3(.9,.62,.12),ce*fd*.9);c=mix(c,m2,st*fd*.5);c*=.94+.1*a;gl=.6;pw=70.;env=.14;}
  else if(s<1.5){float v=fract((q.y+1.15*sin(q.x*1.02))*.21),fd=smoothstep(90.,20.,D),ed=smoothstep(.0,.03,min(abs(v-.5),min(v,1.-v)));c=mix(c,vec3(.035,.035,.045),smoothstep(-.012,.012,v-.5));vec2 g=q*6.;float h=hCo(g);c*=mix(1.,.62+.42*h,fd*ed+.0)*(.88+.2*a);H=h;bk=.03*near;gl=.08;}
  else if(s<2.5){vec2 g=q*1.5,i=floor(g),p=fract(g)-.5;float h=hs(i),r=length(p),an=atan(p.x,p.y+.0001),fd=smoothstep(60.,14.,D),e=smoothstep(.5,.47,max(abs(p.x),abs(p.y)));vec3 k1=h<.33?vec3(.03,.2,.62):h<.66?vec3(.9,.42,.03):vec3(.02,.42,.36);float m=mod(floor(h*97.),3.),z=m<.5?r-.3-.1*cos(an*4.):m<1.5?abs(abs(p.x)+abs(p.y)-.36)-.07:min(r-.16,abs(length(abs(p)-.5)-.3)-.06);vec3 t=mix(vec3(.93,.92,.84),k1,smoothstep(.02,-.02,z));t=mix(t,vec3(.95,.68,.06),smoothstep(.11,.09,r));c=mix(c,t*mix(.55,1.,e),fd*.96+.0);gl=.7;pw=70.;env=.18;}
  else if(s<3.5){float an=atan(vL.x,vL.z+.0001)*max(length(vL.xz),.3)*1.5,y=vL.y*7.,i=floor(y),f=y-i,m=mod(i,5.),zz=abs(fract(an*1.6)-.5)*2.;vec3 t=m<1.?vec3(.8,.05,.09):m<2.?mix(vec3(.95,.55,.04),vec3(.07,.1,.42),smoothstep(-.06,.06,f-zz)):m<3.?vec3(.05,.42,.4):m<4.?mix(vec3(.93,.9,.82),vec3(.76,.05,.3),step(.5,fract(an*2.4+.5*step(.5,f)))):vec3(.42,.07,.5);c=mix(c,t,smoothstep(40.,16.,D)*.94)*(.86+.16*no(vec2(an*9.,y*5.)));gl=.03;rim=.5;wrap=.4;}
  else{vec2 g=q*vec2(1.3,2.6);float o=mod(floor(g.y),2.)*.5;vec2 p=vec2(fract(g.x+o)-.5,fract(g.y));float r=length(p*vec2(2.,1.)),fd=smoothstep(60.,14.,D);if(r>1.){p=vec2(fract(g.x+o+.5)-.5,fract(g.y)+1.);r=length(p*vec2(2.,.5));}float w=smoothstep(.35,.65,abs(fract(r*3.)-.5)*2.);c=mix(c,vec3(.95),w*fd*.75);gl=.3;pw=40.;}}
 // brass: brushed, green in the corners
 else if(k==62){vec2 s=side(n0);float a=no(s*.8),b=no(vec2(s.x*2.,s.y*31.)),d=no(s*3.3+7.),pt=smoothstep(.68,.88,d*.6+a*.5+(1.-vC.a)*.3);c*=.74+.2*a+.16*b*mid;c=mix(c,vec3(.12,.34,.27),pt*.5);gl=.9;pw=44.;env=.6*(1.-.6*pt);rim=.25;H=b;bk=.008*near;}
 // thick and slippery: 0 oil with rainbow colours, 1 green slime, 2 melted chocolate
 else if(k==63){vec4 t=texture(uTex,vU);t.rgb/=max(t.a,.001);float sd=(t.a-.35)/.65*2.-1.;vec3 q=vL,b0=n0;float a=no(q.xy*.31)+no(q.yz*.31+3.)+no(q.zx*.31+7.),b=no(q.xy*1.7)+no(q.yz*1.7+3.)+no(q.zx*1.7+7.),d=no(q.xy*7.3)+no(q.yz*7.3+3.)+no(q.zx*7.3+7.);sd+=(b-1.5)*.035+(d-1.5)*.012;vec3 g=pow(t.rgb,vec3(2.2));
  if(sd>0.){float gr=clamp((g.g-g.r)*9.,0.,1.),sn=smoothstep(.62,.85,min(g.r,min(g.g,g.b))),fo=smoothstep(1.55,1.95,b+.4*(a-1.5))*gr;c=g*(.6+.1*a+.09*b);c=mix(c,c*vec3(.5,.72,.42),fo*.6);c*=1.+(d-1.5)*.14*near*(1.-sn);c=mix(c,vec3(.93,.84,.6)*(.86+.1*b),smoothstep(.1,.02,sd)*(1.-sn));H=(b*.7+d*.35)*(1.-sn*.6);bk=.07*mid;gl=.04;rim=.12;tl=.1*gr;}
  else{float dp=-sd,w1=no(q.xy*.9+vec2(uT*.21,uT*.13))+no(q.yz*.9-vec2(uT*.17,-uT*.11))+no(q.zx*.9+vec2(uT*.1,uT*.19)),w2=no(q.xy*2.7-vec2(uT*.4,uT*.3))+no(q.yz*2.7+vec2(uT*.33,uT*.21))+no(q.zx*2.7-vec2(uT*.2,uT*.37));c=mix(vec3(.12,.66,.66),vec3(.035,.33,.56),smoothstep(.02,.42,dp));c=mix(c,vec3(.018,.17,.4),smoothstep(.35,1.,dp));c*=.86+.09*w1+.05*w2;float lb=smoothstep(.3,.75,t.r)*step(.8,dp);c=mix(c,vec3(.93,.97,1.),lb*.8);float ln=fract(dp*9.+uT*.22+.12*b),fm=smoothstep(.72,.9,ln)*smoothstep(1.,.94,ln)*smoothstep(.2,.02,dp);fm=max(fm,smoothstep(.03,.012,dp));fm=max(fm,smoothstep(2.38,2.5,w1*.62+w2*.62)*.5*mid);c=mix(c,vec3(.95),fm);n=normalize(b0+(vec3(w1,w2,w1*.5+w2*.5)-1.5)*.16*mid);gl=1.1*(1.-fm);pw=130.;env=.3*(1.-fm);rim=.3;ao=1.;}float eq=smoothstep(.15,.09,abs(q.y))*step(.45,fract(atan(q.x,q.z)*19.0986));c=mix(c,vec3(1.,.86,.35),eq*.75);}
 else if(k==50){vec2 s=side(n0);float r=no(vec2(s.x*7.,s.y*.8)+no(s*2.)*.7),r2=no(s*vec2(19.,5.));c*=.55+.62*r+.16*r2;c=mix(c,vec3(.27,.4,.12),smoothstep(.62,.85,no(vP.xz*.7+vP.y*.5))*.45);H=r*1.6+r2*.5;bk=.07*near;gl=.03;rim=.25;}
 else if(k==51){vec2 s=side(n0);float y=s.y*1.6+no(s*vec2(2.,.5))*.5,rw=fract(y),t=no(vec2(s.x*21.,s.y*1.7)),t2=no(vec2(s.x*47.,s.y*3.));c*=(.62+.4*t+.22*t2)*mix(.62,1.08,smoothstep(0.,.35,rw));H=t+.6*t2+rw*1.5;bk=.05*near;gl=.05;rim=.35;wrap=.4;}
 else if(k==52){float yy=vP.y*.62+no(vP.xz*.1)*1.4+no(vP.xz*.5)*.25,i=floor(yy),f=yy-i;vec3 q=mix(c*vec3(.74,.6,.55),c*vec3(1.22,1.16,1.05),hs(vec2(i,3.)));q=mix(q,c*vec3(1.35,1.08,.82),step(.75,hs(vec2(i,9.))));float e=smoothstep(0.,.12,min(f,1.-f));q*=mix(.68,1.,e);vec2 s=side(n0);float r2=no(s*1.1),r3=no(s*4.3);q*=.78+.24*r2+.2*r3;q*=1.-.35*smoothstep(.03,.0,abs(no(vec2(s.x*.5,s.y*.16))-.5))*mid;
  vec3 tp=c*vec3(1.15,1.08,.95)*(.85+.25*no(vP.xz*.6)+.1*no(vP.xz*5.));c=mix(q,tp,smoothstep(.72,.9,n0.y));H=e*1.2+r2+r3*.7;bk=.09*near;gl=.04;rim=.2;}
 else if(k==53){
  if(uUw.x>.5){ // the surface, seen from under water: a bright round window straight above you, silver around it
   vec2 w=vP.xz;float a=no(w*.21+vec2(uT*.34,uT*.21)),b=no(w*.3-vec2(uT*.27,uT*.3)+7.),e=no(w*.85+vec2(-uT*.62,uT*.44)),g=no(w*2.2+uT*.8);
   float up=max(-V.y,0.),wv=(a-b)*.34+(e-.5)*.16+(g-.5)*.05,win=smoothstep(.5,.8,up+wv),ca=pow(clamp(1.-abs(a-b)*3.,0.,1.),6.),c2=pow(clamp(1.-abs(e-g)*2.6,0.,1.),5.);
   vec3 q=mix(uWb*.9+uWa*.28,mix(uWa*1.3,vec3(.86,.97,1.),.5),win);q+=vec3(.7,.95,1.)*(ca*(.16+.5*win)+c2*(.05+.16*win))*uUw.w;
   vec3 sd=normalize(vec3(-V.x+(a-b)*.5,-V.y,-V.z+(e-.5)*.4));q+=uSunC*(pow(max(dot(sd,uSun),0.),60.)*1.6+pow(max(dot(sd,uSun),0.),9.)*.32)*uUw.w;
   q=mix(q,sk(-V,4.5),fa);o=vec4(pow(tm(q),vec3(.4545)),1.);return;}vec2 w=vP.xz;float dp=vU.x,a=no(w*.07+vec2(uT*.05,uT*.035)),b=no(w*.16-vec2(uT*.08,-uT*.05)+5.),e=no(w*.62+vec2(-uT*.3,uT*.24)),g=no(w*1.9+vec2(uT*.55,-uT*.42)),fr2=smoothstep(420.,60.,D);
  n=normalize(vec3((a-.5)*.07*fr2+(e-.5)*.17*mid+(g-.5)*.2*near,1.,(b-.5)*.08*fr2+(e-.5)*.13*mid+(g-.5)*.22*near));
  c=uTint.rgb*mix(mix(vec3(.2,.78,.68),vec3(.04,.5,.58),smoothstep(.4,8.,dp)),vec3(.012,.15,.36),smoothstep(7.5,13.8,dp))*(.86+.3*a);
  float ca=pow(clamp(1.-abs(no(w*.5+uT*.16)-no(w*.53-uT*.13+9.))*3.2,0.,1.),4.);c+=vec3(.45,.7,.6)*ca*.35*smoothstep(3.5,.3,dp)*mid;
  float q=dp+(no(w*.22)-.5)*1.1,ph=fract(q*.62+uT*.11),fm=smoothstep(.2,.0,ph)*smoothstep(.0,.03,ph)*smoothstep(2.4,.5,dp)*smoothstep(-.1,.2,dp);
  fm=max(fm*.8,smoothstep(.45,.04,dp+(no(w*1.3+uT*.25)-.5)*.5));fm*=smoothstep(.15,.6,no(w*2.7)+.3*fm+.1);fm*=smoothstep(520.,200.,D);
  c=mix(c,vec3(.93,.97,1.),fm*.88);al*=min(1.,max(mix(mix(.26,.56,smoothstep(0.,6.,dp)),.985,smoothstep(7.,13.6,dp))+.75*pow(1.-max(V.y,0.),4.),fm*.85));gl=1.3*(1.-fm);pw=170.;env=.5*(1.-.7*fm);rim=.2;wrap=.5;rf=.55*(1.-fm);ao=1.;}
 // coral. 0 winding grooves, 1 little stars, 2 fine grain, 3 sponge with holes, 4 like 2 with pale tips (uv.y = how far to the tip)
 else if(k==64){vec3 q=vL;float s=vM.w,a=(no(q.xz*1.1+q.y)+no(q.xy*1.7+3.))*.5,f2=smoothstep(30.,7.,D);
  if(s<.5){vec2 u=side(n0)*1.6;float w=no(u*1.3)*4.+no(u*2.9)*2.,g=abs(sin((u.x+u.y*.6)*2.4+w*1.7)),z=smoothstep(.12,.55,g);c*=mix(mix(.86,.5,f2),1.1,z)*(.85+.3*a);H=z*1.6;bk=.05*f2;}
  else if(s<1.5){vec2 u=side(n0)*5.2,i=floor(u),f=fract(u)-.5;f-=(vec2(hs(i+3.),hs(i+9.))-.5)*.35;float r=length(f),st=smoothstep(.3,.16,r),ho=smoothstep(.12,.05,r);c*=.82+.3*a;c=mix(c,c*1.4+.06,st*f2);c*=1.-.45*ho*f2;H=st-ho*1.4;bk=.03*f2;}
  else if(s<2.5||s>3.5){float b=no(q.xy*5.)+no(q.zy*5.+7.);c*=.76+.2*a+.14*b;if(s>3.5)c=mix(c,vec3(1.,.97,.9),smoothstep(.55,1.,vU.y)*.75);H=b;bk=.02*f2;}
  else{vec2 u=side(n0)*3.1,i=floor(u),f=fract(u)-.5;f-=(vec2(hs(i+3.),hs(i+9.))-.5)*.5;float r=length(f),h=.14+.2*hs(i+5.),q2=smoothstep(h,h*.55,r);c*=(.8+.3*a)*(1.-.62*q2*f2);H=no(u*3.)*.5-q2*1.5;bk=.05*f2;}
  gl=.1;pw=20.;rim=.55;wrap=.55;tl=.14;}
 // fish. uv.x = second colour * 2 + place along the body (0 nose, 1 tail), uv.y = third colour * 4 + height (0..2); vM.w = pattern
 else if(k==65){float s=vM.w;vec3 c2=pal(int(vU.x*.5)),c3=pal(int(vU.y*.25));float u=mod(vU.x,2.),v=mod(vU.y,4.)-1.,f2=smoothstep(16.,4.,D),w=no(vec2(u*7.,v*3.))-.5;
  if(s>14.5){float r=abs(sin(vU.y*31.4));c=mix(c,c2,smoothstep(.72,.95,u))*(.72+.4*r);tl=.5;gl=.3;pw=30.;rim=.7;wrap=.6;}
  else{
   if(s<.5)c=mix(c2,c,smoothstep(-.55,.05,v));
   else if(s<1.5){float d=min(abs(u-.25),min(abs(u-.52),abs(u-.8)))-v*v*.02+w*.02;c=mix(c,c3,smoothstep(.068,.058,d));c=mix(c,c2,smoothstep(.05,.04,d));}
   else if(s<2.5){float z=abs(fract(v*2.2+.25+w*.18)-.5);c=mix(c,c2,smoothstep(.3,.2,z));}
   else if(s<3.5){vec2 g=vec2(u*9.,v*3.),i=floor(g),f=fract(g)-.5-(vec2(hs(i),hs(i+5.))-.5)*.4;c=mix(c,c2,smoothstep(.33,.26,length(f))*step(.12,u));}
   else if(s<4.5){float z=sin(u*36.+v*v*2.+w*2.);c=mix(c,c2,smoothstep(-.15,.15,z)*step(.13,u));}
   else if(s<5.5)c=mix(c,c2,smoothstep(.44,.52,u+w*.05+v*.08));
   else if(s<6.5){c=mix(c,c2,smoothstep(.72,.8,u-abs(v)*.12));c=mix(c,c3,smoothstep(.05,.035,abs(u-.17+v*.03)));c=mix(c,c3,smoothstep(.035,.02,abs(u-.72+abs(v)*-.12)));}
   else if(s<7.5){float a=no(vec2(u*9.,v*4.+3.))*5.+no(vec2(u*21.,v*7.));float z=sin(a*3.);c=mix(c,c2,smoothstep(-.2,.1,z));c=mix(c,c3,smoothstep(.25,.05,abs(z+.05))*.9);}
   else if(s<8.5){c=mix(c,c2,smoothstep(.2,.12,abs(v-.12+w*.05)));c=mix(c,c3,smoothstep(-.35,-.55,v)*smoothstep(.35,.45,u));}
   else if(s<9.5){float d=length(vec2((u-.45)*1.15,v*.42-.1)),z=smoothstep(.27,.25,d)-smoothstep(.17,.15,length(vec2((u-.42)*1.3,v*.42-.03)));c=mix(c,c3,clamp(z,0.,1.));c=mix(c,c3,smoothstep(.72,.75,u)*smoothstep(.92,.9,u));c=mix(c,c2,smoothstep(.84,.87,u-abs(v)*.1));}
   else if(s<10.5){vec2 g=vec2(u*13.+v*2.,v*4.-u*3.),f=abs(fract(g)-.5);c=mix(c,c2,smoothstep(.36,.44,max(f.x,f.y)));}
   else if(s<11.5){c=mix(c,c2,smoothstep(.02,.1,v));c=mix(c,c3,smoothstep(.05,.0,abs(v-.05)));}
   vec2 g=vec2(u*24.,v*6.5);g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g)-vec2(0.,.5);float sc=smoothstep(.62,.5,length(f*vec2(1.,1.)))*(.5+.5*f.x);c*=1.+(sc-.35)*.34*f2;H=sc;bk=.006*f2;
   c*=mix(.82,1.08,smoothstep(-1.,.8,v));c+=(.5+.5*cos(6.28*(fract(nvq(n0,V)*1.3)+vec3(0.,.33,.67))))*.07*c.b;gl=.55;pw=46.;env=.14;rim=.6;wrap=.45;}}
 // the ground of the worlds. vM.w: 0 grass with autumn leaves and asphalt, 1 meadow and ploughed rows, 2 cobbles and grass, 3 sand and wet sand, 4 grass and party tiles, 5 snow and ice, 6 desert sand and
 // cracked clay, 7 jungle floor and mud, 8 dark grass and flagstones, 9 lawn and red tiles, 10 grass with flowers and asphalt. uv.x = the second one of the two (the edge is at .5), uv.y = how rocky
 else if(k==66){float s=vM.w,xa=vU.x,f1=smoothstep(52.,14.,D),f2=smoothstep(22.,5.,D);vec2 p=vP.xz+vP.y*vec2(.23,.31),w=vP.xz;float a=no(p*.13),b=no(p*.62+7.),e=no(p*2.7),g=no(p*9.),h1=0.,m=0.,kb=0.,aw=max(.012,fwidth(xa));vec3 c0=c,q=c;
  bool gr=s<1.5||s>3.5&&s<4.5||s>7.5;
  if(xa>.02){bool hard=s<.5||s>3.5&&s<4.5||s>7.5;float x=xa+(hard?0.:(b-.5)*.24+(e-.5)*.2);m=smoothstep(.5-aw,.5+aw,x);if(hard&&s!=8.)kb=smoothstep(.05+aw,.05,abs(xa-.5));}
  if(m<1.){
   if(gr){vec2 u=p*vec2(5.2,3.1);float t=no(u+vec2(a*3.,0.)),t2=no(u*2.3+5.);c*=.7+.26*a+.18*b+mix(.17,.3*t+.16*t2,f1);c=mix(c,c*vec3(1.22,1.1,.62),smoothstep(.52,.8,b)*.35);h1=t*.9+t2*.6;bk=.09*f1;wrap=.45;rim=.35;float sd=smoothstep(-.012,.03,c0.r-c0.g+(b-.5)*.05+(e-.5)*.035);
    if(s<.5||s>7.5&&s<8.5||s>9.5){for(int j=0;j<2;j++){vec2 v=p*(1.5+.8*float(j))+float(j)*17.,i=floor(v),f=fract(v)-.5-(vec2(hs(i+3.),hs(i+9.))-.5)*.5;float n1=hs(i+2.),de=s<.5?.52+.3*smoothstep(.35,.7,a):s>9.5?.12:.2;if(n1<de){float an=hs(i+5.)*6.28;f=vec2(cos(an)*f.x+sin(an)*f.y,-sin(an)*f.x+cos(an)*f.y);
      if(s>9.5){float r=length(f),pt=.12+.05*cos(atan(f.x,f.y)*5.);vec3 fc=n1<.04?vec3(1.,.86,.2):n1<.08?vec3(.95,.95,.95):vec3(.95,.35,.5);float z=smoothstep(pt,pt-.05,r);c=mix(c,fc,z*f1);c=mix(c,vec3(1.,.6,.05),smoothstep(.05,.03,r)*f1);h1+=z*.8;}
      else{float r=length(f*vec2(1.,1.9)),z=smoothstep(.27,.2,r+abs(f.y)*.4);vec3 fc=mod(floor(n1*97.),3.)<.5?vec3(.92,.42,.03):mod(floor(n1*97.),3.)<1.5?vec3(.78,.12,.03):vec3(.95,.68,.06);if(s>1.)fc=fc*vec3(.45,.3,.4);c=mix(c,fc*(.8+.4*step(0.,f.y)),z*f1);h1+=z*1.4*f2;}}}}
    if(s>.5&&s<1.5)c=mix(c,c*vec3(1.1,1.12,.8),smoothstep(.4,.6,fract(a*4.))*.18);if(s>8.5&&s<9.5)c*=.93+.13*step(.5,fract(w.x*.09));if(sd>0.){float t3=no(p*8.),t4=no(p*21.),ps=smoothstep(.8,.86,no(p*5.3+3.));vec3 z=c0*(.8+.26*a+.16*b)*(1.+((t3-.5)*.22+(t4-.5)*.2)*f1);z=mix(z,c0*1.35+.05,ps*.6*f1);c=mix(c,z,sd);h1=mix(h1,t3*.5+t4*.4+ps*1.2,sd);bk=mix(bk,.05*f1,sd);}}
   else if(s<2.5){vec2 v=w*vec2(1.7,2.1);float h=hCo(v),n1=hs(floor(vec2(v.x+mod(floor(v.y),2.)*.5,v.y)));c*=mix(.86,(.6+.34*h)*(.84+.3*n1),f1)*(.86+.24*a);h1=h*1.5+e*.2;bk=.09*f1;gl=.16;pw=26.;}
   else if(s<3.5||s>5.5&&s<6.5){float t=s>5.?.35:.6,r=sin((w.x*.7+w.y*2.1)*t*2.4+no(w*.3)*8.+a*4.);c*=.8+.26*a+.07*r+.1*b;vec2 v=p*17.;c*=1.+(hs(floor(v))-.5)*.2*f2;h1=r*.55+no(p*14.)*.5;bk=.06*f1;wrap=.35;rim=.3;
    if(s<4.){vec2 z=p*.8,i=floor(z),f=fract(z)-.5-(vec2(hs(i+3.),hs(i+9.))-.5)*.6;if(hs(i+2.)<.3){float an=hs(i+5.)*6.28;f=vec2(cos(an)*f.x+sin(an)*f.y,-sin(an)*f.x+cos(an)*f.y);f.y+=.05;float R=length(f),fa=atan(f.x,f.y),S=smoothstep(.13,.115,R)*step(-1.3,fa)*step(fa,1.3);c=mix(c,mix(vec3(1.,.8,.7),vec3(.95,.45,.35),step(.5,fract(fa*3.2))),S*f1*.85);h1+=S*1.4;}}}
   else if(s<5.5){float t=hs(floor(w*8.));c*=.9+.12*a+.05*b;c=mix(c,c*vec3(.82,.9,1.04),smoothstep(.45,.75,no(p*.21+3.))*.55);c+=step(.986,t)*pow(.5+.5*sin(uT*2.4+hs(floor(w*8.)+4.)*6.28),5.)*.8*f2;h1=no(p*1.4)*.9+e*.3;bk=.1*f1;wrap=.55;rim=.6;tl=.05;}
   else{float t=no(p*4.3),t2=no(p*1.3+11.);c*=.62+.3*a+.26*b+.2*t;c=mix(c,c*vec3(1.35,1.,.5),smoothstep(.55,.78,t2)*.5);h1=t+t2;bk=.12*f1;rim=.3;wrap=.35;vec2 v=p*1.3,i=floor(v),f=fract(v)-.5-(vec2(hs(i+3.),hs(i+9.))-.5)*.5;if(hs(i+2.)<.42){float an=hs(i+5.)*6.28;f=vec2(cos(an)*f.x+sin(an)*f.y,-sin(an)*f.x+cos(an)*f.y);float z=smoothstep(.36,.3,length(f*vec2(1.,2.6))+abs(f.y)*.3);c=mix(c,mix(vec3(.06,.3,.05),vec3(.3,.42,.06),hs(i+6.))*(.75+.5*step(0.,f.y)),z*f1);h1+=z*1.2;}}
  }
  if(m>0.){float h2=0.,b2=0.,g2=0.;
   if(s<.5||s>9.5){float t=no(w*9.),t2=no(w*31.),t3=no(w*47.+9.);q=(s<.5?vec3(.165,.17,.19):vec3(.125,.13,.15))*(.84+.22*a+.16*b+.12*t)*(1.+((t2-.5)*.34+(t3-.5)*.3)*f2);q=mix(q,vec3(.42),smoothstep(.8,.9,t2)*smoothstep(.62,.72,t3)*.5*f2);h2=t2*.5+t*.4;b2=.02*f2;g2=.08;}
   else if(s<1.5){float t=w.x*.92+(b-.5)*.5,r=abs(fract(t)-.5)*2.;q=vec3(.26,.13,.06)*(.55+.5*r+.25*e+.2*g);h2=r*2.4+e*.6;b2=.2*f1;}
   else if(s<2.5){vec2 u=p*vec2(5.2,3.1);float t=no(u+vec2(a*3.,0.)),t2=no(u*2.3+5.);q=vec3(.1,.3,.045)*(.66+.26*a+.18*b+mix(.17,.3*t+.16*t2,f1));q=mix(q,q*vec3(1.22,1.1,.62),smoothstep(.52,.8,b)*.35);h2=t*.9+t2*.6;b2=.09*f1;}
   else if(s<3.5){q=c0*vec3(.55,.52,.5)*(.8+.2*b);h2=b;b2=.04*f1;g2=.75;}
   else if(s<4.5){vec2 v=w*.55,i=floor(v),f=min(fract(v),1.-fract(v));float ed=mix(1.,smoothstep(.02,.05,min(f.x,f.y)),f1);q=mix(vec3(.86,.52,.28),vec3(.95,.74,.46),mod(i.x+i.y,2.))*(.82+.2*a+.12*e)*mix(.55,1.,ed);h2=ed;b2=.04*f1;g2=.25;vec2 z=w*2.1,j=floor(z),o=fract(z)-.5-(vec2(hs(j+3.),hs(j+9.))-.5)*.6;if(hs(j+2.)<.36)q=mix(q,cnd(int(hs(j+8.)*6.99)),smoothstep(.13,.1,max(abs(o.x),abs(o.y)*1.7))*f1);}
   else if(s<5.5){float cr=abs(no(p*.5+3.)-.5)*2.+abs(no(p*1.4)-.5)*.5;q=vec3(.36,.66,.86)*(.82+.22*a+.12*e);q=mix(q,vec3(.86,.95,1.),smoothstep(.12,.02,cr)*.7);h2=cr*.4;b2=.03*f1;g2=1.2;}
   else if(s<6.5){vec2 v=p*.62,i=floor(v);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=i+vec2(x,y);o=v-o-.5-(vec2(hs(o+3.),hs(o+9.))-.5)*.85;float l=dot(o,o);if(l<d1){d2=d1;d1=l;}else d2=min(d2,l);}float z=smoothstep(.0,.13,sqrt(d2)-sqrt(d1));q=c0*vec3(.92,.8,.7)*mix(.42,1.,mix(1.,z,f1))*(.82+.2*a+.12*e);h2=z*2.;b2=.12*f1;}
   else if(s<7.5){q=vec3(.27,.15,.07)*(.62+.4*b+.3*e+.16*g);h2=b*1.4+e;b2=.14*f1;g2=.22;}
   else{vec2 v=s<8.5?w*.62:w*vec2(1.5,3.);if(s>8.5)v.x+=mod(floor(v.y),2.)*.5;else v+=vec2(no(w*.5),no(w*.5+9.))*.5;vec2 i=floor(v),f=min(fract(v),1.-fract(v));float ed=smoothstep(.02,s<8.5?.09:.07,min(f.x,f.y)),n1=hs(i+1.);q=(s<8.5?vec3(.2,.19,.27):vec3(.62,.2,.12))*(.68+.5*n1)*(.84+.24*e)*mix(.5,1.,mix(.85,ed,f1));h2=ed*1.4+e*.3;b2=.08*f1;g2=.14;}
   c=mix(c,q,m);h1=mix(h1,h2,m);bk=mix(bk,b2,m);gl=mix(gl,g2,m);if(g2>.5)env=.22*m;}
  if(kb>0.){c=mix(c,vec3(.62,.6,.56)*(.84+.24*e),kb);h1=mix(h1,1.6,kb);}
  H=h1;if(vU.y>.01){float y=vP.y*.75+no(vP.xz*.21)*1.6,l=fract(y),z=(.6+.34*hs(vec2(floor(y),3.)))*mix(.72,1.,smoothstep(0.,.16,min(l,1.-l)))*(.8+.35*e),r=smoothstep(.35,.62,vU.y+(e-.5)*.3);c=mix(c,c0*z,r);H=mix(H,min(l,1.-l)*3.+e*1.4,r);bk=mix(bk,.14*f1,r);gl*=1.-.6*r;env*=1.-r;}}
 // a soft glow around something round
 else if(k==67){float z=max(dot(n0,V),0.),d=vM.w*.01;z=smoothstep(0.,d,z)*pow(min(1.,d/max(z,.001)),3.);z*=.35+.65*smoothstep(-.55,.35,dot(n0,uSun));o=vec4(c*z*al,0.);return;}
#ifndef LITE
 float hx=dFdx(H),hy=dFdy(H);if(bk>0.)n=bmp(n,hx,hy,bk);
#endif
 if(uSnow>0.&&k!=33&&k!=37&&k!=34){float up=n0.y+(no(vP.xz*1.7+vP.y)-.5)*.5,s0=k==35||k==38||k==40?.42+.4*smoothstep(.45,.7,no(vP.xz*.5)):k==39?.6:k==15?.3:1.;float sw=smoothstep(.42,.72,up)*uSnow*s0;c=mix(c,vec3(.86,.92,1.),sw);if(k==35)c=mix(c,vec3(.93,.2,.05),gSL*uSnow*.92);gl=mix(gl,.08,sw);env*=1.-sw;rf*=1.-sw;tl*=1.-sw;}
 if(em>=.999){vec3 r=c*(1.+uEm*.5);if(fa>.01)r=mix(r,sk(-V,4.5),fa*.8);r=pow(tm(r),vec3(.4545));o=vec4(r*al,uTint.a<1.?al:bl*(1.-fa));return;}
 float nl=dot(n,uSun),sh=1.;
 if(uShK>0.){vec3 s=vS;if(all(greaterThan(s,vec3(0.)))&&all(lessThan(s,vec3(1.)))){float tx=.85/float(textureSize(uSh,0).x);s.z-=.0016;sh=(textureLod(uSh,vec3(s.xy+vec2(-tx,-tx*.4),s.z),0.)+textureLod(uSh,vec3(s.xy+vec2(tx*.4,-tx),s.z),0.)+textureLod(uSh,vec3(s.xy+vec2(tx,tx*.4),s.z),0.)+textureLod(uSh,vec3(s.xy+vec2(-tx*.4,tx),s.z),0.))*.25;vec2 e=min(s.xy,1.-s.xy);sh=mix(1.,sh,smoothstep(0.,.08,min(e.x,e.y))*uShK);}
  // shadows of everything that stands still, up to the horizon
  if(uBk>0.){vec3 b=vB;if(all(greaterThan(b,vec3(0.)))&&all(lessThan(b,vec3(1.)))){vec2 tx=vec2(.95)/vec2(textureSize(uShB,0));b.z-=uBk;float q=(textureLod(uShB,vec3(b.xy+vec2(-tx.x,-tx.y*.4),b.z),0.)+textureLod(uShB,vec3(b.xy+vec2(tx.x*.4,-tx.y),b.z),0.)+textureLod(uShB,vec3(b.xy+vec2(tx.x,tx.y*.4),b.z),0.)+textureLod(uShB,vec3(b.xy+vec2(-tx.x*.4,tx.y),b.z),0.))*.25;sh=min(sh,mix(1.,q,uShK));}}}
 float df=clamp((nl+wrap)/(1.+wrap),0.,1.)*mix(sh,1.,k==3||k==16?.2:0.);
 float ud=dot(n,uUp)*.5+.5;vec3 am=mix(uGndC,uSkyC,ud)*(.35+.65*ao);
 float nv=max(dot(n,V),0.),fr=pow(1.-nv,3.);vec3 Hv=normalize(uSun+V);
 vec3 r=c*(am+uSunC*df*(.55+.45*ao)+(uSkyC*.5+uSunC*.32)*uFil*(.25+.75*nv)*(.5+.5*ao));
 // sunlight shining through leaves and grass
 if(tl>0.)r+=c*vec3(1.05,1.,.45)*uSunC*pow(max(dot(-V,uSun),0.),3.)*tl*(.25+.75*sh)*ao;
#ifndef LITE
 if(uCau.x>0.){vec2 cp=vP.xz*.34+vP.y*.1;float a=no(cp+vec2(uT*.31,uT*.17)),b=no(cp*1.37+vec2(-uT*.23,uT*.29)+4.1);r+=c*uSunC*pow(clamp(1.-abs(a-b)*3.2,0.,1.),4.)*uCau.x*(.3+.7*sh)*smoothstep(.25,-.3,vP.y);}
#endif
 if(uUw.y>0.)r*=exp(min(vP.y,0.)*-uUw.y*vec3(-1.,-.26,-.1));
 r+=uSunC*pow(max(dot(n,Hv),0.),pw)*gl*sh;
 for(int i=0;i<uLn;i++){vec3 l=uL[i].xyz-vP;float q=dot(l,l),w=uL[i].w;if(q<w*w){float d=sqrt(q);l/=max(d,.01);float a=1.-d/w,z=uLd[i].w;a*=a;if(z>-1.)a*=smoothstep(z,z+.17,dot(-l,uLd[i].xyz));if(a>.002){r+=(c+.015)*uLc[i]*a*clamp((dot(n,l)+.3)/1.3,0.,1.)*(.4+.6*ao)+uLc[i]*a*pow(max(dot(n,normalize(l+V)),0.),pw)*gl*.5;}}}
 if(env>0.&&uEnv>0.){vec3 R=reflect(-V,n);R.y=abs(R.y)*.9+.05*R.y;R=normalize(R);vec3 e=sk(R,k==2||k==12||k==62?2.2:k==15||rf>.8?1.5:3.2);float f=env*(k==2||k==62?.45+.55*fr:.18+.82*fr);
#ifdef SSR
  if(rf>0.&&uSr.x>0.&&D<75.){vec4 q=ssr(vP+n0*.05,R);if(q.a>0.){q.a*=smoothstep(75.,45.,D);e=mix(e,q.rgb,q.a);f=mix(f,max(f,rf*(.3+.7*fr)),q.a);}}
#endif
  r=mix(r,e*(k==2||k==62?c*1.15:vec3(1.)),clamp(f,0.,1.)*(.4+.6*ao));}
 r+=(c*.65+.08)*uSkyC*fr*rim*(.35+.65*sh)*ao;
 r+=c*em*1.6;
 if(fa>.004)r=mix(r,sk(-V,4.5),fa);
 r=pow(tm(r),vec3(.4545));o=vec4(r*al,uTint.a<1.?al:em*.8*(1.-fa));}`;

// The big shader is put together per world, with only the materials that world uses: a third of the size, so it is ready sooner
// and lighter to draw with. A material is a number (k), a road is 'r' + its number. kind: 0 light, 1 full, 2 full + mirrors.
const FR = (() => {
  const a = FRAG.indexOf(' if(k==1){'), z = FRAG.indexOf('#ifndef LITE\n float hx='), M = [], R = []; let road = null;
  for (const t of FRAG.slice(a, z).split(/\n else (?=if\(k==)/)) { const id = [...t.slice(0, t.indexOf('{')).matchAll(/k==(\d+)/g)].map(q => q[1]);
    if (id[0] !== '11') { M.push([id, t.trim()]); continue; } const b = t.indexOf('\n  if(s<'), e = t.indexOf('\n  ao*='), w = t.indexOf('\n  // puddles'); road = [t.trim().slice(0, b), t.slice(e, w), t.slice(w, t.lastIndexOf('}'))]; M.push([null, null]);
    for (const c of t.slice(b, e).split(/\n  else ?(?=if\(s[<>]|\{)/)) { const q = c.trim(), i = q.indexOf('{'), n = i ? +q.slice(5, i - 1) : 19; R.push([i ? (q[4] === '>' ? 20 : Math.round(n - .5)) : 19, q.slice(i)]); } }
  return { head: FRAG.slice(0, a), M, R, road, tail: FRAG.slice(z) };
})();
// One 'if' after another, not 'else if': Windows gets that ready in half the time. Materials stand in groups of six, so a dot
// only has to look through its own group.
const fragOf = (mats, cau, group = 6) => {
  const has = m => !mats || mats.has(m), roads = FR.R.filter(r => has('r' + r[0])), P = [], cut = t => t.slice(t.indexOf('{')), test = (v, ids, c) => `if(${ids.map(i => v + '==' + i).join('||')})` + c;
  for (const [id, t] of FR.M) if (id) { if (id.some(has)) P.push([id.map(Number), cut(t)]); } else if (roads.length) P.push([[11], '{' + cut(FR.road[0]).slice(1) + '\nint r=int(s+.5);' + roads.map(([n, c]) => test('r', [n], c)).join('\n') + FR.road[1] + (has('r0') || has('r6') ? FR.road[2] : '') + '}']);
  P.sort((a, b) => a[0][0] - b[0][0]); const G = []; for (let k = 0; k < P.length; k += group) { const g = P.slice(k, k + group), all = g.flatMap(q => q[0]).sort((a, b) => a - b), c = g.map(([ids, t]) => test('k', ids, t)).join('\n'); G.push(P.length > group ? `if(k>=${all[0]}&&k<=${all[all.length - 1]}){${c}\n}` : c); }
  return (cau ? '#define CAU\n' : '') + FR.head + G.join('\n') + '\n' + FR.tail;
};

// what is used where: karts, people and hats (all), and what each world adds. Anything missing is added while playing (see know)
const WMAT = { all: '1 2 3 4 5 6 7 9 10 40 12 13 14 16 20 22 25 26 27 28 29 33 34 43 45 46 47 48 49 50 53 54 55 57 59 60 61 62 64 66 67 23 24 32 41 52 8 58 51 31 36 44 19', road: '11 15 18 21 35 38 39 42 17 30 56 37', school: '30 37 39 15 21 42 38 18 65', farm: '15 21 42 65 38', market: '39 15 21 18 38', beach: '15 21 65 42 38 18', fair: '17 18 37 39 15', snow: '11 15 21 56 38', desert: '30 38 15 21 37', jungle: '15 21 65 42', spooky: '39 37 15 21', stadium: '35 38 39 37 18 42 17'};
const matsOf = {}; for (const w in WMAT) matsOf[w] = new Set((WMAT.all + ' ' + WMAT[w]).split(' '));

const E = {
  list: [], stat: [], q: 2, scale: 1, w: 1, h: 1, none: {}, fx: { rad: 0, vig: .24, flash: 0, iris: 2, irisP: [.5, .5], sat: 1.06, bloom: .8 }, wob: 0, lights: [],
  // a light that moves along: place, reach, colour; dir and cone (cosine) for a headlight
  light(p, r, c, dir, cone) { this.lights.push({ p: this.wr(p), r, c, dir, cone }); },
  init(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', stencil: true }); if (!gl) return false; this.cv = cv;
    // Programs are only started here. The computer finishes them in the background, several at a time: Windows needs seconds for
    // the big one, and nothing may stand still meanwhile. ok() tells whether one can be used.
    const par = this.par = gl.getExtension('KHR_parallel_shader_compile'), sh = (t, s, d = '') => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;\n#define TAU 6.2831853\n' + d + s); gl.compileShader(o); return o; }, base = [];
    const prog = (v, f, d) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v, d), b = sh(gl.FRAGMENT_SHADER, f, d); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); const q = { p, a, b, u: null }; base.push(q); return q; };
    this.ok = q => { if (q.u) return true; if (q.bad || gl.isContextLost() || par && !gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { q.bad = 1; console.error('shader: ' + [gl.getShaderInfoLog(q.a), gl.getShaderInfoLog(q.b), gl.getProgramInfoLog(q.p)].filter(Boolean).join(' ').slice(0, 600)); return false; }
      const u = {}, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let k = 0; k < n; k++) { const a = gl.getActiveUniform(q.p, k).name; u[a] = gl.getUniformLocation(q.p, a); } q.u = u; gl.deleteShader(q.a); gl.deleteShader(q.b); return true; };
    this.nzT = noiseT(gl); this.PG = new Map(); this.pM = this.pI = this.cur = this.want = this.any = null;
    // one program, used in two ways: M for loose things, I for many copies at once
    const two = q => [0, 1].map(ins => ({ q, p: q.p, ins, get u() { return q.u; } }));
    // the big shader: kind 0 light, 1 full, 2 with mirrors; for one world, or for all of them
    this.pair = (kind, id) => { const m = id && matsOf[id], key = kind + (id ? id + m.size : '*'); let g = this.PG.get(key); if (!g) { const d = ['#define LITE\n', '', '#define SSR\n'][kind], f = fragOf(m, !id); this.PG.set(key, g = { key, kind, q: prog(VERT, f, d) }); base.pop(); [g.M, g.I] = two(g.q); } return g; };
    this.small = () => { for (const q of base) if (q.bad) throw new Error('shader'); return base.map(this.ok).every(Boolean); };
    const SF = 'void main(){}';
    [this.sM, this.sI] = two(prog(VERT, SF)); gl.vertexAttrib4f(5, 0, 0, 0, 0); gl.vertexAttrib4f(6, 1, 1, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0);
    const TRI = 'out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p;gl_Position=vec4(p,.99999,1.);}';
    this.pSky = prog(TRI, `in vec2 v;out vec4 o;uniform vec3 uR,uU,uF,uSun,uSunC;uniform vec2 uTan;uniform float uDisc,uT,uTw;uniform vec4 uAt,uA2;uniform vec2 uHz;uniform vec3 uUv;uniform sampler2D uSkyT;uniform vec4 uUw;uniform vec3 uWa,uWb,uWc;${HASH}${SKYUV}
void main(){vec3 d=normalize(uF+v.x*uTan.x*uR+v.y*uTan.y*uU);if(uUw.x>.5){vec3 q=mix(uWb,uWa,smoothstep(-.02,.92,d.y));q=mix(q,uWc,smoothstep(.04,-.7,d.y));q+=uWa*pow(max(dot(d,normalize(uSun+vec3(0.,.6,0.))),0.),7.)*.3*uUw.w;o=vec4(pow(q/(1.+q*.06),vec3(.4545)),0.);return;}
 vec3 c=pow(textureLod(uSkyT,suv(d),0.).rgb,vec3(2.2));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,900.)*4.+pow(s,90.)*.28+pow(s,9.)*.1)*uDisc;
 if(uTw>0.){float el=asin(clamp(d.y,-1.,1.)),rw=floor(el*78.);vec2 q=vec2((atan(d.x,d.z)*.15915494+.5)*floor(520.*cos(rw/78.)),el*78.);vec2 i=floor(q);float h=hs(i);float r=length(fract(q)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.6);c+=vec3(1.,.96,.88)*step(.955,h)*smoothstep(.1+.16*fract(h*77.),0.,r)*(.55+.45*sin(uT*2.5+h*90.))*uTw*(.5+1.4*fract(h*31.));}
 if(uAt.a>0.){float h=(asin(clamp(dot(d,uUv),-1.,1.))+uHz.x)/uHz.y,a=exp(-max(h,0.)*2.6),b=exp(-max(h,0.)*7.);c=mix(c,uAt.rgb,clamp(a*uAt.a,0.,1.));c=mix(c,uA2.rgb,clamp(b*uA2.a,0.,1.));}
 o=vec4(pow(c/(1.+c*.06),vec3(.4545)),uDisc*pow(s,300.)*.6);}`);
    this.pP = prog(`layout(location=0) in vec4 iA;layout(location=1) in vec4 iB;layout(location=2) in vec4 iC;uniform mat4 uVP;uniform vec3 uR,uU;${BEND}out vec2 v;out vec4 c;flat out float k;void main(){vec2 q=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;v=q;c=iB;k=iC.y;float a=cos(iC.x),b=sin(iC.x);vec2 r=vec2(a*q.x-b*q.y,b*q.x+a*q.y)*iA.w;r.y*=iC.z;gl_Position=uVP*vec4(iC.y>7.5&&iC.y<8.5?bend(iA.xyz+vec3(r.x,.1,r.y)):bend(iA.xyz)+uR*r.x+uU*r.y,1.);c.a*=smoothstep(.5,3.2,gl_Position.w);}`,
      `in vec2 v;in vec4 c;flat in float k;out vec4 o;uniform float uT;void main(){float r=length(v),a=0.;vec3 q=c.rgb;int s=int(k);float ad=0.;
 if(s==0)a=smoothstep(1.,.0,r);else if(s==1){a=smoothstep(1.,.8,r);q*=.82+.3*smoothstep(-.6,.8,v.y);}
 else if(s==2){float g=abs(atan(v.y,v.x));float st=pow(max(0.,1.-abs(v.x)),6.)*pow(max(0.,1.-abs(v.y)*6.),1.)+pow(max(0.,1.-abs(v.y)),6.)*pow(max(0.,1.-abs(v.x)*6.),1.)+smoothstep(.35,0.,r);a=clamp(st,0.,1.);ad=1.;}
 else if(s==3){float e=smoothstep(1.,.93,r);a=e*(.1+.75*smoothstep(.72,.98,r))+smoothstep(.2,.1,length(v-vec2(-.38,.42)))*.9;q=mix(q,vec3(1.),smoothstep(.2,.1,length(v-vec2(-.38,.42))));q*=.8+.35*cos(6.28*(r*.8+v.y*.25+vec3(0.,.33,.67)))*.5+.2;}
 else if(s==4){vec2 b=abs(v);a=step(max(b.x*1.4,b.y),.72);q*=.75+.35*v.y;}
 else if(s==5){a=smoothstep(1.,.0,r);a*=a;ad=1.;}
 else if(s==6){vec2 p=v*vec2(1.15,1.1);p.y-=.12;float h=pow(p.x*p.x+p.y*p.y-.5,3.)-p.x*p.x*p.y*p.y*p.y;a=smoothstep(.02,-.02,h);}
 else if(s==7){float an=atan(v.y,v.x);float w=.62+.3*abs(cos(an*3.));a=smoothstep(w,w-.18,r)*(.6+.4*step(.15,abs(sin(an*3.+1.57))));}
 else if(s==8){a=smoothstep(1.,.86,r)-smoothstep(.72,.58,r);ad=.6;}
 else if(s==9){float l=smoothstep(.95,.5,length(v*vec2(1.9,1.)));a=l;q*=.8+.3*step(0.,v.x);}
 a*=c.a;if(a<.004)discard;q=pow(q,vec3(1.));o=vec4(q*a,a*(1.-ad));}`);
    this.pR = prog(`layout(location=0) in vec3 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aU;uniform mat4 uVP;${BEND}out vec4 c;out vec2 u;void main(){c=aC;u=aU;gl_Position=uVP*vec4(bend(aP),1.);}`, `in vec4 c;in vec2 u;out vec4 o;void main(){float e=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x);float a=c.a*e;o=vec4(c.rgb*a,a*u.y);}`);
    this.pB = prog(TRI, `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uMode;void main(){vec2 u=v*.5+.5;if(uMode<.5){vec4 s=vec4(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec4 t=textureLod(uA,u+(vec2(x,y)-.5)*uD*2.,0.);s+=vec4(t.rgb*clamp(t.a*1.3+max(0.,max(t.r,max(t.g,t.b))-.93)*2.2,0.,1.),1.);}o=s*.25;return;}
 vec4 s=texture(uA,u)*.227;s+=(texture(uA,u+uD*1.385)+texture(uA,u-uD*1.385))*.316;s+=(texture(uA,u+uD*3.231)+texture(uA,u-uD*3.231))*.0703;o=s;}`);
    // soft shade in corners and under things (looks at the depth picture)
    this.pA = prog(TRI, `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec4 uPj;uniform vec4 uRc;
vec3 pt(ivec2 t){ivec2 sz=textureSize(uA,0);t=clamp(t,ivec2(0),sz-1);float d=texelFetch(uA,t,0).r*2.-1.;vec2 u=((vec2(t)+.5)/vec2(sz)-uRc.xy)/uRc.zw;float z=uPj.w/(d+uPj.z);return vec3((u*2.-1.)*uPj.xy*z,-z);}
ivec2 at(vec2 u){return ivec2(floor((uRc.xy+u*uRc.zw)*vec2(textureSize(uA,0))));}
void main(){vec2 u=v*.5+.5;ivec2 T=clamp(at(u),ivec2(1),textureSize(uA,0)-2);vec3 p=pt(T);if(-p.z>150.){o=vec4(1.);return;}vec3 a=pt(T+ivec2(1,0))-p,b=p-pt(T-ivec2(1,0)),c=pt(T+ivec2(0,1))-p,d=p-pt(T-ivec2(0,1));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 n=normalize(cross(dx,dy));float R=.75,s=0.,gi=mod(dot(mod(floor(gl_FragCoord.xy),4.),vec2(7.,28.)),16.),rot=gi*.3926991,jt=(mod(gi*5.,16.)+.5)/16.;float rs=R/(-p.z*uPj.y*2.);rs=min(rs,.16);
 for(int k=0;k<14;k++){float t=(float(k)+jt)/14.,an=float(k)*2.4+rot;vec2 q=u+vec2(cos(an),sin(an))*t*rs*vec2(uPj.y/uPj.x,1.);vec3 w=pt(at(q))-p;float l=dot(w,w);s+=max(0.,dot(w,n)-.03+p.z*.0022)/(l+.02)*step(l,R*R*2.);}
 float f=clamp(1.-s*.12,0.,1.);o=vec4(mix(f,1.,smoothstep(60.,150.,-p.z)));}`);
    this.pAb = prog(TRI, `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uD;void main(){vec2 u=v*.5+.5;float s=0.;for(int k=-2;k<=2;k++)s+=textureLod(uA,u+uD*float(k),0.).r*(abs(k)==2?.125:.25);o=vec4(s);}`);
    // rays of light from the sun, wherever sky shows between things
    this.pY = prog(TRI, `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec4 uS;uniform vec4 uRc;uniform vec2 uAsp;void main(){vec2 u=v*.5+.5,d=(uS.xy-u)/22.;float s=0.,w=1.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec2 q=u+d*j;for(int k=0;k<22;k++){if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){float sky=step(.99995,textureLod(uA,uRc.xy+q*uRc.zw,0.).r);s+=sky*w*smoothstep(.62,.0,length((q-uS.xy)*uAsp));}w*=.955;q+=d;}s/=13.;o=vec4(vec3(1.,.86,.6)*s*uS.z,1.);}`);
    this.pC = prog(TRI, `in vec2 v;out vec4 o;uniform sampler2D uA,uB1,uB2,uAo,uRy;uniform vec4 uF;uniform vec4 uG;uniform vec2 uAsp;uniform vec2 uX;uniform vec4 uFl;void main(){vec2 u=v*.5+.5;vec3 c;vec2 d=u-uG.zw;
 if(uF.x>.003){c=vec3(0.);float w=smoothstep(.1,.75,length(d*uAsp));for(int k=0;k<6;k++)c+=textureLod(uA,uG.zw+d*(1.-uF.x*w*float(k)/6.),0.).rgb;c/=6.;}else c=texture(uA,u).rgb;
 if(uX.x>0.){float a=texture(uAo,u).r;a=mix(1.,a,uX.x);c*=mix(vec3(a*a*.35+a*.65,a*a*.25+a*.75,a*.9+.1),vec3(1.),smoothstep(.9,1.,dot(c,vec3(.3,.59,.11)))*.5);}
 vec3 b=texture(uB1,u).rgb*.75+texture(uB2,u).rgb*.9;c+=b*uF.w*(1.-c*.55);
 if(uX.y>0.)c+=texture(uRy,u).rgb*uX.y*(1.-c*.6);
 if(uFl.z>0.){float vis=smoothstep(.1,.42,textureLod(uRy,clamp(uFl.xy,.01,.99),0.).r);if(vis>0.){vec2 s=(uFl.xy-.5)*uAsp,p=(u-.5)*uAsp;vec3 fl=vec3(0.);for(int i=0;i<6;i++){float t=float(i);vec2 g=s*(.55-t*.36);float R=.018+.026*mod(t*2.7+.4,1.9),q=length(p-g);fl+=mix(vec3(1.,.62,.28),vec3(.4,.72,1.),fract(t*.37))*(smoothstep(R,R*.8,q)*.055+smoothstep(R*1.06,R*.97,q)*smoothstep(R*.84,R,q)*.07);}c+=fl*vis*uFl.z*(1.-c*.5);}}
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uG.x);
 // a little more punch: deeper shadows (slightly blue), warmer lights
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(-.006,.0,.016)*(1.-l)*(1.-l)+vec3(.018,.008,-.014)*l*l;
 float q=length(v*vec2(.82,.9));c*=1.-uF.y*smoothstep(.55,1.5,q);c=mix(c,vec3(1.),uF.z);
 float ir=length((u-uG.zw)*uAsp);c*=smoothstep(uG.y+.004,uG.y-.004,ir);o=vec4(c,1.);}`);
    this.sky = gl.createVertexArray(); this.sh = [null, null]; this.setQ(this.q);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
    { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); this.white = this.texture(c); }
    // particles and trails
    this.pN = 1400; this.pD = new Float32Array(this.pN * 12); this.pV = gl.createVertexArray(); gl.bindVertexArray(this.pV); this.pBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferData(gl.ARRAY_BUFFER, this.pD.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); }
    this.rN = 9000; this.rD = new Float32Array(this.rN * 9); this.rV = gl.createVertexArray(); gl.bindVertexArray(this.rV); this.rBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.rBuf); gl.bufferData(gl.ARRAY_BUFFER, this.rD.byteLength, gl.DYNAMIC_DRAW); [[0, 3, 0], [1, 4, 12], [2, 2, 28]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); }); gl.bindVertexArray(null); this.rC = 0;
    return true;
  },
  // under water: uw = { on, abs: how much red gets lost per metre, sh: how much the light shimmers, a: colour above, b: around, c: below }
  uwSet(u, env) { const gl = this.gl, w = env.uw || NOUW; if (u.uUw) gl.uniform4f(u.uUw, w.on, w.abs, 0, w.sh); if (u.uWa) { gl.uniform3fv(u.uWa, w.a); gl.uniform3fv(u.uWb, w.b); gl.uniform3fv(u.uWc, w.c); } },
  // quality: 0 = light, 1 = normal, 2 = everything
  setQ(q) { this.q = q; this.post = q >= 1; this.pvK = 0; if (this.id) this.plan(this.id); this.shSize = q === 2 ? 2048 : q === 1 ? 1536 : 1024; this.sh.forEach((s, k) => { if (s) { this.gl.deleteTexture(s.t); this.gl.deleteFramebuffer(s.f); this.sh[k] = null; } }); this.freeT(); },
  // which world is coming? Its shader starts at once (also before the world is built)
  plan(id) { this.id = id; this.want = this.pair(this.q, id); },
  // a thing with a material that this world's shader does not know yet? Then a new shader is made, in the background
  bset(u) { const b = this.bd; if (b) this.gl.uniform4f(u.uBd, b.x, b.z, 1 / b.R, 0); else this.gl.uniform4f(u.uBd, 0, 0, 0, 0); },
  know(m) { m.for = this.id; const s = matsOf[this.id]; let n = 0; if (s) for (const q of m.mt) { const k = '' + q; if (q && !s.has(k)) { s.add(k); n = 1; if (/[?&]debug=1/.test(location.search)) console.warn('material ' + k + ' is missing for ' + this.id); } } if (n) this.plan(this.id); },
  // the best one that is ready. The light version for all worlds steps in when the real one takes long
  best(late) { const r = g => g && this.ok(g.q), w = this.want; let g = r(w) ? w : null; if (!g && (late || w && w.q.bad)) { this.any = this.any || this.pair(0); if (r(this.any)) g = this.any; } if (g && g !== this.cur) { this.cur = g; this.pM = g.M; this.pI = g.I; this.fresh = 1; } return g; },
  async settle(s = 8) { const t = performance.now(); while (!this.small() || !this.best(performance.now() - t > s * 1000)) { if (this.gl.isContextLost()) return; await new Promise(r => setTimeout(r, 25)); } this.took = (performance.now() - t) / 1000; },
  // until the picture card has really drawn everything (the very first time it has to get its things ready)
  async drawn(s = 10) { const gl = this.gl, f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); while (f && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - t < s * 1000) await new Promise(r => setTimeout(r, 25)); if (f) gl.deleteSync(f); },
  shadow(k) { if (this.sh[k]) return this.sh[k]; const gl = this.gl, s = this.shSize, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, s, s);
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return this.sh[k] = { t, f }; },
  // all shadows of things that stand still, once, for the whole world
  bake(env, box, y0 = -8, y1 = 46, wrapL = 0) {
    const gl = this.gl, sun = V.norm(env.sun), S = this.q === 2 ? 4096 : this.q === 1 ? 3072 : 2048; const keep = this.shB && this.shBS === S ? this.shB : null; if (!keep) this.unbake(); this.shBS = S; let LV = M4.look([sun[0] * 200, sun[1] * 200, sun[2] * 200], [0, 0, 0], Math.abs(sun[1]) > .98 ? [0, 0, 1] : [0, 1, 0]), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const x of [box[0], box[2]]) for (const y of [y0, y1]) for (const z of [box[1], box[3]]) { const p = M4.pt(LV, [x, y, z]); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } }
    const n = -b[2] - 60, f = -a[2] + 10, P = M4.id(); P[0] = 2 / (b[0] - a[0]); P[5] = 2 / (b[1] - a[1]); P[10] = -2 / (f - n); P[12] = -(b[0] + a[0]) / (b[0] - a[0]); P[13] = -(b[1] + a[1]) / (b[1] - a[1]); P[14] = -(f + n) / (f - n); this.LB = M4.mul(P, LV); this.bkB = .28 / (f - n);
    const t = keep || gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); if (!keep) gl.texStorage2D(gl.TEXTURE_2D, 1, this.q ? gl.DEPTH_COMPONENT24 : gl.DEPTH_COMPONENT16, S, S); for (const [x, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, x, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.viewport(0, 0, S, S); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.4, 2); gl.disable(gl.CULL_FACE);
    for (const pr of [this.sM, this.sI]) { const isI = pr === this.sI, u = pr.u; gl.useProgram(pr.p); gl.uniform1f(u.uIns, pr.ins); gl.uniformMatrix4fv(u.uVP, false, this.LB); gl.uniform1f(u.uT, 0); gl.uniform1f(u.uPush, 0); if (u.uCheer) gl.uniform1f(u.uCheer, 0); if (!isI) gl.uniformMatrix4fv(u.uM, false, ID); for (const m of this.stat) if (!!m.inst === isI && !m.noSh && !m.hide) for (const dx of wrapL ? [0, -wrapL, wrapL] : [0]) for (const dz of wrapL ? [0, -wrapL, wrapL] : [0]) if (m.c[0] + dx + m.r > box[0] && m.c[0] + dx - m.r < box[2] && m.c[2] + dz + m.r > box[1] && m.c[2] + dz - m.r < box[3]) { gl.uniform2f(u.uOff, dx, dz); this.go(m.far2 && !m.near ? m.far2 : m, 1); } gl.uniform2f(u.uOff, 0, 0); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); this.shB = t; },
  unbake() { if (this.shB) this.gl.deleteTexture(this.shB); this.shB = null; },
  freeT() { const g = this.gl, t = this.T; if (!t) return; t.tex.forEach(x => g.deleteTexture(x)); t.fb.forEach(x => g.deleteFramebuffer(x)); t.rb.forEach(x => g.deleteRenderbuffer(x)); this.T = null; },
  targets() { // the picture is first drawn off screen, so glow and speed blur can be added
    const gl = this.gl, w = this.w, h = this.h; if (this.T && this.T.w === w && this.T.h === h) return this.T; this.freeT(); const t = { w, h, tex: [], fb: [], rb: [] };
    const tx = (a, b, f = gl.LINEAR) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); t.tex.push(x); return x; };
    const fb = () => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.fb.push(f); return f; };
    const ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); t.ms = fb(); const c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); t.rb.push(c, d);
    gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH24_STENCIL8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d);
    t.col = tx(w, h); t.cf = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.col, 0);
    if (this.q >= 2) { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH24_STENCIL8, w, h); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); t.tex.push(x); t.dep = x; t.df = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, x, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) t.dep = null;
      t.ao = [0, 1].map(() => { const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1), x = tx(a, b), f = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w: a, h: b }; }); t.ray = [0, 1].map(() => { const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2), x = tx(a, b), f = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w: a, h: b }; }); }
    t.b = [4, 4, 10, 10].map(k => { const a = Math.max(2, w / k | 0), b = Math.max(2, h / k | 0), x = tx(a, b), f = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w: a, h: b }; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); return this.T = t; },
  mesh(b) {
    const gl = this.gl, n = b.n, D = new ArrayBuffer(n * 32), f = new Float32Array(D), i8 = new Int8Array(D), u8 = new Uint8Array(D), F = b.f, B = b.b; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], lq = -1; const mt = new Set();
    for (let v = 0; v < n; v++) { const w = v * 8, q = B[w + 4] === 11 ? 64 + B[w + 7] : B[w + 4]; if (q !== lq) mt.add(lq = q); for (let k = 0; k < 3; k++) { const q = F[w + k]; f[w + k] = q; if (q < mn[k]) mn[k] = q; if (q > mx[k]) mx[k] = q; i8[v * 32 + 12 + k] = Math.round(F[w + 3 + k] * 127); } f[w + 4] = F[w + 6]; f[w + 5] = F[w + 7]; for (let k = 0; k < 8; k++) u8[v * 32 + 24 + k] = B[w + k]; }
    const vb = gl.createBuffer(), ib = gl.createBuffer(), big = n > 65535, idx = big ? new Uint32Array(b.I) : new Uint16Array(b.I); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    const c = mn.map((v, k) => (v + mx[k]) / 2), m = { vb, ib, n: b.I.length, ty: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, c, r: V.dist(c, mx), mn, mx, mt }; m.vao = this.vao(m); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null); if (G.q < 1 && b.I.length > 450) m.thin = this.thin(m, b, m.r * .14); return m;
  },
  // the same thing with far fewer triangles, for far away: corners that lie close together become one corner
  thin(m, b, g) {
    const n = b.n, F = b.f, B = b.b, I = b.I, k = 1 / g, id = new Uint32Array(n); let bits = 8; while ((1 << bits) < n * 1.6) bits++; const mask = (1 << bits) - 1, tab = new Int32Array(mask + 1).fill(-1), X = new Int16Array(n), Y = new Int16Array(n), Z = new Int16Array(n), A = new Int32Array(n);
    for (let v = 0; v < n; v++) { const w = v * 8, x = X[v] = Math.floor((F[w] - m.mn[0]) * k), y = Y[v] = Math.floor((F[w + 1] - m.mn[1]) * k), z = Z[v] = Math.floor((F[w + 2] - m.mn[2]) * k), nx = F[w + 3], ny = F[w + 4], nz = F[w + 5], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      const a = A[v] = (ax > ay && ax > az ? (nx > 0 ? 0 : 1) : ay > az ? (ny > 0 ? 2 : 3) : nz > 0 ? 4 : 5) | B[w + 4] << 3 | B[w] >> 5 << 9 | B[w + 1] >> 5 << 12 | B[w + 2] >> 5 << 15 | B[w + 5] >> 6 << 18; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(a, 40503) ^ a >> 7) & mask;
      for (;;) { const q = tab[h]; if (q < 0) { tab[h] = v; id[v] = v; break; } if (X[q] === x && Y[q] === y && Z[q] === z && A[q] === a) { id[v] = q; break; } h = (h + 1) & mask; } }
    const J = []; for (let q = 0; q < I.length; q += 3) { const a = id[I[q]], c = id[I[q + 1]], d = id[I[q + 2]]; if (a === c || c === d || a === d) continue; const P = a * 8, Q = c * 8, R = d * 8, ux = F[Q] - F[P], uy = F[Q + 1] - F[P + 1], uz = F[Q + 2] - F[P + 2], vx = F[R] - F[P], vy = F[R + 1] - F[P + 1], vz = F[R + 2] - F[P + 2]; const s = (uy * vz - uz * vy) * (F[P + 3] + F[Q + 3] + F[R + 3]) + (uz * vx - ux * vz) * (F[P + 4] + F[Q + 4] + F[R + 4]) + (ux * vy - uy * vx) * (F[P + 5] + F[Q + 5] + F[R + 5]); if (s < 0) J.push(a, d, c); else J.push(a, c, d); }
    if (J.length > I.length * .8) return null; const gl = this.gl, ib = gl.createBuffer(), t = { vb: m.vb, ib, n: J.length, ty: m.ty, key: (m.key || 'mesh') + '~~' }; t.vao = this.vao(t); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ty === gl.UNSIGNED_INT ? new Uint32Array(J) : new Uint16Array(J), gl.STATIC_DRAW); gl.bindVertexArray(null); return t;
  },
  vao(m) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.BYTE, true, 12], [2, 2, gl.FLOAT, false, 16], [3, 4, gl.UNSIGNED_BYTE, true, 24], [4, 4, gl.UNSIGNED_BYTE, true, 28]].forEach(([l, n, t, z, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, z, 32, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); return a; },
  // many copies of one mesh. list: [x, y, z, yaw, scale, scaleY, phase, kind (0 still, 1 crowd, 2 wind, 3 float), r, g, b]
  inst(m, list, o = {}) {
    const gl = this.gl, n = list.length, d = new Float32Array(n * 12), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; list.forEach((q, k) => { d.set([q[0], q[1], q[2], q[3], q[4], q[5] ?? q[4], q[6] || 0, q[7] || 0, q[8] ?? 1, q[9] ?? 1, q[10] ?? 1, o.fade ? o.far || 0 : 0], k * 12); const R = m.r * Math.max(q[4], q[5] ?? 0) + V.len(m.c) * q[4]; for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], q[j] - R); mx[j] = Math.max(mx[j], q[j] + R); } });
    const vao = this.vao(m), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(5 + k); gl.vertexAttribPointer(5 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(5 + k, 1); } gl.bindVertexArray(null);
    const c = mn.map((v, k) => (v + mx[k]) / 2); const w = { vao, b, n: m.n, ty: m.ty, cnt: n, c, r: V.dist(c, mx), inst: 1, own: 1, key: m.key, mt: m.mt, ...o }; if (o.lo) { const l = o.lo, a2 = this.vao(l); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(5 + k); gl.vertexAttribPointer(5 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(5 + k, 1); } gl.bindVertexArray(null); w.far2 = { vao: a2, n: l.n, ty: l.ty, cnt: n, inst: 1, key: m.key + '~' }; if (l.thin) { const a3 = this.vao(l.thin); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(5 + k); gl.vertexAttribPointer(5 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(5 + k, 1); } gl.bindVertexArray(null); w.far3 = { vao: a3, n: l.thin.n, ty: l.thin.ty, cnt: n, inst: 1, key: m.key + '~~' }; } } return w;
  },
  free(m) { const gl = this.gl; gl.deleteVertexArray(m.vao); if (m.thin) { gl.deleteVertexArray(m.thin.vao); gl.deleteBuffer(m.thin.ib); } if (m.far2) gl.deleteVertexArray(m.far2.vao); if (m.far3) gl.deleteVertexArray(m.far3.vao); if (m.inst) gl.deleteBuffer(m.b); else { gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); } },
  texture(src, rep) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (!rep) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; },
  setSky(cv) { const gl = this.gl; if (this.skyT) gl.deleteTexture(this.skyT); this.skyT = this.texture(cv); gl.bindTexture(gl.TEXTURE_2D, this.skyT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); },
  // something that moves: drawn this frame only. o: { ol: outline width, tint, alpha, em, noSh, tex, add }
  draw(m, M, o) { if (m.for !== this.id && m.mt) this.know(m); const b = this.bd; if (b && !m.inst && !(o && o.nb)) { const x = this.wrX(M[12]), z = this.wrZ(M[14]); if (x !== M[12] || z !== M[14]) { M = M.slice(); M[12] = x; M[14] = z; } } this.list.push({ m, M, o: o || E.none, g: this.grp }); }, grp: 0,
  // trail or skid mark: a strip through points [[x,y,z], left/right vector, half width, rgba], glow 0 = light, 1 = paint
  strip(pts, solid = 0) { const D = this.rD; for (let k = 0; k < pts.length - 1; k++) { if (this.rC + 6 > this.rN) return; const A = pts[k], B = pts[k + 1], put = (p, s) => { const o = this.rC++ * 9, q = p[0], r = p[1], w = p[2] * s, c = p[3]; D[o] = q[0] + r[0] * w; D[o + 1] = q[1] + r[1] * w; D[o + 2] = q[2] + r[2] * w; D[o + 3] = c[0]; D[o + 4] = c[1]; D[o + 5] = c[2]; D[o + 6] = c[3]; D[o + 7] = s * .5 + .5; D[o + 8] = solid; }; put(A, -1); put(A, 1); put(B, -1); put(B, -1); put(A, 1); put(B, 1); } },
  // around the ball. bd: { x, z: where you stand (on top), R: how big, L: size of the map (it starts again after that) }
  bd: null, bendP(p) { const b = this.bd; if (!b) return p; const dx = p[0] - b.x, dz = p[2] - b.z, l = Math.hypot(dx, dz); if (l < 1e-4) return p; const t = Math.min(l / b.R, 3.1), q = (b.R + p[1]) * Math.sin(t) / l; return [b.x + dx * q, (b.R + p[1]) * Math.cos(t) - b.R, b.z + dz * q]; },
  // the closest copy of a place on the map
  wrX(x) { const b = this.bd; return b ? x - b.L * Math.round((x - b.x) / b.L) : x; }, wrZ(z) { const b = this.bd; return b ? z - b.L * Math.round((z - b.z) / b.L) : z; }, wr(p) { return this.bd ? [this.wrX(p[0]), p[1], this.wrZ(p[2])] : p; },
  // how far the edge of the ball lies below eye level (in radians), how thick the air looks from here, how much of it is left
  dip(v) { const b = this.bd; if (!b) return [0, 1, 1]; const h = Math.max(.2, v.eye[1]); return [Math.acos(clamp(b.R / (b.R + h), 0, 1)), 1 / (1 + h / b.R * 1.4), 1]; },
  resize() { const d = Math.min(window.devicePixelRatio || 1, 2) * this.scale, w = Math.max(2, Math.round(innerWidth * d)), h = Math.max(2, Math.round(innerHeight * d)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.w = w; this.h = h; },
  // view: { eye, at, up, fov, near, far, focus, size, rect:[x,y,w,h] 0..1 }
  prep(v) {
    const r = v.rect || [0, 0, 1, 1], W = this.w * r[2], H = this.h * r[3], asp = W / H; let fov = v.fov || 1.1; if (asp < 1) fov = 2 * Math.atan(Math.tan(fov / 2) * Math.min(1.5, Math.pow(1 / asp, .55)));
    v.asp = asp; v.fv = fov; v.eb = this.bendP(v.eye); v.ab = this.bendP(v.at); v.ub = v.up || [0, 1, 0]; if (this.bd) { const a = this.bendP([v.eye[0], v.eye[1] + 1, v.eye[2]]); v.ub = V.norm(V.sub(a, v.eb)); if (v.up) v.ub = v.up; } v.VP = M4.mul(M4.persp(fov, asp, v.near || .15, v.far || 420), M4.look(v.eb, v.ab, v.ub)); v.px = [Math.round(this.w * r[0]), Math.round(this.h * r[1]), Math.round(W), Math.round(H)];
    const m = v.VP, P = v.pl = []; for (let k = 0; k < 6; k++) { const a = k >> 1, s = k & 1 ? -1 : 1, q = [m[3] + s * m[a], m[7] + s * m[4 + a], m[11] + s * m[8 + a], m[15] + s * m[12 + a]], l = Math.hypot(q[0], q[1], q[2]) || 1; P.push(q.map(x => x / l)); }
  },
  seen(P, c, r) { for (let k = 0; k < 6; k++) { const p = P[k]; if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; } return true; },
  render(views, env, time) {
    const gl = this.gl, sun = V.norm(env.sun), L = this.list; this.time = time; this.cntT = this.cntD = 0;
    for (const d of L) { const M = d.M, c = d.m.c; if (d.m.inst) { d.c = c; d.r = d.m.r; } else { const p = M4.pt(M, c); d.c = p; d.r = d.m.r * Math.sqrt(Math.max(M[0] * M[0] + M[1] * M[1] + M[2] * M[2], M[4] * M[4] + M[5] * M[5] + M[6] * M[6], M[8] * M[8] + M[9] * M[9] + M[10] * M[10])); } d.cb = d.o.nb ? d.c : this.bendP(d.c); }
    views.forEach((v, i) => { this.prep(v); // shadows
      const S = v.size || 34, f = v.focus || v.at, s = this.shadow(i); let LV = M4.look([sun[0] * 90, sun[1] * 90, sun[2] * 90], [0, 0, 0], Math.abs(sun[1]) > .98 ? [0, 0, 1] : [0, 1, 0]); const q = M4.pt(LV, f), tx = 2 * S / this.shSize; LV = M4.mul(T(-Math.round(q[0] / tx) * tx, -Math.round(q[1] / tx) * tx, -90 - q[2]), LV); v.LS = M4.mul(M4.ortho(S, 1, 190), LV); if (env.shK === 0) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.viewport(0, 0, this.shSize, this.shSize); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 2.5); gl.disable(gl.CULL_FACE);
      const inS = (c, r) => { const p = M4.pt(v.LS, c), k = r / S; return Math.abs(p[0]) < 1 + k && Math.abs(p[1]) < 1 + k; };
      for (const pr of [this.sM, this.sI]) { const isI = pr === this.sI, u = pr.u; gl.useProgram(pr.p); gl.uniform1f(u.uIns, pr.ins); gl.uniformMatrix4fv(u.uVP, false, v.LS); gl.uniform1f(u.uT, time); gl.uniform1f(u.uPush, 0); if (u.uCheer) gl.uniform1f(u.uCheer, env.cheer ?? 1);
        if (!isI) gl.uniformMatrix4fv(u.uM, false, ID);
        if (!this.shB || this.still) for (const m of this.stat) if (!!m.inst === isI && !m.noSh && !(this.q < 2 && m.small) && inS(m.c, m.r)) this.go(m.far2 || m, 1);
        for (const d of L) if (!!d.m.inst === isI && !d.o.noSh && !(d.o.alpha < 1) && !d.o.add && inS(d.c, d.r)) { if (!isI) gl.uniformMatrix4fv(u.uM, false, d.M); const l = d.m.low; this.go(l ? l.thin && V.dist(d.c, f) > 9 ? l.thin : l : d.m); } }
      gl.disable(gl.POLYGON_OFFSET_FILL); });
    const Tg = this.post ? this.targets() : null; gl.bindFramebuffer(gl.FRAMEBUFFER, Tg ? Tg.ms : null); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.depthMask(true); gl.disable(gl.BLEND); gl.viewport(0, 0, this.w, this.h); gl.clearColor(...(this.still === 2 ? [0, 0, 0, 1] : this.still ? [1, 1, 1, 1] : [0, 0, 0, 0])); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    // the previous picture is the mirror image (one view, nothing jumped)
    { const v = views[0], p = this.pvV; this.sr = null; if (Tg && Tg.dep && this.q >= 2 && views.length === 1 && this.pvK === 1 && p && !this.bd && Tg === this.pvT && V.dist(p.eye, v.eye) < 4 && f_ssr(this.fx)) this.sr = { M: p.VP, a: p.pa, b: p.pb }; if (Tg) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.sr ? Tg.col : this.white); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.sr ? Tg.dep : this.white); } }
    const pk = this.packP(), rk = this.rC; if (rk) { gl.bindBuffer(gl.ARRAY_BUFFER, this.rBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.rD, 0, rk * 9); }
    views.forEach((v, i) => { const [x, y, w, h] = v.px; gl.viewport(x, y, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, w, h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.shadow(i).t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.skyT); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.shB || this.shadow(i).t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.white); this.pickL(v); this.one(v, env, time, sun, pk, rk); gl.disable(gl.SCISSOR_TEST); });
    this.vw = views; this.env = env; this.pvK = 0; if (Tg) { this.finish(Tg); if (this.q >= 2 && views.length === 1 && Tg.dep && this.fx.ao !== 0) { const v = views[0], n = v.near || .15, z = v.far || 420; this.pvV = { eye: v.eye.slice(), VP: v.VP, pa: -(z + n) / (z - n), pb: -2 * z * n / (z - n) }; this.pvT = Tg; this.pvK = 1; } } this.rC = 0; L.length = 0; this.lights.length = 0;
  },
  go(m, sh) { if (sh && m.ns) { const n = m.n; m.n = m.ns; this.go(m); m.n = n; return; } const gl = this.gl; this.cntT += m.n / 3 * (m.cnt || 1); if (this.dbg) { const k = (this.dbgS || '') + (m.key || (m.inst ? 'inst' : 'mesh')); this.dbg[k] = (this.dbg[k] || 0) + m.n / 3 * (m.cnt || 1); } this.cntD++; gl.bindVertexArray(m.vao); if (m.inst) gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.ty, 0, m.cnt); else gl.drawElements(gl.TRIANGLES, m.n, m.ty, 0); },
  pickL(v) { const N = this.q === 0 ? 2 : this.q === 1 ? 4 : 6, F = V.norm(V.sub(v.at, v.eye)), A = []; for (const l of this.lights) { const d = V.sub(l.p, v.eye), q = V.len(d), f = V.dot(d, F); if (f < -l.r || q > 130 || !this.seen(v.pl, this.bendP(l.p), l.r)) continue; A.push([l.r * Math.max(...l.c) / (q + 3), l]); } A.sort((a, b) => b[0] - a[0]); const n = v.lN = Math.min(N, A.length), a = v.lA = new Float32Array(24), b = v.lB = new Float32Array(24), c = v.lC = new Float32Array(18); for (let k = 0; k < n; k++) { const l = A[k][1]; a.set([...l.p, l.r], k * 4); b.set(l.dir ? [...l.dir, l.cone ?? .75] : [0, 0, 0, -1], k * 4); c.set(l.c, k * 3); } },
  // pictures and numbers on a board win from the board itself, also from far away
  pull(on) { const gl = this.gl; if (on) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -6); } else gl.disable(gl.POLYGON_OFFSET_FILL); },
  one(v, env, time, sun, pk, rk) {
    const gl = this.gl, L = this.list, F = V.norm(V.sub(v.ab, v.eb)), R = V.norm(V.cross(F, v.ub)), U = V.cross(R, F), eye = v.eye, eb = v.eb, bd = this.bd, far = v.far || 420;
    const vis = []; const lim = 1e9; const hz = bd ? Math.acos(bd.R / (bd.R + Math.max(.3, eye[1]))) : 0; for (const m of this.stat) { if (m.hide) continue; let c = m.c, r = m.r; m.ox = m.oz = 0;
      if (bd && !m.free) { const x = this.wrX(c[0]), z = this.wrZ(c[2]); m.ox = x - c[0]; m.oz = z - c[2]; const t = (Math.hypot(x - eye[0], z - eye[2]) - r) / bd.R; if (t > hz + Math.acos(bd.R / (bd.R + Math.max(0, c[1] + r)))) continue; c = this.bendP([x, c[1], z]); r = r * (1 + Math.max(0, m.c[1] + r) / bd.R) + r * r / (2 * bd.R); }
      const d = V.dist(c, eb) - r; if (d < (m.cell || m.inst ? Math.min(m.far || far, lim) : m.far || far) && this.seen(v.pl, c, r)) { m.d = d; m.cb = c; vis.push(m); } } vis.sort((a, b) => a.d - b.d);
    // a kart right in front of the lens becomes see-through
    if (v.fade) for (const d of L) { if (d.a0) { d.o = d.a0; d.a0 = 0; } if (d.g) { const a = v.fade(d.g); if (a < 1) { d.a0 = d.o; d.o = { ...d.o, ol: 0, noSh: true, alpha: (d.o.alpha ?? 1) * a }; } } }
    const dyn = L.filter(d => !(d.o.alpha <= .02) && (!d.o.only || d.o.only === v.id) && !(d.o.skip && d.o.skip === v.id) && this.seen(v.pl, d.cb, (d.r + (d.o.ol || 0)) * (bd ? 1.12 : 1)));
    for (const d of dyn) { const l = d.m.low, u = V.dist(d.cb, eb) - d.r, k = this.q === 2 ? 13 : this.q === 1 ? 8 : 2.5; d.lm = l && !d.o.hi && u > k ? (l.thin && !d.m.whole && u > (this.q ? k * 2.4 : 17) ? l.thin : l) : d.m; d.lin = d.o.ol && (this.q === 2 || u < (this.q ? 90 : 48)); }
    const set = pr => { const u = pr.u; gl.useProgram(pr.p); gl.uniform1f(u.uIns, pr.ins); this.bset(u); gl.uniform2f(u.uOff, 0, 0); gl.uniformMatrix4fv(u.uVP, false, v.VP); gl.uniformMatrix4fv(u.uLS, false, v.LS); gl.uniform1f(u.uT, time); gl.uniform1f(u.uPush, 0); if (u.uCheer) gl.uniform1f(u.uCheer, env.cheer ?? 1); if (u.uFan) gl.uniform3fv(u.uFan, this.fan || [0, -999, 0]); if (u.uOla) gl.uniform4fv(u.uOla, this.ola || NOLA); gl.uniform3fv(u.uSun, sun); gl.uniform3fv(u.uSunC, env.sunC); gl.uniform3fv(u.uSkyC, env.sky); gl.uniform3fv(u.uGndC, env.gnd); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uUp, [0, 1, 0]); gl.uniform1f(u.uFog, env.fog); gl.uniform1f(u.uFogMin, env.fogMin || 0); gl.uniform1f(u.uEnv, this.q); gl.uniform1f(u.uShK, env.shK ?? 1); gl.uniform1i(u.uShB, 3); gl.uniform1f(u.uBk, this.shB && !this.still ? this.bkB : 0); if (this.LB) gl.uniformMatrix4fv(u.uLB, false, this.LB); gl.uniform1f(u.uEm, 0); if (u.uCau) gl.uniform3fv(u.uCau, [env.cau || 0, 0, 0]); this.uwSet(u, env); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uSh, 1); gl.uniform1i(u.uSkyT, 2); gl.uniform1i(u.uNz, 6); gl.uniform4f(u.uTint, 1, 1, 1, 1); gl.uniform4f(u.uOut, 0, 0, 0, 0); gl.uniform1f(u.uTexOn, 0); gl.uniform1i(u.uLn, v.lN); if (v.lN) { gl.uniform4fv(u['uL[0]'], v.lA); gl.uniform4fv(u['uLd[0]'], v.lB); gl.uniform3fv(u['uLc[0]'], v.lC); } gl.uniform1f(u.uNi, env.nite || 0); if (u.uFoc) gl.uniform4fv(u.uFoc, v.clear || NOFOC); if (u.uSnow) gl.uniform1f(u.uSnow, 0); gl.uniform1f(u.uWet, env.wet || 0); if (u.uSr) { const k = this.sr; gl.uniform1i(u.uPv, 4); gl.uniform1i(u.uPd, 5); gl.uniform4f(u.uSr, k ? 1 : 0, k ? k.a : 0, k ? k.b : 0, 0); if (k) gl.uniformMatrix4fv(u.uPM, false, k.M); } return u; };
    const opq = d => !(d.o.alpha < 1) && !d.o.blend && !d.o.add;
    // solid things first; every outlined thing leaves its own number, so its outline never runs over itself
    let sid = 0, one = null; gl.enable(gl.STENCIL_TEST); // o.one: parts of one animal share a number, so no lines run between them
    for (const pr of [this.pM, this.pI]) { const isI = pr === this.pI, u = set(pr), t = [1, 1, 1]; gl.uniform1f(u.uFil, env.fill ?? .85); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      for (const d of dyn) if (!!d.m.inst === isI && opq(d)) { const o = d.o; if (o.ol) { if (!o.one || o.one !== one) sid = sid % 255 + 1; one = o.one; d.sid = sid; gl.stencilMask(255); gl.stencilFunc(gl.ALWAYS, sid, 255); } else gl.stencilMask(0); if (!isI) gl.uniformMatrix4fv(u.uM, false, d.M); const q = o.tint || t; if (o.nb && bd) gl.uniform4f(u.uBd, 0, 0, 0, 0); gl.uniform4f(u.uTint, q[0], q[1], q[2], 1); gl.uniform1f(u.uEm, o.em || 0); if (o.tex) { gl.uniform1f(u.uTexOn, 1); gl.bindTexture(gl.TEXTURE_2D, o.tex); this.pull(1); } this.go(d.lm); if (o.nb && bd) this.bset(u); if (o.tex) { this.pull(0); gl.uniform1f(u.uTexOn, 0); gl.bindTexture(gl.TEXTURE_2D, this.white); } }
      // dark cartoon outline: the same shape, a little bigger, only outside its own silhouette
      gl.stencilMask(0); for (const d of dyn) if (!!d.m.inst === isI && d.lin && opq(d)) { const c = d.o.olC || OLC; gl.stencilFunc(gl.NOTEQUAL, d.sid, 255); gl.uniform4f(u.uOut, c[0], c[1], c[2], 1); gl.uniform1f(u.uPush, d.o.ol); if (!isI) gl.uniformMatrix4fv(u.uM, false, d.M); const nb = d.o.nb && bd; if (nb) gl.uniform4f(u.uBd, 0, 0, 0, 0); this.go(d.lm); if (nb) this.bset(u); } gl.uniform1f(u.uPush, 0); gl.uniform4f(u.uOut, 0, 0, 0, 0); }
    gl.disable(gl.STENCIL_TEST); gl.stencilMask(255);
    for (const pr of [this.pM, this.pI]) { const isI = pr === this.pI, u = pr.u; gl.useProgram(pr.p); gl.uniform1f(u.uIns, pr.ins); gl.uniform4f(u.uTint, 1, 1, 1, 1); gl.uniform1f(u.uEm, 0); gl.uniform1f(u.uFil, 0); if (u.uSnow) gl.uniform1f(u.uSnow, env.snow || 0); if (!isI) gl.uniformMatrix4fv(u.uM, false, ID); let ox = 0, oz = 0; for (const m of vis) if (!!m.inst === isI && !m.blend) { if (m.ox !== ox || m.oz !== oz) gl.uniform2f(u.uOff, ox = m.ox, oz = m.oz); if (m.tex) { gl.uniform1f(u.uTexOn, 1); gl.bindTexture(gl.TEXTURE_2D, m.tex); this.pull(1); this.go(m); this.pull(0); gl.uniform1f(u.uTexOn, 0); gl.bindTexture(gl.TEXTURE_2D, this.white); continue; } const k = (m.lod || 45) * (this.q === 0 ? .3 : this.q === 1 ? .7 : 1); this.go(m.thin && m.d > THIN[this.q] ? m.thin : m.far3 && m.d > k * 1.9 ? m.far3 : m.far2 && m.d > k ? m.far2 : m); } if (ox || oz) gl.uniform2f(u.uOff, 0, 0); }
    // sky behind everything
    if (!this.still) { const a = this.pSky.u, ty = Math.tan(v.fv / 2); gl.useProgram(this.pSky.p); gl.uniform3fv(a.uR, R); gl.uniform3fv(a.uU, U); gl.uniform3fv(a.uF, F); gl.uniform3fv(a.uSun, sun); gl.uniform3fv(a.uSunC, env.sunC); gl.uniform2f(a.uTan, ty * v.asp, ty); gl.uniform1f(a.uDisc, env.disc ?? 1); gl.uniform1f(a.uT, time); gl.uniform1f(a.uTw, env.stars || 0); { const A = env.air, H = this.dip(v); gl.uniform4f(a.uAt, ...(A ? [...A.c, A.k * H[2]] : [0, 0, 0, 0])); gl.uniform4f(a.uA2, ...(A ? [...(A.c2 || A.c), (A.k2 ?? .8) * H[2]] : [0, 0, 0, 0])); gl.uniform2f(a.uHz, H[0], (A && A.h || .5) * H[1]); } gl.uniform1i(a.uSkyT, 2); gl.uniform3fv(a.uUv, bd ? V.norm([eb[0] - bd.x, eb[1] + bd.R, eb[2] - bd.z]) : [0, 1, 0]); this.uwSet(a, env); gl.bindVertexArray(this.sky); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    // see-through things, far to near
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
    const tr = dyn.filter(d => !opq(d)).map(d => ({ d, z: V.dist(d.cb, eb) + (d.o.z || 0) })).concat(vis.filter(m => m.blend).map(m => ({ s: m, z: V.dist(m.cb, eb) }))).sort((a, b) => b.z - a.z);
    if (rk) { gl.useProgram(this.pR.p); this.bset(this.pR.u); gl.uniformMatrix4fv(this.pR.u.uVP, false, v.VP); gl.bindVertexArray(this.rV); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.drawArrays(gl.TRIANGLES, 0, rk); gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE); }
    if (tr.length) { let cur = null, u = null; for (const { d, s } of tr) { const m = s || d.m, o = s ? { alpha: m.alpha ?? .5 } : d.o, pr = m.inst ? this.pI : this.pM; if (pr !== cur) { u = set(pr); cur = pr; } if (!m.inst) gl.uniformMatrix4fv(u.uM, false, s ? ID : d.M); gl.uniform2f(u.uOff, s ? s.ox : 0, s ? s.oz : 0); const q = o.tint; gl.uniform4f(u.uTint, q ? q[0] : 1, q ? q[1] : 1, q ? q[2] : 1, Math.min(.9999, o.alpha ?? 1)); gl.uniform1f(u.uEm, o.em || 0); gl.uniform1f(u.uTexOn, o.tex ? 1 : 0); gl.bindTexture(gl.TEXTURE_2D, o.tex || this.white); if (o.add) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); if (o.two) gl.disable(gl.CULL_FACE); if (o.top) gl.disable(gl.DEPTH_TEST); if (o.tex) this.pull(1); const nb = o.nb && bd; if (nb) gl.uniform4f(u.uBd, 0, 0, 0, 0); this.go(m); if (nb) this.bset(u); if (o.tex) this.pull(0); if (o.top) gl.enable(gl.DEPTH_TEST); if (o.two) gl.enable(gl.CULL_FACE); if (o.add) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); } gl.bindTexture(gl.TEXTURE_2D, this.white); }
    if (pk) { const a = this.pP.u; gl.useProgram(this.pP.p); this.bset(a); gl.uniformMatrix4fv(a.uVP, false, v.VP); gl.uniform3fv(a.uR, R); gl.uniform3fv(a.uU, U); gl.bindVertexArray(this.pV); gl.disable(gl.CULL_FACE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pk); gl.enable(gl.CULL_FACE); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  },
  finish(t) { // glow, speed blur, soft dark corners
    const gl = this.gl, f = this.fx; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.cf); gl.blitFramebuffer(0, 0, t.w, t.h, 0, 0, t.w, t.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindVertexArray(this.sky); gl.activeTexture(gl.TEXTURE0);
    const B = this.pB, go = (src, dst, mode, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1f(B.u.uMode, mode); gl.uniform2f(B.u.uD, dx, dy); gl.drawArrays(gl.TRIANGLES, 0, 3); }; gl.useProgram(B.p); gl.uniform1i(B.u.uA, 0); const b = t.b;
    go(t.col, b[0], 0, 1 / t.w, 1 / t.h); go(b[0].x, b[1], 1, 1 / b[0].w, 0); go(b[1].x, b[0], 1, 0, 1 / b[0].h); go(b[0].x, b[2], 1, 1 / b[2].w, 0); go(b[2].x, b[3], 1, 0, 1 / b[2].h); go(b[3].x, b[2], 1, 1 / b[2].w, 0);
    // contact shade and sun rays need to know how far everything is
    let aoK = 0, ryK = 0, flr = [0, 0, 0]; if (t.dep && this.vw && f.ao !== 0) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.df); gl.blitFramebuffer(0, 0, t.w, t.h, 0, 0, t.w, t.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.activeTexture(gl.TEXTURE0);
      const A = t.ao; gl.useProgram(this.pA.p); gl.bindTexture(gl.TEXTURE_2D, t.dep); gl.uniform1i(this.pA.u.uA, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, A[0].f); for (const V1 of this.vw) { const r = V1.rect || [0, 0, 1, 1], n = V1.near || .15, z = V1.far || 420, ty = Math.tan(V1.fv / 2); gl.viewport(Math.round(A[0].w * r[0]), Math.round(A[0].h * r[1]), Math.round(A[0].w * r[2]), Math.round(A[0].h * r[3])); gl.uniform4f(this.pA.u.uPj, ty * V1.asp, ty, -(z + n) / (z - n), -2 * z * n / (z - n)); gl.uniform4f(this.pA.u.uRc, ...r); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.useProgram(this.pAb.p); gl.uniform1i(this.pAb.u.uA, 0); for (const [a, b, dx, dy] of [[0, 1, 1 / A[0].w, 0], [1, 0, 0, 1 / A[0].h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, A[b].f); gl.viewport(0, 0, A[b].w, A[b].h); gl.bindTexture(gl.TEXTURE_2D, A[a].x); gl.uniform2f(this.pAb.u.uD, dx, dy); gl.drawArrays(gl.TRIANGLES, 0, 3); } aoK = f.ao ?? .8;
      if (f.ray !== 0 && this.env && this.env.disc !== 0) { const Y = t.ray; gl.bindFramebuffer(gl.FRAMEBUFFER, Y[0].f); gl.viewport(0, 0, Y[0].w, Y[0].h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(this.pY.p); gl.bindTexture(gl.TEXTURE_2D, t.dep); gl.uniform1i(this.pY.u.uA, 0); const S = V.norm(this.env.sun); for (const V1 of this.vw) { const p = M4.pt(V1.VP, V.mad(V1.eye, S, 300)); if (p[3] <= 0) continue; const x = p[0] / p[3] * .5 + .5, y = p[1] / p[3] * .5 + .5, k = clamp(1.5 - Math.max(Math.abs(x - .5), Math.abs(y - .5)) * 1.35, 0, 1); if (k <= 0) continue; const r = V1.rect || [0, 0, 1, 1]; gl.viewport(Math.round(Y[0].w * r[0]), Math.round(Y[0].h * r[1]), Math.round(Y[0].w * r[2]), Math.round(Y[0].h * r[3])); gl.uniform4f(this.pY.u.uS, x, y, k, 0); gl.uniform4f(this.pY.u.uRc, ...r); gl.uniform2f(this.pY.u.uAsp, V1.asp > 1 ? 1 : V1.asp, V1.asp > 1 ? 1 / V1.asp : 1); gl.drawArrays(gl.TRIANGLES, 0, 3); ryK = f.ray ?? .55; if (this.vw.length === 1) flr = [x, y, clamp((.62 - Math.max(Math.abs(x - .5), Math.abs(y - .5))) * 6, 0, 1)]; }
        if (ryK) { gl.useProgram(this.pAb.p); /* smooth */ gl.useProgram(B.p); gl.uniform1f(B.u.uMode, 1); for (const [a, b, dx, dy] of [[0, 1, 1 / Y[0].w, 0], [1, 0, 0, 1 / Y[0].h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, Y[b].f); gl.viewport(0, 0, Y[b].w, Y[b].h); gl.bindTexture(gl.TEXTURE_2D, Y[a].x); gl.uniform2f(B.u.uD, dx, dy); gl.drawArrays(gl.TRIANGLES, 0, 3); } } } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, t.w, t.h); const C = this.pC.u; gl.useProgram(this.pC.p); [[t.col, 'uA', 0], [b[0].x, 'uB1', 1], [b[2].x, 'uB2', 2], [t.dep ? t.ao[0].x : this.white, 'uAo', 3], [t.dep ? t.ray[0].x : this.white, 'uRy', 4]].forEach(([x, n, k]) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(C[n], k); });
    const a = t.w / t.h; gl.uniform2f(C.uX, aoK, ryK); gl.uniform4f(C.uFl, flr[0], flr[1], ryK ? flr[2] : 0, 0); gl.uniform4f(C.uF, f.rad, f.vig, f.flash, f.bloom); gl.uniform4f(C.uG, f.sat, f.iris, f.irisP[0], f.irisP[1]); gl.uniform2f(C.uAsp, a > 1 ? 1 : a, a > 1 ? 1 / a : 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  },
  project(v, p) { const r = M4.pt(v.VP, this.bendP(this.wr(p))), q = v.rect || [0, 0, 1, 1]; return { x: (q[0] + (r[0] / r[3] * .5 + .5) * q[2]) * innerWidth, y: (1 - q[1] - (r[1] / r[3] * .5 + .5) * q[3]) * innerHeight, ok: r[3] > 0 }; },
  // a 3D thing as a picture (for buttons)
  // a little picture with a see-through background: once on white and once on black, the difference tells how solid every dot is
  icon(fn, view, env, size = 220, h = size) { const a = this.icon1(fn, view, env, size, h, 1), g = a.getContext('2d'), A = g.getImageData(0, 0, size, h), B = this.icon1(fn, view, env, size, h, 2).getContext('2d').getImageData(0, 0, size, h), p = A.data, q = B.data; for (let k = 0; k < p.length; k += 4) { const d = Math.max(p[k] - q[k], p[k + 1] - q[k + 1], p[k + 2] - q[k + 2], 0), o = 255 - d, m = o > 4 ? 255 / o : 0; p[k] = q[k] * m; p[k + 1] = q[k + 1] * m; p[k + 2] = q[k + 2] * m; p[k + 3] = o > 4 ? o : 0; } g.putImageData(A, 0, 0); return a; },
  icon1(fn, view, env, size, h, still) {
    const s = { w: this.w, h: this.h, cw: this.cv.width, ch: this.cv.height, st: this.stat, fx: this.fx, l: this.list, post: this.post, rC: this.rC, pn: PT.n }; this.cv.width = this.w = size; this.cv.height = this.h = h; this.stat = []; this.list = []; this.post = false; this.rC = 0; PT.n = 0; this.still = still; fn(); this.render([view], env, 1);
    const c = document.createElement('canvas'); c.width = size; c.height = h; c.getContext('2d', { willReadFrequently: true }).drawImage(this.cv, 0, 0); this.cv.width = s.cw; this.cv.height = s.ch; this.still = 0; this.w = s.w; this.h = s.h; this.stat = s.st; this.list = s.l; this.post = s.post; this.rC = s.rC; PT.n = s.pn; return c;
  },
  packP() { const D = this.pD, n = Math.min(PT.n, this.pN); if (!n) return 0; for (let k = 0; k < n; k++) { const p = PT.a[k], o = k * 12, u = p.t / p.life, a = p.fade === 1 ? 1 - u : p.fade === 2 ? Math.sin(Math.PI * Math.min(1, u * 1.02)) : u < .75 ? 1 : (1 - u) * 4; D[o] = p.x; D[o + 1] = p.y; D[o + 2] = p.z; D[o + 3] = Math.max(0, p.s0 + (p.s1 - p.s0) * u); D[o + 4] = p.r; D[o + 5] = p.g; D[o + 6] = p.b; D[o + 7] = p.a * a; D[o + 8] = p.rot; D[o + 9] = p.k; D[o + 10] = p.st || 1; } const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, n * 12); return n; }
};
const NOUW = { on: 0, abs: 0, sh: 0, a: [0, 0, 0], b: [0, 0, 0], c: [0, 0, 0] }, NOLA = [0, 0, 1, 0], NOFOC = [0, 0, 0, 0], f_ssr = fx => fx.ssr !== 0, ID = M4.id(), OLC = [.012, .014, .05];

/* ---------- particles ---------- */
// shapes: 0 soft puff, 1 ball, 2 sparkle, 3 soap bubble, 4 confetti, 5 glow, 6 heart, 7 snowflake, 8 ring, 9 leaf
const PT = {
  a: Array.from({ length: 1400 }, () => ({})), n: 0,
  add(o) { if (this.n >= this.a.length) return; const p = this.a[this.n++], c = o.c || [1, 1, 1]; p.x = o.p[0]; p.y = o.p[1]; p.z = o.p[2]; const v = o.v || [0, 0, 0]; p.vx = v[0]; p.vy = v[1]; p.vz = v[2]; p.g = 0; p.r = c[0]; p.gx = c[1]; p.b = c[2]; p.g = c[1]; p.a = o.a ?? 1; p.k = o.k || 0; p.s0 = o.s0 ?? .2; p.s1 = o.s1 ?? p.s0; p.life = o.life || 1; p.t = 0; p.rot = o.rot ?? Math.random() * TAU; p.w = o.w || 0; p.gr = o.gr || 0; p.dr = o.dr || 0; p.fade = o.fade ?? 1; p.st = o.st || 1; p.fl = o.fl || 0; p.gy = o.gy ?? -1e9; },
  step(dt) { const A = this.a; for (let k = 0; k < this.n; k++) { const p = A[k]; p.t += dt; if (p.t >= p.life) { this.n--; A[k] = A[this.n]; A[this.n] = p; k--; continue; } const d = p.dr ? Math.exp(-p.dr * dt) : 1; p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.fl) { p.x += Math.sin(p.t * 3 + p.rot) * p.fl * dt; p.z += Math.cos(p.t * 2.3 + p.rot) * p.fl * dt; } if (p.y < p.gy) { p.y = p.gy; p.vy *= -.3; p.vx *= .7; p.vz *= .7; } p.rot += p.w * dt; } },
  clear() { this.n = 0; }
};
const rr = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const CONF = ['#ff4a5a', '#ffb01f', '#ffe14d', '#4fdc6a', '#38d6ff', '#7a6bff', '#ff6fb8'].map(c => hx(c).map(v => v / 255));
const spray = (p, n, o) => { for (let k = 0; k < n; k++) { const a = rr(0, TAU), u = rr(-1, 1), s = Math.sqrt(1 - u * u), q = rr(.4, 1) * (o.sp || 4); PT.add({ ...o, p, v: [Math.cos(a) * s * q + (o.vx || 0), Math.abs(u) * q * (o.up ?? 1) + (o.vy || 0), Math.sin(a) * s * q + (o.vz || 0)], c: o.cs ? pick(o.cs) : o.c }); } };

/* ---------- painting skies (panorama from 20 degrees below to straight up) ---------- */
const SKY = {
  W: 2048, H: 640,
  y(deg) { return (1 - (deg + 90) / 180) * this.H; },
  make(stops, paint) { const c = document.createElement('canvas'), k = E.q === 0 ? .5 : 1; c.width = this.W * k; c.height = this.H * k; const g = c.getContext('2d'); g.scale(k, k); const gr = g.createLinearGradient(0, 0, 0, this.H); for (const [d, col] of stops) gr.addColorStop(clamp(this.y(d) / this.H, 0, 1), col); g.fillStyle = gr; g.fillRect(0, 0, this.W, this.H); if (paint) paint(g); return c; },
  // draws something at x and also past the left/right edge, so the panorama closes
  wrap(x, w, f) { f(x); if (x - w < 0) f(x + this.W); if (x + w > this.W) f(x - this.W); },
  cloud(g, x, deg, s, col = '#ffffff', sh = '#cfe0f5', r = Math.random, al = 1) {
    const y = this.y(deg), st = 1 / Math.max(.3, Math.cos(deg * Math.PI / 180)), n = 12, B = []; for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, q = 1 - u * u, c = s * (.2 + q * .6 * (.6 + r() * .55)); B.push([u * s * 2.0 * st, -c * .5 - q * s * .22 * r(), c]); } for (let k = 0; k < 26; k++) { const u = r() * 1.7 - .85, q = 1 - u * u, c = s * (.12 + r() * .2) * (.5 + q * .6); B.push([u * s * 1.75 * st, -s * q * (.25 + r() * .85), c]); }
    this.wrap(x, s * 3.4 * st, X0 => { g.save(); g.globalAlpha = al; B.forEach(([a, b, c], k) => { const cx = X0 + a, cy = y + b, R = c; g.save(); g.translate(cx, cy); g.scale(st, .88); const q = g.createRadialGradient(-R * .28, -R * .42, R * .1, 0, 0, R); const low = clamp((b / s + .75) * .9, 0, 1), e1 = mixc(col, sh, k < 12 ? .3 + low * .6 : .1 + low * .3), e2 = mixc(col, sh, k < 12 ? .55 + low * .45 : .2 + low * .4); q.addColorStop(0, col); q.addColorStop(.5, mixc(col, sh, low * .25)); q.addColorStop(.85, e1); q.addColorStop(1, k < 12 ? e2 : e2 + '00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); }); g.restore(); }); },
  clouds(g, n, d0, d1, s0, s1, col, sh, seed = 1, al = 1) { const r = rng(seed); for (let k = 0; k < n; k++) this.cloud(g, (k + r() * .8) / n * this.W, lerp(d0, d1, r()), lerp(s0, s1, r()), col, sh, r, al); },
  // rolling hills or mountains on the horizon
  hills(g, deg, amp, col, seed, rough = .5, cap) { const base = this.y(deg), f = x => { let a = 0; for (let k = 1; k <= 6; k++) a += Math.sin(x / this.W * TAU * Math.round(k * (1.7 + rough * 3)) + seed * k * 2.3) / Math.pow(k, 1.1 - rough * .35); return a; }; const px = amp / 110 * this.H; g.fillStyle = col; g.beginPath(); g.moveTo(0, this.H); for (let x = 0; x <= this.W; x += 4) g.lineTo(x, base - f(x) * px * .5); g.lineTo(this.W, this.H); g.fill();
    if (cap) { g.fillStyle = cap; for (let x = 0; x < this.W; x += 2) { const v = f(x); if (v > .75) g.fillRect(x, base - v * px * .5, 2.5, (v - .75) * px * .42 + 2 * Math.sin(x * .3)); } } },
  // pale haze below the horizon (you see it when you look down from high up)
  haze(g, col, d0 = -1, d1 = -7) { const q = g.createLinearGradient(0, this.y(d0), 0, this.y(d1)); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.02, col + '00'); q.addColorStop(1, col); g.fillStyle = q; g.fillRect(0, this.y(d0), this.W, this.H); },
  // a rainbow with its feet behind the hills
  rainbow(g, x, r, w, al = .5) { const y = this.y(-1), C = ['255,70,80', '255,150,50', '255,225,80', '90,215,110', '70,170,255', '110,90,230', '190,90,220']; this.wrap(x, r + w * 8, X0 => { const n = 42; for (let k = 0; k < n; k++) { const u = k / (n - 1) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(u)), f = u - i, a = C[i].split(','), b = C[i + 1].split(','), c = a.map((v, q) => Math.round(lerp(+v, +b[q], f))), e = Math.min(1, k / 6, (n - 1 - k) / 6); g.lineWidth = w * C.length / n + .8; g.strokeStyle = `rgba(${c.join(',')},${al * e})`; g.beginPath(); g.ellipse(X0, y, r + w * C.length * (1 - k / n), (r + w * C.length * (1 - k / n)) * .94, 0, Math.PI, TAU); g.stroke(); } }); },
  // northern lights
  aurora(g, seed = 4) { const r = rng(seed); g.globalCompositeOperation = 'screen'; for (const [c1, c2, d, h, a] of [['70,255,170', '60,190,255', 24, 190, .5], ['150,110,255', '255,90,200', 38, 170, .38], ['80,255,200', '90,140,255', 52, 130, .32]]) { const p1 = r() * 9, p2 = r() * 9; for (let x = 0; x < this.W; x += 3) { const t = x / this.W * TAU, y = this.y(d + Math.sin(t * 2 + p1) * 7 + Math.sin(t * 5 + p2) * 3), k = a * clamp(.5 + .5 * Math.sin(t * 3 + p2) + .25 * Math.sin(t * 17 + p1), 0, 1) * (.7 + .3 * Math.sin(x * .21 + p1)), H1 = h * (.7 + .3 * Math.sin(t * 7 + p1)); if (k < .02) continue; const q = g.createLinearGradient(0, y, 0, y - H1); q.addColorStop(0, `rgba(${c1},0)`); q.addColorStop(.12, `rgba(${c1},${k})`); q.addColorStop(.55, `rgba(${c2},${k * .5})`); q.addColorStop(1, `rgba(${c2},0)`); g.fillStyle = q; g.fillRect(x, y - H1, 3.4, H1); } } g.globalCompositeOperation = 'source-over'; },
  // the same sky after bedtime: dark blue, stars, and a moon where the sun was
  night(cv, sun, id) { const g = cv.getContext('2d'), k = cv.width / this.W; g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'hsl(230,45%,50%)'; g.globalAlpha = .55; g.fillRect(0, 0, this.W, this.H); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(0, 0, 0, this.H); for (const [d, c] of [[90, '#0b1040'], [45, '#141d5e'], [16, '#26327f'], [4, '#4a4f9c'], [-2, '#4d4a8c'], [-20, '#20264f']]) q.addColorStop(clamp(this.y(d) / this.H, 0, 1), c); g.fillStyle = q; g.fillRect(0, 0, this.W, this.H); g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.rect(0, 0, this.W, this.y(9)); g.clip(); this.stars(g, 620, 11); g.restore(); if (id === 'snow') this.aurora(g);
    const x = skyX(sun), d = clamp(Math.asin(sun[1] / Math.hypot(...sun)) * 180 / Math.PI, 20, 38), y = this.y(d), st = 1 / Math.cos(d * Math.PI / 180); this.glow(g, x, d, 330, 'rgba(170,190,255,.75)', .8); this.glow(g, x, d, 120, 'rgba(220,226,255,.9)', .8); this.wrap(x, 60, X0 => { g.save(); g.translate(X0, y); g.scale(st, 1); g.fillStyle = '#fdf6da'; g.beginPath(); g.arc(0, 0, 33, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,200,160,.65)'; for (const [a, b, r] of [[-10, -9, 7], [9, 5, 9], [-6, 13, 5], [15, -12, 4], [-19, 5, 4]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); } g.restore(); }); return cv; },
  glow(g, x, deg, r, col, a = 1) { g.globalCompositeOperation = 'screen'; const y = this.y(deg); this.wrap(x, r, X0 => { const q = g.createRadialGradient(X0, y, 0, X0, y, r); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.globalAlpha = a; g.fillStyle = q; g.fillRect(X0 - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }); g.globalCompositeOperation = 'source-over'; },
  stars(g, n, seed = 3) { const r = rng(seed); for (let k = 0; k < n; k++) { const s = r() * r() * 1.6 + .4; g.globalAlpha = .35 + r() * .65; g.fillStyle = pick(['#ffffff', '#fff2c8', '#cfe4ff', '#ffd8ec']); g.beginPath(); g.arc(r() * this.W, r() * this.H * .8, s, 0, TAU); g.fill(); } g.globalAlpha = 1; }
};
// where the sun stands on the panorama: x position for a direction
const skyX = d => (Math.atan2(d[0], d[2]) / TAU + .5) * SKY.W;

/* ---------- extra tools for this game ---------- */
// the same corners, new places (a net that bulges): b has as many corners as when the mesh was made
E.update = function (m, b) { const gl = this.gl, n = b.n, D = new ArrayBuffer(n * 32), f = new Float32Array(D), i8 = new Int8Array(D), u8 = new Uint8Array(D), F = b.f, B = b.b; for (let v = 0; v < n; v++) { const w = v * 8; for (let k = 0; k < 3; k++) { f[w + k] = F[w + k]; i8[v * 32 + 12 + k] = Math.round(F[w + 3 + k] * 127); } f[w + 4] = F[w + 6]; f[w + 5] = F[w + 7]; for (let k = 0; k < 8; k++) u8[v * 32 + 24 + k] = B[w + k]; } gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D); };
// a big heap of scenery cut into square pieces, so only what you see is drawn. Gives a list of meshes
E.cells = function (b, size = 26, key = 'cell') {
  const M = new Map(), I = b.I, F = b.f, B = b.b; for (let q = 0; q < I.length; q += 3) { const a = I[q] * 8, c = I[q + 1] * 8, d = I[q + 2] * 8, k = Math.floor((F[a] + F[c] + F[d]) / 3 / size) * 4096 + Math.floor((F[a + 2] + F[c + 2] + F[d + 2]) / 3 / size); let g = M.get(k); if (!g) M.set(k, g = []); g.push(q); }
  const out = []; for (const L of M.values()) { const o = new Build(), id = new Map(); for (const q of L) for (let j = 0; j < 3; j++) { const v = I[q + j]; let w = id.get(v); if (w === undefined) { o.grow(1); w = o.n++; id.set(v, w); o.f.set(F.subarray(v * 8, v * 8 + 8), w * 8); o.b.set(B.subarray(v * 8, v * 8 + 8), w * 8); } o.I.push(w); } const m = this.mesh(o); m.key = key; if (m.mx[1] - m.mn[1] < 18) m.cell = 1; if (o.I.length > 1500) m.thin = this.thin(m, o, .4); out.push(m); }
  return out; };
