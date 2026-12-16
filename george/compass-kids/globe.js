'use strict';
/* Compass Kids: the balloon, the landmarks, the animal friends of every country and the things you collect.
   Everything the player sees is in English. */
const cone = (b, x, y, z, r, h, col, aux = 6, seg = 12) => b.add(G.cyl(r, 0, h, seg), T(x, y + h / 2, z), col, aux);
const leg = (b, x, z, h, r, col, y0 = 0) => b.add(G.cyl(r, r * .9, h, 10), T(x, y0 + h / 2, z), col, 6);
const beak = (b, x, y, z, r, l, col, rx = Math.PI / 2) => b.add(G.cyl(r, 0, l, 10), T(x, y, z, rx), col, 5);

/* ---------- the hot-air balloon (local +Y up, basket at the origin) ---------- */
const BALLOON_C = ['#ff4a4a', '#ffd21f', '#38b6ff', '#4fdc6a', '#ff8a2a', '#b46bff'];
const envelopeM = mk(b => {
  const prof = [[0, 0], [.55, .15], [1.5, 1.2], [2.6, 3], [3.05, 4.6], [2.95, 5.9], [2.4, 7.0], [1.4, 7.7], [0, 7.95]];
  const g = G.lathe(prof, 36); const P = g.p, N = g.n, I = g.i;
  // split the lathe into vertical stripes of colour
  for (let s = 0; s < 12; s++) {
    const idx = [], map = new Map(), p = [], n = [];
    for (let t = 0; t < I.length; t += 3) {
      const col = Math.min(I[t] % 37, I[t + 1] % 37, I[t + 2] % 37); if (Math.floor(col / 3) !== s) continue;
      for (let q = 0; q < 3; q++) { const v = I[t + q]; if (!map.has(v)) { map.set(v, p.length / 3); p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); n.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); } idx.push(map.get(v)); }
    }
    b.add({ p, n, i: idx }, T(0, 2.2, 0), BALLOON_C[s % BALLOON_C.length], 5);
  }
  b.add(G.torus(.55, .06, 0, TAU, 24, 6), T(0, 2.25, 0, Math.PI / 2), '#8a5a2a', 6);
});
const basketM = mk(b => {
  b.add(G.cyl(.85, .75, .9, 20), T(0, .45, 0), '#c9933f', 7);
  b.add(G.torus(.85, .08, 0, TAU, 24, 6), T(0, .9, 0, Math.PI / 2), '#8a5a2a', 6);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .78; b.add(G.cyl(.025, .025, 1.5, 6), T(Math.cos(a) * .7, 1.65, Math.sin(a) * .7, Math.sin(a) * .1, 0, -Math.cos(a) * .1), '#5a3a1a', 6); }
  b.add(G.rbox(.5, .3, .3, .06), T(0, 2.3, 0), '#5a5a6a', 5);
  b.add(G.rbox(.7, .12, .08, .03), T(0, .55, .85), '#ffffff', 5);
});
const burnerM = mk(b => { sph(b, 0, 0, 0, .25, '#ffd21f', 4, .45, .25); sph(b, 0, .12, 0, .16, '#ff7a2a', 4, .3, .16); });

/* ---------- landmarks ---------- */
const STONE = '#d9cdb2', BRONZE = '#6a7a5a';
const braboM = mk(b => { // Brabo fountain on the Grote Markt: a wide basin, a rocky mountain of bronze creatures, the hero on top
  b.add(G.cyl(5.2, 5.5, .9, 40), T(0, .45, 0), '#bfb6a6', 8); b.add(G.torus(5.25, .28, 0, TAU, 40, 8), T(0, .92, 0, Math.PI / 2), '#d8cfbe', 7);
  b.add(G.cyl(4.95, 4.95, .2, 40), T(0, .82, 0), '#4ab0e8', 5);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(G.rbox(.5, .5, .5, .12), T(Math.cos(a) * 5.25, 1.05, Math.sin(a) * 5.25, 0, -a, 0), '#a89e8c', 8); }
  // the rocky mountain, layered and craggy
  for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + (k % 2) * .3, rr = 1.9 - (k % 3) * .35; b.add(rockGeo(k), T(Math.cos(a) * rr, 1.3 + (k % 3) * .55, Math.sin(a) * rr, 0, a, 0, 1.1, 1.2, 1.1), k % 2 ? '#5f6f52' : '#6f7f5f', 8); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .5; b.add(rockGeo(k + 20), T(Math.cos(a) * 1.05, 2.9 + (k % 2) * .4, Math.sin(a) * 1.05, 0, a, 0, .8, 1, .8), '#5f6f52', 8); }
  b.add(G.cyl(.95, 1.25, 2.8, 14), T(0, 3.2, 0), '#66765a', 8);
  // little bronze sea creatures peeking out of the rocks (water spouts)
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4, x = Math.cos(a) * 2.35, z = Math.sin(a) * 2.35; sph(b, x, 1.85, z, .38, BRONZE, 5, .3, .38); sph(b, x + Math.cos(a) * .3, 1.95, z + Math.sin(a) * .3, .13, BRONZE, 5);
    sph(b, x + Math.cos(a) * .2 - Math.sin(a) * .18, 2.12, z + Math.sin(a) * .2 + Math.cos(a) * .18, .07, '#1a1a1a', 6); sph(b, x + Math.cos(a) * .2 + Math.sin(a) * .18, 2.12, z + Math.sin(a) * .2 - Math.cos(a) * .18, .07, '#1a1a1a', 6); }
  // the bronze hero, cape flying, arm thrown high to the sky
  const y0 = 4.55;
  for (const s of [-1, 1]) { b.add(G.capsule(.17, .95, 10), T(s * .24, y0 + .6, 0, s * .08, 0, 0), BRONZE, 5); b.add(G.rbox(.3, .2, .5, .08), T(s * .24, y0 + .1, .1), BRONZE, 5); }
  b.add(G.capsule(.42, .85, 14), T(0, y0 + 1.75, 0, .08), BRONZE, 5); b.add(G.rbox(.95, .16, .55, .06), T(0, y0 + 1.35, 0), '#56664a', 5);
  b.add(G.rbox(1.0, 1.7, .08, .06), T(0, y0 + 1.65, -.42, -.35), '#56664a', 5);
  sph(b, 0, y0 + 2.75, 0, .34, BRONZE, 5); b.add(G.cyl(.36, .3, .3, 14), T(0, y0 + 2.98, 0), '#56664a', 5); cone(b, 0, y0 + 3.1, 0, .12, .45, '#56664a', 5, 8);
  b.add(G.capsule(.13, 1.05, 8), T(.5, y0 + 2.75, 0, 0, 0, -.45), BRONZE, 5); sph(b, .9, y0 + 3.3, 0, .17, BRONZE, 5);
  b.add(G.capsule(.13, .85, 8), T(-.5, y0 + 1.85, .15, .5, 0, .45), BRONZE, 5);
  b.add(G.cyl(.06, .06, 1.8, 6), T(-.75, y0 + 1.3, .45, .2, 0, .15), '#4a5a3e', 5);
});
const dropM = mk(b => b.add(G.sphere(8, 6), T(0, 0, 0, 0, 0, 0, .12, .18, .12), '#cfefff', 4));
const cathedralM = mk(b => { // Cathedral of Our Lady: a tall lacy tower and a long hall
  b.add(G.rbox(7, 7, 16, .2), T(0, 3.5, -9), '#e8e0cc', 7); b.add(G.cyl(4.8, 0, 3.4, 4), T(0, 8.7, -9, 0, Math.PI / 4, 0, 1, 1, 2.2), '#5a6a7a', 6);
  const st = [[5, 9, 0], [4.2, 6, 9], [3.4, 5, 15], [2.6, 4, 20]];
  for (const [w, h, y] of st) { b.add(G.rbox(w, h, w, .15), T(0, y + h / 2, 0), '#ece4d0', 7);
    for (const s of [-1, 1]) for (const z of [-1, 1]) cone(b, s * w * .45, y + h, z * w * .45, .3, 1.4, '#d8ceb8', 6, 6);
    for (const s of [-1, 1]) b.add(G.rbox(.6, h * .55, .1, .1), T(s * w * .22, y + h * .55, w / 2 + .02), '#5a7aa8', 5); }
  b.add(G.cyl(1.8, .2, 9, 8), T(0, 28.5, 0), '#ece4d0', 7); sph(b, 0, 33.2, 0, .3, '#ffcf3a', 5);
  b.add(G.cyl(1.1, 1.1, .1, 20), T(0, 17.5, 1.75, Math.PI / 2), '#ffffff', 5); b.add(G.rbox(.08, .8, .05, .02), T(0, 17.8, 1.82), '#22223a', 5);
});
const masM = mk(b => { // MAS museum: red stone boxes stacked with a little twist, glass waves between
  for (let k = 0; k < 7; k++) { const y = k * 3, a = k * .4;
    b.add(G.rbox(7, 2.2, 7, .1), T(0, y + 1.1, 0, 0, a, 0), '#a8432f', 7);
    b.add(G.rbox(7.4, .8, 7.4, .3), T(0, y + 2.6, 0, 0, a + .2, 0), '#8fd0ff', 5); }
  b.add(G.rbox(7, .3, 7, .05), T(0, 21.2, 0, 0, 2.8, 0), '#8a2f20', 6);
});
const atomiumM = mk(b => { // the Atomium: nine silver balls standing on one corner
  const pts = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([x, y, z]); pts.push([0, 0, 0]);
  const R = T(0, 0, 0, Math.atan(Math.SQRT1_2), 0, Math.PI / 4), s = 5.2, up = 9.1, P = pts.map(p => { const q = M4.pt(R, p); return [q[0] * s, q[1] * s + up, q[2] * s]; });
  for (const p of P) sph(b, ...p, 1.6, '#d8e2ee', 5);
  const tube = (a, c) => { const d = V.sub(c, a), l = len(d); b.add(G.cyl(.38, .38, l, 10), basis(mix3(a, c, .5), d, [1, 0, 0]), '#c2ccd8', 5); };
  for (let i = 0; i < 8; i++) { tube(P[i], P[8]); for (let j = i + 1; j < 8; j++) { const a = pts[i], c = pts[j]; if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) === 2) tube(P[i], P[j]); } }
  const low = P.reduce((m, p) => p[1] < m[1] ? p : m, P[0]); for (const k of [0, 1, 2]) { const a = k / 3 * TAU; b.add(G.cyl(.35, .35, low[1] + 2, 8), T(low[0] + Math.cos(a) * 2.6, (low[1]) / 2, low[2] + Math.sin(a) * 2.6, Math.sin(a) * .25, 0, -Math.cos(a) * .25), '#a8b2be', 5); }
});
const gableM = mk(b => { // a row of guild houses with stepped gables
  const cols = ['#e8c98a', '#d98a6a', '#f2e6c8', '#b8c8a0', '#e8a890'];
  for (let k = 0; k < 5; k++) { const x = (k - 2) * 3.2, h = 6 + (k % 2) * 1.5, c = cols[k];
    b.add(G.rbox(3, h, 3, .05), T(x, h / 2, 0), c, 7);
    for (let s = 0; s < 3; s++) b.add(G.rbox(3 - s * .9, 1, 3, .05), T(x, h + .5 + s, 0), c, 7);
    for (const y of [2, 4]) for (const dx of [-.7, .7]) b.add(G.rbox(.6, .9, .1, .05), T(x + dx, y, 1.52), '#4a6a9a', 5);
    b.add(G.rbox(.9, 1.6, .1, .05), T(x, .8, 1.52), '#6a3a2a', 6);
    b.add(G.rbox(3.2, .18, .25, .05), T(x, h - .1, 1.55), '#ffffff', 6);
    sph(b, x, h + 3.35, 0, .28, '#ffcf3a', 4); b.add(G.cyl(.04, .04, .6, 6), T(x, h + 3.1, 0), '#ffcf3a', 4); }
  b.add(G.rbox(16.4, .4, 4, .05), T(0, .2, .6), '#a89e8c', 8);
});
const boatM = mk(b => { b.add(G.rbox(1.6, .8, 4.5, .35), T(0, .4, 0), '#ffffff', 5); b.add(G.rbox(1.62, .25, 4.52, .1), T(0, .2, 0), '#e8332a', 5); b.add(G.rbox(1.1, .8, 1.6, .15), T(0, 1.1, -.4), '#38b6ff', 5); b.add(G.cyl(.15, .15, .7, 10), T(0, 1.6, -1), '#ffd21f', 5); });
const friesM = mk(b => { b.add(G.cyl(.32, .2, .6, 12), T(0, .3, 0), '#ff4a4a', 6); for (let k = 0; k < 9; k++) b.add(G.rbox(.07, .55, .07, .02), T(Math.cos(k * 2.4) * .16, .7, Math.sin(k * 2.4) * .16, Math.sin(k) * .2, 0, Math.cos(k) * .2), '#ffd84a', 6); });
const waffleM = mk(b => { b.add(G.rbox(.9, .14, .6, .06), T(0, .1, 0), '#e8a84a', 6); for (let i = -2; i <= 2; i++) b.add(G.rbox(.05, .05, .6, .01), T(i * .18, .2, 0), '#c9802a', 6); for (let j = -1; j <= 1; j++) b.add(G.rbox(.9, .05, .05, .01), T(0, .2, j * .18), '#c9802a', 6); sph(b, .1, .24, 0, .14, '#ffffff', 6, .06, .14); });
const pralineM = mk(b => { sph(b, 0, .25, 0, .28, '#5a2e1a', 5, .22, .28); b.add(G.torus(.15, .03, 0, TAU, 14, 5), T(0, .45, 0, Math.PI / 2), '#e8c98a', 5); });

