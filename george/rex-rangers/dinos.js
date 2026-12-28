'use strict';
/* Rex Rangers: the dinosaur friends, each with a funny gimmick and a dress-up. The bodies are sculpted (see sculpt.js), eyes, teeth and clothes are added here.
   Every friend faces +Z, stands on y = 0 and is drawn with draw(W, t, act, o): t = time, act = 0..1 during a celebration (or -1),
   o.mv = how far it is in its walk (radians), o.baby = 1: a little one with a big head. rad = how far George has to stay away. */
/* ---------- sculpted figures: small files with half an animal, the other half is its mirror image ---------- */
const SCG = {};
function scGeo(name, low) {
  const k = name + (low ? '-' : ''); if (SCG[k]) return SCG[k]; const [sym, v0, t0, v1, t1, lo, sz, dat] = SCULPT[name], bin = atob(dat), n = bin.length, A = new Uint8Array(n); for (let i = 0; i < n; i++) A[i] = bin.charCodeAt(i);
  const read = (off, nv, nt) => { const D = new DataView(A.buffer, off), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), F = new Uint16Array(nt * 3); for (let i = 0; i < nv * 3; i++) { P[i] = D.getUint16(i * 2, true) / 65535 * sz + lo[i % 3]; N[i] = D.getInt8(nv * 6 + i) / 127; } const C = A.subarray(off + nv * 9, off + nv * 12), O = A.subarray(off + nv * 12, off + nv * 13); for (let i = 0; i < nt * 3; i++) F[i] = D.getUint16(nv * 13 + i * 2, true); return { nv, nt, P, N, C, O, F, sym }; };
  SCG[name] = read(0, v0, t0); SCG[name + '-'] = read(v0 * 13 + t0 * 6, v1, t1); return SCG[k];
}
// put a sculpted figure in a mesh. o: { mat, s: pattern of the skin, tint: [r, g, b] }
function SC(b, name, M = T(), mat = MT.skin, o = {}) {
  const g = scGeo(name, G.q < 1), { nv, nt, P, N, C, O, F } = g, tc = o.tint || [1, 1, 1], sw = o.s || 0, det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]) < 0, k2 = 1 / (M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) ** .5;
  for (const m of g.sym ? [1, -1] : [1]) { const base = b.n; for (let i = 0; i < nv; i++) { const x = P[i * 3] * m, y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3] * m, c = N[i * 3 + 1], d = N[i * 3 + 2];
      b.vert(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], (M[0] * a + M[4] * c + M[8] * d) * k2, (M[1] * a + M[5] * c + M[9] * d) * k2, (M[2] * a + M[6] * c + M[10] * d) * k2, Math.min(255, C[i * 3] * tc[0]), Math.min(255, C[i * 3 + 1] * tc[1]), Math.min(255, C[i * 3 + 2] * tc[2]), O[i], mat, 0, sw, 0, 0, 0); }
    const f = (m < 0) !== det; for (let i = 0; i < nt * 3; i += 3) f ? b.I.push(base + F[i], base + F[i + 2], base + F[i + 1]) : b.I.push(base + F[i], base + F[i + 1], base + F[i + 2]); }
  return b;
}

/* ---------- small helpers ---------- */
const HI = { ol: .028 }, ftr = (t, period, dur, off = 0) => { const c = (t + off) % period; return c < dur ? c / dur : -1; }; // a little timed gimmick: 0..1 or -1
const starGeo = (R = 1, r = .45, d = .28) => G.star(5, R, r, d);
let BODYM = null; // where the body was drawn last (for a saddle)
let DGR = 1; // parts of one body share a number, so no dark line runs between them
const PS = (W, m, M, o = HI) => E.draw(m, M ? X(W, M) : W, o);
const sk = (name, s = 3, f, mat = MT.skin) => mk(b => { if (name) SC(b, name, T(), mat, { s }); if (f) f(b); });
// big shiny eyes that look a bit to the side; the lids are separate, so everybody blinks
const EYE3 = (b, x, y, z, r, yaw = .5, pitch = 0, iris = '#3a2a1a') => { for (const s of [-1, 1]) { const M = T(s * x, y, z, pitch, s * yaw, 0), P = (g, q, c, m) => b.add(g, X(M, q), c, m); P(SPH, T(0, 0, 0, 0, 0, 0, r, r * 1.08, r * .92), '#ffffff', MT.gloss); P(SPHm, T(-s * r * .16, 0, r * .46, 0, -s * .14, 0, r * .72, r * .8, r * .5), shade(iris, -.45), MT.gloss); P(SPHm, T(-s * r * .165, -r * .02, r * .5, 0, -s * .14, 0, r * .64, r * .72, r * .48), iris, MT.gloss); P(SPHm, T(-s * r * .18, 0, r * .68, 0, -s * .14, 0, r * .47, r * .55, r * .33), '#0c0a18', MT.gloss); P(SPHs, T(r * .1 - s * r * .1, r * .3, r * .95, 0, 0, 0, r * .19, r * .19, r * .07), '#ffffff', MT.glow); P(SPHs, T(-r * .22 - s * r * .1, -r * .24, r * .93, 0, 0, 0, r * .1, r * .1, r * .05), '#ffffff', MT.glow); } };
// where a ray from o in direction d leaves a sculpted figure (the farthest place), and which way the skin faces there
function SKINAT(name, o, d) { const g = scGeo(name, G.q < 1), P = g.P, F = g.F, N = g.N; let best = -1, R = null; for (const m of g.sym ? [1, -1] : [1]) for (let i = 0; i < g.nt * 3; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, ax = P[a] * m, ay = P[a + 1], az = P[a + 2], ux = P[b] * m - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] * m - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az, hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz; if (det > -1e-9 && det < 1e-9) continue; const q = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = (sx * hx + sy * hy + sz * hz) * q; if (u < -1e-4 || u > 1.0001) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) * q; if (v < -1e-4 || u + v > 1.0001) continue; const t = (vx * qx + vy * qy + vz * qz) * q; if (t > best) { best = t; const w = 1 - u - v; R = [(N[a] * w + N[b] * u + N[c] * v) * m, N[a + 1] * w + N[b + 1] * u + N[c + 1] * v, N[a + 2] * w + N[b + 2] * u + N[c + 2] * v]; } }
  return best < 0 ? null : { t: best, p: [o[0] + d[0] * best, o[1] + d[1] * best, o[2] + d[2] * best], n: V.norm(R) }; }
// an eye on a head: seen from the point (0, y, z) in the direction yaw, pitch; r = size, out = how far it sticks out (0..1)
const EYEAT = (name, y, z, yaw, pitch, r, out = .3) => { const h = SKINAT(name, [0, y, z], fwd(yaw, pitch)), c = V.mad(h.p, h.n, r * (out - .5)); return [c[0], c[1], c[2], r, Math.atan2(h.n[0], h.n[2]) * .72, -Math.asin(clamp(h.n[1], -1, 1)) * .45]; };
// cloth that lies on a body: f(u, v) -> [ray start, direction, extra room]; gaps are bridged, so it hangs like cloth
const FIT = (name, f, nu, nv, off = .04, th = .03, soft = 2) => { const P = []; for (let i = 0; i <= nu; i++) { const L = []; for (let j = 0; j <= nv; j++) { const [o, d, x = 0] = f(i / nu, j / nv), e = V.norm(d), h = SKINAT(name, o, e); L.push({ o, e, r: h ? h.t : NaN, x }); } P.push(L); } for (const L of P) for (let j = 0; j < L.length; j++) if (isNaN(L[j].r)) { let k = 1; while (k < 30 && isNaN(L[j - k]?.r ?? NaN) && isNaN(L[j + k]?.r ?? NaN)) k++; L[j].r = L[j - k]?.r || L[j + k]?.r || .5; }
  for (let q = 0; q < soft; q++) { const R = P.map(L => L.map(a => a.r)); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const g = (a, b) => R[clamp(a, 0, nu)][clamp(b, 0, nv)], m = (g(i - 1, j) + g(i + 1, j) + g(i, j - 1) + g(i, j + 1)) / 4; P[i][j].r = Math.max(R[i][j], m); } }
  const at = (u, v) => { const x = clamp(u, 0, 1) * nu, y = clamp(v, 0, 1) * nv, i = Math.min(nu - 1, Math.floor(x)), j = Math.min(nv - 1, Math.floor(y)), a = x - i, b = y - j, q = (i, j) => { const w = P[i][j]; return V.mad(w.o, w.e, w.r + off + w.x); }; return V.mix(V.mix(q(i, j), q(i, j + 1), b), V.mix(q(i + 1, j), q(i + 1, j + 1), b), a); };
  const g = G.sheet(at, nu, nv, th); g.at = at; return g; };
// a ring on the skin, in the plane through c that looks along ax: n places
const NECK = (name, c, ax, n = 20, off = .02) => { const A = V.norm(ax), X_ = [1, 0, 0], Y_ = V.norm(V.cross(A, X_)); return Array.from({ length: n }, (_, k) => { const a = k / n * TAU, d = V.add ? V.add(V.mul(X_, Math.cos(a)), V.mul(Y_, Math.sin(a))) : add(mul(X_, Math.cos(a)), mul(Y_, Math.sin(a))), h = SKINAT(name, c, d); return h ? V.mad(h.p, h.n, off) : null; }).filter(Boolean); };
const LOOP = (b, pts, r, c, m = MT.cloth, seg = 9) => b.add(G.tube(pts, r, seg, false, true), T(), c, m);
const BEADS = (b, pts, r, c = '#fff6f0') => { for (const q of pts) b.add(SPHs, T(...q, 0, 0, 0, r), c, MT.gloss); };
const LIDM = {}, lidM = c => LIDM[c] || (LIDM[c] = mk(b => { b.add(G.lathe([[1, -.02], [.98, .2], [.87, .5], [.64, .77], [.34, .94], [0, 1]], 18), T(), c, MT.soft); b.add(G.torus(.99, .05, 0, TAU, 22, 5), T(0, 0, 0, Math.PI / 2), shade(c, -.22), MT.soft); }));
// F: { e: [x, y, z, r, yaw, pitch], lid: colour, up: how far the lids are open }
const LIDS = (H_, F, t, off = 0, squint = 0) => { const [x, y, z, r, yaw, pitch = 0] = F.e, b = (t * .29 + off) % 1, k = Math.max(squint, b < .035 ? Math.sin(b / .035 * Math.PI) : 0), a = lerp(F.up ?? -.62, 1.42, k); for (const s of [-1, 1]) E.draw(lidM(F.lid), X(H_, X(T(s * x, y, z, pitch, s * yaw, 0), T(0, 0, 0, a, 0, 0, r * 1.09, r * 1.17, r * 1.05))), { ol: .012 }); };
const CLAWS = (b, L, r = .05, c = '#fff3dc') => { for (const [x, y, z, dx = 0, dy = -.02, dz = .16] of L) for (const s of x ? [-1, 1] : [1]) CONE(b, [s * x, y, z], [s * (x + dx), y + dy, z + dz], r, c, MT.gloss, 9); };
const TOES = (b, L, r = .08, c = '#fff3dc') => { for (const [x, y, z] of L) for (const s of x ? [-1, 1] : [1]) EL(b, s * x, y, z, r, r * .72, r * .62, c, MT.gloss, -.5); };
const TEETH = (b, n, R, y, z0, h, r, dir = -1, a = 1.25, zz = 1.15) => { for (let k = 0; k < n; k++) { const q = (k / (n - 1) - .5) * 2 * a, x = Math.sin(q) * R, z = z0 + Math.cos(q) * R * zz; CONE(b, [x, y, z], [x * 1.0, y + dir * h * (k % 2 ? .75 : 1), z + .01], r, '#fffaf0', MT.gloss, 8); } };
const TONGUE = (b, y, z, w, l) => b.add(G.warp(G.sphere(16, 10), (x, yy, zz) => [x, yy + zz * zz * .4, zz]), T(0, y, z, 0, 0, 0, w, .05, l), '#ff7a8a', MT.gloss);
const SPOTEGG = (b, x, y, z, rx, ry, dot, base = '#fbf6ea') => { b.add(SPH, T(x, y, z, 0, 0, 0, rx, ry, rx), base, MT.gloss); for (let k = 0; k < 11; k++) { const u = 1 - 2 * (k + .5) / 11, a = k * 2.4, q = Math.sqrt(1 - u * u); b.add(SPHs, basis([x + Math.cos(a) * q * rx * .97, y + u * ry * .97, z + Math.sin(a) * q * rx * .97], [Math.cos(a) * q, u * rx / ry, Math.sin(a) * q], [0, 1, .1], rx * (.2 + .07 * (k % 3))).map((v, i) => i > 3 && i < 7 ? v * .3 : v), dot, MT.gloss); } };
// walking: two or four legs that swing. mv = null: standing still
const swing = (mv, ph, a = .5) => mv == null ? 0 : Math.sin(mv + ph) * a;
const LEGS = (B, m, x, y, z, mv, ph, a, o) => { for (const s of [-1, 1]) PS(B, m, T(s * x, y, z, swing(mv, ph + (s > 0 ? Math.PI : 0), a), s * .07, 0), o); };
const bob = (mv, h) => mv == null ? 0 : Math.abs(Math.sin(mv)) * h;

