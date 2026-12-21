'use strict';
/* Hove: the little town around Hove Sport. A real pitch with goals, a stand full of fans, the clubhouse,
   the Dream Shop, the Piggy Bank, Waffle World, a park with a pond and George's own home plot. */

const PC = [0, -30], HL = 30, HW = 18;          // pitch centre, half length (x), half width (z)
const GOAL_W = 3, GOAL_H = 2.2;                  // half mouth width, height
const BOUND = { x0: -76, x1: 76, z0: -84, z1: 106 };
const SOLIDS = [];                               // {x0,x1,z0,z1} boxes and {x,z,r} circles
const box_ = (x0, x1, z0, z1, h = 9) => SOLIDS.push({ x0, x1, z0, z1, h });
const circ_ = (x, z, r, h = 9) => SOLIDS.push({ x, z, r, h });
const SPOT = {
  coach: [-51.4, 0, -21.5], shop: [-16, 0, 10.2], bank: [6, 0, 10.2], waffle: [24, 0, 10.2], home: [44, 0, 12.5], mascot: [7, 0, -5.5],
  penalty: [21, 0, -30], freekick: [13, 0, -23.5], header: [24, 0, -37.5], dribble: [-7, 0, -30], sprint: [-17, 0, -14.5],
  tramp: [-38, 0, 15], spawn: [-4, 0, 7.5], slide: [50.5, 0, 25]
};
// a plain 12-triangle box (for the many small parts of the stadium and the neighbourhood); box() uses it while LOWBOX is on
const UCUBE = (() => { const p = [], n = [], i = []; for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const b0 = p.length / 3, u = (ax + 1) % 3, v = (ax + 2) % 3;
  for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0]; q[ax] = sg * .5; q[u] = a * .5; q[v] = c * .5; p.push(...q); const nn = [0, 0, 0]; nn[ax] = sg; n.push(...nn); }
  if (sg > 0) i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); else i.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2); } return { p, n, i }; })();
let LOWBOX = false;
const box = (b, x, y, z, w, h, d, col, aux = 6, ry = 0, r = .06) => LOWBOX ? b.add(UCUBE, T(x, y, z, 0, ry, 0, w, h, d), col, aux) : b.add(G.rbox(w, h, d, r), T(x, y, z, 0, ry, 0), col, aux);
const cylAt = (b, x, y, z, r, h, col, aux = 6, seg = 14) => b.add(G.cyl(r, r, h, seg), T(x, y, z), col, aux);
const SPHw = G.sphere(16, 10);
const sphAt = (b, x, y, z, s, col, aux = 6, sy = s, sz = s) => b.add(SPHw, T(x, y, z, 0, 0, 0, s, sy, sz), col, aux);

/* ---------- ground, pitch, road ---------- */
const groundM = mk(b => {
  b.add(G.quad(1, 1), T(0, 0, 12, -Math.PI / 2, 0, 0, 260, 210, 1), '#63ad4b', 1);
  // pitch surround (darker), stripes, lines
  box(b, PC[0], .012, PC[1], HL * 2 + 7, .02, HW * 2 + 7, '#4c9a3c', 1);
  for (let k = 0; k < 15; k++) box(b, -HL + 2 + k * 4, .03, PC[1], 4, .02, HW * 2, k % 2 ? '#5cb84a' : '#4fa63f', 1);
  const L = (x, z, w, d) => box(b, x, .05, z, w, .012, d, '#f4f6f0', 4, 0, .01);
  L(0, PC[1] - HW, HL * 2, .14); L(0, PC[1] + HW, HL * 2, .14); L(-HL, PC[1], .14, HW * 2); L(HL, PC[1], .14, HW * 2); L(0, PC[1], .14, HW * 2);
  b.add(G.torus(5, .07, 0, TAU, 56, 3), T(0, .05, PC[1], Math.PI / 2, 0, 0, 1, 1, .12), '#f4f6f0', 4);
  for (const s of [-1, 1]) { const gx = s * HL;
    L(gx - s * 12, PC[1], .14, 24); L(gx - s * 6, PC[1] - 12, 12, .14); L(gx - s * 6, PC[1] + 12, 12, .14);
    L(gx - s * 4, PC[1], .14, 11); L(gx - s * 2, PC[1] - 5.5, 4, .14); L(gx - s * 2, PC[1] + 5.5, 4, .14);
    b.add(G.cyl(.18, .18, .012, 12), T(gx - s * 9, .05, PC[1]), '#f4f6f0', 4);
    b.add(G.torus(4.5, .07, s > 0 ? Math.PI * .733 : -Math.PI * .267, s > 0 ? Math.PI * 1.267 : Math.PI * .267, 20, 3), T(gx - s * 9, .05, PC[1], Math.PI / 2, 0, 0, 1, 1, .12), '#f4f6f0', 4);
  }
  b.add(G.cyl(.18, .18, .012, 12), T(0, .05, PC[1]), '#f4f6f0', 4);
  // sprint lane: a red running track along the near touchline
  box(b, 0, .04, -14.5 + 1.6, 40, .02, 1.6, '#c8473a', 6); for (let x = -18; x <= 18; x += 4) box(b, x, .055, -12.9, .08, .012, 1.6, '#f4f6f0', 4);
  box(b, 18, .056, -12.9, .3, .012, 1.6, '#ffffff', 4);
  // road with sidewalks, dashed line, a path to the stadium
  box(b, 0, .03, 0, 180, .04, 8, '#4c4f58', 6);
  for (let x = -82; x < 84; x += 6) box(b, x, .055, 0, 3, .012, .22, '#f3f0e2', 4);
  for (const z of [-5, 5]) box(b, 0, .08, z, 180, .14, 2, '#cfc8b8', 6);
  box(b, 0, .06, -7.5, 7, .1, 3, '#cfc8b8', 6);
  box(b, 0, .06, 8.2, 60, .1, 4.4, '#d8cfbd', 6); // the little square in front of the shops
  // park paths, pond rim
  box(b, -46, .05, 9, 3, .08, 6, '#d6c79f', 6);
  b.add(G.cyl(5.6, 5.6, .3, 36), T(-50, .1, 24), '#bba98a', 6);
  b.add(G.cyl(5.1, 5.1, .32, 36), T(-50, .12, 24), '#3d8fd0', 5);
  // home plot: a garden with a path
  box(b, 44, .04, 22, 20, .04, 20, '#78be57', 1); box(b, 44, .06, 15, 2.4, .06, 6, '#d8cfbd', 6);
});
circ_(-50, 24, 5.4, .5);

/* ---------- goals ---------- */
const netCol = '#f6f6f0';
const goalM = mk(b => { // goal at the origin, mouth facing -x, net behind (+x)
  const r = .09, D = 1.7;
  for (const s of [-1, 1]) { cylAt(b, 0, GOAL_H / 2, s * GOAL_W, r, GOAL_H + r, '#ffffff', 5); b.add(G.cyl(.04, .04, Math.hypot(D, GOAL_H), 6), T(D / 2, GOAL_H / 2, s * GOAL_W, 0, 0, Math.atan2(D, GOAL_H)), '#ffffff', 5);
    b.add(G.cyl(.04, .04, D, 6), T(D / 2, .02, s * GOAL_W, 0, 0, Math.PI / 2), '#ffffff', 5); }
  b.add(G.cyl(r, r, GOAL_W * 2 + r * 2, 14), T(0, GOAL_H, 0, Math.PI / 2), '#ffffff', 5);
  b.add(G.cyl(.04, .04, GOAL_W * 2, 6), T(D, .02, 0, Math.PI / 2), '#ffffff', 5);
  // the net: thin strings on the back, sides and roof
  for (let k = -6; k <= 6; k++) { const z = k / 6 * GOAL_W; const l = Math.hypot(D, GOAL_H); b.add(G.cyl(.012, .012, l, 3), T(D / 2, GOAL_H / 2, z, 0, 0, Math.atan2(D, GOAL_H)), netCol, 4); }
  for (let k = 1; k < 7; k++) { const u = k / 7, x = D * (1 - u), y = GOAL_H * u; b.add(G.cyl(.012, .012, GOAL_W * 2, 3), T(x, y, 0, Math.PI / 2), netCol, 4); }
  for (const s of [-1, 1]) for (let k = 1; k < 5; k++) { const u = k / 5; b.add(G.cyl(.012, .012, Math.hypot(D, GOAL_H) * 1, 3), T(D * u / 2, GOAL_H * (1 - u / 2) / 1, s * GOAL_W, 0, 0, Math.atan2(D * u, GOAL_H)), netCol, 4); }
});
const miniGoalM = mk(b => { const r = .07, w = 1.6, h = 1.2, D = 1;
  for (const s of [-1, 1]) { cylAt(b, 0, h / 2, s * w, r, h, '#ffffff', 5); b.add(G.cyl(.03, .03, Math.hypot(D, h), 5), T(D / 2, h / 2, s * w, 0, 0, Math.atan2(D, h)), '#ffffff', 5); }
  b.add(G.cyl(r, r, w * 2, 10), T(0, h, 0, Math.PI / 2), '#ffffff', 5);
  for (let k = -4; k <= 4; k++) b.add(G.cyl(.012, .012, Math.hypot(D, h), 3), T(D / 2, h / 2, k / 4 * w, 0, 0, Math.atan2(D, h)), netCol, 4); });
const GOALS = [
  { x: HL, z: PC[1], dir: 1, w: GOAL_W, h: GOAL_H, name: 'east' },
  { x: -HL, z: PC[1], dir: -1, w: GOAL_W, h: GOAL_H, name: 'west' },
  { x: -46, z: 35, dir: 2, w: 1.6, h: 1.2, name: 'park' } // dir 2: mouth facing -z (south... towards the park)
];
for (const g of GOALS.slice(0, 2)) { circ_(g.x + g.dir * .1, g.z - g.w, .25, 3); circ_(g.x + g.dir * .1, g.z + g.w, .25, 3); }

