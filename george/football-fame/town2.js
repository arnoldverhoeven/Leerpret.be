'use strict';
/* The neighbourhood behind the shops: Park Road and South Road with three side streets, Hove Primary School with a
   playground, the market square (fountain, market stalls, Hair Hero, Paint Pot, Fox Fries and the mission board), the
   panna cage, the skate park, a row of houses with numbers, cars and a bus that stop for you, people walking around,
   fans who want your autograph, lost golden balls, and missions that keep changing. */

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
function buildHoodGround(D) {
  const r = rng(44), G1 = heap(b => {
    for (const z of [PR_Z, SR_Z]) { strip(b, -84, z, 84, z, 7, .031, '#5c606c', MT.street); for (const s of [-1, 1]) { plate(b, -80, Math.min(z + s * 3.6, z + s * 5.6), 80, Math.max(z + s * 3.6, z + s * 5.6), .06, PAVE, MT.paving); for (let x = -78; x < 80; x += 12) if (!LANES.some(l => Math.abs(x + 6 - l) < 9 && s * (z === SR_Z ? 1 : 0) !== 1)) box(b, x + 6, .02, z + s * 3.56, 12, .15, .16, CURB, MT.stone, 0, .03); } }
    for (const x of LANES) { strip(b, x, 4, x, SR_Z - 3.4, 7, .033, '#5c606c', MT.street); for (const [z0, z1] of [[7, 40.6], [51.6, 82.6]]) for (const s of [-1, 1]) { plate(b, Math.min(x + s * 3.6, x + s * 5.6), z0, Math.max(x + s * 3.6, x + s * 5.6), z1, .062, PAVE, MT.paving); box(b, x + s * 3.56, .02, (z0 + z1) / 2, .16, .15, z1 - z0 - 1, CURB, MT.stone, 0, .03); }
      for (const z of [PR_Z, SR_Z]) plate(b, x - 3.4, z - 3.4, x + 3.4, z + 3.4, .037, '#5c606c', MT.street, 1); plate(b, x - 3.4, 3.2, x + 3.4, 4.2, .035, '#5c606c', MT.street, 1);
      for (const z of [PR_Z - 4.6, PR_Z + 4.6, SR_Z - 4.6, 6]) for (let k = -3; k <= 3; k++) paint_(b, x + k * .95, z, .52, 2, .05); }
    for (const x of [-8, 30]) for (let k = -3; k <= 3; k++) paint_(b, x, PR_Z + k * .95, 3, .52, .052);
    // the market square: red clinkers, bands of pale stone, a round carpet around the fountain
    plate(b, -24.5, 51.6, 8.5, 82.5, .066, '#c98a6c', MT.paving, 1); for (const x of [-24.1, -8, 8.1]) plate(b, x - .4, 51.6, x + .4, 82.5, .07, '#e6d7ba', MT.paving, 2); for (const z of [52, 67, 73.4]) plate(b, -24.5, z - .4, 8.5, z + .4, .071, '#e6d7ba', MT.paving, 2);
    for (const [r0, r1, c, ex] of [[3.3, 5.6, '#e6d7ba', 2], [5.6, 6.2, '#8d6a5a', 3], [6.2, 7.2, '#c98a6c', 3]]) for (let k = 0; k < 44; k++) { const c0 = hx(c), q = [[k, r0], [k, r1], [k + 1, r1], [k + 1, r0]].map(([a, R]) => b.vert(-8 + Math.cos(a / 44 * TAU) * R, .075, 62 + Math.sin(a / 44 * TAU) * R, 0, 1, 0, c0[0], c0[1], c0[2], 255, MT.paving, 0, 0, ex, 0, 0)); b.I.push(q[0], q[1], q[2], q[0], q[2], q[3]); fixUp(b, 6); }
    // school yard, playground with soft rubber, hopscotch, circles, a painted snake with numbers
    plate(b, -72.5, 52.6, -47.4, 71.6, .064, '#a9adb8', MT.paving); plate(b, -46.2, 53, -36.4, 70, .064, '#d9694a', MT.rubber); for (const [x, z, R, c] of [[-41, 57, 2.6, '#f2b84a'], [-39, 66, 2.2, '#4f9fe0'], [-44.4, 62.4, 1.9, '#6cc45a']]) b.add(G.disc(34), T(x, .069, z, 0, 0, 0, R), c, MT.rubber);
    [[0, 0], [0, 1.1], [-.55, 2.2], [.55, 2.2], [0, 3.3], [-.55, 4.4], [.55, 4.4], [0, 5.5]].forEach(([dx, dz], k) => { paint_(b, -66 + dx, 55.5 + dz, 1.06, 1.06, .072); paint_(b, -66 + dx, 55.5 + dz, .94, .94, .076, ['#ffcc1f', '#4f9fe0', '#ff7fb0', '#5cc46a', '#ff8a3a', '#9a6fe0', '#ff5a5a', '#4fd8c8'][k]); });
    b.add(G.ring(2.32, 2.44, 40), T(-55, .072, 62), '#ffffff', MT.paint); paint_(b, -55, 62, .12, 9, .072); paint_(b, -55, 62, 9, .12, .073); for (let k = 0; k < 10; k++) b.add(G.disc(20), T(-61.5 + k * .9, .074, 68.6 + Math.sin(k * .9) * .7, 0, 0, 0, .5), k % 2 ? '#6cc45a' : '#ffcc1f', MT.paint);
    // cage: artificial turf with lines; skate park: smooth concrete
    plate(b, 21, 54, 37, 68, .066, '#3fa34d', MT.turf); paint_(b, 29, 61, .1, 14, .072); b.add(G.ring(1.76, 1.86, 34), T(29, .073, 61), '#ffffff', MT.paint); for (const s of [-1, 1]) { b.add(G.lathe([[2.5, 0], [2.4, 0]], 20, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, true), T(29 + s * 8, .073, 61), '#ffffff', MT.paint); }
    plate(b, 40, 52, 57.2, 80, .064, '#c3c6cf', MT.conc); for (const [x, z, w, d, c] of [[44, 54.5, 3, .5, '#ffcc1f'], [50, 79, 3, .5, '#4fd8c8']]) paint_(b, x, z, w, d, .07, c);
    // little paths and lawns of the gardens, a path to every front door
    for (const h of HOUSES) { plate(b, h.x - .75, 93.6, h.x + .75, 95.9, .064, '#d8c3a0', MT.paving, 2); }
    plate(b, 38.6, 51.6, 57.4, 52, .06, PAVE, MT.paving);
  });
  for (const m of E.cells(G1, 34, 'street')) { m.noSh = 1; D.add(m); }
  // drains, manhole covers, a parking place with lines
  for (const [x, z] of [[-31.4, 20], [15.3, 66], [-20, 44], [40, 47.2], [60.8, 30], [-52, 86.8], [20, 89.2], [-18, 1.6], [34, -1.4]]) { const b = D.b(x, z); b.add(G.puck(.42, .03, .01, 24), T(x, .05, z), '#6d7384', MT.metal); for (let k = -2; k <= 2; k++) b.add(G.box(.6 - Math.abs(k) * .1, .02, .05), T(x, .068, z + k * .13), '#565c6c', MT.metal); }
}

