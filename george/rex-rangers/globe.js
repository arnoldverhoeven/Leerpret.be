'use strict';
/* Rex Rangers: the dino balloon, the big sights of Dino Islands, the plants and the things you collect.
   Everything the player sees is in English. Every mesh stands on y = 0 and faces +Z. */
// a white egg with coloured dots (like on the poster)
const SPOTEGG = (b, x, y, z, rx, ry, dot, base = '#fbf6ea') => { b.add(G.sphere(18, 12), T(x, y, z, 0, 0, 0, rx, ry, rx), base, 5); for (let k = 0; k < 11; k++) { const v = 1 - (k + .5) / 11 * 2, r = Math.sqrt(1 - v * v), a = k * 2.4; b.add(G.sphere(8, 6), T(x + Math.cos(a) * r * rx * .97, y + v * ry * .95, z + Math.sin(a) * r * rx * .97, 0, 0, 0, rx * .2, rx * .2, rx * .2), dot, 5); } };
const cone = (b, x, y, z, r, h, col, aux = 6, seg = 12) => b.add(G.cyl(r, 0, h, seg), T(x, y + h / 2, z), col, aux);
const leg = (b, x, z, h, r, col, y0 = 0) => b.add(G.cyl(r, r * .9, h, 10), T(x, y0 + h / 2, z), col, 6);
const tube = (b, a, c, r0, r1, col, aux = 6, seg = 12) => { const d = V.sub(c, a), l = len(d); b.add(G.cyl(r0, r1, l, seg), basis(mix3(a, c, .5), d, [0, 0, 1]), col, aux); };

/* ---------- the Ranger balloon: a green dino balloon with back plates and big friendly eyes ---------- */
const BALLOON_C = ['#4fc84a', '#8fe05a', '#4fc84a', '#ffd21f'];
const envelopeM = mk(b => {
  const prof = [[0, 0], [.55, .15], [1.5, 1.2], [2.6, 3], [3.05, 4.6], [2.95, 5.9], [2.4, 7.0], [1.4, 7.7], [0, 7.95]];
  const g = G.lathe(prof, 36); const P = g.p, N = g.n, I = g.i;
  for (let s = 0; s < 12; s++) {
    const idx = [], map = new Map(), p = [], n = [];
    for (let t = 0; t < I.length; t += 3) {
      const col = Math.min(I[t] % 37, I[t + 1] % 37, I[t + 2] % 37); if (Math.floor(col / 3) !== s) continue;
      for (let q = 0; q < 3; q++) { const v = I[t + q]; if (!map.has(v)) { map.set(v, p.length / 3); p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); n.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); } idx.push(map.get(v)); }
    }
    b.add({ p, n, i: idx }, T(0, 2.2, 0), BALLOON_C[s % BALLOON_C.length], 5);
  }
  b.add(G.torus(.55, .06, 0, TAU, 24, 6), T(0, 2.25, 0, Math.PI / 2), '#8a5a2a', 6);
  // stegosaurus plates along the top, from front to back
  for (let k = 0; k < 7; k++) { const a = -1.1 + k * .37, y = 2.2 + 5.6 + Math.cos(a) * 1.7 - 1.7 * .1, z = Math.sin(a) * 2.6; b.add(G.cyl(.62 - Math.abs(k - 3) * .08, 0, 1.1 - Math.abs(k - 3) * .1, 4), T(0, y + .45, z, -a, Math.PI / 4, 0, .35, 1, 1), k % 2 ? '#ff8a2a' : '#ffd21f', 5); }
  // big friendly eyes and a smile on the front
  for (const s of [-1, 1]) { b.add(G.sphere(16, 10), T(s * 1.05, 7.0, 2.45, 0, 0, 0, .62, .7, .3), '#ffffff', 5); b.add(G.sphere(12, 8), T(s * 1.0, 7.0, 2.7, 0, 0, 0, .3, .36, .14), '#1a1a2a', 5); b.add(G.sphere(8, 5), T(s * 1.0 + .1, 7.15, 2.82, 0, 0, 0, .09), '#ffffff', 4); }
  b.add(G.torus(.75, .09, Math.PI * 1.15, Math.PI * 1.85, 16, 6), T(0, 6.0, 2.85, -.25), '#1a5a2a', 6);
  for (const s of [-1, 1]) b.add(G.sphere(10, 6), T(s * 1.6, 6.15, 2.6, 0, 0, 0, .35, .22, .1), '#ff8fae', 6);
});
const basketM = mk(b => {
  b.add(G.cyl(.85, .75, .9, 20), T(0, .45, 0), '#c9933f', 7);
  b.add(G.torus(.85, .08, 0, TAU, 24, 6), T(0, .9, 0, Math.PI / 2), '#8a5a2a', 6);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .78; b.add(G.cyl(.025, .025, 1.5, 6), T(Math.cos(a) * .7, 1.65, Math.sin(a) * .7, Math.sin(a) * .1, 0, -Math.cos(a) * .1), '#5a3a1a', 6); }
  b.add(G.rbox(.5, .3, .3, .06), T(0, 2.3, 0), '#5a5a6a', 5);
  b.add(G.rbox(.7, .12, .08, .03), T(0, .55, .85), '#4fc84a', 5);
});
const burnerM = mk(b => { sph(b, 0, 0, 0, .25, '#ffd21f', 4, .45, .25); sph(b, 0, .12, 0, .16, '#ff7a2a', 4, .3, .16); });