/* ---------- shared props ---------- */
const heartM = mk(b => b.add(G.heart ? G.heart(.32, .1) : SPH, T(), '#ff4a7a', MT.glow));
const noteM = mk(b => { EL(b, 0, 0, 0, .1, .08, .05, '#22223a', MT.gloss, 0, 0, .4); b.add(G.cyl(.018, .018, .32, 6), T(.08, .16, 0), '#22223a', MT.gloss); b.add(G.rbox(.14, .05, .03, .01), T(.14, .3, 0, 0, 0, -.4), '#22223a', MT.gloss); });
const leafPuffM = mk(b => EL(b, 0, 0, 0, .2, .05, .3, '#5fcf3a', MT.leaf)), eggPropM = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#38b6ff')), eggPropM2 = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#ff6aa8')), eggPropM3 = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#5fc84a'));
const RANGER_HAT = '#6a8a3a';

// glasses around the eyes of a head. o: { col: frame, lens: colour or nothing, shape: round | star | heart, up: pushed up on the forehead (radians), k: size }
const GLASSES = (b, name, F, o = {}) => { const [x, y, z, r, yaw, pitch] = F.e, k = o.k || 1.3, R = r * k, c = o.col || '#ff5fa8', cy = o.cy || .05, U = o.up ? X(T(0, cy, 0, -o.up, 0, 0), T(0, -cy, 0)) : T(), ds = r * (o.out ?? .62), P = (M, q) => M4.pt(M, q).slice(0, 3), IN = [], OUT = [];
  for (const s of [-1, 1]) { const M = X(U, X(T(s * x, y, z, pitch, s * yaw * .85, 0), T(0, 0, ds))); if (o.only) { if (o.shape === 'star') b.add(starGeo(R * 1.15, R * .6, r * .1), M, o.lens, MT.gloss); else if (o.shape === 'heart') b.add(G.heart(R * .98, r * .1), M, o.lens, MT.gloss); else b.add(SPH, X(M, T(0, 0, 0, 0, 0, 0, R, R, r * .22)), o.lens, MT.gloss); b.add(SPHs, X(M, T(-R * .35, R * .38, r * .2, 0, 0, .6, R * .26, R * .12, r * .05)), '#ffffff', MT.glow); continue; }
    if (o.shape === 'star') { for (let k = 0; k < 10; k++) { const q = k => { const a = k / 10 * TAU + Math.PI / 2, l = k % 2 ? R * .68 : R * 1.3; return P(M, [Math.cos(a) * l, Math.sin(a) * l, 0]); }; b.add(G.tube([q(k), q(k + 1)], r * .14, 7), T(), c, MT.gloss); } } else if (o.shape === 'heart') { const q = []; for (let k = 0; k < 28; k++) { const t = k / 28 * TAU, h = .06 * R * 1.12; q.push(P(M, [h * 16 * Math.sin(t) ** 3, h * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0])); } b.add(G.tube(q, r * .15, 7, false, true), T(), c, MT.gloss); } else { b.add(G.torus(R, r * .13, 0, TAU, 26, 8), M, c, MT.gloss); if (o.lens) b.add(SPH, X(M, T(0, 0, 0, 0, 0, 0, R, R, r * .22)), o.lens, MT.gloss); }
    if (o.lens) b.add(SPHs, X(M, T(-R * .35, R * .38, r * .2, 0, 0, .6, R * .26, R * .12, r * .05)), '#ffffff', MT.glow); IN.push(P(M, [-s * R * .92, R * .3, 0])); OUT.push([P(M, [s * R * .98, R * .1, 0]), P(U, [s * (o.side || .3), y + r * .3, o.back ?? -.05])]); }
  if (o.only) return; const m = V.mix(IN[0], IN[1], .5); PIPE(b, [IN[0], [m[0], m[1] + r * .22, m[2] + r * .1], IN[1]], r * .11, c, MT.gloss, 6); for (const [a, e] of OUT) TUBE(b, a, e, r * .1, r * .09, c, MT.gloss, 6); };

/* ---------- dress-up accessories (sunglasses, hats, scarves...) ---------- */
const SHADES = (b, x, y, z, r, lens = '#1a1a2a', frame = '#ff5fa8', kind = 'round', armZ = -.25) => {
  for (const s of [-1, 1]) {
    if (kind === 'star') { b.add(starGeo(r * 1.25, r * .62, r * .35), T(s * x, y, z), frame, 5); b.add(starGeo(r, r * .48, r * .4), T(s * x, y, z + .01), lens, MT.gloss); }
    else if (kind === 'heart') { for (const k of [-1, 1]) EL(b, s * x + k * r * .45, y + r * .2, z, r * .62, r * .62, r * .25, lens, MT.gloss); b.add(G.cyl(r * .95, 0, r * 1.1, 4), T(s * x, y - r * .45, z, 0, Math.PI / 4, 0, 1, 1, .25), lens, MT.gloss); }
    else if (kind === 'cool') { b.add(G.rbox(r * 2.3, r * 1.3, r * .3, r * .3), T(s * x, y, z, 0, 0, s * -.12), lens, MT.gloss); b.add(G.rbox(r * 2.5, r * .3, r * .32, r * .1), T(s * x, y + r * .6, z, 0, 0, s * -.12), frame, 5); }
    else { EL(b, s * x, y, z, r, r, r * .3, lens, MT.gloss); b.add(G.torus(r, r * .16, 0, TAU, 18, 5), T(s * x, y, z), frame, 5); }
    EL(b, s * x - s * r * .35, y + r * .35, z + r * .25, r * .22, r * .14, r * .05, '#ffffff', 4); // the shine
    TUBE(b, [s * (x + r), y + r * .1, z], [s * (x + r * 1.1), y + r * .1, z + armZ], r * .12, r * .12, frame, 5, 6);
  }
  TUBE(b, [-x + r * .9, y + r * .15, z], [x - r * .9, y + r * .15, z], r * .14, r * .14, frame, 5, 6);
};
const SIDESHADES = (b, x, y, z, r, lens, frame, bz, ang = .6, tint = 4) => {
  const R = r * 1.3, inner = [];
  for (const s of [-1, 1]) {
    const cx = s * (x + r * .6), cz = z + r * .7, M = T(cx, y, cz, 0, s * ang, 0);
    b.add(G.sphere(20, 12), X(M, T(0, 0, 0, 0, 0, 0, R, R * .82, r * .28)), lens, MT.gloss);
    b.add(G.torus(R, r * .17, 0, TAU, 20, 6), X(M, T(0, 0, 0, 0, 0, 0, 1, .82, 1)), frame, 5);
    b.add(G.sphere(10, 6), X(M, T(-s * R * .35, R * .3, r * .22, 0, 0, 0, R * .22, R * .14, r * .06)), '#ffffff', tint);
    const c = Math.cos(ang), sn = Math.sin(ang), out = [cx + s * c * R, y + r * .1, cz - sn * R]; inner.push([cx - s * c * R, y + r * .2, cz + sn * R]);
    TUBE(b, out, [out[0] - s * r * .1, out[1] + r * .1, out[2] - r * 3], r * .14, r * .12, frame, 5, 6);
  }
  const mL = [-r * .5, y + r * .45, bz], mR = [r * .5, y + r * .45, bz];
  TUBE(b, inner[0], mL, r * .2, r * .2, frame, 5, 6); TUBE(b, mL, mR, r * .22, r * .22, frame, 5, 6); TUBE(b, mR, inner[1], r * .2, r * .2, frame, 5, 6);
};
const BOWTIE = (b, x, y, z, w, col = '#e8332a', dot = '#ffffff', rx = 0) => { for (const s of [-1, 1]) { b.add(G.cyl(w * .55, 0, w, 4), T(x + s * w * .5, y, z, rx, 0, s * Math.PI / 2, 1, 1, .35), col, 5); EL(b, x + s * w * .55, y + w * .12, z + w * .1, w * .08, w * .08, w * .04, dot, 5); } EL(b, x, y, z + w * .05, w * .22, w * .22, w * .18, col, 5); };
const FLOWER = (b, x, y, z, r, petal = '#ff5fa8', mid = '#ffd21f', rx = 0, ry = 0) => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; EL(b, x + Math.cos(a) * r * Math.cos(ry), y + Math.sin(a) * r * Math.cos(rx), z + Math.sin(a) * r * Math.sin(rx) + Math.cos(a) * r * Math.sin(ry), r * .6, r * .6, r * .25, petal, 5, rx, ry); } EL(b, x, y, z + r * .1, r * .45, r * .45, r * .3, mid, 5, rx, ry); };
const COLLAR = (b, c, d, R, thick, col, aux = 6) => b.add(G.torus(R, thick, 0, TAU, 20, 8), X(basis(c, d, [0, 0, 1]), T(0, 0, 0, Math.PI / 2, 0, 0)), col, aux);
const PEARLS = (b, c, d, R, n, col = '#fff6f0') => { const M = basis(c, d, [0, 0, 1]); for (let k = 0; k < n; k++) { const a = k / n * TAU; b.add(G.sphere(8, 6), X(M, T(Math.cos(a) * R, 0, Math.sin(a) * R, 0, 0, 0, R * .16)), col, 5); } };
const sparkM = mk(b => { b.add(starGeo(.16, .04, .02), T(), '#ffffff', MT.glow); b.add(starGeo(.1, .025, .025), T(0, 0, .01, 0, 0, .4), '#fff6a0', MT.glow); });
const GLINT = (M, x, y, z, t, off = 0) => { const g = ftr(t, 3.5, .45, off); if (g >= 0) E.draw(sparkM, X(M, T(x, y, z, 0, 0, g * 3, .4 + bump(g) * 1.2)), { noSh: true }); };
const TALK = { who: null, t: 0 }, chat = (id, t, k = .22) => TALK.who === id && TALK.t > 0 ? k * (.4 + .6 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3))) : 0; // the mouth moves while somebody speaks
const CH_DINO = {};