/* ---------- the stadium: it grows with your club (Hove Sport has one small stand, the World Stars play in a golden arena) ---------- */
const STAND_Z = -51.5, EX = HL + 6;          // front of the main stand, front of the end stands (x)
const pitchM = mk(b => { // everything that is always there: railing, entrance, corner flags, dugouts, clubhouse, big screen
  const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); b.add(G.rbox(l, .1, .1, .04), T((x0 + x1) / 2, .9, (z0 + z1) / 2, 0, -a, 0), '#e3262b', 5);
    for (let k = 0; k <= Math.round(l / 2.5); k++) { const u = k / Math.round(l / 2.5); cylAt(b, lerp(x0, x1, u), .45, lerp(z0, z1, u), .05, .9, '#ffffff', 5, 6); } };
  rail(-HL - 4, -9.5, -3.4, -9.5); rail(3.4, -9.5, HL + 4, -9.5); rail(-HL - 4, -9.5, -HL - 4, STAND_Z + 1); rail(HL + 4, -9.5, HL + 4, STAND_Z + 1);
  // entrance arch with two towers
  for (const s of [-1, 1]) { box(b, s * 3.6, 2.6, -9.2, 1.2, 5.2, 1.2, '#e3262b', 7); sphAt(b, s * 3.6, 5.5, -9.2, .6, '#ffffff', 5); for (let k = 0; k < 4; k++) box(b, s * 3.6, .8 + k * 1.2, -8.58, .7, .12, .05, '#ffffff', 6); }
  box(b, 0, 4.4, -9.2, 8.2, .9, .5, '#ffffff', 6);
  // corner flags
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * HL, z = PC[1] + sz * HW; cylAt(b, x, .8, z, .035, 1.6, '#ffe14d', 5, 6);
    b.add(G.quad(.5, .36), T(x + .25, 1.42, z, 0, 0, 0), '#e3262b', 6); b.add(G.quad(.5, .36), T(x + .25, 1.42, z, 0, Math.PI, 0), '#e3262b', 6); }
  // dugouts on the near side
  for (const s of [-1, 1]) { box(b, s * 10, .9, -10.8, 6, 1.8, .3, '#2a3550', 6); b.add(G.rbox(6.2, .12, 1.8, .05), T(s * 10, 1.9, -11.6, .15, 0, 0), '#d8f0ff', 5, 0); box(b, s * 10, .35, -11.3, 5.4, .25, .8, '#e3262b', 6);
    for (const x of [-3, 3]) box(b, s * 10 + x, .9, -11.6, .15, 1.8, 1.7, '#2a3550', 6); for (let k = 0; k < 6; k++) box(b, s * 10 - 2.3 + k * .92, .62, -11.4, .7, .5, .6, '#ffffff', 6, 0, .15); }
  // the big screen behind the east goal
  for (const z of [-35, -25]) cylAt(b, EX + 17, 5, z, .35, 10, '#5a5e68', 5);
  box(b, EX + 17.2, 14, -30, .7, 7.6, 13.6, '#1d1f2a', 6); box(b, EX + 17.2, 18.1, -30, .9, .5, 14, '#e3262b', 6);
  // the clubhouse (behind the west end)
  const CX = -57;
  box(b, CX, 2.3, -26, 8, 4.6, 12, '#b5523f', 7); box(b, CX, 4.75, -26, 8.6, .4, 12.6, '#f4f4f4', 6); box(b, CX, 5.2, -26, 7.4, .6, 11.4, '#e3262b', 6);
  for (let k = 0; k < 6; k++) box(b, CX + 4.02, .6 + k * .7, -26, .04, .06, 12, '#9c4636', 6); // brick lines
  box(b, CX + 4.05, 1.2, -26, .2, 2.4, 1.8, '#6a3b22', 6); sphAt(b, CX + 4.2, 1.2, -25.4, .08, '#f2c84b', 5);
  for (const z of [-30.5, -21.5]) { box(b, CX + 4.05, 2.4, z, .15, 1.4, 2.2, '#ffffff', 6); box(b, CX + 4.1, 2.4, z, .14, 1.15, 1.95, '#9fd6ff', 5); }
  box(b, CX + 4.7, .3, -26, 1.2, .6, 3, '#cfc8b8', 6);
  box(b, CX + 4.8, .45, -21.5 + 3.6, .6, .12, 2.2, '#8a5a2b', 6); for (const z of [-17, -18.9]) box(b, CX + 4.8, .22, z, .5, .44, .12, '#5a3a1a', 6);
  // a trophy cabinet window and a weather vane
  box(b, CX + 4.06, 2.4, -26 - 2.6, .1, 1, 1.2, '#f2b51b', 4); cylAt(b, CX, 6.6, -26, .05, 2.2, '#3a3d45', 5, 6); b.add(G.rbox(1.2, .5, .04, .02), T(CX + .5, 7.4, -26), '#e3262b', 6);
});
box_(-61.2, -52.8, -32.3, -19.7, 6);
const MASTS = [[-HL - 8, STAND_Z - 3], [HL + 8, STAND_Z - 3], [-HL - 8, -7], [HL + 8, -7]]; for (const [x, z] of MASTS) circ_(x, z, .5, 30);
for (const z of [-35, -25]) circ_(EX + 17, z, .5, 12);
for (const s of [-1, 1]) circ_(s * 3.6, -9.2, .85, 6);
for (const s of [-1, 1]) box_(s * 10 - 3.1, s * 10 + 3.1, -12.6, -10.6, 2);
// railing: walls you can't walk through (but the ball bounces off them too)
const RAILS = [[-HL - 4, -9.6, -3.4, -9.4], [3.4, -9.6, HL + 4, -9.4], [-HL - 4.1, STAND_Z + 1, -HL - 3.9, -9.5], [HL + 3.9, STAND_Z + 1, HL + 4.1, -9.5]];
for (const r of RAILS) box_(r[0], r[2], r[1], r[3], 1);
box_(-HL - 6, HL + 6, -70, STAND_Z + .2, 9); // the main stand is always there

