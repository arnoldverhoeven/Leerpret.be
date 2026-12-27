'use strict';
/* Rex Rangers: where everything stands. Every place has its own little plan (metres from the middle of the place, x = east, z = south).
   The plan is read at the start (so you never walk through a wall); the shapes themselves are made in small steps while you play. */

/* ---------- things you bump into: round { x, z, r } or square { x, z, ry, w, d }, h = height of the top, y0 = of the underside ---------- */
function solidAdd(s) {
  const R = s.r || Math.hypot(s.w, s.d) / 2; if (!s.r) { s.c = Math.cos(s.ry || 0); s.s = Math.sin(s.ry || 0); }
  for (let i = Math.floor((s.x - R + HALF) / 12); i <= Math.floor((s.x + R + HALF) / 12); i++) for (let j = Math.floor((s.z - R + HALF) / 12); j <= Math.floor((s.z + R + HALF) / 12); j++) { const k = i * 200 + j; if (!WSOL.has(k)) WSOL.set(k, []); WSOL.get(k).push(s); }
  return s;
}
// pushes a round thing (p.x, p.z, radius) out of everything solid; y: height of the feet. Gives what you hit: { s, nx, nz }
function pushOutOf(p, rad, y, tall = 1.7) {
  let hit = null; const i0 = Math.floor((p.x + HALF) / 12), j0 = Math.floor((p.z + HALF) / 12);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const L = WSOL.get(i * 200 + j); if (!L) continue;
    for (const s of L) { if (y > s.h - .3 || s.y0 !== undefined && y + tall < s.y0 || s.off) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const q = s.r + rad, l2 = dx * dx + dz * dz; if (l2 >= q * q || l2 < 1e-8) continue; const l = Math.sqrt(l2); p.x = s.x + dx / l * q; p.z = s.z + dz / l * q; hit = { s, nx: dx / l, nz: dz / l }; continue; }
      const a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, ex = s.w / 2 + rad - Math.abs(a), ez = s.d / 2 + rad - Math.abs(b); if (ex <= 0 || ez <= 0) continue;
      let na = 0, nb = 0; if (ex < ez) na = Math.sign(a) || 1; else nb = Math.sign(b) || 1; const m = Math.min(ex, ez), nx = na * s.c + nb * s.s, nz = -na * s.s + nb * s.c; p.x += nx * m; p.z += nz * m; hit = { s, nx, nz }; } }
  return hit;
}

/* ---------- a few small builders that only the places use ---------- */
Object.assign(BLD, {
  // a wooden board with the name of the place
  board(b, M, w = 4) { const A = adder(b, M); for (const s of [-1, 1]) { LOGB(A, [s * (w / 2 + .1), -.3, 0], [s * (w / 2 + .1), 2.75, 0], .13); A(SPHs, T(s * (w / 2 + .1), 2.84, 0, 0, 0, 0, .19, .13, .19), '#ff8a1f', MT.gloss); } A(G.rbox(w + .1, 1.15, .16, .05, 2), T(0, 1.95, 0), '#8a5c34', MT.plank); for (const y of [1.36, 2.54]) A(G.rbox(w + .24, .13, .24, .04, 1), T(0, y, 0), WOOD2, MT.wood); for (let k = 0; k < 4; k++) A(G.blob(k + 2, .2, 9, 6), T((k - 1.5) * w * .33, .08, .1, 0, k, 0, .34, .24, .28), k % 2 ? '#5fae45' : '#a39a8c', k % 2 ? MT.leaf : MT.rock, k % 2 ? { top: '#b4e466' } : {}); },
  lantern(b, M) { const A = adder(b, M); LOGB(A, [0, -.3, 0], [0, 2.6, 0], .1); LOGB(A, [0, 2.45, 0], [.55, 2.45, 0], .06, WOOD2, 7); ROPEB(A, [.48, 2.42, 0], [.48, 2.18, 0], 0, .02); LAMPB(A, .48, 1.95, 0, 1.9); for (let k = 0; k < 3; k++) A(G.blob(k, .2, 8, 6), T(Math.cos(k * 2.1) * .2, .05, Math.sin(k * 2.1) * .2, 0, 0, 0, .17, .13, .16), '#a39a8c', MT.rock); },
  fence(b, M, L = 6) { const A = adder(b, M), n = Math.max(1, Math.round(L / 2)); for (let k = 0; k <= n; k++) { const x = (k / n - .5) * L; LOGB(A, [x, -.3, 0], [x, .95, 0], .09, WOODC, 7); } for (const y of [.42, .78]) LOGB(A, [-L / 2, y, 0], [L / 2, y, 0], .055, '#c4925a', 6); },
  digx(b, M) { const A = adder(b, M); A(G.warp(G.sphere(22, 8), (x, y, z) => { const a = Math.atan2(z, x), q = 1 + .09 * Math.sin(a * 5) + .05 * Math.sin(a * 9); return [x * q, Math.max(-.2, y), z * q]; }), T(0, -.02, 0, 0, 0, 0, 2.1, .12, 1.9), '#c99a62', MT.sand); for (const [x, z] of [[-1.7, -1.5], [1.7, -1.5], [-1.7, 1.5], [1.7, 1.5]]) { LOGB(A, [x, -.2, z], [x, .62, z], .06, WOODC, 6); A(G.slab([[0, -.13], [.42, 0], [0, .13]], .02, .004, [.14, 0]), T(x + .02, .74, z), '#ff8a1f', MT.cloth, { s: .2 }); A(G.cyl(.02, .02, .4, 5), T(x, .7, z), '#e8dcc0', MT.wood); } for (const [p, q] of [[[-1.7, -1.5], [1.7, -1.5]], [[1.7, -1.5], [1.7, 1.5]], [[1.7, 1.5], [-1.7, 1.5]], [[-1.7, 1.5], [-1.7, -1.5]]]) ROPEB(A, [p[0], .5, p[1]], [q[0], .5, q[1]], .1, .022, '#ffffff'); BONEB(A, [-.7, .06, .3], [.5, .24, -.35], .13); BONEB(A, [.55, .02, .6], [1.0, .3, .2], .09); for (let k = 0; k < 3; k++) A(G.torus(.42, .05, 0, Math.PI, 12, 6), T(-.75 + k * .34, .02, -.7, 0, 1.25, 0), BONEC, MT.gloss); A(G.rbox(.07, .75, .05, .02, 1), T(1.25, .5, -.75, 0, 0, .35), '#8a5a3a', MT.wood); A(G.rbox(.3, .36, .05, .02, 1), T(1.4, .06, -.75, 0, 0, .35), '#9aa4b4', MT.metal); },
  hitch(b, M) { const A = adder(b, M); for (const s of [-1, 1]) LOGB(A, [s * 1.1, -.3, 0], [s * 1.1, 1.15, 0], .11); LOGB(A, [-1.35, 1.05, 0], [1.35, 1.05, 0], .09, '#c4925a'); A(G.lathe([[.0, .1], [.5, .1], [.62, .5], [.54, .5], [.44, .16], [0, .16]], 16), T(1.95, 0, .1), '#8a5c38', MT.wood); A(G.blob(4, .2, 10, 6), T(1.95, .46, .1, 0, 0, 0, .44, .16, .44), '#6fc04a', MT.leaf, { top: '#c4ee7a' }); A(G.heart(.42, .16, 26), T(0, 1.78, 0), '#ff4f86', MT.gloss); LOGB(A, [0, 1.05, 0], [0, 1.5, 0], .05, WOOD2, 6); },
  cooler(b, M) { const A = adder(b, M); A(G.rbox(.9, .5, .6, .08, 2), T(0, .27, 0), '#38b6ff', MT.gloss); A(G.rbox(.94, .14, .64, .06, 2), T(0, .58, 0), '#ffffff', MT.gloss); },
  bunting(b, M, L = 8, h = 3) { const A = adder(b, M), C = ['#ff5f6d', '#ffd21f', '#4fc84a', '#38b6ff', '#ff8a1f', '#b46bff']; for (const s of [-1, 1]) LOGB(A, [s * L / 2, -.3, 0], [s * L / 2, h, 0], .1, '#e8dcc0', 8); ROPEB(A, [-L / 2, h - .06, 0], [L / 2, h - .06, 0], .6, .02, '#ffffff', 14); const n = Math.round(L / .62); for (let k = 1; k < n; k++) { const u = k / n; A(G.slab([[-.2, 0], [.2, 0], [0, -.42]], .025, .004, [0, -.15]), T((u - .5) * L, h - .08 - Math.sin(u * Math.PI) * .6, 0), C[k % 6], MT.cloth, { s: .12 }); } },
  footprints(b, M, n = 7, s = 1) { for (let k = 0; k < n; k++) BLD.track3(b, X(M, T((k % 2 - .5) * 1.5 * s, .045, (k - n / 2) * 1.75 * s, 0, 0, 0, s))); },
  // rock steps on the way up to something high: n blocks
  steps(b, M, n = 5, c = '#c96a40', mt = MT.mesa) { const A = adder(b, M); for (let k = 0; k < n; k++) A(G.warp(G.rbox(2.6, .9 + k * .8, 1.25, .12, 2), (x, y, z) => [x * (1 + .04 * Math.sin(y * 4 + k)), y, z]), T(0, (.9 + k * .8) / 2 - .5, (n - 1 - k) * 1.1, 0, (k % 3 - 1) * .04), c, mt); }
});