/* ---------- Ranger Camp ---------- */
const museumM = mk(b => { // a long wooden museum with a big bone sign and a glass dome
  b.add(G.rbox(22, 6, 10, .3), T(0, 3, 0), '#e8d4a8', 7); b.add(G.rbox(23, .6, 11, .2), T(0, 6.2, 0), '#8a5a3a', 6);
  b.add(G.sphere(24, 12), T(0, 6.4, 0, 0, 0, 0, 4.2, 3.4, 4.2), '#bfe9ff', 5);
  b.add(G.rbox(4, 4.4, .3, .1), T(0, 2.2, 5.05), '#6a3a1a', 6); b.add(G.rbox(1.8, 3.8, .32, .05), T(-.95, 1.95, 5.12), '#8a5a2a', 6); b.add(G.rbox(1.8, 3.8, .32, .05), T(.95, 1.95, 5.12), '#8a5a2a', 6);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { b.add(G.rbox(2.6, 2, .25, .05), T(s * (5 + k * 4.5), 3.4, 5.06), '#9fdcff', 5); }
  // the big bone on the roof
  b.add(G.cyl(.45, .45, 7, 14), T(0, 7.6, 4.2, 0, 0, Math.PI / 2), '#fff6e0', 5); for (const s of [-1, 1]) for (const t of [-1, 1]) b.add(G.sphere(14, 9), T(s * 3.7, 7.6 + t * .45, 4.2, 0, 0, 0, .75), '#fff6e0', 5);
  for (const s of [-1, 1]) { b.add(G.cyl(.35, .35, 6, 10), T(s * 1.8, 3, 5.4), '#fff6e0', 5); }
});
const BONE = '#f6eed8';
const rexSkelM = mk(b => { // a cartoon T-Rex skeleton on a stand, walking pose
  b.add(G.rbox(4, .5, 12, .15), T(0, .25, -.5), '#6a4a3a', 6);
  for (const z of [-4, 3]) tube(b, [0, .5, z], [0, z > 0 ? 4.6 : 3.4, z], .14, .14, '#5a5a62', 6);
  const sp_ = [[-7, 1.6], [-6, 2.1], [-5, 2.6], [-4, 3.1], [-3, 3.6], [-2, 4.1], [-1, 4.5], [0, 4.8], [1, 5], [2, 5.1], [2.9, 5.4], [3.5, 6], [3.9, 6.6]];
  for (let k = 0; k < sp_.length; k++) { const [z, y] = sp_[k]; b.add(G.sphere(10, 7), T(0, y, z, 0, 0, 0, .22 + Math.min(k, 7) * .035), BONE, 5); if (k < sp_.length - 1) tube(b, [0, y, z], [0, sp_[k + 1][1], sp_[k + 1][0]], .14, .12, BONE, 5); }
  for (let k = 0; k < 5; k++) { const z = -.6 + k * .7, y = 4.7 + k * .08; for (const s of [-1, 1]) { tube(b, [s * .15, y, z], [s * .95, y - .9, z + .1], .09, .08, BONE, 5); tube(b, [s * .95, y - .9, z + .1], [s * .45, y - 2 + k * .15, z + .25], .08, .07, BONE, 5); } }
  b.add(G.rbox(1.3, 1.3, 2.4, .4), T(0, 7, 5), BONE, 5); b.add(G.rbox(1.1, .4, 2, .15), T(0, 6.15, 5.25, .18), BONE, 5);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.add(G.cyl(.08, 0, .35, 5), T(s * .48, 6.35, 4.5 + k * .4, Math.PI), '#ffffff', 5);
  for (const s of [-1, 1]) { b.add(G.sphere(8, 6), T(s * .62, 7.25, 4.6, 0, 0, 0, .28), '#3a2a2a', 6); b.add(G.sphere(8, 6), T(s * .5, 6.8, 6, 0, 0, 0, .12), '#3a2a2a', 6); }
  for (const s of [-1, 1]) {
    b.add(G.sphere(10, 7), T(s * .55, 4.4, -.3, 0, 0, 0, .55, .45, .7), BONE, 5);
    tube(b, [s * .7, 4.2, -.2], [s * .8, 2.4, .9], .26, .2, BONE, 5); tube(b, [s * .8, 2.4, .9], [s * .75, .8, -.3], .2, .15, BONE, 5);
    tube(b, [s * .75, .8, -.3], [s * .75, .6, .9], .14, .1, BONE, 5); b.add(G.sphere(8, 6), T(s * .8, 2.4, .9, 0, 0, 0, .25), BONE, 5);
    tube(b, [s * .35, 5, 2.4], [s * .55, 4.4, 2.9], .08, .06, BONE, 5); tube(b, [s * .55, 4.4, 2.9], [s * .55, 4.2, 3.3], .06, .05, BONE, 5);
  }
});
const towerM2 = mk(b => { // wooden lookout tower with a flag
  for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) b.add(G.cyl(.2, .2, 9, 8), T(x, 4.5, z), '#8a5a3a', 6);
  for (let y = 2; y < 9; y += 2.5) for (const r of [0, Math.PI / 2]) b.add(G.rbox(3.2, .2, .2, .05), T(0, y, 1.4, 0, r, 0), '#6a4a2a', 6);
  b.add(G.rbox(4, .4, 4, .1), T(0, 9, 0), '#a8784a', 6); b.add(G.rbox(4, 1, .2, .05), T(0, 9.6, 2), '#a8784a', 6); b.add(G.rbox(4, 1, .2, .05), T(0, 9.6, -2), '#a8784a', 6);
  b.add(G.cyl(3.2, 0, 2.2, 4), T(0, 11.3, 0, 0, Math.PI / 4, 0), '#3f9a4a', 6); for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) b.add(G.cyl(.1, .1, 1.4, 6), T(x, 9.9, z), '#6a4a2a', 6);
  b.add(G.cyl(.06, .06, 3, 6), T(0, 13.5, 0), '#5a5a6a', 6); b.add(G.rbox(1.4, .8, .05, .02), T(.7, 14.6, 0), '#ff7a2f', 5);
});
const tentM = mk(b => { b.add(G.cyl(2.2, 0, 2.6, 4), T(0, 1.3, 0, 0, Math.PI / 4, 0, 1, 1, 1.3), '#6aa84a', 6); b.add(G.cyl(.8, 0, 1.6, 3), T(0, .8, 1.7, 0, 0, 0, 1, 1, .2), '#3a5a2a', 6); });
const jeepM = mk(b => { // the ranger jeep
  b.add(G.rbox(2.4, 1, 4.2, .3), T(0, 1, 0), '#ffb02e', 5); b.add(G.rbox(2.3, .9, 1.8, .2), T(0, 1.9, -.4), '#ffb02e', 5); b.add(G.rbox(2.2, .7, .1, .05), T(0, 2, .52), '#9fdcff', 5);
  for (const [x, z] of [[-1.2, 1.3], [1.2, 1.3], [-1.2, -1.3], [1.2, -1.3]]) { b.add(G.cyl(.55, .55, .45, 16), T(x, .55, z, 0, 0, Math.PI / 2), '#2a2a32', 6); b.add(G.cyl(.25, .25, .47, 10), T(x, .55, z, 0, 0, Math.PI / 2), '#c9d2e8', 5); }
  b.add(G.rbox(2.42, .25, .15, .05), T(0, 1, 2.12), '#3a3a42', 6); for (const s of [-1, 1]) b.add(G.sphere(10, 6), T(s * .8, 1.25, 2.15, 0, 0, 0, .22, .22, .1), '#fff7b0', 4);
  b.add(G.cyl(.55, .55, .3, 16), T(0, 1.6, -2.2, Math.PI / 2), '#2a2a32', 6); b.add(starGeo(.35, .15, .05), T(1.22, 1.1, 0, 0, Math.PI / 2, 0), '#4fc84a', 5);
});
const campfireM = mk(b => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(rockGeo(k + 3), T(Math.cos(a) * 1.1, .2, Math.sin(a) * 1.1, 0, 0, 0, .35), '#7a7a80', 8); } for (let k = 0; k < 3; k++) b.add(G.cyl(.12, .12, 1.6, 8), T(0, .35, 0, Math.PI / 2, k * 1.05, 0), '#6a4a2a', 6); });
const campFlameM = mk(b => { sph(b, 0, .5, 0, .45, '#ff7a1f', 4, .7, .45); sph(b, 0, .65, 0, .28, '#ffd21f', 4, .5, .28); });
const digM = mk(b => { // a little dig site: a square of string and a half-buried bone
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) b.add(G.cyl(.06, .06, .8, 6), T(x, .4, z), '#c9933f', 6);
  for (const r of [0, Math.PI / 2]) for (const s of [-1, 1]) b.add(G.rbox(3, .04, .04, .01), T(r ? s * 1.5 : 0, .7, r ? 0 : s * 1.5, 0, r, 0), '#ffffff', 6);
  b.add(G.cyl(.14, .14, 1.4, 8), T(.2, .12, 0, 0, .4, Math.PI / 2), BONE, 5); for (const s of [-1, 1]) sph(b, .2 + s * .7 * Math.cos(.4), .12, -s * .7 * Math.sin(.4), .2, BONE, 5);
  b.add(G.rbox(.12, .9, .04, .02), T(-.9, .4, .6, 0, 0, .5), '#8a5a3a', 6); b.add(G.rbox(.3, .3, .05, .02), T(-1.15, .02, .6, Math.PI / 2, 0, 0), '#9aa0aa', 5);
});