// tier-dependent parts (built once per club, in that club's colours)
const STADIUM = {}, XSOL = [];
const FANS = [];
const CROWDK = []; // baked crowd chunks per club: [{m, ph}]
function seatCol(i, r, k, c1, c2) { return (k + r) % 2 ? c1 : c2; }
function stadiumBuild(t) { LOWBOX = true; try { return stadiumBuild_(t); } finally { LOWBOX = false; } }
function stadiumBuild_(t) {
  const C = CLUBS[t], c1 = C.col, c2 = t === 4 ? '#7fd3f7' : t === 5 ? '#ffffff' : '#ffffff', gold = t === 5, trim = gold ? '#f2b51b' : '#ffffff', wall = t >= 3 ? '#e8e6e0' : '#b8b4ac';
  const crowd = [new Build(), new Build(), new Build(), new Build()], fans = []; let fasciaY = 0;
  const fan = (x, y, z, ry, anim) => { if (anim) { fans.push({ x, y, z, ry, ph: rnd() * 6, c: rnd() < .6 ? 0 : rnd() < .5 ? 1 : 2, s: .9 + rnd() * .25 }); return; }
    const cb = crowd[Math.floor(rnd() * 4)], sh = rnd() < .62 ? c1 : rnd() < .5 ? c2 : pick_(['#2f80e0', '#ffcc1f', '#3fa34d', '#1d1f2a', '#ff7a1a']), sk = pick_(HUID), hr = pick_(HAARKLEUR);
    cb.add(FANBODY, T(x, y + .4, z, 0, ry, 0), sh, 6); cb.add(FANHEAD, T(x, y + .82, z, 0, 0, 0, .2), sk, 6); cb.add(FANHEAD, T(x, y + .9, z - Math.cos(ry) * .03, 0, 0, 0, .205, .16, .2), hr, 6);
    if (rnd() < .25) cb.add(FANSCARF, T(x, y + .62, z, Math.PI / 2), rnd() < .6 ? c1 : c2, 6); };
  const m = mk(b => {
    // main stand (far side): lower tier, then an upper tier from Royal Diamonds on
    const rowsA = t >= 1 ? 6 : 5, W = HL * 2 + 10;
    for (let r = 0; r < rowsA; r++) { const y = .35 + r * .75, z = STAND_Z - .7 - r * 1.5;
      box(b, 0, y / 2, z, W, y, 1.5, wall, 8);
      for (let k = -W / 2 + 1; k <= W / 2 - 1; k += 1.5) { box(b, k, y + .18, z - .25, 1.2, .3, .7, seatCol(0, r, Math.round(k / 1.5), c1, c2), 6, 0, .1);
        if (rnd() < (r < 4 ? .62 : .75)) fan(k + (rnd() - .5) * .3, y + .35, z - .25, 0, r < 3 && Math.abs(k) < 24 && rnd() < .5); } }
    let top = .35 + rowsA * .75, back = STAND_Z - .7 - rowsA * 1.5;
    if (t >= 2) { // a walkway with VIP boxes, then the upper tier
      box(b, 0, top + .1, back + .2, W, .3, 2.4, '#9c958a', 8); box(b, 0, top + 1.2, back - .4, W, 2.2, 1, '#1d2b4a', 6);
      for (let k = -W / 2 + 3; k <= W / 2 - 3; k += 4) box(b, k, top + 1.3, back + .12, 3.4, 1.4, .08, '#9fd6ff', 4);
      top += 2.6; back -= 2.4; const rowsB = t >= 4 ? 8 : 6;
      for (let r = 0; r < rowsB; r++) { const y = top + r * .8, z = back - r * 1.5; box(b, 0, y / 2, z, W, y, 1.5, wall, 8);
        for (let k = -W / 2 + 1; k <= W / 2 - 1; k += 1.5) { box(b, k, y + .18, z - .25, 1.2, .3, .7, seatCol(0, r + 1, Math.round(k / 1.5), c1, c2), 6, 0, .1); if (rnd() < .72) fan(k + (rnd() - .5) * .3, y + .35, z - .25, 0, false); } }
      top += rowsB * .8; back -= rowsB * 1.5; }
    box(b, 0, (top + 3) / 2, back - .3, W + 2, top + 3, .6, '#9c958a', 8);
    for (const x of [-W / 2 - .5, W / 2 + .5]) box(b, x, (top + 3) / 2, (STAND_Z + back) / 2, .6, top + 3, STAND_Z - back + 1, '#9c958a', 8);
    // roof on columns
    const ry = top + 3.2, rd = STAND_Z - back + 3; fasciaY = ry + rd / 2 * Math.sin(.1);
    b.add(G.rbox(W + 3, .3, rd, .1), T(0, ry, (STAND_Z + back) / 2 + 1.4, -.1, 0, 0), t >= 3 ? '#f4f4f4' : c1, 6);
    b.add(G.rbox(W + 3.2, .14, .5, .05), T(0, ry + .05 - rd / 2 * Math.sin(-.1), STAND_Z + 2.9, -.1, 0, 0), trim, 6);
    for (let x = -W / 2; x <= W / 2; x += 12) cylAt(b, x, ry / 2, STAND_Z + .6, .14, ry, '#d9d9d9', 5);
    if (t >= 3) for (let x = -W / 2; x <= W / 2; x += 3) box(b, x, ry - .35, STAND_Z + 2.6, 2.2, .18, .3, '#fffbe0', 4); // lights under the roof
    // end stands (from Scheldt City on)
    if (t >= 1) for (const s of [-1, 1]) { const rows = t >= 3 ? 8 : 6, D = HW * 2 + 6;
      for (let r = 0; r < rows; r++) { const y = .35 + r * .75, x = s * (EX + .7 + r * 1.5);
        box(b, x, y / 2, PC[1], 1.5, y, D, wall, 8);
        for (let k = -D / 2 + 1; k <= D / 2 - 1; k += 1.5) { box(b, x + s * .25, y + .18, PC[1] + k, .7, .3, 1.2, seatCol(0, r, Math.round(k / 1.5), c1, c2), 6, 0, .1);
          if (rnd() < .66) fan(x + s * .25, y + .35, PC[1] + k + (rnd() - .5) * .3, -s * Math.PI / 2, false); } }
      const bx = s * (EX + .7 + rows * 1.5), h = .35 + rows * .75 + 2.6;
      box(b, bx + s * .3, h / 2, PC[1], .6, h, D + 1, '#9c958a', 8);
      const rw = rows * .9, rx = s * (EX + .7 + rows * 1.5 - rw / 2);
      b.add(G.rbox(rw + 1, .25, D + 2, .1), T(rx, h + 1.2, PC[1], 0, 0, s * .08), t >= 3 ? '#f4f4f4' : c1, 6); box(b, rx - s * (rw / 2 + .4), h + 1.05, PC[1], .2, .3, D + 2.2, trim, 6);
      for (let z = -D / 2; z <= D / 2; z += D / 4) cylAt(b, rx - s * (rw / 2 - .3), (h + 1.2) / 2, PC[1] + z, .1, h + 1.2, '#d9d9d9', 5, 8);
      if (t >= 3) for (let z = -D / 2; z <= D / 2; z += 3) box(b, rx - s * (rw / 2), h + .95, PC[1] + z, .3, .18, 2.2, '#fffbe0', 4);
      // a big flag of the club on the back wall
      box(b, bx + s * .62, h * .55, PC[1], .06, h * .6, D * .5, c1, 6); box(b, bx + s * .65, h * .55, PC[1], .06, h * .2, D * .5, c2, 6); }
    // floodlights: taller masts with more lamps from Atlético Sol on
    const mh = t >= 3 ? 24 : 14;
    for (const [x, z] of MASTS) { cylAt(b, x, mh / 2, z, t >= 3 ? .35 : .25, mh, '#c9ccd2', 5, 10); box(b, x, mh + .3, z, t >= 3 ? 4.2 : 3.2, 2.2, .5, '#5a5e68', 6, x * (z - PC[1]) > 0 ? -.6 : .6);
      for (let i = 0; i < (t >= 3 ? 5 : 4); i++) for (let j = 0; j < 3; j++) sphAt(b, x + (i - (t >= 3 ? 2 : 1.5)) * .72, mh + j * .6 - .35, z + (z < PC[1] ? .3 : -.3), .24, '#fffbe0', 4, .24, .08); }
    // London Lightning and World Stars: a giant arch over the whole stadium
    if (t >= 4) { const R = HL + 28, H = 34, Z = -42; let p0 = [-R, 0];
      for (let k = 1; k <= 48; k++) { const a = k / 48 * Math.PI, p1 = [-Math.cos(a) * R, Math.sin(a) * H], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        b.add(G.cyl(.75, .75, Math.hypot(dx, dy) + .1, 10), T((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, Z, 0, 0, Math.atan2(-dx, dy)), gold ? '#f2b51b' : '#f4f4f4', 5); p0 = p1; }
      for (const s of [-1, 1]) box(b, s * R, 1, Z, 3.4, 2, 3.4, '#9c958a', 8); }
    // World Stars: golden trophy at the entrance and gold stars on the stand
    if (gold) { b.add(G.lathe([[0, 0], [1.3, 0], [.8, .5], [.4, 1.3], [1.3, 2.9], [1.6, 4.2], [0, 3.6]], 20), T(-9, 0, -7.6, 0, 0, 0, .7, .7, .7), '#f2b51b', 5);
      b.add(G.lathe([[0, 0], [1.3, 0], [.8, .5], [.4, 1.3], [1.3, 2.9], [1.6, 4.2], [0, 3.6]], 20), T(9, 0, -7.6, 0, 0, 0, .7, .7, .7), '#f2b51b', 5);
      for (const x of [-9, 9]) box(b, x, .3, -7.6, 2.4, .6, 2.4, '#ffffff', 6); }
    // extra flags and banners in the club colours along the railing
    for (let x = -HL; x <= HL; x += 6) { cylAt(b, x, 2.4, STAND_Z + .9, .05, 4.8, '#dddddd', 5, 6); }
  });
  const XS = [];
  if (t >= 1) { const rows = t >= 3 ? 8 : 6; for (const s of [-1, 1]) { const x0 = s > 0 ? EX : -(EX + rows * 1.5 + 1.2), x1 = s > 0 ? EX + rows * 1.5 + 1.2 : -EX; XS.push({ x0, x1, z0: PC[1] - HW - 3.5, z1: PC[1] + HW + 3.5, h: 9 }); } }
  if (t >= 4) for (const s of [-1, 1]) XS.push({ x: s * (HL + 28), z: -42, r: 2.4, h: 12 });
  if (t === 5) for (const x of [-9, 9]) XS.push({ x, z: -7.6, r: 1.3, h: 4 });
  return { m, crowd: crowd.map(c => c.mesh()), fans, XS, fasciaY };
}
const pick_ = a => a[Math.floor(rnd() * a.length)];
const FANBODY = G.capsule(.24, .25, 5), FANHEAD = G.sphere(7, 5), FANSCARF = G.torus(.15, .045, 0, TAU, 7, 3);
function stadium() { const t = typeof S !== 'undefined' ? Math.min(5, S.club) : 0; if (!STADIUM[t]) STADIUM[t] = stadiumBuild(t);
  if (stadium.t !== t) { stadium.t = t; XSOL.length = 0; XSOL.push(...STADIUM[t].XS); FANS.length = 0; FANS.push(...STADIUM[t].fans); ALLSOL = SOLIDS.concat(XSOL); } return STADIUM[t]; }
let ALLSOL = SOLIDS;

/* ---------- town buildings ---------- */
function shopFront(b, x0, x1, z0, z1, wall, roof, awning, display) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, f = z0 - .02;
  box(b, cx, .2, cz, w + .3, .4, d + .3, '#bdb6a6', 8);                       // stone base
  box(b, cx, 2.6, cz, w, 4.8, d, wall, 7);                                     // walls
  box(b, cx, 5.05, cz, w + .4, .35, d + .4, '#ffffff', 6);                     // cornice
  box(b, cx, 5.4, cz, w + .6, .4, d + .6, roof, 6);                            // roof edge
  box(b, cx, 5.75, cz + .5, w - 1, .3, d - 1.5, '#9aa3ad', 6);                 // flat roof
  for (const k of [-1, 1]) box(b, cx + k * (w / 2 - .12), 2.6, f - .06, .26, 4.8, .14, '#ffffff', 6); // corner pilasters
  // the door: frame, glass door with a handle, a step and a mat
  box(b, cx, 1.35, f - .02, 1.9, 2.7, .16, '#ffffff', 6); box(b, cx, 1.25, f - .08, 1.5, 2.45, .1, '#6a3b22', 6);
  box(b, cx, 1.55, f - .13, 1.0, 1.4, .05, '#bfe8ff', 5); sphAt(b, cx + .55, 1.2, f - .18, .07, '#f2c84b', 5);
  box(b, cx, .06, f - .6, 2.4, .12, 1, '#cfc8b8', 6); box(b, cx, .14, f - .55, 1.4, .04, .7, '#7a4a2a', 6);
  // two big display windows with sills and flower boxes
  for (const k of [-1, 1]) { const wx = cx + k * (w / 2 - 2.2);
    box(b, wx, 2, f - .04, 2.9, 2.2, .16, '#ffffff', 6); box(b, wx, 2, f - .08, 2.6, 1.9, .1, '#a8dcff', 5);
    box(b, wx, 2, f - .12, .07, 1.9, .05, '#ffffff', 6);
    box(b, wx, .82, f - .3, 2.9, .14, .5, '#ffffff', 6); box(b, wx, .6, f - .35, 2.5, .34, .4, '#8a5a2b', 6);
    for (let i = 0; i < 6; i++) sphAt(b, wx - 1 + i * .4, .86, f - .38, .16, ['#ff5fa8', '#ffd21f', '#ffffff', '#e3262b', '#7a4fd0', '#ff7a2f'][i], 6);
    if (display) display(b, wx, f + .35, k); }
  // striped awning
  for (let k = 0; k < Math.floor(w / 1.2); k++) b.add(G.rbox(1.2, .1, 1.7, .03), T(x0 + .6 + k * 1.2, 3.35, z0 - .75, -.38, 0, 0), k % 2 ? awning : '#ffffff', 6);
  for (let k = 0; k < Math.floor(w / 1.2); k++) b.add(G.cyl(.6, .6, .08, 12, 1), T(x0 + .6 + k * 1.2, 3.0, z0 - 1.55, 0, 0, Math.PI / 2, 1, 1, .5), k % 2 ? awning : '#ffffff', 6);
  // wall lamps beside the door
  for (const k of [-1, 1]) { box(b, cx + k * 1.25, 2.6, f - .15, .14, .3, .3, '#2a2d35', 6); sphAt(b, cx + k * 1.25, 2.85, f - .3, .16, '#fff1b8', 4); }
  box_(x0, x1, z0, z1, 6);
}
const townM = mk(b => {
  shopFront(b, -22, -10, 12, 20, '#ffd36b', '#ff7a1a', '#ff7a1a', (b, x, z, k) => { // Dream Shop: a tiny house and a bike in the window
    if (k < 0) { box(b, x, 1.4, z, 1, .7, .8, '#f2efe6', 6); b.add(G.cyl(.75, .02, .55, 4), T(x, 2.02, z, 0, Math.PI / 4, 0), '#c4473a', 6); box(b, x, 1.2, z - .41, .22, .38, .03, '#2f80e0', 6); }
    else { for (const zz of [-.4, .4]) b.add(G.torus(.32, .04, 0, TAU, 16, 5), T(x + zz * 1.3, 1.45, z, 0, 0, 0), '#1d1f2a', 6); box(b, x, 1.62, z, 1, .06, .06, '#e3262b', 5); box(b, x, 1.1, z, 2.2, .12, .5, '#ffffff', 6); } });
  shopFront(b, 2, 10, 12, 19, '#ffb3cf', '#e85a9b', '#e85a9b', (b, x, z, k) => { // Piggy Bank: stacks of gold coins
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5 - i; j++) b.add(G.cyl(.22, .22, .1, 14), T(x - .7 + i * .45, 1.1 + j * .11, z), '#f2b51b', 5);
    sphAt(b, x + .7, 1.45, z, .32, '#ff9fc4', 6, .28, .26); });
  shopFront(b, 19, 29, 12, 18, '#ffe9c4', '#8a5a2b', '#e3262b', (b, x, z, k) => { // Waffle World: waffles on plates
    for (let i = -1; i <= 1; i++) { b.add(G.cyl(.32, .32, .04, 16), T(x + i * .75, 1.12, z), '#ffffff', 6); box(b, x + i * .75, 1.2, z, .46, .1, .34, '#e0a24a', 6, .3); sphAt(b, x + i * .75, 1.3, z, .12, i ? '#fff8f0' : '#5a2d14', 6, .06); } });
  cylAt(b, 27, 6.6, 16.5, .35, 1.8, '#8a5a3a', 7, 8); // waffle chimney
  // the big piggy on the bank roof
  sphAt(b, 6, 7, 15.5, 1.5, '#ff9fc4', 6, 1.2, 1.1); sphAt(b, 6, 7, 14.1, .55, '#ff8ab6', 6, .45, .3);
  for (const s of [-1, 1]) { sphAt(b, 6 + s * .2, 7, 13.85, .09, '#c2507f', 6); b.add(G.cyl(.3, .02, .55, 8), T(6 + s * .8, 8.2, 14.9, 0, 0, s * .35), '#ff8ab6', 6); sphAt(b, 6 + s * .55, 7.5, 14.2, .14, '#1d1512', 5); }
  for (const [x, z] of [[-.8, -.6], [.8, -.6], [-.8, .7], [.8, .7]]) cylAt(b, 6 + x, 5.8, 15.5 + z, .25, .8, '#ff9fc4', 6);
  box(b, 6, 8.1, 15.5, .9, .1, .2, '#c2507f', 6); // coin slot
  // a giant waffle on Waffle World
  box(b, 24, 6.6, 15, 3, .4, 2.2, '#e0a24a', 6, .2); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) box(b, 24 + i * .55, 6.82, 15 + j * .6, .4, .08, .45, '#c4842e', 6, .2);
  sphAt(b, 24.3, 7.1, 15.1, .5, '#fff8f0', 6, .25); sphAt(b, 24.1, 7.35, 15, .14, '#e3262b', 6);
  // George's home plot fence + mailbox
  for (let k = 0; k <= 16; k++) { const x = 34 + k * 1.25; if (x < 42.6 || x > 45.4) cylAt(b, x, .5, 12, .07, 1, '#ffffff', 6, 6); cylAt(b, x, .5, 32, .07, 1, '#ffffff', 6, 6); }
  for (const x of [42.75, 45.25]) { box(b, x, 1.3, 12, .26, 2.6, .26, '#ffffff', 6); sphAt(b, x, 2.72, 12, .17, '#e3262b', 5); }
  box(b, 44, 2.5, 12, 2.8, .16, .2, '#ffffff', 6);
  for (let k = 0; k <= 16; k++) { cylAt(b, 34, .5, 12 + k * 1.25, .07, 1, '#ffffff', 6, 6); cylAt(b, 54, .5, 12 + k * 1.25, .07, 1, '#ffffff', 6, 6); }
  for (const y of [.35, .8]) { box(b, 44, y, 32, 20, .08, .06, '#ffffff', 6); box(b, 38.375, y, 12, 8.75, .08, .06, '#ffffff', 6); box(b, 49.625, y, 12, 8.75, .08, .06, '#ffffff', 6); }
  for (const x of [34, 54]) for (const y of [.35, .8]) box(b, x, y, 22, .06, .08, 20, '#ffffff', 6);
  cylAt(b, 41.6, .6, 11.6, .06, 1.2, '#6a3b22', 6); box(b, 41.6, 1.35, 11.6, .5, .4, .7, '#e3262b', 6);
  // park: benches, trampoline frame, the little street goal is drawn separately
  for (const [x, z, r] of [[-40, 24, Math.PI / 2], [-56, 16, 0], [-44, 30, 0]]) { box(b, x, .48, z, 2, .1, .6, '#8a5a2b', 6, r); box(b, x, .85, z + (r ? 0 : .28), 2, .45, .08, '#8a5a2b', 6, r); for (const s of [-.8, .8]) box(b, x + (r ? 0 : s), .24, z + (r ? s : 0), .1, .48, .5, '#444', 6, r); }
  b.add(G.torus(1.6, .14, 0, TAU, 28, 8), T(SPOT.tramp[0], .62, SPOT.tramp[2], Math.PI / 2), '#2f80e0', 6);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; cylAt(b, SPOT.tramp[0] + Math.cos(a) * 1.5, .3, SPOT.tramp[2] + Math.sin(a) * 1.5, .05, .6, '#5a5e68', 5, 6); }
  b.add(G.cyl(1.5, 1.5, .03, 28), T(SPOT.tramp[0], .6, SPOT.tramp[2]), '#1d1f2a', 6);
  // lamp posts along the road
  for (let x = -55; x <= 55; x += 22) for (const z of [-5.8, 5.8]) { cylAt(b, x, 2, z, .08, 4, '#3a3d45', 5, 8); sphAt(b, x, 4.1, z, .3, '#fff4c4', 4); }
});
for (let x = -55; x <= 55; x += 22) for (const z of [-5.8, 5.8]) circ_(x, z, .3, 4);
circ_(41.6, 11.6, .3, 1.5);
box_(33.85, 42.75, 11.85, 12.15, 1.1); box_(45.25, 54.15, 11.85, 12.15, 1.1); box_(33.85, 54.15, 31.85, 32.15, 1.1);
box_(33.85, 34.15, 11.85, 32.15, 1.1); box_(53.85, 54.15, 11.85, 32.15, 1.1);

