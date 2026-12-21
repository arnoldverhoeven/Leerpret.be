'use strict';
/* The neighbourhood behind the shops: Park Road and South Road with three side streets, Hove Primary School with a
   playground, the market square (fountain, market stalls, Hair Hero, Paint Pot, Fox Fries and the mission board), the
   panna cage, the skate park, a row of houses with numbers, cars and a bus that stop for you, people walking around,
   fans who want your autograph, lost golden balls, and missions that keep changing. */

LOWBOX = true; // everything in the neighbourhood is built from plain boxes (fast on phones)
const PR_Z = 46, SR_Z = 88, LANES = [-30, 14, 62];
const ROADC = '#4c4f58', WALKC = '#cfc8b8', LINEC = '#f3f0e2';
const HOUSES = []; for (let i = 0; i < 15; i++) HOUSES.push({ x: -66 + i * 9.4, n: 2 + i * 2 });
const HCOL = ['#c9694a', '#e8d6b0', '#b5523f', '#f2efe6', '#d98a5f', '#9fb8c9', '#e9c46a', '#c27b6a', '#f0e0c8', '#a8c69f', '#d4a5a5', '#b0744a', '#ece4d0', '#8fa8c8', '#d9b38c'];
const HSPOT = {
  school: [-60, 0, 70], swing: [-42.5, 0, 57], swing2: [-39.5, 0, 57], seesaw: [-39, 0, 66], pslide: [-44.5, 0, 64.2],
  board: [-8, 0, 52.6], fountain: [-8, 0, 58.2], barber: [-19.5, 0, 72.6], paint: [-8.5, 0, 72.6], fries: [2.5, 0, 72.6],
  fruit: [-18.6, 0, 60], flowers: [-18.6, 0, 66], cage: [29, 0, 61], cageDoor: [29, 0, 52.4], skate: [48, 0, 66], run: [3, 0, 53.4],
  deliver: [31.5, 0, 9.4], jansen: [-37.8, 0, 94.6], bus: [-3.5, 0, 51.2]
};
KITS.push({ id: 'npc_teach', hide: 1, name: 'Teacher', shirt: '#7a4fd0', sleeve: '#7a4fd0', shorts: '#2a3550', socks: '#2a3550', boots: '#1d1f2a', text: '#ffffff', trim: '#ffcc1f' });
KITS.push({ id: 'npc_pete', hide: 1, name: 'Pete', shirt: '#1d1f2a', sleeve: '#ff7a1a', shorts: '#1d1f2a', socks: '#ff7a1a', boots: '#ffffff', text: '#ff7a1a', trim: '#ff7a1a' });
KITS.push({ id: 'npc_gran', hide: 1, name: 'Gran', shirt: '#b8d8f0', sleeve: '#b8d8f0', shorts: '#6d5a8a', socks: '#6d5a8a', boots: '#3a2a20', text: '#ffffff', trim: '#ffffff' });
KITS.push({ id: 'npc_green', hide: 1, name: 'Green', shirt: '#3fa34d', sleeve: '#3fa34d', shorts: '#2a3550', socks: '#ffffff', boots: '#6a3b22', text: '#ffffff', trim: '#ffffff' });
KITS.push({ id: 'npc_pink', hide: 1, name: 'Pink', shirt: '#ff8ab6', sleeve: '#ff8ab6', shorts: '#7fd3f7', socks: '#ffffff', boots: '#ffffff', text: '#ffffff', trim: '#ffffff' });
KITS.push({ id: 'npc_yel', hide: 1, name: 'Yellow', shirt: '#ffcc1f', sleeve: '#ffcc1f', shorts: '#2f80e0', socks: '#2f80e0', boots: '#1d1f2a', text: '#1d1f2a', trim: '#2f80e0' });
KITS.push({ id: 'npc_blue', hide: 1, name: 'Blue', shirt: '#2f80e0', sleeve: '#2f80e0', shorts: '#1d1f2a', socks: '#1d1f2a', boots: '#ffffff', text: '#ffffff', trim: '#ffffff' });

/* ---------- roads and pavements ---------- */
const hoodGroundM = mk(b => {
  for (const z of [PR_Z, SR_Z]) { box(b, 0, .03, z, 152, .04, 7, ROADC, 6); for (let x = -74; x < 76; x += 6) box(b, x, .055, z, 3, .012, .22, LINEC, 4);
    for (const s of [-1, 1]) { box(b, 0, .08, z + s * 4.5, 152, .14, 2, WALKC, 6); box(b, 0, .16, z + s * 3.55, 152, .04, .12, '#a8a296', 6); } }
  for (const x of LANES) { box(b, x, .031, (4 + SR_Z + 3.5) / 2, 7, .04, SR_Z + 3.5 - 4, ROADC, 6);
    for (let z = 8; z < SR_Z; z += 6) if (Math.abs(z - PR_Z) > 5) box(b, x, .056, z, .22, .012, 3, LINEC, 4);
    for (const s of [-1, 1]) box(b, x + s * 4.5, .08, (51.5 + 82.5) / 2, 2, .14, 31, WALKC, 6);
    // zebra crossings where the lanes meet the roads
    for (const z of [PR_Z - 4.5, PR_Z + 4.5, SR_Z - 4.5]) for (let k = -3; k <= 3; k++) box(b, x + k * .95, .17, z, .5, .012, 2, '#ffffff', 4); }
  for (const x of LANES) for (let k = -2; k <= 2; k++) box(b, x + k * 1.2, .06, 5.6 + 1.2, .6, .012, 2, '#ffffff', 4);
  for (let k = -3; k <= 3; k++) box(b, 0, .06, k * 1, 3, .012, .5, '#ffffff', 4); // zebra crossing in front of the stadium
  for (const x of [-8, 30]) for (let k = -3; k <= 3; k++) box(b, x, .06, PR_Z + k, 3, .012, .5, '#ffffff', 4);
  // the market square: big pale tiles with darker lines
  box(b, -8, .07, 67, 33, .1, 31, '#e2d7c0', 6); for (let x = -24; x <= 8; x += 2) box(b, x, .125, 67, .06, .01, 31, '#c9bda3', 6); for (let z = 52; z <= 82; z += 2) box(b, -8, .125, z, 33, .01, .06, '#c9bda3', 6);
  // schoolyard and playground
  box(b, -60, .06, 62, 25, .08, 19, '#9aa0a8', 6); box(b, -41.2, .065, 61.5, 9.4, .09, 17, '#e0704f', 6);
  [[0, 0], [0, 1.1], [-.55, 2.2], [.55, 2.2], [0, 3.3], [-.55, 4.4], [.55, 4.4], [0, 5.5]].forEach(([dx, dz], k) => box(b, -66 + dx, .11, 55.5 + dz, 1, .01, 1, ['#ffcc1f', '#2f80e0', '#ff5fa8', '#3fa34d', '#ff7a1a', '#7a4fd0', '#e3262b', '#3fe0d0'][k], 4));
  b.add(G.torus(2.4, .06, 0, TAU, 32, 3), T(-55, .11, 62, Math.PI / 2, 0, 0, 1, 1, .1), '#ffffff', 4); box(b, -55, .11, 62, .12, .01, 9, '#ffffff', 4); box(b, -55, .11, 62, 9, .01, .12, '#ffffff', 4);
  // panna cage: artificial grass with lines; skate park: concrete
  box(b, 29, .06, 61, 16, .08, 14, '#3fa34d', 6); box(b, 29, .11, 61, .1, .01, 14, '#ffffff', 4); b.add(G.torus(1.8, .05, 0, TAU, 28, 3), T(29, .11, 61, Math.PI / 2, 0, 0, 1, 1, .1), '#ffffff', 4);
  box(b, 48, .06, 66, 16, .08, 28, '#b9bcc4', 6); for (let z = 53; z < 80; z += 4) box(b, 48, .105, z, 16, .01, .05, '#a3a6ae', 6);
  // front gardens of the houses
  for (const h of HOUSES) { box(b, h.x, .05, 94.8, 8, .06, 2.6, '#78be57', 1); box(b, h.x, .07, 94.8, 1.4, .08, 2.6, '#d8cfbd', 6); }
});

/* ---------- Hove Primary School and the playground ---------- */
const schoolM = mk(b => {
  const x0 = -71, x1 = -49, z0 = 72, z1 = 82, cx = -60;
  box(b, cx, .25, 77, 22.4, .5, 10.4, '#bdb6a6', 8); box(b, cx, 3.6, 77, 22, 7, 10, '#e9a15e', 7);
  for (let k = 0; k < 9; k++) box(b, cx, .9 + k * .75, z0 - .02, 22, .05, .04, '#d68a48', 6); // brick lines
  box(b, cx, 7.25, 77, 22.6, .5, 10.6, '#ffffff', 6); box(b, cx, 7.6, 77, 21.6, .3, 9.6, '#8a8f9a', 6);
  for (const f of [0, 1]) for (let i = -4; i <= 4; i++) { if (f === 0 && Math.abs(i) < 1) continue; const wx = cx + i * 2.3, wy = 2.1 + f * 3;
    box(b, wx, wy, z0 - .05, 1.6, 1.5, .12, '#ffffff', 6); box(b, wx, wy, z0 - .1, 1.36, 1.26, .06, '#a8dcff', 5); box(b, wx, wy, z0 - .14, .06, 1.26, .04, '#ffffff', 6);
    // children's drawings in some windows
    if ((i + f) % 3 === 0) { box(b, wx - .3, wy + .1, z0 - .16, .4, .5, .02, pick_(['#ffcc1f', '#ff8ab6', '#7fd3f7', '#c8f03c']), 4); sphAt(b, wx - .3, wy + .2, z0 - .18, .08, '#ff7a1a', 4); } }
  // the door with a little roof and steps
  box(b, cx, 1.4, z0 - .06, 2.6, 2.8, .14, '#ffffff', 6); box(b, cx, 1.3, z0 - .12, 2.2, 2.5, .1, '#2f80e0', 6); box(b, cx, 1.3, z0 - .18, .05, 2.5, .04, '#ffffff', 6);
  b.add(G.rbox(3.6, .2, 1.6, .06), T(cx, 3, z0 - .7, .25, 0, 0), '#e3262b', 6); for (const s of [-1, 1]) cylAt(b, cx + s * 1.6, 1.4, z0 - 1.3, .08, 2.8, '#ffffff', 5);
  for (let k = 0; k < 2; k++) box(b, cx, .1 + k * .1, z0 - .7 - k * .3, 3.4 - k * .4, .2, 1.4 - k * .6, '#cfc8b8', 6);
  // clock tower
  box(b, cx, 9, 77, 4, 3.6, 4, '#e9a15e', 7); b.add(G.cyl(3, .05, 2.6, 4), T(cx, 12.1, 77, 0, Math.PI / 4, 0), '#c4473a', 6); cylAt(b, cx, 14, 77, .05, 1.6, '#ddd', 5, 5);
  b.add(G.cyl(1.25, 1.25, .12, 28), T(cx, 9.2, z0 + 2.94, Math.PI / 2, 0, 0), '#ffffff', 5); b.add(G.torus(1.25, .08, 0, TAU, 28, 5), T(cx, 9.2, z0 + 2.9), '#2a3550', 5);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; box(b, cx + Math.sin(a) * 1.05, 9.2 + Math.cos(a) * 1.05, z0 + 2.86, k % 3 ? .06 : .12, k % 3 ? .15 : .25, .03, '#2a3550', 5, 0); }
  // yard fence with a gate, basketball hoop, a bench, a flagpole
  const fence = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .5); for (let k = 0; k <= n; k++) cylAt(b, lerp(ax, bx, k / n), .6, lerp(az, bz, k / n), .03, 1.2, '#2f80e0', 5, 5);
    const a = Math.atan2(bz - az, bx - ax); for (const y of [.15, 1.15]) b.add(G.rbox(l, .06, .06, .02), T((ax + bx) / 2, y, (az + bz) / 2, 0, -a, 0), '#2f80e0', 5); };
  fence(-72.5, 52.6, -63, 52.6); fence(-57, 52.6, -46.4, 52.6); fence(-72.5, 52.6, -72.5, 71.5);
  for (const x of [-63, -57]) { box(b, x, .9, 52.6, .3, 1.8, .3, '#ffffff', 6); sphAt(b, x, 1.9, 52.6, .2, '#ffcc1f', 5); }
  cylAt(b, -71.5, 1.6, 64, .1, 3.2, '#5a5e68', 5); box(b, -71.1, 3.3, 64, .1, 1.1, 1.6, '#ffffff', 6); b.add(G.torus(.25, .03, 0, TAU, 16, 4), T(-70.75, 3, 64, Math.PI / 2, 0, 0), '#ff7a1a', 5);
  cylAt(b, -51, 4, 70.5, .07, 8, '#dddddd', 5, 6);
  for (const [x, z] of [[-67, 70], [-53, 70]]) { box(b, x, .48, z, 2.2, .1, .6, '#8a5a2b', 6); box(b, x, .85, z + .28, 2.2, .45, .08, '#8a5a2b', 6); for (const s of [-.9, .9]) box(b, x + s, .24, z, .1, .48, .5, '#444', 6); }
  // playground: swing frame, slide, see-saw base, sandbox, little climbing frame
  for (const x of [-44.4, -37.6]) { b.add(G.cyl(.08, .08, 3.2, 8), T(x, 1.5, 56.4, .32, 0, 0), '#e3262b', 5); b.add(G.cyl(.08, .08, 3.2, 8), T(x, 1.5, 57.6, -.32, 0, 0), '#e3262b', 5); }
  b.add(G.cyl(.09, .09, 7, 10), T(-41, 3, 57, 0, 0, Math.PI / 2), '#ffcc1f', 5);
  box(b, -44.5, 1.1, 66.9, 1, 2.2, 1, '#2f80e0', 6); box(b, -44.5, 2.25, 66.9, 1.2, .1, 1.2, '#ffcc1f', 6); for (let k = 0; k < 5; k++) box(b, -44.5, .4 + k * .45, 67.5, .8, .06, .1, '#ffffff', 6);
  b.add(G.sheet((u, v) => [-44.5 + (v - .5) * .9, 2.2 - u * 2.05 + Math.sin(u * Math.PI) * .25 * 0, 66.4 - u * 3.4], 14, 4, .04), T(), '#ff7a1a', 5);
  for (const s of [-1, 1]) b.add(G.rbox(.08, .25, 3.4, .03), T(-44.5 + s * .48, 1.25, 64.7, -.52, 0, 0), '#ff7a1a', 5);
  b.add(G.cyl(.2, .35, .5, 10), T(-39, .25, 66), '#2a3550', 5);
  box(b, -45, .15, 60.6, 2.4, .3, 2.4, '#8a5a2b', 6); box(b, -45, .2, 60.6, 2.1, .3, 2.1, '#f2dc9b', 6); b.add(G.cyl(.25, .3, .3, 10), T(-44.6, .45, 60.2), '#ff5fa8', 5);
});
box_(-71, -49, 72, 82, 9); box_(-61.8, -58.2, 70.6, 72, 3);
box_(-72.6, -63, 52.5, 52.7, 1.3); box_(-57, -46.4, 52.5, 52.7, 1.3); box_(-72.6, -72.4, 52.6, 71.5, 1.3);
circ_(-63, 52.6, .3, 2); circ_(-57, 52.6, .3, 2); circ_(-71.5, 64, .2, 3.5); circ_(-51, 70.5, .15, 8);
for (const x of [-44.4, -37.6]) for (const z of [56, 58]) circ_(x, z, .15, 3.4);
box_(-45.05, -43.95, 66.4, 67.4, 2.4); circ_(-39, 66, .35, .5); box_(-46.2, -43.8, 59.4, 61.8, .35);
const swingSeatM = mk(b => { for (const s of [-1, 1]) b.add(G.cyl(.015, .015, 2.4, 4), T(s * .32, -1.2, 0), '#c9ccd2', 5); box(b, 0, -2.45, 0, .8, .08, .36, '#2a3550', 6); });
const seesawM = mk(b => { box(b, 0, 0, 0, 4.4, .12, .4, '#3fa34d', 6); for (const s of [-1, 1]) { box(b, s * 1.9, .15, 0, .4, .2, .4, '#ffcc1f', 6); b.add(G.torus(.12, .03, 0, Math.PI, 10, 4), T(s * 1.6, .25, 0, 0, Math.PI / 2, 0), '#e3262b', 5); } });
const clockHandM = mk(b => box(b, 0, .5, 0, .09, 1, .03, '#2a3550', 5));