/* ---------- plants ---------- */
const treeFernM = mk(b => { b.add(G.cyl(.32, .4, 5, 10), T(0, 2.5, 0), '#6a4a32', 3);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(G.sphere(12, 6), T(Math.cos(a) * 1.4, 5 - .3, Math.sin(a) * 1.4, Math.sin(a) * .45, 0, -Math.cos(a) * .45, .35, .1, 1.9), k % 2 ? '#3f9a3a' : '#5ab04a', 3); } sph(b, 0, 5.1, 0, .45, '#4f8a3a', 3); });
const cycadM = mk(b => { b.add(G.cyl(.55, .6, 1.4, 12), T(0, .7, 0), '#8a6a3a', 3); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; b.add(G.sphere(10, 6), T(Math.cos(a) * 1, 1.7, Math.sin(a) * 1, Math.sin(a) * .7, 0, -Math.cos(a) * .7, .25, .08, 1.3), '#4f9a3a', 3); } });
const horsetailM = mk(b => { for (let k = 0; k < 5; k++) { const x = Math.cos(k * 2.4) * .4, z = Math.sin(k * 2.4) * .4, h = 1.8 + (k % 3) * .6; for (let j = 0; j < h; j += .45) { b.add(G.cyl(.07, .07, .43, 6), T(x, j + .22, z), '#6aa84a', 5); b.add(G.cyl(.11, .11, .05, 6), T(x, j + .44, z), '#3a6a2a', 6); } } });
const palmM = mk(b => { for (let k = 0; k < 6; k++) b.add(G.cyl(.32 - k * .03, .3 - k * .03, 1.3, 8), T(Math.sin(k * .5) * .2, .65 + k * 1.25, 0, 0, 0, .05), '#9a7a4a', 8);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; b.add(G.sphere(10, 6), T(Math.cos(a) * 1.5, 7.4, Math.sin(a) * 1.5, Math.sin(a) * .5, 0, -Math.cos(a) * .5, .3, .08, 1.7), '#4fae4a', 3); } });
const araucM = mk(b => { // monkey-puzzle tree: the tree the long-necks loved
  b.add(G.cyl(.4, .5, 9, 10), T(0, 4.5, 0), '#7a5a3a', 3);
  for (let y = 4; y < 9.5; y += 1.1) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + y, l = 2.6 - (y - 4) * .3; tube(b, [0, y, 0], [Math.cos(a) * l, y + .5, Math.sin(a) * l], .18, .14, '#2f7a3a', 3, 6); }
  sph(b, 0, 9.6, 0, .9, '#2f7a3a', 3); });