/* ---------- trees and hedges ---------- */
const TREES = [];
const treeM = mk(b => { cylAt(b, 0, 1.1, 0, .22, 2.2, '#7a4e2c', 6, 8); sphAt(b, 0, 3, 0, 1.6, '#3f9a3c', 6, 1.4); sphAt(b, .7, 2.6, .4, 1, '#4aa846', 6); sphAt(b, -.6, 3.6, -.3, 1, '#4fae4a', 6); });
const pineM = mk(b => { cylAt(b, 0, .8, 0, .2, 1.6, '#6a4426', 6, 8); for (let k = 0; k < 3; k++) b.add(G.cyl(1.7 - k * .45, .05, 1.8, 12), T(0, 2 + k * 1.05, 0), k % 2 ? '#2f7d3a' : '#357f3f', 6); });
const hedgeM = mk(b => b.add(G.rbox(4, 1.4, 1.2, .5), T(0, .7, 0), '#3f8e3a', 1));
{ const add_ = (x, z, s = 1, kind = 0) => { TREES.push({ x, z, s, kind, ph: rnd() * 6 }); circ_(x, z, .5 * s, 5); };
  for (let x = -72; x <= 72; x += 8) { add_(x + rnd() * 2, -82 + rnd() * 2, .9 + rnd() * .4, rnd() < .5 ? 1 : 0); add_(x + rnd() * 2, 109 + rnd() * 2, .9 + rnd() * .4, rnd() < .5 ? 1 : 0); }
  for (let z = -76; z <= 104; z += 8) { if (Math.abs(z) < 7 || Math.abs(z - 46) < 7 || Math.abs(z - 88) < 7) continue; add_(-74 + rnd() * 1.5, z + rnd() * 2, 1, rnd() < .5 ? 1 : 0); add_(74 - rnd() * 1.5, z + rnd() * 2, 1, rnd() < .5 ? 1 : 0); }
  for (const [x, z] of [[-58, 26], [-60, 12], [-42, 38], [-38, 28], [-54, 32], [-62, 34], [24, 34], [4, 34], [-6, 30], [-14, 34], [-66, -40], [58, -14], [62, -30], [64, -48], [-66, -20], [66, -20], [-66, -60], [68, -62], [70, 22], [69, 36]]) add_(x, z, 1 + rnd() * .3, rnd() < .35 ? 1 : 0); }
