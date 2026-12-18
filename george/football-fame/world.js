'use strict';
/* Hove: the little town around Hove Sport. A real pitch with goals, a stand full of fans, the clubhouse,
   the Dream Shop, the Piggy Bank, Waffle World, a park with a pond and George's own home plot. */

const PC = [0, -26], HL = 22, HW = 14;          // pitch centre, half length (x), half width (z)
const GOAL_W = 3, GOAL_H = 2.2;                  // half mouth width, height
const BOUND = { x0: -76, x1: 76, z0: -56, z1: 42 };
const SOLIDS = [];                               // {x0,x1,z0,z1} boxes and {x,z,r} circles
const box_ = (x0, x1, z0, z1, h = 9) => SOLIDS.push({ x0, x1, z0, z1, h });
const circ_ = (x, z, r, h = 9) => SOLIDS.push({ x, z, r, h });
const SPOT = {
  coach: [-28.5, 0, -21.5], shop: [-16, 0, 10.2], bank: [6, 0, 10.2], waffle: [24, 0, 10.2], home: [44, 0, 12.5], mascot: [7, 0, -5.5],
  penalty: [13, 0, -26], freekick: [5, 0, -19.5], header: [16, 0, -33.5], dribble: [-7, 0, -26], sprint: [-17, 0, -14.5],
  tramp: [-38, 0, 15], spawn: [-4, 0, 7.5], slide: [50.5, 0, 25]
};
const box = (b, x, y, z, w, h, d, col, aux = 6, ry = 0, r = .06) => b.add(G.rbox(w, h, d, r), T(x, y, z, 0, ry, 0), col, aux);
const cylAt = (b, x, y, z, r, h, col, aux = 6, seg = 14) => b.add(G.cyl(r, r, h, seg), T(x, y, z), col, aux);
const SPHw = G.sphere(16, 10);
const sphAt = (b, x, y, z, s, col, aux = 6, sy = s, sz = s) => b.add(SPHw, T(x, y, z, 0, 0, 0, s, sy, sz), col, aux);