/* ---------- the market square ---------- */
const marketM = mk(b => {
  // fountain
  b.add(G.cyl(3.3, 3.4, .6, 36), T(-8, .3, 62), '#cfc8b8', 6); b.add(G.cyl(2.95, 2.95, .55, 36), T(-8, .34, 62), '#3d8fd0', 5);
  b.add(G.torus(3.15, .18, 0, TAU, 40, 6), T(-8, .62, 62, Math.PI / 2, 0, 0), '#e8e4da', 6);
  cylAt(b, -8, 1.2, 62, .35, 2.4, '#e8e4da', 6, 16); b.add(G.lathe([[0, 0], [1.2, .05], [1.3, .35], [0, .3]], 24), T(-8, 2.3, 62), '#e8e4da', 6);
  sphAt(b, -8, 2.95, 62, .35, '#f2b51b', 5); // a golden football on top
  // the mission board
  for (const s of [-1, 1]) box(b, -8 + s * 1.7, 1.2, 54, .2, 2.4, .2, '#8a5a2b', 6); box(b, -8, 1.65, 54, 3.6, 1.7, .14, '#a8743f', 6);
  b.add(G.rbox(4, .2, .8, .05), T(-8, 2.65, 54.1, -.3, 0, 0), '#e3262b', 6);
  for (let k = 0; k < 3; k++) { box(b, -9.1 + k * 1.1, 1.55, 53.91, .9, 1.1, .02, '#fff8e0', 4); sphAt(b, -9.1 + k * 1.1, 2.05, 53.88, .05, '#e3262b', 5); }
  // market stalls (west side) facing the square
  const stall = (z, c, goods) => { for (const dz of [-1.2, 1.2]) for (const dx of [-.8, .8]) cylAt(b, -21 + dx, 1.25, z + dz, .06, 2.5, '#8a5a2b', 6, 6);
    box(b, -21, .9, z, 1.9, .1, 2.8, '#c9a26b', 6); box(b, -21, .45, z, 1.8, .9, .1, '#a8743f', 6);
    for (let k = 0; k < 5; k++) b.add(G.rbox(.6, .06, 2.1, .02), T(-21 - .6 + k * .32 - .1, 2.55 + Math.sin(k) * 0, z, 0, 0, -.35 + (k > 2 ? .7 : 0) * 0), k % 2 ? c : '#ffffff', 6);
    b.add(G.rbox(2.4, .08, 3.2, .03), T(-21, 2.6, z, 0, 0, -.12), c, 6); for (let k = -1; k <= 1; k++) b.add(G.cyl(.4, .4, .06, 10, 1), T(-19.85, 2.45, z + k * 1, Math.PI / 2, 0, 0, 1, 1, .5), c, 6);
    goods(z); };
  stall(60, '#3fa34d', z => { for (let i = 0; i < 12; i++) sphAt(b, -21.5 + (i % 4) * .3, 1.05, z - .9 + Math.floor(i / 4) * .55 + (i % 2) * .1, .13, ['#e3262b', '#ffcc1f', '#ff7a1a', '#3fa34d'][i % 4], 6);
    for (let k = 0; k < 3; k++) b.add(G.torus(.14, .035, 0, Math.PI * .9, 10, 5), T(-20.6, 1.05, z + .6 + k * .2, 0, 0, -.3), '#ffd21f', 6); });
  stall(66, '#ff5fa8', z => { for (let i = 0; i < 9; i++) { const x = -21.4 + (i % 3) * .35, zz = z - .8 + Math.floor(i / 3) * .7; b.add(G.cyl(.12, .1, .3, 8), T(x, 1.1, zz), '#3a6ea5', 6);
    cylAt(b, x, 1.4, zz, .02, .4, '#3f9a3c', 6, 4); sphAt(b, x, 1.62, zz, .1, ['#ff5fa8', '#ffcc1f', '#e3262b', '#ffffff', '#7a4fd0'][i % 5], 6); } });
  stall(72, '#ffcc1f', z => { for (let i = 0; i < 4; i++) b.add(G.cyl(.32, .32, .22, 16), T(-21.3 + (i % 2) * .7, 1.08 + Math.floor(i / 2) * .23, z - .5 + (i % 2) * .3), '#f2c84b', 6); });
  // benches and tree planters around the square
  for (const [x, z, r] of [[-13, 58, 0], [-3, 58, 0], [-13, 67, Math.PI], [-3, 67, Math.PI]]) { box(b, x, .48, z, 2, .1, .6, '#8a5a2b', 6, r); box(b, x, .85, z + (r ? .28 : -.28), 2, .45, .08, '#8a5a2b', 6, r); for (const s of [-.8, .8]) box(b, x + s, .24, z, .1, .48, .5, '#444', 6, r); }
  for (const [x, z] of [[-23, 53], [7, 53], [7, 71]]) { box(b, x, .4, z, 1.8, .8, 1.8, '#a8743f', 6); cylAt(b, x, 1.6, z, .14, 2, '#7a4e2c', 6, 8); sphAt(b, x, 3, z, 1.2, '#4aa846', 6); sphAt(b, x + .4, 2.6, z + .3, .7, '#3f9a3c', 6); }
  // bus stop on Park Road
  box(b, -3.5, 2.4, 52.2, 4.2, .12, 1.8, '#2a3550', 6); box(b, -3.5, 1.2, 52.9, 4, 2.3, .06, '#cfeeff', 4); for (const s of [-1, 1]) box(b, -3.5 + s * 2, 1.2, 52.2, .1, 2.4, 1.6, '#2a3550', 6);
  box(b, -3.5, .45, 52.6, 3, .1, .5, '#8a5a2b', 6); cylAt(b, -1, 1.5, 51.1, .05, 3, '#c9ccd2', 5, 6);
  // the starting arch of the number run
  for (const s of [-1, 1]) box(b, 3 + s * 1.8, 1.3, 54.6, .25, 2.6, .25, '#2f80e0', 6); box(b, 3, 2.7, 54.6, 4, .5, .2, '#2f80e0', 6);
});
for (const s of [-1, 1]) circ_(-8 + s * 1.7, 54, .2, 3);
circ_(-8, 62, 3.35, .62); circ_(-8, 62, .4, 3);
for (const z of [60, 66, 72]) box_(-22, -19.95, z - 1.5, z + 1.5, 3);
for (const [x, z] of [[-23, 53], [7, 53], [7, 71]]) box_(x - .9, x + .9, z - .9, z + .9, 3);
box_(-5.6, -1.4, 52.8, 53, 2.5); for (const s of [-1, 1]) box_(-3.5 + s * 2 - .05, -3.5 + s * 2 + .05, 51.4, 53, 2.5); circ_(-1, 51.1, .1, 3);
for (const s of [-1, 1]) circ_(3 + s * 1.8, 54.6, .2, 3);

/* the three shops on the south side of the square */
const shopsM = mk(b => {
  shopFront(b, -24.5, -14.5, 74, 82, '#bfe8ff', '#2a3550', '#e3262b', (b, x, z, k) => { // Hair Hero: a mirror and wigs on stands
    if (k < 0) { box(b, x, 1.6, z, 1, 1.2, .06, '#e8f7ff', 4); box(b, x, 1.6, z + .04, 1.1, 1.3, .04, '#f2b51b', 5); } else for (let i = -1; i <= 1; i++) { cylAt(b, x + i * .7, 1.1, z, .04, .5, '#ddd', 5, 5); sphAt(b, x + i * .7, 1.45, z, .2, ['#ffd9b8', '#f0bd92', '#b0744a'][i + 1], 6); sphAt(b, x + i * .7, 1.52, z - .02, .21, ['#e8c063', '#2a1b14', '#b8452b'][i + 1], 6, .18, .21); } });
  shopFront(b, -13.5, -3.5, 74, 82, '#fff4c4', '#7a4fd0', '#7a4fd0', (b, x, z, k) => { // Paint Pot: paint tins in all colours
    for (let i = 0; i < 6; i++) b.add(G.cyl(.18, .18, .32, 14), T(x - .9 + (i % 3) * .9, 1.06 + Math.floor(i / 3) * .4, z), ['#ffe27a', '#a9d8ff', '#ffc4dd', '#b9f0d3', '#d9c8ff', '#ffc58a'][i + (k > 0 ? 0 : 0)], 6); });
  shopFront(b, -2.5, 7.5, 74, 82, '#ffe0c4', '#e3262b', '#ffcc1f', (b, x, z, k) => { // Fox Fries: cones of fries
    for (let i = -1; i <= 1; i++) { b.add(G.cyl(.18, .08, .4, 10), T(x + i * .7, 1.15, z), '#e3262b', 6); for (let j = 0; j < 6; j++) box(b, x + i * .7 + Math.sin(j * 2) * .08, 1.42 + (j % 3) * .03, z + Math.cos(j * 2) * .06, .04, .28, .04, '#ffd21f', 6, j); } });
  // a barber pole (the stripes turn in drawHood) and a giant paint tin and fries box on the roofs
  b.add(G.cyl(.7, .7, .9, 18), T(-8.5, 6.35, 78), '#a9d8ff', 6); b.add(G.cyl(.72, .72, .08, 18), T(-8.5, 6.8, 78), '#c9ccd2', 5); b.add(G.torus(.5, .04, 0, Math.PI, 12, 4), T(-8.5, 6.85, 78), '#c9ccd2', 5);
  box(b, 2.5, 6.6, 78, 1.6, 1.4, 1, '#e3262b', 6); for (let j = 0; j < 9; j++) box(b, 2 + (j % 3) * .5, 7.6, 77.7 + Math.floor(j / 3) * .3, .12, .9, .12, '#ffd21f', 6, j * .3);
});
const barberPoleM = mk(b => { b.add(G.cyl(.16, .16, 1.4, 14), T(0, 0, 0), '#ffffff', 6); for (let k = 0; k < 4; k++) b.add(G.torus(.17, .04, 0, TAU, 14, 4), T(0, -.5 + k * .33, 0, Math.PI / 2 + .45, 0, 0), '#e3262b', 6); sphAt(b, 0, .78, 0, .19, '#f2b51b', 5); sphAt(b, 0, -.78, 0, .19, '#f2b51b', 5); });