const HEDGES = []; for (let x = -18; x <= 8; x += 4.2) HEDGES.push([x, 21.8]);

/* ---------- George's home: four sizes ---------- */
const HOMES = [
  { id: 'flat', name: 'Cosy apartment', em: '🏢', price: 0, desc: 'A tiny flat with a big poster of your team.' },
  { id: 'house', name: 'House with garden', em: '🏡', price: 600, desc: 'A real house with a garden and your own little goal!' },
  { id: 'villa', name: 'Villa with pool', em: '🏖️', price: 2500, pay: 1, desc: 'A white villa with a swimming pool and a SLIDE from the roof!' },
  { id: 'castle', name: 'Football castle', em: '🏰', price: 7000, pay: 1, desc: 'A castle with towers, flags, a pool, a slide and a trophy hall.' }
];
const HX = 44, HZ = 23;
// the roof slide: a shiny half-pipe that twists down into the pool, with stripes on the rim
const slideAt = u => [HX + 5.6 + Math.sin(u * 2.4) * 1.2 - u * 3, 7.2 - u * 6.6 + .45, HZ + 2 - u * 7.2];
function slideBuild(b, c1, c2) {
  b.add(G.sheet((u, v) => { const p = slideAt(u), q = slideAt(Math.min(1, u + .01)), d = V.norm([q[0] - p[0], 0, q[2] - p[2]]), sd = [d[2], 0, -d[0]], a = Math.PI + v * Math.PI;
    return [p[0] + sd[0] * Math.cos(a) * .6, p[1] + Math.sin(a) * .5, p[2] + sd[2] * Math.cos(a) * .6]; }, 40, 8, .06), T(), c1, 5);
  for (let k = 0; k <= 20; k++) { const u = k / 20, p = slideAt(u), q = slideAt(Math.min(1, u + .01)), d = V.norm([q[0] - p[0], 0, q[2] - p[2]]), sd = [d[2], 0, -d[0]];
    for (const s of [-1, 1]) b.add(SPHw, T(p[0] + sd[0] * s * .6, p[1], p[2] + sd[2] * s * .6, 0, 0, 0, .09), k % 2 ? c2 : c1, 5); }
  for (let k = 1; k < 4; k++) { const p = slideAt(k / 4); b.add(G.cyl(.08, .08, p[1] - .4, 8), T(p[0], (p[1] - .4) / 2, p[2]), '#c9ccd2', 5); }
}
const homeB = {
  flat: (b, W = '#d9cbb4', RF = '#8a8f9a') => { box(b, HX, 4.5, HZ, 7, 9, 6, W, 7); box(b, HX, 9.15, HZ, 7.4, .3, 6.4, RF, 6);
    for (let f = 0; f < 3; f++) for (const s of [-2, 0, 2]) { box(b, HX + s, 1.8 + f * 2.8, HZ - 3.03, 1.2, 1.3, .1, '#ffffff', 6); box(b, HX + s, 1.8 + f * 2.8, HZ - 3.06, 1, 1.1, .1, f === 2 && s === 2 ? '#ffd76b' : '#9fd6ff', f === 2 && s === 2 ? 4 : 5); }
    box(b, HX, 1.1, HZ - 3.05, 1.4, 2.2, .2, '#6a3b22', 6); box(b, HX + 2, 7.3, HZ - 3.5, 1.8, .15, 1, '#cfd3da', 6); // balcony
    b.add(G.quad(.9, .6), T(HX + 2.6, 8.4, HZ - 3.9), '#e3262b', 6); cylAt(b, HX + 2.15, 8.1, HZ - 3.9, .03, 1.4, '#ddd', 5, 5); },
  house: (b, W = '#f2efe6', RF = '#c4473a') => { box(b, HX, 2, HZ + 1, 8, 4, 6, W, 6);
    for (const s of [-1, 1]) b.add(G.rbox(4.9, .3, 7, .1), T(HX + s * 2.1, 5.2, HZ + 1, 0, 0, -s * .62), RF, 6);
    box(b, HX, 4.6, HZ - 1.95, 6, 1.4, .2, W, 6);
    box(b, HX, 1.1, HZ - 2.05, 1.3, 2.2, .2, '#2f80e0', 6); for (const s of [-1, 1]) { box(b, HX + s * 2.4, 2.2, HZ - 2.05, 1.5, 1.3, .1, '#ffffff', 6); box(b, HX + s * 2.4, 2.2, HZ - 2.08, 1.3, 1.1, .1, '#9fd6ff', 5); }
    cylAt(b, HX + 2.5, 6, HZ + 2, .35, 1.6, '#8a5a3a', 7, 8);
    for (const [x, z] of [[-6, -5], [6, -5], [-7, 4], [7, 6]]) { sphAt(b, HX + x, .55, HZ + z, .7, '#3f9a3c', 6, .55); for (let k = 0; k < 4; k++) sphAt(b, HX + x + Math.cos(k * 1.6) * .45, .95, HZ + z + Math.sin(k * 1.6) * .45, .12, ['#ff5fa8', '#ffd21f', '#ffffff', '#ff7a2f'][k], 6); } },
  villa: (b, W = '#fbfbf6', RF = '#9aa3ad') => { box(b, HX, 2, HZ + 3, 12, 4, 6, W, 6); box(b, HX + 2, 5.5, HZ + 3.5, 7, 3, 5, W, 6);
    box(b, HX, 4.1, HZ + 3, 12.6, .25, 6.6, RF, 6); box(b, HX + 2, 7.1, HZ + 3.5, 7.6, .25, 5.6, RF, 6);
    for (let k = -2; k <= 2; k++) { if (k) box(b, HX + k * 2.3, 2, HZ - .05, 1.6, 2.6, .1, '#cfeeff', 5); } box(b, HX, 1.3, HZ - .06, 1.5, 2.6, .12, '#8a5a3a', 6); box(b, HX, 1.4, HZ - .12, .9, 1.7, .05, '#cfeeff', 5); sphAt(b, HX + .55, 1.25, HZ - .17, .07, '#f2c84b', 5);
    for (let k = 0; k < 3; k++) box(b, HX + .5 + k * 2.2, 5.6, HZ + .95, 1.5, 1.8, .1, '#cfeeff', 5);
    // pool
    box(b, HX - 2, .1, HZ - 4.5, 9, .2, 4.6, '#e8e4da', 6); box(b, HX - 2, .14, HZ - 4.5, 8.2, .2, 3.8, '#3fb8ef', 5);
    // palm trees
    for (const [x, z] of [[-8, -6], [8, -6], [-8.5, 5]]) { for (let k = 0; k < 6; k++) cylAt(b, HX + x + Math.sin(k * .5) * .2 * k / 6, .45 + k * .75, HZ + z, .2 - k * .015, .8, '#a07a4a', 6, 8);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.rbox(2.4, .06, .55, .03), T(HX + x + Math.cos(a) * 1.1, 4.6 - .3, HZ + z + Math.sin(a) * 1.1, 0, -a, -.4), '#3faa4a', 6); } }
    // the roof slide into the pool (a twisting blue tube)
    slideBuild(b, '#2f80e0', '#ffcc1f');
    for (let k = 0; k < 8; k++) box(b, HX + 6.4, .5 + k * .9, HZ + 2.6, .9, .08, .3, '#c9ccd2', 5); for (const s of [-.5, .5]) box(b, HX + 6.4 + s, 3.6, HZ + 2.6, .08, 7.2, .08, '#c9ccd2', 5); },
  castle: (b, W = '#d8d2c2', RF = '#e3262b') => { box(b, HX, 3, HZ + 4, 14, 6, 6, W, 8); for (let k = -6; k <= 6; k += 1.5) box(b, HX + k, 6.3, HZ + 1.05, .8, .7, .8, W, 8);
    for (const [x, z] of [[-7, 1], [7, 1], [-7, 7], [7, 7]]) { cylAt(b, HX + x, 4.5, HZ + z, 1.4, 9, '#cfc8b5', 8, 16); b.add(G.cyl(1.7, .05, 3, 16), T(HX + x, 10.5, HZ + z), RF, 6); cylAt(b, HX + x, 12.6, HZ + z, .04, 1.4, '#ddd', 5, 5); b.add(G.quad(1, .6), T(HX + x + .5, 13, HZ + z), '#ffffff', 6); }
    box(b, HX, 1.6, HZ + .95, 2.4, 3.2, .2, '#6a3b22', 6); b.add(G.torus(1.2, .2, 0, Math.PI, 12, 6), T(HX, 3.2, HZ + .9), '#bfb7a2', 8);
    box(b, HX - 2, .1, HZ - 4.5, 9, .2, 4.6, '#e8e4da', 6); box(b, HX - 2, .14, HZ - 4.5, 8.2, .2, 3.8, '#3fb8ef', 5);
    slideBuild(b, '#e3262b', '#ffffff');
    for (let k = 0; k < 8; k++) box(b, HX + 6.4, .5 + k * .9, HZ + 2.6, .9, .08, .3, '#c9ccd2', 5); for (const s of [-.5, .5]) box(b, HX + 6.4 + s, 3.6, HZ + 2.6, .08, 7.2, .08, '#c9ccd2', 5);
    // a gold trophy above the gate
    b.add(G.lathe([[0, 0], [.5, 0], [.3, .2], [.15, .5], [.5, 1.1], [.6, 1.6], [0, 1.4]], 16), T(HX, 6.9, HZ + .9), '#f2b51b', 5); }
};
const homeM = {}; for (const id in homeB) homeM[id] = mk(b => homeB[id](b));
// paint for your home (bought at the Paint Pot on the market square)
const PAINTS = [{ name: 'Original', em: '🏠' }, { name: 'Sunny yellow', em: '🌻', wall: '#ffe27a', roof: '#e3262b' }, { name: 'Sky blue', em: '💙', wall: '#a9d8ff', roof: '#2a3550' },
  { name: 'Candy pink', em: '🍬', wall: '#ffc4dd', roof: '#e85a9b' }, { name: 'Mint green', em: '🌿', wall: '#b9f0d3', roof: '#2f8a5a' }, { name: 'Lavender', em: '💜', wall: '#d9c8ff', roof: '#5b2a9e' },
  { name: 'Orange pop', em: '🍊', wall: '#ffc58a', roof: '#c4473a' }, { name: 'Midnight', em: '🌙', wall: '#3a4a6e', roof: '#f2b51b' }];
