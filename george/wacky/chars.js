'use strict';
/* Wacky Isle: helpers for sculpted animals (see sculpt.js): eyes that blink, mouths, clothes that lie on a body. Everybody faces +Z and stands on y = 0. */
/* ---------- sculpted figures: small files with half an animal, the other half is its mirror image ---------- */
const MIRX = T(0, 0, 0, 0, 0, 0, -1, 1, 1), SCG = {};
function scGeo(name, low) {
  const k = name + (low ? '-' : ''); if (SCG[k]) return SCG[k]; const [sym, v0, t0, v1, t1, lo, sz, dat] = SCULPT[name], bin = atob(dat), n = bin.length, A = new Uint8Array(n); for (let i = 0; i < n; i++) A[i] = bin.charCodeAt(i);
  const read = (off, nv, nt) => { const D = new DataView(A.buffer, off), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), F = new Uint16Array(nt * 3); for (let i = 0; i < nv * 3; i++) { P[i] = D.getUint16(i * 2, true) / 65535 * sz + lo[i % 3]; N[i] = D.getInt8(nv * 6 + i) / 127; } const C = A.subarray(off + nv * 9, off + nv * 12), O = A.subarray(off + nv * 12, off + nv * 13); for (let i = 0; i < nt * 3; i++) F[i] = D.getUint16(nv * 13 + i * 2, true); return { nv, nt, P, N, C, O, F, sym }; };
  SCG[name] = read(0, v0, t0); SCG[name + '-'] = read(v0 * 13 + t0 * 6, v1, t1); return SCG[k];
}
// put a sculpted figure in a mesh. o: { mat, s: pattern of the skin, tint: [r, g, b] }
function SC(b, name, M = T(), mat = MT.skin, o = {}) {
  const g = scGeo(name, G.q < 1), { nv, nt, P, N, C, O, F } = g, tc = o.tint || [1, 1, 1], sw = o.s || 0, det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]) < 0, k2 = 1 / (M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) ** .5;
  for (const m of g.sym ? [1, -1] : [1]) { const base = b.n; for (let i = 0; i < nv; i++) { const x = P[i * 3] * m, y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3] * m, c = N[i * 3 + 1], d = N[i * 3 + 2];
      b.vert(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], (M[0] * a + M[4] * c + M[8] * d) * k2, (M[1] * a + M[5] * c + M[9] * d) * k2, (M[2] * a + M[6] * c + M[10] * d) * k2, Math.min(255, C[i * 3] * tc[0]), Math.min(255, C[i * 3 + 1] * tc[1]), Math.min(255, C[i * 3 + 2] * tc[2]), O[i], mat, 0, 0, sw, 0, 0); }
    const f = (m < 0) !== det; for (let i = 0; i < nt * 3; i += 3) f ? b.I.push(base + F[i], base + F[i + 2], base + F[i + 1]) : b.I.push(base + F[i], base + F[i + 1], base + F[i + 2]); }
  return b;
}

/* ---------- small helpers ---------- */
const HI = { ol: .028 }; // a little timed gimmick: 0..1 or -1

let DGR = 1; // parts of one body share a number, so no dark line runs between them
const PS = (W, m, M, o = HI) => E.draw(m, M ? X(W, M) : W, o);
const sk = (name, s = 0, f, mat = MT.skin) => mk(b => { if (name) SC(b, name, T(), mat, { s }); if (f) f(b); });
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

 
// F: { e: [x, y, z, r, yaw, pitch], lid: colour, up: how far the lids are open }

// glasses around the eyes of a head. o: { col: frame, lens: colour or nothing, shape: round | star | heart, up: pushed up on the forehead (radians), k: size }

/* ---------- what several friends use ---------- */
const chat = (o, t, k = .24) => o.talk ? k * (.3 + .7 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3))) : 0;

const pair = (name, mt = 0, f, mat = MT.plum) => [mk(b => { if (name) SC(b, name, T(), mat, { s: mt }); if (f) f(b, T()); }), mk(b => { if (name) SC(b, name, MIRX, mat, { s: mt }); if (f) f(b, MIRX); })];
const side = (W, m, s, a, g) => { const M = s > 0 ? T(...a) : T(-a[0], a[1], a[2], a[3] || 0, -(a[4] || 0), -(a[5] || 0), ...a.slice(6)), Q = X(W, M); E.draw(m[s > 0 ? 0 : 1], Q, g); return Q; }, both = (W, m, a, g) => { side(W, m, 1, a, g); side(W, m, -1, a, g); };

// a mouth that talks: closed line or an open one