/* ---------- Hove Primary School and the playground ---------- */
function buildSchool(D, SG) {
  const cx = -60, z0 = 72, b = D.b(cx, 77), W = '#fff8ec', C = '#e8a45c', M = T(cx, 0, z0, 0, Math.PI, 0), B = (w, h, d, x, y, z, c, m = MT.paint, o) => b.add(Math.max(w, h, d) > 1.6 && Math.min(w, h, d) > .1 ? G.rbox(w, h, d, .04, 1) : G.box(w, h, d), X(M, T(x, y, z)), c, m, o);
  B(22, 7, 10, 0, 3.5, -5, C, MT.brick); B(22.3, .6, 10.3, 0, .3, -5, '#8d8a84', MT.stone); B(22.2, .3, .3, 0, 3.75, .05, W, MT.gloss); B(22.5, .34, 10.5, 0, 7.1, -5, W, MT.gloss); for (const s of [-1, 1]) b.add(G.rbox(23, .24, 6.3, .05, 1), X(M, T(0, 8.5, -5 + s * 2.75, s * .5, 0, 0)), '#b84a34', MT.roof); for (const s of [-1, 1]) b.add(G.slab([[-5.1, 0], [5.1, 0], [0, 2.8]], .3, .02, [0, 1]), X(M, T(s * 10.95, 7.2, -5, 0, Math.PI / 2, 0)), C, MT.brick); B(23, .24, .4, 0, 9.95, -5, '#8a3626', MT.roof);
  for (const f of [0, 1]) for (let i = -4; i <= 4; i++) { if (f === 0 && !i) continue; const x = -i * 2.3, y = 2.05 + f * 3.3, k = (i + f) % 3 === 0; B(1.8, 2.05, .12, x, y, .03, W, MT.gloss); B(1.54, 1.8, .08, x, y, .07, '#8fd4ff', MT.pane, { x: 20 + (i + 4) * 23 + f * 11 }); B(.07, 1.8, .1, x, y, .09, W, MT.gloss); B(1.54, .07, .1, x, y + .3, .09, W, MT.gloss); B(2, .12, .34, x, y - 1.06, .14, W, MT.gloss); if (k) { const c = ['#ffcc1f', '#ff8ab6', '#7fd3f7', '#c8f03c'][(i + 8) & 3]; B(.46, .56, .02, x + .36, y - .3, .13, '#ffffff'); b.add(SPHt, X(M, T(x + .36, y - .22, .145, 0, 0, 0, .13, .13, .01)), c, MT.paint); B(.05, .2, .02, x + .36, y - .42, .145, '#5cc46a'); } else if (f === 0) for (let j = 0; j < 4; j++) b.add(SPHt, X(M, T(x - .6 + j * .4, y - .92, .2, 0, 0, 0, .14)), ['#ff4a6a', '#ffd21f', '#ffffff', '#b46bff'][j], MT.soft); }
  // the door: steps, blue doors with round windows, a red roof on posts
  B(3, 3.2, .16, 0, 1.6, .03, W, MT.gloss); for (const s of [-1, 1]) { B(1.2, 2.7, .12, s * .63, 1.4, .1, '#2f6fe0', MT.gloss); b.add(G.puck(.3, .06, .02, 22), X(M, T(s * .63, 1.95, .17, Math.PI / 2)), '#ffe6a8', MT.pane, { x: 200 }); b.add(G.torus(.3, .035, 0, TAU, 22, 6), X(M, T(s * .63, 1.95, .19)), W, MT.gloss); b.add(G.capsule(.03, .36, 7, 3), X(M, T(s * .14, 1.2, .2)), '#ffc51f', MT.metal); tubeAt(b, [cx + s * 1.75, 0, z0 - 1.5], [cx + s * 1.75, 3, z0 - 1.5], .08, W); ST.planter(b, T(cx + s * 2.5, 0, z0 - .8), '#4f9fe0', s + 2); } b.add(G.rbox(4, .16, 1.9, .05, 1), T(cx, 3.12, z0 - .85, .12, 0, 0), '#e3262b', MT.gloss); for (let k = 0; k < 2; k++) B(3.6 - k * .5, .16, 1.5 - k * .5, 0, .08 + k * .16, .7 - k * .2, '#c9c4ba', MT.stone); SHOPLAMP.push([cx, 2.7, z0 - 1.6]);
  // clock tower with a bell
  B(4, 4.6, 4, 0, 9.9, -4.4, C, MT.brick); B(4.4, .26, 4.4, 0, 12.2, -4.4, W, MT.gloss); for (const [x, z] of [[-1.7, -6.1], [1.7, -6.1], [-1.7, -2.7], [1.7, -2.7]]) B(.3, 1.8, .3, x, 13.2, z, W, MT.gloss); b.add(G.lathe([[.62, 0], [.56, .14], [.36, .66], [.2, .8], [0, .82]], 18), X(M, T(0, 12.75, -4.4)), '#ffc51f', MT.metal); b.add(G.cyl(3.5, .05, 2.9, 4), X(M, T(0, 15.5, -4.4, 0, Math.PI / 4, 0)), '#b84a34', MT.roof); cylAt(b, cx, 17.6, z0 + 4.4, .04, 1.5, '#ffc51f', MT.metal, 6);
  b.add(G.puck(1.32, .16, .05, 34), X(M, T(0, 9.2 + .4, -2.36, Math.PI / 2)), W, MT.gloss); b.add(G.torus(1.32, .1, 0, TAU, 34, 7), X(M, T(0, 9.6, -2.3)), '#2a3550', MT.gloss); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.add(G.box(k % 3 ? .06 : .13, k % 3 ? .16 : .28, .04), X(M, T(Math.sin(a) * 1.08, 9.6 + Math.cos(a) * 1.08, -2.26, 0, 0, -a)), '#2a3550', MT.paint); }
  SG.text(['HOVE PRIMARY', 'school'], T(cx, 6.72, z0 - .24, 0, Math.PI, 0), 6.6, 1.36, { bg: '#2f6fe0', c: '#ffffff', c2: '#ffe14d', h: 160, fs: 84 });
  // yard: fence with coloured pencils, gate, basketball, benches, a bike shed, a tree with a bench around it
  const PC_ = ['#e3262b', '#ffcc1f', '#4f9fe0', '#5cc46a', '#ff8a3a', '#9a6fe0'], fence = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .42), a = Math.atan2(bz - az, bx - ax), q = D.b((ax + bx) / 2, (az + bz) / 2); for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), c = PC_[k % 6]; q.add(G.cyl(.075, .075, .95, 6), T(x, .5, z), c, MT.gloss); q.add(G.cyl(.075, .02, .18, 6), T(x, 1.06, z), '#f0cfa0', MT.wood); q.add(G.cyl(.025, .004, .06, 5), T(x, 1.17, z), c, MT.paint); } for (const y of [.25, .75]) q.add(G.rbox(l, .07, .05, .02, 1), T((ax + bx) / 2, y, (az + bz) / 2 + .08, 0, -a, 0), '#ffffff', MT.gloss); };
  fence(-72.5, 52.6, -63.2, 52.6); fence(-56.8, 52.6, -46.4, 52.6); fence(-72.5, 52.8, -72.5, 71.5); { const q = D.b(cx, 52.6); for (const x of [-63, -57]) { box(q, x, 1.2, 52.6, .42, 2.4, .42, '#e8a45c', MT.brick); box(q, x, 2.45, 52.6, .56, .12, .56, W, MT.gloss); q.add(SPHm, T(x, 2.72, 52.6, 0, 0, 0, .24), '#ffcc1f', MT.gloss); } PIPE(q, [[-63, 2.5, 52.6], [-62, 3.15, 52.6], [cx, 3.45, 52.6], [-58, 3.15, 52.6], [-57, 2.5, 52.6]], .08, '#2f6fe0', MT.gloss); }
  { const q = D.b(-71, 64); tubeAt(q, [-71.6, 0, 64], [-71.6, 3.2, 64], .1, '#5b657e', MT.metal); tubeAt(q, [-71.6, 3, 64], [-71.05, 3.3, 64], .07, '#5b657e', MT.metal); box(q, -71, 3.35, 64, .1, 1.15, 1.7, '#ffffff', MT.gloss); box(q, -70.94, 3.2, 64, .03, .5, .62, '#e3262b', MT.paint); q.add(G.torus(.27, .03, 0, TAU, 20, 6), T(-70.62, 3, 64, Math.PI / 2), '#ff7a1a', MT.gloss); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; tubeAt(q, [-70.62 + Math.cos(a) * .27, 3, 64 + Math.sin(a) * .27], [-70.62 + Math.cos(a + .6) * .15, 2.55, 64 + Math.sin(a + .6) * .15], .012, '#ffffff', MT.soft, 3); } }
  { const q = D.b(-51, 70.5); tubeAt(q, [-51, 0, 70.5], [-51, 8, 70.5], .07, '#e8ecf4', MT.metal); q.add(SPHt, T(-51, 8.05, 70.5, 0, 0, 0, .12), '#ffc51f', MT.metal); ['#1d1f2a', '#ffcc1f', '#e3262b'].forEach((c, k) => q.add(G.sheet((u, v) => [(k + u) * .72, v * 1.35, 0], 4, 3, .02), T(-51, 6.5, 70.5, 0, .3, 0), c, MT.cloth, { s: .5, uv: [1 / 3, 1, k / 3, 0] })); }
  for (const x of [-67, -53]) ST.bench(D.b(x, 70), T(x, 0, 70, 0, Math.PI, 0)); for (let k = 0; k < 5; k++) ST.bike(D.b(-69, 70), T(-71.6 + k * .55, 0, 68.4 - (k % 2) * .1, 0, Math.PI / 2, 0, .92), PC_[k]);
  // playground: swings, a slide tower, a see-saw, a sandbox, a climbing dome, a spring horse
  { const q = D.b(-41, 60); for (const x of [-44.4, -37.6]) { tubeAt(q, [x, 0, 55.9], [x, 3.1, 57], .085, '#e3262b'); tubeAt(q, [x, 0, 58.1], [x, 3.1, 57], .085, '#e3262b'); tubeAt(q, [x, 1.2, 56.35], [x, 1.2, 57.65], .05, '#ffcc1f'); q.add(SPHs, T(x, 3.12, 57, 0, 0, 0, .16), '#ffcc1f', MT.gloss); } tubeAt(q, [-44.4, 3.1, 57], [-37.6, 3.1, 57], .095, '#ffcc1f');
    const S1 = '#4f9fe0'; for (const [x, z] of [[-45, 66.4], [-44, 66.4], [-45, 67.4], [-44, 67.4]]) tubeAt(q, [x, 0, z], [x, 3.5, z], .07, S1); box(q, -44.5, 2.2, 66.9, 1.15, .1, 1.15, '#ffcc1f', MT.gloss); for (const x of [-45, -44]) box(q, x, 2.65, 66.9, .06, .7, .95, '#5cc46a', MT.gloss); q.add(G.cyl(1.02, .04, .85, 4), T(-44.5, 3.95, 66.9, 0, Math.PI / 4, 0), '#e3262b', MT.gloss); for (let k = 0; k < 6; k++) tubeAt(q, [-44.85, .35 + k * .36, 67.75 - k * .05], [-44.15, .35 + k * .36, 67.75 - k * .05], .03, '#ffffff', MT.gloss, 6); for (const x of [-44.9, -44.1]) tubeAt(q, [x, 0, 67.8], [x, 2.9, 67.4], .035, '#ffffff'); q.add(G.sheet((u, v) => { const a = (v - .5) * 2.6, y = 2.2 - u * 2 + Math.sin(u * 5) * .06 + (u > .85 ? (u - .85) * .7 : 0); return [-44.5 + Math.sin(a) * .42, y + (1 - Math.cos(a)) * .34, 66.35 - u * 3.5]; }, 22, 8, .05), T(), '#ff8a3a', MT.gloss);
    q.add(G.lathe([[.4, 0], [.28, .3], [.1, .52], [0, .52]], 14), T(-39, 0, 66), '#2a3550', MT.gloss); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; q.add(G.capsule(.16, .34, 8, 3), T(-45 + Math.cos(a) * 1.25, .16, 60.6 + Math.sin(a) * 1.25, Math.PI / 2, 0, a), PC_[k % 6], MT.gloss); } q.add(G.disc(28), T(-45, .13, 60.6, 0, 0, 0, 1.2), '#f2dc9b', MT.sand); q.add(G.lathe([[.18, 0], [.24, .3], [.2, .3], [0, .06]], 12), T(-44.6, .14, 60.2), '#ff5fa8', MT.gloss); q.add(G.lathe([[0, 0], [.3, 0], [.22, .32], [0, .34]], 6), T(-45.4, .13, 60.9), '#e0c47a', MT.sand); q.add(G.lathe([[0, 0], [.2, 0], [.14, .24], [0, .26]], 6), T(-45.4, .45, 60.9), '#e0c47a', MT.sand);
    { const X0 = -38.4, Z0 = 61.4, N = 8; for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) { const p = (a, h) => { const t = h / 3 * Math.PI / 2; return [X0 + Math.cos(a / N * TAU) * 1.5 * Math.cos(t), Math.sin(t) * 1.5, Z0 + Math.sin(a / N * TAU) * 1.5 * Math.cos(t)]; }; tubeAt(q, p(k, j), p(k + .5 * 0, j + 1), .035, PC_[(k + j) % 6], MT.gloss, 6); if (j) tubeAt(q, p(k, j), p(k + 1, j), .035, '#ffffff', MT.gloss, 6); } } }
}
box_(-71, -49, 72, 82, 9); box_(-61.8, -58.2, 70.6, 72, 3);
box_(-72.6, -63, 52.5, 52.7, 1.3); box_(-57, -46.4, 52.5, 52.7, 1.3); box_(-72.6, -72.4, 52.6, 71.5, 1.3);
circ_(-63, 52.6, .3, 2); circ_(-57, 52.6, .3, 2); circ_(-71.5, 64, .2, 3.5); circ_(-51, 70.5, .15, 8);
for (const x of [-44.4, -37.6]) for (const z of [56, 58]) circ_(x, z, .15, 3.4);
box_(-45.05, -43.95, 66.4, 67.4, 2.4); circ_(-39, 66, .35, .5); circ_(-45, 60.6, 1.35, .35); circ_(-38.4, 61.4, 1.45, 1.5);
const swingSeatM = mk(b => { for (const s of [-1, 1]) for (let k = 0; k < 12; k++) b.add(G.torus(.05, .012, 0, TAU, 8, 4), T(s * .32, -.1 - k * .2, 0, 0, k % 2 * Math.PI / 2, 0, 1, 2, 1), '#c9ccd2', MT.metal); b.add(G.rbox(.8, .08, .36, .035, 2), T(0, -2.45, 0), '#2a3550', MT.matte); });
const seesawM = mk(b => { b.add(G.rbox(4.4, .13, .42, .05, 2), T(), '#5cc46a', MT.gloss); for (const s of [-1, 1]) { b.add(G.rbox(.42, .1, .42, .04, 2), T(s * 1.9, .1, 0), '#ffcc1f', MT.gloss); PIPE(b, [[s * 1.55, .05, -.14], [s * 1.55, .42, -.14], [s * 1.55, .42, .14], [s * 1.55, .05, .14]], .03, '#e3262b', MT.gloss, 7); b.add(G.torus(.17, .06, 0, TAU, 14, 6), T(s * 2.05, -.2, 0, 0, Math.PI / 2, 0), '#22242c', MT.matte); } });
const clockHandM = mk(b => b.add(G.rbox(.1, 1, .05, .02, 1), T(0, .45, 0), '#e3262b', MT.gloss));