const eiffelM = mk(b => {
  for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(G.cyl(.9, .5, 12, 6), T(s * 4, 5.8, z * 4, z * -.32, 0, s * .32), '#8a5a3a', 6);
  b.add(G.rbox(8, .8, 8, .1), T(0, 11, 0), '#8a5a3a', 6); b.add(G.torus(3.2, .35, 0, Math.PI, 16, 6), T(0, 7.5, 4.2, 0, 0, 0), '#8a5a3a', 6);
  b.add(G.cyl(3, 1.4, 9, 4), T(0, 15.8, 0, 0, Math.PI / 4, 0), '#8a5a3a', 6); b.add(G.rbox(3.4, .6, 3.4, .1), T(0, 20.4, 0), '#8a5a3a', 6);
  b.add(G.cyl(1.3, .25, 12, 4), T(0, 26.8, 0, 0, Math.PI / 4, 0), '#8a5a3a', 6); b.add(G.cyl(.12, .12, 2.5, 6), T(0, 33.8, 0), '#8a5a3a', 6);
});
const croissantM = mk(b => { b.add(G.torus(.42, .2, Math.PI * .1, Math.PI * .9, 12, 8), T(0, .25, 0, Math.PI / 2), '#e8a84a', 6); });
const colosseumM = mk(b => {
  b.add(G.lathe([[10, 0], [10, 9], [8.6, 9], [8.6, 0]], 40), T(), STONE, 7);
  for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; for (const y of [2, 5.2]) b.add(G.rbox(1.1, 2, .4, .3), T(Math.cos(a) * 10.05, y, Math.sin(a) * 10.05, 0, -a + Math.PI / 2, 0), '#6a5a4a', 6); }
});
const pisaM = mk(b => { const m = T(0, 0, 0, 0, 0, .09);
  for (let k = 0; k < 7; k++) { b.add(G.cyl(2, 2, 2.6, 24), X(m, T(0, 1.3 + k * 2.6, 0)), '#f6f2e6', 7); b.add(G.cyl(2.3, 2.3, .3, 24), X(m, T(0, 2.6 + k * 2.6, 0)), '#e8e0cc', 6); }
  b.add(G.cyl(1.5, 1.5, 2, 20), X(m, T(0, 19.2, 0)), '#f6f2e6', 7); });
const pizzaM = mk(b => { b.add(G.cyl(.6, .6, .08, 3), T(0, .1, 0, 0, 0, 0, 1, 1, 1), '#f2c86a', 6); for (let k = 0; k < 3; k++) sph(b, Math.cos(k * 2) * .18, .16, Math.sin(k * 2) * .18, .1, '#d0322a', 6, .03, .1); });
const gelatoM = mk(b => { b.add(G.cyl(0, .18, .5, 12), T(0, .25, 0), '#d99a4a', 6); sph(b, 0, .55, 0, .2, '#8fe3a0', 6); sph(b, 0, .75, 0, .16, '#ffb3c8', 6); });

const pyramidM = mk(b => { b.add(G.cyl(14, 0, 13, 4), T(0, 6.5, 0, 0, Math.PI / 4, 0), '#e2c27a', 7); });
const sphinxM = mk(b => { b.add(G.rbox(4, 2.4, 9, .8), T(0, 1.2, 0), '#d9b46a', 8); b.add(G.rbox(2.6, 3, 2.6, .6), T(0, 3.6, 3.4), '#d9b46a', 8); for (const s of [-1, 1]) b.add(G.rbox(.6, 2.6, 2, .2), T(s * 1.5, 3.3, 3.2), '#3a6ab8', 6); b.add(G.rbox(1.2, 1.2, 4, .4), T(0, .6, 5.6), '#d9b46a', 8); });
const palmM = mk(b => { for (let k = 0; k < 6; k++) b.add(G.cyl(.32 - k * .03, .3 - k * .03, 1.3, 8), T(Math.sin(k * .5) * .2, .65 + k * 1.25, 0, 0, 0, .05), '#9a7a4a', 8);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; sph(b, Math.cos(a) * 1.4, 7.8 - .3, Math.sin(a) * 1.4, 1.6, '#3f9a3a', 3, .18, .5); }
  for (let k = 0; k < 3; k++) sph(b, Math.cos(k * 2) * .35, 7.3, Math.sin(k * 2) * .35, .25, '#6a4a2a', 6); });