/* ---------- panna cage and skate park ---------- */
const cageM = mk(b => {
  const bars = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .45), a = Math.atan2(bz - az, bx - ax);
    for (let k = 0; k <= n; k++) cylAt(b, lerp(ax, bx, k / n), 1.6, lerp(az, bz, k / n), .025, 3.2, '#4a4f5a', 5, 4);
    for (const y of [.1, 1.6, 3.15]) b.add(G.rbox(l, .1, .1, .03), T((ax + bx) / 2, y, (az + bz) / 2, 0, -a, 0), '#ff7a1a', 5); };
  bars(21, 54, 27, 54); bars(31, 54, 37, 54); bars(21, 68, 37, 68); bars(21, 54, 21, 68); bars(37, 54, 37, 68);
  for (const [x, z] of [[21, 54], [37, 54], [21, 68], [37, 68], [27, 54], [31, 54]]) cylAt(b, x, 1.8, z, .12, 3.6, '#ff7a1a', 5, 8);
  b.add(G.rbox(4.2, .3, .3, .08), T(29, 3.45, 54), '#ff7a1a', 5);
  // skate park: a quarter pipe, two kickers, a fun box with a rail
  b.add(G.sheet((u, v) => { const a = u * Math.PI / 2; return [56 - Math.cos(a) * 2.6 + 0 * v, 2.6 - Math.sin(a + Math.PI / 2) * 2.6 + 0, 54 + v * 24]; }, 12, 6, .06), T(), '#d6d9e0', 5);
  box(b, 56.4, 1.4, 66, .8, 2.8, 24, '#a3a6ae', 6); box(b, 55.6, 2.65, 66, .2, .12, 24, '#ff7a1a', 5);
  const kicker = (x, z, ry) => { b.add(G.sheet((u, v) => [(v - .5) * 3, u * 1.1, -1.5 + u * 3], 4, 3, .05), T(x, 0, z, 0, ry, 0), '#d6d9e0', 5);
    for (const s of [-1, 1]) b.add(G.sheet((u, v) => [s * 1.5, u * 1.1 * v, -1.5 + u * 3], 4, 3, .05), T(x, 0, z, 0, ry, 0), '#a3a6ae', 6); box(b, x, .55, z + Math.cos(ry) * 1.5, 3, 1.1, .1, '#a3a6ae', 6, ry); };
  kicker(45, 58, 0); kicker(50, 74, Math.PI);
  box(b, 46.5, .3, 66, 3.2, .6, 4, '#8f949e', 6); box(b, 46.5, .62, 66, 3.3, .06, 4.1, '#ffcc1f', 5); for (const z of [64.5, 67.5]) cylAt(b, 42.8, .35, z, .05, .7, '#c9ccd2', 5, 6); box(b, 42.8, .72, 66, .08, .08, 4, '#c9ccd2', 5);
  // graffiti wall
  box(b, 38, 1.5, 81.6, 36, 3, .4, '#e8e4da', 7);
});
box_(21, 27, 53.9, 54.1, 3.4); box_(31, 37, 53.9, 54.1, 3.4); box_(21, 37, 67.9, 68.1, 3.4); box_(20.9, 21.1, 54, 68, 3.4); box_(36.9, 37.1, 54, 68, 3.4);
box_(55.8, 56.9, 54, 78, 2.7); box_(20, 56, 81.4, 81.8, 3); box_(44.9, 48.1, 64, 68, .6);
const GRAF = [];

/* ---------- the row of houses on South Road ---------- */
const housesM = mk(b => {
  HOUSES.forEach((h, i) => { const x = h.x, W = HCOL[i], hgt = 5.4 + (i % 3) * .7, roof = ['#7a3a2a', '#3a3d45', '#8a4a32'][i % 3];
    box(b, x, hgt / 2, 100, 8, hgt, 8, W, 7); box(b, x, hgt + .1, 100, 8.3, .2, 8.3, '#ffffff', 6);
    b.add(G.cyl(5.9, .05, 3, 4), T(x, hgt + 1.6, 100, 0, Math.PI / 4, 0, .99, 1, .99), roof, 6);
    if (i % 2) for (let k = 0; k < 4; k++) box(b, x, 1 + k * 1.2, 95.97, 8, .04, .04, mulHex(W, .88), 6);
    box(b, x - 1.8, 1.15, 95.94, 1.2, 2.3, .12, '#ffffff', 6); box(b, x - 1.8, 1.1, 95.88, 1, 2.1, .08, ['#2f80e0', '#e3262b', '#3fa34d', '#1d1f2a', '#ffcc1f'][i % 5], 6); sphAt(b, x - 1.45, 1.1, 95.82, .06, '#f2c84b', 5);
    for (const [wx, wy] of [[1.5, 1.6], [-1.8, 4], [1.5, 4]]) { box(b, x + wx, wy, 95.95, 1.6, 1.3, .1, '#ffffff', 6); box(b, x + wx, wy, 95.9, 1.4, 1.1, .06, '#a8dcff', 5); box(b, x + wx, wy - .75, 95.85, 1.8, .1, .3, '#ffffff', 6);
      if (wy < 2) for (let k = 0; k < 4; k++) sphAt(b, x + wx - .6 + k * .4, wy - .62, 95.75, .13, ['#ff5fa8', '#ffcc1f', '#e3262b', '#ffffff'][(k + i) % 4], 6); }
    // garden: low hedge with a gap, a mailbox, a bin or a bike
    for (const s of [-1, 1]) b.add(G.rbox(3, .6, .5, .2), T(x + s * 2.5, .3, 93.8), '#3f8e3a', 1);
    cylAt(b, x - 3.6, .5, 94.2, .05, 1, '#2a2d35', 5, 6); box(b, x - 3.6, 1.1, 94.2, .35, .3, .45, ['#e3262b', '#2f80e0', '#ffcc1f'][i % 3], 6);
    if (i % 3 === 0) { b.add(G.cyl(.3, .28, .9, 12), T(x + 3.3, .45, 95.6), '#3a6e4a', 6); } else if (i % 3 === 1) { for (const z of [-.45, .45]) b.add(G.torus(.3, .04, 0, TAU, 14, 4), T(x + 3.2, .35, 95.6 + z, 0, Math.PI / 2, 0), '#1d1f2a', 6); box(b, x + 3.2, .6, 95.6, .05, .05, .9, '#e3262b', 5); }
    else { sphAt(b, x + 3.2, .5, 95.5, .5, '#3f9a3c', 6); }
  });
});
function mulHex(h, k) { const n = parseInt(h.slice(1), 16), r = (n >> 16) * k, g = (n >> 8 & 255) * k, bb = (n & 255) * k; return '#' + [r, g, bb].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
for (const h of HOUSES) { box_(h.x - 4, h.x + 4, 96, 104, 7); for (const s of [-1, 1]) box_(h.x + s * 2.5 - 1.5, h.x + s * 2.5 + 1.5, 93.55, 94.05, .6); circ_(h.x - 3.6, 94.2, .25, 1.3); }

/* ---------- street furniture: lamps, traffic lights, bins, bunting ---------- */
const LIGHTS = []; for (const x of LANES) for (const z of [PR_Z, SR_Z]) LIGHTS.push([x + 4.4, z - 4.4 * (z === PR_Z ? 1 : 1)]);
const streetM = mk(b => {
  for (let x = -66; x <= 66; x += 22) for (const z of [PR_Z - 5.4, PR_Z + 5.4, SR_Z - 5.4]) { cylAt(b, x, 2, z, .08, 4, '#3a3d45', 5, 8); b.add(G.rbox(.9, .08, .08, .03), T(x, 4, z + (z > SR_Z - 6 && z < SR_Z ? .35 : z > PR_Z ? -.35 : .35), 0, Math.PI / 2, 0), '#3a3d45', 5); sphAt(b, x, 3.95, z + (z > PR_Z && z < PR_Z + 6 ? -.75 : .75), .26, '#fff4c4', 4); }
  for (const x of LANES) for (const z of [20, 30, 62, 74]) { const sx = x + 4.6; cylAt(b, sx, 2, z, .08, 4, '#3a3d45', 5, 8); sphAt(b, sx, 4.1, z, .3, '#fff4c4', 4); }
  for (const [x, z] of LIGHTS) { cylAt(b, x, 1.6, z, .08, 3.2, '#2a2d35', 5, 8); box(b, x, 3.4, z, .42, 1.2, .36, '#1d1f2a', 6); }
  // bins, a post box, a fire hydrant, bike racks
  for (const [x, z] of [[-26, 52], [10, 52], [19, 52], [-36, 50.5], [58, 50.5], [-26, 82], [19, 82], [-8, 41]]) { b.add(G.cyl(.32, .28, .9, 12), T(x, .45, z), '#3fa34d', 6); b.add(G.cyl(.34, .34, .08, 12), T(x, .92, z), '#2c6e36', 6); }
  b.add(G.rbox(.6, 1.2, .5, .1), T(9.4, .6, 56), '#e3262b', 6); sphAt(b, 9.4, 1.25, 56, .3, '#e3262b', 6, .3, .25); box(b, 9.4, 1, 55.74, .36, .06, .02, '#1d1f2a', 6);
  b.add(G.cyl(.14, .18, .7, 10), T(-35, .35, 41.6), '#e3262b', 6); sphAt(b, -35, .75, 41.6, .15, '#e3262b', 6); for (const s of [-1, 1]) cylAt(b, -35 + s * .18, .5, 41.6, .06, .14, '#c9ccd2', 5, 6);
  for (let k = 0; k < 4; k++) b.add(G.torus(.38, .04, 0, Math.PI, 12, 4), T(19.6 + k * .9, .4, 41.4, 0, Math.PI / 2, 0), '#c9ccd2', 5);
  // street name signs
  for (const [x, z] of [[-25.4, 41.4], [18.6, 41.4], [66.6, 41.4]]) { cylAt(b, x, 1.4, z, .05, 2.8, '#5a5e68', 5, 6); }
});
for (let x = -66; x <= 66; x += 22) for (const z of [PR_Z - 5.4, PR_Z + 5.4, SR_Z - 5.4]) circ_(x, z, .25, 4.5);
for (const x of LANES) for (const z of [20, 30, 62, 74]) circ_(x + 4.6, z, .25, 4.5);
for (const [x, z] of LIGHTS) circ_(x, z, .25, 4);
for (const [x, z] of [[-26, 52], [10, 52], [19, 52], [-36, 50.5], [58, 50.5], [-26, 82], [19, 82], [-8, 41]]) circ_(x, z, .38, 1);
circ_(9.4, 56, .4, 1.5); circ_(-35, 41.6, .25, .9);
const lampM = mk(b => sphAt(b, 0, 0, 0, .12, '#ffffff', 4));
// bunting across the main road and the market square, in the colours of your club
const buntA = new Build(), buntB = new Build();
{ const flagT = (bld, p, d) => { const a = Math.atan2(d[2], d[0]); bld.add(G.cyl(.32, .02, .5, 3), X(T(p[0], p[1] - .3, p[2], 0, -a, 0), T(0, 0, 0, Math.PI, 0, 0, 1, 1, .2)), '#ffffff', 4); };
  const line = (a, b2, n) => { const d = [b2[0] - a[0], 0, b2[2] - a[2]]; for (let k = 1; k < n; k++) { const u = k / n, p = [lerp(a[0], b2[0], u), lerp(a[1], b2[1], u) - Math.sin(u * Math.PI) * .7, lerp(a[2], b2[2], u)]; flagT(k % 2 ? buntA : buntB, p, d); } };
  for (let x = -55; x <= 55; x += 22) line([x, 4.1, -5.8], [x + 11, 4.1, 5.8], 14);
  line([-24, 4.5, 52], [8, 4.5, 80], 30); line([8, 4.5, 52], [-24, 4.5, 80], 30); }
const buntAM = buntA.mesh(), buntBM = buntB.mesh();
// a flower bed in front of the stadium; from London Lightning on there is a golden statue of you on it
const bedM = mk(b => { b.add(G.cyl(1.4, 1.5, .5, 20), T(15, .25, -7), '#bdb6a6', 8); b.add(G.cyl(1.25, 1.25, .1, 20), T(15, .5, -7), '#6a4426', 6); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; sphAt(b, 15 + Math.cos(a) * .9, .65, -7 + Math.sin(a) * .9, .16, ['#ff5fa8', '#ffcc1f', '#e3262b', '#ffffff'][k % 4], 6); } });
const pedestalM = mk(b => { box(b, 15, 1.1, -7, 1.4, 1.2, 1.4, '#f4f4f4', 6); box(b, 15, 1.75, -7, 1.6, .1, 1.6, '#f2b51b', 5); });
circ_(15, -7, 1.5, .5);
const billboardM = mk(b => { for (const s of [-1, 1]) cylAt(b, 44 + s * 3.5, 2.5, 37, .18, 5, '#5a5e68', 5); box(b, 44, 6.2, 37, 9.4, 4, .3, '#1d1f2a', 6); });
circ_(40.5, 37, .3, 6); circ_(47.5, 37, .3, 6);