/* ---------- plans ---------- */
const PLAN = {
  camp(K) {
    K.put('museum', 0, -30); { const w = (x, z, ww, d, h = 7) => K.box(x, -30 + z, 0, ww, d, h); w(0, -8.7, 30, .8); w(-15, 0, .8, 18); w(15, 0, .8, 18); w(-12.7, 8.7, 4.8, .8); w(12.7, 8.7, 4.8, .8); for (const x of [-5.4, 5.4]) K.solid(x, -20.9, .55, 6); for (const x of [-11.4, -8.6, 8.6, 11.4]) w(x, -7.5, 2.2, 1.2, 2); K.deck(0, -30, 0, 31, 18.6, .5); K.deck(0, -19.9, 0, 10, 2.4, (a, b) => .5 - Math.max(0, b + .3) * .28); K.keep(0, -30, 19); K.keep(0, -17, 6); }
    K.snap(0, -18, 7, 'Ranger Museum', 'Museums keep real fossils safe. Scientists clean every bone with tiny brushes, very slowly!', 14);
    K.put('fossil', -25, 6, .95, 1, 'rex'); for (const u of [-4, -1, 2]) K.solid(-25 + Math.sin(.95) * u, 6 + Math.cos(.95) * u, 1.9, 5); K.keep(-25, 6, 7); K.snap(-22.5, 8, 4, 'T-Rex skeleton', 'A real T-Rex skeleton has about 300 bones. The most complete one ever found is called Sue!', 8);
    // the lookout tower: a stair around it, up to the platform with the telescope
    { const tx = 34, tz = 6; K.put('tower', tx, tz, 0); for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) K.solid(tx + x, tz + z, .3, 8); K.snap(tx, tz + 5, 5, 'Lookout tower', 'Rangers climb the lookout tower to watch over the whole island with binoculars!', 13); K.keep(tx, tz, 8);
      const S_ = []; let y = .3; const side = (x0, z0, ry, n) => { for (let k = 0; k < n; k++) { S_.push([x0 + Math.cos(ry) * k * 1.76, z0 - Math.sin(ry) * k * 1.76, ry, y]); y += .62; } }; side(-2.6, 3.4, 0, 4); side(3.5, 2.6, Math.PI / 2, 4); side(2.6, -3.5, Math.PI, 4); side(-3.5, -2.0, -Math.PI / 2, 1);
      for (const [x, z, ry, h] of S_) { K.putY('towerstep', tx + x, tz + z, h, ry); K.deckY(tx + x, tz + z, ry, 1.95, 1.7, K.y0 + h + .07); } K.putY('towerstep', tx - 2.75, tz - .2, 7.95, -Math.PI / 2, 1); K.deckY(tx - 2.75, tz - .2, 0, 1.7, 1.9, K.y0 + 8.02); K.deckY(tx, tz, 0, 4.4, 4.4, K.y0 + 8.1); K.Z.scope = K.w(tx + .6, tz + 1.35); K.Z.scopeY = 8.1; }
    for (const [x, z, r, c] of [[-13, 32, .5, '#e8823a'], [-4, 37, -.1, '#4fa84a'], [-21.5, 37.5, .9, '#3f8ad0']]) { K.put('tent', x, z, r + Math.PI, 1, c); K.solid(x, z, 2.1, 2.4); K.keep(x, z, 4); }
    K.put('campfire', -8, 24.5); K.solid(-8, 24.5, 1.25, 1); K.anim('fire', -8, 24.5); K.lamp(-8, 1.2, 24.5, 11, [1, .55, .2]); K.keep(-8, 24.5, 5); for (const [x, z, r] of [[-11.2, 25, 1.4], [-8.6, 21.2, .1], [-5, 25.6, -1.3]]) { K.put('logseat', x, z, r); K.solid(x, z, .7, .6); }
    K.keep(14, 9, 4); K.Z.mountAt = K.w(14, 9); K.Z.mountYaw = 2.2;
    K.put('gate', 7.6, 44, 0); for (const s of [-1, 1]) K.solid(7.6 + s * 3.6, 44, 1.0, 5); K.word(7.6, 44, 4.35, .68, 0, 'Ranger Camp', 4.7, 1.0); K.word(7.6, 44, 4.35, .42, Math.PI, 'Ranger Camp', 4.7, 1.0); K.keep(7.6, 44, 5);
    K.dig('dig', 28, -30, 'trike', 0); K.dig('dig', -26, -33, 'steg', 0); K.dig('dig', -39, 12, 'trike', 1, 1.2);
    K.put('hammock', 41, 21, .5); K.solid(41, 21, .5, 1); K.keep(41, 21, 3);
    K.put('hatcher', 21, -15); K.solid(21, -15, 2.7, 1.2); K.Z.nest = K.w(21, -15); K.keep(21, -15, 5); K.lamp(20.6, 3.6, -15, 8, [1, .8, .5]);
    K.put('crates', 9, 21, .4); K.solid(9.4, 21, 1.1, 1.6); K.put('crates', -17, -17.4, 1.2); K.solid(-17, -17.4, 1, 1.6); K.put('cooler', -9.6, 29.4, .4);
    for (const [x, z] of [[-6, 9], [6.5, 13.5], [-18, -7.5], [22, -3.5], [2.5, 32]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); }
    for (const [x, z, r, L] of [[-32, -14, .85, 8], [34, -13, -.95, 8], [-34, 34, .7, 8], [22, 36, -.5, 8]]) { K.put('fence', x, z, r, 1, L); K.box(x, z, r, L, .3, 1); }
    K.put('bunting', -2, 14, 0, 1, 9, 3.3); for (const s of [-1, 1]) K.solid(-2 + s * 4.5, 14, .2, 3);
    K.plants('leafy', 9, .6, 1.1, 7); K.plants('apple', 5, .55, 1.0, 7); K.plants('poplar', 6, .85, 1.12, 5); K.plants('bush', 14, .3, 1.1, 3.4); K.plants('rock', 5, .5, 1.1, 5);
  },
  fern(K) {
    K.put('giantfern', -22, -24); K.solid(-22, -24, 1.7, 12); K.keep(-22, -24, 6); K.lamp(-21, 5.2, -23, 10, [1, .85, .5]); K.snap(-19, -19, 4, 'Giant tree fern', 'Ferns grew on Earth long before the dinosaurs, and you can still find them in forests today!', 11);
    K.put('footprints', 3, 33, Math.PI / 2 + .2, 1, 9, 1.25); K.keep(3, 33, 7); K.snap(3, 33, 5, 'Footprint trail', 'Footprints turned into stone show how dinosaurs walked. Some trails show whole herds walking together!', 3);
    K.put('hollowlog', -37, 4, .5); K.box(-37 - Math.cos(.5) * 1.45, 4 + Math.sin(.5) * 1.45, .5, .5, 7.6, 2.4); K.box(-37 + Math.cos(.5) * 1.45, 4 - Math.sin(.5) * 1.45, .5, .5, 7.6, 2.4); K.deck(-37, 4, .5, 2.2, 7.6, 2.8); K.keep(-37, 4, 6); K.snap(-34, 9, 4, 'Hollow log', 'Wood can turn into stone, just like bones. We call that petrified wood!', 4);
    K.put('treehouse', 17, -26, -.5); K.solid(17, -26, 1.2, 12); K.keep(17, -26, 6); K.lamp(16, 6, -25, 10);
    K.river('fern', [32, 18], [58, 42]);
    for (const [x, z] of [[27, -8], [-10, -36], [-30, 34]]) { K.put('mush', x, z, x, 1.25); K.bounce(x, z, 1.7, 22, 'mush'); }
    K.dig('digx', -8, -18, 'trike', 2); K.dig('digx', 20, 40, 'steg', 1); K.Z.mountAt = K.w(-13, -5); K.Z.mountYaw = 1.2;
    K.anim('herd', -14, 14, { s: .8, r: 9, n: 0 }); K.anim('herd', 8, -14, { s: .62, r: 8, n: 1 }); K.anim('dragonfly', 36, 6);
    for (const [x, z] of [[-9, 8], [9, -3], [-24, -8]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); }
    K.plants('tfern', 20, .35, 1.12, 5.2); K.plants('cycad', 9, .3, 1.1, 5); K.plants('leafy', 6, .7, 1.1, 7); K.plants('gfern', 40, .15, 1.1, 2.4); K.plants('horse', 6, .4, 1.1, 4); K.plants('rock', 5, .4, 1.1, 5);
  },
  desert(K) {
    for (const [x, z, s, h] of [[-4, -36, 1.05, 12], [-30, -24, .72, 9], [31, -34, .62, 13]]) { K.put('mesa', x, z, x, s, 1, h); K.solid(x, z, 6.9 * s, h * s); const a = x; K.solid(x + Math.cos(a) * 6.2 * s + Math.sin(a) * 2.4 * s, z - Math.sin(a) * 6.2 * s + Math.cos(a) * 2.4 * s, 3.7 * s, h * .5 * s); K.keep(x, z, 9 * s); }
    K.snap(-4, -26, 5, 'Red rocks', 'In the Triassic the land was hot and dry. The first dinosaurs were small, fast and lived in places like this!', 9);
    K.put('ribs', 1, 33, Math.PI / 2); for (const k of [0, 1, 2, 3, 4]) for (const s of [-1, 1]) K.solid(-3.4 + k * 1.7, 33 + s * 2.5, .3, 4); K.solid(8, 33, 1.6, 2.4); K.keep(1, 33, 8); K.snap(1, 28, 5, 'Buried bones', 'Most fossils are found when wind and rain wash away rock and a bone pokes out!', 5);
    K.put('arch', 26, -14, .7); for (const s of [-1, 1]) K.solid(26 + s * 6.7 * Math.cos(.7), -14 - s * 6.7 * Math.sin(.7), 2.3, 9); K.keep(26, -14, 9); K.snap(26, -14, 4, 'Stone arch', 'Wind, sand and water carved this arch. It took thousands and thousands of years!', 11);
    K.keep(31, 5, 9); K.anim('ripple', 31, 5, { r: 5 }); for (const [x, z] of [[24.5, 1], [23.5, 9], [37.6, 1], [38, 9], [30, -2.6]]) K.plant('palm', x, z); for (let k = 0; k < 9; k++) K.plant('gfern', 31 + Math.cos(k * .7) * 7.6, 5 + Math.sin(k * .7) * 7.6);
    K.put('startgate', -14, 12, 1.1); for (const s of [-1, 1]) K.solid(-14 + s * 2.7 * Math.cos(1.1), 12 - s * 2.7 * Math.sin(1.1), .3, 4); K.keep(-14, 12, 4);
    K.dig('digx', -34, 8, 'trike', 3); K.dig('digx', 14, 40, 'rex', 0); K.Z.mountAt = K.w(-11, -12); K.Z.mountYaw = .8;
    K.anim('herd', 6, -10, { s: .8, r: 11, n: 0 }); K.anim('herd', -18, -4, { s: .55, r: 8, n: 1 }); K.anim('herd', 14, 20, { s: .65, r: 8, n: 2 }); K.anim('tumble', 0, 0); K.anim('devil', -20, 26);
    for (const [x, z] of [[-8, 1], [9, 4], [-20, 0]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('rrock', 9, .3, 1.12, 5); K.plants('cactus', 10, .25, 1.1, 5); K.plants('dry', 26, .15, 1.12, 3); K.plants('horse', 5, .5, 1.1, 5); K.plants('bone', 3, .6, 1.1, 8);
  },
  eggbeach(K) {
    K.put('hatchery', -24, -13, .1); K.solid(-24, -13, 3.0, 5); K.deck(-24, -13, 0, 7.4, 7.4, .32); K.keep(-24, -13, 6.5); K.snap(-18.4, -12, 4, 'Hatchery hut', 'Some dinosaurs looked after their babies, like birds do. Maiasaura fed her babies in the nest!', 8); K.lamp(-20.4, 2.2, -13, 8);
    for (const [x, z, n] of [[13, -13, 4], [25, -3, 3], [-9, -29, 5], [27, -24, 4], [-37, 3, 3], [8, -25, 1]]) { K.put('nest', x, z, x, 1.1, n); K.solid(x, z, 1.7, 1); K.keep(x, z, 3.4); } K.snap(13, -9, 4, 'Dino nests', 'The smallest dinosaur eggs were as small as a quail egg. The biggest were longer than your arm!', 3);
    { const jx = 7, jz = 13.5; K.put('jetty', jx, jz, 0, 1, 14.5); K.deck(jx, jz + 7.2, 0, 2.3, 14.6, h => .68, 1); K.keep(jx, jz + 4, 5); K.putY('boat', jx + 2.6, jz + 10, .0, .25, '#e5392f'); K.Z.boat = K.w(jx + 2.6, jz + 10); }
    K.put('castle', -11, 11.5, .3); K.solid(-11, 11.5, 1.7, 1.6); K.keep(-11, 11.5, 3); for (const [x, z, c] of [[-17.5, 7, '#ff5fa8'], [15, 9.5, '#38b6ff'], [33, 8, '#ffd21f']]) { K.put('parasol', x, z, x, 1, c); K.solid(x, z, .2, 2.8); K.keep(x, z, 2.6); }
    K.put('surfboards', 20.5, 3.5, -.3); K.box(20.5, 3.5, -.3, 3.4, .5, 2.8); K.keep(20.5, 3.5, 2.6);
    K.dig('digx', -36, 27, 'steg', 2); K.dig('digx', 33, -13, 'steg', 3); K.Z.mountAt = K.w(8.5, -8); K.Z.mountYaw = -.6; K.Z.far = K.w(-39, 27);
    K.anim('herd', -5, -14, { s: .55, r: 7, n: 0 }); K.anim('herd', 20, -14, { s: .42, r: 6, n: 1 }); K.anim('crab', -20, 15); K.anim('crab', 2, 12); K.anim('crab', 29, 14); K.anim('gulls', 6, 30);
    for (const [x, z] of [[-7, -2], [12, -1]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('palm', 17, .45, 1.1, 5.5); K.plants('bush', 9, .5, 1.1, 4); K.plants('cycad', 5, .5, 1.05, 5); K.plants('rock', 4, .5, 1.1, 5);
  },
  volcano(K) {
    K.keep(-8, -36, 9); K.snap(6, -27, 9, 'The volcano', 'There were LOTS of volcanoes in dinosaur times. Hot lava turns into black rock when it cools down!', 12);
    K.put('throne', -25, -8, .75); K.box(-25, -8, .75, 5.6, 4.6, 7); K.keep(-25, -8, 7); K.snap(-20.5, -3.5, 4, 'Rexy\'s throne', 'T-Rex could bite harder than any other animal that ever walked on land!', 11);
    for (const [x, z, s] of [[21, -5, 1.1], [-41, 8, 1], [13, 38, 1.15], [-12, 33, .95], [40, 13, 1.1], [33, -22, 1]]) { K.put('lavapool', x, z, x, s); K.hot(x, z, 2.1 * s); K.keep(x, z, 4.4 * s); K.anim('lava', x, z, { r: 2 * s }); K.lamp(x, .8, z, 9, [1, .42, .12]); }
    for (const [x, z] of [[44, -8], [-20, 45], [-44, -14]]) { K.put('geyser', x, z, x, 1.2); K.anim('geyser', x, z, { t: x * .13 }); K.wind(x, z, 1.7, 15, 1); K.keep(x, z, 4); } K.snap(-20, 40, 4, 'Geyser', 'A geyser is a hot spring that shoots water into the air, because hot rocks deep down make the water boil!', 5);
    for (const [x, z, s] of [[-34, -26, 1.1], [30, 36, 1], [48, 26, 1.2], [-47, 24, 1], [24, -34, .9]]) { K.put('obsidian', x, z, x, s); K.solid(x, z, 1.4 * s, 3); K.keep(x, z, 3.4); }
    for (const [x, z, r] of [[14, -12, .4], [27, 4, -.8], [6, 31, .2], [-6, 26, -.3]]) { K.put('bonefence', x, z, r); K.box(x, z, r, 4, .4, 1.7); K.keep(x, z, 2.4); } for (const [x, z, r] of [[9, -15, 0], [16, 31, .3], [-35, 13, .6]]) { K.put('warnsign', x, z, r); K.solid(x, z, .2, 2); }
    // the marshmallow cannon: aim at the volcano!
    K.put('cannon', 11, 13, Math.PI * .97); K.solid(11, 13, 1.2, 2); K.keep(11, 13, 4); K.Z.cannon = K.w(11, 13);
    K.dig('digx', -30, 30, 'rex', 1); K.dig('digx', 40, -34, 'raptor', 0); K.Z.mountAt = K.w(14, 3); K.Z.mountYaw = .3;
    K.anim('stomp', -18, 14, { rx: 14, rz: 8, s: 1.55 }); K.anim('smoke', 0, 0); for (const [x, z] of [[-9, 2], [8, 12], [-14, -10]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('burnt', 12, .5, 1.12, 6); K.plants('brock', 11, .35, 1.1, 5); K.plants('gfern', 10, .3, 1.1, 4); K.plants('cycad', 4, .4, 1, 6);
  },
  canyon(K) {
    { const bx = 24, h = 5, y0 = K.y(bx, -15.5), y1 = K.y(bx, -34.8); const up = Math.max(y0, y1) + h - .8; K.putY('stack', bx, -15.2, y0, 0, 1, h + up - (y0 + h - .8)); K.putY('stack', bx, -35, y1, Math.PI, 1, h + up - (y1 + h - .8)); const t = up; K.solid(bx, -15.2, 2.9, h - 1); K.solid(bx, -35, 2.9, h - 1); K.deckY(bx, -15.2, 0, 0, 0, t, 3.05); K.deckY(bx, -35, 0, 0, 0, t, 3.05);
      for (let k = 0; k < 4; k++) for (const [z, s, y] of [[-15.2, 1, y0], [-35, -1, y1]]) K.deckY(bx, z + s * (3.6 + k * 1.15), 0, 0, 0, y - .6 + (up - y) - .3 - k * 1.05 + .45, 1.45 - k * .1);
      K.putY('ropebridge', bx, -25.1, t - .02, 0, 1, 14.6); K.deckY(bx, -25.1, 0, 2.1, 14.8, (a, b) => t + .03 - Math.sin(clamp(b / 14.6 + .5, 0, 1) * Math.PI) * 1.05, 0, 1); K.keep(bx, -15, 6); K.keep(bx, -35, 6); K.keep(bx, -25, 5); K.snap(bx - 1, -9, 5, 'Rope bridge', 'Raptors had sharp curved claws on their feet and were very good at jumping and climbing!', 9); K.Z.starAt = [bx, t, -25.1]; }
    K.put('cavepaint', -31, -29, .75); K.box(-31, -29, .75, 9, 2, 5); K.keep(-31, -29, 7); K.snap(-27, -25, 4, 'Cave paintings', 'The first people painted mammoths on cave walls, but never dinosaurs: those had already been gone for millions of years!', 7); K.anim('paint', -31, -29, { ry: .75 });
    K.put('feathertotem', 12.5, -3); K.solid(12.5, -3, .6, 5); K.keep(12.5, -3, 3); K.put('startgate', -16, -2, .4, 1, '#3f84e4'); for (const s of [-1, 1]) K.solid(-16 + s * 2.7 * Math.cos(.4), -2 - s * 2.7 * Math.sin(.4), .3, 4); K.keep(-16, -2, 4);
    for (const [x, z, s] of [[40, 4, .55], [-38, 24, .5], [-8, -42, .5], [4, 41, .45]]) { K.put('mesa', x, z, x, s, 1, 13); K.solid(x, z, 7 * s, 12 * s); K.keep(x, z, 7 * s); }
    K.dig('digx', -8, 34, 'raptor', 1); K.dig('digx', 38, -10, 'rex', 2); K.Z.mountAt = K.w(-14, -14); K.Z.mountYaw = .9;
    K.anim('herd', -4, 18, { s: .85, r: 9, n: 0 }); K.anim('herd', 14, 10, { s: .7, r: 10, n: 1 }); K.anim('herd', -26, -4, { s: .8, r: 9, n: 2 }); K.anim('tumble', 0, 0); K.anim('hawk', 0, 0, { y: 24 });
    for (const [x, z] of [[-7, 0], [8, 8], [18, -7]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('rrock', 13, .25, 1.05, 4.6); K.plants('umbr', 6, .4, 1, 7); K.plants('dry', 24, .15, 1.1, 3); K.plants('cactus', 6, .3, 1.05, 5); K.plants('horse', 6, .3, 1, 5);
  },
  lake(K) {
    const lx = 12, lz = -22, TR = 24; K.keep(lx, lz, 20); for (let k = 0; k < 44; k++) { const a = k / 44 * TAU; K.keep(lx + Math.cos(a) * TR, lz + Math.sin(a) * TR, 2.6); }
    K.Z.train = true; K.Z.trainC = K.w(lx, lz); K.Z.trainR = TR; K.Z.cars = 1; K.snap(lx + 1, lz + TR - 5.6, 5, 'Long Neck Lake', 'Brachiosaurus could reach the treetops like a giraffe. It was as heavy as 6 elephants!', 6);
    { const x = lx - TR - 5.2, z = lz; K.put('boarding', x, z, Math.PI / 2); K.deck(x, z, 0, 3.9, 3.9, 4.2); K.deck(x - 4.5, z, Math.PI / 2, 2.3, 5.8, (a, b) => 4.05 + Math.min(0, (b - 2.6) * .71)); K.keep(x - 3, z, 6); for (const [a, c] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) K.solid(x + a, z + c, .25, 4); K.Z.boardAt = [K.w(x, z)[0], K.w(x, z)[1]]; K.snap(x - 6, z + 5, 4, 'Bruno\'s stop', 'Brachiosaurus swallowed leaves without chewing. A grown-up one needed hundreds of kilos of plants every day!', 8); }
    { const jx = lx - 6, jz = lz + 19.5; K.put('jetty', jx, jz, Math.PI, 1, 9); K.deck(jx, jz - 4.6, 0, 2.3, 9.2, h => .68, 1); K.keep(jx, jz, 3); }
    for (let k = 0; k < 9; k++) { const a = k * .72 + .4, r = 9.5 + (k % 3) * 2.6; if (Math.abs(angDiff(a, 1.95)) < .3) continue; K.putY('lily', lx + Math.cos(a) * r, lz + Math.sin(a) * r, .03, k, 1.5, k % 2); K.bounceY(lx + Math.cos(a) * r, lz + Math.sin(a) * r, .1, 1.55, 15, 'lily'); }
    K.put('waterfallrock', lx, lz, 0); K.anim('fountain', lx, lz);
    K.dig('digx', 40, 14, 'brachio', 0); K.Z.mountAt = K.w(-15, 14); K.Z.mountYaw = 1.4; K.anim('dragonfly', lx, lz + 12); K.anim('ripple', lx, lz, { r: 13 }); K.anim('ducks', lx, lz, { r: 11 });
    for (const [x, z, r] of [[-30, 38, .4], [27, 34, -.3]]) { K.put('logseat', x, z, r); K.solid(x, z, .8, .6); } for (const [x, z] of [[-9, 11], [10, 11], [-24, -14]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); }
    K.plants('arauc', 17, .5, 1.12, 6); K.plants('tfern', 11, .4, 1.12, 5); K.plants('leafy', 5, .6, 1.1, 7); K.plants('gfern', 26, .2, 1.1, 2.6); K.plants('bush', 9, .4, 1.1, 4); K.plants('rock', 6, .4, 1.1, 5);
  },
  plains(K) {
    for (const [x, c] of [[8, '#38b6ff'], [13, '#ff5f6d'], [18, '#4fc84a']]) { K.put('ringpost', x, -22, 0, 1.15, c); K.solid(x, -22, .3, 2.8); K.keep(x, -22, 3); } K.snap(13, -18, 5, 'Ring toss', 'Triceratops used its horns to protect itself, and maybe to show off to friends!', 5); K.Z.toss = [K.w(8, -22), K.w(13, -22), K.w(18, -22)]; K.put('bunting', 13, -26, 0, 1, 15, 3.6); for (const s of [-1, 1]) K.solid(13 + s * 7.5, -26, .2, 3);
    K.put('partytable', -13, -18, .3); K.box(-13, -18, .3, 4.6, 1.8, 1.3); K.keep(-13, -18, 4); for (const [x, z] of [[-17, -14], [-9.5, -14.5], [-14, -22.5]]) { K.put('haybale', x, z, x); K.solid(x, z, .9, 1.4); K.keep(x, z, 2); }
    for (const [x, z, s] of [[36, 18, 1.1], [41, 13, .8], [-23, -39, 1.2], [-44, 14, 1], [22, 40, .9]]) { K.put('termite', x, z, x, s); K.solid(x, z, 1.4 * s, 3 * s); K.keep(x, z, 3); } K.snap(33, 21, 4, 'Termite towers', 'Termites are tiny, but they build towers taller than a grown-up. Insects like these already lived in dinosaur times!', 6);
    K.keep(-30, -6, 10); K.anim('ripple', -30, -6, { r: 6 }); for (let k = 0; k < 8; k++) K.plant('gfern', -30 + Math.cos(k * .8) * 9, -6 + Math.sin(k * .8) * 9);
    K.dig('digx', 38, -16, 'raptor', 2); K.dig('digx', -18, 38, 'brachio', 1); K.Z.mountAt = K.w(13, 4); K.Z.mountYaw = -.7;
    K.anim('herd', -8, -34, { s: .9, r: 12, n: 0 }); K.anim('herd', 26, 2, { s: .85, r: 11, n: 1 }); K.anim('herd', -26, 14, { s: .6, r: 9, n: 2 }); K.anim('herd', 6, 32, { s: .75, r: 12, n: 3 }); K.anim('butterfly', -6, 14);
    for (const [x, z] of [[-9, 0], [9, 13]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); } for (const [x, z, r] of [[-37, 32, .7], [40, -33, -.6]]) { K.put('fence', x, z, r, 1, 8); K.box(x, z, r, 8, .3, 1); }
    K.plants('umbr', 7, .45, 1.1, 9); K.plants('dry', 34, .12, 1.12, 2.8); K.plants('bush', 9, .4, 1.1, 4); K.plants('gold', 4, .6, 1.1, 8); K.plants('rock', 6, .4, 1.1, 5);
  },
  swamp(K) {
    K.put('oldtree', 34, 8, 2.6, 1.05); K.solid(34, 8, 2.1, 12); K.keep(34, 8, 8); K.Z.far = K.w(34, 8); K.lamp(32, 5, 10, 12, [.8, 1, .5]); K.snap(28, 11, 4.5, 'The old swamp tree', 'Swamps were great places to find fossils: mud covers bones quickly and keeps them safe!', 12);
    K.river('swamp', null, null, 6.5); { const RV = RIVERS.find(q => q.id === 'swamp'), [sx, sz] = riverAt(RV, .5); K.anim('fishjump', sx - K.Z.c[0], sz - K.Z.c[1], { river: RV }); K.snap(sx - K.Z.c[0] - 9, sz - K.Z.c[1] + RV.w + 5, 4, 'Fishing river', 'Spinosaurus had a long snout like a crocodile, perfect for catching slippery fish!', 4); }
    K.put('stilthut', 15, -14, 0); K.deck(15, -13.8, 0, 5.6, 5.4, 1.5); K.box(15, -14.55, 0, 4, 3.3, 4.6); K.deck(13.2, -10.3, 0, 1.7, 2.8, (a, b) => 1.4 - Math.max(0, b + 1.3) * .52); K.keep(15, -13, 7); K.lamp(17.4, 3.7, -12.6, 9, [.85, 1, .6]);
    { const bx = -25; K.putY('boardwalk', bx, -21.5, .15, 0, 1, 25); K.deckY(bx, -21.5, 0, 1.95, 25.2, .97); for (const e of [-1, 1]) K.deckY(bx, -21.5 + e * 13.4, 0, 1.95, 1.8, (a, b) => .97 - Math.max(0, b * e + .7) * .42); K.keep(bx, -9, 4); K.keep(bx, -34, 4); }
    for (const [x, z] of [[-9, -23], [1, -28], [29, -29], [-42, -20]]) { K.putY('lily', x, z, .03, x, 1.8, 1); K.bounceY(x, z, .1, 1.75, 15, 'lily'); }
    K.dig('digx', -24, -42, 'raptor', 3); K.dig('digx', 10, 38, 'brachio', 2); K.Z.mountAt = K.w(-12, 0); K.Z.mountYaw = 2.6;
    K.anim('herd', 22, 26, { s: .7, r: 7, n: 0 }); K.anim('dragonfly', -6, 24); K.anim('dragonfly', -20, -12); K.anim('frog', -8, 20); K.anim('frog', 30, 27); K.anim('mist', 0, 0); K.anim('bubbles', -5, 25, { r: 5 }); K.anim('bubbles', 36, 30, { r: 4 });
    for (const [x, z] of [[-8, 8], [8, 9], [24, 3]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 8, [.8, 1, .55]); K.solid(x, z, .2, 2.5); }
    K.plants('swamp', 12, .4, 1.12, 7); K.plants('tfern', 8, .4, 1.1, 5); K.plants('dead', 5, .4, 1.1, 7); K.plants('gfern', 30, .15, 1.1, 2.6); K.plants('horse', 9, .3, 1.1, 4); K.plants('shroom', 6, .3, 1, 5);
  },
  cliffs(K) {
    const SP = [[0, -34, 27, 1.25], [-28, -24, 20, 1], [29, -22, 17, 1], [-38, 8, 15, .9], [36, 6, 21, .95]]; K.Z.nests = [];
    for (const [x, z, h, s] of SP) { K.put('spire', x, z, 0, s, h, 1); K.solid(x, z, 3.9 * s, h * s * .3); K.solid(x, z, 2.7 * s, h * s - 1); const y = K.y(x, z), nx = x + Math.sin(h * .16) * .7 * s, nz = z + Math.cos(h * .13) * .5 * s; K.deckY(nx, nz, 0, 0, 0, y + (h + .5) * s, 2.1 * s); K.Z.nests.push([...K.w(nx, nz), y + (h + .5) * s]); K.keep(x, z, 7 * s); }
    K.snap(0, -25, 6, 'Pterosaur nest peak', 'Pteranodon had wings almost 7 metres wide: wider than a car is long!', 30);
    for (const [x, z, h] of [[-7, -24, 40], [-20, -14, 28], [21, -13, 26], [-28, 15, 24], [27, 13, 30]]) { K.put('updraft', x, z); K.wind(x, z, 2.2, h); K.keep(x, z, 4); K.anim('updraft', x, z, { h }); } K.snap(-14, -10, 4, 'Wind column', 'Warm air rises. Pterosaurs and big birds use it to float up without flapping their wings!', 4);
    K.put('glider', 42, 22, 1.2); K.deck(42, 22, 1.2, 4.2, 6.2, (a, b) => 1.05 + b * .27); K.keep(42, 22, 5);
    K.dig('digx', -12, 38, 'rex', 3); K.dig('digx', 14, -40, 'brachio', 3); K.Z.mountAt = K.w(12, 1); K.Z.mountYaw = -.5;
    for (let k = 0; k < 4; k++) K.anim('ptero', 0, -6, { ph: k * 1.6, rad: 20 + k * 6, y: 23 + k * 3.4 }); K.anim('clouds', 0, 0);
    for (const [x, z] of [[-8, -1], [8, 11]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); } for (const [x, z, r] of [[-22, 42, .5], [12, 47, -.2], [44, -12, 1.4]]) { K.put('fence', x, z, r, 1, 7); K.box(x, z, r, 7, .3, 1); }
    K.plants('pine', 12, .5, 1.05, 6); K.plants('rock', 10, .25, 1.02, 4.5); K.plants('bush', 12, .2, 1, 4); K.plants('arauc', 3, .5, .95, 8);
  },
  bay(K) {
    K.put('shipwreck', -24, -17, .7); K.box(-24, -17, .7, 4.2, 12, 4); K.keep(-24, -17, 9); K.snap(-17, -11, 4.5, 'Old shipwreck', 'Long ago this was all sea. Scientists find sea fossils, like ammonite shells, high up on land!', 9);
    K.anim('mosa', 0, 38, { r: 10 }); K.snap(6, 12, 5, 'Mosasaurus water', 'Mosasaurus was a giant sea reptile, as long as a bus! It was not a dinosaur.', 4); K.keep(0, 34, 25);
    for (const [x, z] of [[-10, -9], [13, -12], [2, -22], [-33, 2]]) { K.put('turtlenest', x, z, x, 1.15); K.solid(x, z, .7, .5); K.keep(x, z, 3); } K.snap(-7, -6, 3.5, 'Turtle nest', 'Sea turtles crawl onto the beach to lay their eggs in the sand, just like 100 million years ago!', 2.4);
    K.put('surfboards', 24, 4, -.7); K.box(24, 4, -.7, 3.4, .5, 2.8); K.keep(24, 4, 2.6); for (const [x, z, c] of [[17.5, 6.5, '#38b6ff'], [-20, 7, '#ff5fa8'], [34, 12, '#ffd21f']]) { K.put('parasol', x, z, x, 1, c); K.solid(x, z, .2, 2.8); K.keep(x, z, 2.6); }
    { const jx = 11, jz = 13; K.put('jetty', jx, jz, 0, 1, 11); K.deck(jx, jz + 5.5, 0, 2.3, 11.2, h => .68, 1); K.keep(jx, jz + 2, 4); }
    K.dig('digx', 30, -20, 'extra', 0); K.Z.mountAt = K.w(-11, 5.5); K.Z.mountYaw = .4; K.anim('crab', -24, 12); K.anim('crab', 14, 12); K.anim('crab', 28, 20); K.anim('gulls', 0, 30); K.anim('totts', 0, 8);
    for (const [x, z] of [[-6, 0], [8, -1]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('palm', 18, .4, 1.1, 5.5); K.plants('bush', 9, .4, 1.1, 4); K.plants('cycad', 5, .4, 1.05, 5); K.plants('rock', 5, .4, 1.1, 5);
  },
  rocks(K) {
    K.put('bigboulder', 0, -27); K.solid(0, -27, 7.2, 11); K.solid(5.6, -23.4, 2.6, 3); K.solid(-5.9, -24.2, 2.1, 2.4); K.keep(0, -27, 10); K.Z.far = K.w(0, -27); K.snap(0, -17, 5, 'The giant boulder', 'Ankylosaurus was built like a tank: bony armour on its back and a heavy club on its tail!', 13);
    [[-13, -14, 1.2], [15, -15, 1], [-27, -4, 1.3], [30, -9, 1.2], [-30, 18, 1], [12, 26, 1.1], [34, 12, .9], [-14, 31, 1.2]].forEach(([x, z, s], k) => { K.put('crystal', x, z, x, s * 1.25, k); K.solid(x, z, .8 * s, 2); K.keep(x, z, 3); K.anim('glint', x, z); K.lamp(x, 1.2, z, 6, [[.8, .5, 1], [.4, .85, 1], [1, .5, .8]][k % 3]); }); K.snap(-10, -11, 3.5, 'Crystals', 'Crystals grow very, very slowly under the ground. Some take thousands of years!', 3.4);
    [[12, -4, '#e5392f'], [17.5, -7, '#38b6ff'], [22, -3, '#4fc84a'], [-18, 6, '#ff8a1f'], [-22, 10, '#b46bff']].forEach(([x, z, c], k) => { K.put('drum', x, z, x, 1.25, c); K.bounce(x, z, 1.7, 17 + k % 3 * 4, 'drum', 1.35); K.keep(x, z, 3); });
    for (const [x, z, s] of [[-29, -22, 1.1], [27, 27, 1], [36, -22, .9], [4, 38, 1.1]]) { K.put('balance', x, z, x, s); K.solid(x, z, 1.35 * s, 5); K.keep(x, z, 3.4); }
    K.dig('digx', -34, 4, 'extra', 1); K.Z.mountAt = K.w(-11, -2); K.Z.mountYaw = 1.3; K.anim('herd', -6, 18, { s: .75, r: 9, n: 0 }); K.anim('herd', 20, 10, { s: .6, r: 7, n: 1 });
    for (const [x, z] of [[-7, 9], [7, 7]]) { K.put('torch', x, z); K.solid(x, z, .2, 1.8); K.anim('torch', x, z, { y: 1.85 }); }
    K.plants('rock', 17, .25, 1.12, 4.2); K.plants('umbr', 4, .5, 1.1, 8); K.plants('dry', 14, .2, 1.1, 3); K.plants('arauc', 3, .6, 1.1, 8); K.plants('bush', 9, .2, 1.1, 4);
  },
  honk(K) {
    K.put('stage', 0, -26); K.deck(0, -28, 0, 14.8, 14.8, 1.02, 0, 7.3); K.deck(0, -20.3, 0, 3.4, 1.7, (a, b) => .75 - Math.max(0, b + .3) * .34); K.box(0, -33.2, 0, 13, 2, 8); K.solid(-4.4, -27.6, .7, 2); K.keep(0, -26, 10.5); K.snap(0, -14, 5, 'Honk stage', 'Parasaurolophus had a long hollow crest. Air went through it and made a loud HONK, like a trumpet!', 11); K.lamp(0, 4, -22, 14, [1, .7, .9]);
    for (const s of [-1, 1]) K.solid(s * 8.4, -25.4, 1, 3); for (const [x, z] of [[-5, -13], [5, -13], [-6, -9.6], [6, -9.6]]) { K.put('bench', x, z, -x * .03); K.box(x, z, 0, 3.4, .5, .7); K.keep(x, z, 2); }
    K.Z.notes = []; for (let k = 0; k < 8; k++) { const x = 13 + k * 1.55, z = 6 - k * .5 + k * k * .1; K.put('xylo', x, z, Math.PI / 2 - .1 - k * .03, 1.15, k); const [wx, wz] = K.w(x, z); K.Z.notes.push({ x: wx, z: wz, n: k, t: 9 }); K.keep(x, z, 2.2); K.deck(x, z, Math.PI / 2, 2.7, 1.2, .3); } K.snap(18, 10, 4, 'Musical stones', 'Long bars sound low, short bars sound high. That is how a xylophone works!', 3);
    for (const [x, z, s] of [[-18, 2, 1.2], [-24, -6, 1], [27, -8, 1.3], [-12, 33, 1.1], [20, 31, 1]]) { K.put('mush', x, z, x, s * 1.15); K.bounce(x, z, 1.6 * s, 22, 'mush'); }
    [[-30, 12, '#ff9ac4'], [-34, 4, '#ffd257'], [33, 6, '#9ad0ff'], [36, -4, '#ff9ac4'], [-20, 26, '#c8a0ff'], [9, 37, '#ffd257'], [-31, -20, '#9ad0ff']].forEach(([x, z, c], k) => { K.put('trumpetflower', x, z, k * 1.3, 1.3 + (k % 3) * .25, c); K.solid(x, z, .3, 3); K.keep(x, z, 3); K.anim('toot', x, z, { ph: k, ry: k * 1.3, s: 1.3 + (k % 3) * .25 }); });
    K.dig('digx', -36, -8, 'extra', 2); K.Z.mountAt = K.w(-11, -3); K.Z.mountYaw = .7; K.anim('herd', -8, 16, { s: .8, r: 9, n: 0 }); K.anim('herd', 24, 20, { s: .65, r: 8, n: 1 }); K.anim('herd', -24, -18, { s: .7, r: 8, n: 2 }); K.anim('notes', 0, -26); K.anim('butterfly', 10, 14);
    K.put('bunting', 0, -6.6, 0, 1, 12, 3.8); for (const s of [-1, 1]) K.solid(s * 6, -6.6, .2, 3); for (const [x, z] of [[-9, 7], [9, 12]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 7); K.solid(x, z, .2, 2.5); }
    K.plants('leafy', 9, .6, 1.1, 7); K.plants('gold', 6, .6, 1.1, 7); K.plants('bush', 14, .3, 1.1, 4); K.plants('shroom', 7, .3, 1.05, 5); K.plants('poplar', 4, .8, 1.1, 6);
  },
  ice(K) {
    K.put('icearch', -16, -27, .45, 1.1); for (const s of [-1, 1]) K.solid(-16 + s * 7.1 * Math.cos(.45), -27 - s * 7.1 * Math.sin(.45), 2.4, 9); K.keep(-16, -27, 10); K.snap(-14, -22, 5, 'Ice arch', 'The Ice Age was after the dinosaurs. Woolly mammoths had thick hair and small ears to stay warm!', 12);
    K.put('igloo', 21, -20, -.45, 1.15); K.solid(21, -20, 3.4, 3); { const c = Math.sin(-.45), d = Math.cos(-.45); K.solid(21 + c * 3.9, -20 + d * 3.9, 1.3, 1.6); } K.keep(21, -20, 7); K.snap(18, -12, 4, 'Igloo', 'Snow keeps you warm! The air in the snow holds the heat inside the igloo.', 6); K.lamp(19, 1.2, -15.5, 8, [1, .8, .5]);
    K.put('snowmam', 14, -3, -.5, 1.15); K.solid(14, -3, 1.6, 3); K.keep(14, -3, 4); K.put('sled', -13, 6, .8, 1.2); K.solid(-13, 6, .9, .6); K.keep(-13, 6, 3); K.put('icecave', -37, -8, .9, 1.25); K.keep(-37, -8, 8); for (const a of [-1.2, -.6, 0, .6, 1.2]) { const q = a + .9 + Math.PI; K.solid(-37 + Math.sin(q) * 5, -8 + Math.cos(q) * 4.2, 1.2, 5); } K.snap(-32, -5, 4, 'Ice cave', 'Scientists found frozen baby mammoths in the ice, with some of their hair still on!', 6);
    K.keep(24, 13, 12); K.Z.pond = [...K.w(24, 13), 11]; K.anim('skate', 24, 13, { r: 8 });
    for (const [x, z, r] of [[-26, 14, .4], [4, -40, 0]]) { K.put('snowmam', x, z, r, .7); K.solid(x, z, 1, 2); K.keep(x, z, 3); }
    K.dig('digx', 40, -14, 'extra', 3); K.Z.mountAt = K.w(-11, -8); K.Z.mountYaw = 1; K.anim('herd', 6, -20, { s: .8, r: 9, n: 0 }); K.anim('herd', -28, -36, { s: .6, r: 7, n: 1 }); K.anim('herd', 0, 30, { s: .7, r: 10, n: 2 }); K.anim('snow', 0, 0); K.anim('aurora', 0, 0); K.anim('penguin', 24, 13);
    for (const [x, z] of [[-9, 12], [9, 9], [12, -11]]) { K.put('lantern', x, z, x); K.lamp(x + .4, 2, z, 8); K.solid(x, z, .2, 2.5); }
    K.plants('spine', 17, .5, 1.12, 6); K.plants('srock', 11, .3, 1.1, 5); K.plants('ice', 9, .35, 1.1, 5);
  }
};
Object.assign(BLD, {
  mush(b, M) { const A = adder(b, M); A(G.lathe([[.5, -.1], [.42, .2], [.34, .7], [.42, 1.15], [0, 1.2]], 14), T(), '#fff2dc', MT.soft); A(G.lathe([[.3, .95], [1.25, .92], [1.38, 1.05], [1.22, 1.45], [.7, 1.82], [0, 1.95]], 24), T(), '#ff5a5f', MT.gloss, { top: '#ff8a7a' }); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .25 + (k % 3) * .36, y = 1.93 - r * r * .42; A(SPHm, T(Math.cos(a) * r, y - .06, Math.sin(a) * r, Math.sin(a) * r * .8, 0, -Math.cos(a) * r * .8, .15 + (k % 2) * .05, .06, .15 + (k % 2) * .05), '#ffffff', MT.soft); } for (let k = 0; k < 4; k++) A(G.blob(k, .2, 8, 5), T(Math.cos(k * 1.6) * .6, .02, Math.sin(k * 1.6) * .6, 0, 0, 0, .28, .14, .24), '#6fb846', MT.leaf, { top: '#b4e466' }); },
  waterfallrock(b, M) { const A = adder(b, M); for (let k = 0; k < 6; k++) { const a = k * 1.05; A(G.blob(k + 4, .2, 12, 8), T(Math.cos(a) * 2.1, .2 + (k % 3) * .2, Math.sin(a) * 2.1, 0, k, 0, 1.5, 1.1 + (k % 2) * .4, 1.3), '#949a90', MT.rock, { top: '#aeb4a4' }); } A(G.blob(11, .16, 14, 10), T(0, 1.4, 0, 0, 0, 0, 1.7, 1.6, 1.6), '#949a90', MT.rock, { top: '#aeb4a4' }); for (let k = 0; k < 5; k++) A(FROND(1.5, .34, .8, .8, .5, 9), T(Math.cos(k * 1.3) * 2, 1.3, Math.sin(k * 1.3) * 2, 0, -k * 1.3, 0), '#4f9e3c', MT.leaf, { top: '#a4dc5a', s: .1 }); },
  cannon(b, M) { const A = adder(b, M); A(G.rbox(1.9, .3, 2.4, .1, 2), T(0, .5, -.2), '#8a5c38', MT.wood); for (const s of [-1, 1]) { A(G.cyl(.62, .62, .2, 22), T(s * 1.05, .62, .1, 0, 0, Math.PI / 2), '#ff5fa8', MT.paint); A(G.torus(.56, .1, 0, TAU, 22, 7), T(s * 1.06, .62, .1, 0, Math.PI / 2, 0), '#ffffff', MT.paint); A(SPHs, T(s * 1.18, .62, .1, 0, 0, 0, .15), '#ffd21f', MT.metal); } A(G.lathe([[.55, -1.1], [.62, -.8], [.5, .6], [.6, 1.5], [.66, 1.6], [.5, 1.62], [.42, 1.3], [0, .6]], 24), T(0, 1.35, .2, .8), '#ff9ac4', MT.gloss, { top: '#ffd6e8' }); for (const u of [-.5, .4]) A(G.torus(.56, .07, 0, TAU, 24, 6), X(T(0, 1.35, .2, .8), T(0, u, 0, Math.PI / 2)), '#ffffff', MT.gloss); for (let k = 0; k < 7; k++) A(G.rbox(.34, .3, .34, .12, 3), T(-1.8 + (k % 3) * .38, .17 + Math.floor(k / 3) * .32 * (k > 5 ? 1 : 1), .9 + (k % 2) * .3, 0, k, 0), ['#ffffff', '#ffb8d4', '#ffe9f0'][k % 3], MT.soft); }
});

/* ---------- reading the plans ---------- */
const DIGS = [], WINDS = [], LAMPS = [];
for (const Z of ZONES) {
  const [cx, cz] = Z.c, r = Z.r, R = Z.rr = rng(r * 977 + cx * 13 + cz + 9000);
  Object.assign(Z, { home: [cx, cz + r * .1], dock: [cx - r * .55, cz + r * .45], air: [cx + r * .5, cz + r * .45], used: [], bounce: [], hot: [], anim: [], photos: [], jobs: [], dec: null, built: 0, digs: [], signs: [] });
  const wd = [], K = {
    Z, R, w: (x, z) => [cx + x, cz + z], y: (x, z) => gh(cx + x, cz + z),
    put(nm, x, z, ry = 0, s = 1, ...a) { return this.putY(nm, x, z, gh(cx + x, cz + z), ry, s, ...a); },
    putY(nm, x, z, y, ry = 0, s = 1, ...a) { if (typeof s !== 'number') { a = [s, ...a]; s = 1; } if (nm === 'towerstep') y += K.y0; const M = T(cx + x, y, cz + z, 0, ry, 0, s); Z.jobs.push([nm, M, a]); return M; },
    solid(x, z, rad, h = 9) { solidAdd({ x: cx + x, z: cz + z, r: rad, h: gh(cx + x, cz + z) + h }); K.keep(x, z, rad + 1.4); }, box(x, z, ry, w, d, h = 9) { solidAdd({ x: cx + x, z: cz + z, ry, w, d, h: gh(cx + x, cz + z) + h }); K.keep(x, z, Math.hypot(w, d) / 2 + .6); },
    keep(x, z, q) { Z.used.push([cx + x, cz + z, q]); },
    // a floor, y counted from the ground in its middle (abs = 1: from the sea)
    deck(x, z, ry, w, d, y, abs = 0, rad = 0) { const g = abs ? 0 : gh(cx + x, cz + z); return this.deckY(x, z, ry, w, d, typeof y === 'function' ? (a, b) => g + y(a, b) : g + y, rad); },
    deckY(x, z, ry, w, d, y, rad = 0) { return deck({ x: cx + x, z: cz + z, ry, w, d, y, ...(rad ? { r: rad } : {}) }); },
    snap(x, z, rad, name, fact, up = 6) { Z.photos.push({ id: Z.id + ':' + Z.photos.length, x: cx + x, z: cz + z, rad, name, fact, up }); }, lamp(x, y, z, q, c = [1, .78, .45]) { LAMPS.push({ p: [cx + x, gh(cx + x, cz + z) + y, cz + z], r: q, c }); },
    word(x, z, y, off, ry, txt, w, h, o) { const g = gh(cx + x, cz + z); Z.signs.push({ M: T(cx + x + Math.sin(ry) * off * (ry ? -1 : 1), g + y, cz + z + (ry ? off : off), 0, ry, 0, w, h, 1), txt, o: o || {} }); },
    bounce(x, z, q, pow, kind, y = 0) { Z.bounce.push({ x: cx + x, z: cz + z, r: q, pow, kind, y: gh(cx + x, cz + z) + y, t: 9 }); K.keep(x, z, q + 1.6); }, bounceY(x, z, y, q, pow, kind) { Z.bounce.push({ x: cx + x, z: cz + z, r: q, pow, kind, y, t: 9 }); }, hot(x, z, q) { Z.hot.push({ x: cx + x, z: cz + z, r: q }); }, wind(x, z, q, h, g = 0) { WINDS.push({ x: cx + x, z: cz + z, r: q, h, y: gh(cx + x, cz + z), g }); },
    anim(k, x, z, o = {}) { Z.anim.push({ k, x: cx + x, z: cz + z, ph: Z.anim.length * 1.7, ...o }); },
    dig(nm, x, z, kind, part, s = 1) { K.put(nm, x, z, R() * 3, s); const [X_, Z_] = [cx + x, cz + z], D = { id: Z.id + Z.digs.length, Z, x: X_, z: Z_, y: gh(X_, Z_), kind, part, s }; Z.digs.push(D); DIGS.push(D); K.keep(x, z, 4.2); },
    plant(nm, x, z, s = 1) { wd.push([nm, cx + x, cz + z, s]); }, plants(nm, n, f0, f1, gap) { wd.push([nm, n, f0, f1, gap]); },
    // a bridge where the path [ax, az] - [bx, bz] crosses the stream; everything else stays away from the water
    river(id, a, b, wid) { const RV = RIVERS.find(q => q.id === id); for (let k = 0; k <= 40; k++) { const [x, z] = riverAt(RV, k / 40); Z.used.push([x, z, (wid || RV.w) + 3.2]); } if (!a) return; let best = null; for (let k = 0; k <= 60; k++) { const x = cx + lerp(a[0], b[0], k / 60), z = cz + lerp(a[1], b[1], k / 60), d = riverD(RV.pts, x, z)[0]; if (!best || d < best[0]) best = [d, x, z]; } const ry = Math.atan2(b[0] - a[0], b[1] - a[1]), L = RV.w * 2 + 9.5, [, x, z] = best, S_ = Math.sin(ry), C_ = Math.cos(ry), y = Math.max(gh(x + S_ * L / 2, z + C_ * L / 2), gh(x - S_ * L / 2, z - C_ * L / 2)) - .35; Z.jobs.push(['bridge', T(x, y, z, 0, ry, 0), [L]]); deck({ x, z, ry, w: 2.6, d: L + .3, y: (p, q) => y + .55 + Math.sin(clamp(q / L + .5, 0, 1) * Math.PI) * .75 }); for (const s of [-1, 1]) { solidAdd({ x: x + C_ * s * 1.45, z: z - S_ * s * 1.45, ry, w: .2, d: L, y0: y - .2, h: y + 2.2 }); for (const e of [-1, 1]) deck({ x: x + S_ * e * (L / 2 + .8), z: z + C_ * e * (L / 2 + .8), ry, w: 2.6, d: 1.8, y: (p, q) => y + .55 - Math.max(0, q * e + .8) * .3 }); } Z.used.push([x, z, L / 2 + 2]); Z.bridge = [x, z, ry, y]; }
  };
  K.y0 = gh(cx + 34, cz + 6); // (the tower at the camp counts from here)
  // what every place has: balloon pad, ranger station, signpost, a board with the name
  K.keep(0, r * .1, 6); K.keep(-r * .55, r * .45, 7.5); K.keep(r * .5, r * .45, 5.5); K.keep(-r * .2, r * .3, 2.4); K.keep(0, 0, 3);
  { const y = Math.max(gh(...Z.dock), .45); K.putY('pad', -r * .55, r * .45, y, 2.2); deck({ x: Z.dock[0], z: Z.dock[1], y: y + .26, r: 4.6, w: 9, d: 9 }); Z.dockY = y + .26; }
  { const y = Math.max(gh(...Z.air), .25); K.putY('station', r * .5, r * .45, y, Math.PI * .92); K.box(r * .5, r * .45, Math.PI * .92, 3.6, 2.9, 3.4); Z.airY = y; K.lamp(r * .5, 2.4, r * .45 - 1.4, 7); }
  K.put('sign', -r * .2, r * .3, .2); K.solid(-r * .2, r * .3, .35, 3);
  { const [bx, bz] = Z.id === 'camp' ? [-15.5, 19.5] : [-r * .36, r * .235], ry = .55; K.put('board', bx, bz, ry); K.box(bx, bz, ry, 4.4, .4, 2.8); const g = gh(cx + bx, cz + bz); for (const s of [1, -1]) Z.signs.push({ M: T(cx + bx + Math.sin(ry) * .1 * s, g + 1.95, cz + bz + Math.cos(ry) * .1 * s, 0, ry + (s < 0 ? Math.PI : 0), 0, 3.7, .92, 1), txt: Z.name, o: {} }); }
  PLAN[Z.id](K);
  Z.jobs.push(['hitch', T(Z.mountAt[0] - Math.cos(Z.mountYaw) * 1.9, gh(...Z.mountAt), Z.mountAt[1] + Math.sin(Z.mountYaw) * 1.9, 0, Z.mountYaw + Math.PI / 2, 0), []]); if (Z.id === 'camp') Z.jobs.pop(); else { solidAdd({ x: Z.mountAt[0] - Math.cos(Z.mountYaw) * 1.9, z: Z.mountAt[1] + Math.sin(Z.mountYaw) * 1.9, r: .5, h: gh(...Z.mountAt) + 1.2 }); } Z.used.push([...Z.mountAt, 3.6]);
  Z.homePos = atG(Z.home[0], Z.home[1]); Z.airPos = [Z.air[0], Z.airY, Z.air[1]]; Z.dockPos = [Z.dock[0], Z.dockY, Z.dock[1]];
  // free spots
  const sp = Z.sp = (n, f0, f1, gap = 5, low = .5) => { const out = []; let t = 0; while (out.length < n && t++ < 4000) { const a = R() * TAU, d = r * (f0 + R() * (f1 - f0)), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, relax = t > 3000 ? .45 : t > 1800 ? .72 : 1; if (gh(x, z) < low || !flatAt(x, z, .86) || Math.abs(gh(x, z) - Z.homePos[1]) > 9) continue; if (Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < Math.max(u[2] || 0, 0) * (relax < 1 ? .85 : 1) + gap * .5 * relax)) continue; out.push([x, z]); Z.used.push([x, z, gap * .5]); } return out; };
  // missions first, so that no tree grows on a cookie
  Z.secret = sp(1, .85, 1.12, 4)[0] || [cx, cz - r * .9];
  Z.quests = (QUESTS[Z.id] || []).map((q, qi) => { const Q = { ...q, qi, items: [] }; if (!['collect', 'find', 'visit', 'compass'].includes(q.type)) return Q; let ns = null;
    if (q.type === 'compass') { const a = q.dir * TAU / 8; for (let d = r * .98; d > r * .3 && !ns; d -= 1.2) for (const e of [0, .12, -.12, .22, -.22]) { const x = cx + Math.sin(a + e) * d, z = cz - Math.cos(a + e) * d; if (gh(x, z) > .5 && flatAt(x, z, .84) && Math.abs(gh(x, z) - Z.homePos[1]) < 9 && !Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < (u[2] || 0) * .8)) { ns = [[x, z]]; break; } } }
    else if (q.type === 'find' && Z.far) { for (let k = 0; k < 24 && !ns; k++) { const a = Math.atan2(Z.home[1] - Z.far[1], Z.home[0] - Z.far[0]) + (k % 2 ? 1 : -1) * k * .14, x = Z.far[0] + Math.cos(a) * 10.5, z = Z.far[1] + Math.sin(a) * 10.5; if (gh(x, z) > .5 && !Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < 1.6)) ns = [[x, z]]; } }
    else if (q.far && Z.far) { ns = []; for (let t = 0; t < 900 && ns.length < q.need; t++) { const a = R() * TAU, d = 2 + R() * 15, x = Z.far[0] + Math.cos(a) * d, z = Z.far[1] + Math.sin(a) * d; if (gh(x, z) < .4 || ns.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.6) || Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < (u[2] || 0) * .8)) continue; ns.push([x, z]); } for (const p of ns) Z.used.push([...p, 1.6]); }
    if (!ns || ns.length < q.need) ns = [...(ns || []), ...sp(q.need - (ns ? ns.length : 0), q.type === 'visit' ? .28 : .2, q.type === 'visit' ? .75 : .95, q.type === 'visit' ? 5 : 3.6)]; for (let i = 0; i < q.need; i++) { const [x, z] = ns[i % ns.length]; Q.items.push({ x, z, pos: atG(x, z, 0), got: false }); } if (q.type === 'compass' || q.type === 'find') Z.used.push([...ns[0], 2]); return Q; });
  for (const q of wd) { if (typeof q[2] === 'number' && typeof q[4] === 'number') { const [nm, n, f0, f1, gap] = q; for (const [x, z] of sp(n, f0, f1, gap, .75)) addPlant(nm, x, z, R); } else { const [nm, x, z, s] = q; if (gh(x, z) > .15) addPlant(nm, x, z, R, s); } }
}

/* ---------- making the shapes, a few at a time ---------- */
const buildQ = () => ZONES.filter(Z => Z.built < 2);
// one step for one place. Gives false when the place is ready
function buildStep(Z, n = 1) {
  if (Z.built === 2) return false; if (!Z.dec) { Z.dec = new Decor(40); Z.built = 1; Z.ji = 0; }
  while (n-- > 0) { if (Z.ji < Z.jobs.length) { const [nm, M, a] = Z.jobs[Z.ji++], x = M[12], z = M[14], b = Z.dec.b(x, z); if (nm === 'museum' || nm === 'icearch') BLD[nm](b, M, Z.dec.b(x, z, 'glass')); else BLD[nm](b, M, ...a); continue; }
    const L = Z.dec.done(); Z.mesh = L; for (const m of L) { m.far = E.q === 0 ? 330 : 640; E.stat.push(m); } Z.built = 2; Z.dec = null; Z.jobs = null; return false; }
  return true;
}