const scrollM = mk(b => { b.add(G.rbox(.9, .02, .6, .01), T(0, .15, 0), '#f2e2b0', 6); for (const s of [-1, 1]) b.add(G.cyl(.08, .08, .7, 8), T(s * .45, .15, 0, Math.PI / 2), '#b88a4a', 6); });
const scarabM = mk(b => { sph(b, 0, .2, 0, .3, '#2a8ab8', 5, .18, .4); sph(b, 0, .2, .38, .14, '#1a5a7a', 5); b.add(G.rbox(.02, .02, .7, .01), T(0, .38, 0), '#ffd21f', 5); });

const acaciaM = mk(b => { b.add(G.cyl(.35, .25, 5, 8), T(0, 2.5, 0, 0, 0, .1), '#7a5a3a', 8); for (const s of [-1, 1]) b.add(G.cyl(.15, .1, 2.5, 6), T(s * .8, 4.8, 0, 0, 0, -s * .7), '#7a5a3a', 8); sph(b, 0, 6, 0, 4, '#6a9a3a', 3, .9, 3.2); });
const zebraStripeM = mk(b => b.add(G.rbox(1, 1, 1, .05), T(), '#ffffff', 6));
const feathersM = mk(b => { for (const [c, a] of [['#e8332a', -.4], ['#ffd21f', 0], ['#38b6ff', .4]]) sph(b, Math.sin(a) * .2, .45, 0, .12, c, 6, .08, .42); });

const fujiM = mk(b => { b.add(G.lathe([[22, 0], [16, 4], [8, 12], [3.5, 18], [2.4, 19], [0, 19]], 36), T(), '#7a8ab0', 8); b.add(G.lathe([[5.2, 15.2], [3.5, 18], [2.4, 19.05], [0, 19.05]], 36), T(), '#ffffff', 6); });
const blossomM = mk(b => { b.add(G.cyl(.35, .25, 3.4, 8), T(0, 1.7, 0), '#6a4a3a', 8); for (let k = 0; k < 6; k++) { const a = k * 1.1; sph(b, Math.cos(a) * 1.3, 3.8 + Math.sin(k) * .5, Math.sin(a) * 1.3, 1.6, k % 2 ? '#ffc0d8' : '#ffd8e8', 3); } });
const craneM = mk(b => { // origami paper crane
  b.add(G.cyl(.3, 0, .6, 4), T(0, .3, 0, Math.PI / 2, Math.PI / 4, 0), '#ff6a8a', 6); for (const s of [-1, 1]) b.add(G.cyl(.25, 0, .8, 3), T(s * .4, .4, 0, 0, 0, s * 1.2), '#ff8aa8', 6);
  b.add(G.cyl(.06, 0, .7, 4), T(0, .65, .45, -.6), '#ff6a8a', 6); b.add(G.cyl(.06, 0, .6, 4), T(0, .55, -.45, .8), '#ff6a8a', 6); });
const onsenM = mk(b => { b.add(G.cyl(4, 4.2, .6, 24), T(0, .3, 0), '#6a6a72', 8); b.add(G.cyl(3.6, 3.6, .1, 24), T(0, .62, 0), '#9fe0e8', 5); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(rockGeo(k + 40), T(Math.cos(a) * 4, .8, Math.sin(a) * 4, 0, a, 0, .9), '#5a5a62', 8); } });

const wallM = mk(b => { // a long curvy piece of the Great Wall
  for (let k = 0; k < 26; k++) { const t = k / 25, x = (t - .5) * 46, z = Math.sin(t * 5) * 6, y = Math.sin(t * 3.2) * 3 + 3, a = Math.atan2(Math.cos(t * 5) * 30, 46);
    b.add(G.rbox(2.2, 5 + y, 3.2, .1), T(x, (5 + y) / 2 - 1, z, 0, -a, 0), '#b8a48a', 7);
    for (const s of [-1, 1]) b.add(G.rbox(.7, .7, .3, .05), T(x, 4.3 + y, z + s * 1.5, 0, -a, 0), '#a8947a', 7);
    if (k % 6 === 0) { b.add(G.rbox(4.5, 8 + y, 4.5, .1), T(x, (8 + y) / 2 - 1, z), '#a8947a', 7); b.add(G.cyl(3.4, 0, 2, 4), T(x, 8 + y, z, 0, Math.PI / 4, 0), '#8a3a2a', 6); } }
});
const bambooM = mk(b => { for (let k = 0; k < 5; k++) { const x = Math.cos(k * 2.4) * .8, z = Math.sin(k * 2.4) * .8, h = 6 + (k % 3) * 1.5; for (let j = 0; j < h; j += 1.2) b.add(G.cyl(.14, .14, 1.15, 8), T(x, j + .6, z), '#7ac84a', 5); sph(b, x + .3, h, z, .6, '#5ab83a', 3, .15, .5); } });
const lanternM2 = mk(b => { sph(b, 0, .5, 0, .4, '#e8332a', 5, .45, .4); b.add(G.cyl(.18, .18, .1, 12), T(0, .97, 0), '#ffd21f', 5); b.add(G.cyl(.18, .18, .1, 12), T(0, .05, 0), '#ffd21f', 5); for (let k = 0; k < 4; k++) b.add(G.cyl(.015, .015, .3, 4), T(Math.cos(k) * .1, -.15, Math.sin(k) * .1), '#ffd21f', 5); });
const kiteM = mk(b => { b.add(G.cyl(.55, 0, .02, 4), T(0, .6, 0, Math.PI / 2, Math.PI / 4, 0, 1, 1, 1.5), '#ffd21f', 6); b.add(G.cyl(.4, 0, .025, 4), T(0, .6, .02, Math.PI / 2, Math.PI / 4, 0, 1, 1, 1.4), '#e8332a', 6); for (let k = 0; k < 4; k++) sph(b, 0, .0 - k * .22, 0, .07, ['#38b6ff', '#4fdc6a'][k % 2], 6); });

const tajM = mk(b => {
  b.add(G.rbox(24, 1.2, 24, .1), T(0, .6, 0), '#f6f2ea', 6);
  b.add(G.rbox(12, 9, 12, .3), T(0, 5.7, 0), '#fbf8f2', 6); for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(G.rbox(3.2, 4, .1, .05), T(s * 3, 6, z * 6.02), '#d8d0c4', 6);
  b.add(G.lathe([[0, 0], [4.2, 0], [5.2, 2.4], [5, 4.6], [3.6, 6.4], [1.6, 7.6], [.3, 8.6], [0, 9.6]], 32), T(0, 10, 0), '#fbf8f2', 6);
  for (const s of [-1, 1]) for (const z of [-1, 1]) { b.add(G.cyl(.7, .55, 14, 12), T(s * 10.5, 8, z * 10.5), '#f6f2ea', 6); sph(b, s * 10.5, 15.4, z * 10.5, .9, '#f6f2ea', 6); }
  b.add(G.rbox(4, .1, 20, .02), T(0, 1.25, 22), '#5ab8e8', 5);
});
const spiceM = mk(b => { b.add(G.cyl(.35, .3, .4, 14), T(0, .2, 0), '#c9933f', 6); sph(b, 0, .42, 0, .3, ['#ff8a1a', '#e8332a', '#ffd21f'][0], 3, .14, .3); });

const pineM = mk(b => { b.add(G.cyl(.3, .25, 1.6, 8), T(0, .8, 0), '#6a4a3a', 8); for (let k = 0; k < 4; k++) cone(b, 0, 1.2 + k * 1.6, 0, 2.6 - k * .55, 2.6, '#2f7a4a', 3, 10); });
const mapleM = mk(b => { b.add(G.cyl(.35, .25, 3, 8), T(0, 1.5, 0), '#6a4a3a', 8); for (let k = 0; k < 5; k++) { const a = k * 1.3; sph(b, Math.cos(a) * 1.1, 3.6 + Math.sin(k) * .4, Math.sin(a) * 1.1, 1.5, k % 2 ? '#e8432a' : '#ff8a2a', 3); } });
const mapleLeafM = mk(b => { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .55; sph(b, Math.cos(a) * .25, .4 + Math.sin(-a) * .25, 0, .2, '#e8332a', 6, .2, .05); } b.add(G.cyl(.02, .02, .4, 5), T(0, .1, 0), '#8a2a1a', 6); });
const cnTowerM = mk(b => { // CN Tower, Toronto: a slim concrete needle with a round pod and a tall antenna
  b.add(G.rbox(5, 1, 5, .3), T(0, .5, 0), '#b8b0a0', 8);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; b.add(G.cyl(.9, .35, 22, 8), T(Math.cos(a) * .7, 11, Math.sin(a) * .7), '#d8d2c6', 7); }
  b.add(G.cyl(1.2, .6, 26, 12), T(0, 13, 0), '#e2ddd2', 7);
  b.add(G.cyl(2.4, 2.8, 1.2, 24), T(0, 25, 0), '#d8d2c6', 7); b.add(G.cyl(3, 3, 1.4, 24), T(0, 26.3, 0), '#4a6a9a', 5); b.add(G.cyl(2.8, 2.2, 1.2, 24), T(0, 27.6, 0), '#d8d2c6', 7);
  b.add(G.cyl(1.4, 1.4, .8, 16), T(0, 32, 0), '#4a6a9a', 5); b.add(G.cyl(.5, .3, 6, 10), T(0, 30, 0), '#e2ddd2', 7);
  b.add(G.cyl(.25, .08, 9, 8), T(0, 37, 0), '#c9c2b4', 6); sph(b, 0, 41.6, 0, .25, '#ff4040', 4); });