/* ===================== Professor Pip the Owl (Ranger Camp): spins his head all the way round ===================== */
const pipB = sk('pipB', 0, b => { for (let j = 0; j < 4; j++) for (let k = 0; k < 5 - (j % 2); k++) { const h = SKINAT('pipB', [0, 1.18 - j * .19, 0], fwd((k - 2 + (j % 2) * .5) * .27, 0)); if (h) for (const e of [-1, 1]) TUBE(b, V.mad(h.p, h.n, .004), V.mad([h.p[0] + e * .05, h.p[1] + .045, h.p[2] - .004], h.n, .004), .012, .006, '#b98a58', MT.soft, 5); } BOWTIE(b, 0, 1.44, .5, .2, '#e8332a', '#ffffff', -.3); BOX(b, .26, .34, .08, .03, .36, .62, .56, '#3a7ad8', MT.paint, 0, -.3, .1); BOX(b, .22, .3, .085, .02, .36, .62, .567, '#fff6e0', MT.paint, 0, -.3, .1); { const h = SKINAT('pipB', [0, 1.12, 0], fwd(-.62, 0)), M = T(h.p[0], h.p[1], h.p[2] + .015, .05, -.55, 0); b.add(starGeo(.13, .062, .03), M, '#ffd21f', MT.metal); b.add(starGeo(.075, .035, .05), M, '#fff0a0', MT.metal); } }, MT.fur), pipW = sk('pipW', 0, null, MT.fur), pipF = sk('pipF', 3, b => CLAWS(b, [[0, .04, .22, 0, -.02, .08], [.13, .04, .17, .03, -.02, .07]], .03, '#4a3a2a'));
const PIPF = { e: [.21, .03, .35, .185, .1, 0], lid: '#a87440' };
const pipH = sk('pipH', 0, b => { EYE3(b, ...PIPF.e, '#ff9a1f'); for (const s of [-1, 1]) b.add(G.torus(.19, .025, 0, TAU, 22, 7), T(s * .21, .04, .46, 0, s * .12), '#2a2a32', MT.metal); BOX(b, .08, .025, .03, .01, 0, .07, .5, '#2a2a32', MT.metal); b.add(G.warp(G.cyl(.075, .004, .24, 10), (x, y, z) => [x, y, z - y * y * .9]), T(0, -.13, .47, Math.PI * .86), '#ffb83e', MT.gloss);
  b.add(G.lathe([[0, .37], [.4, .36], [.66, .3], [.68, .32], [.42, .42], [.37, .46], [.35, .62], [.26, .7], [0, .72]], 26), T(0, 0, 0, -.06), RANGER_HAT, MT.cloth); b.add(G.cyl(.375, .365, .08, 24), T(0, .455, 0, -.06), '#3a5a2a', MT.cloth); b.add(starGeo(.08, .035, .02), T(0, .5, .37), '#ffd21f', MT.metal); }, MT.fur);
CH_DINO.camp = {
  name: 'Professor Pip', snd: 'hoot', rad: 1.4,
  greet: ['Hoo! Do you like my bow tie? A professor must always look smart. Even in the jungle!', 'Hoo-hoo! Welcome to Ranger Camp! I\'m Professor Pip. I know EVERYTHING about dinosaurs. Well... almost.', 'Hello, Ranger! Ready for an adventure on Dino Islands?'],
  good: ['Hoo-ray!', 'Owl-standing!', 'Dino-mite!', 'Excellent, Ranger!'], bad: ['Hoo... not quite! Try again.', 'Hmm, think again, Ranger!'],
  draw(W, t, act, o = {}) {
    const spin = act >= 0 ? TAU * act : (() => { const g = ftr(t, 8, 1.6, 2); return g >= 0 ? TAU * Math.sin(g * Math.PI * .5) ** 2 : 0; })(), up = act >= 0 ? bump(act) * .8 : bob(o.mv, .15), fl = act >= 0 ? Math.abs(Math.sin(act * 22)) * 1.3 : .12 + Math.sin(t * 1.3) * .04;
    const B = BODYM = X(W, T(0, up, 0, 0, Math.sin(t * .6) * .2, 0, 1.3)); PS(B, pipB); for (const s of [-1, 1]) { PS(B, pipW, T(s * .55, 1.2, -.05, 0, 0, s * (.1 + fl))); PS(B, pipF, T(s * .2, 0, .12, 0, s * .15, 0)); }
    const H_ = X(B, T(0, 1.72, 0, Math.sin(t * 1.4) * .08, spin, 0, o.baby ? 1.25 : 1)); PS(H_, pipH); LIDS(H_, PIPF, t, .1);
  } };

/* ===================== Steggy the Stegosaurus (Fern Forest): sneezes so hard her plates rattle ===================== */
// big rounded plates in two rows
const PLATE = (b, M, h, w) => { const g = G.slab([[-.5 * w, 0], [.5 * w, 0], [.62 * w, .38 * h], [.34 * w, .78 * h], [0, h], [-.34 * w, .78 * h], [-.62 * w, .38 * h]], .11, .045, [0, .4 * h]); b.add(g, M, '#ff8f24', MT.gloss, { top: '#ffb02e' }); b.add(G.slab([[-.3 * w, .1 * h], [.3 * w, .1 * h], [.36 * w, .38 * h], [0, .78 * h], [-.36 * w, .38 * h]], .15, .04, [0, .4 * h]), M, '#ffd24a', MT.gloss); };
const stegB = sk('stegB', 0, b => { for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, z = 1.15 - k * .32, f = Math.sin((k + 1) / 10 * Math.PI), y = 2.02 + Math.sin(clamp((z + 1.6) / 2.9, 0, 1) * Math.PI) * .62; PLATE(b, T(s * .15, y - .06, z, 0, Math.PI / 2, s * .0).map((v, i) => v), .42 + f * .62, .42 + f * .4); } }), stegT = sk('stegT', 0, b => { for (const s of [-1, 1]) for (const k of [0, 1]) CONE(b, [s * .05, .32 - k * .1, -1.95 + k * .28], [s * .52, .62 - k * .08, -2.2 + k * .22], .085, '#fff3dc'); PLATE(b, T(0, .5, -.35, 0, Math.PI / 2), .5, .42); PLATE(b, T(.04, .36, -.95, 0, Math.PI / 2), .34, .3); });
const stegL = sk('stegL', 0, b => TOES(b, [[0, -1.42, .46], [.17, -1.42, .4]], .085)), stegF = sk('stegF', 0, b => TOES(b, [[0, -1.15, .4], [.15, -1.15, .35]], .075)), STEGF = { e: EYEAT('stegH', .02, .1, .78, .42, .165), lid: '#3aa27e' };
const stegH = sk('stegH', 3, b => { EYE3(b, ...STEGF.e, '#3a6a2a'); BLUSH(b, .3, -.06, .28, .06); for (let k = 0; k < 8; k++) { const a = k / 7 * Math.PI; FLOWER(b, Math.cos(a) * .32, .2 + Math.sin(a) * .15, .06, .08, ['#ff5fa8', '#ffd21f', '#ffffff', '#b47aff'][k % 4], k % 4 === 1 ? '#ff8a2a' : '#ffd21f', -.35); } });
CH_DINO.fern = {
  name: 'Steggy the Stegosaurus', snd: 'achoo', rad: 2.2,
  greet: ['I made my flower crown myself! Ah... ah... the flowers make me sneeze! ACHOO!', 'Stomp stomp! Hi, I\'m Steggy! My brain is the size of a lemon, but my heart is HUGE!', 'Hello, little Ranger! Want to count my back plates? I always lose count. Ah... ah... ACHOO!'],
  good: ['Plate-tastic!', 'Stomp-endous!', 'Fern-tastic!', 'Yay, that\'s right!'], bad: ['Oopsie, not quite!', 'Hmm, try again, friend!'],
  draw(W, t, act, o = {}) {
    const sn = act >= 0 ? act : ftr(t, 7, 1.2, 3), jolt = sn > .55 ? bump((sn - .55) / .45) : 0, pre = sn >= 0 && sn <= .55 ? sn / .55 : 0, mv = o.mv, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, jolt * .25 + bob(mv, .06), -jolt * .3, 0, mv == null ? Math.sin(t * .4) * .15 : 0, Math.sin(t * 40) * .02 * jolt + swing(mv, 0, .04)));
    PS(B, stegB, null, g); PS(B, stegT, T(0, 1.68, -1.32, 0, Math.sin(t * 1.3) * .22, 0), g); LEGS(B, stegL, .56, 1.52, -.68, mv, 0, .42); LEGS(B, stegF, .5, 1.24, .85, mv, Math.PI, .42);
    const H_ = X(B, T(0, 1.18 + pre * .25, 2.1, -pre * .5 + jolt * .6 + .05, Math.sin(t * .8) * .3, 0, o.baby ? 1.45 : 1.12)); PS(H_, stegH, null, g); LIDS(H_, STEGF, t, .3, pre * .9);
    if (jolt > .1) for (let k = 0; k < 6; k++) { const u = (sn - .55) / .45; E.draw(leafPuffM, X(B, T(Math.sin(k * 2) * u * 1.5, 1.3 + u * 1.2 + Math.cos(k) * .3, 2.6 + u * 2.4, k, k * 2, 0, 1 + u)), { ...HI, alpha: 1 - u * .8 }); }
  } };

/* ===================== Cody the Coelophysis (Red Rock Desert): can't stop zooming in circles ===================== */
const codB = sk('codB', 3, b => { for (let k = 0; k < 7; k++) CONE(b, [0, 2.08 - k * .13 + (k > 3 ? .1 : 0), .74 - k * .16], [0, 2.22 - k * .13 + (k > 3 ? .1 : 0), .62 - k * .17], .06, '#d0601e', MT.skin, 7); }), codT = sk('codT'), codA = sk('codA', 3, b => CLAWS(b, [[.04, -.34, .46, .01, -.03, .06]], .022));
const codL = sk('codL', 3, b => { BOX(b, .27, .13, .52, .06, 0, -1.13, .12, '#ffffff'); BOX(b, .285, .07, .54, .03, 0, -1.175, .12, '#e8332a'); BOX(b, .2, .1, .2, .05, 0, -1.06, .0, '#ffffff'); for (const s of [-1, 1]) BOX(b, .02, .05, .22, .01, s * .138, -1.1, .1, '#38b6ff'); EL(b, 0, -1.08, .34, .07, .05, .05, '#ffd21f', MT.gloss); }), CODF = { e: EYEAT('codH', .03, .06, .85, .35, .12), lid: '#e07a30' };
const codH = sk('codH', 3, b => { EYE3(b, ...CODF.e, '#5a3a1a'); GLASSES(b, 'codH', CODF, { col: '#ffd21f', side: .2, back: -.12 }); for (let k = 0; k < 3; k++) CONE(b, [0, .19, -.1 + k * .1], [0, .34, -.17 + k * .1], .055, '#d0601e', MT.skin, 7); TEETH(b, 7, .085, -.075, .33, .04, .016, -1, 1.2, 2); }), codJ = sk('codJ', 3, b => TONGUE(b, .05, .24, .045, .15)), codLens = mk(b => GLASSES(b, 'codH', CODF, { lens: '#38b6ff', only: 1 }));
CH_DINO.desert = {
  name: 'Cody the Coelophysis', snd: 'squeak', rad: 1.3,
  greet: ['New sneakers, new shades! Now I\'m even FASTER. Zoom!', 'Zoom zoom! Hi! I\'m Cody! I\'m one of the very FIRST dinosaurs! And the fastest! Probably!', 'Hey hey hey! Wanna race? I\'ll give you a head start! ...okay, a tiny one.'],
  good: ['Zoom-tastic!', 'Speedy and smart!', 'Wheee, correct!', 'Super fast answer!'], bad: ['Too fast! Try again!', 'Nope! Zoom back and try again!'],
  draw(W, t, act, o = {}) {
    const hp = o.ride && act >= 0 ? bump(act) * .6 : 0, z = act >= 0 && !o.ride ? act : o.mv == null ? ftr(t, 6, 1.6, 1) : -1; let M = W; if (z >= 0) { const a = z * TAU, r = 2.2; M = X(W, T(Math.sin(a) * r, bump(z) * .2, (1 - Math.cos(a)) * r * .6, 0, a + Math.PI / 2, -.25)); }
    const mv = z >= 0 ? t * 20 : o.mv, g = { ...HI, one: ++DGR }, B = BODYM = X(M, T(0, hp + bob(mv, .08) + (mv == null ? Math.abs(Math.sin(t * 2)) * .03 : 0), 0, z >= 0 ? .2 : 0, mv == null ? Math.sin(t * .7) * .2 : 0, 0, 1.15));
    PS(B, codB, null, g); PS(B, codT, T(0, 1.34, -.56, Math.sin(t * 2) * .05, Math.sin(t * 2.3) * .3, 0), g); LEGS(B, codL, .23, 1.22, -.05, mv, 0, .85); for (const s of [-1, 1]) PS(B, codA, T(s * .25, 1.36, .5, swing(mv, s > 0 ? 0 : Math.PI, .6), s * .25, 0));
    const H_ = X(B, T(0, 2.2, .92, Math.sin(t * 3) * .1, Math.sin(t * 1.3) * .3, 0, o.baby ? 1.5 : 1.15)); PS(H_, codH, null, g); PS(H_, codJ, T(0, -.09, .1, .1 + chat('desert', t) + (act >= 0 ? .25 * bump(act) : 0), 0, 0), g); LIDS(H_, CODF, t, .62); PS(H_, codLens, null, { alpha: .42, noSh: true }); GLINT(H_, -.24, .16, .24, t, 3);
  } };