/* ---------- the market square ---------- */
function buildMarket(D, SG) {
  { const b = D.b(-8, 62), S = '#e9e2d2'; b.add(G.lathe([[3.45, 0], [3.45, .18], [3.3, .24], [3.25, .52], [3.42, .58], [3.42, .7], [3.02, .7], [3.02, .3], [0, .3]], 40), T(-8, 0, 62), S, MT.stone); plate(b, -8.01, 61.99, -7.99, 62.01, .5, '#58c8ee', MT.water); b.add(G.disc(36), T(-8, .54, 62, 0, 0, 0, 3.04), '#4fb8e4', MT.water); b.add(G.lathe([[.62, 0], [.4, .3], [.26, .8], [.32, 1.3], [.5, 1.45], [1.3, 1.62], [1.42, 1.86], [1.28, 1.9], [0, 1.72]], 26), T(-8, .5, 62), S, MT.stone); b.add(G.disc(24), T(-8, 2.32, 62, 0, 0, 0, 1.25), '#8fe0f8', MT.water); b.add(G.lathe([[.34, 0], [.2, .3], [.16, .6], [.3, .74], [0, .8]], 18), T(-8, 2.2, 62), S, MT.stone); // a golden football on top
    b.add(G.sphere(24, 16), T(-8, 3.42, 62, 0, 0, 0, .46), '#ffc51f', MT.metal); for (const [x, y, z] of [[0, 1, 0], [.9, .4, 0], [-.7, .4, .55], [.25, .4, .85], [-.7, .4, -.55], [.25, .4, -.85], [0, -.2, 1], [0, -.2, -1], [-1, -.2, 0]]) { const v = V.norm([x, y, z]); b.add(G.lathe([[0, .05], [.13, .03], [.15, 0]], 5), X(T(-8 + v[0] * .445, 3.42 + v[1] * .445, 62 + v[2] * .445), basisY(v)), '#b9790f', MT.metal); } for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; EL(b, -8 + Math.cos(a) * 1.35, 2.36, 62 + Math.sin(a) * 1.35, .2, .17, .2, S, MT.stone); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = .4 + (k * 7 % 5) * .42; b.add(G.puck(.07, .02, .008, 9), T(-8 + Math.cos(a) * (r + .5), .565, 62 + Math.sin(a) * (r + .5)), '#ffc51f', MT.metal); } }
  // the mission board: a wooden notice board with a tiled roof and lamps
  { const b = D.b(-8, 54); for (const s of [-1, 1]) { box(b, -8 + s * 1.75, 1.35, 54, .2, 2.7, .2, '#7a4a28', MT.wood); b.add(G.lathe([[.05, 0], [.12, .07], [.1, .28], [0, .3]], 8), T(-8 + s * 1.75, 2.2, 53.75), '#ffeab0', MT.lamp); } box(b, -8, 1.6, 54, 3.4, 1.8, .14, '#a8743f', MT.plank); for (const y of [.68, 2.52]) box(b, -8, y, 54, 3.7, .12, .22, '#7a4a28', MT.wood); for (const s of [-1, 1]) b.add(G.rbox(4.3, .1, .75, .03, 1), T(-8, 2.92, 54 + s * .3, s * .55, 0, 0), '#e3262b', MT.roof); box(b, -8, 3.08, 54, 4.3, .12, .16, '#a81c20', MT.roof); for (let k = 0; k < 3; k++) { const x = -9.15 + k * 1.15; b.add(G.box(.92, 1.12, .02), T(x, 1.45, 53.9, 0, 0, (k - 1) * .03), '#fff8e0', MT.paint); for (let j = 0; j < 4; j++) b.add(G.box(.62 - (j % 2) * .16, .05, .02), T(x - (j % 2) * .06, 1.6 - j * .15, 53.885), '#b9b2a0', MT.paint); b.add(SPHt, T(x, 1.95, 53.87, 0, 0, 0, .06), ['#e3262b', '#4f9fe0', '#5cc46a'][k], MT.gloss); b.add(G.star(5, .13, .06, .04), T(x, 1.8, 53.88), '#ffc51f', MT.metal); } }
  // market stalls (west side): fruit, flowers, cheese
  const stall = (z, c, f) => { const b = D.b(-21, z), M = T(-21, 0, z, 0, Math.PI / 2, 0), A = at(b, M); for (const s of [-1, 1]) for (const q of [-.75, .75]) A(G.box(.1, 2.6, .1), T(s * 1.6, 1.3, q), '#a87446', MT.wood); A(G.rbox(3.4, .12, 1.7, .03, 1), T(0, .82, 0), '#c98b4e', MT.plank); A(G.box(3.4, .74, .06), T(0, .42, .78), shade(c, .25), MT.paint); for (let k = 0; k < 5; k++) A(G.star(5, .14, .065, .03), T(-1.3 + k * .65, .42, .83), '#ffffff', MT.paint); for (let k = 0; k < 9; k++) { const u0 = -1.95 + k * .433; A(G.sheet((u, v) => [u0 + v * .433, 2.75 - u * .5 + Math.sin(u * 3) * .06, -1 + u * 2.3], 4, 1, .035), T(), k % 2 ? '#ffffff' : c, MT.cloth); A(G.sheet((u, v) => [u0 + v * .433, 2.26 - u * (.12 + Math.sin(v * Math.PI) * .12), 1.31], 1, 4, .025), T(), k % 2 ? '#ffffff' : c, MT.cloth); } f(A, b, M); A(G.rbox(.3, .22, .26, .05, 2), T(1.35, .98, -.35), '#5b657e', MT.metal); A(G.puck(.16, .03, .01, 14), T(1.35, 1.12, -.35), '#d8dde6', MT.metal); };
  stall(60, '#3f9a45', A => { const r = rng(5), F = ['#ff3b3b', '#ffb01f', '#8fd24a', '#ff7a1a', '#b46bff']; for (let k = 0; k < 5; k++) { const x = -1.3 + k * .6; A(G.rbox(.54, .2, 1.1, .03, 1), T(x, .97, .12, .12), '#b97b40', MT.plank); for (let j = 0; j < 12; j++) A(SPHt, T(x - .17 + (j % 3) * .17, 1.1 + r() * .05 - Math.floor(j / 3) * .03, -.28 + Math.floor(j / 3) * .25, 0, 0, 0, .092), F[k], MT.gloss); } for (let k = 0; k < 4; k++) A(G.torus(.15, .035, 0, Math.PI * .85, 9, 6), T(1.2, 1.7, .5, 0, 0, -.5 + k * .28), '#ffd21f', MT.soft); A(G.sphere(16, 10), T(-.2, 1.12, -.6, 0, 0, 0, .24, .22, .24), '#2f8a3f', MT.gloss); A(G.sphere(16, 10), T(.35, 1.12, -.6, 0, 0, 0, .24, .22, .24), '#2f8a3f', MT.gloss); });
  stall(66, '#ff5fa8', A => { const F = ['#ff5f8f', '#ffd21f', '#e3262b', '#ffffff', '#b46bff', '#ff8a1f']; for (let i = 0; i < 12; i++) { const x = -1.35 + (i % 6) * .54, z = -.35 + Math.floor(i / 6) * .75, c = F[i % 6]; A(G.lathe([[.12, 0], [.17, .3], [.15, .3], [0, .04]], 12), T(x, .88, z), i % 2 ? '#8d95a6' : '#4f9fe0', MT.metal); for (let k = 0; k < 9; k++) { const a = k * 2.4, d = .055 * Math.sqrt(k), h = 1.5 - d * .5; A(G.cyl(.01, .01, .4, 4), T(x + Math.cos(a) * d, 1.28, z + Math.sin(a) * d, 0, 0, 0), '#4a9e3a', MT.leaf); A(SPHt, T(x + Math.cos(a) * d * 1.7, h, z + Math.sin(a) * d * 1.7, 0, 0, 0, .075, .06, .075), c, MT.soft); } A(SPHs, T(x, 1.32, z, 0, 0, 0, .16, .08, .16), '#4aa845', MT.leaf); } });
  stall(72, '#ffcc1f', A => { for (let i = 0; i < 5; i++) { const x = -1.2 + i * .56, h = .98 + (i % 2) * .22; for (let j = 0; j <= i % 2; j++) A(G.puck(.25, .2, .05, 22), T(x, .98 + j * .21, -.2), ['#f2b84a', '#e3262b'][j % 2], MT.gloss); } for (const [x, c] of [[-.9, '#ffd76a'], [.1, '#ffe39a'], [.95, '#ffcf5a']]) { A(G.lathe([[0, 0], [.3, 0], [.3, .18], [0, .18]], 16, 0, 5.2), T(x, .88, .42), c, MT.candy); for (let k = 0; k < 4; k++) A(SPHt, T(x + Math.cos(k * 1.9) * .2, 1.06, .42 + Math.sin(k * 1.9) * .2, 0, 0, 0, .04, .02, .04), shade(c, -.25), MT.matte); } });
  // benches, trees in tubs, planters, parasols of the waffle terrace
  for (const [x, z, r] of [[-13, 57.8, Math.PI], [-3, 57.8, Math.PI], [-13, 66.6, 0], [-3, 66.6, 0]]) ST.bench(D.b(x, z), T(x, 0, z, 0, r, 0));
  for (const [x, z] of [[-23, 53], [7, 53], [7, 71]]) { const b = D.b(x, z); box(b, x, .42, z, 1.7, .84, 1.7, '#a8743f', MT.plank); box(b, x, .86, z, 1.84, .1, 1.84, '#8a5c38', MT.wood); D.put(TREE.apple(1, x > 0 ? '#ff8fc8' : '#ffffff'), [x, .7, z, x, .62, .62, 0, 0], { lod: 28 }); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; sphAt(b, x + Math.cos(a) * .66, .95, z + Math.sin(a) * .66, .11, ['#ff4a6a', '#ffd21f', '#ffffff'][k % 3], MT.soft); } }
  for (const [x, z, k] of [[-13.9, 72.4, 0], [-3.1, 72.4, 1], [8, 60, 2], [8, 64, 0]]) ST.planter(D.b(x, z), T(x, 0, z, 0, 0, 0, 1.15), ['#c9683c', '#4f9fe0', '#e85a9b'][k], k);
  for (const [x, z, c] of [[4.4, 60.6, '#e3262b'], [5.2, 64.2, '#ffcc1f'], [4.2, 69.2, '#e3262b']]) { ST.cafe(D.b(x, z), T(x, 0, z, 0, x, 0), c); circ_(x, z, .6, 2.6); }
  // bus stop with a bench, a map and a glass roof; the arch of the number run
  { const b = D.b(-3.5, 52.3), gl = D.b(-3.5, 52.3, 'glass'), N = '#2a3550'; for (const s of [-1, 1]) for (const z of [51.6, 52.9]) tubeAt(b, [-3.5 + s * 2, 0, z], [-3.5 + s * 2, 2.4, z], .055, N, MT.metal); b.add(G.sheet((u, v) => [-3.5 + (u - .5) * 4.5, 2.42 + Math.sin(v * Math.PI) * .28, 51.3 + v * 1.9], 8, 8, .06), T(), N, MT.gloss); gl.add(G.box(3.9, 1.9, .03), T(-3.5, 1.3, 52.9), '#bfe4ff', MT.ice); for (const s of [-1, 1]) gl.add(G.box(.03, 1.9, 1.1), T(-3.5 + s * 2, 1.3, 52.25), '#bfe4ff', MT.ice); box(b, -3.5, .5, 52.6, 2.8, .08, .42, '#a8743f', MT.plank); for (const x of [-4.7, -2.3]) tubeAt(b, [x, 0, 52.6], [x, .48, 52.6], .04, N, MT.metal); box(b, -2.4, 1.45, 52.83, .9, 1.1, .05, '#ffffff', MT.paint); for (let k = 0; k < 4; k++) b.add(G.box(.7, .04, .02), T(-2.4, 1.75 - k * .2, 52.8, 0, 0, (k % 2 - .5) * .5), ['#e3262b', '#4f9fe0', '#5cc46a', '#ffcc1f'][k], MT.paint); tubeAt(b, [-1, 0, 51.1], [-1, 3, 51.1], .05, '#c9d2e2', MT.metal); b.add(G.puck(.34, .06, .02, 24), T(-1, 3.15, 51.08, Math.PI / 2), '#ffcc1f', MT.gloss); }
  { const b = D.b(3, 54.6); for (const s of [-1, 1]) { b.add(G.puck(.42, .3, .08, 18), T(3 + s * 1.8, .15, 54.6), '#ffcc1f', MT.gloss); for (let k = 0; k < 6; k++) b.add(G.cyl(.16, .16, .42, 12), T(3 + s * 1.8, .5 + k * .42, 54.6), k % 2 ? '#ffffff' : '#2f6fe0', MT.gloss); b.add(SPHs, T(3 + s * 1.8, 3.15, 54.6, 0, 0, 0, .24), '#ffc51f', MT.metal); } box(b, 3, 2.75, 54.6, 4.2, .66, .26, '#2f6fe0', MT.gloss); for (let k = 0; k < 10; k++) b.add(G.box(.2, .12, .02), T(1.2 + k * .4, 3.02, 54.45), k % 2 ? '#ffffff' : '#ffcc1f', MT.paint); }
  SG.text(['MISSIONS'], T(-8, 2.36, 53.9, 0, Math.PI, 0), 2.6, .34, { bg: '#e3262b', c: '#ffffff', h: 80, fs: 60 }); SG.text(['MISSIONS'], T(-8, 1.6, 54.09), 3.1, .8, { bg: '#e3262b', c: '#ffffff', h: 112, fs: 80 }); SG.text(['NUMBER RUN'], T(3, 2.7, 54.45, 0, Math.PI, 0), 3.7, .44, { c: '#ffffff', h: 80, fs: 62 }); SG.text(['BUS · HOVE'], T(-1, 2.62, 51.05, 0, Math.PI, 0), 1, .34, { bg: '#ffcc1f', c: '#1d1f2a', h: 80, fs: 50 });
}
for (const s of [-1, 1]) circ_(-8 + s * 1.7, 54, .2, 3);
circ_(-8, 62, 3.45, .62); circ_(-8, 62, .4, 3);
for (const z of [60, 66, 72]) box_(-22, -19.95, z - 1.7, z + 1.7, 3);
for (const [x, z] of [[-23, 53], [7, 53], [7, 71]]) box_(x - .9, x + .9, z - .9, z + .9, 3);
box_(-5.6, -1.4, 52.8, 53, 2.5); for (const s of [-1, 1]) box_(-3.5 + s * 2 - .05, -3.5 + s * 2 + .05, 51.4, 53, 2.5); circ_(-1, 51.1, .1, 3);
for (const s of [-1, 1]) circ_(3 + s * 1.8, 54.6, .3, 3);
/* the three shops on the south side of the square */
function buildSquareShops(D, SG) {
  shopFront(D, -24.5, -14.5, 74, 82, { wall: '#7fb0c9', roof: '#4a5a7a', awn: '#e3262b', trim: '#22304f', door: '#e3262b', shut: '#ffffff', pot: '#e3262b', display: (b, x, z, k) => { // Hair Hero: a mirror, a chair, wigs on heads
    if (k < 0) { b.add(G.rbox(1.1, 1.5, .08, .1, 2), T(x - .4, 1.95, z + .3), '#ffc51f', MT.metal); b.add(G.rbox(.94, 1.32, .06, .06, 2), T(x - .4, 1.95, z + .24), '#cfeaff', MT.ice); b.add(G.rbox(.6, .12, .5, .05, 2), T(x + .9, 1.4, z), '#e3262b', MT.gloss); b.add(G.rbox(.6, .7, .12, .05, 2), T(x + .9, 1.75, z + .24), '#e3262b', MT.gloss); tubeAt(b, [x + .9, .98, z], [x + .9, 1.4, z], .06, '#d8dde6', MT.metal); } else for (let i = -1; i <= 1; i++) { const q = x + i * .85, c = ['#e8c063', '#e3262b', '#4a2d1c'][i + 1]; tubeAt(b, [q, .98, z], [q, 1.4, z], .05, '#d8dde6', MT.metal); b.add(SPHs, T(q, 1.6, z, 0, 0, 0, .19, .23, .19), ['#ffd9b8', '#f0bd92', '#b0744a'][i + 1], MT.soft); b.add(SPHs, T(q, 1.7, z + .03, 0, 0, 0, .22, .19, .22), c, MT.cloth); if (i < 0) for (const s of [-1, 1]) b.add(G.capsule(.05, .34, 7, 3), T(q + s * .2, 1.45, z), c, MT.cloth); if (!i) for (let j = 0; j < 9; j++) b.add(spike, T(q + Math.cos(j * 2.4) * .1, 1.8, z + Math.sin(j * 2.4) * .1, Math.sin(j) * .5, j, Math.cos(j) * .5, .1, .24, .1), c, MT.cloth); } } });
  shopFront(D, -13.5, -3.5, 74, 82, { wall: '#efe0a8', roof: '#6a4a9a', awn: '#7a4fd0', trim: '#4f3290', door: '#ffcc1f', shut: '#7a4fd0', pot: '#7a4fd0', display: (b, x, z, k) => { const C = ['#ffe27a', '#a9d8ff', '#ffc4dd', '#b9f0d3', '#d9c8ff', '#ffc58a']; for (let i = 0; i < 9; i++) { const c = C[(i + (k > 0 ? 3 : 0)) % 6], q = x - 1 + (i % 3) * 1, y = 1.0 + Math.floor(i / 3) * .36, zz = z + .15 - Math.floor(i / 3) * .02; if (Math.floor(i / 3) === 2 && i % 3 !== 1) continue; b.add(G.puck(.2, .32, .03, 18), T(q, y + .16, zz), '#d8dde6', MT.metal); b.add(G.cyl(.205, .205, .2, 18), T(q, y + .15, zz), c, MT.paint); b.add(G.puck(.17, .03, .01, 16), T(q, y + .325, zz), c, MT.gloss); } b.add(G.rbox(.1, .5, .03, .015, 1), T(x + .5, 1.3, z - .15, 0, 0, .7), '#c98b4e', MT.wood); } });
  shopFront(D, -2.5, 7.5, 74, 82, { wall: '#e07a4a', roof: '#a8322a', awn: '#ffcc1f', trim: '#8a1f1f', door: '#ffcc1f', shut: '#ffcc1f', pot: '#ffcc1f', display: (b, x, z) => { for (let i = -1; i <= 1; i++) friesP(b, T(x + i * .85, .98, z, 0, Math.PI, 0, i ? 1.1 : 1.5)); } });
  { const b = D.b(-8.5, 78), y = 11.2; b.add(G.puck(1.15, 1.9, .06, 30), T(-8.5, y, 76), '#d8dde6', MT.metal); b.add(G.cyl(1.17, 1.17, 1.2, 30), T(-8.5, y - .1, 76), '#a9d8ff', MT.paint); b.add(G.torus(1.12, .09, 0, TAU, 30, 7), T(-8.5, y + .98, 76, Math.PI / 2), '#d8dde6', MT.metal); b.add(G.puck(1.02, .1, .04, 28), T(-8.5, y + .9, 76), '#ff5fa8', MT.gloss); for (const [a, l] of [[-1.9, .9], [-1.4, 1.5], [-1.1, .7], [-2.3, .5]]) b.add(G.capsule(.13, l, 10, 4), T(-8.5 + Math.cos(a) * 1.18, y + .85 - l / 2, 76 + Math.sin(a) * 1.18), '#ff5fa8', MT.gloss); b.add(G.torus(.95, .05, 0, Math.PI, 18, 6), T(-8.5, y + .95, 76), '#8d95a6', MT.metal); box(b, -8.5, y - 1.2, 76, 2.8, .5, 2.6, '#fff8ec', MT.gloss); }
  { const b = D.b(2.5, 78); friesP(b, T(2.5, 10.2, 75.6, 0, Math.PI, 0, 5.4)); } { const b = D.b(-19.5, 78), y = 12.0; for (const s of [-1, 1]) { b.add(G.rbox(.24, 2.5, .1, .05, 2), T(-19.5, y + .9, 75.4, 0, 0, s * .42), '#d8dde6', MT.metal); b.add(G.torus(.34, .1, 0, TAU, 20, 8), T(-19.5 + s * .68, y - .55, 75.4), '#e3262b', MT.gloss); } b.add(SPHs, T(-19.5, y + .6, 75.3, 0, 0, 0, .13), '#ffc51f', MT.metal); }
  const N = [['HAIR HERO', 'new look!', -19.5, '#7fd3f7'], ['PAINT POT', 'paint your home', -8.5, '#ffe27a'], ['FOX FRIES', 'power snack!', 2.5, '#ffe14d']]; for (const [t, s, x, c] of N) SG.text([t, s], T(x, 4.12, 73.84, 0, Math.PI, 0), 5.6, 1.2, { c: '#ffffff', c2: c, h: 128, fs: 76, sub: .42 });
}
const friesP = (b, M) => { const A = at(b, M); A(G.warp(G.box(.42, .42, .22), (x, y, z) => [x * (1 + (y + .21) * .9), y, z * (1 + (y + .21) * .6)]), T(0, .21, 0), '#e3262b', MT.paint); A(G.star(5, .1, .045, .03), T(0, .24, .15, -.1), '#ffc51f', MT.metal); const r = rng(9); for (let k = 0; k < 17; k++) A(G.box(.05, .42 + r() * .16, .05), T((r() - .5) * .42, .46 + r() * .08, (r() - .5) * .18, (r() - .5) * .3, r() * 2, (r() - .5) * .35), k % 3 ? '#ffd86a' : '#ffc23a', MT.paint); };
const barberPoleM = mk(b => { b.add(G.capsule(.15, 1.1, 18, 5), T(), '#ffffff', MT.gloss); for (let k = 0; k < 3; k++) { const q = []; for (let j = 0; j <= 30; j++) { const u = j / 30, a = u * TAU * 1.5 + k * TAU / 3; q.push([Math.cos(a) * .15, -.55 + u * 1.1, Math.sin(a) * .15]); } b.add(G.tube(q, .035, 6), T(), k ? k > 1 ? '#2f6fe0' : '#e3262b' : '#e3262b', MT.gloss); } for (const s of [-1, 1]) { b.add(G.puck(.2, .12, .03, 18), T(0, s * .66, 0), '#ffc51f', MT.metal); b.add(SPHs, T(0, s * .78, 0, 0, 0, 0, .12), '#ffc51f', MT.metal); } });