const mountainM = mk(b => { b.add(G.lathe([[9, 0], [6, 5], [2.5, 11], [0, 13]], 9), T(), '#7a8090', 8); b.add(G.lathe([[3.6, 9], [2.5, 11], [0, 13.05]], 9), T(), '#ffffff', 6); });

const libertyM = mk(b => {
  b.add(G.rbox(7, 7, 7, .2), T(0, 3.5, 0), '#c9b89a', 7); b.add(G.rbox(5, 5, 5, .2), T(0, 9.5, 0), '#d8c8aa', 7);
  b.add(G.cyl(1.6, 1.1, 7, 14), T(0, 15.5, 0), '#6fb8a0', 6); sph(b, 0, 19.6, 0, 1, '#6fb8a0', 6);
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .4; b.add(G.cyl(.15, 0, 1, 5), T(Math.cos(a) * 1.1, 20.6, -Math.sin(a) * .4, 0, 0, a + Math.PI / 2), '#6fb8a0', 6); }
  b.add(G.capsule(.3, 3, 8), T(1.2, 20.5, 0, 0, 0, -.15), '#6fb8a0', 6); b.add(G.cyl(.35, .25, .8, 10), T(1.5, 22.5, 0), '#6fb8a0', 6); sph(b, 1.5, 23.2, 0, .45, '#ffb02e', 4);
  b.add(G.rbox(1.2, 1.6, .3, .05), T(-1.3, 15.5, .9, 0, 0, .3), '#6fb8a0', 6);
});
const towerM = mk(b => { const cols = ['#9fb8d8', '#c8d0dc', '#8aa0c0', '#b0c4dc'];
  for (let k = 0; k < 6; k++) { const x = (k % 3 - 1) * 7, z = Math.floor(k / 3) * 7, h = 14 + ((k * 7) % 5) * 4; b.add(G.rbox(5, h, 5, .1), T(x, h / 2, z), cols[k % 4], 5);
    for (let y = 2; y < h; y += 2.2) b.add(G.rbox(5.05, .35, 5.05, .02), T(x, y, z), '#5a6a8a', 5); } });
const starItemM = mk(b => b.add(starGeo(.5, .22, .14), T(0, .5, 0), '#ffd21f', 5));

const stepPyrM = mk(b => { for (let k = 0; k < 7; k++) b.add(G.rbox(20 - k * 2.6, 1.8, 20 - k * 2.6, .1), T(0, .9 + k * 1.8, 0), '#c9b07a', 7);
  b.add(G.rbox(4, 3, 4, .1), T(0, 14, 0), '#b8a06a', 7); b.add(G.rbox(3, 13, .4, .05), T(0, 6.5, 10.3 - 6.5 * .18, -.7), '#a8905a', 7); });
const cactusM = mk(b => { b.add(G.capsule(.5, 4, 10), T(0, 2.2, 0), '#4f9a4a', 3); for (const s of [-1, 1]) { b.add(G.capsule(.32, 1.2, 8), T(s * .9, 2.4 + s * .3, 0, 0, 0, s * Math.PI / 2), '#4f9a4a', 3); b.add(G.capsule(.32, 1.6, 8), T(s * 1.45, 3.2 + s * .3, 0), '#4f9a4a', 3); } sph(b, 0, 4.5, 0, .25, '#ff5fa8', 6); });
const maracaM = mk(b => { sph(b, 0, .55, 0, .3, '#ff5fa8', 5, .35, .3); b.add(G.cyl(.06, .06, .5, 8), T(0, .15, 0), '#c9933f', 6); for (let k = 0; k < 3; k++) b.add(G.torus(.3, .03, 0, TAU, 14, 4), T(0, .45 + k * .1, 0, Math.PI / 2), ['#ffd21f', '#38b6ff', '#4fdc6a'][k], 5); });

const waxPalmM = mk(b => { for (let k = 0; k < 14; k++) b.add(G.cyl(.25, .23, 1.3, 8), T(0, .65 + k * 1.25, 0), '#d8d0c0', 8);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; sph(b, Math.cos(a) * 1.2, 17.6, Math.sin(a) * 1.2, 1.4, '#3f8a3a', 3, .15, .45); } });
const coffeeM = mk(b => { for (let k = 0; k < 4; k++) sph(b, Math.cos(k * 1.6) * .5, 1 + (k % 2) * .4, Math.sin(k * 1.6) * .5, .8, '#2f7a3a', 3); for (let k = 0; k < 8; k++) sph(b, Math.cos(k * 2.3) * .9, .9 + (k % 3) * .3, Math.sin(k * 2.3) * .9, .1, '#d0322a', 5); });
const beanM = mk(b => { sph(b, 0, .25, 0, .25, '#6a3a1a', 5, .2, .32); b.add(G.rbox(.02, .02, .45, .01), T(0, .45, 0), '#3a1a0a', 6); });
const casitaM = mk(b => { const cols = ['#ffd21f', '#38b6ff', '#ff5fa8', '#4fdc6a', '#ff8a2a'];
  for (let k = 0; k < 5; k++) { const x = (k - 2) * 3.4; b.add(G.rbox(3.2, 3.4, 3.2, .05), T(x, 1.7, 0), cols[k], 7); b.add(G.rbox(3.6, .3, 3.8, .05), T(x, 3.55, 0), '#b8502a', 6); b.add(G.rbox(.9, 1.6, .1, .03), T(x, .8, 1.62), '#6a3a2a', 6); b.add(G.rbox(.4, .2, .5, .03), T(x + 1, 2.3, 1.75), '#ff4a6a', 6); } });

const machuM = mk(b => { for (let k = 0; k < 6; k++) b.add(G.rbox(22 - k * 3, 1.4, 12 - k, .1), T(0, .7 + k * 1.4, -k * .6), k % 2 ? '#7ab85a' : '#6aa84a', 2);
  for (let k = 0; k < 6; k++) b.add(G.rbox(2.4, 2, 2.4, .05), T((k % 3 - 1) * 4, 9.4, -4 + Math.floor(k / 3) * 3), '#b8b0a0', 7);
  b.add(G.lathe([[7, 0], [5, 6], [2.5, 14], [1, 19], [0, 20]], 9), T(4, 0, -14), '#5a7a4a', 8); });
const llamaWoolM = yarnM;

const sugarloafM = mk(b => { b.add(G.lathe([[8, 0], [8.4, 4], [7.2, 10], [5, 15], [2, 18], [0, 18.6]], 18), T(0, 0, 0, 0, 0, 0, 1, 1, .8), '#7a7a6a', 8); for (let k = 0; k < 10; k++) sph(b, Math.cos(k) * 7, 2 + (k % 3), Math.sin(k) * 5.6, 2.2, '#3f8a3a', 3); });
const jungleM = mk(b => { b.add(G.cyl(.5, .4, 8, 8), T(0, 4, 0), '#6a4a3a', 8); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; sph(b, Math.cos(a) * 1.8, 8 + Math.sin(k) * .6, Math.sin(a) * 1.8, 2.4, k % 2 ? '#2f8a3a' : '#3fa04a', 3); } });
const bananaM = mk(b => { b.add(G.torus(.4, .1, .4, 2.4, 12, 6), T(0, .4, 0), '#ffd21f', 6); b.add(G.cyl(.03, .03, .12, 5), T(.12, .78, 0), '#6a4a2a', 6); });

const operaM = mk(b => { b.add(G.rbox(20, 2, 12, .2), T(0, 1, 0), '#d8b89a', 7);
  for (const [x, s, r] of [[-6, 1, 0], [-1.5, .85, 0], [2.6, .7, 0], [6.4, .55, 0], [-5, .7, Math.PI], [-1, .6, Math.PI], [3, .5, Math.PI]])
    b.add(G.lathe([[0, 0], [3.5, 0], [3.2, 3], [2.3, 5.6], [1, 7.5], [0, 8]], 18), X(T(x, 2, r ? -2.5 : 1.5, 0, r, 0, s * .9, s * 1.3, s * 1.2), T(0, 0, 0, -.5, 0, 0, 1, 1, .5)), '#fbfbf6', 5); });