const reedM = mk(b => { for (let k = 0; k < 6; k++) { const x = Math.cos(k * 2.3) * .3, z = Math.sin(k * 2.3) * .3; b.add(G.cyl(.04, .03, 1.8, 5), T(x, .9, z, Math.sin(k) * .15, 0, Math.cos(k) * .15), '#6a8a3a', 3); if (k % 2) b.add(G.capsule(.08, .35, 6), T(x, 1.85, z), '#6a4a2a', 3); } });
const mushM = mk(b => { b.add(G.cyl(.35, .45, 1.2, 12), T(0, .6, 0), '#fff6e0', 6); sph(b, 0, 1.3, 0, 1.3, '#ff4a6a', 5, .7, 1.3); for (let k = 0; k < 6; k++) { const a = k * 1.1; sph(b, Math.cos(a) * .8, 1.6, Math.sin(a) * .8, .18, '#ffffff', 5, .08, .18); } });
const snowPineM = mk(b => { b.add(G.cyl(.3, .25, 1.6, 8), T(0, .8, 0), '#6a4a3a', 8); for (let k = 0; k < 4; k++) { cone(b, 0, 1.2 + k * 1.6, 0, 2.6 - k * .55, 2.6, '#2f6a4a', 3, 10); cone(b, 0, 1.9 + k * 1.6, 0, 1.6 - k * .35, 1.8, '#ffffff', 6, 10); } });
const deadTreeM = mk(b => { b.add(G.cyl(.5, .8, 6, 9), T(0, 3, 0), '#6a5a4a', 3); for (let k = 0; k < 4; k++) { const a = k * 1.7; tube(b, [0, 3 + k, 0], [Math.cos(a) * 2.4, 4.4 + k, Math.sin(a) * 2.4], .2, .08, '#6a5a4a', 3, 6); } for (let k = 0; k < 5; k++) b.add(G.sphere(8, 5), T(Math.cos(k * 1.3) * 1.8, 4 + k * .6, Math.sin(k * 1.3) * 1.8, 0, 0, 0, .5, .12, .5), '#7a9a4a', 3); });