const HOMEMESH = {};
function homeMesh(id, p) { if (!p || !PAINTS[p]) return homeM[id]; const k = id + p; return HOMEMESH[k] || (HOMEMESH[k] = mk(b => homeB[id](b, PAINTS[p].wall, PAINTS[p].roof))); }
const HOMEDOOR = { flat: [HX, 0, HZ - 3.05], house: [HX, 0, HZ - 2.15], villa: [HX, 0, HZ - .05], castle: [HX, 0, HZ + .95] };
const homeExtraM = mk(b => { // mats, lamps and flowers in front of every kind of home (drawn with the home's door offset)
  box(b, 0, .05, -.75, 1.6, .06, .9, '#7a4a2a', 6); box(b, 0, .08, -.75, 1.1, .02, .6, '#e3262b', 6);
  for (const s of [-1, 1]) { box(b, s * 1.05, 2.35, -.12, .14, .3, .25, '#2a2d35', 6); sphAt(b, s * 1.05, 2.6, -.28, .15, '#fff1b8', 4);
    b.add(G.cyl(.32, .26, .5, 14), T(s * 1.6, .25, -.6), '#c4683a', 6); sphAt(b, s * 1.6, .75, -.6, .42, '#3f9a3c', 6); for (let k = 0; k < 4; k++) sphAt(b, s * 1.6 + Math.cos(k * 1.7) * .3, .95, -.6 + Math.sin(k * 1.7) * .3, .09, ['#ff5fa8', '#ffd21f', '#ffffff', '#ff7a2f'][k], 6); } });
const homeSolid = { flat: [[HX - 3.5, HX + 3.5, HZ - 3, HZ + 3]], house: [[HX - 4, HX + 4, HZ - 2, HZ + 4]], villa: [[HX - 6, HX + 6, HZ, HZ + 6]], castle: [[HX - 8.4, HX + 8.4, HZ, HZ + 8.4]] };

/* ---------- rides and pets (bought in the Dream Shop) ---------- */
const RIDES = [
  { id: 'bike', name: 'Red bike', em: '🚲', price: 150, spd: 14, desc: 'Ring ring! Twice as fast as walking.' },
  { id: 'scooter', name: 'Scooter', em: '🛵', price: 400, spd: 17, desc: 'Vroom! A little red scooter.' },
  { id: 'kart', name: 'Go-kart', em: '🏎️', price: 900, spd: 20, desc: 'A go-kart with big wheels.' },
  { id: 'car', name: 'Race car', em: '🏁', price: 2200, spd: 27, pay: 1, desc: 'A super-fast race car with your number on it.' },
  { id: 'heli', name: 'Helicopter', em: '🚁', price: 6000, spd: 22, pay: 1, fly: 1, desc: 'Fly over the whole town!' }
];
const PETS = [
  { id: 'dog', name: 'Puppy "Penalty"', em: '🐶', price: 200, desc: 'A happy puppy who loves to chase balls.' },
  { id: 'cat', name: 'Kitten "Corner"', em: '🐱', price: 200, desc: 'A sleepy kitten who follows you around.' },
  { id: 'parrot', name: 'Parrot "Goalie"', em: '🦜', price: 1200, pay: 1, desc: 'Sits on your shoulder and shouts GOAL!' }
];
const wheel = (b, x, y, z, r, w = .2, col = '#1d1f2a') => { b.add(G.cyl(r, r, w, 18), T(x, y, z, 0, 0, Math.PI / 2), col, 6); b.add(G.cyl(r * .5, r * .5, w + .02, 12), T(x, y, z, 0, 0, Math.PI / 2), '#d8dde6', 5); };
const rideM = {
  bike: mk(b => { for (const z of [-.6, .6]) { b.add(G.torus(.42, .05, 0, TAU, 22, 6), T(0, .45, z, 0, Math.PI / 2, 0), '#1d1f2a', 6); b.add(G.cyl(.05, .05, .1, 8), T(0, .45, z, 0, 0, Math.PI / 2), '#ccc', 5); }
    b.add(G.cyl(.04, .04, 1.25, 8), T(0, .75, 0, Math.PI / 2 + .25, 0, 0), '#e3262b', 5); b.add(G.cyl(.04, .04, .8, 8), T(0, .6, -.25, .6, 0, 0), '#e3262b', 5);
    b.add(G.cyl(.04, .04, .6, 8), T(0, .85, .55, -.2, 0, 0), '#e3262b', 5); b.add(G.cyl(.03, .03, .7, 8), T(0, 1.15, .6, 0, 0, Math.PI / 2), '#333', 5); box(b, 0, .98, -.35, .22, .08, .4, '#1d1f2a', 6); }),
  scooter: mk(b => { wheel(b, 0, .3, .65, .3, .18); wheel(b, 0, .3, -.6, .3, .18); box(b, 0, .45, 0, .5, .2, 1.2, '#e3262b', 5, 0, .1); b.add(G.rbox(.5, .7, .4, .15), T(0, .75, .55, -.25, 0, 0), '#e3262b', 5);
    box(b, 0, .75, -.45, .55, .4, .7, '#e3262b', 5, 0, .15); box(b, 0, 1, -.4, .45, .12, .6, '#1d1f2a', 6); b.add(G.cyl(.03, .03, .8, 8), T(0, 1.15, .65, 0, 0, Math.PI / 2), '#333', 5); sphAt(b, 0, .95, .82, .1, '#fff6c4', 4); }),
  kart: mk(b => { for (const x of [-.6, .6]) for (const z of [-.6, .65]) wheel(b, x, .28, z, .28, .24); box(b, 0, .3, 0, .9, .2, 1.8, '#ffcc1f', 5, 0, .08); box(b, 0, .5, -.35, .6, .4, .5, '#1d1f2a', 6, 0, .1);
    b.add(G.torus(.2, .03, 0, TAU, 14, 5), T(0, .75, .35, -.9, 0, 0), '#333', 5); box(b, 0, .3, .95, 1.1, .15, .2, '#e3262b', 5); }),
  car: mk(b => { for (const x of [-.75, .75]) for (const z of [-.95, 1]) wheel(b, x, .34, z, .34, .3); b.add(G.rbox(1.3, .4, 2.9, .2), T(0, .45, 0), '#e3262b', 5); b.add(G.rbox(.8, .3, 1.2, .15), T(0, .75, 1.1, -.15, 0, 0), '#e3262b', 5);
    box(b, 0, .62, -.3, .7, .35, .8, '#1d1f2a', 6, 0, .15); box(b, 0, .95, -1.35, 1.6, .08, .4, '#1d1f2a', 6); for (const s of [-.7, .7]) box(b, s, .75, -1.35, .06, .4, .3, '#1d1f2a', 6);
    box(b, 0, .66, 1.55, 1.4, .06, .3, '#ffffff', 6); for (const s of [-.4, .4]) sphAt(b, s, .5, 1.45, .1, '#fff6c4', 4); }),
  heli: mk(b => { b.add(SPHw, T(0, 1.1, .2, 0, 0, 0, .9, .8, 1.2), '#2f80e0', 5); b.add(SPHw, T(0, 1.25, .75, 0, 0, 0, .65, .5, .6), '#bfe8ff', 5); b.add(G.cyl(.15, .06, 2.2, 10), T(0, 1.25, -1.5, Math.PI / 2, 0, 0), '#2f80e0', 5);
    box(b, 0, 1.55, -2.5, .06, .7, .4, '#ffcc1f', 5); for (const s of [-.55, .55]) { box(b, s, .12, .2, .1, .08, 2.2, '#333', 5); for (const z of [-.4, .7]) b.add(G.cyl(.03, .03, .9, 6), T(s * .8, .5, z, 0, 0, s * .5), '#333', 5); }
    cylAt(b, 0, 2.05, .2, .06, .3, '#333', 5); })
};
const rotorM = mk(b => { box(b, 0, 0, 0, 4.4, .04, .22, '#333', 5); box(b, 0, 0, 0, .22, .04, 4.4, '#333', 5); });
const petM = {
  dog: mk(b => { sphAt(b, 0, .4, 0, .28, '#d99a5a', 3, .24, .38); sphAt(b, 0, .62, .34, .2, '#d99a5a', 3); sphAt(b, 0, .56, .53, .09, '#e9b98a', 6, .07, .08); sphAt(b, 0, .6, .6, .045, '#1d1512', 5);
    for (const s of [-1, 1]) { sphAt(b, s * .16, .64, .32, .1, '#8a5a2b', 3, .16, .06); sphAt(b, s * .08, .68, .5, .035, '#1d1512', 5); for (const z of [-.2, .2]) cylAt(b, s * .14, .14, z, .06, .3, '#d99a5a', 3, 8); }
    b.add(G.torus(.13, .025, 0, TAU, 12, 5), T(0, .55, .22, Math.PI / 2 - .3, 0, 0), '#e3262b', 6); }),
  cat: mk(b => { sphAt(b, 0, .32, 0, .2, '#8a8f9a', 3, .2, .32); sphAt(b, 0, .55, .27, .17, '#8a8f9a', 3); for (const s of [-1, 1]) { b.add(G.cyl(.07, .005, .15, 6), T(s * .09, .72, .27, 0, 0, s * .2), '#8a8f9a', 6); sphAt(b, s * .07, .58, .42, .035, '#3fae4a', 5); for (const z of [-.15, .15]) cylAt(b, s * .1, .1, z, .04, .2, '#8a8f9a', 3, 8); }
    sphAt(b, 0, .52, .44, .025, '#ff8ab6', 5); }),
  parrot: mk(b => { sphAt(b, 0, .25, 0, .14, '#3faa4a', 6, .2, .14); sphAt(b, 0, .45, .04, .1, '#e3262b', 6); b.add(G.cyl(.04, .005, .1, 6), T(0, .43, .14, Math.PI / 2 + .4, 0, 0), '#ffcc1f', 5); for (const s of [-1, 1]) sphAt(b, s * .06, .48, .1, .02, '#1d1512', 5);
    b.add(G.rbox(.08, .3, .04, .02), T(0, .05, -.12, .4, 0, 0), '#2f80e0', 6); for (const s of [-1, 1]) sphAt(b, s * .12, .26, 0, .05, '#2f80e0', 6, .14, .1); })
};
const tailM = mk(b => b.add(G.cyl(.04, .015, .3, 6), T(0, .15, 0), '#d99a5a', 3));