/* ===================== Maia the Maiasaura (Egg Beach): juggles her eggs (carefully!) ===================== */
const maiB = sk('maiB', 0, b => { BEADS(b, NECK('maiB', [0, 2.3, 1.1], [0, .75, .55], 18, .02), .068); const ap = FIT('maiB', (u, v) => { const a = (v - .5) * lerp(1.25, 2.7, Math.min(1, u * 1.6)); return [[0, lerp(1.98, .92, u), .25 + .2 * (1 - u)], [Math.sin(a), -.1 - u * .25, Math.cos(a)], .02 + u * u * .1 + Math.sin(v * 26) * .018 * u]; }, 14, 22, .03, .03); b.add(ap, T(), '#ffffff', MT.cloth); PIPE(b, Array.from({ length: 23 }, (_, k) => ap.at(1, k / 22)), .035, '#ff5fa8', MT.cloth, 7); PIPE(b, Array.from({ length: 9 }, (_, k) => ap.at(0, k / 8)), .035, '#ff5fa8', MT.cloth, 7); for (const v of [0, 1]) PIPE(b, Array.from({ length: 12 }, (_, k) => ap.at(k / 11, v)), .03, '#ff5fa8', MT.cloth, 7);
  LOOP(b, NECK('maiB', [0, 1.62, .1], [0, 1, .15], 30, .02), .035, '#ff5fa8', MT.cloth, 7); { const q = ap.at(.55, .5), M = T(0, q[1], q[2] + .02, -.12); b.add(G.rbox(.46, .3, .05, .02, 1), M, '#ffd0e6', MT.cloth); b.add(G.heart(.12, .05), X(M, T(0, .0, .03)), '#ff5fa8', MT.gloss); } for (const s of [-1, 1]) for (const [y, a] of [[1.3, 1.1]]) { const h = SKINAT('maiB', [0, 1.62, -.4], [s * .1, .02, -1]); if (h) b.add(G.warp(G.sphere(12, 8), (x, y, z) => [x, y * (.45 + Math.abs(x) * .9), z]), T(s * .2, h.p[1], h.p[2] - .08, 0, 0, s * .3, .22, .17, .06), '#ff5fa8', MT.cloth); } }), maiT = sk('maiT', 0), maiL = sk('maiL', 0, b => TOES(b, [[0, -1.34, .5], [.16, -1.34, .43]], .085)), maiA = sk('maiA', 0);
const MAIF = { e: EYEAT('maiH', .04, .02, .55, .36, .17), lid: '#a870d0' }, maiH = sk('maiH', 3, b => { EYE3(b, ...MAIF.e, '#2a7a4a'); BLUSH(b, .3, -.04, .3); FLOWER(b, .27, .3, .08, .12, '#ff5fa8', '#ffd21f', 0, .9); FLOWER(b, .36, .17, -.04, .075, '#ffffff', '#ff8a2a', 0, 1.1); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) TUBE(b, [s * (.24 + k * .035), .25 - k * .02, .31 - k * .03], [s * (.31 + k * .06), .34 - k * .03, .36 - k * .03], .012, .004, '#2a1a3a', MT.gloss, 5); }), maiJ = sk('maiJ', 3, b => TONGUE(b, .05, .26, .11, .18));
CH_DINO.eggbeach = {
  name: 'Maia the Maiasaura', snd: 'coo', rad: 1.9,
  greet: ['Do you like the flower in my hair? The babies picked it for me!', 'Hello, sweetie! I\'m Maia. My name means "good mother lizard". I look after ALL the babies on this beach!', 'Welcome to Egg Beach! Shhh... the eggs are sleeping. Mostly.'],
  good: ['That\'s my clever Ranger!', 'Egg-cellent!', 'You make me so proud!', 'Wonderful!'], bad: ['Oh dear, not quite, sweetie.', 'Try again, little one!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, g = { ...HI, one: ++DGR }, B = BODYM = X(W, T(0, (act >= 0 ? bump(act) * .6 : 0) + bob(mv, .08), 0, 0, mv == null ? Math.sin(t * .5) * .2 : 0, 0, 1.1)), jug = act < 0 && mv == null && !o.baby;
    PS(B, maiB, null, g); PS(B, maiT, T(0, 1.52, -1.08, 0, Math.sin(t * 1.1) * .2, 0), g); LEGS(B, maiL, .54, 1.42, -.34, mv, 0, .5); for (const s of [-1, 1]) PS(B, maiA, T(s * .5, 1.86, .84, jug ? -.35 + Math.sin(t * 9.6 + (s > 0 ? 0 : 2)) * .16 : swing(mv, s > 0 ? 0 : Math.PI, .3), s * .2, 0));
    const H_ = X(B, T(0, 2.9, 1.5, -.18 + (jug ? Math.abs(Math.sin(t * 2.2)) * .2 : 0), Math.sin(t * 2.2) * .12, 0, o.baby ? 1.45 : 1.15)); PS(H_, maiH, null, g); PS(H_, maiJ, T(0, -.13, .22, .08 + chat('eggbeach', t) + (act >= 0 ? .2 * bump(act) : 0), 0, 0), g); LIDS(H_, MAIF, t, .5);
    if (!o.baby && mv == null) for (let k = 0; k < 3; k++) { const a = t * 3.2 + k * TAU / 3; E.draw([eggPropM, eggPropM2, eggPropM3][k], X(B, T(Math.cos(a) * .7, 1.4 + Math.abs(Math.sin(a)) * .9, 1.75, a * .3, a, 0, .8)), HI); }
  } };

/* ===================== Rexy the T-Rex (T-Rex Volcano): tiny arms, BIG feelings ===================== */
const rexB = sk('rexB', 0), rexSpk = mk(b => { for (let k = 0; k < 7; k++) CONE(b, [0, 3.98 - k * .2, .62 - k * .29], [0, 4.22 - k * .2, .4 - k * .31], .13, '#38803a', MT.skin, 8); }), rexT = sk('rexT', 0, b => { for (let k = 0; k < 7; k++) CONE(b, [0, .56 - k * .02 - (k > 2 ? (k - 2) * .02 : 0) + (k > 4 ? (k - 4) * .12 : 0), -.1 - k * .4], [0, .8 - k * .05 + (k > 4 ? (k - 4) * .12 : 0), -.32 - k * .4], .12 - k * .011, '#38803a', MT.skin, 8); }), rexL = sk('rexL', 0, b => CLAWS(b, [[0, -1.9, .62], [.23, -1.9, .53, .03]], .07));
const rexCape = mk(b => { const A = [0, 3.5, .86], Z = [0, 2.36, -1.2], ax = V.norm(V.sub(Z, A)), up = V.norm([0, -ax[2], ax[1]]), f = (u, v) => { const w = u < .5 ? lerp(2.5, 1.55, ease(u * 2)) : lerp(1.55, 1.15, u * 2 - 1), a = (v - .5) * 2 * w; return [V.mix(A, Z, u), add(mul(up, Math.cos(a)), [Math.sin(a), 0, 0]), .03 + u * .1 + Math.sin(v * 31) * .03 * u]; };
  const cp = FIT('rexB', f, 18, 30, .05, .04); b.add(cp, T(), '#e8332a', MT.cloth, { top: '#c81f28' }); const E_ = [...Array.from({ length: 19 }, (_, k) => cp.at(k / 18, 0)), ...Array.from({ length: 30 }, (_, k) => cp.at(1, (k + 1) / 30)), ...Array.from({ length: 18 }, (_, k) => cp.at(1 - (k + 1) / 18, 1))]; PIPE(b, E_, .05, '#ffd21f', MT.metal, 7); for (const [u, v] of [[.45, .3], [.45, .7], [.62, .5], [.78, .27], [.78, .73], [.3, .5], [.92, .5]]) { const q = cp.at(u, v), n = V.norm(V.cross(V.sub(cp.at(u, v + .03), q), V.sub(cp.at(u + .03, v), q))), s = n[1] < 0 ? -1 : 1; b.add(starGeo(.13, .06, .04), basis(V.mad(q, n, .03 * s), mul(ax, -1), mul(n, s)), '#ffd21f', MT.metal); }
  const R = NECK('rexB', [0, 3.52, .9], [0, .62, .78], 26, .03); LOOP(b, R, .13, '#ffffff', MT.fur, 12); R.forEach((q, k) => { if (k % 2) EL(b, q[0] * 1.1, q[1] + .09, q[2] + .09 * Math.sign(q[2] - .9), .04, .05, .04, '#1a1a2a', MT.gloss); }); const h = SKINAT('rexB', [0, 3.45, .9], [0, -.25, 1]); EL(b, 0, h.p[1], h.p[2] + .12, .15, .15, .08, '#ffd21f', MT.metal); EL(b, 0, h.p[1], h.p[2] + .18, .09, .09, .06, '#ff3b5a', MT.gloss); });
const rexCrown = mk(b => { b.add(G.lathe([[.36, 0], [.39, 0], [.42, .3], [.39, .3]], 28), T(), '#ffcf2a', MT.metal); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, c = Math.cos(a) * .41, s = Math.sin(a) * .41; CONE(b, [c, .26, s], [c * 1.08, .56, s * 1.08], .1, '#ffcf2a', MT.metal, 9); EL(b, c * 1.09, .58, s * 1.09, .05, .05, .05, k % 2 ? '#ff5fa8' : '#38b6ff', MT.gloss); EL(b, c * 1.02, .14, s * 1.02, .065, .075, .035, ['#e8332a', '#4fc84a', '#38b6ff', '#b47aff'][k % 4], MT.gloss, 0, -a + Math.PI / 2); } b.add(G.torus(.4, .035, 0, TAU, 28, 6), T(0, .02, 0, Math.PI / 2), '#ffe27a', MT.metal); });
const REXF = { e: EYEAT('rexH', .1, .1, .82, .36, .235), lid: '#4a9440' }, rexH = sk('rexH', 3, b => { EYE3(b, ...REXF.e, '#e8a02a'); BLUSH(b, .5, -.04, .34, .09); TEETH(b, 11, .33, -.14, .62, .17, .05, -1, 1.45, 1.25); }), rexJ = sk('rexJ', 3, b => { TEETH(b, 7, .29, .08, .5, .11, .042, 1, 1.2, 1.25); TONGUE(b, .1, .5, .2, .34); });
const rexArm = sk('rexA', 3, b => CLAWS(b, [[.085, -.32, .52, .01, -.05, .08]], .035));
CH_DINO.volcano = {
  name: 'Rexy the T-Rex', snd: 'roar', rad: 2.6,
  greet: ['Behold my royal crown and my royal cape! I am the king! ...The king with tiny arms.', 'ROOOOAR! ...Oh, sorry. Hello! I\'m Rexy. I\'m the king of the dinosaurs. The king with the tiniest arms.', 'ROAR! Did I scare you? No? Oh. Do you want to be friends instead?'],
  good: ['ROAR-SOME!', 'T-Rex-cellent!', 'King-sized correct!', 'Mega-roar!'], bad: ['Grrr... not quite. Try again!', 'Oops! Roar again!'],
  draw(W, t, act, o = {}) {
    const clap = o.mv == null ? ftr(t, 6, 2.2, 2) : -1, roar = act >= 0 ? act : -1, mv = o.mv, g = { ...HI, one: ++DGR }, r = roar >= 0 ? bump(roar) : 0;
    const B = BODYM = X(W, T(0, r * 1.0 + bob(mv, .12) + (mv == null ? Math.abs(Math.sin(t * 1.4)) * .03 : 0), 0, mv == null ? 0 : .06, mv == null ? Math.sin(t * .35) * .2 : 0, swing(mv, 0, .05), 1.15));
    PS(B, rexB, null, g); PS(B, rexT, T(0, 2.2, -1.25, -.05 + r * .2, Math.sin(t * 1.2) * .2 + swing(mv, 1, .12), 0), g); LEGS(B, rexL, .72, 2.0, -.15, mv, 0, .55); PS(B, o.baby ? rexSpk : rexCape);
    const H_ = X(B, T(0, 4.3, 1.45, .06 - r * .55 + Math.sin(t * 1.6) * .05, Math.sin(t * .9) * .25, 0, o.baby ? 1.3 : 1.08)); PS(H_, rexH, null, g); PS(H_, rexJ, T(0, -.24, .1, .16 + chat('volcano', t) + r * .55, 0, 0), g); LIDS(H_, REXF, t, .7, r * .5); if (!o.baby) PS(H_, rexCrown, T(0, .52, -.1, -.12));
    for (const s of [-1, 1]) { const reach = clap >= 0 ? Math.sin(clap * Math.PI * 6) * .35 : Math.sin(t * 3 + s) * .1; PS(B, rexArm, T(s * .55, 2.95, 1.12, -.3 - Math.abs(reach), s * .12, -s * reach, 1.3)); }
  } };