/* ---------- ground, pitch, road ---------- */
const groundM = mk(b => {
  b.add(G.quad(1, 1), T(0, 0, -7, -Math.PI / 2, 0, 0, 240, 150, 1), '#63ad4b', 1);
  // pitch surround (darker), stripes, lines
  box(b, PC[0], .012, PC[1], HL * 2 + 7, .02, HW * 2 + 7, '#4c9a3c', 1);
  for (let k = 0; k < 11; k++) box(b, -HL + 2 + k * 4, .03, PC[1], 4, .02, HW * 2, k % 2 ? '#5cb84a' : '#4fa63f', 1);
  const L = (x, z, w, d) => box(b, x, .05, z, w, .012, d, '#f4f6f0', 4, 0, .01);
  L(0, PC[1] - HW, HL * 2, .14); L(0, PC[1] + HW, HL * 2, .14); L(-HL, PC[1], .14, HW * 2); L(HL, PC[1], .14, HW * 2); L(0, PC[1], .14, HW * 2);
  b.add(G.torus(4, .07, 0, TAU, 48, 3), T(0, .05, PC[1], Math.PI / 2, 0, 0, 1, 1, .12), '#f4f6f0', 4);
  for (const s of [-1, 1]) { const gx = s * HL;
    L(gx - s * 6.5, PC[1], .14, 15); L(gx - s * 3.25, PC[1] - 7.5, 6.5, .14); L(gx - s * 3.25, PC[1] + 7.5, 6.5, .14);
    L(gx - s * 2.2, PC[1], .14, 8); L(gx - s * 1.1, PC[1] - 4, 2.2, .14); L(gx - s * 1.1, PC[1] + 4, 2.2, .14);
    b.add(G.cyl(.18, .18, .012, 12), T(gx - s * 9, .05, PC[1]), '#f4f6f0', 4);
    b.add(G.torus(3.2, .07, s > 0 ? Math.PI * .72 : -Math.PI * .28, s > 0 ? Math.PI * 1.28 : Math.PI * .28, 20, 3), T(gx - s * 9, .05, PC[1], Math.PI / 2, 0, 0, 1, 1, .12), '#f4f6f0', 4); }
  b.add(G.cyl(.18, .18, .012, 12), T(0, .05, PC[1]), '#f4f6f0', 4);
  // sprint lane: a red running track along the near touchline
  box(b, 0, .04, -14.5 + 1.6, 40, .02, 1.6, '#c8473a', 6); for (let x = -18; x <= 18; x += 4) box(b, x, .055, -12.9, .08, .012, 1.6, '#f4f6f0', 4);
  box(b, 18, .056, -12.9, .3, .012, 1.6, '#ffffff', 4);
  // road with sidewalks, dashed line, a path to the stadium
  box(b, 0, .03, 0, 170, .04, 8, '#4c4f58', 6);
  for (let x = -82; x < 84; x += 6) box(b, x, .055, 0, 3, .012, .22, '#f3f0e2', 4);
  for (const z of [-5, 5]) box(b, 0, .08, z, 170, .14, 2, '#cfc8b8', 6);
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

/* ---------- the stadium ---------- */
const STAND_Z = -43;
const standM = mk(b => {
  for (let r = 0; r < 4; r++) { const y = .35 + r * .75, z = STAND_Z - .7 - r * 1.5;
    box(b, 0, y / 2, z, 44, y, 1.5, '#b8b4ac', 8);
    for (let k = -21; k <= 21; k += 1.5) box(b, k, y + .18, z - .25, 1.2, .3, .7, Math.round(k / 1.5 + r) % 2 ? '#e3262b' : '#f4f4f4', 6, 0, .1); }
  box(b, 0, 2.6, STAND_Z - 7.2, 46, 5.2, .6, '#9c958a', 8);
  for (const x of [-22, 22]) box(b, x, 2.6, STAND_Z - 3.6, .6, 5.2, 7.6, '#9c958a', 8);
  b.add(G.rbox(47, .3, 8.6, .1), T(0, 5.6, STAND_Z - 3.4, -.12, 0, 0), '#e3262b', 6);
  b.add(G.rbox(47.2, .12, .5, .05), T(0, 6.05, STAND_Z + .9, -.12, 0, 0), '#ffffff', 6);
  for (const x of [-20, -10, 0, 10, 20]) cylAt(b, x, 2.9, STAND_Z + .4, .12, 5.6, '#d9d9d9', 5);
  // floodlights in the four corners
  for (const [x, z] of [[-27, -43], [27, -43], [-27, -9.5], [27, -9.5]]) { cylAt(b, x, 6, z, .22, 12, '#c9ccd2', 5, 10);
    box(b, x, 12.3, z, 2.6, 1.6, .5, '#5a5e68', 6, x * z > 0 ? -.5 : .5); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) sphAt(b, x + (i - 1) * .75, 12.05 + j * .7 - .3, z + (z < -20 ? .3 : -.3), .25, '#fffbe0', 4, .25, .08); }
  // low railing around the pitch with a gap at the entrance
  const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); b.add(G.rbox(l, .1, .1, .04), T((x0 + x1) / 2, .9, (z0 + z1) / 2, 0, -a, 0), '#e3262b', 5);
    for (let k = 0; k <= Math.round(l / 2.5); k++) { const u = k / Math.round(l / 2.5); cylAt(b, lerp(x0, x1, u), .45, lerp(z0, z1, u), .05, .9, '#ffffff', 5, 6); } };
  rail(-26, -9.5, -3.4, -9.5); rail(3.4, -9.5, 26, -9.5); rail(-26, -9.5, -26, -42); rail(26, -9.5, 26, -42);
  // entrance arch
  for (const s of [-1, 1]) { box(b, s * 3.6, 2.4, -9.2, 1, 4.8, 1, '#e3262b', 7); sphAt(b, s * 3.6, 5.1, -9.2, .55, '#ffffff', 5); }
  box(b, 0, 4.4, -9.2, 8.2, .9, .5, '#ffffff', 6);
  // corner flags
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * HL, z = PC[1] + sz * HW; cylAt(b, x, .8, z, .035, 1.6, '#ffe14d', 5, 6);
    b.add(G.quad(.5, .36), T(x + .25, 1.42, z, 0, 0, 0), '#e3262b', 6); b.add(G.quad(.5, .36), T(x + .25, 1.42, z, 0, Math.PI, 0), '#e3262b', 6); }
  // dugouts on the near side
  for (const s of [-1, 1]) { box(b, s * 9, .9, -10.8, 5, 1.8, .3, '#2a3550', 6); b.add(G.rbox(5.2, .12, 1.8, .05), T(s * 9, 1.9, -11.6, .15, 0, 0), '#d8f0ff', 5, 0); box(b, s * 9, .35, -11.3, 4.4, .25, .8, '#e3262b', 6);
    for (const x of [-2.5, 2.5]) box(b, s * 9 + x, .9, -11.6, .15, 1.8, 1.7, '#2a3550', 6); }
  // scoreboard behind the east goal
  for (const z of [-30, -22]) cylAt(b, 33, 3, z, .25, 6, '#5a5e68', 5);
  box(b, 33.2, 6, -26, .5, 4.4, 9.4, '#1d1f2a', 6);
  // the clubhouse
  box(b, -34, 2.3, -26, 8, 4.6, 12, '#b5523f', 7); box(b, -34, 4.75, -26, 8.6, .4, 12.6, '#f4f4f4', 6); box(b, -34, 5.2, -26, 7.4, .6, 11.4, '#e3262b', 6);
  box(b, -29.95, 1.2, -26, .2, 2.4, 1.8, '#6a3b22', 6); sphAt(b, -29.8, 1.2, -25.4, .08, '#f2c84b', 5);
  for (const z of [-30.5, -21.5]) { box(b, -29.95, 2.4, z, .15, 1.4, 2.2, '#ffffff', 6); box(b, -29.9, 2.4, z, .14, 1.15, 1.95, '#9fd6ff', 5); }
  box(b, -29.3, .3, -26, 1.2, .6, 3, '#cfc8b8', 6); // a step
  // a bench and a trophy cabinet window
  box(b, -29.2, .45, -21.5 + 3.6, .6, .12, 2.2, '#8a5a2b', 6); for (const z of [-17, -18.9]) box(b, -29.2, .22, z, .5, .44, .12, '#5a3a1a', 6);
});
box_(-38.2, -29.8, -32.3, -19.7, 6); box_(-23, 23, -51, STAND_Z + .2, 7); box_(32.6, 33.8, -31, -21, 8);
for (const [x, z] of [[-27, -43], [27, -43], [-27, -9.5], [27, -9.5]]) circ_(x, z, .5, 12);
for (const s of [-1, 1]) circ_(s * 3.6, -9.2, .75, 6);
for (const s of [-1, 1]) box_(s * 9 - 2.6, s * 9 + 2.6, -12.6, -10.6, 2);
// railing: walls you can't walk through (but the ball bounces off them too)
const RAILS = [[-26, -9.6, -3.4, -9.4], [3.4, -9.6, 26, -9.4], [-26.1, -42, -25.9, -9.5], [25.9, -42, 26.1, -9.5]];
for (const r of RAILS) box_(r[0], r[2], r[1], r[3], 1);