/* ---------- signs ---------- */
const HSIGNS = [];
function hoodSigns() {
  const S_ = (tex, x, y, z, w, h, ry = 0) => HSIGNS.push({ tex, M: T(x, y, z, 0, ry, 0, w, h, 1) });
  S_(textTex(['HOVE PRIMARY', 'school'], { bg: '#2f80e0', c: '#ffffff', c2: '#ffe14d', w: 512, h: 160 }), -60, 6.2, 71.9, 7, 2.1, Math.PI);
  S_(textTex(['HAIR HERO', 'new look!'], { bg: '#2a3550', c: '#ffffff', c2: '#7fd3f7', w: 512, h: 160 }), -19.5, 4.15, 73.85, 6.4, 2, Math.PI);
  S_(textTex(['PAINT POT', 'paint your home'], { bg: '#7a4fd0', c: '#ffffff', c2: '#ffe27a', w: 512, h: 160 }), -8.5, 4.15, 73.85, 6.4, 2, Math.PI);
  S_(textTex(['FOX FRIES', 'power snack!'], { bg: '#e3262b', c: '#ffffff', c2: '#ffcc1f', w: 512, h: 160 }), 2.5, 4.15, 73.85, 6.4, 2, Math.PI);
  { const t = textTex(['MISSIONS'], { bg: '#e3262b', c: '#ffffff', w: 512, h: 112, fs: 80 }); S_(t, -8, 2.68, 53.68, 3.2, .7, Math.PI); S_(t, -8, 1.65, 54.09, 3.2, .7, 0); }
  S_(textTex(['PANNA CAGE'], { bg: '#ff7a1a', c: '#ffffff', w: 512, h: 112, fs: 70 }), 29, 3.45, 53.82, 3.8, .82, Math.PI);
  S_(textTex(['NUMBER RUN'], { bg: '#2f80e0', c: '#ffffff', w: 512, h: 112, fs: 70 }), 3, 2.7, 54.48, 3.8, .45, Math.PI);
  S_(textTex(['BUS · HOVE'], { bg: '#ffcc1f', c: '#1d1f2a', w: 256, h: 112, fs: 60 }), -1, 3.1, 51.08, .9, .4, Math.PI);
  S_(textTex(['SCHOOL LANE'], { bg: '#2a3550', c: '#ffffff', w: 512, h: 112, fs: 64 }), -25.4, 2.65, 41.3, 1.8, .4, Math.PI);
  S_(textTex(['GOAL STREET'], { bg: '#2a3550', c: '#ffffff', w: 512, h: 112, fs: 64 }), 18.6, 2.65, 41.3, 1.8, .4, Math.PI);
  S_(textTex(['FOX LANE'], { bg: '#2a3550', c: '#ffffff', w: 512, h: 112, fs: 64 }), 66.6, 2.65, 41.3, 1.8, .4, Math.PI);
  S_(textTex(['SKATE PARK'], { bg: '#1d1f2a', c: '#c8f03c', w: 512, h: 112, fs: 70 }), 48, 3.4, 51.6, 3.4, .75, Math.PI);
  // graffiti on the wall (colourful, made up)
  const gc = document.createElement('canvas'); gc.width = 1024; gc.height = 128; const g = gc.getContext('2d');
  const blobs = ['#ff5fa8', '#7fd3f7', '#c8f03c', '#ffcc1f', '#ff7a1a', '#7a4fd0']; for (let i = 0; i < 40; i++) { g.fillStyle = blobs[i % 6]; g.globalAlpha = .55; g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 128, 10 + Math.random() * 30, 0, TAU); g.fill(); }
  g.globalAlpha = 1; g.font = "800 92px 'Baloo 2', 'Arial Black', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#1d1f2a';
  ['HOVE', '★', 'SKATE', '★', 'GOAL!'].forEach((t, i) => { const x = 110 + i * 200; g.strokeText(t, x, 66); g.fillStyle = blobs[(i * 2 + 1) % 6]; g.fillText(t, x, 66); });
  S_(E.texture(gc), 38, 1.6, 81.38, 34, 2.6, Math.PI);
  for (const h of HOUSES) S_(textTex([String(h.n)], { bg: '#ffffff', c: '#2a3550', w: 128, h: 96, fs: 70, border: '#2a3550', r: 12 }), h.x - 1.8, 2.6, 95.88, .5, .38, Math.PI);
}

/* ---------- cars and the bus: they drive around the blocks and stop for you ---------- */
const carM = mk(b => { box(b, 0, .55, 0, 1.7, .6, 3.6, '#ffffff', 5, 0, .2); box(b, 0, 1.08, -.2, 1.5, .55, 1.9, '#ffffff', 5, 0, .2);
  box(b, 0, 1.08, .78, 1.38, .42, .06, '#1d2b4a', 5); box(b, 0, 1.08, -1.17, 1.38, .4, .06, '#1d2b4a', 5); for (const s of [-1, 1]) box(b, s * .76, 1.08, -.2, .04, .4, 1.6, '#1d2b4a', 5);
  for (const x of [-.82, .82]) for (const z of [-1.15, 1.15]) wheel(b, x, .36, z, .36, .24); for (const s of [-.55, .55]) { sphAt(b, s, .62, 1.8, .13, '#fff6c4', 4, .13, .06); sphAt(b, s, .62, -1.8, .12, '#e3262b', 4, .12, .06); }
  box(b, 0, .4, 1.82, 1.6, .18, .12, '#c9ccd2', 5); box(b, 0, .4, -1.82, 1.6, .18, .12, '#c9ccd2', 5); });
const busM = mk(b => { box(b, 0, 1.75, 0, 2.5, 2.9, 9, '#ffffff', 6, 0, .3); box(b, 0, .7, 0, 2.54, .5, 9.04, '#ffcc1f', 6, 0, .1); box(b, 0, 3.12, 0, 2.3, .14, 8.6, '#ffcc1f', 6);
  for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) box(b, s * 1.26, 2.1, k * 1.2, .06, 1.1, 1, '#1d2b4a', 5); box(b, 0, 2.1, 4.51, 2.2, 1.4, .06, '#1d2b4a', 5);
  for (const x of [-1.15, 1.15]) for (const z of [-3, 3.2]) wheel(b, x, .48, z, .48, .3); for (const s of [-.8, .8]) sphAt(b, s, .9, 4.52, .16, '#fff6c4', 4, .16, .06); box(b, 0, 2.95, 4.52, 1.6, .3, .04, '#1d1f2a', 4); });
const CARCOL = [[1.6, .35, .3], [.35, .7, 1.6], [1.5, 1.4, .45], [.45, 1.3, .6], [1.5, 1.5, 1.5], [1.3, .55, 1.4]];
const ROUTES = [[[-30, PR_Z], [14, PR_Z], [14, SR_Z], [-30, SR_Z]], [[14, PR_Z], [62, PR_Z], [62, SR_Z], [14, SR_Z]].reverse(), [[-30, PR_Z], [62, PR_Z], [62, SR_Z], [-30, SR_Z]]];
function routeLen(R) { let L = 0; for (let i = 0; i < R.length; i++) { const a = R[i], c = R[(i + 1) % R.length]; L += Math.hypot(c[0] - a[0], c[1] - a[1]); } return L; }
function routeAt(R, s) { const L = routeLen(R); s = ((s % L) + L) % L; for (let i = 0; i < R.length; i++) { const a = R[i], c = R[(i + 1) % R.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (s <= l) { const u = s / l, dx = (c[0] - a[0]) / l, dz = (c[1] - a[1]) / l; return { x: a[0] + dx * s - dz * 1.8, z: a[1] + dz * s + dx * 1.8, dx, dz }; } s -= l; } return { x: R[0][0], z: R[0][1], dx: 1, dz: 0 }; }
const CARS = [{ r: 0, s: 10, sp: 7, col: 0 }, { r: 0, s: 80, sp: 7, col: 2 }, { r: 1, s: 20, sp: 7.5, col: 1 }, { r: 1, s: 110, sp: 6.5, col: 3 }, { r: 2, s: 150, sp: 7, col: 5 }, { r: 2, s: 0, sp: 5, bus: 1 }];
for (const c of CARS) { const p = routeAt(ROUTES[c.r], c.s); c.x = p.x; c.z = p.z; c.yaw = Math.atan2(p.dx, p.dz); c.wait = 0; c.honk = 0; c.v = c.sp; }
function carTick(dt) {
  for (const c of CARS) {
    const p = routeAt(ROUTES[c.r], c.s), fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), half = c.bus ? 4.7 : 2;
    let block = false;
    const ahead = (x, z, far) => { const dx = x - c.x, dz = z - c.z, f = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); return f > 0 && f < far && side < 2.2; };
    if (ahead(PLY.x, PLY.z, half + 4.5) && PLY.h < 2.5 && !ROOM) { block = true; if (c.honk <= 0 && Math.hypot(PLY.vel[0], PLY.vel[1]) < 2) { c.honk = 6; SND.honk(); say(pick(['Beep beep! 🚗', 'Careful, little star!', 'After you, football star! 😄', 'Look left and right!']), [c.x, 2.6, c.z], 1.8); } }
    for (const o of CARS) if (o !== c && ahead(o.x, o.z, half + (o.bus ? 7 : 5))) block = true;
    for (const f of FANSX) if (f.on && ahead(f.x, f.z, half + 3)) block = true;
    for (const w of WALKERS) if (w.x != null && ahead(w.x, w.z, half + 3)) block = true;
    if (c.bus && Math.abs(p.x - -3.5) < 1.2 && p.z < PR_Z + 3 && p.z > PR_Z && c.wait <= 0 && c.stopped !== true) { c.wait = 4; c.stopped = true; }
    if (Math.abs(p.x - -3.5) > 6) c.stopped = false;
    c.honk -= dt; if (c.wait > 0) { c.wait -= dt; block = true; }
    c.v = lerp(c.v, block ? 0 : c.sp, 1 - Math.exp(-dt * (block ? 6 : 1.5))); c.s += c.v * dt;
    const q = routeAt(ROUTES[c.r], c.s); c.x = lerp(c.x, q.x, 1 - Math.exp(-dt * 3)); c.z = lerp(c.z, q.z, 1 - Math.exp(-dt * 3)); c.yaw += angDiff(Math.atan2(q.dx, q.dz), c.yaw) * (1 - Math.exp(-dt * 3));
    // push George out of the car
    if (!ROOM && PLY.h < 2.2) { const dx = PLY.x - c.x, dz = PLY.z - c.z, f = dx * fx + dz * fz, sd = dx * fz - dz * fx, hw = c.bus ? 1.6 : 1.2;
      if (Math.abs(f) < half && Math.abs(sd) < hw) { const pushS = hw - Math.abs(sd), pushF = half - Math.abs(f); if (pushS < pushF) { const k = Math.sign(sd) || 1; PLY.x += fz * k * pushS; PLY.z -= fx * k * pushS; } else { const k = Math.sign(f) || 1; PLY.x += fx * k * pushF; PLY.z += fz * k * pushF; } } }
    for (const b of BALLS) { const dx = b.p[0] - c.x, dz = b.p[2] - c.z, f = dx * fx + dz * fz, sd = dx * fz - dz * fx; if (Math.abs(f) < half + .2 && Math.abs(sd) < (c.bus ? 1.5 : 1.1) && b.p[1] < 2) { b.v[0] = -b.v[0] * .5 + fz * Math.sign(sd) * 3; b.v[2] = -b.v[2] * .5 - fx * Math.sign(sd) * 3; b.p[0] += fz * Math.sign(sd) * .3; b.p[2] -= fx * Math.sign(sd) * .3; } }
  }
}