/* ===================== Rapto the Velociraptor (Raptor Canyon): a show-off who does cartwheels ===================== */
const PLUME = (b, M, l, w, c, c2) => { b.add(G.sheet((u, v) => { const q = Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * .97 + .03), .72)), .62) * w; return [(v - .5) * 2 * q, u * l, -.18 * u * u * l + Math.abs(v - .5) * .3 * q]; }, 7, 4, .012), M, c, MT.leaf, { top: c2, s: 0 }); TUBE(b, M4.pt(M, [0, 0, .01]).slice(0, 3), M4.pt(M, [0, l * .9, -.14 * l]).slice(0, 3), .012, .005, '#ffffff', MT.soft, 5); };
const rapB = sk('rapB', 3, b => { LOOP(b, NECK('rapB', [0, 1.58, .66], [0, .8, .42], 24, .015), .032, '#ffd21f', MT.metal); { const h = SKINAT('rapB', [0, 1.42, .55], [0, 0, 1]), M = T(0, h.p[1] - .03, h.p[2] + .02, -.2); b.add(G.cyl(.1, .1, .03, 20), X(M, T(0, 0, 0, Math.PI / 2)), '#ffd21f', MT.metal); b.add(starGeo(.07, .034, .03), X(M, T(0, 0, .015)), '#ff5fa8', MT.gloss); } }), rapT = sk('rapT', 3, b => { for (let k = 0; k < 5; k++) for (const s of k ? [-1, 1] : [1]) PLUME(b, T(0, .1 - k * .012, -1.4 - (k % 3) * .05, -Math.PI / 2 - .1, s * k * .3, 0), .95 - k * .09, .15, k % 2 ? '#ffd21f' : '#ff5fa8', k % 2 ? '#fff0a0' : '#ffb0d4'); }), rapL = sk('rapL', 3, b => { CLAWS(b, [[0, -1.0, .3, 0, -.02, .08], [.12, -1.0, .24, .02, -.02, .07]], .035); b.add(G.torus(.08, .024, 0, Math.PI * .9, 10, 6), T(-.07, -.94, .16, 0, Math.PI / 2, .4), '#fff3dc', MT.gloss); });
const rapA = sk('rapA', 3, b => { CLAWS(b, [[.04, -.26, .5, .02, -.05, .07]], .025); for (let k = 0; k < 6; k++) PLUME(b, T(.03, -.05 - k * .04, .0 + k * .085, -2.55 - k * .09, 0, 0), .52 - k * .045, .095, ['#ffd21f', '#ff5fa8', '#38d6ff'][k % 3], '#ffffff'); }), RAPF = { e: EYEAT('rapH', .04, .06, .82, .35, .125), lid: '#2f6cc8' };
const rapH = sk('rapH', 3, b => { EYE3(b, ...RAPF.e, '#ff8a1f'); GLASSES(b, 'rapH', RAPF, { col: '#ff5fa8', side: .21, back: -.12 }); for (let k = 0; k < 6; k++) PLUME(b, X(T(0, .17 - k * .015, .04 - k * .06, -.35 - k * .27, 0, 0), T(0, 0, 0, 0, k % 2 ? 1.15 : -1.15, 0)), .6 - k * .03, .13, k % 2 ? '#ffd21f' : '#ff5fa8', k % 2 ? '#fff0a0' : '#ffb0d4'); TEETH(b, 7, .085, -.07, .38, .045, .018, -1, 1.2, 2); }), rapJ = sk('rapJ', 3, b => TONGUE(b, .05, .26, .045, .16)), rapLens = mk(b => GLASSES(b, 'rapH', RAPF, { lens: '#1a1a3a', only: 1 }));
CH_DINO.canyon = {
  name: 'Rapto the Velociraptor', snd: 'squawk', rad: 1.3,
  greet: ['Skree! Check out my shades and my golden chain. I\'m the coolest raptor in the canyon!', 'Skree! I\'m Rapto! Did you know raptors had FEATHERS? Look at my fabulous feathers!', 'Skree-skree! Watch this! *cartwheel* ...Ta-daaa!'],
  good: ['Fabulous!', 'Feather-tastic!', 'Skree-mendous!', 'Claw-some!'], bad: ['Skree! Not quite!', 'Nope! Show me again!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, cw = act >= 0 ? act : mv == null ? ftr(t, 7, 1.1, 4) : -1, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, bump(cw) * (o.ride ? .8 : 1.6) + bob(mv, .08), 0, 0, mv == null ? Math.sin(t * .8) * .25 : 0, cw >= 0 && !o.ride ? TAU * ease(cw) : 0, 1.25));
    PS(B, rapB, null, g); PS(B, rapT, T(0, 1.2, -.56, Math.sin(t * 1.7) * .05, Math.sin(t * 2.1) * .28, 0), g); LEGS(B, rapL, .21, 1.08, 0, mv, 0, .8); for (const s of [-1, 1]) PS(B, rapA, T(s * .25, 1.24, .46, cw >= 0 ? -1.2 : swing(mv, s > 0 ? 0 : Math.PI, .4), s * .3, s * (cw >= 0 ? .9 : .12)));
    const H_ = X(B, T(0, 1.98, .82, Math.sin(t * 2.6) * .1, Math.sin(t * 1.2) * .4, 0, o.baby ? 1.5 : 1.15)); PS(H_, rapH, null, g); PS(H_, rapJ, T(0, -.08, .1, .12 + chat('canyon', t) + (act >= 0 ? .3 * bump(act) : 0), 0, 0), g); LIDS(H_, RAPF, t, .33); PS(H_, rapLens, null, { alpha: .6, noSh: true }); GLINT(H_, -.25, .18, .28, t, 1);
  } };

/* ===================== Bella the Brachiosaurus (Long Neck Lake): the tallest friend, with the biggest sneeze ===================== */
const braB = sk('braB'), braT = sk('braT'), braF = sk('braF', 3, b => TOES(b, [[0, -2.72, .66], [.27, -2.72, .56]], .13)), braL = sk('braL', 3, b => TOES(b, [[0, -2.36, .68], [.27, -2.36, .58]], .13)), braN = sk('braN', 3, b => BEADS(b, NECK('braN', [0, .55, .16], [0, 1, .3], 24, .03), .11)), braM = sk('braM');
const BRAF = { e: EYEAT('braH', .05, .05, .62, .32, .175), lid: '#5aaada' }, braH = sk('braH', 3, b => { EYE3(b, ...BRAF.e, '#3a7a2a'); BLUSH(b, .36, -.06, .38); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) TUBE(b, [s * (.27 + k * .035), .26 - k * .02, .4 - k * .03], [s * (.34 + k * .06), .35 - k * .03, .45 - k * .03], .012, .004, '#1a1a2a', MT.gloss, 5); });
const braHat = mk(b => { b.add(G.lathe([[0, .0], [.4, .0], [.82, -.06], [.84, -.03], [.42, .06], [.39, .12], [.36, .3], [.24, .4], [0, .42]], 30), T(), '#ffb6d8', MT.cloth); b.add(G.cyl(.405, .39, .1, 26), T(0, .11, 0), '#ff5fa8', MT.cloth); for (const s of [-1, 1]) b.add(G.warp(G.sphere(12, 8), (x, y, z) => [x, y * (.4 + Math.abs(x)), z]), T(-.3 + s * .13, .17, -.27, 0, .8, 0, .15, .13, .05), '#ff5fa8', MT.cloth); EL(b, -.3, .17, -.29, .06, .06, .05, '#e8408f', MT.cloth); });
const braShades = mk(b => GLASSES(b, 'braH', BRAF, { col: '#ffffff', shape: 'heart', side: .36, back: -.1, k: 1.25 })), braLens = mk(b => GLASSES(b, 'braH', BRAF, { lens: '#ff5fa8', shape: 'heart', only: 1, k: 1.25 }));
CH_DINO.lake = {
  name: 'Bella the Brachiosaurus', snd: 'whale', rad: 3,
  greet: ['My new sun hat is SO big, even the birds park on it! And look, heart sunglasses!', 'Mmmwoooo! Hello down there! I\'m Bella. Sorry, I can\'t hear you, you\'re SO small! Come closer!', 'Hello, little Ranger! I can see the whole island from up here!'],
  good: ['Sky-high correct!', 'Long-neck-tastic!', 'Mmmwoo-nderful!', 'Tall-ented!'], bad: ['Not quite, little one!', 'Hmm, stretch your brain and try again!'],
  draw(W, t, act, o = {}) {
    const dip = act >= 0 ? bump(act) : 0, sn = o.mv == null ? ftr(t, 9, 1.4, 5) : -1, jolt = sn > .6 ? bump((sn - .6) / .4) : 0, mv = o.mv, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, bob(mv, .1), 0, 0, mv == null ? Math.sin(t * .25) * .12 : 0, swing(mv, 0, .03)));
    PS(B, braB, null, g); PS(B, braT, T(0, 2.95, -1.75, 0, Math.sin(t * .8) * .2, 0), g); LEGS(B, braF, .82, 2.88, 1.2, mv, Math.PI, .32); LEGS(B, braL, .8, 2.52, -1.05, mv, 0, .32);
    const a = .3 + dip * .75 - jolt * .22 + Math.sin(t * .7) * .04, k = o.baby ? .62 : 1, N = X(B, T(0, 3.85, 1.75, a, Math.sin(t * .5) * .22, 0, k)); PS(N, braN, null, g); const N2 = X(N, T(0, 2.85, .58, -.12 - a * .35 + Math.sin(t * .7 + .6) * .05, Math.sin(t * .5 + .5) * .15, 0)); PS(N2, braM, null, g);
    const H_ = X(N2, T(0, 2.98, .55, .18 - a * .35 + jolt * .3, Math.sin(t * 1.1) * .2, 0, o.baby ? 2.1 : 1.6)); PS(H_, braH, null, g); LIDS(H_, BRAF, t, .2, jolt); if (!o.baby) { PS(H_, braHat, T(0, .52, -.06, -.24, 0, 0, .9)); PS(H_, braShades); PS(H_, braLens, null, { alpha: .38, noSh: true }); }
    if (jolt > .1) for (let k = 0; k < 8; k++) { const u = (sn - .6) / .4; E.draw(leafPuffM, X(H_, T(Math.sin(k * 2) * u * 2, Math.cos(k * 3) * u * 1.2, .8 + u * 3.4, k, k * 2, 0, 1.2)), { ...HI, alpha: 1 - u * .7 }); }
  } };