const uluruM = mk(b => { b.add(rockGeo(99), T(0, 2, 0, 0, 0, 0, 16, 7, 8), '#c8582a', 8); });
const gumM = mk(b => { b.add(G.cyl(.35, .25, 5, 8), T(0, 2.5, 0, 0, 0, .1), '#e0dcd0', 8); for (let k = 0; k < 4; k++) sph(b, Math.cos(k * 1.6) * 1.2, 5.6 + Math.sin(k) * .6, Math.sin(k * 1.6) * 1.2, 1.7, '#8aa86a', 3); });
const kiwiFruitM = mk(b => { sph(b, 0, .3, 0, .3, '#8a6a3a', 3, .28, .34); sph(b, 0, .3, .3, .25, '#8fc83a', 5, .22, .05); sph(b, 0, .3, .33, .07, '#fffbe0', 5, .07, .02); });

const iglooM = mk(b => { b.add(G.sphere(24, 12), T(0, 0, 0, 0, 0, 0, 4, 3.2, 4), '#f2f8ff', 6); b.add(G.cyl(1.4, 1.4, 2.6, 16), T(0, 1.2, 3.8, Math.PI / 2), '#f2f8ff', 6); b.add(G.cyl(1, 1, 2.7, 16), T(0, 1.2, 3.85, Math.PI / 2), '#2a3a5a', 6); });
const stationM = mk(b => { b.add(G.rbox(10, 3.6, 5, .3), T(0, 3.2, 0), '#e8432a', 5); for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(G.cyl(.2, .2, 1.5, 8), T(s * 4, .75, z * 2), '#5a5a6a', 5); for (let k = 0; k < 4; k++) b.add(G.rbox(1.2, .8, .1, .05), T(-3 + k * 2, 3.6, 2.52), '#8fd0ff', 5); b.add(flagGeo(), T(6, 0, 0), '#ffffff', 5); });
function flagGeo() { const g = G.cyl(.06, .06, 6, 6); for (let j = 1; j < g.p.length; j += 3) g.p[j] += 3; return g; }
const fishItemM = mk(b => { sph(b, 0, .3, 0, .28, '#7ab8e8', 5, .2, .45); b.add(G.cyl(.2, 0, .3, 3), T(0, .3, -.5, -Math.PI / 2, 0, Math.PI / 2), '#7ab8e8', 5); });

const postcardM = mk(b => { b.add(G.rbox(1, .04, .7, .02), T(0, .1, 0), '#fff8e8', 6); b.add(G.rbox(.4, .05, .3, .01), T(.22, .13, .12), '#38b6ff', 5); b.add(G.rbox(.4, .05, .05, .01), T(-.2, .13, -.15), '#ff7a2f', 5); });
const suitcaseM = mk(b => { b.add(G.rbox(1.4, 1, .6, .12), T(0, .5, 0), '#ff7a2f', 6); b.add(G.torus(.2, .05, 0, Math.PI, 10, 5), T(0, 1, 0), '#3a3a4a', 6); for (const s of [-1, 1]) b.add(G.rbox(.12, 1.02, .62, .02), T(s * .4, .5, 0), '#8a4a1a', 6); b.add(starGeo(.16, .07, .03), T(0, .55, .32), '#ffd21f', 5); });
const stampM = mk(b => { b.add(G.rbox(1, 1, .06, .05), T(), '#ffffff', 5); b.add(G.rbox(.8, .8, .07, .02), T(), '#ff7a2f', 5); b.add(starGeo(.25, .11, .04), T(0, 0, .05), '#ffd21f', 5); });
const cloudM2 = mk(b => { for (const [x, y, z, r] of [[0, 0, 0, 3], [2.6, -.4, .4, 2.3], [-2.6, -.3, -.2, 2.4], [1, 1.2, -.6, 2.2], [-1, .9, .8, 2]]) sph(b, x, y, z, r, '#ffffff', 6); });
const seagullM = mk(b => { sph(b, 0, 0, 0, .3, '#ffffff', 6, .25, .5); for (const s of [-1, 1]) b.add(G.rbox(1.1, .05, .35, .04), T(s * .6, .05, 0, 0, 0, s * .25), '#ffffff', 6); b.add(G.cyl(.06, 0, .2, 6), T(0, 0, .55, Math.PI / 2), '#ffb02e', 5); });
const signM = mk(b => { b.add(G.cyl(.12, .12, 3, 8), T(0, 1.5, 0), '#8a5a3a', 6); b.add(G.rbox(2.2, .6, .1, .05), T(.9, 2.6, 0), '#fff3d0', 6); b.add(G.cyl(.4, 0, .2, 3), T(2.15, 2.6, 0, 0, 0, -Math.PI / 2), '#fff3d0', 6); });
const gasM = mk(b => { // the hot-air station: a little burner hut with a flag
  b.add(G.rbox(2.4, 2.2, 2, .25), T(0, 1.1, 0), '#ffd21f', 5); b.add(G.cyl(1.9, 0, 1.2, 4), T(0, 2.8, 0, 0, Math.PI / 4, 0), '#ff7a2f', 6);
  b.add(G.rbox(1.6, .9, .1, .05), T(0, 1.4, 1.02), '#fff3d0', 6); b.add(G.cyl(.4, .4, 1.6, 14), T(1.6, .8, 0), '#e8332a', 5); sph(b, 1.6, 1.7, 0, .4, '#e8332a', 5); });

/* ---------- the animal friends ---------- */
const mkA = f => mk(f);
// Pieter the Pigeon (Belgium)
const pigeonBody = mkA(b => { sph(b, 0, 1, 0, .62, '#8a96b0', 6, .58, .72); sph(b, 0, 1.15, .32, .42, '#6a8a8a', 5, .4, .36); sph(b, 0, .9, .38, .36, '#b8c0d4', 6);
  for (const s of [-1, 1]) { sph(b, s * .55, 1.05, -.1, .2, '#7a86a0', 6, .4, .55); leg(b, s * .2, .1, .45, .05, '#ff7a5a', .02); sph(b, s * .2, .04, .2, .1, '#ff7a5a', 6, .06, .16); }
  sph(b, 0, 1.05, -.75, .25, '#5a6680', 6, .1, .35); b.add(G.torus(.36, .07, 0, TAU, 18, 6), T(0, 1.45, .18, Math.PI / 2 - .3), '#e8332a', 6); b.add(G.rbox(.16, .4, .06, .03), T(.2, 1.2, .48, .2, 0, .2), '#e8332a', 6); });
const pigeonHead = mkA(b => { sph(b, 0, 0, 0, .34, '#8a96b0', 6); eyes(b, .14, .08, .24, .09); beak(b, 0, -.02, .44, .07, .22, '#ffb02e'); sph(b, 0, .05, .32, .06, '#ffffff', 6); });
// Coco the Rooster (France)
const roosterBody = mkA(b => { sph(b, 0, 1, 0, .6, '#f2e6c8', 6, .62, .7); for (const [c, a] of [['#3a5ad8', -.5], ['#ffffff', 0], ['#e8332a', .5]]) sph(b, Math.sin(a) * .25, 1.5, -.7, .14, c, 6, .14, .6);
  for (const s of [-1, 1]) { sph(b, s * .55, 1.05, 0, .18, '#e8c88a', 6, .38, .5); leg(b, s * .2, .05, .5, .05, '#ffb02e'); } });
const roosterHead = mkA(b => { sph(b, 0, 0, 0, .3, '#f2e6c8', 6); for (let k = 0; k < 3; k++) sph(b, 0, .3 + Math.sin(k) * .02, -.12 + k * .12, .1, '#e8332a', 6); eyes(b, .12, .06, .22, .08); beak(b, 0, -.04, .38, .06, .18, '#ffb02e'); sph(b, 0, -.2, .25, .07, '#e8332a', 6, .06, .12); });
// Pippo the Hedgehog (Italy), a pizza chef
const hedgeBody = mkA(b => { sph(b, 0, .75, 0, .62, '#e8c8a0', 6, .7, .62); for (let k = 0; k < 60; k++) { const n = randDir(); if (n[2] > .35 || n[1] < -.3) continue; b.add(G.cyl(.06, 0, .45, 5), basis(add([0, .75, 0], mul(n, .62)), n, [0, 0, 1]), '#6a4a3a', 6); }
  b.add(G.rbox(.8, .5, .1, .08), T(0, .55, .6), '#ffffff', 6); for (const s of [-1, 1]) { sph(b, s * .25, .08, .2, .13, '#c89a70', 6, .1, .18); sph(b, s * .55, .7, .3, .12, '#e8c8a0', 6); } });