/* ---------- the big sights ---------- */
const trackM = mk(b => { sph(b, 0, .02, 0, .55, '#6a5a3a', 6, .06, .65); for (const a of [-.55, 0, .55]) sph(b, Math.sin(a) * .7, .02, .55 + Math.cos(a) * .35, .2, '#6a5a3a', 6, .06, .38); });
const mesaM = mk(b => { b.add(rockGeo(31), T(0, 5, 0, 0, 0, 0, 7, 6, 6), '#c8683a', 8); b.add(rockGeo(37), T(0, 10.5, 0, 0, 0, 0, 5.5, 1.2, 4.8), '#e08a52', 8); b.add(G.cyl(6.6, 6.3, .5, 18), T(0, 3, 0, 0, 0, 0, 1, 1, .9), '#a8502a', 8); });
const bonesM = mk(b => { for (let k = 0; k < 6; k++) b.add(G.torus(1.4 - k * .08, .13, .3, Math.PI - .3, 12, 5), T(k * .55 - 1.4, .2, 0, 0, Math.PI / 2, 0), BONE, 5); b.add(G.cyl(.15, .15, 4.5, 8), T(0, .3, 0, 0, 0, Math.PI / 2), BONE, 5); b.add(G.rbox(1.1, .7, 1.4, .25), T(2.8, .4, .3, 0, .4, .2), BONE, 5); });
const nestLM = mk(b => { b.add(G.torus(1.1, .35, 0, TAU, 20, 8), T(0, .3, 0, Math.PI / 2), '#8a6a3a', 3); b.add(G.cyl(1, 1, .2, 16), T(0, .15, 0), '#6a4a2a', 3); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; SPOTEGG(b, Math.cos(a) * .45, .6, Math.sin(a) * .45, .3, .4, ['#38b6ff', '#ff6aa8', '#5fc84a', '#ffb02e'][k]); } });
const hutM = mk(b => { b.add(G.cyl(3, 3.2, 3, 18), T(0, 1.5, 0), '#e8c88a', 7); b.add(G.cyl(4, 0, 3, 18), T(0, 4.4, 0), '#c9933f', 3); b.add(G.rbox(1.4, 2.2, .2, .1), T(0, 1.1, 3.05), '#6a3a1a', 6); for (let k = 0; k < 3; k++) sph(b, -1.6 + k * 1.6, .45, 3.6, .4, '#f2e6c8', 5, .5, .4); });
const volcanoM = mk(b => { b.add(G.lathe([[24, 0], [18, 5], [10, 15], [5, 23], [4.2, 25], [3, 24], [0, 23.5]], 36), T(), '#4a3e3c', 8);
  b.add(G.cyl(3.2, 3.2, .3, 24), T(0, 24.1, 0), '#ff5a1f', 4); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .5; b.add(G.rbox(1.2, 12, .2, .3), T(Math.cos(a) * 9, 17, Math.sin(a) * 9, Math.sin(a) * .62, 0, -Math.cos(a) * .62, 1, 1, 1), '#ff7a1f', 4); } });
const lavaPoolM = mk(b => { b.add(G.cyl(2.2, 2.2, .1, 20), T(0, .06, 0), '#ff6a1f', 4); b.add(G.cyl(1.4, 1.4, .12, 16), T(.3, .08, .2), '#ffd21f', 4); b.add(G.torus(2.25, .25, 0, TAU, 20, 6), T(0, .1, 0, Math.PI / 2), '#2a2228', 8); });
const smokeM = mk(b => sph(b, 0, 0, 0, 1, '#8a8490', 3));
const bridgeM = mk(b => { for (const s of [-1, 1]) for (const e of [-1, 1]) b.add(G.cyl(.18, .18, 3.2, 8), T(s * 1.2, 1.6, e * 7), '#6a4a2a', 6);
  for (let k = 0; k < 14; k++) { const z = -6.5 + k, sag = .8 - Math.cos((k / 13 - .5) * Math.PI) * .8; b.add(G.rbox(2.2, .12, .8, .03), T(0, 1.2 - sag + .8, z), '#a8784a', 6); }
  for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const z = -6.5 + k, sag = .8 - Math.cos((k / 13 - .5) * Math.PI) * .8; b.add(G.cyl(.04, .04, 1, 5), T(s * 1.1, 2.4 - sag + .8, z, Math.PI / 2), '#e8d4a8', 6); } });
const postM = mk(b => { b.add(G.cyl(.15, .15, 2.4, 8), T(0, 1.2, 0), '#a8784a', 6); b.add(G.torus(.5, .1, 0, TAU, 16, 6), T(0, .25, 0, Math.PI / 2), '#ff5fa8', 5); });
const fishHutM = mk(b => { b.add(G.rbox(3.6, 2.6, 3, .2), T(0, 1.6, 0), '#8a6a4a', 7); b.add(G.cyl(3, 0, 1.6, 4), T(0, 3.7, 0, 0, Math.PI / 4, 0, 1, 1, .9), '#6aa84a', 3); for (const [x, z] of [[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]]) b.add(G.cyl(.15, .15, 1, 6), T(x, .2, z), '#5a3a2a', 6);
  b.add(G.cyl(.04, .02, 3.5, 5), T(1.9, 2.4, 1.8, .6, 0, -.3), '#8a5a2a', 6); for (let k = 0; k < 3; k++) sph(b, -1, .9 + k * .45, 1.65, .18, '#7ab8e8', 5, .14, .32); });