/* ===================== Trixie the Triceratops (Three Horn Plains): plays ring toss with her horns ===================== */
const triB = sk('triB'), triT = sk('triT'), triL = sk('triL', 3, b => TOES(b, [[0, -1.4, .5], [.19, -1.4, .43]], .095)), triF = sk('triF', 3, b => TOES(b, [[0, -1.27, .47], [.18, -1.27, .41]], .09)), triV = sk('triV', 3, b => { for (let k = 0; k < 15; k++) { const a = Math.PI * (-.12 + k / 14 * 1.24); EL(b, Math.cos(a) * 1.0, .5 + Math.sin(a) * .86, .02, .15, .15, .11, k % 2 ? '#ffd84a' : '#ffc02e', MT.gloss, 0, 0, a); } }, MT.gloss), triK = sk('triK', 3, null, MT.gloss);
const TRIF = { e: EYEAT('triH', .02, .15, .72, .3, .185), lid: '#f0ac42' }, triH = sk('triH', 3, b => { EYE3(b, ...TRIF.e, '#2a7a4a'); BLUSH(b, .48, -.08, .42); });
const partyHat = (b, P, h = .62) => { b.add(G.cyl(.23, .012, h, 22), X(P, T(0, h / 2, 0)), '#38b6ff', MT.cloth); for (let k = 0; k < 3; k++) b.add(G.torus(.2 - k * .058, .024, 0, TAU, 20, 6), X(P, T(0, .07 + k * .16, 0, Math.PI / 2)), '#ffd21f', MT.cloth); for (let k = 0; k < 9; k++) { const u = .1 + k * .045, r = .23 * (1 - u / h) + .01; b.add(SPHs, X(P, T(Math.cos(k * 2.4) * r, u, Math.sin(k * 2.4) * r, 0, 0, 0, .026)), k % 2 ? '#ffffff' : '#ff5fa8', MT.gloss); } b.add(G.blob(3, .2, 12, 8), X(P, T(0, h + .02, 0, 0, 0, 0, .09)), '#ff5fa8', MT.fur); };
const triHat = mk(b => partyHat(b, T())), tossRingM = mk(b => b.add(G.torus(.3, .07, 0, TAU, 26, 10), T(), '#38b6ff', MT.gloss));
CH_DINO.plains = {
  name: 'Trixie the Triceratops', snd: 'moo', rad: 2,
  greet: ['It\'s a party! I wear my party hat every day, because every day is a party!', 'Hrrumph! Hi there! I\'m Trixie. Three horns, one frill, and a LOT of flowers!', 'Hello, Ranger! Want to see a trick? *toss* ...Ha! Right on my horn!'],
  good: ['Horn-tastic!', 'Three cheers!', 'Tri-umphant!', 'Frill-iant!'], bad: ['Hrrumph, not quite!', 'Try again, buddy!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, tr = mv == null && !o.baby ? ftr(t, 5, 2, 1) : -1, g = { ...HI, one: ++DGR }, B = BODYM = X(W, T(0, (act >= 0 ? bump(act) : 0) + bob(mv, .07), 0, 0, mv == null ? Math.sin(t * .4) * .2 : 0, swing(mv, 0, .04), 1.15)), nod = tr > .8 ? -bump((tr - .8) / .2) * .3 : 0;
    PS(B, triB, null, g); PS(B, triT, T(0, 1.55, -1.28, 0, Math.sin(t * 1.5) * .25, 0), g); LEGS(B, triL, .62, 1.52, -.68, mv, 0, .42); LEGS(B, triF, .6, 1.38, .84, mv, Math.PI, .42);
    const H_ = X(B, T(0, 1.82, 1.5, -.1 + nod + Math.sin(t * 1.5) * .05, Math.sin(t * .8) * .2, 0, o.baby ? 1.3 : 1.05)), k = o.baby ? .55 : 1; PS(H_, triV, T(0, .12, -.22, -.42, 0, 0, o.baby ? .8 : 1)); PS(H_, triH, null, g); PS(H_, triK, T(0, (1 - k) * .3, (1 - k) * .4, 0, 0, 0, 1, k, k)); LIDS(H_, TRIF, t, .85); if (!o.baby) PS(H_, triHat, T(.02, .46, .16, .12, 0, -.12));
    if (tr >= 0) { const y = tr < .8 ? 2 + Math.sin(tr / .8 * Math.PI) * 2.5 : 2.75, z = tr < .8 ? 2.6 : 2.32; E.draw(tossRingM, X(B, T(.38, y, z, Math.PI / 2 - tr * 6, 0, 0)), HI); }
  } };

/* ===================== Spike the Spinosaurus (Spino Swamp): fishes all day; his sail blushes when he catches one ===================== */
const spiB = sk('spiB', 0, b => { const V_ = '#ff8a2a'; for (const s of [-1, 1]) { const vs = FIT('spiB', (u, v) => { const a = s * lerp(.2 + u * .12, 2.25, v); return [[0, lerp(2.92, 1.5, u), lerp(.62, .0, u)], [Math.sin(a), -.12, Math.cos(a)], .015 + u * .05]; }, 14, 14, .035, .04); b.add(vs, T(), V_, MT.cloth); PIPE(b, [...Array.from({ length: 13 }, (_, k) => vs.at(k / 12, 0)), ...Array.from({ length: 12 }, (_, k) => vs.at(1, (k + 1) / 12))], .035, '#ffd21f', MT.cloth, 7);
  for (const u of [.42, .72]) { const q = vs.at(u, .2), n = V.norm(V.cross(V.sub(vs.at(u, .24), q), V.sub(vs.at(u + .04, .2), q))), z = n[2] < 0 ? -1 : 1, M = basis(V.mad(q, n, .02 * z), V.norm(V.sub(vs.at(u - .05, .2), q)), mul(n, z)); b.add(G.rbox(.3, .24, .08, .03, 1), M, '#e8651f', MT.cloth); b.add(G.rbox(.32, .09, .1, .025, 1), X(M, T(0, .1, 0)), '#f07a2a', MT.cloth); EL(b, ...M4.pt(M, [0, .08, .055]).slice(0, 3), .03, .03, .02, '#ffd21f', MT.gloss); } } }), spiT = sk('spiT', 0), spiL = sk('spiL', 0, b => CLAWS(b, [[0, -1.66, .58], [.2, -1.66, .48, .03]], .06)), spiA = sk('spiA', 3, b => CLAWS(b, [[0, -.5, .62, 0, -.04, .08], [.1, -.5, .6, .02, -.04, .07]], .035)), spiSail = sk('spiS', 3, null, MT.soft);
const SPIF = { e: EYEAT('spiH', .06, .06, .78, .36, .185), lid: '#3f9282' }, spiH = sk('spiH', 3, b => { EYE3(b, ...SPIF.e, '#ffb02e'); BLUSH(b, .36, -.06, .3); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) CONE(b, [s * .15, -.14, .5 + k * .135], [s * .155, -.25 - (k % 2) * .03, .51 + k * .135], .03, '#fffaf0', MT.gloss, 7); }), spiJ = sk('spiJ', 3, b => { TONGUE(b, .09, .6, .08, .4); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) CONE(b, [s * .12, .07, .45 + k * .125], [s * .125, .16, .46 + k * .125], .025, '#fffaf0', MT.gloss, 7); });
const spiHat = mk(b => { b.add(G.lathe([[0, .3], [.33, .3], [.4, .06], [.62, -.1], [.63, -.07], [.43, .1], [.36, .34], [.2, .38], [0, .39]], 28), T(), '#ffd21f', MT.cloth); b.add(G.cyl(.415, .39, .08, 26), T(0, .11, 0), '#3a6a3a', MT.cloth); EL(b, .32, .2, .26, .09, .05, .15, '#ff5fa8', MT.gloss); CONE(b, [.32, .2, .13], [.32, .27, .01], .06, '#ff5fa8', MT.gloss, 6); });
const spiRod = mk(b => { TUBE(b, [0, 0, 0], [0, 2.2, 2.2], .05, .02, '#a06a34', MT.wood); TUBE(b, [0, 2.2, 2.2], [0, -.6, 3.2], .006, .006, '#ffffff', MT.gloss, 4); EL(b, 0, -.6, 3.2, .1, .1, .1, '#e8332a', MT.gloss); EL(b, 0, -.54, 3.2, .102, .05, .102, '#ffffff', MT.gloss); b.add(G.cyl(.12, .12, .1, 14), T(.09, .35, .35, 0, 0, Math.PI / 2), '#4a5a7a', MT.metal); });
CH_DINO.swamp = {
  name: 'Spike the Spinosaurus', snd: 'roar', rad: 2.4,
  greet: ['Sunglasses on, life vest on... Captain Spike is ready to fish!', 'Splish splash! I\'m Spike! I\'m the longest meat-eating dinosaur ever. But I only eat FISH. Yum!', 'Shhh! You\'ll scare the fish! ...Oh, hello! Want to go fishing?'],
  good: ['Fin-tastic!', 'Splash-tacular!', 'O-fish-ally correct!', 'What a catch!'], bad: ['Glub, not quite!', 'Swim back and try again!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, catchT = act >= 0 ? act : mv == null ? ftr(t, 8, 1.6, 3) : -1, pulse = catchT < 0 ? 0 : bump(catchT), g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, pulse * .3 + bob(mv, .1), 0, 0, mv == null ? Math.sin(t * .3) * .2 : 0, swing(mv, 0, .04), 1.1));
    PS(B, spiB, null, g); PS(B, spiT, T(0, 2.05, -1.15, 0, Math.sin(t * 1.1) * .22, 0), g); PS(B, spiSail, T(0, 2.62, -.18, -.12, 0, 0), { ...HI, tint: [1 + pulse * .4, 1 - pulse * .3, 1 + pulse * .6] }); LEGS(B, spiL, .58, 1.75, -.12, mv, 0, .5);
    const H_ = X(B, T(0, 3.72, 1.42, .05 + Math.sin(t * 1.2) * .05, Math.sin(t * .7) * .3, 0, o.baby ? 1.3 : 1.05)); PS(H_, spiH, null, g); PS(H_, spiJ, T(0, -.2, .12, .1 + chat('swamp', t, .16) + pulse * .2, 0, 0), g); LIDS(H_, SPIF, t, .4); if (!o.baby) { PS(H_, spiHat, T(0, .36, -.06, -.16)); }
    for (const s of [-1, 1]) PS(B, spiA, T(s * .52, 2.5, .88, s > 0 && !o.baby ? -.35 - pulse * .5 : swing(mv, s > 0 ? 0 : Math.PI, .3), s * .15, 0)); if (!o.baby && mv == null) PS(B, spiRod, T(.6, 2.12, 1.45, catchT >= 0 ? -pulse * .7 : Math.sin(t * 2) * .03, 0, 0));
    if (catchT >= 0 && !o.baby && mv == null) { const a = -pulse * .7, y = -.6 * Math.cos(a) + 3.2 * -Math.sin(a), z = 3.2 * Math.cos(a) - .6 * Math.sin(a); E.draw(FISHM(), X(B, T(.6, 2.0 + y, 1.45 + z, 1.2, 0, Math.sin(t * 24) * .4, 1.1)), HI); }
  } };
const FISHM = () => once('fishcatch', b => { b.add(G.warp(SPH, (x, y, z) => [x * (1 - .4 * Math.max(0, -z)), y, z]), T(0, 0, 0, 0, 0, 0, .13, .2, .36), '#5ab0ee', MT.gloss, { top: '#8fd4ff' }); b.add(G.slab([[-.16, -.18], [.02, 0], [-.16, .18], [-.26, .2], [-.2, 0], [-.26, -.2]], .04, .01), T(0, 0, -.28, 0, -Math.PI / 2, 0), '#ff9438', MT.gloss); for (const s of [-1, 1]) { EL(b, s * .1, .05, .2, .05, .05, .05, '#ffffff', MT.gloss); EL(b, s * .13, .05, .22, .028, .03, .028, '#111122', MT.gloss); } });

/* ===================== Petra the Pteranodon (Pterosaur Peaks): loses her sun hat every time she takes off ===================== */
const ptB = sk('ptB', 3, b => { LOOP(b, NECK('ptB', [0, 2.14, .3], [0, .75, .6], 20, .02), .07, '#e8332a', MT.cloth); b.add(G.sheet((u, v) => [-.08 - u * .16 + (v - .5) * .24, 2.08 - u * .16 + Math.sin(u * 5) * .06, .12 - u * .95], 10, 3, .02), T(), '#e8332a', MT.cloth, { s: .12 }); }), ptL = sk('ptL', 3, b => CLAWS(b, [[0, -1.2, .3, 0, -.02, .08], [.12, -1.2, .23, .02, -.02, .07]], .035));
const ptWing = mk(b => { // arm bones with a big skin sail, a scalloped edge and three little fingers
  PIPE(b, [[0, 0, .1], [.6, .07, .22], [1.25, .1, .2], [2.1, .06, .1], [3.0, 0, -.12]], u => .1 - u * .075, '#ff9a5a', MT.skin, 9); b.add(G.sheet((u, v) => { const x = u * 2.95, lead = .1 + Math.sin(Math.min(1, u * 1.1) * 2.6) * .12 - u * u * .2, chord = (1 - Math.pow(u, 1.6)) * 1.3 + .05, sc = .1 * Math.abs(Math.sin(u * Math.PI * 4)) * (1 - u * .6); return [x, .03 - Math.sin(v * Math.PI) * .09 * (1 - u) + Math.sin(u * Math.PI) * .04, lead - v * (chord - sc * v)]; }, 24, 8, .025), T(), '#ffcf7a', MT.soft, { top: '#ffe2a8' });
  for (let k = 1; k < 4; k++) PIPE(b, [[k * .72, .05, .18], [k * .72 + .04, .0, -.3 + k * .1], [k * .72 + .1, -.02, -.95 + k * .27]], u => .025 - u * .015, '#ff9a5a', MT.skin, 6); for (const q of [-.09, 0, .09]) CONE(b, [1.25 + q, .12, .28], [1.27 + q * 1.4, .1, .46], .035, '#fff3dc', MT.gloss, 7); });