const hedgeHead = mkA(b => { sph(b, 0, 0, 0, .32, '#e8c8a0', 6, .3, .34); b.add(G.cyl(.15, .06, .25, 10), T(0, -.04, .38, Math.PI / 2), '#e8c8a0', 6); sph(b, 0, -.04, .52, .07, '#2a1a1a', 5); eyes(b, .13, .1, .24, .08);
  b.add(G.cyl(.28, .28, .25, 16), T(0, .38, -.02), '#ffffff', 6); for (const [x, z] of [[0, 0], [.12, .1], [-.12, .1], [.1, -.12], [-.1, -.12]]) sph(b, x, .58, z, .16, '#ffffff', 6); });
// Kamal the Camel (Egypt)
const camelBody = mkA(b => { sph(b, 0, 1.6, 0, .7, '#d9a85a', 6, .55, .95); sph(b, 0, 2.25, -.1, .45, '#d9a85a', 6, .45, .4);
  for (const s of [-1, 1]) for (const z of [-1, 1]) { leg(b, s * .3, z * .55, 1.35, .1, '#d9a85a'); sph(b, s * .3, .05, z * .55 + .05, .14, '#c89048', 6, .06, .16); }
  b.add(G.cyl(.18, .14, 1, 10), T(0, 2.1, .9, -.7), '#d9a85a', 6); b.add(G.rbox(1, .12, .8, .05), T(0, 2.62, -.1), '#e8332a', 6); sph(b, 0, 1.6, -.95, .08, '#a87a3a', 6); });
const camelHead = mkA(b => { sph(b, 0, 0, 0, .28, '#d9a85a', 6, .26, .34); b.add(G.cyl(.18, .16, .4, 10), T(0, -.08, .3, Math.PI / 2), '#d9a85a', 6); sph(b, 0, -.08, .52, .18, '#e8c080', 6, .17, .1);
  for (const s of [-1, 1]) { sph(b, s * .07, -.05, .6, .03, '#5a3a1a', 6); sph(b, s * .22, .22, -.1, .07, '#c89048', 6, .05, .1); } eyes(b, .14, .12, .16, .08); });
// Twiga the Giraffe (Kenya)
const giraffeBody = mkA(b => { sph(b, 0, 2.1, 0, .6, '#f2c060', 6, .55, .85); for (const s of [-1, 1]) for (const z of [-1, 1]) leg(b, s * .26, z * .5, 1.9, .09, '#f2c060');
  b.add(G.cyl(.2, .15, 2.4, 10), T(0, 3.3, .55, .3), '#f2c060', 6); for (let k = 0; k < 14; k++) { const n = randDir(); if (n[1] < -.2) continue; sph(b, n[0] * .56, 2.1 + n[1] * .52, n[2] * .82, .13, '#a8642a', 6, .13, .04); } });
const giraffeHead = mkA(b => { sph(b, 0, 0, 0, .26, '#f2c060', 6, .24, .3); b.add(G.cyl(.16, .14, .36, 10), T(0, -.06, .28, Math.PI / 2), '#f2c060', 6);
  for (const s of [-1, 1]) { b.add(G.cyl(.04, .04, .3, 6), T(s * .1, .3, -.06), '#a8642a', 6); sph(b, s * .1, .46, -.06, .06, '#a8642a', 6); sph(b, s * .26, .1, -.08, .06, '#f2c060', 6, .05, .12); } eyes(b, .13, .1, .16, .08); });
// Momo the Snow Monkey (Japan), always in the hot spring
const monkeyBody = mkA(b => { sph(b, 0, .8, 0, .55, '#c8b8a8', 3, .55, .5); for (const s of [-1, 1]) { sph(b, s * .5, .75, .15, .15, '#c8b8a8', 3, .15, .35); sph(b, s * .25, .25, .25, .16, '#c8b8a8', 3); } });
const monkeyHead = mkA(b => { sph(b, 0, 0, 0, .38, '#c8b8a8', 3); sph(b, 0, -.03, .2, .26, '#ff8a8a', 6, .22, .2); eyes(b, .1, .04, .38, .07); for (const s of [-1, 1]) sph(b, s * .34, 0, 0, .1, '#ff8a8a', 6); b.add(G.rbox(.4, .1, .3, .04), T(0, .38, 0), '#ffffff', 6); });
// Bao the Panda (China), who falls asleep all the time
const pandaBody = mkA(b => { sph(b, 0, .85, 0, .7, '#ffffff', 6, .72, .62); b.add(G.torus(.55, .2, 0, TAU, 20, 8), T(0, 1.2, 0, Math.PI / 2), '#22222a', 6);
  for (const s of [-1, 1]) { sph(b, s * .62, 1.0, .25, .22, '#22222a', 6, .2, .4); sph(b, s * .38, .2, .35, .25, '#22222a', 6); } b.add(G.cyl(.06, .06, 1.2, 8), T(.65, 1, .45, .3, 0, .2), '#7ac84a', 5); });
const pandaHead = mkA(b => { sph(b, 0, 0, 0, .45, '#ffffff', 6); for (const s of [-1, 1]) { sph(b, s * .36, .34, -.05, .15, '#22222a', 6); sph(b, s * .16, .06, .36, .12, '#22222a', 6, .1, .14, .06); } eyes(b, .16, .08, .4, .06); sph(b, 0, -.1, .44, .07, '#22222a', 6); });
// Tara the Elephant (India)
const elephantBody = mkA(b => { sph(b, 0, 1.5, 0, .85, '#9aa0b0', 6, .8, 1); for (const s of [-1, 1]) for (const z of [-1, 1]) leg(b, s * .4, z * .55, 1.1, .22, '#9aa0b0');
  b.add(G.rbox(1.1, .1, 1, .04), T(0, 2.3, 0), '#ff5fa8', 6); b.add(G.rbox(1.12, .06, 1.02, .02), T(0, 2.24, 0), '#ffd21f', 5); b.add(G.cyl(.05, .02, .5, 6), T(0, 1.4, -1, .6), '#9aa0b0', 6); });
const elephantHead = mkA(b => { sph(b, 0, 0, 0, .55, '#9aa0b0', 6); for (const s of [-1, 1]) { sph(b, s * .6, .05, -.1, .5, '#b0b6c4', 6, .08, .55); b.add(G.cyl(.06, .02, .4, 8), T(s * .25, -.25, .45, 1.3), '#fffaf0', 5); }
  for (let k = 0; k < 6; k++) b.add(G.cyl(.15 - k * .015, .14 - k * .015, .25, 10), T(0, -.2 - k * .2, .5 + Math.sin(k * .4) * .15, .3 - k * .12), '#9aa0b0', 6); eyes(b, .22, .15, .45, .08); });
// Maple the Moose (Canada)
const mooseBody = mkA(b => { sph(b, 0, 1.6, 0, .75, '#7a4a2a', 6, .7, .95); for (const s of [-1, 1]) for (const z of [-1, 1]) leg(b, s * .32, z * .55, 1.3, .1, '#5a3a1a');
  b.add(G.torus(.42, .08, 0, TAU, 18, 6), T(0, 2.1, .6, Math.PI / 2 - .6), '#e8332a', 6); for (let k = 0; k < 5; k++) b.add(G.rbox(.84, .04, .02, .01), T(0, 2.1, .6, 0, 0, 0, 1, 1, 1), '#ffffff', 5); });
const mooseHead = mkA(b => { sph(b, 0, 0, 0, .34, '#7a4a2a', 6); b.add(G.cyl(.22, .26, .55, 10), T(0, -.1, .38, Math.PI / 2), '#7a4a2a', 6); sph(b, 0, -.12, .66, .24, '#8a5a3a', 6);
  for (const s of [-1, 1]) { sph(b, s * .08, -.08, .88, .04, '#2a1a0a', 6); const m = T(s * .3, .3, -.05, 0, 0, s * -.4); b.add(G.rbox(.7, .08, .4, .1), X(m, T(s * .35, .1, 0)), '#e8d8b0', 6); for (let k = 0; k < 4; k++) b.add(G.cyl(.04, 0, .3, 5), X(m, T(s * (.1 + k * .18), .3, 0)), '#e8d8b0', 6); }
  eyes(b, .16, .12, .25, .08); });