/* ---------- little props ---------- */
const ballM = mk(b => { b.add(G.sphere(18, 12), T(), '#fafafa', 5); const ico = [[0, 1, 0], [0, -1, 0], [.89, .45, 0], [-.89, -.45, 0], [.28, .45, .85], [-.28, -.45, -.85], [.28, .45, -.85], [-.28, -.45, .85], [-.72, .45, .53], [.72, -.45, -.53], [-.72, .45, -.53], [.72, -.45, .53]];
  for (const n of ico) { const v = V.norm(n); b.add(G.cyl(.27, .27, .1, 5), X(T(v[0] * .97, v[1] * .97, v[2] * .97), basisY(v)), '#1d1f2a', 5); } });
function basisY(n) { const y = V.norm(n); let x = V.cross(y, Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0]); x = V.norm(x); const z = V.cross(x, y); return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1]); }
const trafficConeM = mk(b => { b.add(G.cyl(.32, .06, .7, 14), T(0, .35, 0), '#ff7a1a', 5); b.add(G.cyl(.2, .2, .1, 14), T(0, .4, 0), '#ffffff', 5); box(b, 0, .03, 0, .75, .06, .75, '#ff7a1a', 5); });
const ringM = mk(b => b.add(G.torus(1, .09, 0, TAU, 40, 8), T(0, .08, 0, Math.PI / 2), '#ffffff', 4));
const starM = mk(b => { const p = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = k % 2 ? .45 : 1; p.push([Math.sin(a) * r, Math.cos(a) * r]); }
  const g = { p: [0, 0, .25, 0, 0, -.25], n: [0, 0, 1, 0, 0, -1], i: [] }; for (const [x, y] of p) { g.p.push(x, y, 0); g.n.push(0, 0, 1); } for (const [x, y] of p) { g.p.push(x, y, 0); g.n.push(0, 0, -1); }
  for (let k = 0; k < 10; k++) { const a = 2 + k, c = 2 + (k + 1) % 10; g.i.push(0, a, c, 1, c + 10, a + 10); } b.add(g, T(), '#ffd21f', 5); });
const coinM = mk(b => { b.add(G.cyl(.4, .4, .1, 20), T(0, 0, 0, Math.PI / 2), '#f2b51b', 5); b.add(G.cyl(.28, .28, .12, 20), T(0, 0, 0, Math.PI / 2), '#ffd76b', 5); });
const fanM = mk(b => { // a fan in the stand: tinted shirt, skin head, a scarf
  b.add(G.capsule(.24, .25), T(0, .4, 0), '#ffffff', 6); sphAt(b, 0, .82, 0, .2, '#f0bd92', 6); sphAt(b, 0, .9, -.03, .205, '#4a2d1c', 6, .16, .2);
  for (const s of [-1, 1]) sphAt(b, s * .07, .84, .17, .025, '#1d1512', 5); b.add(G.torus(.15, .045, 0, TAU, 14, 5), T(0, .62, 0, Math.PI / 2), '#ffffff', 6); });
const fanArmM = mk(b => b.add(G.capsule(.06, .28), T(0, -.14, 0), '#f0bd92', 6));
const flagM = mk(b => b.add(G.sheet((u, v) => [u * 1.6, v * 1, Math.sin(u * 5) * .12 * u], 10, 3, .02), T(0, 0, 0), '#ffffff', 6));
const pigeonM = mk(b => { sphAt(b, 0, .18, 0, .12, '#8f97a6', 6, .11, .18); sphAt(b, 0, .3, .13, .07, '#6d7a8f', 6); b.add(G.cyl(.02, .005, .06, 5), T(0, .29, .21, Math.PI / 2, 0, 0), '#e8b04a', 5); for (const s of [-1, 1]) sphAt(b, s * .03, .32, .17, .012, '#e3262b', 5); });
const wingM = mk(b => b.add(G.rbox(.3, .02, .14, .01), T(.15, 0, 0), '#8f97a6', 6));
const duckM = mk(b => { sphAt(b, 0, .15, 0, .22, '#ffffff', 6, .16, .3); sphAt(b, 0, .4, .2, .12, '#2f8a3a', 6); b.add(G.rbox(.08, .04, .14, .02), T(0, .38, .34), '#ff9a1a', 5); for (const s of [-1, 1]) sphAt(b, s * .06, .44, .29, .02, '#1d1512', 5); });
const truckM = mk(b => { // front is +z, the serving hatch is on the right side (-x)
  box(b, 0, .55, 0, 2.3, .35, 5.2, '#d9d9df', 5, 0, .12);                                   // chassis
  box(b, 0, 1.75, -.75, 2.3, 2.4, 3.5, '#ffffff', 6, 0, .25);                              // box body
  for (let k = 0; k < 9; k++) box(b, 0, .95, -2.4 + k * .41, 2.34, .28, .41, k % 2 ? '#ff9fc4' : '#ffffff', 6, 0, .02); // candy stripe
  box(b, 0, 2.98, -.75, 2.4, .12, 3.6, '#ff9fc4', 6, 0, .05);
  // cab: pink bonnet, open windscreen frame and a roof so you can see the driver
  box(b, 0, 1.05, 1.95, 2.2, 1.0, 1.6, '#ff9fc4', 6, 0, .25); box(b, 0, 1.0, 2.75, 2.1, .7, .2, '#ffffff', 6, 0, .08);
  for (let i = -3; i <= 3; i++) box(b, i * .22, 1.0, 2.86, .08, .45, .04, '#c9ccd2', 5);       // grille
  for (const s of [-1, 1]) { sphAt(b, s * .75, 1.15, 2.84, .2, '#fff6c4', 4, .2, .08); box(b, s * .9, .62, 2.86, .5, .18, .14, '#c9ccd2', 5); }
  box(b, 0, .55, 2.9, 2.3, .22, .2, '#c9ccd2', 5); box(b, 0, .55, -2.55, 2.3, .22, .2, '#c9ccd2', 5);
  for (const s of [-1, 1]) { box(b, s * 1.07, 2.1, 1.55, .1, 1.6, .1, '#ff9fc4', 6); box(b, s * 1.07, 2.1, 2.55, .1, 1.6, .1, '#ff9fc4', 6);
    box(b, s * 1.12, 2.15, 2.45, .3, .2, .06, '#2a2d35', 6); /* mirrors */ box(b, s * 1.07, 1.35, 1.95, .1, .5, 1.0, '#ff9fc4', 6); }
  box(b, 0, 2.95, 2.05, 2.3, .12, 1.2, '#ff9fc4', 6, 0, .05); box(b, 0, 2.15, 2.56, 1.9, .06, .06, '#ff9fc4', 6);
  box(b, .45, 1.45, 1.75, .7, .15, .7, '#e3262b', 6); box(b, .45, 1.85, 1.45, .7, .7, .12, '#e3262b', 6);          // driver seat (left)
  b.add(G.torus(.22, .035, 0, TAU, 16, 5), T(.45, 1.95, 2.25, -.7, 0, 0), '#2a2d35', 5); b.add(G.cyl(.03, .03, .4, 6), T(.45, 1.75, 2.35, -.7, 0, 0), '#2a2d35', 5);
  // serving hatch with an awning, a counter and cones
  box(b, -1.16, 1.95, -.6, .06, 1.1, 2.2, '#ffe0ef', 5);
  for (let k = 0; k < 6; k++) b.add(G.rbox(.5, .06, .42, .02), T(-1.38, 2.62, -1.65 + k * .42, 0, 0, .4), k % 2 ? '#ff5fa8' : '#ffffff', 6);
  box(b, -1.28, 1.38, -.6, .32, .08, 2.3, '#ffffff', 6);
  for (let k = 0; k < 3; k++) { const z = -1.3 + k * .7; b.add(G.cyl(.09, .01, .32, 10), T(-1.3, 1.6, z, Math.PI, 0, 0), '#e0a24a', 6); sphAt(b, -1.3, 1.8, z, .12, ['#ffc4e0', '#7a4a2a', '#fff4d6'][k], 6); }
  // wheels with hubcaps and arches
  for (const x of [-1, 1]) for (const z of [-1.65, 1.75]) { wheel(b, x * 1.08, .42, z, .42, .3); b.add(G.torus(.5, .07, 0, Math.PI, 14, 5), T(x * 1.13, .45, z, 0, Math.PI / 2, 0), '#ff9fc4', 6); }
  // the giant cone on the roof and a speaker
  b.add(G.cyl(.38, .05, .9, 14), T(0, 3.45, -.75, Math.PI, 0, 0), '#e0a24a', 6); sphAt(b, 0, 4.0, -.75, .45, '#ff9fc4', 6); sphAt(b, 0, 4.38, -.75, .34, '#fff4d6', 6); sphAt(b, .05, 4.58, -.7, .26, '#7a4a2a', 6); sphAt(b, 0, 4.86, -.75, .11, '#e3262b', 6);
  for (let k = 0; k < 8; k++) { const a = k * .8; box(b, Math.cos(a) * .3, 4.12 + (k % 3) * .14, -.75 + Math.sin(a) * .3, .05, .05, .14, ['#ffd21f', '#2f80e0', '#3fe08a', '#ffffff'][k % 4], 6, a); }
  b.add(G.cyl(.18, .32, .3, 12), T(.6, 3.18, 1.0, Math.PI / 2 - .3, 0, 0), '#c9ccd2', 5);
  // back lights
  for (const s of [-1, 1]) box(b, s * .85, 1.1, -2.53, .3, .22, .06, '#e3262b', 4);
});
const truckSignM = mk(b => b.add(G.quad(1, 1), T(), '#ffffff', 4));
const iceConeM = mk(b => { b.add(G.cyl(.008, .07, .26, 10), T(0, -.13, 0, 0, 0, 0), '#e0a24a', 6); for (let k = 0; k < 3; k++) b.add(G.torus(.05 - k * .014, .006, 0, TAU, 10, 3), T(0, -.05 - k * .06, 0, Math.PI / 2, 0, 0), '#c4842e', 6); sphAt(b, 0, .02, 0, .095, '#ffc4e0', 6); sphAt(b, 0, .1, 0, .06, '#fff4d6', 6); sphAt(b, .02, .15, 0, .025, '#e3262b', 6); });
const chefHatM = mk(b => { b.add(G.cyl(.3, .3, .3, 16), T(0, .15, 0), '#ffffff', 6); sphAt(b, 0, .38, 0, .36, '#ffffff', 6, .36, .22); });
const paperHatM = mk(b => { b.add(G.rbox(.62, .2, .34, .05), T(0, .1, 0), '#ffffff', 6); box(b, 0, .1, .18, .62, .08, .02, '#ff5fa8', 6); });
const bubbleTex = {};
// Hovey the fox, the club mascot (a person in a big fox suit — just like real club mascots)
const foxM = mk(b => {
  sphAt(b, 0, 1.1, 0, .62, '#ff7a1a', 3, .7, .55); sphAt(b, 0, 1, .32, .4, '#fff4e0', 3, .5, .3);
  sphAt(b, 0, 2.05, 0, .55, '#ff7a1a', 3); sphAt(b, 0, 1.9, .45, .3, '#fff4e0', 3, .26, .32); sphAt(b, 0, 1.96, .78, .09, '#1d1512', 5);
  for (const s of [-1, 1]) { b.add(G.cyl(.26, .02, .55, 10), T(s * .32, 2.55, -.02, 0, 0, s * .35), '#ff7a1a', 3); b.add(G.cyl(.14, .01, .32, 10), T(s * .3, 2.53, .07, 0, 0, s * .35), '#3a2a20', 6);
    sphAt(b, s * .2, 2.12, .46, .1, '#ffffff', 5, .12, .06); sphAt(b, s * .2, 2.12, .51, .055, '#1d1512', 5); sphAt(b, s * .2, .2, .12, .2, '#3a2a20', 6, .2, .32); }
  b.add(G.torus(.12, .02, Math.PI * 1.15, Math.PI * 1.85, 10, 4), T(0, 1.86, .73, .2), '#1d1512', 5);
  // a Hove Sport shirt on the fox
  b.add(G.lathe([[0, .55], [.6, .6], [.66, 1.0], [.58, 1.45], [0, 1.5]], 22), T(0, 0, 0, 0, 0, 0, 1, 1, .85), '#ffffff', 6);
  for (const s of [-1, 1]) sphAt(b, s * .62, 1.38, 0, .2, '#e3262b', 6);
  b.add(G.lathe([[0, .2], [.55, .2], [.6, .55], [0, .6]], 22), T(0, 0, 0, 0, 0, 0, 1, 1, .85), '#e3262b', 6);
  for (const s of [-1, 1]) b.add(G.capsule(.14, .3), T(s * .22, .1, 0), '#ff7a1a', 3);
});
const foxArmM = mk(b => { b.add(G.capsule(.13, .5), T(0, -.3, 0), '#ff7a1a', 3); sphAt(b, 0, -.62, 0, .15, '#3a2a20', 6); });
const foxTailM = mk(b => { b.add(G.sphere(16, 10), T(0, 0, -.5, .5, 0, 0, .3, .3, .7), '#ff7a1a', 3); b.add(G.sphere(12, 8), T(0, .3, -1.05, .5, 0, 0, .2, .2, .25), '#fff4e0', 3); });