const spireM = mk(b => { b.add(rockGeo(51), T(0, 9, 0, 0, 0, 0, 4.4, 11, 4), '#8a8478', 8); b.add(rockGeo(53), T(0, 20, 0, 0, 0, 0, 3.4, 2.4, 3.2), '#9a9484', 8);
  b.add(G.torus(1.6, .5, 0, TAU, 16, 6), T(0, 22.2, 0, Math.PI / 2), '#8a6a3a', 3); for (let k = 0; k < 3; k++) sph(b, Math.cos(k * 2) * .6, 22.6, Math.sin(k * 2) * .6, .35, '#e8f0f8', 5, .45, .35);
  sph(b, -1.2, 18, 3, 1.5, '#4f9a3a', 3, .7, 1.2); });
const shipM = mk(b => { b.add(G.rbox(4, 3, 12, .8), T(0, 1.2, 0, .15, 0, .25), '#7a5a3a', 6); b.add(G.rbox(4.1, .4, 12.1, .2), T(0, 2.6, 0, .15, 0, .25), '#5a3a2a', 6);
  b.add(G.cyl(.25, .2, 8, 8), T(-.8, 6, 1, .15, 0, .45), '#6a4a2a', 6); b.add(G.rbox(4, 3, .05, .02), T(-1.6, 7, 1.3, .15, 0, .45), '#f2e6c8', 6); for (let k = 0; k < 3; k++) sph(b, 2 - k, .4, -4 + k * 3, .5, '#8a9aa0', 8); });
const bigRockM = mk(b => { b.add(rockGeo(71), T(0, 4.6, 0, 0, 0, 0, 7, 5.6, 6.4), '#9a9284', 8); b.add(rockGeo(73), T(4, 1.6, 3, 0, 0, 0, 2.4, 2, 2.2), '#8a8478', 8); for (let k = 0; k < 4; k++) b.add(G.cyl(.5, 0, 1.6, 6), T(Math.cos(k * 1.6) * 5.6, 1 + k * .6, Math.sin(k * 1.6) * 5.2, 0, 0, Math.cos(k) * .6), '#c890ff', 5); });
const crystalM = mk(b => { for (let k = 0; k < 5; k++) { const a = k * 1.3, t = Math.sin(k) * .4; b.add(G.cyl(.35, 0, 1.6 + k % 3 * .5, 6), T(Math.cos(a) * .4, .7 + k % 3 * .2, Math.sin(a) * .4, Math.sin(a) * t, 0, -Math.cos(a) * t), ['#c890ff', '#8fe0ff', '#ff8fd0'][k % 3], 5); } });
const stageM = mk(b => { b.add(G.cyl(7, 7.4, 1, 28, 0, Math.PI), T(0, .5, 0), '#c9933f', 7); b.add(G.torus(7, .4, 0, Math.PI, 24, 6), T(0, 5, -1, 0, 0, 0, 1, 1, .4), '#ff5fa8', 5);
  for (let k = 0; k < 5; k++) { const x = -4 + k * 2; b.add(G.cyl(.4, .7, 3 + k % 2, 10), T(x, 2.5, -2, -.3), '#ffd21f', 5); b.add(G.cyl(.9, .5, .7, 12), T(x, 4.2 + k % 2 * .5, -2.6, -.3), '#ffd21f', 5); }
  for (let k = 0; k < 6; k++) b.add(G.sphere(10, 6), T(-5 + k * 2, 6 + Math.sin(k) * .5, -1.4, 0, 0, 0, .3), ['#ff5fa8', '#38b6ff', '#4fdc6a'][k % 3], 4); });
const iceArchM = mk(b => { b.add(G.torus(7, 1.8, 0, Math.PI, 20, 10), T(0, 0, 0, 0, 0, 0, 1, 1.2, 1), '#cfe8ff', 5); for (const s of [-1, 1]) b.add(G.cyl(.4, 0, 1.6, 6), T(s * 3, 7.4, 0, Math.PI), '#e8f6ff', 5); });