const PTF = { e: EYEAT('ptH', .03, .02, .62, .3, .14), lid: '#f08c50' }, ptH = sk('ptH', 3, b => { EYE3(b, ...PTF.e, '#2a7a9a'); BLUSH(b, .25, -.05, .18, .05); for (const s of [-1, 1]) { b.add(G.cyl(.1, .09, .07, 18), T(s * .11, .26, .1, .9, 0, s * -.15), '#8a5a2a', MT.metal); EL(b, s * .115, .285, .135, .078, .02, .078, '#9fe0ff', MT.gloss, .9); } b.add(G.torus(.265, .03, 0, TAU, 24, 6), T(0, .17, -.01, Math.PI / 2 - .3, 0, 0), '#6a3a1a', MT.cloth); }), ptJ = sk('ptJ', 3, b => TONGUE(b, .05, .35, .05, .28));
const sunHatM = mk(b => { b.add(G.lathe([[0, .0], [.3, .0], [.56, -.04], [.57, -.015], [.31, .04], [.3, .12], [.24, .22], [0, .25]], 26), T(), '#ffe08a', MT.cloth); b.add(G.cyl(.315, .305, .07, 24), T(0, .075, 0), '#38b6ff', MT.cloth); FLOWER(b, .28, .1, .16, .06, '#ff5fa8', '#ffd21f', 0, 1); });
CH_DINO.cliffs = {
  name: 'Petra the Pteranodon', snd: 'squawk', rad: 1.6,
  greet: ['Goggles ready, scarf ready... Kraa! Pilot Petra is ready for take-off!', 'Kraa-kraa! I\'m Petra! Fun fact: I\'m NOT a dinosaur, I\'m a flying reptile. But we\'re cousins!', 'Kraa! Hello, Ranger! Hold on to your hat up here. I never can!'],
  good: ['Sky-high!', 'Wing-credible!', 'Kraa-zy good!', 'Soaring!'], bad: ['Kraa! Not quite!', 'Flap back and try again!'],
  draw(W, t, act, o = {}) {
    const fly = act >= 0 && !o.ride ? act : o.mv == null && !o.baby && !o.ride ? ftr(t, 9, 2.6, 2) : -1, up = fly < 0 ? 0 : bump(fly) * 2.5, air = o.fly, flap = air ? Math.sin(t * 5) * .4 + .1 : fly >= 0 ? Math.sin(t * 14) * .9 : Math.sin(t * 1.2) * .06 + .5, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, up + bob(o.mv, .06), 0, air ? 1.05 : 0, air ? 0 : Math.sin(t * .5) * .3 + (fly >= 0 ? fly * TAU : 0), 0, 1.2));
    PS(B, ptB, null, g); for (const s of [-1, 1]) { PS(X(X(B, T(s * .24, 1.92, .0, 0, s < 0 ? Math.PI : 0, 0, 1, 1, s < 0 ? -1 : 1)), T(0, 0, 0, 0, air ? -flap : .18, air ? .06 : flap)), ptWing, T(0, 0, 0, -1.42, 0, 0)); PS(B, ptL, T(s * .17, 1.26, 0, air ? 1.2 : swing(o.mv, s > 0 ? 0 : Math.PI, .5), s * .1, 0)); }
    const H_ = X(B, T(0, 2.52, .56, (air ? -.95 : 0) + Math.sin(t * 1.6) * .1, Math.sin(t * .9) * .4, 0, o.baby ? 1.5 : 1.15)); PS(H_, ptH, null, g); PS(H_, ptJ, T(0, -.07, .14, .05 + chat('cliffs', t, .18) + (fly >= 0 ? .1 : 0), 0, 0), g); LIDS(H_, PTF, t, .6);
    if (!o.baby && !air) { const h = fly >= 0 ? Math.min(1, fly * 2.5) : 0; E.draw(sunHatM, X(B, T(h * 1.4, 2.83 + h * (1 - h) * 3 - h * 2.4 + (fly >= 0 ? -up / 1.2 * h : 0), .5 - h * .8, h * 2 - .1, h * 4, 0)), HI); }
  } };

/* ===================== Shelly the Archelon (Turtle Bay): a giant sea turtle who naps inside her shell ===================== */
const shB = sk('shB', 3, b => { const sy = (x, z) => SKINAT('shB', [x, .9, z], [0, 1, 0])?.p[1] ?? 1, tile = (x, z, r) => { const h = SKINAT('shB', [x * .6, .8, z * .6], V.norm([x * .4, 1.05 - .35 * Math.hypot(x, z) / 1.5, z * .4])), M = basis(V.mad(h.p, h.n, -.05), h.n, [0, 0, 1]); b.add(G.lathe([[r, -.03], [r * .97, .05], [r * .82, .13], [r * .5, .165], [0, .17]], 6), M, '#5cb887', MT.gloss, { top: '#8fe0ae' }); b.add(G.lathe([[r * .5, .15], [r * .4, .19], [0, .195]], 6), M, '#b8f0c8', MT.gloss); };
  tile(0, 0, .46); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .52; tile(Math.cos(a) * .82, Math.sin(a) * .95, .4); } for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; tile(Math.cos(a) * 1.28, Math.sin(a) * 1.52, .3); } for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; EL(b, Math.cos(a) * 1.62, .86, Math.sin(a) * 1.92, .19, .12, .24, '#6abf92', MT.gloss, 0, -a); }
  const D = X(T(.62, sy(.62, -.4) + .02, -.4), T(0, 0, 0, 0, -.3, 0)), A = (g, m, c, q = MT.gloss) => b.add(g, X(D, m), c, q); A(SPH, T(0, .15, 0, 0, 0, 0, .23, .18, .3), '#ffd83a'); A(SPHm, T(0, .42, .17, 0, 0, 0, .165), '#ffd83a'); A(G.lathe([[.08, 0], [.1, .05], [.06, .14], [0, .15]], 12), T(0, .39, .3, Math.PI / 2, 0, 0, 1, 1, .5), '#ff8a2a'); for (const s of [-1, 1]) { A(SPHs, T(s * .08, .47, .29, 0, 0, 0, .032, .042, .02), '#1a1a2a'); A(SPHm, T(s * .19, .18, -.02, 0, 0, s * .4, .07, .11, .17), '#ffc92a'); } A(G.cyl(.09, .01, .2, 8), T(0, .26, -.32, -.9), '#ffd83a'); });
const shF = sk('shF'), shR = sk('shR'), SHF = { e: EYEAT('shH', .03, .05, .6, .34, .175), lid: '#74b494' }, shH = sk('shH', 3, b => { EYE3(b, ...SHF.e, '#2a5a3a'); BLUSH(b, .38, -.07, .32); GLASSES(b, 'shH', SHF, { col: '#ff5fa8', side: .4, back: -.1, k: 1.32 }); b.add(G.lathe([[0, .0], [.33, .0], [.6, -.1], [.61, -.07], [.35, .05], [.33, .28], [.24, .34], [0, .36]], 26), T(.03, .34, -.06, -.12, 0, -.12), '#ffffff', MT.cloth); b.add(G.cyl(.345, .335, .1, 24), T(.045, .42, -.07, -.12, 0, -.12), '#3a7ad8', MT.cloth); });
CH_DINO.bay = {
  name: 'Shelly the Archelon', snd: 'gulp', rad: 2.4,
  greet: ['Zzz... Oh! Meet Quacky, my rubber duck. He sits on my shell all day.', 'Bloop! Hello! I\'m Shelly, a giant sea turtle as big as a car! I\'m just sunbathing. Zzz...', 'Oh! A visitor! Sorry, I was napping inside my shell again.'],
  good: ['Shell-ebrate!', 'Shell-tastic!', 'Turtle-y awesome!', 'Bloop bloop, correct!'], bad: ['Slow down and try again!', 'Not quite, bloop!'],
  draw(W, t, act, o = {}) {
    const nap = o.mv == null && act < 0 ? ftr(t, 10, 3, 4) : -1, hide = nap >= 0 ? bump(nap) : 0, mv = o.mv, sw = mv == null ? Math.sin(t * 1.3) * .12 : Math.sin(mv) * .6;
    const B = BODYM = X(W, T(0, (act >= 0 ? bump(act) * .8 : 0) - hide * .12, 0, 0, act >= 0 ? act * TAU : mv == null ? Math.sin(t * .3) * .2 : 0, 0));
    PS(B, shB); for (const s of [-1, 1]) { PS(B, shF, T(s * (1.1 - hide * .3), .72, 1.05, 0, (s < 0 ? Math.PI : 0) - s * (.25 + sw) , s * .12, 1, 1, s < 0 ? -1 : 1)); PS(B, shR, T(s * (1.0 - hide * .3), .66, -1.2, 0, (s < 0 ? Math.PI : 0) + s * sw * .5, s * .1, 1, 1, s < 0 ? -1 : 1)); }
    const H_ = X(B, T(0, 1.12 - hide * .1, 2.12 - hide * .85, Math.sin(t * .9) * .08, Math.sin(t * .6) * .3 * (1 - hide), 0, (1.15 - hide * .3) * (o.baby ? 1.3 : 1))); PS(H_, shH); LIDS(H_, SHF, t, .75, hide > .2 ? 1 : 0);
  } };