/* ---------- signs (textures are made once the font has loaded) ---------- */
const SIGNS = [];
function makeSigns() {
  const S_ = (tex, x, y, z, w, h, ry = 0) => SIGNS.push({ tex, M: T(x, y, z, 0, ry, 0, w, h, 1) });
  S_(textTex(['HOVE SPORT', 'CLUBHOUSE'], { bg: '#ffffff', c: '#e3262b', c2: '#1d1f2a', w: 512, h: 160, fs: 78 }), -52.8, 3.65, -26, 5.2, 1.6, Math.PI / 2);
  S_(textTex(['DREAM SHOP', 'homes · rides · pets'], { bg: '#ff7a1a', c: '#ffffff', c2: '#fff4c4', w: 512, h: 160 }), -16, 4.15, 11.85, 7, 2.2, Math.PI);
  S_(textTex(['PIGGY BANK', 'save your coins'], { bg: '#e85a9b', c: '#ffffff', c2: '#ffe9f2', w: 512, h: 160 }), 6, 4.15, 11.85, 6.4, 2, Math.PI);
  S_(textTex(['WAFFLE WORLD', 'yummy!'], { bg: '#8a5a2b', c: '#ffe9c4', c2: '#ffd21f', w: 512, h: 160 }), 24, 4.15, 11.85, 6.4, 2, Math.PI);
  S_(textTex(["MY HOME"], { bg: '#2a3550', c: '#ffcc1f', w: 512, h: 128 }), 44, 2.1, 11.86, 2.3, .58, Math.PI); S_(textTex(["MY HOME"], { bg: '#2a3550', c: '#ffcc1f', w: 512, h: 128 }), 44, 2.1, 12.14, 2.3, .58, 0);
  S_(textTex(['PARK'], { bg: '#3f8e3a', c: '#ffffff', w: 256, h: 96 }), -46, 1.6, 5.9, 1.6, .6, Math.PI);
  // advertising boards around the pitch (all invented sponsors)
  const ads = AD_TEX.length ? AD_TEX : [textTex(['LEERPRET.BE'], { bg: '#2a3550', c: '#ffcc1f', w: 512, h: 96, r: 6, fs: 64 })];
  let k = 0; for (let x = -31.5; x <= 31.5; x += 5) { if (Math.abs(x) < 4) continue; const t = ads[k++ % ads.length]; S_(t, x, .55, -9.8, 4.6, .9, Math.PI); S_(t, x, .55, -9.62, 4.6, .9, 0); }
  for (let z = -48; z <= -13; z += 5) { const a = ads[k++ % ads.length], b2 = ads[k++ % ads.length]; S_(a, -HL - 3.8, .55, z, 4.6, .9, Math.PI / 2); S_(a, -HL - 3.95, .55, z, 4.6, .9, -Math.PI / 2); S_(b2, HL + 3.8, .55, z, 4.6, .9, -Math.PI / 2); S_(b2, HL + 3.95, .55, z, 4.6, .9, Math.PI / 2); }
  for (let x = -31.5; x <= 31.5; x += 5) { const t = ads[k++ % ads.length]; S_(t, x, .55, STAND_Z + 1.05, 4.6, .9, 0); }
}
// the advertising boards around the pitch: our own games (with their icons), leerpret.be and shopzo.be
const ADS = [['LEERPRET.BE', '#2a3550', '#ffcc1f', null, 'free learning games'], ['TACO TEAM', '#ff7a1a', '#ffffff', 'tacotijd', 'App Store · Google Play'], ['WACKY ISLE', '#7a4fd0', '#ffffff', 'wackyisle', 'App Store · Google Play'],
  ['SHOPZO.BE', '#1d1f2a', '#ffffff', null, 'shop online'], ['PLANET HOP', '#16224a', '#7fd3f7', 'planethop', 'App Store · Google Play'], ['SUB SQUAD', '#1f7fb8', '#ffffff', 'subsquad', 'App Store · Google Play'],
  ['HOVE SPORT', '#e3262b', '#ffffff', null, 'come and play!'], ['COMPASS KIDS', '#2f8a5a', '#ffffff', 'compasskids', 'App Store · Google Play'], ['ROBO WOBBLE', '#2e7be6', '#ffffff', 'robowobble', 'App Store · Google Play'],
  ['FOOTBALL FAME', '#e3262b', '#ffffff', 'footballfame', 'App Store · Google Play']];
const AD_TEX = [];
async function loadAds() {
  const img = n => new Promise(r => { if (!n) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'ads/' + n + '.jpg'; });
  const ims = await Promise.all(ADS.map(a => img(a[3])));
  ADS.forEach(([t, bg, c, , sub], k) => { const im = ims[k], cv_ = document.createElement('canvas'); cv_.width = 512; cv_.height = 96; const g = cv_.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.roundRect(2, 2, 508, 92, 8); g.fill();
    let x0 = 20; if (im) { g.save(); g.beginPath(); g.roundRect(10, 8, 80, 80, 16); g.clip(); g.drawImage(im, 10, 8, 80, 80); g.restore(); x0 = 100; }
    const w = 512 - x0 - 16, cx = x0 + w / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c;
    let fs = 54; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; while (g.measureText(t).width > w && fs > 20) { fs -= 2; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; } g.fillText(t, cx, 38);
    g.globalAlpha = .85; g.font = "700 22px 'Baloo 2', sans-serif"; g.fillText(sub, cx, 76); AD_TEX.push(E.texture(cv_)); });
}
const boardBackM = mk(b => box(b, 0, 0, .03, 1, 1, .05, '#1d1f2a', 6));

const PIGEONS = []; for (let i = 0; i < 9; i++) PIGEONS.push({ hx: 12 + rnd() * 8, hz: 8 + rnd() * 2.5, x: 0, z: 0, y: 0, fly: 0, ph: rnd() * 6, yaw: rnd() * 6 });
for (const p of PIGEONS) { p.x = p.hx; p.z = p.hz; }
const DUCKS = []; for (let i = 0; i < 4; i++) DUCKS.push({ a: i * 1.6, r: 2 + i * .6, sp: .15 + i * .04 });