/* ---------- the things you collect ---------- */
const boneItM = mk(b => { b.add(G.cyl(.12, .12, .9, 8), T(0, .35, 0, 0, 0, Math.PI / 2), BONE, 5); for (const s of [-1, 1]) for (const t of [-1, 1]) sph(b, s * .48, .35 + t * .1, 0, .15, BONE, 5); });
const mapItM = mk(b => { b.add(G.rbox(1, .04, .7, .02), T(0, .1, 0), '#f2e2b0', 6); b.add(G.rbox(.3, .05, .05, .01), T(-.1, .13, 0, 0, .7, 0), '#e8332a', 5); b.add(G.rbox(.3, .05, .05, .01), T(-.1, .13, 0, 0, -.7, 0), '#e8332a', 5); for (const s of [-1, 1]) b.add(G.cyl(.06, .06, .74, 8), T(s * .5, .12, 0, Math.PI / 2), '#b88a4a', 6); });
const fernLeafM = mk(b => { b.add(G.cyl(.03, .02, 1.1, 5), T(0, .5, 0, .2), '#3a7a2a', 6); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) sph(b, s * .14, .15 + k * .15, .03 * k, .14, '#4fbf3a', 3, .05, .06); });
const plateM = mk(b => b.add(G.cyl(.6, 0, 1, 4), T(0, .55, 0, 0, Math.PI / 4, 0, .35, 1, 1), '#ff8a2a', 5));
const trackItemM = mk(b => { sph(b, 0, .05, 0, .4, '#8a5a2a', 6, .08, .5); for (const a of [-.55, 0, .55]) sph(b, Math.sin(a) * .5, .05, .4 + Math.cos(a) * .25, .14, '#8a5a2a', 6, .08, .28); });
const eggItM = mk(b => SPOTEGG(b, 0, .46, 0, .34, .46, '#38b6ff'));
const shellM = mk(b => { for (let k = 0; k < 14; k++) { const a = k * .55, r = .08 + k * .025; sph(b, Math.cos(a) * r * 1.4, .4 + Math.sin(a) * r * 1.4, 0, .07 + k * .012, k % 2 ? '#e8b878' : '#f2cc8f', 5, .07 + k * .012, .12); } });
const cookieM = mk(b => { b.add(G.cyl(.42, .42, .12, 18), T(0, .15, 0), '#d9a05a', 6); for (let k = 0; k < 6; k++) sph(b, Math.cos(k * 1.9) * .25, .22, Math.sin(k * 1.9) * .25, .06, '#4a2a1a', 6); });
const featherM = mk(b => { b.add(G.cyl(.02, .02, 1, 5), T(0, .5, 0, 0, 0, .3), '#ffffff', 6); sph(b, .1, .6, 0, .16, '#38b6ff', 3, .45, .05); sph(b, .08, .45, 0, .14, '#4fdc6a', 3, .3, .05); });
const clawM = mk(b => b.add(G.torus(.35, .1, 0, Math.PI * .8, 12, 6), T(0, .45, 0, 0, 0, Math.PI / 2), '#ffd21f', 5));
const bigLeafM = mk(b => { sph(b, 0, .5, 0, .45, '#3fae3a', 3, .05, .7); b.add(G.cyl(.02, .02, .9, 5), T(0, .5, 0, Math.PI / 2), '#2a6a2a', 6); });
const flowerM = mk(b => { b.add(G.cyl(.03, .03, .7, 5), T(0, .35, 0), '#3a8a2a', 6); for (let k = 0; k < 6; k++) sph(b, Math.cos(k * 1.05) * .2, .75, Math.sin(k * 1.05) * .2, .14, '#ffffff', 5, .05, .14); sph(b, 0, .77, 0, .1, '#ffd21f', 5); });
const ringItemM = mk(b => b.add(G.torus(.45, .12, 0, TAU, 20, 8), T(0, .55, 0), '#ff5fa8', 5));
const fishItemM = mk(b => { sph(b, 0, .3, 0, .28, '#7ab8e8', 5, .2, .45); b.add(G.cyl(.2, 0, .3, 3), T(0, .3, -.5, -Math.PI / 2, 0, Math.PI / 2), '#7ab8e8', 5); });
const rodM = mk(b => { b.add(G.cyl(.04, .02, 1.8, 6), T(0, .6, 0, 0, 0, .9), '#8a5a2a', 6); b.add(G.cyl(.12, .12, .1, 10), T(-.45, .28, 0, 0, 0, Math.PI / 2), '#e8332a', 5); });
const hatItemM = mk(b => { b.add(G.cyl(.65, .65, .05, 20), T(0, .2, 0), '#ffd27a', 6); sph(b, 0, .3, 0, .35, '#ffd27a', 6, .25, .35); b.add(G.cyl(.36, .36, .08, 18), T(0, .3, 0), '#ff5fa8', 5); });
const bottleM = mk(b => { b.add(G.capsule(.2, .5, 10), T(0, .45, 0, 0, 0, Math.PI / 2 - .2), '#8fe0c0', 5); b.add(G.rbox(.3, .05, .2, .02), T(0, .45, 0), '#f2e2b0', 6); });
const crystalItemM = mk(b => b.add(G.cyl(.3, 0, 1, 6), T(0, .55, 0), '#c890ff', 5));
const drumM = mk(b => { b.add(G.cyl(.5, .5, .6, 18), T(0, .35, 0), '#e8332a', 5); b.add(G.cyl(.52, .52, .05, 18), T(0, .66, 0), '#fff6e0', 6); for (const s of [-1, 1]) b.add(G.cyl(.03, .03, .7, 5), T(s * .3, .9, 0, 0, 0, s * .5), '#8a5a2a', 6); });
const noteItemM = mk(b => { sph(b, 0, .3, 0, .22, '#7a4fd0', 5, .17, .12); b.add(G.cyl(.04, .04, .8, 6), T(.18, .7, 0), '#7a4fd0', 5); b.add(G.rbox(.3, .1, .06, .02), T(.32, 1.05, 0, 0, 0, -.4), '#7a4fd0', 5); });
const snowballM = mk(b => sph(b, 0, .35, 0, .35, '#ffffff', 6));
const earmuffsM = mk(b => { b.add(G.torus(.45, .05, 0, Math.PI, 14, 5), T(0, .5, 0), '#5a5a6a', 6); for (const s of [-1, 1]) sph(b, s * .45, .45, 0, .2, '#ff5fa8', 3); });

