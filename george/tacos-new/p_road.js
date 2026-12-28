'use strict';
/* Taco Team: the Taco Road between the ten places. You drive your own truck around the lake, through the gates, past the food truck race and after the
   peppers that ran away. */
// the road is a loop (also drawn on the map)
const WEG = Array.from({ length: 96 }, (_, k) => { const a = k / 96 * TAU - Math.PI / 2, R = 86 + 12 * Math.sin(3 * a + .6) + 6 * Math.sin(5 * a); return [Math.cos(a) * R * 1.12, Math.sin(a) * R]; }), MEER = [8, -4], POORTEN = {};
WORLDS.forEach((w, i) => { const k = Math.round((i + .35) * 9.6) % 96, [x, z] = WEG[k], [a, b] = WEG[(k + 95) % 96], [c, d] = WEG[(k + 1) % 96], l = Math.hypot(c - a, d - b), nx = (d - b) / l, nz = -(c - a) / l; POORTEN[w.id] = [x + nx * 17, z + nz * 17, Math.atan2(-nx, -nz), k]; });
/* ---------- the little globe of every place, above its gate and on the map ---------- */
const GLOBEC = { school: '#8fc043', farm: '#7ac043', market: '#c8b8a4', beach: '#f4d890', fair: '#9ad05a', snow: '#f2f8ff', desert: '#e8a258', jungle: '#3f9a3a', spooky: '#5a4a7a', stadium: '#6fc04a' }, GLOBEP = {};
const opBol = (la, lo, s, spin = 0) => { const y = Math.sin(la), r = Math.cos(la), n = [Math.sin(lo) * r, y, Math.cos(lo) * r], M = basis(V.mul(n, 2.16), n, Math.abs(n[1]) > .95 ? [1, 0, 0] : [0, 1, 0]); return X(M, T(0, 0, 0, 0, spin, 0, s)); };
const globeM = id => once('globe_' + id, b => { const q = G.m; G.m = .5; b.add(G.sphere(40, 26), T(0, 0, 0, 0, 0, 0, 2.2), GLOBEC[id], MT.soft, { top: shade(GLOBEC[id], .12) }); try { if (GLOBEP[id]) GLOBEP[id](b, (la, lo, s, spin) => opBol(la, lo, s, spin)); } finally { G.m = q; } });
function drawGlobe(id, M, t = time, icon) { E.draw(globeM(id), icon ? X(M, T(0, 0, 0, 0, 0, 0, 2.4)) : M, { ol: icon ? .05 : .03, noSh: true }); }
GLOBEP.school = (b, P) => { BLD.school(b, X(P(1.15, .2, .1), T(0, 0, -4))); for (const [a, o, k] of [[.5, 1.4, 0], [.4, 2.5, 1], [.7, -1.6, 2], [.2, -.6, 0], [-.2, .9, 1], [.1, 3.4, 2], [-.4, -1.9, 0], [-.5, 0, 2], [-.9, 2, 1]]) BOOMin(b, P(a, o, .15), k); BLD.goal(b, P(.35, .1, .16)); };
const BOOMin = (b, M, k = 0, c) => { const C = c || herfst[k % 4]; TUBE(b, P3(M, [0, 0, 0]), P3(M, [0, 3, 0]), .3 * M[5] / (M[5] || 1) * Math.hypot(M[0], M[1], M[2]), .2 * Math.hypot(M[0], M[1], M[2]), '#8a5c38', MT.wood, 6); for (const [x, y, z, r] of [[0, 4.4, 0, 1.9], [1.1, 3.6, .4, 1.3], [-1.1, 3.7, -.3, 1.3]]) b.add(G.blob(k + x, .1, 10, 7), X(M, T(x, y, z, 0, 0, 0, r)), C[0], MT.leaf, { top: C[1] }); };
function opWeg(from) { }