/* ---------- people walking around, fans, the teacher, Panna Pete, Mrs. Jansen ---------- */
const WALKERS = [
  { look: { huid: 1, haar: 'paard', hk: 4, g: 1, kit: 'npc_pink' }, path: [[-25.5, 50.6], [-25.5, 83.4], [9.5, 83.4], [9.5, 50.6]], s: 0, sp: 1.7, sc: 1.05 },
  { look: { huid: 3, haar: 'krullen', hk: 0, kit: 'npc_green' }, path: [[18.5, 50.6], [18.5, 83.4], [57.5, 83.4], [57.5, 50.6]], s: 30, sp: 1.9, sc: 1.1 },
  { look: { huid: 0, haar: 'vlechten', hk: 3, g: 1, kit: 'npc_yel' }, path: [[-70, 41.5], [70, 41.5]], s: 20, sp: 1.6, sc: 1 },
  { look: { huid: 2, haar: 'kort', hk: 1, kit: 'npc_blue' }, path: [[-70, 92.5], [70, 92.5]], s: 60, sp: 1.5, sc: 1.32 },
  { look: { huid: 4, haar: 'knot', hk: 0, g: 1, kit: 'npc_teach' }, path: [[-34.5, 50.6], [-34.5, 83.4]], s: 10, sp: 1.4, sc: 1.3 },
  { look: { huid: 2, haar: 'bob', hk: 5, g: 1, kit: 'npc_green' }, path: [[-70, 50.5], [70, 50.5]], s: 90, sp: 1.8, sc: 1.08 }
];
function pathAt(P, s) { let L = 0; for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length]; L += Math.hypot(c[0] - a[0], c[1] - a[1]); } s = ((s % L) + L) % L;
  for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (s <= l) return [a[0] + (c[0] - a[0]) * s / l, a[1] + (c[1] - a[1]) * s / l, Math.atan2(c[0] - a[0], c[1] - a[1])]; s -= l; } return [P[0][0], P[0][1], 0]; }
for (const w of WALKERS) { w.wave = 0; w.ph = 0; }
// fans who want your autograph: the better your club, the more fans
const FAN_SPOTS = [[-6, 4.8], [22, 5.2], [-40, 5.3], [3, 41.6], [-18, 50.6], [30, 50.6], [-25.5, 64], [9.6, 70], [40, 92.4], [-50, 92.4], [57.5, 66], [-62, 50.6], [50, 41.6], [-12, 5.2], [10, -5.3]];
const FAN_LOOKS = [{ huid: 0, haar: 'paard', hk: 3, g: 1 }, { huid: 2, haar: 'stekels', hk: 0 }, { huid: 4, haar: 'krullen', hk: 0 }, { huid: 1, haar: 'vlechten', hk: 1, g: 1 }, { huid: 3, haar: 'kort', hk: 2 }, { huid: 1, haar: 'lang', hk: 5, g: 1 }, { huid: 0, haar: 'pet', hk: 4 }, { huid: 2, haar: 'bob', hk: 0, g: 1 }, { huid: 4, haar: 'kuif', hk: 0 }];
const FANSX = FAN_LOOKS.map((l, i) => ({ look: l, i, on: false, x: 0, z: 0, cd: 2 + i * 3, happy: 0 }));
function fanCount() { return Math.min(FANSX.length, 1 + S.club * 2); }
const NPC = { pete: { x: 29, z: 61, yaw: 0, kick: 0, ph: 0, anim: 'keepy' }, jansen: { x: HSPOT.jansen[0], z: 95.4 } };
// Biscuit, Mrs. Jansen's dog
const DOG = { x: -37.8, z: 95.4, yaw: 0, ph: 0, follow: false, lost: false, hop: 0 };
const DOG_SPOTS = [[-44, 28], [24, 30], [-66, 60], [52, 62], [70, 76], [-20, 40], [72, 99], [-70, 92.5], [34, 74]];
// lost golden balls
const LOST = [[-72, 54.5], [-45.6, 69.6], [-23.6, 56.5], [8, 69], [55, 53], [21.2, 80.5], [-61.6, 94.4], [40.6, 94.4], [70, 60], [-34.6, 35], [56.6, 26], [-73, 77]];

/* ---------- missions on the board ---------- */
const QDEF = {
  balls: { em: '🟡', title: 'Lost balls', d: n => `Find ${n} lost golden balls hidden around the neighbourhood`, n: () => Math.min(3, LOST.length - (S.lost || []).length), ok: () => LOST.length - (S.lost || []).length > 0 },
  deliver: { em: '📦', title: 'Waffle delivery', d: () => 'Pick up a waffle box next to Waffle World and bring it to the right house number', n: () => 1 },
  count: { em: '🔢', title: 'Number run', d: () => 'Run the Number Run on the market square and finish it before the time is up', n: () => 1 },
  quiz: { em: '🏫', title: 'School quiz', d: () => 'Answer 3 questions in a row right for Miss Lotte at Hove Primary', n: () => 1 },
  panna: { em: '⚽', title: 'Panna duel', d: () => 'Beat Panna Pete in the panna cage', n: () => 1 },
  sign: { em: '✍️', title: 'Autographs', d: n => `Sign ${n} autographs for your fans`, n: () => Math.min(3, fanCount()) },
  dog: { em: '🐶', title: 'Where is Biscuit?', d: () => 'Mrs. Jansen (house no. 8) lost her dog Biscuit. Find him and bring him home!', n: () => 1 },
  skate: { em: '🛹', title: 'Skate jumps', d: n => `Do ${n} big jumps off the ramps in the skate park`, n: () => 3 },
  wish: { em: '🪙', title: 'Make a wish', d: () => 'Throw a coin in the fountain on the market square', n: () => 1 },
  paint: { em: '🎨', title: 'Fresh paint', d: () => 'Give your home a new colour at the Paint Pot', n: () => 1 }
};
function questInit() { if (!S.q || !Array.isArray(S.q.list)) S.q = { list: [], done: 0 }; S.lost = S.lost || []; while (S.q.list.length < 3) { const q = newQuest(); if (!q) break; S.q.list.push(q); if (q.t === 'dog' && hoodTick.init) dogLose(); } }
function newQuest() { const have = S.q.list.map(q => q.t), L = Object.keys(QDEF).filter(k => !have.includes(k) && (!QDEF[k].ok || QDEF[k].ok()) && k !== S.q.last); if (!L.length) return null; const t = pick(L); return { t, n: Math.max(1, QDEF[t].n()), got: 0 }; }
function questReward() { return { c: 15 * club().mult, st: 2 }; }
function questHit(t, k = 1) { questInit(); const q = S.q.list.find(x => x.t === t); if (!q) return; q.got = Math.min(q.n, q.got + k); save();
  if (q.got >= q.n) { const r = questReward(); S.q.done++; S.q.last = t; S.q.list = S.q.list.filter(x => x !== q); if (t === 'dog') DOG.lost = false; questInit();
    setTimeout(() => { SND.win(); flash(); banner(`${QDEF[t].em} Mission complete!`, `${QDEF[t].title} · +${r.c} coins · +${r.st} ⭐`, 3000); gain(r.c, r.st, mePos()); stick('quest'); if (S.q.done >= 10) stick('quest10');
      save(); missionCard(); }, 700); }
  else { hint(`${QDEF[t].em} ${QDEF[t].title}: ${q.got} / ${q.n}`, 2.5); missionCard(); } }
function dogLose() { const p = pick(DOG_SPOTS); DOG.x = p[0]; DOG.z = p[1]; DOG.lost = true; DOG.follow = false; }
function openBoard() { if (busy()) return; questInit();
  const r = questReward();
  vraag(`<h3>📋 Missions in Hove</h3><p style="margin:4px 0 10px">Every mission: <b>+${r.c} 💰 +${r.st} ⭐</b> (more coins at a bigger club!)</p>${S.q.list.map(q => { const D = QDEF[q.t];
    return `<div class="leer" style="text-align:left;display:flex;gap:10px;align-items:center"><span style="font-size:30px">${D.em}</span><div style="flex:1"><b>${D.title}</b><br><small>${esc(D.d(q.n))}</small>
      <div style="height:8px;background:#d6e6f7;border-radius:6px;margin-top:5px"><div style="height:8px;width:${Math.round(q.got / q.n * 100)}%;background:#1f9a55;border-radius:6px"></div></div></div><b>${q.got}/${q.n}</b></div>`; }).join('')}
    <p style="text-align:center;margin:6px 0 0"><small>✅ ${S.q.done || 0} missions done</small></p>`, [['⚽ Let\'s go!', () => {}]]);
  if (S.q.list.some(q => q.t === 'dog') && !DOG.lost && !DOG.follow) dogLose(); }

/* ---------- activities ---------- */
let SWING = null, RUN = null, PANNA = null, DELIV = null, SKATE = { cd: 0 }, QUIZ = null, WISHCD = 0, FLOWER = 0;
function swingStart(i) { SWING = { i, t: 0, x: i ? -39.5 : -42.5 }; PLY.frozen = true; if (S.ride) S.ride = null; SND.good(); say(pick(['Wheee! Higher!', 'I can almost touch the sky!', 'Swing swing swing! 🎵']), 'me', 2); stick('swing'); }
function seesawStart() { SWING = { i: 2, t: 0 }; PLY.frozen = true; if (S.ride) S.ride = null; say('Up and down! 🎢', 'me', 2); }
function pslideStart() { SWING = { i: 3, t: 0 }; PLY.frozen = true; if (S.ride) S.ride = null; SND.slide(); say('Wheeee! 🛝', 'me', 1.6); }
function swingTick(dt) { const w = SWING; w.t += dt;
  if (w.i < 2) { const a = Math.sin(w.t * 2.4) * Math.min(1, w.t * .4) * .9; PLY.x = w.x; PLY.z = 57 + Math.sin(a) * 2.4; PLY.h = 3 - Math.cos(a) * 2.4 - .55; PLY.yaw = 0; PLY.anim = 'zit'; if (w.t > 7) swingEnd(); }
  else if (w.i === 2) { const a = Math.sin(w.t * 3) * .3; PLY.x = -39 + 1.8 * Math.cos(a); PLY.z = 66; PLY.h = .2 + Math.sin(a) * 1.8 * -1 + .3; PLY.yaw = -Math.PI / 2; PLY.anim = 'zit'; if (w.t > 6) swingEnd(); }
  else { const u = Math.min(1, w.t / 1.6); if (w.t < .5) { PLY.x = -44.5; PLY.z = 67.3; PLY.h = w.t * 4.4; PLY.anim = 'loop'; PLY.ph += dt * 9; PLY.yaw = Math.PI; } else { const v = Math.min(1, (w.t - .5) / 1.1); PLY.x = -44.5; PLY.z = 66.4 - v * 3.4; PLY.h = 2.2 - v * 2.05; PLY.anim = 'zit'; PLY.yaw = Math.PI; if (v >= 1) { swingEnd(); PLY.vh = 3; PLY.air = true; } } } }
function swingEnd() { SWING = null; PLY.frozen = false; PLY.h = Math.max(0, PLY.h); PLY.air = PLY.h > 0; if (PLY.z > 55.5 && PLY.z < 58.5 && PLY.x > -45 && PLY.x < -37) PLY.z = 59.2; }

// number run: rings with numbers around the square, run through the right ones in order
const RUN_SPOTS = [[-14, 56.5], [0, 57.5], [5.5, 64], [-1, 70.5], [-15.5, 70], [-18.5, 63], [-30, 60], [14, 62], [-8, 48.2], [-30, 74], [14, 76], [-4, 64]];
function runStart() { if (RUN) return; const step = [2, 5, 10, 3, 4, 25][Math.min(5, lvl())], st = step * R_(1, 3), seq = [0, 1, 2, 3, 4, 5].map(i => st + i * step);
  const dec = shuffleA([st + 1, st + step + 1, seq[5] + step, st + 2 * step - 1, st - 1].filter(v => v > 0 && !seq.includes(v))).slice(0, 3), nums = shuffleA([...seq, ...dec]), sp = shuffleA(RUN_SPOTS);
  RUN = { step, seq, k: 0, t: 70, rings: nums.map((n, i) => ({ n, x: sp[i][0], z: sp[i][1], got: 0 })), cd: 0 };
  SND.whistle(); banner(`🔢 Count in ${step}s!`, `${seq[0]}, ${seq[1]}, ${seq[2]} … run through the rings in order`, 3000); hint(`Run through ${seq[0]} first!`, 4); }
function runTick(dt) { const R = RUN; R.t -= dt; R.cd -= dt; $('#mgPil').hidden = false; $('#mgPilT').textContent = `🔢 Next: ${R.seq[R.k]} · ⏱ ${Math.ceil(R.t)}`;
  for (const r of R.rings) { if (r.got) continue; if (Math.hypot(PLY.x - r.x, PLY.z - r.z) < 1.6) { if (r.n === R.seq[R.k]) { r.got = 1; R.k++; SND.star(); burst([r.x, 1.2, r.z], 18, [.4, .8, 1.6]);
      if (R.k >= R.seq.length) { const c = 6 * club().mult; RUN = null; $('#mgPil').hidden = true; SND.win(); banner('🏁 Number run done!', `${Math.ceil(R.t)} seconds left · +${c} coins`, 2800); gain(c, 1, mePos()); questHit('count'); stick('numrun'); return; }
      hint(`✅ ${r.n}! Next: ${R.seq[R.k]}`, 2); } else if (R.cd <= 0) { R.cd = 1.5; SND.wrong(); hint(`Oops! ${r.n} is not next. Count in ${R.step}s: ${R.seq.slice(0, R.k + 1).join(', ')} …`, 3); } } }
  if (R.t <= 0) { RUN = null; $('#mgPil').hidden = true; SND.ooh(); banner('⏱ Time is up!', 'Try the Number Run again!', 2400); } }