// Ace the Eagle (USA)
const eagleBody = mkA(b => { sph(b, 0, 1, 0, .58, '#5a3a2a', 6, .65, .7); for (const s of [-1, 1]) { sph(b, s * .6, 1.05, -.05, .22, '#4a2a1a', 6, .45, .62); leg(b, s * .2, .05, .4, .06, '#ffb02e'); } sph(b, 0, .95, -.7, .2, '#ffffff', 6, .1, .35); });
const eagleHead = mkA(b => { sph(b, 0, 0, 0, .34, '#ffffff', 6); b.add(G.cyl(.1, 0, .3, 10), T(0, -.06, .42, Math.PI / 2 + .4), '#ffb02e', 5); eyes(b, .14, .08, .25, .08); b.add(G.rbox(.4, .06, .12, .02), T(0, .2, .26, -.3), '#5a3a2a', 6); });
// Axel the Axolotl (Mexico)
const axoBody = mkA(b => { sph(b, 0, .5, 0, .48, '#ffb3c8', 5, .4, .7); b.add(G.cyl(.25, .02, .9, 10), T(0, .5, -.95, -Math.PI / 2), '#ffb3c8', 5); for (const s of [-1, 1]) for (const z of [-1, 1]) sph(b, s * .45, .15, z * .35, .1, '#ffb3c8', 5, .2, .08); });
const axoHead = mkA(b => { sph(b, 0, 0, 0, .45, '#ffb3c8', 5, .55, .38); eyes(b, .28, .1, .25, .08); smile(b, -.1, .35, '#c84a6a', .2);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sph(b, s * (.5 + k * .03), .25 - k * .18, -.05, .14, '#ff5f8a', 5, .25, .06); b.add(G.rbox(.6, .2, .1, .05), T(0, .38, .05), '#4fdc6a', 6); });
// Kiki the Hummingbird (Colombia), never stops buzzing
const hummerBody = mkA(b => { sph(b, 0, 0, 0, .32, '#2fd0a0', 5, .3, .55); sph(b, 0, -.05, .2, .22, '#e8332a', 5); b.add(G.cyl(.08, 0, .4, 8), T(0, 0, -.6, -Math.PI / 2), '#2f8a7a', 5); });
const hummerHead = mkA(b => { sph(b, 0, 0, 0, .22, '#2fd0a0', 5); eyes(b, .09, .04, .16, .06); b.add(G.cyl(.025, .01, .5, 6), T(0, -.03, .42, Math.PI / 2), '#2a2a2a', 5); });
const hummerWing = mkA(b => sph(b, .35, 0, 0, .35, '#8ff0d8', 5, .03, .14));
// Lola the Llama (Peru)
const llamaBody = mkA(b => { sph(b, 0, 1.3, 0, .55, '#fbf3e6', 3, .5, .8); for (const s of [-1, 1]) for (const z of [-1, 1]) leg(b, s * .22, z * .45, 1.1, .09, '#fbf3e6');
  b.add(G.cyl(.22, .18, 1.1, 10), T(0, 2, .5, .2), '#fbf3e6', 3); b.add(G.rbox(.9, .15, .8, .06), T(0, 1.82, 0), '#e8332a', 6); for (let k = 0; k < 4; k++) b.add(G.rbox(.92, .04, .82, .02), T(0, 1.76 - k * .06, 0), ['#ffd21f', '#38b6ff', '#4fdc6a', '#ff5fa8'][k], 6); });
const llamaHead = mkA(b => { sph(b, 0, 0, 0, .26, '#fbf3e6', 3); b.add(G.cyl(.14, .13, .3, 10), T(0, -.08, .25, Math.PI / 2), '#f2e6d4', 6); for (const s of [-1, 1]) { b.add(G.cyl(.06, .02, .35, 6), T(s * .14, .3, -.05, 0, 0, s * -.3), '#fbf3e6', 3); sph(b, s * .14, .5, -.05, .05, '#ff5fa8', 6); } eyes(b, .12, .1, .16, .08); });
// Tuca the Toucan (Brazil)
const toucanBody = mkA(b => { sph(b, 0, 1, 0, .5, '#22222a', 6, .62, .5); sph(b, 0, 1.15, .32, .3, '#ffffff', 6, .3, .2); for (const s of [-1, 1]) { sph(b, s * .45, 1, -.05, .18, '#22222a', 6, .4, .45); leg(b, s * .15, 0, .45, .05, '#38b6ff'); } sph(b, 0, .9, -.55, .16, '#e8332a', 6, .1, .3); });
const toucanHead = mkA(b => { sph(b, 0, 0, 0, .3, '#22222a', 6); for (const s of [-1, 1]) sph(b, s * .22, .03, .1, .12, '#38b6ff', 6, .02, .1); eyes(b, .18, .06, .2, .07);
  b.add(G.lathe([[0, 0], [.18, .05], [.2, .3], [.14, .6], [0, .78]], 14), T(0, -.04, .22, Math.PI / 2, 0, 0, 1, 1, .9), '#ff8a1a', 5); b.add(G.cyl(.04, 0, .2, 6), T(0, -.04, .95, Math.PI / 2), '#e8332a', 5); });
// Skip the Kangaroo (Australia)
const roo_Body = mkA(b => { sph(b, 0, 1.1, 0, .55, '#c87a4a', 6, .7, .55); sph(b, 0, .95, .3, .3, '#e8b088', 6, .4, .2); for (const s of [-1, 1]) { sph(b, s * .3, .45, 0, .25, '#c87a4a', 6, .3, .45); sph(b, s * .3, .07, .25, .12, '#a85a3a', 6, .07, .32); sph(b, s * .3, 1.4, .35, .08, '#c87a4a', 6, .2, .08); }
  b.add(G.cyl(.18, .05, 1.4, 10), T(0, .6, -.9, -1.1), '#c87a4a', 6); sph(b, 0, .95, .45, .16, '#ffd21f', 6, .12, .06); });
const roo_Head = mkA(b => { sph(b, 0, 0, 0, .28, '#c87a4a', 6); b.add(G.cyl(.14, .1, .35, 10), T(0, -.06, .3, Math.PI / 2), '#c87a4a', 6); sph(b, 0, -.05, .48, .06, '#2a1a1a', 6); for (const s of [-1, 1]) b.add(G.cyl(.08, .02, .45, 8), T(s * .14, .38, -.05, -.2, 0, s * -.25), '#c87a4a', 6); eyes(b, .13, .1, .2, .08); });
// Kiri the Kiwi (New Zealand)
const kiwiBody = mkA(b => { sph(b, 0, .65, 0, .6, '#8a6a4a', 3, .55, .65); for (const s of [-1, 1]) { leg(b, s * .2, .05, .3, .06, '#e8c88a'); sph(b, s * .2, .04, .15, .08, '#e8c88a', 6, .05, .15); } });
const kiwiHead = mkA(b => { sph(b, 0, 0, 0, .25, '#8a6a4a', 3); b.add(G.cyl(.04, .015, .75, 6), T(0, -.2, .45, 2.1), '#e8c88a', 5); eyes(b, .1, .06, .18, .06); });