/* ---------- town buildings ---------- */
function shopFront(b, x0, x1, z0, z1, wall, roof, awning) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  box(b, cx, 2.5, cz, w, 5, d, wall, 7); box(b, cx, 5.2, cz, w + .5, .4, d + .5, roof, 6);
  box(b, cx, 1.25, z0 - .05, 2, 2.5, .2, '#6a3b22', 6);
  for (const s of [-1, 1]) { box(b, cx + s * (w / 2 - 2), 1.6, z0 - .05, 2.4, 1.8, .16, '#ffffff', 6); box(b, cx + s * (w / 2 - 2), 1.6, z0 - .08, 2.1, 1.55, .14, '#a8dcff', 5); }
  for (let k = 0; k < Math.floor(w / 1.2); k++) b.add(G.rbox(1.2, .1, 1.6, .03), T(x0 + .6 + k * 1.2, 3.25, z0 - .7, -.35, 0, 0), k % 2 ? awning : '#ffffff', 6);
  box_(x0, x1, z0, z1, 6);
}
const townM = mk(b => {
  shopFront(b, -22, -10, 12, 20, '#ffd36b', '#ff7a1a', '#ff7a1a'); // Dream Shop
  shopFront(b, 2, 10, 12, 19, '#ffb3cf', '#e85a9b', '#e85a9b');    // Piggy Bank
  shopFront(b, 19, 29, 12, 18, '#ffe9c4', '#8a5a2b', '#e3262b');   // Waffle World
  // the big piggy on the bank roof
  sphAt(b, 6, 7, 15.5, 1.5, '#ff9fc4', 6, 1.2, 1.1); sphAt(b, 6, 7, 14.1, .55, '#ff8ab6', 6, .45, .3);
  for (const s of [-1, 1]) { sphAt(b, 6 + s * .2, 7, 13.85, .09, '#c2507f', 6); b.add(G.cyl(.3, .02, .55, 8), T(6 + s * .8, 8.2, 14.9, 0, 0, s * .35), '#ff8ab6', 6); sphAt(b, 6 + s * .55, 7.5, 14.2, .14, '#1d1512', 5); }
  for (const [x, z] of [[-.8, -.6], [.8, -.6], [-.8, .7], [.8, .7]]) cylAt(b, 6 + x, 5.8, 15.5 + z, .25, .8, '#ff9fc4', 6);
  box(b, 6, 8.1, 15.5, .9, .1, .2, '#c2507f', 6); // coin slot
  // a giant waffle on Waffle World
  box(b, 24, 6.6, 15, 3, .4, 2.2, '#e0a24a', 6, .2); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) box(b, 24 + i * .55, 6.82, 15 + j * .6, .4, .08, .45, '#c4842e', 6, .2);
  sphAt(b, 24.3, 7.1, 15.1, .5, '#fff8f0', 6, .25); sphAt(b, 24.1, 7.35, 15, .14, '#e3262b', 6);
  // George's home plot fence + mailbox
  for (let k = 0; k <= 16; k++) { cylAt(b, 34 + k * 1.25, .5, 12, .07, 1, '#ffffff', 6, 6); cylAt(b, 34 + k * 1.25, .5, 32, .07, 1, '#ffffff', 6, 6); }
  for (let k = 0; k <= 16; k++) { cylAt(b, 34, .5, 12 + k * 1.25, .07, 1, '#ffffff', 6, 6); cylAt(b, 54, .5, 12 + k * 1.25, .07, 1, '#ffffff', 6, 6); }
  for (const z of [12, 32]) for (const y of [.35, .8]) box(b, 44, y, z, 20, .08, .06, '#ffffff', 6);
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

/* ---------- trees and hedges ---------- */
const TREES = [];
const treeM = mk(b => { cylAt(b, 0, 1.1, 0, .22, 2.2, '#7a4e2c', 6, 8); sphAt(b, 0, 3, 0, 1.6, '#3f9a3c', 6, 1.4); sphAt(b, .7, 2.6, .4, 1, '#4aa846', 6); sphAt(b, -.6, 3.6, -.3, 1, '#4fae4a', 6); });
const pineM = mk(b => { cylAt(b, 0, .8, 0, .2, 1.6, '#6a4426', 6, 8); for (let k = 0; k < 3; k++) b.add(G.cyl(1.7 - k * .45, .05, 1.8, 12), T(0, 2 + k * 1.05, 0), k % 2 ? '#2f7d3a' : '#357f3f', 6); });
const hedgeM = mk(b => b.add(G.rbox(4, 1.4, 1.2, .5), T(0, .7, 0), '#3f8e3a', 1));
{ const add_ = (x, z, s = 1, kind = 0) => { TREES.push({ x, z, s, kind, ph: rnd() * 6 }); circ_(x, z, .5 * s, 5); };
  for (let x = -72; x <= 72; x += 8) { add_(x + rnd() * 2, -53 + rnd() * 2, .9 + rnd() * .4, rnd() < .5 ? 1 : 0); add_(x + rnd() * 2, 39 + rnd() * 2, .9 + rnd() * .4, rnd() < .5 ? 1 : 0); }
  for (let z = -46; z <= 34; z += 8) { add_(-73 + rnd() * 2, z + rnd() * 2, 1, rnd() < .5 ? 1 : 0); add_(73 + rnd() * 2, z + rnd() * 2, 1, rnd() < .5 ? 1 : 0); }
  for (const [x, z] of [[-58, 26], [-60, 12], [-42, 38], [-36, 26], [-54, 32], [-62, 34], [-30, 30], [-28, 14], [14, 30], [24, 34], [4, 34], [-6, 30], [-14, 34], [60, 14], [62, 28], [-46, -14], [-52, -30], [-48, -40], [40, -14], [46, -30], [52, -42], [-60, -20], [60, -24]]) add_(x, z, 1 + rnd() * .3, rnd() < .35 ? 1 : 0); }
const HEDGES = []; for (let x = -18; x <= 18; x += 4.2) HEDGES.push([x, 21.8]);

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
const homeM = {
  flat: mk(b => { box(b, HX, 4.5, HZ, 7, 9, 6, '#d9cbb4', 7); box(b, HX, 9.15, HZ, 7.4, .3, 6.4, '#8a8f9a', 6);
    for (let f = 0; f < 3; f++) for (const s of [-2, 0, 2]) { box(b, HX + s, 1.8 + f * 2.8, HZ - 3.03, 1.2, 1.3, .1, '#ffffff', 6); box(b, HX + s, 1.8 + f * 2.8, HZ - 3.06, 1, 1.1, .1, f === 2 && s === 2 ? '#ffd76b' : '#9fd6ff', f === 2 && s === 2 ? 4 : 5); }
    box(b, HX, 1.1, HZ - 3.05, 1.4, 2.2, .2, '#6a3b22', 6); box(b, HX + 2, 7.3, HZ - 3.5, 1.8, .15, 1, '#cfd3da', 6); // balcony
    b.add(G.quad(.9, .6), T(HX + 2.6, 8.4, HZ - 3.9), '#e3262b', 6); cylAt(b, HX + 2.15, 8.1, HZ - 3.9, .03, 1.4, '#ddd', 5, 5); }),
  house: mk(b => { box(b, HX, 2, HZ + 1, 8, 4, 6, '#f2efe6', 6);
    for (const s of [-1, 1]) b.add(G.rbox(4.9, .3, 7, .1), T(HX + s * 2.1, 5.2, HZ + 1, 0, 0, -s * .62), '#c4473a', 6);
    box(b, HX, 4.6, HZ - 1.95, 6, 1.4, .2, '#f2efe6', 6);
    box(b, HX, 1.1, HZ - 2.05, 1.3, 2.2, .2, '#2f80e0', 6); for (const s of [-1, 1]) { box(b, HX + s * 2.4, 2.2, HZ - 2.05, 1.5, 1.3, .1, '#ffffff', 6); box(b, HX + s * 2.4, 2.2, HZ - 2.08, 1.3, 1.1, .1, '#9fd6ff', 5); }
    cylAt(b, HX + 2.5, 6, HZ + 2, .35, 1.6, '#8a5a3a', 7, 8);
    for (const [x, z] of [[-6, -5], [6, -5], [-7, 4], [7, 6]]) { sphAt(b, HX + x, .55, HZ + z, .7, '#3f9a3c', 6, .55); for (let k = 0; k < 4; k++) sphAt(b, HX + x + Math.cos(k * 1.6) * .45, .95, HZ + z + Math.sin(k * 1.6) * .45, .12, ['#ff5fa8', '#ffd21f', '#ffffff', '#ff7a2f'][k], 6); } }),
  villa: mk(b => { box(b, HX, 2, HZ + 3, 12, 4, 6, '#fbfbf6', 6); box(b, HX + 2, 5.5, HZ + 3.5, 7, 3, 5, '#fbfbf6', 6);
    box(b, HX, 4.1, HZ + 3, 12.6, .25, 6.6, '#9aa3ad', 6); box(b, HX + 2, 7.1, HZ + 3.5, 7.6, .25, 5.6, '#9aa3ad', 6);
    for (let k = -2; k <= 2; k++) { box(b, HX + k * 2.3, 2, HZ - .05, 1.6, 2.6, .1, '#cfeeff', 5); }
    for (let k = 0; k < 3; k++) box(b, HX + .5 + k * 2.2, 5.6, HZ + .95, 1.5, 1.8, .1, '#cfeeff', 5);
    // pool
    box(b, HX - 2, .1, HZ - 4.5, 9, .2, 4.6, '#e8e4da', 6); box(b, HX - 2, .14, HZ - 4.5, 8.2, .2, 3.8, '#3fb8ef', 5);
    // palm trees
    for (const [x, z] of [[-8, -6], [8, -6], [-8.5, 5]]) { for (let k = 0; k < 6; k++) cylAt(b, HX + x + Math.sin(k * .5) * .2 * k / 6, .45 + k * .75, HZ + z, .2 - k * .015, .8, '#a07a4a', 6, 8);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.rbox(2.4, .06, .55, .03), T(HX + x + Math.cos(a) * 1.1, 4.6 - .3, HZ + z + Math.sin(a) * 1.1, 0, -a, -.4), '#3faa4a', 6); } }
    // the roof slide into the pool (a twisting blue tube)
    slideBuild(b, '#2f80e0', '#ffcc1f');
    for (let k = 0; k < 8; k++) box(b, HX + 6.4, .5 + k * .9, HZ + 2.6, .9, .08, .3, '#c9ccd2', 5); for (const s of [-.5, .5]) box(b, HX + 6.4 + s, 3.6, HZ + 2.6, .08, 7.2, .08, '#c9ccd2', 5); }),
  castle: mk(b => { box(b, HX, 3, HZ + 4, 14, 6, 6, '#d8d2c2', 8); for (let k = -6; k <= 6; k += 1.5) box(b, HX + k, 6.3, HZ + 1.05, .8, .7, .8, '#d8d2c2', 8);
    for (const [x, z] of [[-7, 1], [7, 1], [-7, 7], [7, 7]]) { cylAt(b, HX + x, 4.5, HZ + z, 1.4, 9, '#cfc8b5', 8, 16); b.add(G.cyl(1.7, .05, 3, 16), T(HX + x, 10.5, HZ + z), '#e3262b', 6); cylAt(b, HX + x, 12.6, HZ + z, .04, 1.4, '#ddd', 5, 5); b.add(G.quad(1, .6), T(HX + x + .5, 13, HZ + z), '#ffffff', 6); }
    box(b, HX, 1.6, HZ + .95, 2.4, 3.2, .2, '#6a3b22', 6); b.add(G.torus(1.2, .2, 0, Math.PI, 12, 6), T(HX, 3.2, HZ + .9), '#bfb7a2', 8);
    box(b, HX - 2, .1, HZ - 4.5, 9, .2, 4.6, '#e8e4da', 6); box(b, HX - 2, .14, HZ - 4.5, 8.2, .2, 3.8, '#3fb8ef', 5);
    slideBuild(b, '#e3262b', '#ffffff');
    for (let k = 0; k < 8; k++) box(b, HX + 6.4, .5 + k * .9, HZ + 2.6, .9, .08, .3, '#c9ccd2', 5); for (const s of [-.5, .5]) box(b, HX + 6.4 + s, 3.6, HZ + 2.6, .08, 7.2, .08, '#c9ccd2', 5);
    // a gold trophy above the gate
    b.add(G.lathe([[0, 0], [.5, 0], [.3, .2], [.15, .5], [.5, 1.1], [.6, 1.6], [0, 1.4]], 16), T(HX, 6.9, HZ + .9), '#f2b51b', 5); })
};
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
const coneM = mk(b => { b.add(G.cyl(.32, .06, .7, 14), T(0, .35, 0), '#ff7a1a', 5); b.add(G.cyl(.2, .2, .1, 14), T(0, .4, 0), '#ffffff', 5); box(b, 0, .03, 0, .75, .06, .75, '#ff7a1a', 5); });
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
const truckM = mk(b => { box(b, 0, 1.45, -.6, 2.2, 2.3, 3.4, '#ffffff', 6, 0, .2); box(b, 0, 1, 1.6, 2.1, 1.4, 1.3, '#ff9fc4', 6, 0, .2); box(b, 0, 1.55, 2, 1.8, .5, .3, '#bfe8ff', 5);
  for (const x of [-1.05, 1.05]) for (const z of [-1.6, 1.4]) wheel(b, x * 1.0, .38, z, .38, .26);
  box(b, 1.12, 1.7, -.6, .1, .9, 2, '#bfe8ff', 5); for (let k = 0; k < 6; k++) box(b, 1.13, 2.4, -1.7 + k * .44, .1, .3, .44, k % 2 ? '#ff9fc4' : '#ffffff', 6);
  b.add(G.cyl(.35, .05, .8, 12), T(0, 3, -.6, Math.PI, 0, 0), '#e0a24a', 6); sphAt(b, 0, 3.5, -.6, .42, '#ff9fc4', 6); sphAt(b, 0, 3.85, -.6, .3, '#fff4d6', 6); sphAt(b, 0, 4.1, -.6, .1, '#e3262b', 6); });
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
  S_(textTex(['HOVE SPORT', 'CLUBHOUSE'], { bg: '#ffffff', c: '#e3262b', c2: '#1d1f2a', w: 512, h: 160, fs: 78 }), -29.8, 3.65, -26, 5.2, 1.6, Math.PI / 2);
  S_(textTex(['DREAM SHOP', 'homes · rides · pets'], { bg: '#ff7a1a', c: '#ffffff', c2: '#fff4c4', w: 512, h: 160 }), -16, 4.15, 11.85, 7, 2.2, Math.PI);
  S_(textTex(['PIGGY BANK', 'save your coins'], { bg: '#e85a9b', c: '#ffffff', c2: '#ffe9f2', w: 512, h: 160 }), 6, 4.15, 11.85, 6.4, 2, Math.PI);
  S_(textTex(['WAFFLE WORLD', 'yummy!'], { bg: '#8a5a2b', c: '#ffe9c4', c2: '#ffd21f', w: 512, h: 160 }), 24, 4.15, 11.85, 6.4, 2, Math.PI);
  S_(textTex(["GEORGE'S HOME"], { bg: '#2a3550', c: '#ffcc1f', w: 512, h: 96 }), 44, 1.5, 11.5, 3.4, .64, Math.PI);
  S_(textTex(['PARK'], { bg: '#3f8e3a', c: '#ffffff', w: 256, h: 96 }), -46, 1.6, 5.9, 1.6, .6, Math.PI);
  // advertising boards around the pitch (all invented sponsors)
  const ads = [['LEERPRET.BE', '#2a3550', '#ffcc1f'], ['WAFFLE WORLD', '#8a5a2b', '#ffe9c4'], ['PIGGY BANK', '#e85a9b', '#ffffff'], ['HOVE SPORT', '#e3262b', '#ffffff'], ['CHOCO CHOCO', '#4a2d1c', '#ffd21f'], ['FOX FRIES', '#ff7a1a', '#ffffff']].map(([t, bg, c]) => textTex([t], { bg, c, w: 512, h: 96, r: 6, fs: 64 }));
  let k = 0; for (let x = -24; x <= 24; x += 5) { if (Math.abs(x) < 4) continue; const t = ads[k++ % ads.length]; S_(t, x, .55, -9.8, 4.6, .9, Math.PI); S_(t, x, .55, -9.62, 4.6, .9, 0); }
  for (let z = -40; z <= -12; z += 5) { const a = ads[k++ % ads.length], b2 = ads[k++ % ads.length]; S_(a, -25.8, .55, z, 4.6, .9, Math.PI / 2); S_(a, -25.95, .55, z, 4.6, .9, -Math.PI / 2); S_(b2, 25.8, .55, z, 4.6, .9, -Math.PI / 2); S_(b2, 25.95, .55, z, 4.6, .9, Math.PI / 2); }
}
const boardBackM = mk(b => box(b, 0, 0, .03, 1, 1, .05, '#1d1f2a', 6));

/* ---------- the crowd ---------- */
const FANS = [];
for (let r = 0; r < 4; r++) for (let x = -20.5; x <= 20.5; x += 1.5) { if (rnd() < .3) continue; FANS.push({ x: x + (rnd() - .5) * .3, y: .35 + r * .75 + .35, z: STAND_Z - .95 - r * 1.5, ph: rnd() * 6, c: rnd() < .55 ? 0 : rnd() < .5 ? 1 : 2, s: .9 + rnd() * .25 }); }
const PIGEONS = []; for (let i = 0; i < 9; i++) PIGEONS.push({ hx: 12 + rnd() * 8, hz: 8 + rnd() * 2.5, x: 0, z: 0, y: 0, fly: 0, ph: rnd() * 6, yaw: rnd() * 6 });
for (const p of PIGEONS) { p.x = p.hx; p.z = p.hz; }
const DUCKS = []; for (let i = 0; i < 4; i++) DUCKS.push({ a: i * 1.6, r: 2 + i * .6, sp: .15 + i * .04 });