// panna duel in the cage
const CAGEBALL = { p: [29, BR, 61], home: [29, BR, 61], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lastKick: -99 }; BALLS.push(CAGEBALL);
GOALS.push({ x: 36.2, z: 61, dir: 1, w: 1.5, h: 1.15, name: 'cageE', hood: 1 }, { x: 21.8, z: 61, dir: -1, w: 1.5, h: 1.15, name: 'cageW', hood: 1 });
function pannaStart() { if (S.ride) S.ride = null; PANNA = { me: 0, pete: 0, t: 50, pause: 1.5 }; CAGEBALL.p = [29, BR, 61]; CAGEBALL.v = [0, 0, 0]; CAGEBALL.inNet = null; PLY.x = 25; PLY.z = 61; PLY.yaw = Math.PI / 2; camYaw = Math.PI / 2; NPC.pete.x = 33.5; NPC.pete.z = 61;
  SND.whistle(); banner('⚽ Panna duel!', 'Score 3 goals in Pete\'s goal before he scores 3 in yours', 3000); say('Pete: Bring it on! 😎', [NPC.pete.x, 2.6, NPC.pete.z], 2); }
function hoodGoal(g, b) { if (b !== CAGEBALL) { setTimeout(() => { b.inNet = null; b.p = b.home.slice(); b.v = [0, 0, 0]; }, 1500); return; }
  SND.cheer(); burst([g.x, 1, g.z], 30);
  if (PANNA && PANNA.pause <= 0) { if (g.name === 'cageE') { PANNA.me++; banner('PANNA GOAL! ⚽', `${PANNA.me} – ${PANNA.pete}`, 1600); PLY.dance = 1.6; } else { PANNA.pete++; banner('Pete scores! 😮', `${PANNA.me} – ${PANNA.pete}`, 1600); } PANNA.pause = 1.6; }
  else if (!PANNA && g.name === 'cageE' && time - b.lastKick < 4) { say('Pete: Nice one! Want a real duel?', [NPC.pete.x, 2.6, NPC.pete.z], 2); }
  setTimeout(() => { b.inNet = null; b.p = b.home.slice(); b.v = [0, 0, 0]; }, 1200); }
function pannaTick(dt) { const P = PANNA, pe = NPC.pete, b = CAGEBALL; P.t -= dt; P.pause -= dt;
  $('#mgPil').hidden = false; $('#mgPilT').textContent = `⚽ You ${P.me} – ${P.pete} Pete · ⏱ ${Math.max(0, Math.ceil(P.t))}`;
  PLY.x = clamp(PLY.x, 21.5, 36.5); PLY.z = clamp(PLY.z, 54.5, 67.5);
  // Pete: run to the ball, dribble it towards your goal and shoot
  const sp = 4.6 + lvl() * .5, dx = b.p[0] - pe.x, dz = b.p[2] - pe.z, d = Math.hypot(dx, dz);
  const tx = b.p[0] + .7, tz = b.p[2]; const mx = tx - pe.x, mz = tz - pe.z, md = Math.hypot(mx, mz);
  if (P.pause <= 0 && md > .3) { pe.x += mx / md * Math.min(md, sp * dt); pe.z += mz / md * Math.min(md, sp * dt); pe.yaw = Math.atan2(mx, mz); pe.anim = 'loop'; pe.ph += dt * 11; } else pe.anim = 'sta';
  if (P.pause <= 0 && d < 1 && b.p[1] < .8 && pe.kick <= 0) { const gx = 21.8 - b.p[0], gz = 61 + (Math.random() - .5) * 1.8 - b.p[2], gl = Math.hypot(gx, gz), shoot = b.p[0] < 28.5;
    const pw = shoot ? 12 + lvl() : 6; b.v = [gx / gl * pw, shoot ? 2.5 : 1, gz / gl * pw]; b.lastKick = time; b.byMe = false; pe.kick = shoot ? .5 : .35; SND.kick(); if (shoot && Math.random() < .4) say(pick(['Pete: Panna time!', 'Pete: Through the legs! 😜', 'Pete: Too fast for you?']), [pe.x, 2.6, pe.z], 1.2); }
  pe.kick -= dt; pe.x = clamp(pe.x, 21.6, 36.4); pe.z = clamp(pe.z, 54.6, 67.4);
  if (P.me >= 3 || P.pete >= 3 || P.t <= 0) { const win = P.me > P.pete; PANNA = null; $('#mgPil').hidden = true;
    if (win) { const c = 8 * club().mult; SND.win(); flash(); banner('🏆 You beat Panna Pete!', `+${c} coins`, 3000); gain(c, 1, mePos()); questHit('panna'); stick('panna'); say('Pete: Wow! You\'re a real street legend!', [pe.x, 2.6, pe.z], 2.5); }
    else { SND.ooh(); banner(P.me === P.pete ? '🤝 A draw!' : '😮 Pete wins this time', 'Try again!', 2600); say('Pete: Good game! Again?', [pe.x, 2.6, pe.z], 2); } } }

// waffle delivery
function deliverStart() { if (DELIV) { hint(`📦 Bring the box to number ${DELIV.n} on South Road!`, 3); return; } const h = pick(HOUSES); DELIV = { n: h.n, x: h.x - 1.8, k: R_(2, 5), p: R_(2, 4) }; HELD = { m: 'box', t: 1e9 }; SND.good();
  say('Baker: Thank you! Number ' + h.n + ', please! 🧇', [HSPOT.deliver[0], 2.6, HSPOT.deliver[2]], 3); hint(`📦 Bring the waffles to number ${h.n} — the houses on South Road (even numbers)`, 5); }
function deliverDone() { const D = DELIV, Q = Qm(`They ordered ${D.k} waffles. One waffle costs ${D.p} coins. How many coins do they pay?`, D.k * D.p, `${D.k} × ${D.p} = ${D.k * D.p}`);
  vraagQ(`<h3>📦 Delivery for number ${D.n}</h3><p>Ding dong! Help count the money.</p>`, Q, ok => { closeCard('#vraagK'); DELIV = null; HELD = null; const c = (ok ? 6 : 3) * club().mult; SND.buy(); banner('📦 Delivered!', ok ? `+${c} coins (with a tip!)` : `+${c} coins`, 2400); gain(c, ok ? 1 : 0, mePos()); questHit('deliver'); stick('deliver'); }); }

// school quiz with Miss Lotte
function quizStart() { if (busy()) return; QUIZ = { i: 0, ok: 0 }; quizNext(); }
function quizNext() { const Qs = [mathQ, measureQ, timeQ, patternQ], Q = pick(Qs)(lvl());
  vraagQ(`<h3>🏫 Miss Lotte's quiz · ${QUIZ.i + 1} of 3</h3>`, Q, ok => { closeCard('#vraagK'); QUIZ.i++; if (ok) QUIZ.ok++;
    if (QUIZ.i < 3) { setTimeout(quizNext, 250); return; } const all = QUIZ.ok === 3, c = QUIZ.ok * 2 * club().mult; QUIZ = null;
    say(all ? 'Miss Lotte: 3 out of 3! Gold star for you! ⭐' : `Miss Lotte: ${c / 2 / club().mult} out of 3. Practice makes perfect!`, [HSPOT.school[0], 3.2, HSPOT.school[2]], 3); if (c) gain(c, all ? 1 : 0, mePos()); if (all) { questHit('quiz'); stick('quiz'); } }); }

// shops on the square
function friesBuy() { if (S.coins < 3) { SND.bad(); say('Fries cost 3 coins…', 'me', 2); return; } S.coins -= 3; hud(); SND.buy(); PLY.power = 20; HELD = { m: 'fries', t: 6 }; save();
  say(pick(['Crispy! 🍟 Power shot!', 'Fox Fries = fire feet! 🔥', 'Mmm, with mayo please!']), 'me', 2); hint('🔥 Power shot: your kicks are extra hard for 20 seconds!', 3.5); stick('fries'); }
function openPaint() { if (busy()) return;
  vraag(`<h3>🎨 Paint Pot</h3><p>Paint your ${HOMES.find(h => h.id === S.home).name.toLowerCase()}! A new colour costs <b>25 💰</b>.</p><div class="grid" id="verfG">${PAINTS.map((p, i) => `<div class="ding ${(S.paint || 0) === i ? 'op' : ''}" data-p="${i}"><span class="em" style="display:inline-block;width:54px;height:54px;border-radius:12px;background:${p.wall || '#f2efe6'};box-shadow:inset 0 -14px 0 ${p.roof || '#c4473a'}"></span><b>${p.em} ${p.name}</b></div>`).join('')}</div>`, [['✔ Done', () => {}]]);
  document.querySelectorAll('#verfG [data-p]').forEach(d => d.onclick = () => { const i = +d.dataset.p; if (i === (S.paint || 0)) return; if (i && S.coins < 25) { SND.bad(); hint(`You need ${25 - S.coins} more coins`, 2.5); return; }
    if (i) S.coins -= 25; S.paint = i; save(); hud(); SND.buy(); closeCard('#vraagK'); banner(`${PAINTS[i].em} Fresh paint!`, `Your home is now ${PAINTS[i].name.toLowerCase()}`, 2600); if (i) { questHit('paint'); stick('paint'); } }); }
function wish() { if (S.coins < 1) { SND.bad(); return; } S.coins -= 1; hud(); SND.coin(); setTimeout(SND.splash, 500); setTimeout(() => burst([-8, 1, 61], 20, [.6, 1, 1.5]), 500);
  const r = Math.random(); if (WISHCD < time && r < .45) { WISHCD = time + 120; setTimeout(() => { banner('✨ Your wish came true!', '+1 ⭐', 2200); gain(0, 1, mePos()); }, 900); }
  else setTimeout(() => say(pick(['I wish… for a hat-trick! ⚽⚽⚽', 'I wish to play in the World Cup! 🌍', 'I wish for a puppy! 🐶', 'Shh… it\'s a secret wish 🤫']), 'me', 2.4), 600);
  questHit('wish'); }
function buyBanana() { if (S.coins < 1) { SND.bad(); return; } S.coins -= 1; hud(); SND.buy(); HELD = { m: 'banana', t: 5 }; PLY.sugar = 8; say(pick(['Healthy snack! 🍌', 'Banana power!', 'Footballers love bananas!']), 'me', 2); save(); }
function buyFlowers() { if (S.coins < 2) { SND.bad(); return; } S.coins -= 2; hud(); SND.buy(); HELD = { m: 'flowers', t: 1e9 }; FLOWER = 1; say('Pretty! Who shall I give them to? 💐', 'me', 2.4); hint('💐 Give the flowers to Mrs. Jansen or Miss Lotte', 3.5); save(); }
function giveFlowers(who, at_) { HELD = null; FLOWER = 0; SND.good(); say(who === 'jansen' ? 'Mrs. Jansen: Oh, how lovely! You are a real gentleman… or lady! 💐' : 'Miss Lotte: For me? Thank you! ⭐', at_, 3); gain(2 * club().mult, 1, mePos()); stick('flowers'); }
function signFan(f) { f.happy = 2.5; f.on = false; f.cd = 35 + Math.random() * 30; PLY.dance = 1.2; PLY.danceK = 0; SND.good(); burst([f.x, 2, f.z], 16);
  say(pick(['Fan: WOW! Thank you!! 🤩', 'Fan: I\'m going to frame this!', 'Fan: You\'re my hero! ⚽', 'Fan: Can I have a selfie too? 📸']), [f.x, 2.4, f.z], 2.2); gain(2 * club().mult, 0, null); questHit('sign'); stick('autograph'); }