/* ---------- panna cage and skate park ---------- */
const GRAFCV = cvs(1024, 128, g => { const r = rng(12), C = ['#ff5fa8', '#7fd3f7', '#c8f03c', '#ffcc1f', '#ff7a1a', '#7a4fd0']; g.fillStyle = '#d9dbe2'; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 70; i++) { g.fillStyle = C[i % 6]; g.globalAlpha = .55; g.beginPath(); g.arc(r() * 1024, r() * 128, 8 + r() * 34, 0, TAU); g.fill(); } g.globalAlpha = .8; for (let i = 0; i < 26; i++) { g.strokeStyle = C[(i * 5) % 6]; g.lineWidth = 3 + r() * 6; g.beginPath(); let x = r() * 1024, y = r() * 128; g.moveTo(x, y); for (let k = 0; k < 5; k++) g.quadraticCurveTo(x += r() * 60 - 10, r() * 128, x += r() * 50, y = r() * 128); g.stroke(); } g.globalAlpha = 1; });
function graffiti() { const c = cvs(1024, 128, g => { g.drawImage(GRAFCV, 0, 0); const C = ['#ff5fa8', '#7fd3f7', '#c8f03c', '#ffcc1f', '#ff7a1a', '#7a4fd0']; g.font = `800 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; ['HOVE', '★', 'SKATE', '★', 'GOAL!'].forEach((t, i) => { const x = 110 + i * 200; g.lineWidth = 22; g.strokeStyle = '#1d1f2a'; g.strokeText(t, x + 4, 72); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.strokeText(t, x, 66); const q = g.createLinearGradient(0, 20, 0, 110); q.addColorStop(0, C[(i * 2 + 1) % 6]); q.addColorStop(1, C[(i * 2 + 4) % 6]); g.fillStyle = q; g.fillText(t, x, 66); }); }); return c; }
function buildCage(D, SG) {
  const O = '#ff7a1a', bars = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 2), dx = (bx - ax) / l, dz = (bz - az) / l; for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), b = D.b(x, z); tubeAt(b, [x, 0, z], [x, 3.3, z], .06, O); b.add(SPHt, T(x, 3.34, z, 0, 0, 0, .09), O, MT.gloss); } for (let k = 0; k < n; k++) { const m = 5, x0 = lerp(ax, bx, k / n), z0 = lerp(az, bz, k / n), b = D.b(x0, z0); for (let j = 1; j < m; j++) b.add(G.box(.02, 3.2, .02), T(x0 + dx * l / n * j / m, 1.65, z0 + dz * l / n * j / m), '#5b657e', MT.metal); for (const y of [.12, .9, 1.7, 2.5, 3.25]) { const q = y === .9 || y === 1.7 || y === 2.5 ? .018 : .045; tubeAt(b, [x0, y, z0], [x0 + dx * l / n, y, z0 + dz * l / n], q, q < .03 ? '#5b657e' : O, q < .03 ? MT.metal : MT.gloss, 5); } } };
  bars(21, 54, 27, 54); bars(31, 54, 37, 54); bars(21, 68, 37, 68); bars(21, 54, 21, 68); bars(37, 54, 37, 68); { const b = D.b(29, 54); box(b, 29, 3.5, 54, 4.6, .8, .2, '#1d1f2a', MT.gloss); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) b.add(SPHt, T(29 + s * 2.2, 3.2 + k * .12, 53.86, 0, 0, 0, .04), '#ffe9a8', MT.glow); } for (const [x, z] of [[21, 54], [37, 54], [21, 68], [37, 68]]) { const b = D.b(x, z), a = Math.atan2(29 - x, 61 - z); tubeAt(b, [x, 3.3, z], [x, 5.4, z], .07, '#5b657e', MT.metal); b.add(G.rbox(.8, .4, .16, .05, 2), T(x, 5.4, z, .5, a, 0), '#3a4156', MT.metal); b.add(G.box(.66, .28, .03), X(T(x, 5.4, z, .5, a, 0), T(0, 0, .09)), '#fff6d8', MT.lamp); SHOPLAMP.push([x + Math.sin(a) * 2, 4.4, z + Math.cos(a) * 2]); }
  SG.text(['PANNA CAGE'], T(29, 3.5, 53.88, 0, Math.PI, 0), 3.9, .66, { c: '#ffb04a', h: 96, fs: 74 });
  // skate park: quarter pipe, kickers, a fun box with a rail, a bowl edge, bags and boards
  const L = '#d9dde6', D2 = '#aab0be', N = '#ffcc1f'; for (let k = 0; k < 6; k++) { const z = 54 + k * 4, b = D.b(55, z); b.add(G.sheet((u, v) => { const a = u * Math.PI / 2; return [53.2 + Math.sin(a) * 2.6, 2.6 - Math.cos(a) * 2.6, z + v * 4]; }, 14, 2, .06), T(), L, MT.gloss); box(b, 56.3, 1.3, z + 2, .95, 2.6, 4, D2, MT.conc); tubeAt(b, [55.85, 2.65, z], [55.85, 2.65, z + 4], .06, N); for (let j = 0; j < 4; j++) cylAt(b, 56.7, 3.1, z + j, .025, 1, '#8d95a6', MT.metal, 5); tubeAt(b, [56.7, 3.6, z], [56.7, 3.6, z + 4], .035, '#8d95a6', MT.metal, 6); }
  const kicker = (x, z, ry) => { const b = D.b(x, z), M = T(x, 0, z, 0, ry, 0); b.add(G.sheet((u, v) => [(v - .5) * 3, u * u * .35 + u * .75, -1.5 + u * 3], 8, 3, .05), M, L, MT.gloss); for (const s of [-1, 1]) b.add(G.sheet((u, v) => [s * 1.5, (u * u * .35 + u * .75) * v, -1.5 + u * 3], 8, 2, .05), M, D2, MT.conc); b.add(G.box(3, 1.1, .06), X(M, T(0, .55, 1.5)), D2, MT.conc); b.add(G.box(3, .06, .08), X(M, T(0, 1.1, 1.48)), N, MT.gloss); for (let k = 0; k < 3; k++) b.add(G.star(5, .22, .1, .02), X(M, T(-.8 + k * .8, .5, 1.54)), ['#ff5fa8', '#7fd3f7', '#c8f03c'][k], MT.paint); }; kicker(45, 58, 0); kicker(50, 74, Math.PI);
  { const b = D.b(46.5, 66); b.add(G.warp(G.rbox(3.2, .6, 4, .06, 2), (x, y, z) => [x, y, z * (y > 0 ? .7 : 1.35)]), T(46.5, .3, 66), D2, MT.conc); box(b, 46.5, .62, 66, 3.24, .05, 2.8, L, MT.gloss); for (const x of [44.9, 48.1]) tubeAt(b, [x, .64, 64.6], [x, .64, 67.4], .05, N); PIPE(b, [[42.8, 0, 63.9], [42.8, .74, 64.1], [42.8, .74, 67.9], [42.8, 0, 68.1]], .05, '#d8dde6', MT.metal, 8); for (const [x, z, c, a] of [[41, 71, '#e3262b', .4], [41.4, 72, '#4f9fe0', 1.6]]) { b.add(G.rbox(.24, .04, .82, .02, 2), T(x, .16, z, 0, a, 0), c, MT.gloss); for (const s of [-1, 1]) for (const e of [-1, 1]) b.add(G.puck(.05, .05, .015, 9), X(T(x, .1, z, 0, a, 0), T(s * .1, 0, e * .27, 0, 0, Math.PI / 2)), '#ffffff', MT.gloss); } }
  { for (let k = 0; k < 6; k++) { const x = 23 + k * 6, b = D.b(x, 81.6); box(b, x, 1.45, 81.6, 6, 2.9, .4, '#c9ccd6', MT.conc); box(b, x, 2.95, 81.6, 6.05, .16, .56, '#8d95a6', MT.conc); } SG.add(graffiti(), T(38, 1.5, 81.38, 0, Math.PI, 0), 34, 2.7, MT.flat); const b = D.b(48, 51.6); for (const s of [-1, 1]) tubeAt(b, [48 + s * 2.1, 0, 51.7], [48 + s * 2.1, 3.9, 51.7], .08, '#1d1f2a', MT.metal); box(b, 48, 3.4, 51.7, 4.4, 1, .16, '#1d1f2a', MT.gloss); SG.text(['SKATE PARK'], T(48, 3.4, 51.6, 0, Math.PI, 0), 4.1, .84, { c: '#c8f03c', h: 112, fs: 84 }); ST.bench(D.b(41.2, 77), T(41, 0, 77.4, 0, Math.PI / 2, 0)); }
}
box_(21, 27, 53.9, 54.1, 3.4); box_(31, 37, 53.9, 54.1, 3.4); box_(21, 37, 67.9, 68.1, 3.4); box_(20.9, 21.1, 54, 68, 3.4); box_(36.9, 37.1, 54, 68, 3.4);
box_(55.4, 56.9, 54, 78, 2.7); box_(20, 56, 81.4, 81.8, 3); box_(44.9, 48.1, 64.4, 67.6, .6);

/* ---------- the row of houses on South Road ---------- */
function buildHouses(D, SG) {
  HOUSES.forEach((h, i) => { const x = h.x, b = D.b(x, 100), C = HCOL[i], P = ['#2f6fe0', '#e3262b', '#3fa34d', '#7a4fd0', '#ffcc1f'][i % 5]; house(b, T(x, 0, 100, 0, Math.PI, 0), { w: 8, h: 5.6 + (i % 3) * .8, d: 8, c: C, roof: ['#c9502f', '#5b657e', '#8a4632'][i % 3], door: P, sh: i % 2 ? ['#3fa34d', '#4f9fe0', '#e3262b'][i % 3] : null, ivy: i % 4 === 1 ? 1 : i % 4 === 3 ? -1 : 0, awn: i % 5 === 2 ? P : null });
    for (const s of [-1, 1]) hedgeB(b, x + s * 2.5, 93.8, 3.1, .72, .55); cylAt(b, x - 3.7, .5, 94.4, .045, 1, '#5b657e', MT.metal, 6); b.add(G.rbox(.36, .32, .46, .1, 2), T(x - 3.7, 1.12, 94.4), P, MT.gloss); SG.text([String(h.n)], T(x, 2.72, 95.72, 0, Math.PI, 0), .56, .42, { bg: '#ffffff', c: '#2a3550', h: 72, fs: 54, border: '#2a3550', r: 12 });
    const k = i % 5; if (k === 0) { b.add(G.puck(.34, .95, .08, 14), T(x + 3.3, .48, 95.2), '#3a7a4e', MT.gloss); b.add(G.puck(.37, .1, .04, 14), T(x + 3.3, .98, 95.2), '#2c5e3c', MT.gloss); } else if (k === 1) ST.bike(b, T(x + 2.6, 0, 95.5, 0, .05, 0), P); else if (k === 2) gnome(b, T(x + 2.8, 0, 94.9, 0, Math.PI, 0)); else if (k === 3) { ST.planter(b, T(x + 2.4, 0, 95.2), '#c9683c', i); ST.planter(b, T(x + 3.3, 0, 95.3, 0, 0, 0, .8), P, i + 1); } else { b.add(G.lathe([[0, .3], [.5, .34], [.6, .46], [.56, .46], [.46, .38], [0, .36]], 18), T(x + 2.8, .5, 95), '#d9dcea', MT.stone); b.add(G.lathe([[.24, 0], [.1, .14], [.1, .6], [.2, .84], [0, .84]], 12), T(x + 2.8, 0, 95), '#d9dcea', MT.stone); }
    for (let j = 0; j < 7; j++) sphAt(b, x - 2.9 + j * .32, .12, 95.5, .1, ['#ff5f8f', '#ffd21f', '#ffffff', '#b46bff'][(j + i) & 3], MT.soft); });
}
for (const h of HOUSES) { box_(h.x - 4, h.x + 4, 96, 104, 7); for (const s of [-1, 1]) box_(h.x + s * 2.5 - 1.5, h.x + s * 2.5 + 1.5, 93.55, 94.05, .6); circ_(h.x - 3.6, 94.2, .25, 1.3); }

/* ---------- street furniture: lamps, traffic lights, bins, bunting ---------- */
const LIGHTS = []; for (const x of LANES) for (const z of [PR_Z, SR_Z]) LIGHTS.push([x + 4.4, z - 4.4]);
function buildStreet(D, SG) {
  for (let x = -66; x <= 66; x += 22) for (const z of [PR_Z - 5.4, PR_Z + 5.4, SR_Z - 5.4]) lampAt(D, x, z); for (const x of LANES) for (const z of [20, 30, 62, 74]) lampAt(D, x + 4.6, z);
  for (const [x, z] of LIGHTS) { const b = D.b(x, z); tubeAt(b, [x, 0, z], [x, 2.9, z], .07, '#3a4156', MT.metal); b.add(G.rbox(.42, 1.24, .34, .1, 2), T(x, 3.4, z), '#1d2030', MT.gloss); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) b.add(G.sheet((u, v) => { const a = Math.PI * u; return [Math.cos(a) * .15, Math.sin(a) * .15, v * .13]; }, 8, 1, .015), T(x, 3.78 - k * .38, z + s * .17, 0, s < 0 ? Math.PI : 0, 0), '#1d2030', MT.gloss); }
  for (const [x, z] of [[-26, 52], [10, 52], [19, 52], [-36, 50.5], [58, 50.5], [-26, 82], [19, 82], [-8, 41]]) { const b = D.b(x, z); b.add(G.lathe([[.3, 0], [.34, .1], [.36, .85], [.4, .88], [.4, .96], [.3, 1.02], [.12, 1.1], [0, 1.1]], 16), T(x, 0, z), '#3a7a4e', MT.gloss); b.add(G.box(.3, .12, .02), T(x, .8, z - .355), '#1d2030', MT.matte); b.add(G.torus(.12, .025, 0, TAU, 14, 5), T(x, .5, z - .36), '#ffffff', MT.paint); }
  ST.postbox(D.b(9.4, 56), T(9.4, 0, 56, 0, -Math.PI / 2, 0, 1.1)); { const b = D.b(-35, 41.6); b.add(G.lathe([[.22, 0], [.22, .06], [.14, .1], [.14, .56], [.19, .6], [.17, .7], [.07, .78], [0, .8]], 14), T(-35, 0, 41.6), '#e3262b', MT.gloss); for (const s of [-1, 1]) b.add(G.puck(.075, .12, .02, 10), T(-35 + s * .17, .46, 41.6, 0, 0, Math.PI / 2), '#d8dde6', MT.metal); }
  { const b = D.b(20.5, 41.4); for (let k = 0; k < 4; k++) b.add(G.torus(.38, .035, 0, Math.PI, 14, 6), T(19.6 + k * .9, .36, 41.4, 0, Math.PI / 2, 0), '#c9d2e2', MT.metal); ST.bike(b, T(20.05, 0, 41.4, 0, Math.PI / 2, 0), '#4f9fe0'); ST.bike(b, T(21.85, 0, 41.4, 0, Math.PI / 2, 0), '#ffcc1f'); }
  for (const [x, z, t] of [[-25.4, 41.4, 'SCHOOL LANE'], [18.6, 41.4, 'GOAL STREET'], [66.6, 41.4, 'FOX LANE']]) { const b = D.b(x, z); tubeAt(b, [x, 0, z], [x, 3, z], .05, '#5b657e', MT.metal); b.add(SPHt, T(x, 3.05, z, 0, 0, 0, .08), '#ffc51f', MT.metal); box(b, x, 2.7, z - .06, 2, .5, .05, '#ffffff', MT.gloss); SG.text([t], T(x, 2.7, z - .1, 0, Math.PI, 0), 1.9, .4, { bg: '#22408f', c: '#ffffff', h: 72, fs: 50, r: 6 }); }
  // the round flower bed in front of the stadium, the billboard of your club
  { const b = D.b(15, -7); b.add(G.lathe([[1.5, 0], [1.5, .3], [1.62, .34], [1.62, .5], [1.34, .5], [1.3, .4], [0, .46]], 30), T(15, 0, -7), '#c9c2b4', MT.stone); b.add(G.disc(26), T(15, .45, -7, 0, 0, 0, 1.32), '#6a4a30', MT.sand); const r = rng(2); for (let k = 0; k < 46; k++) { const a = k * 2.4, R = .52 + .75 * Math.sqrt(k / 46); D.put(PL.tulip(), [15 + Math.cos(a) * R, .42, -7 + Math.sin(a) * R, r() * 6, .7, undefined, r() * 6, 2, ...[[1, .2, .32], [1, .72, .12], [1, 1, 1], [.62, .3, 1]][k % 4]], { far: 70, small: 1 }); } }
  { const b = D.b(44, 37); for (const s of [-1, 1]) { tubeAt(b, [44 + s * 3.5, 0, 37], [44 + s * 3.5, 4.4, 37], .16, '#5b657e', MT.metal); box(b, 44 + s * 3.5, .2, 37, .9, .4, .9, '#a9a49a', MT.conc); } box(b, 44, 6.3, 37, 9.7, 4.3, .34, '#22283c', MT.gloss); for (let k = -1; k <= 1; k++) { PIPE(b, [[44 + k * 3, 8.45, 36.9], [44 + k * 3, 8.8, 36.5], [44 + k * 3, 8.7, 36.1]], .04, '#5b657e', MT.metal, 6); b.add(G.rbox(.7, .1, .24, .03, 1), T(44 + k * 3, 8.66, 36.05, .5), '#fff6d8', MT.lamp); } }
  // bunting over the main street
  for (let x = -55; x <= 33; x += 22) PP.bunting(D.b(x + 5, 0, 'soft'), [x, 4, -5.8], [x + 11, 4, 5.8], .7, CF);
  PP.bunting(D.b(-8, 60, 'soft'), [-24, 5.2, 73.9], [-9, 6, 62], 1.1, CF); PP.bunting(D.b(-2, 60, 'soft'), [7, 5.2, 73.9], [-7, 6, 62], 1.1, CF);
}
for (let x = -66; x <= 66; x += 22) for (const z of [PR_Z - 5.4, PR_Z + 5.4, SR_Z - 5.4]) circ_(x, z, .25, 4.5);
for (const x of LANES) for (const z of [20, 30, 62, 74]) circ_(x + 4.6, z, .25, 4.5);
for (const [x, z] of LIGHTS) circ_(x, z, .25, 4);
for (const [x, z] of [[-26, 52], [10, 52], [19, 52], [-36, 50.5], [58, 50.5], [-26, 82], [19, 82], [-8, 41]]) circ_(x, z, .38, 1);
circ_(9.4, 56, .4, 1.5); circ_(-35, 41.6, .25, .9);
const lampM = mk(b => b.add(G.puck(.13, .06, .02, 14), T(0, 0, 0, Math.PI / 2), '#ffffff', MT.glow));
const pedestalM = mk(b => { box(b, 15, 1.05, -7, 1.3, 1.2, 1.3, '#f4f4f4', MT.stone); box(b, 15, 1.7, -7, 1.56, .12, 1.56, '#ffc51f', MT.metal); });
circ_(15, -7, 1.6, .5);
circ_(40.5, 37, .3, 6); circ_(47.5, 37, .3, 6);
function buildShopSigns(SG) { for (const [t, s, x, c, w] of [['DREAM SHOP', 'homes · rides · pets', -16, '#ffd76a', 6.6], ['PIGGY BANK', 'save your coins', 6, '#ffe9f2', 5.4], ['WAFFLE WORLD', 'yummy!', 24, '#ffd21f', 6.2]]) SG.text([t, s], T(x, 4.12, 11.84, 0, Math.PI, 0), w, 1.2, { c: '#ffffff', c2: c, h: 128, fs: 76, sub: .42 }); }

/* ---------- cars and the bus: they drive around the blocks and stop for you ---------- */
const carM = c => once('car' + c, b => { const K = '#22242c', gls = '#26344f'; b.add(G.warp(G.rbox(1.72, .62, 3.6, .22, 4), (x, y, z) => [x * (1 - .06 * Math.pow(Math.abs(z) / 1.8, 4)), y + (y > 0 ? -.05 * Math.pow(Math.abs(z) / 1.8, 3) : 0), z]), T(0, .62, 0), c, MT.gloss); b.add(G.warp(G.rbox(1.5, .62, 2.05, .2, 4), (x, y, z) => { const t = (y + .31) / .62; return [x * (1 - .14 * t), y, z * (1 - .2 * t) - .04 * t]; }), T(0, 1.14, -.2), c, MT.gloss);
  b.add(G.sheet((u, v) => [(u - .5) * (1.3 - v * .14), .95 + v * .42, .83 - v * .2], 4, 3, .02), T(), gls, MT.ice); b.add(G.sheet((u, v) => [(u - .5) * (1.28 - v * .14), .97 + v * .38, -1.24 + v * .2], 4, 3, .02), T(), gls, MT.ice); for (const s of [-1, 1]) { for (const [z0, z1] of [[-.98, -.24], [-.14, .62]]) b.add(G.sheet((u, v) => { const z = lerp(z0, z1, u); return [s * (.755 - v * .085), .96 + v * .38, z * (1 - v * .14) - v * .03]; }, 4, 3, .02), T(), gls, MT.ice); b.add(G.box(.02, .03, .2), T(s * .865, .82, -.12), '#d8dde6', MT.metal); b.add(G.rbox(.1, .12, .16, .04, 2), T(s * .92, 1.0, .62), c, MT.gloss); b.add(G.torus(.42, .05, .1, Math.PI - .1, 16, 6), T(s * .82, .36, 1.14, 0, Math.PI / 2, 0), K, MT.matte); b.add(G.torus(.42, .05, .1, Math.PI - .1, 16, 6), T(s * .82, .36, -1.14, 0, Math.PI / 2, 0), K, MT.matte);
    b.add(G.puck(.16, .08, .03, 18), T(s * .56, .7, 1.75, Math.PI / 2), '#d8dde6', MT.metal); b.add(G.puck(.125, .05, .02, 18), T(s * .56, .7, 1.79, Math.PI / 2), '#fff6d0', MT.glow); b.add(G.rbox(.26, .12, .05, .02, 1), T(s * .58, .72, -1.78), '#ff3b3b', MT.glow); } for (const x of [-.8, .8]) for (const z of [-1.14, 1.14]) tyre(b, x, .35, z, .35, .24);
  for (const z of [1.8, -1.8]) { b.add(G.rbox(1.62, .16, .16, .06, 2), T(0, .42, z), '#d8dde6', MT.metal); b.add(G.box(.42, .13, .02), T(0, .5, z + Math.sign(z) * .09), '#ffffff', MT.paint); } b.add(G.rbox(.62, .13, .05, .02, 1), T(0, .62, 1.79), K, MT.gloss); for (const s of [-.3, .3]) b.add(G.box(.05, .03, 1.5), T(s * 1.6, 1.48, -.24), '#d8dde6', MT.metal); });
const busM = once('bus', b => { const Y = '#ffcc1f', gls = '#26344f'; b.add(G.rbox(2.5, 2.8, 9, .3, 4), T(0, 1.8, 0), '#ffffff', MT.gloss); b.add(G.rbox(2.54, .62, 9.04, .12, 2), T(0, .82, 0), Y, MT.gloss); b.add(G.rbox(2.2, .16, 8.2, .06, 2), T(0, 3.24, 0), Y, MT.gloss); b.add(G.rbox(1.5, .3, 2.2, .1, 2), T(0, 3.36, -1.6), '#e8ebf2', MT.gloss); for (const s of [-1, 1]) { for (let k = -3; k <= 3; k++) if (!(s > 0 && (k === 2 || k === -1))) b.add(G.rbox(.06, 1.08, 1.06, .02, 1), T(s * 1.24, 2.2, k * 1.18), gls, MT.ice); if (s > 0) for (const z of [2.36, -1.18]) { b.add(G.rbox(.06, 2.2, 1.0, .02, 1), T(1.25, 1.66, z), gls, MT.ice); b.add(G.box(.08, 2.2, .05), T(1.27, 1.66, z), '#ffffff', MT.gloss); } b.add(G.box(.02, .1, 8.6), T(s * 1.265, 1.42, 0), '#e3262b', MT.gloss); PIPE(b, [[s * 1.1, 2.9, 4.45], [s * 1.35, 2.95, 4.75], [s * 1.38, 2.7, 4.8]], .03, '#22242c', MT.matte, 6); b.add(G.rbox(.08, .42, .24, .03, 1), T(s * 1.38, 2.5, 4.8), '#22242c', MT.gloss); b.add(G.puck(.19, .08, .03, 18), T(s * .88, .92, 4.52, Math.PI / 2), '#fff6d0', MT.glow); b.add(G.rbox(.18, .4, .05, .02, 1), T(s * 1.02, 1.1, -4.52), '#ff3b3b', MT.glow); }
  b.add(G.sheet((u, v) => [(u - .5) * 2.2, 1.45 + v * 1.25, 4.5 + Math.sin(u * Math.PI) * .05], 8, 3, .03), T(), gls, MT.ice); b.add(G.rbox(2, 1, .06, .03, 1), T(0, 2.3, -4.5), gls, MT.ice); b.add(G.rbox(1.8, .36, .08, .03, 1), T(0, 2.94, 4.52), '#1d1f2a', MT.gloss); for (const x of [-1.12, 1.12]) for (const z of [-2.9, 3.1]) tyre(b, x, .48, z, .48, .3); b.add(G.rbox(2.3, .2, .2, .06, 2), T(0, .52, 4.5), '#3a4156', MT.gloss); });
const CARCOL = ['#e3262b', '#2f80e0', '#ffc51f', '#3fae5a', '#f4f4f0', '#ff7fae'];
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
  else { hint(`${QDEF[t].em} ${QDEF[t].title} · ${q.got} / ${q.n}`, 2.5); missionCard(); } }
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
GOALS.push(goalKit({ x: 36.2, z: 61, dir: 1, w: 1.5, h: 1.15, name: 'cageE', hood: 1 }), goalKit({ x: 21.8, z: 61, dir: -1, w: 1.5, h: 1.15, name: 'cageW', hood: 1 }));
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
function deliverStart() { if (DELIV) { hint(`📦 Bring the box to number ${DELIV.n} on South Road!`, 3); return; } const h = pick(HOUSES); DELIV = { n: h.n, x: h.x, k: R_(2, 5), p: R_(2, 4) }; HELD = { m: 'box', t: 1e9 }; SND.good();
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
  if (PLY.power > 0) { PLY.power -= dt; if (PLY.mv > .3 && Math.random() < dt * 24) PT.add({ p: [PLY.x + rr(-.2, .2), .15, PLY.z + rr(-.2, .2)], v: [rr(-.6, .6), rr(1.2, 2.6), rr(-.6, .6)], k: 5, c: [1, rr(.35, .7), .1], s0: .3, s1: .05, life: .5 }); }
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
const carLight = (c, M) => { if (!ENV.nite) return; const p = M4.pt(M, [0, .8, c.bus ? 4.8 : 2]), d = [Math.sin(c.yaw), -.22, Math.cos(c.yaw)]; E.light([p[0], p[1], p[2]], 13, [1.5 * ENV.nite, 1.35 * ENV.nite, 1 * ENV.nite], V.norm(d), .72); };
function drawHood() {
  // the school clock shows the real time (a little clock lesson!)
  if (vis(-60, 74, 90)) { const d = new Date(), hr = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * TAU, mn = d.getMinutes() / 60 * TAU; E.draw(clockHandM, T(-60, 9.6, 74.18, 0, 0, hr, 1.3, .66, 1), NOOL); E.draw(clockHandM, T(-60, 9.6, 74.12, 0, 0, mn, .85, 1.02, 1), NOOL); }
  // swings, see-saw
  if (vis(-41, 60, 70)) { for (const [i, x] of [[0, -42.5], [1, -39.5]]) { const on = SWING && SWING.i === i, a = on ? Math.sin(SWING.t * 2.4) * Math.min(1, SWING.t * .4) * .9 : Math.sin(time * 1.3 + i) * .06; E.draw(swingSeatM, T(x, 3, 57, -a, 0, 0), OL); }
    const a = SWING && SWING.i === 2 ? Math.sin(SWING.t * 3) * .3 : Math.sin(time * .8) * .25; E.draw(seesawM, T(-39, .58, 66, 0, 0, a), OL);
    if (SWING && SWING.i === 2) drawKid({ huid: 3, haar: 'vlechten', hk: 0, g: 1, kit: 'npc_yel' }, { M: T(-39 - 1.8 * Math.cos(a), .45 - Math.sin(a) * 1.8, 66, 0, Math.PI / 2, 0, 1.05), t: time, anim: 'zit', name: '', num: '' }); }
  if (vis(-14, 73, 60)) E.draw(barberPoleM, T(-14.05, 2.3, 73.7, 0, time * 2, 0), OL);
  // traffic lights: green for the cars, red when you are close to the crossing
  for (const [x, z] of LIGHTS) { if (!vis(x, z, 70)) continue; const near = Math.hypot(PLY.x - x, PLY.z - z) < 7, c = near ? 0 : Math.floor(time / 4) % 3 === 2 ? 1 : 2; [[1.7, .16, .12], [1.7, 1.0, .1], [.12, 1.6, .4]].forEach((col, i) => { if (i === c) for (const s of [-1, 1]) E.draw(lampM, T(x, 3.78 - i * .38, z + s * .185), { tint: col, noSh: true }); }); }
  // cars and the bus
  for (const c of CARS) { if (!vis(c.x, c.z, 110)) continue; const M = T(c.x, Math.abs(Math.sin(time * 9 + c.s)) * .012 * Math.min(1, c.v), c.z, c.v > 1 ? 0 : 0, c.yaw, 0); E.draw(c.bus ? busM : carM(CARCOL[c.col]), M, OL); if (vis(c.x, c.z, 45)) carLight(c, M);
    if (c.bus) E.draw(QUADM, X(M, T(0, 2.94, 4.575, 0, 0, 0, 1.66, .3, 1)), { tex: rtex('busSign', () => textTex(['HOVE · STADIUM'], { bg: '#1d1f2a', c: '#ffcc1f', w: 512, h: 96, fs: 60 })), noSh: true }); }
  // people
  for (const w of WALKERS) { if (!vis(w.x, w.z, 55)) continue; drawKid(w.look, { M: T(w.x, 0, w.z, 0, w.yaw, 0, w.sc), t: time + w.s, anim: w.wave > 0 && w.wave < 2.5 ? 'zwaai' : w.wave > 0 ? 'sta' : 'loop', ph: w.ph, name: '', num: '', brolly: wx() === WEATHERS.rain ? w.col : null }); }
  for (const f of FANSX) { if (!(f.on || f.happy > 0) || !vis(f.x, f.z, 55)) continue; const look = { ...f.look, kit: CLUBS[S.club].kit };
    drawKid(look, { M: T(f.x, 0, f.z, 0, Math.atan2(PLY.x - f.x, PLY.z - f.z), 0, 1), t: time + f.i, anim: f.happy > 0 ? 'juich' : Math.hypot(PLY.x - f.x, PLY.z - f.z) < 9 ? 'zwaai' : 'sta', name: '', num: '' }); }
  if (vis(HSPOT.school[0], HSPOT.school[2], 60)) drawKid({ huid: 1, haar: 'lang', hk: 3, g: 1, acc: 'bril', kit: 'npc_teach' }, { M: T(HSPOT.school[0], 0, HSPOT.school[2], 0, Math.atan2(PLY.x - HSPOT.school[0], PLY.z - HSPOT.school[2]), 0, 1.34), t: time + 2, anim: Math.hypot(PLY.x - HSPOT.school[0], PLY.z - HSPOT.school[2]) < 7 ? 'zwaai' : 'sta', name: 'LOTTE', num: '' });
  { const pe = NPC.pete; if (vis(pe.x, pe.z, 60)) { drawKid({ huid: 3, haar: 'pet', hk: 0, kit: 'npc_pete' }, { M: T(pe.x, 0, pe.z, 0, pe.yaw, 0, 1.12), t: time, anim: pe.kick > 0 ? 'kick' : pe.anim, ph: pe.ph, k: pe.kick > 0 ? 1 - pe.kick * 2 : 0, name: 'PETE', num: 10 });
      if (!PANNA) E.draw(ballM, T(pe.x + Math.sin(pe.yaw) * .4, .35 + Math.abs(Math.sin(time * 4.5)) * .9, pe.z + Math.cos(pe.yaw) * .4, time * 5, 0, 0, BR), OL); } }
  if (vis(HSPOT.jansen[0], 95.4, 60)) drawKid({ huid: 0, haar: 'knot', hk: 4, g: 1, acc: 'bril', kit: 'npc_gran' }, { M: T(HSPOT.jansen[0] + 1, 0, 95.2, 0, Math.atan2(PLY.x - HSPOT.jansen[0], PLY.z - 95.4), 0, 1.28), t: time + 5, anim: DOG.lost ? 'think' : 'zwaai', name: '', num: '' });
  if (vis(DOG.x, DOG.z, 60)) { const hop = DOG.hop > 0 ? Math.abs(Math.sin(DOG.hop * 12)) * .4 : Math.abs(Math.sin(DOG.ph)) * .06, M = T(DOG.x, hop, DOG.z, 0, DOG.yaw, 0, 1.15), o = { ...OL, tint: [1.4, 1.35, 1.25] }; E.draw(petM.dog, M, o); E.draw(tailM, X(M, T(0, .45, -.34, -.8, 0, Math.sin(time * 18) * .6)), o); }
  // lost golden balls
  for (let i = 0; i < LOST.length; i++) { if (S.lost && S.lost.includes(i)) continue; const [x, z] = LOST[i]; if (!vis(x, z, 60)) continue; E.draw(goldBallM, T(x, .4 + Math.sin(time * 2 + i) * .12, z, 0, time * 1.2 + i, 0, .3), OL); E.draw(ringM, T(x, .06, z, 0, time, 0, .6 + Math.sin(time * 3 + i) * .06), GLOWY); if (Math.random() < .05) PT.add({ p: [x + rr(-.4, .4), .3 + Math.random() * .6, z + rr(-.4, .4)], k: 2, c: [1, .85, .3], s0: .22, s1: 0, life: .6 }); }
  // number run rings
  if (RUN) for (const r of RUN.rings) { if (r.got) continue; const nx = r.n === RUN.seq[RUN.k]; E.draw(ringM, T(r.x, 1.4, r.z, Math.PI / 2, time * .5, 0, 1.4 + (nx ? Math.sin(time * 6) * .08 : 0)), { tint: nx ? [1, .8, .15] : [.3, .55, 1], noSh: true }); }
  // things that grow with your club: the billboard with your name, a golden statue (London Lightning)
  if (vis(44, 37, 90)) { const k = 'bb' + S.club + S.name + S.num, t = rtex(k, () => { const C = club(), dk = C.col === '#ffcc1f' || C.col === '#f2b51b'; return textTex(S.club >= 2 ? [`⭐ ${S.name} #${S.num} ⭐`, `the star of ${C.name}!`] : ['HOVE SPORT', 'come and play!'], { bg: C.col, c: dk ? '#13203d' : '#ffffff', c2: dk ? '#13203d' : '#ffe14d', w: 1024, h: 400, fs: 150, r: 10 }); }); E.draw(QUADM, T(44, 6.3, 37.19, 0, 0, 0, 9.2, 3.8, 1), { tex: t, noSh: true }); E.draw(QUADM, T(44, 6.3, 36.81, 0, Math.PI, 0, 9.2, 3.8, 1), { tex: t, noSh: true }); }
  if (S.club >= 4 && vis(15, -7, 80)) { E.draw(pedestalM, T(), NOOL); drawKid(myLook(), { M: T(15, 1.76, -7, 0, Math.PI, 0, 1.5), t: 0, anim: 'juich', name: S.name, num: S.num, gold: 1 }); }
  // photographers at the stadium entrance from Atlético Sol on
  if (S.club >= 3) for (let k = 0; k < 3; k++) { const x = -8.9 + k * 1.6, z = -5.4; if (!vis(x, z, 50)) continue; drawKid({ huid: k + 1, haar: 'kort', hk: k, kit: 'npc_blue' }, { M: T(x, 0, z, 0, Math.atan2(PLY.x - x, PLY.z - z), 0, 1.3), t: time + k, anim: 'foto', name: '', num: '' });
    if (Math.hypot(PLY.x - x, PLY.z - z) < 9 && Math.random() < .012) { const p = [x + Math.sin(Math.atan2(PLY.x - x, PLY.z - z)) * .5, 1.75, z + Math.cos(Math.atan2(PLY.x - x, PLY.z - z)) * .5]; PT.add({ p, k: 5, c: [1, 1, 1], s0: 1.6, s1: .4, life: .14, a: 1 }); E.light(p, 8, [2, 2, 2.2]); } }
}
// water, chimney smoke, steam of the fries: little particles
function hoodFx(dt) {
  if (vis(-8, 62, 70)) for (let k = 0; k < 3; k++) if (Math.random() < dt * 46) { const a = Math.random() * TAU; PT.add({ p: [-8 + Math.cos(a) * .2, 3.0, 62 + Math.sin(a) * .2], v: [Math.cos(a) * rr(1.1, 2), rr(2.2, 3.2), Math.sin(a) * rr(1.1, 2)], k: 1, c: [.82, .95, 1], a: .85, s0: .075, s1: .04, life: 1.15, gr: 8.5, gy: .5 }); }
  if (vis(-8, 62, 70) && Math.random() < dt * 14) { const a = Math.random() * TAU, R = 1.35; PT.add({ p: [-8 + Math.cos(a) * R, 2.3, 62 + Math.sin(a) * R], v: [Math.cos(a) * .9, .3, Math.sin(a) * .9], k: 1, c: [.82, .95, 1], a: .8, s0: .07, s1: .05, life: .75, gr: 8 }); }
  for (const [x, y, z, c] of CHIM) if (vis(x, z, 90) && Math.random() < dt * 2.6) PT.add({ p: [x, y, z], v: [rr(.1, .5), rr(.7, 1.1), rr(-.2, .1)], k: 0, c, a: .4, s0: .16, s1: .9, life: 3.6, dr: .2, fl: .2 });
}
const CHIM = [[21.3, 13.3, 15.7, [1, .97, .92]], [-12.8, 13.6, 17, [.95, .95, .97]], [4.6, 13.2, 79, [1, .97, .9]], ...HOUSES.filter((h, i) => i % 3 === 0).map((h, i) => [h.x - 1.7, 11, 101.2, [.93, .93, .96]])];
const NOOL = {}, GLOWY = { tint: [1, .8, .15], noSh: true };
const goldBallM = mk(b => { b.add(G.sphere(20, 14), T(), '#ffc51f', MT.metal); for (let k = 0; k < 12; k++) { const y = 1 - 2 * (k + .5) / 12, r = Math.sqrt(1 - y * y), a = k * 2.4, v = [Math.cos(a) * r, y, Math.sin(a) * r]; b.add(G.lathe([[0, .06], [.24, .03], [.26, 0]], 5), X(T(v[0] * .96, v[1] * .96, v[2] * .96), basisY(v)), '#b9790f', MT.metal); } });
const boxHeldM = mk(b => { b.add(G.rbox(.55, .24, .42, .03, 2), T(), '#ff9fc4', MT.paint); b.add(G.box(.57, .26, .09), T(), '#ffffff', MT.gloss); b.add(G.box(.09, .26, .44), T(), '#ffffff', MT.gloss); for (const s of [-1, 1]) b.add(G.torus(.07, .022, 0, TAU, 12, 5), T(s * .07, .16, 0, 0, 0, s * .5), '#ffffff', MT.gloss); });
const friesHeldM = mk(b => friesP(b, T(0, -.1, 0, 0, 0, 0, .72)));
const flowersHeldM = mk(b => { b.add(G.lathe([[.02, -.16], [.06, 0], [.15, .16], [.13, .16], [0, .02]], 12), T(), '#fff3dc', MT.cloth); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .04 * Math.sqrt(k); b.add(G.cyl(.008, .008, .3, 4), T(Math.cos(a) * r, .14, Math.sin(a) * r), '#4a9e3a', MT.leaf); b.add(SPHt, T(Math.cos(a) * r * 1.5, .3 - r * .3, Math.sin(a) * r * 1.5, 0, 0, 0, .062, .05, .062), ['#ff5f8f', '#ffcc1f', '#e3262b', '#ffffff', '#b46bff'][k % 5], MT.soft); } });