/* ---------- shared props ---------- */
const postcardM = mapItM;
const suitcaseM = mk(b => { sph(b, 0, .6, 0, .55, '#f2e6c8', 5, .72, .55); for (let k = 0; k < 6; k++) sph(b, Math.cos(k * 1.4) * .5, .5 + Math.sin(k * 2) * .3, Math.sin(k * 1.4) * .5, .1, '#4fc84a', 5, .1, .04); });   // a lost dino egg
const stampM = mk(b => { for (let k = 0; k < 16; k++) { const a = k * .55, r = .1 + k * .035; sph(b, Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, 0, .09 + k * .016, '#ffd21f', 5, .09 + k * .016, .12); } }); // the golden ammonite
const cloudM2 = mk(b => { for (const [x, y, z, r] of [[0, 0, 0, 3], [2.6, -.4, .4, 2.3], [-2.6, -.3, -.2, 2.4], [1, 1.2, -.6, 2.2], [-1, .9, .8, 2]]) sph(b, x, y, z, r, '#ffffff', 6); });
const seagullM = mk(b => { sph(b, 0, 0, 0, .3, '#ffb07a', 6, .25, .55); for (const s of [-1, 1]) b.add(G.cyl(.7, 0, .05, 3), T(s * .7, .05, 0, 0, s * Math.PI / 2, s * .2, 1, 1, .9), '#ff9a5a', 6); b.add(G.cyl(.08, 0, .45, 6), T(0, 0, .6, Math.PI / 2), '#ffd21f', 5); b.add(G.cyl(.12, 0, .4, 6), T(0, .25, -.3, -1.2), '#e8332a', 5); }); // a little pterosaur
const signM = mk(b => { b.add(G.cyl(.12, .12, 3, 8), T(0, 1.5, 0), '#8a5a3a', 6); b.add(G.rbox(2.2, .6, .1, .05), T(.9, 2.6, 0), '#fff3d0', 6); b.add(G.cyl(.4, 0, .2, 3), T(2.15, 2.6, 0, 0, 0, -Math.PI / 2), '#fff3d0', 6); sph(b, .9, 2.6, .08, .16, '#4fc84a', 5, .16, .05); });
const gasM = mk(b => { // the hot-air station: a ranger hut with a flame sign
  b.add(G.rbox(2.4, 2.2, 2, .25), T(0, 1.1, 0), '#a8784a', 7); b.add(G.cyl(1.9, 0, 1.2, 4), T(0, 2.8, 0, 0, Math.PI / 4, 0), '#4fc84a', 6);
  b.add(G.rbox(1.6, .9, .1, .05), T(0, 1.4, 1.02), '#fff3d0', 6); sph(b, 0, 1.4, 1.1, .3, '#ff7a1f', 4, .4, .1); b.add(G.cyl(.4, .4, 1.6, 14), T(1.6, .8, 0), '#e8332a', 5); sph(b, 1.6, 1.7, 0, .4, '#e8332a', 5); });
const saddleM = mk(b => { b.add(G.rbox(1.6, .3, 1.8, .15), T(0, .1, 0), '#c9333a', 6); b.add(G.rbox(1.7, .1, 1.9, .05), T(0, -.02, 0), '#ffd21f', 6); b.add(G.cyl(.08, .08, .6, 8), T(0, .45, .7), '#6a3a1a', 6); sph(b, 0, .78, .7, .14, '#ffd21f', 5); });
const mosaM = mk(b => { // Mosasaurus jumping out of the bay (local +Z is forward)
  b.add(G.sphere(20, 12), T(0, 0, 0, 0, 0, 0, 1.2, 1.1, 4), '#3a6a9a', 3); b.add(G.sphere(16, 10), T(0, -.35, .4, 0, 0, 0, .9, .6, 3.4), '#d8eef8', 3);
  b.add(G.sphere(16, 10), T(0, .1, 4.1, 0, 0, 0, .7, .6, 1.6), '#3a6a9a', 3); for (let k = 0; k < 8; k++) for (const s of [-1, 1]) b.add(G.cyl(.06, 0, .25, 5), T(s * .35, -.25, 3.4 + k * .22, Math.PI), '#ffffff', 5);
  for (const s of [-1, 1]) { b.add(G.sphere(10, 6), T(s * .48, .3, 4.2, 0, 0, 0, .16, .2, .16), '#ffffff', 5); b.add(G.sphere(8, 5), T(s * .55, .3, 4.28, 0, 0, 0, .08, .1, .08), '#121226', 5); b.add(G.sphere(12, 6), T(s * 1.2, -.4, 1.5, 0, s * .5, s * .4, .9, .1, .5), '#2a5a8a', 3); b.add(G.sphere(10, 6), T(s * .9, -.3, -2, 0, s * .5, s * .4, .6, .1, .4), '#2a5a8a', 3); }
  b.add(G.cyl(.7, 0, 3, 10), T(0, 0, -5, -Math.PI / 2), '#3a6a9a', 3); b.add(G.sphere(12, 6), T(0, -.5, -6.4, 0, 0, 0, .15, 1, .6), '#2a5a8a', 3); });
const starItemM = mk(b => b.add(starGeo(.5, .22, .14), T(0, .5, 0), '#ffd21f', 5));