/* ---------- what you can do here (added to the list in game.js) ---------- */
function pannaStop() { PANNA = null; $('#mgPil').hidden = true; CAGEBALL.p = CAGEBALL.home.slice(); CAGEBALL.v = [0, 0, 0]; CAGEBALL.inNet = null; say('Pete: OK, another time! ✋', [NPC.pete.x, 2.6, NPC.pete.z], 2); }
function runStop() { RUN = null; $('#mgPil').hidden = true; hint('🔢 Number Run stopped', 2); }
function hoodOpts(L) {
  if (PANNA) { L.push({ p: [PLY.x, 0, PLY.z], label: '🏳️ Stop the duel', go: pannaStop, r: 9 }); return; }
  if (RUN) { L.push({ p: [PLY.x, 0, PLY.z], label: '🏳️ Stop the run', go: runStop, r: 9 }); return; }
  L.push({ p: HSPOT.board, label: '📋 Missions', go: openBoard, r: 2.4 });
  L.push({ p: HSPOT.school, label: '🏫 Miss Lotte\'s quiz', go: quizStart, r: 2.4 });
  if (!SWING) { L.push({ p: [-42.5, 0, 58.6], label: '🎠 Swing!', go: () => swingStart(0), r: 1.3 }); L.push({ p: [-39.5, 0, 58.6], label: '🎠 Swing!', go: () => swingStart(1), r: 1.3 });
    L.push({ p: [-37.3, 0, 66], label: '🎢 See-saw', go: seesawStart, r: 1.3 }); L.push({ p: [-44.5, 0, 68.2], label: '🛝 Slide down', go: pslideStart, r: 1.3 }); }
  L.push({ p: HSPOT.fountain, label: '🪙 Make a wish (1 coin)', go: wish, r: 1.8 });
  L.push({ p: [-19.3, 0, 60], label: '🍌 Banana · 1 coin', go: buyBanana, r: 1.6 });
  L.push({ p: [-19.3, 0, 66], label: '💐 Flowers · 2 coins', go: buyFlowers, r: 1.6 });
  L.push({ p: HSPOT.barber, label: '💇 Hair Hero: new look', go: () => { kastTab = 'hair'; openKast(); say('Snip snip! ✂️ What will it be?', 'me', 2); stick('barber'); }, r: 2.2 });
  L.push({ p: HSPOT.paint, label: '🎨 Paint Pot', go: openPaint, r: 2.2 });
  L.push({ p: HSPOT.fries, label: '🍟 Fox Fries · 3 coins', go: friesBuy, r: 2.2 });
  L.push({ p: [29, 0, 58.5], label: '⚽ Panna duel with Pete', go: pannaStart, r: 2.4 });
  L.push({ p: HSPOT.run, label: '🔢 Start the Number Run', go: runStart, r: 2 });
  L.push({ p: HSPOT.deliver, label: DELIV ? `📦 Waffles for no. ${DELIV.n}` : '📦 Waffle delivery job', go: deliverStart, r: 2 });
  if (DELIV) L.push({ p: [DELIV.x, 0, 94.6], label: `📦 Deliver to no. ${DELIV.n}`, go: deliverDone, r: 2 });
  if (FLOWER) { L.push({ p: HSPOT.jansen, label: '💐 Give flowers', go: () => giveFlowers('jansen', [HSPOT.jansen[0], 2.8, 95.4]), r: 2.2 }); L.push({ p: HSPOT.school, label: '💐 Give flowers', go: () => giveFlowers('lotte', [HSPOT.school[0], 3.2, HSPOT.school[2]]), r: 2.6 }); }
  for (const f of FANSX) if (f.on) L.push({ p: [f.x, 0, f.z], label: '✍️ Sign an autograph', go: () => signFan(f), r: 1.8 });
  if (DOG.follow) L.push({ p: [DOG.x, 0, DOG.z], label: '🐶 Biscuit: sit and wait here', go: () => { DOG.follow = false; DOG.waitT = 5; SND.bark(); say('Biscuit sits down and waits for you. 🐶', [DOG.x, 1.6, DOG.z], 2.2); hint('🐶 Walk back to Biscuit when you want him to come along again', 3.5); }, r: 3 });
}
function hoodMarks(poolEl, place) {
  const near = (p, d = 34) => Math.hypot(p[0] - PLY.x, p[2] - PLY.z) < d;
  const M = [[HSPOT.board, '📋 Missions', 'doel'], [HSPOT.school, '🏫 Miss Lotte'], [HSPOT.barber, '💇 Hair Hero'], [HSPOT.paint, '🎨 Paint Pot'], [HSPOT.fries, '🍟 Fox Fries'], [[29, 0, 61], '⚽ Panna cage'], [HSPOT.skate, '🛹 Skate park'], [HSPOT.run, '🔢 Number run'], [[-41, 0, 61], '🎠 Playground'], [HSPOT.deliver, '📦 Deliveries'], [[-19, 0, 63], '🍌 Market']];
  for (const [p, t, c] of M) if (near(p) && Math.hypot(p[0] - PLY.x, p[2] - PLY.z) > 2.5) place(poolEl(`<b>${t}</b>`, c), add(p, [0, 2.6, 0]));
  if (DELIV) place(poolEl(`<b>📦 No. ${DELIV.n}</b>`, 'doel'), [DELIV.x, 3.2, 95.5]);
  if (S.q && S.q.list.some(q => q.t === 'dog')) { place(poolEl('<b>🐶 Mrs. Jansen</b>', 'doel'), [HSPOT.jansen[0], 3.2, 95.4]); if (DOG.lost && near([DOG.x, 0, DOG.z], 20)) place(poolEl('<b>🐶 Biscuit!</b>', 'doel'), [DOG.x, 1.6, DOG.z]); }
  for (const f of FANSX) if (f.on && near([f.x, 0, f.z], 30)) place(poolEl('<span class="e">✍️</span><b>Fan</b>', 'vriend'), [f.x, 2.5, f.z]);
  if (RUN) for (const r of RUN.rings) if (!r.got && near([r.x, 0, r.z], 45)) place(poolEl(`<b>${r.n}</b>`, r.n === RUN.seq[RUN.k] ? 'doel' : ''), [r.x, 2.3, r.z]);
}

/* ---------- every frame ---------- */
let hoodZone = 0;
function hoodTick(dt) {
  if (ROOM) return; questInit(); if (!hoodTick.init) { hoodTick.init = 1; if (S.q.list.some(q => q.t === 'dog')) dogLose(); }
  carTick(dt);
  for (const w of WALKERS) { const near = Math.hypot(PLY.x - w.x, PLY.z - w.z) < 3; if (!near) { w.s += w.sp * dt; w.ph += dt * 7; } w.wave = near ? w.wave + dt : 0;
    const p = pathAt(w.path, w.s); w.x = p[0]; w.z = p[1]; w.yaw = near ? Math.atan2(PLY.x - w.x, PLY.z - w.z) : p[2];
    if (near && w.wave < dt * 1.5 && Math.random() < .5) say(pick(['Hi! 👋', 'Good luck on Saturday! ⚽', 'Hey, aren\'t you that football star?', 'Lovely day in Hove!', 'Nice kit!']), [w.x, 2.8, w.z], 1.8); }
  // fans
  const nf = fanCount(); FANSX.forEach((f, i) => { f.happy -= dt; if (!f.on && i < nf) { f.cd -= dt; if (f.cd <= 0) { const sp = FAN_SPOTS[(i * 5 + Math.floor(time / 30)) % FAN_SPOTS.length]; f.x = sp[0]; f.z = sp[1]; f.on = true; } } if (i >= nf) f.on = false; });
  if (SWING) swingTick(dt);
  if (RUN) runTick(dt);
  // the cage has a (invisible) net on top, so the ball can't fly out; during a duel the door is closed too
  { const b = CAGEBALL, inside = b.p[0] > 20.6 && b.p[0] < 37.4 && b.p[2] > 53.6 && b.p[2] < 68.4;
    if (inside && b.p[1] > 3) { b.p[1] = 3; b.v[1] = -Math.abs(b.v[1]) * .5; }
    if (PANNA && b.p[0] > 26.6 && b.p[0] < 31.4 && b.p[2] < 54.35 && b.p[2] > 52.5) { b.p[2] = 54.35; b.v[2] = Math.abs(b.v[2]) * .6; }
    if (!inside && !b.inNet) { b.outT = (b.outT || 0) + dt; if (b.outT > (PANNA ? 1 : 25)) { b.outT = 0; b.p = b.home.slice(); b.v = [0, 0, 0]; } } else b.outT = 0; }
  if (PANNA) pannaTick(dt); else { const pe = NPC.pete; pe.x = lerp(pe.x, 33, 1 - Math.exp(-dt)); pe.z = lerp(pe.z, 61, 1 - Math.exp(-dt)); pe.anim = 'keepy'; pe.yaw = Math.atan2(PLY.x - pe.x, PLY.z - pe.z); }
  // lost golden balls
  for (let i = 0; i < LOST.length; i++) { if (S.lost.includes(i)) continue; const [x, z] = LOST[i]; if (Math.hypot(PLY.x - x, PLY.z - z) < 1.3 && PLY.h < 1.5) { S.lost.push(i); SND.win(); burst([x, 1, z], 30, [1.6, 1.4, .3]);
      const c = 5 * club().mult; banner('🟡 Golden ball found!', `${S.lost.length} of ${LOST.length} · +${c} coins`, 2400); gain(c, 0, null); questHit('balls'); if (S.lost.length >= LOST.length) stick('goldballs'); save(); } }
  // skate park ramps
  SKATE.cd -= dt;
  if (!S.ride && !PLY.air && SKATE.cd <= 0 && PLY.mv > .55) { const ramps = [[45, 58, 0], [50, 74, Math.PI]]; let jump = false;
    for (const [x, z, ry] of ramps) { const fz = Math.cos(ry); if (Math.abs(PLY.x - x) < 1.5 && (PLY.z - z) * fz > .6 && (PLY.z - z) * fz < 1.6 && PLY.vel[1] * fz > 3) jump = true; }
    if (PLY.x > 53.4 && PLY.z > 54 && PLY.z < 78 && PLY.vel[0] > 3) jump = true;
    if (jump) { PLY.vh = 12.5; PLY.air = true; PLY.flip = 1; SKATE.cd = 1.2; SND.boing(); say(pick(['RADICAL! 🛹', 'Backflip!', 'Air time!', 'Woohoo!']), 'me', 1.2); questHit('skate'); stick('skate'); } }
  // the fountain: jump in and you get soaked
  if (Math.hypot(PLY.x + 8, PLY.z - 62) < 3 && PLY.h < .8 && PLY.vh < 0 && PLY.air) { PLY.wet = 3; SND.splash(); burst([PLY.x, .6, PLY.z], 20, [.6, 1, 1.5]); say(pick(['SPLASH! 💦', 'Fountain bath!', 'Oops, wet socks!']), 'me', 1.6); }
  if (PLY.power > 0) { PLY.power -= dt; if (PLY.mv > .3 && Math.random() < dt * 14) confetti.push({ p: [PLY.x, .3, PLY.z], v: [(Math.random() - .5) * 2, 2 + Math.random() * 2, (Math.random() - .5) * 2], t: .8, c: [1.6, .6 + Math.random() * .5, .2], r: 0 }); }
  // Biscuit the dog
  DOG.hop = Math.max(0, DOG.hop - dt * 1.5);
  if (DOG.lost && !DOG.follow) { DOG.ph += dt * 3; DOG.waitT = (DOG.waitT || 0) - dt; if (DOG.waitT <= 0 && Math.hypot(PLY.x - DOG.x, PLY.z - DOG.z) < 2.2) { DOG.follow = true; SND.bark(); DOG.hop = 1; say('Woof woof! 🐶 (Biscuit wants to go home)', [DOG.x, 1.6, DOG.z], 2.4); hint('🐶 Bring Biscuit to Mrs. Jansen, house number 8 on South Road', 4); } }
  if (DOG.follow) { // Biscuit walks on the other side than your own pet, and they never stand on top of each other
    const tx = PLY.x - Math.sin(PLY.yaw) * 1.9 - Math.cos(PLY.yaw) * 1.1, tz = PLY.z - Math.cos(PLY.yaw) * 1.9 + Math.sin(PLY.yaw) * 1.1, d = Math.hypot(tx - DOG.x, tz - DOG.z);
    if (d > 30) { DOG.x = tx; DOG.z = tz; } const sp = d > .4 ? Math.min(d * 3, 12) : 0; if (sp) { DOG.x += (tx - DOG.x) / d * sp * dt; DOG.z += (tz - DOG.z) / d * sp * dt; DOG.yaw += angDiff(Math.atan2(tx - DOG.x, tz - DOG.z), DOG.yaw) * Math.min(1, dt * 8); DOG.ph += dt * sp * 2.2; }
    if (S.pet && S.pet !== 'parrot') { const dx = DOG.x - PET.x, dz = DOG.z - PET.z, l = Math.hypot(dx, dz); if (l < 1.1) { const k = (1.1 - l) / 2 / (l || 1), ux = l ? dx : 1, uz = l ? dz : 0; DOG.x += ux * k; DOG.z += uz * k; PET.x -= ux * k; PET.z -= uz * k; } }
    [DOG.x, DOG.z] = pushOut(DOG.x, DOG.z, .3, 0);
    if (Math.hypot(DOG.x - HSPOT.jansen[0], DOG.z - 95.4) < 3) { DOG.follow = false; DOG.lost = false; DOG.x = HSPOT.jansen[0] + 1; DOG.z = 95.2; SND.bark(); say('Mrs. Jansen: BISCUIT! Oh thank you, thank you! 🥰', [HSPOT.jansen[0], 2.8, 95.4], 3); questHit('dog'); stick('biscuit'); } }
  else if (!DOG.lost) { DOG.ph += dt; DOG.x = HSPOT.jansen[0] + 1 + Math.sin(time * .5) * .6; DOG.z = 95.1; DOG.yaw = Math.sin(time * .5) > 0 ? Math.PI / 2 : -Math.PI / 2; }
  // walking into the neighbourhood: the mission card shows a mission
  const z = PLY.z > 40 ? 1 : 0; if (z !== hoodZone) { hoodZone = z; missionCard(); if (z && !S.hoodSeen) { S.hoodSeen = 1; save(); setTimeout(() => { banner('🏘️ Welcome to the neighbourhood!', 'Missions, a panna cage, a skate park and more', 3000); }, 300); } }
}