function makeRes(id, def) {
  const { name, snd, body, head, hp, sc = 1, greet, good, bad, trick = 'hop', wing } = def;
  return { name, snd, greet, good, bad, trick,
    draw(W, t, act) {
      let y = 0, spin = 0, flip = 0, nod = Math.sin(t * 2) * .08, sx = 1, sy = 1, shake = 0;
      if (act >= 0) {
        if (trick === 'hop') { y = Math.sin(Math.PI * act) * 2.4; sy = 1 + Math.sin(act * TAU) * .1; }
        if (trick === 'spin') { spin = TAU * ease(act); y = Math.sin(Math.PI * act) * .6; }
        if (trick === 'flip') { y = Math.sin(Math.PI * act) * 2; flip = -TAU * ease(act); }
        if (trick === 'sneeze') { shake = act < .5 ? Math.sin(act * 70) * .05 : 0; nod = act < .4 ? -.5 * act / .4 : act < .5 ? .6 : .6 * (1 - (act - .5) * 2); }
        if (trick === 'stretch') { sy = 1 + Math.sin(Math.PI * act) * .35; sx = 1 - Math.sin(Math.PI * act) * .1; }
        if (trick === 'sleep') { y = 0; nod = Math.sin(Math.PI * act) * .7; spin = Math.sin(act * TAU) * .3; }
      }
      const B = X(W, X(T(shake, y + hp[1] * .0, 0, flip, spin, 0, sc * sx, sc * sy, sc * sx), T(0, 0, 0)));
      const pose = id === 'colombia' ? T(0, 1.6 + Math.sin(t * 3) * .2, 0) : T();
      part(X(B, pose), body); part(X(B, pose), head, T(hp[0], hp[1], hp[2], nod, Math.sin(t * .7) * .3, 0));
      if (wing) for (const s of [-1, 1]) part(X(B, pose), wing, T(s * .2, .05, 0, 0, 0, s * (Math.sin(t * 60) * .9)), { ...OL, alpha: .6 });
    } };
}
Object.assign(CH, {
  belgium: makeRes('belgium', { name: 'Pieter the Pigeon', snd: 'coo', body: pigeonBody, head: pigeonHead, hp: [0, 1.75, .3], trick: 'hop',
    greet: ['Coo-coo! Welcome to Antwerp! I\'m Pieter. I know EVERY square in this city.', 'Hello, explorer! Did you bring fries? Pigeons LOVE fries.'],
    good: ['Coo-rrect!', 'Frit-tastic!', 'Waffle-licious!', 'That\'s a ten out of ten, coo!'], bad: ['Coo-ps! Try again.', 'Hmm, not quite. Have another peck at it!'] }),
  france: makeRes('france', { name: 'Coco the Rooster', snd: 'crow', body: roosterBody, head: roosterHead, hp: [0, 1.75, .35], trick: 'flip',
    greet: ['Cock-a-doodle-BONJOUR! I\'m Coco. Welcome to France!', 'Bonjour, mon ami! Have you seen the big iron tower?'],
    good: ['Magnifique!', 'Cock-a-doodle-YES!', 'Formidable!', 'Très bien!'], bad: ['Oh là là, not quite!', 'Non, non! Try again, mon ami.'] }),
  italy: makeRes('italy', { name: 'Pippo the Hedgehog', snd: 'squeak', body: hedgeBody, head: hedgeHead, hp: [0, 1.45, .3], trick: 'spin',
    greet: ['Ciao! I\'m Pippo, the spikiest pizza chef in Italy!', 'Ciao, ciao! Mind my spikes and grab a slice!'],
    good: ['Perfetto!', 'Bravissimo!', 'Mamma mia, that\'s right!', 'Delizioso!'], bad: ['Ouch, not quite! Try again.', 'Almost! Another go?'] }),
  egypt: makeRes('egypt', { name: 'Kamal the Camel', snd: 'achoo', body: camelBody, head: camelHead, hp: [0, 2.65, 1.25], trick: 'sneeze',
    greet: ['Ahlan! Welcome to Egypt! I\'m Kamal. Sorry if I sneeze, it\'s the sand... AH-CHOO!', 'Hello, traveller! Want a ride past the pyramids?'],
    good: ['Ahlan wa sahlan, that\'s right!', 'Hump-tastic!', 'Pyramid-perfect!', 'Splendid!'], bad: ['AH-CHOO! Oops, try again.', 'Not quite! Sandy guess.'] }),
  kenya: makeRes('kenya', { name: 'Twiga the Giraffe', snd: 'squeak', body: giraffeBody, head: giraffeHead, hp: [0, 4.65, 1.05], trick: 'stretch',
    greet: ['Jambo! I\'m Twiga. That means giraffe in Swahili!', 'Jambo, jambo! From up here I can see the whole savanna!'],
    good: ['Sawa sawa! That\'s right!', 'Head and shoulders above the rest!', 'Tall-ented!', 'Asante! Brilliant!'], bad: ['Hmm, not quite. Look again!', 'Almost! Try another one.'] }),
  japan: makeRes('japan', { name: 'Momo the Snow Monkey', snd: 'squeak', body: monkeyBody, head: monkeyHead, hp: [0, 1.5, .1], trick: 'spin',
    greet: ['Konnichiwa! I\'m Momo. I live in the warm hot spring. So cosy!', 'Konnichiwa! Have you seen Mount Fuji? It wears a snow hat!'],
    good: ['Sugoi! That\'s right!', 'Super-duper!', 'Toasty correct!', 'Banzai!'], bad: ['Ooh, not quite. Try again!', 'Almost! Take a deep breath and try again.'] }),
  china: makeRes('china', { name: 'Bao the Panda', snd: 'brr', body: pandaBody, head: pandaHead, hp: [0, 1.85, .1], trick: 'sleep',
    greet: ['Nǐ hǎo! I\'m Bao... *yawn*... welcome to China... zzz...', 'Nǐ hǎo! Oops, I fell asleep again. Bamboo makes me sleepy.'],
    good: ['Hǎo! Very good!', 'Bam-boo-tiful!', 'Panda-tastic!', 'Wow, that woke me up!'], bad: ['Zzz... oh! Not quite.', 'Hmm, try again!'] }),
  india: makeRes('india', { name: 'Tara the Elephant', snd: 'trumpet', body: elephantBody, head: elephantHead, hp: [0, 2.35, 1.05], trick: 'hop',
    greet: ['Namaste! I\'m Tara. Elephants never forget, so I\'ll remember you!', 'Namaste! Welcome to India! Shall we have a splash?'],
    good: ['Bahut accha! Very good!', 'Trunk-tastic!', 'Ele-fantastic!', 'Wonderful!'], bad: ['Toot! Not quite.', 'Almost! Try again, friend.'] }),
  canada: makeRes('canada', { name: 'Maple the Moose', snd: 'moo', body: mooseBody, head: mooseHead, hp: [0, 2.45, 1.05], trick: 'sneeze',
    greet: ['Hello, bonjour! I\'m Maple. Welcome to Canada, eh!', 'Hey there! Careful, my antlers get stuck in trees ALL the time.'],
    good: ['Awesome, eh!', 'Moose-tastic!', 'Sweet as maple syrup!', 'Correct-o-moose!'], bad: ['Sorry, not quite!', 'Oops! Try again, eh.'] }),
  usa: makeRes('usa', { name: 'Ace the Eagle', snd: 'squawk', body: eagleBody, head: eagleHead, hp: [0, 1.85, .3], trick: 'flip',
    greet: ['Howdy! I\'m Ace. Welcome to the USA!', 'Hello there! From the sky I can see the big green statue!'],
    good: ['Awesome!', 'Soaring high!', 'Totally right!', 'Eagle-eyed!'], bad: ['Whoops, not quite!', 'Try again, buddy!'] }),
  mexico: makeRes('mexico', { name: 'Axel the Axolotl', snd: 'blub', body: axoBody, head: axoHead, hp: [0, .9, .6], trick: 'spin',
    greet: ['¡Hola! I\'m Axel the axolotl. I always smile!', '¡Hola, amigo! Welcome to Mexico!'],
    good: ['¡Muy bien!', '¡Fantástico!', 'Smile-tastic!', '¡Olé!'], bad: ['Oops, not quite. Smile and try again!', '¡Casi! Almost!'] }),
  colombia: makeRes('colombia', { name: 'Kiki the Hummingbird', snd: 'squeak', body: hummerBody, head: hummerHead, hp: [0, .2, .4], trick: 'spin', wing: hummerWing, sc: 1.4,
    greet: ['¡Hola! I\'m Kiki! Bzzzz! Colombia has more kinds of birds than anywhere!', '¡Hola! Bzz! Want to see the coffee hills?'],
    good: ['¡Chévere!', 'Bzz-tastic!', 'Super fast and super right!', '¡Excelente!'], bad: ['Bzz! Not quite.', 'Try again! Zoom zoom!'] }),
  peru: makeRes('peru', { name: 'Lola the Llama', snd: 'hic', body: llamaBody, head: llamaHead, hp: [0, 2.6, .7], trick: 'hop',
    greet: ['¡Hola! Allillanchu! I\'m Lola the llama. Welcome to the mountains of Peru!', 'Hello! My wool is the fluffiest in the Andes!'],
    good: ['Llama-zing!', '¡Excelente!', 'No pro-blama!', 'Fluff-tastic!'], bad: ['Not quite, llama think...', 'Try again!'] }),
  brazil: makeRes('brazil', { name: 'Tuca the Toucan', snd: 'squawk', body: toucanBody, head: toucanHead, hp: [0, 1.6, .2], trick: 'flip',
    greet: ['Olá! I\'m Tuca! Look at my beak! It\'s bigger than my head!', 'Olá, amigo! Welcome to the rainforest of Brazil!'],
    good: ['Muito bem!', 'Beak-tastic!', 'Que legal!', 'Fantástico!'], bad: ['Ops, not quite!', 'Try again, amigo!'] }),
  australia: makeRes('australia', { name: 'Skip the Kangaroo', snd: 'boing', body: roo_Body, head: roo_Head, hp: [0, 1.75, .4], trick: 'hop',
    greet: ['G\'day, mate! I\'m Skip. I can\'t stop hopping!', 'G\'day! Welcome down under!'],
    good: ['Ripper!', 'Bonzer, mate!', 'Hop-tastic!', 'Fair dinkum, that\'s right!'], bad: ['Crikey, not quite!', 'Have another go, mate!'] }),
  newzealand: makeRes('newzealand', { name: 'Kiri the Kiwi', snd: 'squeak', body: kiwiBody, head: kiwiHead, hp: [0, 1.1, .45], trick: 'spin',
    greet: ['Kia ora! I\'m Kiri. I\'m a kiwi bird, and I can\'t fly!', 'Kia ora! That means hello in Māori.'],
    good: ['Sweet as!', 'Choice!', 'Kiwi-tastic!', 'Ka pai! Well done!'], bad: ['Not quite! Try again.', 'Almost there!'] })
});
CH.antarctica = { ...CH.penny, name: 'Penny the Penguin', greet: ['Brrr-ello! I\'m Penny, the ice-cream chef of the South Pole!', 'Welcome to Antarctica! The coldest place on Earth!'] };