/* ===================== Tank the Ankylosaurus (Boulder Garden): drums on rocks with his tail club ===================== */
const STUD = (b, p, n, r, h, c = '#e2d2a6') => b.add(G.lathe([[r, -.03], [r * .86, h * .3], [r * .5, h * .75], [r * .12, h], [0, h]], 10), basis(p, n, [0, 0, 1]), c, MT.gloss, { top: '#fff3d0' });
const ankB = sk('ankB', 0, b => { for (let i = -2; i <= 2; i++) for (let j = -4; j <= 4; j++) { const x = i * .4 + (j % 2 ? .1 : -.1) * (i ? 1 : 0), z = j * .33 - .05, q = 1 - (x / 1.16) ** 2 - ((z + .12) / 1.42) ** 2; if (q < .08) continue; const h = SKINAT('ankB', [x * .7, 1.0, z * .8], V.norm([x * .5, 1, z * .25])); if (h) STUD(b, V.mad(h.p, h.n, -.02), h.n, .165, .2 + .07 * ((i + j) & 1)); } for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const z = -1.1 + k * .42; CONE(b, [s * (1.08 + .08 * Math.sin(k)), .98, z], [s * 1.62, 1.04, z - .12], .15, '#fff3d6', MT.gloss, 9); } }), ankT = sk('ankT', 0, b => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) CONE(b, [s * (.42 - k * .07), .05, -.25 - k * .3], [s * (.68 - k * .09), .1, -.35 - k * .3], .09, '#fff3d6', MT.gloss, 8); }), ankL = sk('ankL', 3, b => TOES(b, [[0, -.9, .5], [.18, -.9, .43]], .09)), ankF = sk('ankF', 3, b => TOES(b, [[0, -.84, .47], [.17, -.84, .41]], .085)), ankClub = sk('ankC', 3, null, MT.stone), ankLens = () => once('ankLens', b => GLASSES(b, 'ankH', ANKF, { lens: '#ff5fa8', shape: 'star', only: 1, k: 1.22 }));
const ANKF = { e: EYEAT('ankH', .02, .12, .62, .32, .155), lid: '#927e58' }, ankH = sk('ankH', 3, b => { EYE3(b, ...ANKF.e, '#3a2a1a'); BLUSH(b, .4, -.08, .36); for (const s of [-1, 1]) { CONE(b, [s * .36, .16, -.12], [s * .66, .24, -.36], .13, '#fff3d6', MT.gloss, 9); CONE(b, [s * .4, -.08, -.06], [s * .66, -.12, -.22], .11, '#fff3d6', MT.gloss, 9); b.add(G.cyl(.17, .17, .12, 20), T(s * .47, .1, .08, 0, 0, Math.PI / 2), '#38b6ff', MT.gloss); b.add(G.torus(.13, .05, 0, TAU, 18, 8), T(s * .53, .1, .08, 0, Math.PI / 2, 0), '#23233a', MT.cloth); } b.add(G.torus(.5, .045, Math.PI * .02, Math.PI * .98, 22, 8), T(0, .08, .08), '#23233a', MT.gloss); GLASSES(b, 'ankH', ANKF, { col: '#ffd21f', shape: 'star', side: .42, back: -.1, k: 1.22 }); });
CH_DINO.rocks = {
  name: 'Tank the Ankylosaurus', snd: 'boing', rad: 2.2,
  greet: ['Star shades, headphones on... BONK BONK! I\'m a ROCK star! Get it?', 'BONK BONK! Hi! I\'m Tank! I\'m covered in armour like a tank, and my tail is a drumstick!', 'Hey, Ranger! Want to hear my rock-and-roll? *BONK* *BONK* *BONK*'],
  good: ['Rock on!', 'Bonk-tastic!', 'Rock-solid answer!', 'Armour-zing!'], bad: ['Bonk! Not quite.', 'Try again, rock star!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, dr = act >= 0 ? act : mv == null ? ftr(t, 5, 2, 1) : -1, sw = dr >= 0 ? Math.sin(dr * Math.PI * 6) : Math.sin(t * 1.2) * .25, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, (act >= 0 ? bump(act) * .8 : 0) + bob(mv, .05), 0, 0, mv == null ? Math.sin(t * .4) * .2 : 0, swing(mv, 0, .04), 1.1));
    PS(B, ankB, null, g); const Q = X(B, T(0, 1.08, -1.32, Math.abs(sw) * (dr >= 0 ? .16 : .03), -sw * .42, 0)); PS(Q, ankT, null, g); PS(Q, ankClub, T(0, 0, -1.72)); LEGS(B, ankL, .76, 1.0, -.8, mv, 0, .4); LEGS(B, ankF, .72, .94, .78, mv, Math.PI, .4);
    const H_ = X(B, T(0, 1.12, 1.72, Math.sin(t * 1.4) * .06 + (dr >= 0 ? Math.abs(sw) * .14 : 0), Math.sin(t * .9) * .25, 0, o.baby ? 1.35 : 1.08)); PS(H_, ankH, null, g); LIDS(H_, ANKF, t, .15); PS(H_, ankLens(), null, { alpha: .4, noSh: true }); GLINT(H_, -.25, .2, .68, t, 2);
  } };

/* ===================== Paro the Parasaurolophus (Honk Valley): honks music through his crest ===================== */
const parB = sk('parB', 0, b => { LOOP(b, NECK('parB', [0, 2.42, 1.08], [0, .75, .6], 22, .01), .04, '#ff5fa8', MT.cloth); const h = SKINAT('parB', [0, 2.3, 1.0], [0, -.12, 1]); BOWTIE(b, 0, h.p[1], h.p[2] + .05, .3, '#ffd21f', '#ff5fa8', -.35); }), parT = sk('parT', 0), parL = sk('parL', 0, b => TOES(b, [[0, -1.35, .49], [.155, -1.35, .42]], .08)), parA = sk('parA', 0), PARF = { e: EYEAT('parH', .03, .04, .58, .34, .16), lid: '#44c09a' };
const parH = sk('parH', 3, b => { EYE3(b, ...PARF.e, '#8a2a7a'); BLUSH(b, .29, -.05, .3); }), parJ = sk('parJ', 3, b => TONGUE(b, .05, .24, .1, .16)), topHat = mk(b => { b.add(G.lathe([[0, .0], [.17, .0], [.27, .015], [.275, .04], [.17, .035], [.16, .3], [.17, .36], [0, .37]], 24), T(), '#2a2a3a', MT.cloth); b.add(G.cyl(.172, .168, .07, 22), T(0, .075, 0), '#ff5fa8', MT.cloth); });
CH_DINO.honk = {
  name: 'Paro the Parasaurolophus', snd: 'honk', rad: 1.9,
  greet: ['A gentleman musician always wears his top hat and bow tie. HONK!', 'HOOOONK! Hi! I\'m Paro! My crest is like a trumpet. Listen: HONK honk HOOONK!', 'Welcome to Honk Valley! Wanna join my band? I play crest-trumpet!'],
  good: ['HONK-tastic!', 'Music to my crest!', 'Toot toot, correct!', 'Hooonk-erful!'], bad: ['Honk? Not quite!', 'Off-key! Try again!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, hk = act >= 0 ? act : mv == null ? ftr(t, 6, 2, 2) : -1, blow = hk < 0 ? 0 : bump(hk), g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, (act >= 0 ? bump(act) * .9 : 0) + bob(mv, .08), 0, 0, mv == null ? Math.sin(t * .4) * .2 : 0, 0, 1.1));
    PS(B, parB, null, g); PS(B, parT, T(0, 1.58, -1.08, 0, Math.sin(t * 1.3) * .22, 0), g); LEGS(B, parL, .54, 1.42, -.32, mv, 0, .5); for (const s of [-1, 1]) PS(B, parA, T(s * .47, 1.92, .82, blow * -.5 + swing(mv, s > 0 ? 0 : Math.PI, .35), s * .2, 0));
    const H_ = X(B, T(0, 3.0, 1.45, -.06 - blow * .4 + Math.sin(t * 1.5) * .05, Math.sin(t * .8) * .25, 0, (o.baby ? 1.4 : 1.15) * (1 + blow * .06))); PS(H_, parH, null, g); PS(H_, parJ, T(0, -.13, .24, .06 + chat('honk', t) + blow * .3, 0, 0), g); LIDS(H_, PARF, t, .35, blow * .9); if (!o.baby) PS(H_, topHat, T(.2, .27, .04, -.12, 0, -.5, 1.1));
    if (hk >= 0) for (let k = 0; k < 3; k++) { const u = (hk * 1.4 + k / 3) % 1; E.draw(noteM, X(H_, T(Math.sin(u * 9 + k) * .4, .9 + u * 2, -1.3 - u * 1.2, 0, u * 3, 0, 1.6)), { ...HI, alpha: 1 - u }); }
  } };

/* ===================== Woolly the Mammoth (Mammoth Glacier): sneezes snow with her trunk ===================== */
const mamB = sk('mamB', 0, null, MT.fur), mamL = sk('mamL', 0, b => TOES(b, [[0, -1.62, .56], [.24, -1.62, .48]], .12), MT.fur), mamScarf = mk(b => { for (const [c, y] of [['#e8332a', 0], ['#ffffff', .15], ['#e8332a', .3]]) LOOP(b, NECK('mamB', [0, 2.72 + y * .3, .92 + y * .75], [0, .32, 1], 30, .05), .125, c, MT.cloth); for (let k = 0; k < 7; k++) { const h = SKINAT('mamB', [.0, 2.1 - k * .13, .4], fwd(.62, 0)); if (h) b.add(G.rbox(.42, .16, .13, .05, 1), T(h.p[0], h.p[1], h.p[2] + .1, 0, .55, 0), k % 2 ? '#ffffff' : '#e8332a', MT.cloth); } }), mamTuft = mk(b => { for (const [x, z, h] of [[0, .1, .5], [.14, .04, .42], [-.14, .04, .42], [.24, -.08, .34], [-.24, -.08, .34]]) CONE(b, [x, .9, z], [x * 1.7, 1.0 + h * .6, z + .26], .12, '#6a4228', MT.fur, 9); });
const MAMF = { e: EYEAT('mamH', .1, .05, .6, .2, .165), lid: '#86582f' }, mamH = sk('mamH', 0, b => { EYE3(b, ...MAMF.e, '#4a2f1a'); BLUSH(b, .5, -.04, .44, .08); }, MT.fur), mamE = sk('mamE', 0, null, MT.fur), mamK = sk('mamK', 3, null, MT.gloss), mamTrunk = sk('mamU', 0, null, MT.fur);
const mamHat = mk(b => { b.add(G.lathe([[.5, 0], [.54, .02], [.55, .14], [.5, .16]], 26), T(), '#2f9ae0', MT.cloth); b.add(G.lathe([[.5, .12], [.5, .26], [.42, .44], [.24, .56], [0, .6]], 26), T(), '#46b8ff', MT.cloth); b.add(G.torus(.49, .04, 0, TAU, 26, 6), T(0, .26, 0, Math.PI / 2), '#ffffff', MT.cloth); b.add(G.blob(2, .16, 14, 9), T(0, .66, 0, 0, 0, 0, .18), '#ffffff', MT.fur); for (const s of [-1, 1]) { b.add(G.blob(4, .1, 16, 10), T(s * .78, -.5, .1, 0, 0, 0, .18, .27, .27), '#ff6ab0', MT.fur); EL(b, s * .7, -.5, .1, .08, .2, .2, '#5a5a6a', MT.gloss); } b.add(G.torus(.78, .05, 0, Math.PI, 26, 7), T(0, -.42, .1, 0, 0, 0, 1, 1.28, 1), '#5a5a6a', MT.metal); });
CH_DINO.ice = {
  name: 'Woolly the Mammoth', snd: 'trumpet', rad: 2.4,
  greet: ['My hat, my scarf AND my earmuffs! You can never be too warm on a glacier. Brrr!', 'Pfrrrooo! Hello! I\'m Woolly! I lived in the Ice Age, long after the dinosaurs. That\'s why I wear earmuffs!', 'Brrr! Welcome to the glacier! Want a snowy hug? My fur is VERY warm.'],
  good: ['Ice-tastic!', 'Cool answer!', 'Snow-perb!', 'Woolly wonderful!'], bad: ['Brrr, not quite!', 'Snow problem, try again!'],
  draw(W, t, act, o = {}) {
    const mv = o.mv, sn = act >= 0 ? act : mv == null ? ftr(t, 7, 1.6, 3) : -1, blow = sn > .5 ? bump((sn - .5) / .5) : 0, g = { ...HI, one: ++DGR };
    const B = BODYM = X(W, T(0, (act >= 0 ? bump(act) * .9 : 0) + bob(mv, .08), 0, 0, mv == null ? Math.sin(t * .35) * .2 : 0, swing(mv, 0, .035), 1.3));
    PS(B, mamB, null, g); LEGS(B, mamL, .66, 1.75, .78, mv, Math.PI, .35); LEGS(B, mamL, .66, 1.75, -.95, mv, 0, .35); if (!o.baby) PS(B, mamScarf);
    const H_ = X(B, T(0, 3.15, 1.35, Math.sin(t * 1.2) * .05, Math.sin(t * .7) * .2, 0, o.baby ? 1.2 : 1)); PS(H_, mamH, null, g); for (const s of [-1, 1]) PS(H_, mamE, T(s * .6, .02, -.12, 0, s * (-.35 - Math.abs(Math.sin(t * 1.3)) * .2), 0, s, 1, 1)); if (!o.baby) { PS(H_, mamHat, T(0, .72, -.1, -.12)); PS(H_, mamK); } else { PS(H_, mamTuft); PS(H_, mamK, T(0, 0, .2, 0, 0, 0, .8, .5, .5)); } LIDS(H_, MAMF, t, .55, blow * .9);
    PS(H_, mamTrunk, T(0, -.2, .58, -blow * 1.3 + Math.sin(t * 1.6) * .15, 0, Math.sin(t * 1.1) * .15), g);
    if (blow > .05) for (let k = 0; k < 8; k++) { const u = (sn - .5) / .5; E.draw(once('snowpuff', b => EL(b, 0, 0, 0, 1, 1, 1, '#ffffff', MT.snow)), X(H_, T(Math.sin(k * 2) * u * 1.5, -.2 + u * 1.5 + Math.cos(k) * .3, 1.5 + u * 3, 0, 0, 0, .2 + u * .15)), { ...HI, alpha: 1 - u * .8 }); }
  } };
const CH = CH_DINO;