/* ---------- drawing ---------- */
// only draw people and cars that are near and in front of the camera
function vis(x, z, R = 50) { const dx = x - camE[0], dz = z - camE[2]; if (dx * dx + dz * dz > R * R) return false; const fx = camA[0] - camE[0], fz = camA[2] - camE[2]; return dx * fx + dz * fz > -6 * Math.hypot(fx, fz); }
function drawHood() {
  E.draw(hoodGroundM, T(), { noShadow: true }); E.draw(schoolM, T(), OL); E.draw(marketM, T(), OL); E.draw(shopsM, T(), OL); E.draw(cageM, T(), OL); E.draw(housesM, T(), OL); E.draw(streetM, T(), OL); E.draw(bedM, T(), OL);
  if (signsReady) for (const s of HSIGNS) E.draw(QUADM, s.M, { tex: s.tex, noShadow: true });
  // the school clock shows the real time (a little clock lesson!)
  { const d = new Date(), hr = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * TAU, mn = d.getMinutes() / 60 * TAU; E.draw(clockHandM, T(-60, 9.2, 71.82, 0, 0, -hr, 1.2, .62, 1), OL); E.draw(clockHandM, T(-60, 9.2, 71.8, 0, 0, -mn, .8, .95, 1), OL); }
  // swings, see-saw
  for (const [i, x] of [[0, -42.5], [1, -39.5]]) { const on = SWING && SWING.i === i, a = on ? Math.sin(SWING.t * 2.4) * Math.min(1, SWING.t * .4) * .9 : Math.sin(time * 1.3 + i) * .06; E.draw(swingSeatM, T(x, 3, 57, -a, 0, 0), OL); }
  { const a = SWING && SWING.i === 2 ? Math.sin(SWING.t * 3) * .3 : Math.sin(time * .8) * .25; E.draw(seesawM, T(-39, .55, 66, 0, 0, a), OL);
    if (!(SWING && SWING.i === 2)) {} else drawKid({ huid: 3, haar: 'vlechten', hk: 0, g: 1, kit: 'npc_yel' }, { M: T(-39 - 1.8 * Math.cos(a), .45 - Math.sin(a) * 1.8, 66, 0, Math.PI / 2, 0, 1.05), t: time, anim: 'zit', name: '', num: '' }); }
  E.draw(barberPoleM, T(-14.9, 2.4, 73.7, 0, time * 2, 0), OL);
  // cage goals
  E.draw(miniGoalM, T(36.2, 0, 61, 0, 0, 0, .95), OL); E.draw(miniGoalM, T(21.8, 0, 61, 0, Math.PI, 0, .95), OL);
  // fountain water
  for (let k = 0; k < 14; k++) { const u = (time * .9 + k / 14) % 1, a = k / 14 * TAU + time * .3, r = .4 + u * 1.9; E.draw(SPH_STEAM, T(-8 + Math.cos(a) * r, 3 + Math.sin(u * Math.PI) * 1.1 - u * 2.3, 62 + Math.sin(a) * r, 0, 0, 0, .12 + u * .06), { tint: [.6, .85, 1.5], alpha: .75, noShadow: true }); }
  // traffic lights: green for the cars, red when you are close to the crossing
  for (const [x, z] of LIGHTS) { const near = Math.hypot(PLY.x - x, PLY.z - z) < 7, c = near ? 0 : Math.floor(time / 4) % 3 === 2 ? 1 : 2;
    [[1.6, .3, .3], [1.6, 1.3, .3], [.3, 1.6, .5]].forEach((col, i) => E.draw(lampM, T(x, 3.8 - i * .38, z - .2, 0, 0, 0, 1.1), { tint: i === c ? col : [.25, .25, .28], noShadow: true })); }
  // bunting in the club colours (from Scheldt City on there is much more of it)
  const cc = clubRGB(); E.draw(buntAM, T(), { tint: cc, noShadow: true }); E.draw(buntBM, T(), { tint: S.club >= 3 ? [1.6, 1.4, .4] : [1.5, 1.5, 1.5], noShadow: true });
  // cars and the bus
  for (const c of CARS) { if (!vis(c.x, c.z, 110)) continue; E.draw(c.bus ? busM : carM, T(c.x, 0, c.z, 0, c.yaw, 0), c.bus ? OL : { ...OL, tint: CARCOL[c.col] });
    if (c.bus && signsReady) E.draw(QUADM, X(T(c.x, 0, c.z, 0, c.yaw, 0), T(0, 2.95, 4.55, 0, 0, 0, 1.5, .28, 1)), { tex: rtex('busSign', () => textTex(['HOVE · STADIUM'], { bg: '#1d1f2a', c: '#ffcc1f', w: 512, h: 96, fs: 60 })), noShadow: true }); }
  // people
  for (const w of WALKERS) { if (!vis(w.x, w.z, 55)) continue; drawKid(w.look, { M: T(w.x, 0, w.z, 0, w.yaw, 0, w.sc), t: time + w.s, anim: w.wave > 0 && w.wave < 2.5 ? 'zwaai' : w.wave > 0 ? 'sta' : 'loop', ph: w.ph, name: '', num: '' }); }
  for (const f of FANSX) { if (!(f.on || f.happy > 0) || !vis(f.x, f.z, 55)) continue; const look = { ...f.look, kit: CLUBS[S.club].kit };
    drawKid(look, { M: T(f.x, 0, f.z, 0, Math.atan2(PLY.x - f.x, PLY.z - f.z), 0, 1), t: time + f.i, anim: f.happy > 0 ? 'juich' : Math.hypot(PLY.x - f.x, PLY.z - f.z) < 9 ? 'zwaai' : 'sta', name: '', num: '' }); }
  if (vis(HSPOT.school[0], HSPOT.school[2], 60)) drawKid({ huid: 1, haar: 'lang', hk: 3, g: 1, acc: 'bril', kit: 'npc_teach' }, { M: T(HSPOT.school[0], 0, HSPOT.school[2], 0, Math.atan2(PLY.x - HSPOT.school[0], PLY.z - HSPOT.school[2]), 0, 1.34), t: time + 2, anim: Math.hypot(PLY.x - HSPOT.school[0], PLY.z - HSPOT.school[2]) < 7 ? 'zwaai' : 'sta', name: 'LOTTE', num: '' });
  { const pe = NPC.pete; if (vis(pe.x, pe.z, 60)) { drawKid({ huid: 3, haar: 'pet', hk: 0, kit: 'npc_pete' }, { M: T(pe.x, 0, pe.z, 0, pe.yaw, 0, 1.12), t: time, anim: pe.kick > 0 ? 'kick' : pe.anim, ph: pe.ph, k: pe.kick > 0 ? 1 - pe.kick * 2 : 0, name: 'PETE', num: 10 });
      if (!PANNA) E.draw(ballM, T(pe.x + Math.sin(pe.yaw) * .4, .35 + Math.abs(Math.sin(time * 4.5)) * .9, pe.z + Math.cos(pe.yaw) * .4, time * 5, 0, 0, BR), OL); } }
  if (vis(HSPOT.jansen[0], 95.4, 60)) drawKid({ huid: 0, haar: 'knot', hk: 4, g: 1, acc: 'bril', kit: 'npc_gran' }, { M: T(HSPOT.jansen[0], 0, 95.4, 0, Math.atan2(PLY.x - HSPOT.jansen[0], PLY.z - 95.4), 0, 1.28), t: time + 5, anim: DOG.lost ? 'think' : 'zwaai', name: '', num: '' });
  if (vis(DOG.x, DOG.z, 60)) { const hop = DOG.hop > 0 ? Math.abs(Math.sin(DOG.hop * 12)) * .4 : Math.abs(Math.sin(DOG.ph)) * .06, M = T(DOG.x, hop, DOG.z, 0, DOG.yaw, 0, 1.15); E.draw(petM.dog, M, { ...OL, tint: [1.45, 1.35, 1.2] }); E.draw(tailM, X(M, T(0, .45, -.32, -.8, 0, Math.sin(time * 18) * .6)), { ...OL, tint: [1.45, 1.35, 1.2] }); }
  // lost golden balls
  for (let i = 0; i < LOST.length; i++) { if (S.lost && S.lost.includes(i)) continue; const [x, z] = LOST[i]; if (!vis(x, z, 60)) continue; E.draw(ballM, T(x, .35 + Math.sin(time * 2 + i) * .12, z, 0, time * 1.2 + i, 0, .3), { ...OL, tint: [1.7, 1.3, .3] });
    E.draw(ringM, T(x, .03, z, 0, time, 0, .6 + Math.sin(time * 3 + i) * .06), { tint: [1.6, 1.4, .3], noShadow: true }); }
  // number run rings
  if (RUN) for (const r of RUN.rings) { if (r.got) continue; const nx = r.n === RUN.seq[RUN.k]; E.draw(ringM, T(r.x, 1.4, r.z, Math.PI / 2, time * .5, 0, 1.4 + (nx ? Math.sin(time * 6) * .08 : 0)), { tint: nx ? [1.6, 1.4, .3] : [.5, .8, 1.6], noShadow: true }); }
  // things that grow with your club: billboard (Royal Diamonds), golden statue (London Lightning)
  if (S.club >= 2) { E.draw(billboardM, T(), OL); if (signsReady) { const k = 'bb' + S.club + S.name + S.num; E.draw(QUADM, T(44, 6.2, 37.17, 0, 0, 0, 9, 3.6, 1), { tex: rtex(k, () => textTex([`⭐ ${S.name} #${S.num} ⭐`, `the star of ${club().name}!`], { bg: club().col, c: club().col === '#ffcc1f' || club().col === '#f2b51b' ? '#13203d' : '#ffffff', c2: '#ffe14d', w: 1024, h: 384, fs: 150 })), noShadow: true });
      E.draw(QUADM, T(44, 6.2, 36.83, 0, Math.PI, 0, 9, 3.6, 1), { tex: rtex(k, () => null), noShadow: true }); } }
  if (S.club >= 4) { E.draw(pedestalM, T(), OL); drawKid(myLook(), { M: T(15, 1.8, -7, 0, Math.PI, 0, 1.5), t: 0, anim: 'juich', name: S.name, num: S.num, opt: { ...OL, tint: [1.7, 1.3, .45] } }); }
  // photographers at the stadium entrance from Atlético Sol on
  if (S.club >= 3) for (let k = 0; k < 3; k++) { const x = -7 + k * 1.6, z = -5.4; if (!vis(x, z, 50)) continue; drawKid({ huid: k + 1, haar: 'kort', hk: k, kit: 'npc_blue' }, { M: T(x, 0, z, 0, Math.atan2(PLY.x - x, PLY.z - z), 0, 1.3), t: time + k, anim: 'sta', name: '', num: '' });
    if (Math.hypot(PLY.x - x, PLY.z - z) < 9 && (time * 2 + k * .7) % 2 < .12) E.draw(SPH_STEAM, T(x, 2.1, z, 0, 0, 0, .35), { tint: [2, 2, 2], noShadow: true }); }
}
const boxHeldM = mk(b => { box(b, 0, 0, 0, .55, .22, .4, '#ff9fc4', 6); box(b, 0, .12, 0, .57, .03, .1, '#ffffff', 6); box(b, 0, .12, 0, .1, .03, .42, '#ffffff', 6); });
const friesHeldM = mk(b => { b.add(G.cyl(.06, .12, .28, 10), T(0, 0, 0), '#e3262b', 6); for (let j = 0; j < 6; j++) box(b, Math.sin(j * 2) * .05, .17, Math.cos(j * 2) * .04, .03, .2, .03, '#ffd21f', 6, j); });
const flowersHeldM = mk(b => { b.add(G.cyl(.03, .08, .3, 8), T(0, 0, 0), '#3a6ea5', 6); for (let k = 0; k < 5; k++) { const a = k * 1.25; cylAt(b, Math.cos(a) * .05, .2, Math.sin(a) * .05, .01, .25, '#3f9a3c', 6, 4); sphAt(b, Math.cos(a) * .08, .34, Math.sin(a) * .08, .06, ['#ff5fa8', '#ffcc1f', '#e3262b', '#ffffff', '#7a4fd0'][k], 6); } });
LOWBOX = false;
