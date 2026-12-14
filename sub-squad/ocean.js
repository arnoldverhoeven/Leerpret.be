'use strict';
/* Sub Squad: the ocean residents, little sea critters and things to find.
   Loaded after chars.js: it swaps the space residents for sea creatures (same keys, so the worlds stay wired up). */

const fin = (b, x, y, z, sx, sy, sz, rz, col, aux = 6) => b.add(G.sphere(14, 8), T(x, y, z, 0, 0, rz, sx, sy, sz), col, aux);
const cone = (b, x, y, z, r, h, rx, ry, rz, col, aux = 6) => b.add(G.cyl(r, 0, h, 8), T(x, y, z, rx, ry, rz), col, aux);

/* ---------- Puff the Pufferfish (Sunny Shallows) — blows up like a balloon when he's happy ---------- */
const puffBody = mk(b => {
  sph(b, 0, 0, 0, .72, '#ffd23f', 6, .66, .7);
  sph(b, 0, -.18, .12, .6, '#fff6d8', 6, .46, .56);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; sph(b, Math.cos(a) * .45, .3 + Math.sin(a * 2) * .08, Math.sin(a) * .4 - .1, .11, '#e8a21f', 6, .09, .11); }
  for (let k = 0; k < 34; k++) { const n = randDir(); if (n[2] > .55 && n[1] > -.4) continue; const p = [n[0] * .7, n[1] * .64, n[2] * .68];
    b.add(G.cyl(.05, 0, .2, 6), X(basis(p, n, [0, 1, 0]), T(0, .08, 0)), '#c9831a', 6); }
  eyes(b, .28, .22, .5, .17);
  for (const s of [-1, 1]) sph(b, s * .28, .44, .54, .13, '#8a5a12', 6, .14, .04);
  b.add(G.torus(.1, .045, 0, TAU, 16, 8), T(0, -.12, .69), '#ff7a8a', 5);
  sph(b, 0, -.12, .7, .06, '#5a1a2a', 6, .06, .03);
  for (const s of [-1, 1]) sph(b, s * .48, -.02, .42, .1, '#ff9ab0', 6, .06, .05);
});
const puffFin = mk(b => fin(b, .22, 0, 0, .26, .06, .16, 0, '#ffb92f', 6));
const puffTail = mk(b => { fin(b, 0, .16, -.22, .06, .24, .22, 0, '#ffb92f'); fin(b, 0, -.16, -.22, .06, .24, .22, 0, '#ffb92f'); });

/* ---------- Sir Socktopus (Kelp Forest) — a posh octopus with a sock on every leg ---------- */
const sockCols = ['#ff4a4a', '#ffd21f', '#38d6ff', '#4fdc6a', '#ff7a2f', '#ff5fa8', '#ffffff', '#7d5cff'];
const sockHead = mk(b => {
  b.add(G.lathe([[0, -.1], [.55, -.05], [.72, .3], [.7, .7], [.55, 1.05], [.3, 1.25], [0, 1.3]], 26), T(), '#b46bff', 6);
  for (const [x, y, z, r] of [[.35, .9, .35, .07], [-.3, 1.05, .25, .06], [.5, .5, .4, .05], [-.48, .6, .42, .06], [.1, 1.18, .1, .05]]) sph(b, x, y, z, r, '#d8b0ff', 6);
  eyes(b, .24, .55, .58, .17);
  b.add(G.torus(.2, .025, 0, TAU, 18, 6), T(.24, .55, .74), '#ffcf3a', 5); b.add(G.cyl(.01, .01, .4, 4), T(.42, .35, .72, 0, 0, .3), '#ffcf3a', 5);
  b.add(G.torus(.13, .035, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .3, .68), '#4a1a6a', 6);
  for (const s of [-1, 1]) sph(b, s * .5, .32, .5, .1, '#ff9ab0', 6, .07, .05);
  b.add(G.cyl(.42, .42, .05, 22), T(0, 1.24, -.05, -.12), '#22223a', 5); b.add(G.cyl(.28, .28, .48, 20), T(0, 1.5, -.08, -.12), '#22223a', 5); b.add(G.cyl(.285, .285, .1, 20), T(0, 1.32, -.06, -.12), '#e8332a', 5);
});
const sockLeg = sockCols.map(c => mk(b => {
  for (let k = 0; k < 5; k++) { const u = k / 5, r = .17 - u * .07; sph(b, 0, -u * .2, .1 + u * .62, r, '#b46bff', 6, r * .85, r * 1.2); }
  b.add(G.capsule(.11, .22, 10), T(0, -.24, .92, Math.PI / 2 - .3), c, 5); b.add(G.torus(.11, .03, 0, TAU, 14, 6), T(0, -.14, .8, Math.PI / 2 - .3), '#ffffff', 5);
  sph(b, 0, -.33, 1.12, .12, c, 5, .1, .16);
}));

/* ---------- Crabby Carl (Coral Castle) — the crab king who walks sideways ---------- */
const carlBody = mk(b => {
  sph(b, 0, .62, 0, .66, '#ff4a3a', 6, .38, .5);
  sph(b, 0, .55, .12, .6, '#ffb08a', 6, .28, .4);
  for (let k = 0; k < 5; k++) sph(b, -.4 + k * .2, .88, -.1 + Math.abs(k - 2) * -.05, .07, '#ff7a5a', 6);
  for (const s of [-1, 1]) { b.add(G.cyl(.05, .05, .45, 8), T(s * .2, 1.05, .25, .25), '#ff4a3a', 6); sph(b, s * .2, 1.3, .32, .14, '#ffffff', 5); sph(b, s * .2, 1.31, .44, .07, '#151530', 5); sph(b, s * .22, 1.35, .49, .025, '#ffffff', 4);
    for (let k = 0; k < 3; k++) { b.add(G.capsule(.045, .3, 6), T(s * (.55 + k * .02), .4, -.25 + k * .22, 0, 0, s * 1.0), '#e8332a', 6); b.add(G.capsule(.035, .3, 6), T(s * .82, .14, -.25 + k * .22, 0, 0, s * .3), '#e8332a', 6); } }
  b.add(G.torus(.16, .035, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .62, .5), '#7a1a1a', 6);
  b.add(G.cyl(.26, .26, .2, 18), T(0, .98, -.02), '#ffcf3a', 5);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; b.add(G.cyl(.06, 0, .18, 6), T(Math.cos(a) * .24, 1.16, Math.sin(a) * .24 - .02), '#ffcf3a', 5); sph(b, Math.cos(a) * .27, .98, Math.sin(a) * .27 - .02, .04, ['#e8332a', '#38d6ff', '#4fdc6a'][k % 3], 5); }
});
const clawM = mk(b => { b.add(G.capsule(.08, .35, 8), T(0, -.2, 0), '#ff4a3a', 6); sph(b, 0, -.5, .05, .22, '#ff4a3a', 6, .2, .24); });
const pincerM = mk(b => b.add(G.cyl(.09, .02, .38, 8), T(0, .18, 0), '#e8332a', 6));

/* ---------- Jelly Jill (Jelly Lagoon) — a glowing jellyfish who can't stop dancing ---------- */
const jillBell = mk(b => {
  b.add(G.lathe([[0, 0], [.75, .02], [.82, .25], [.72, .62], [.45, .9], [0, 1.0]], 28), T(0, 1.5, 0), '#ff8fd0', 5);
  b.add(G.torus(.78, .09, 0, TAU, 28, 8), T(0, 1.52, 0, Math.PI / 2), '#ffb8e6', 5);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; sph(b, Math.cos(a) * .6, 2.15, Math.sin(a) * .5, .09, '#fff0fa', 4); }
  eyes(b, .22, 1.9, .62, .14);
  b.add(G.torus(.13, .03, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, 1.72, .7), '#7a1a4a', 6);
  for (const s of [-1, 1]) sph(b, s * .45, 1.75, .6, .1, '#ff5fa8', 6, .06, .04);
});
const jillTent = mk(b => { for (let k = 0; k < 6; k++) sph(b, Math.sin(k * 1.1) * .06, -k * .2, 0, .07 - k * .007, '#ffc8ee', 4); });

/* ---------- Grandpa Shelly (Volcano Vents) — an old sea turtle who sneezes bubbles ---------- */
const shellyBody = mk(b => {
  sph(b, 0, .78, 0, .85, '#5a8a3a', 6, .55, .95);
  sph(b, 0, .55, 0, .82, '#e8d08a', 6, .2, .9);
  for (const [x, z, r] of [[0, 0, .3], [.42, .3, .22], [-.42, .3, .22], [.42, -.32, .22], [-.42, -.32, .22], [0, .55, .2], [0, -.58, .2]]) sph(b, x, 1.08 - (Math.abs(x) + Math.abs(z)) * .3, z, r, '#7ab04a', 6, .08, r);
  sph(b, 0, .95, 1.05, .36, '#9ac86a', 6, .34, .38);
  eyes(b, .16, 1.08, 1.33, .1);
  for (const s of [-1, 1]) { b.add(G.torus(.12, .022, 0, TAU, 16, 6), T(s * .16, 1.08, 1.43), '#3a3a55', 5); sph(b, s * .17, 1.24, 1.32, .09, '#ffffff', 6, .04, .04); }
  b.add(G.cyl(.01, .01, .08, 4), T(0, 1.08, 1.44, 0, 0, Math.PI / 2), '#3a3a55', 5);
  b.add(G.torus(.11, .025, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .9, 1.38), '#2a4a1a', 6);
  sph(b, 0, .62, -1.0, .12, '#9ac86a', 6, .1, .18);
});
const flipM = mk(b => fin(b, .35, 0, 0, .42, .08, .2, 0, '#9ac86a'));

/* ---------- Nora the Narwhal (Frosty Fjord) — her horn twirls like a ribbon ---------- */
const noraBody = mk(b => {
  sph(b, 0, 1.1, 0, .62, '#9fb8d8', 6, .6, 1.05);
  sph(b, 0, .9, .1, .5, '#e8f2ff', 6, .4, .85);
  for (const [x, y, z] of [[.4, 1.4, -.2], [-.35, 1.5, .2], [.2, 1.6, -.6], [-.45, 1.2, -.5], [.3, 1.5, .45]]) sph(b, x, y, z, .08, '#6f8aae', 6, .05, .08);
  eyes(b, .3, 1.3, .82, .14);
  b.add(G.torus(.12, .03, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, 1.06, .98), '#2a3a5a', 6);
  for (const s of [-1, 1]) sph(b, s * .44, 1.08, .78, .1, '#ff9ab0', 6, .06, .04);
  b.add(G.torus(.56, .1, 0, TAU, 22, 8), T(0, 1.06, .05), '#e8332a', 6);
  b.add(G.rbox(.18, .5, .08, .04), T(.38, .62, .4, 0, 0, .3), '#e8332a', 6);
  for (let k = 0; k < 3; k++) b.add(G.rbox(.2, .06, .09, .02), T(.38, .77 - k * .14, .43, 0, 0, .3), '#ffffff', 6);
});
const hornM = mk(b => { b.add(G.cyl(.09, .01, 1.3, 12), T(0, .65, 0), '#fff6d8', 5); for (let k = 0; k < 6; k++) b.add(G.torus(.08 - k * .012, .018, 0, TAU, 12, 5), T(0, .15 + k * .2, 0, Math.PI / 2 + .3), '#e8d8a8', 5); });
const noraTail = mk(b => { b.add(G.cyl(.3, .12, .7, 12), T(0, 0, -.3, Math.PI / 2), '#9fb8d8', 6); fin(b, .25, 0, -.75, .38, .06, .2, 0, '#9fb8d8'); fin(b, -.25, 0, -.75, .38, .06, .2, 0, '#9fb8d8'); });

/* ---------- Nervous Norman (Treasure Trench) — a shark who is scared of everything ---------- */
const normBody = mk(b => {
  sph(b, 0, 1.05, 0, .62, '#7f93a8', 6, .6, 1.2);
  sph(b, 0, .85, .2, .5, '#f2f6fa', 6, .38, .95);
  b.add(G.cyl(.32, 0, .8, 4), T(0, 1.75, -.15, -.35, Math.PI / 4), '#6a7e94', 6);
  for (const s of [-1, 1]) { fin(b, s * .62, .78, .2, .5, .07, .22, s * -.5, '#6a7e94'); for (let k = 0; k < 3; k++) b.add(G.rbox(.02, .16, .03, .01), T(s * .52, 1.1, .45 - k * .1), '#5a6a80', 6); }
  eyes(b, .27, 1.35, .95, .15);
  for (const s of [-1, 1]) b.add(G.rbox(.24, .06, .06, .03), T(s * .27, 1.56, 1.0, 0, 0, s * -.35), '#4a5a70', 6);
  b.add(G.torus(.24, .05, Math.PI * .1, Math.PI * .9, 16, 6), T(0, .82, 1.1, 0, 0, 0, 1, .6, 1), '#4a2a3a', 6);
  for (let k = 0; k < 7; k++) b.add(G.cyl(.03, 0, .09, 4), T(-.21 + k * .07, .93 - Math.abs(k - 3) * .02, 1.13, Math.PI), '#ffffff', 5);
  for (const s of [-1, 1]) sph(b, s * .44, 1.1, .85, .08, '#ffb0c0', 6, .05, .04);
});
const normTail = mk(b => { b.add(G.cyl(.3, .1, .8, 12), T(0, 0, -.35, Math.PI / 2), '#7f93a8', 6); b.add(G.rbox(.07, .9, .35, .05), T(0, .15, -.82, .4), '#6a7e94', 6); });

/* ---------- Sergeant Seahorse (Lost City) — guards the old city and loves marching ---------- */
const horseBody = mk(b => {
  const pts = [[0, .35, -.25, .14], [0, .2, -.05, .16], [0, .3, .12, .2], [0, .55, .2, .27], [0, .85, .18, .3], [0, 1.15, .1, .28], [0, 1.4, .05, .22], [0, 1.6, .1, .2]];
  for (const [x, y, z, r] of pts) sph(b, x, y, z, r, '#ffb02e', 6);
  for (const [y, z] of [[.55, .44], [.85, .46], [1.15, .36]]) sph(b, 0, y, z, .2, '#ffe08a', 6, .2, .08);
  b.add(G.torus(.13, .07, 0, Math.PI * 1.5, 14, 8), T(0, .28, -.36, 0, Math.PI / 2, 0), '#ffb02e', 6);
  sph(b, 0, 1.82, .12, .26, '#ffb02e', 6, .24, .26);
  b.add(G.cyl(.1, .07, .45, 10), T(0, 1.72, .5, Math.PI / 2 + .35), '#ffb02e', 6);
  eyes(b, .16, 1.9, .26, .1);
  for (let k = 0; k < 4; k++) b.add(G.cyl(.05, 0, .16, 5), T(0, 2.06 - k * .2, -.12 - k * .03, -.6), '#ff7a2f', 6);
  b.add(G.cyl(.18, .2, .32, 16), T(0, 2.12, .1), '#2a3a8a', 5); b.add(G.rbox(.4, .04, .22, .02), T(0, 1.98, .26), '#151530', 5); sph(b, 0, 2.3, .1, .06, '#e8332a', 5);
  for (const s of [-1, 1]) sph(b, s * .18, 1.78, .3, .06, '#ff8a6a', 6, .04, .03);
});
const horseFin = mk(b => fin(b, 0, 0, -.12, .04, .2, .16, 0, '#ffe08a', 5));

/* ---------- Captain Squawk gets a fishbowl diving helmet; Bubbles is a real whale now ---------- */
const bowlM = mk(b => sph(b, 0, 0, 0, 1, '#cdeeff', 5));

/* ---------- small sea critters ---------- */
const clownM = mk(b => {
  sph(b, 0, .45, 0, .32, '#ff7a1f', 6, .26, .42);
  for (const z of [.18, -.14]) b.add(G.torus(.27, .05, 0, TAU, 16, 6), T(0, .45, z, 0, 0, 0, 1, 1.05, .5), '#ffffff', 6);
  fin(b, 0, .45, -.5, .04, .2, .14, 0, '#ff7a1f'); fin(b, 0, .72, -.05, .03, .1, .18, 0, '#ff7a1f');
  for (const s of [-1, 1]) { sph(b, s * .14, .52, .3, .08, '#ffffff', 5); sph(b, s * .16, .52, .35, .04, '#151530', 5); }
});
const lanternM = mk(b => {
  sph(b, 0, .45, 0, .3, '#2a3a7a', 6, .25, .4);
  fin(b, 0, .45, -.48, .04, .18, .14, 0, '#2a3a7a');
  b.add(G.cyl(.015, .015, .35, 5), T(0, .82, .2, .6), '#2a3a7a', 6); sph(b, 0, .95, .36, .08, '#ffffff', 4);
  for (const s of [-1, 1]) { sph(b, s * .13, .52, .28, .08, '#ffffff', 5); sph(b, s * .15, .52, .33, .04, '#151530', 5); }
});
const sealM = mk(b => {
  sph(b, 0, .42, 0, .4, '#ffffff', 6, .36, .5); sph(b, 0, .78, .25, .3, '#ffffff', 6);
  for (const s of [-1, 1]) { sph(b, s * .12, .85, .48, .08, '#151530', 5); sph(b, s * .14, .88, .53, .025, '#ffffff', 4); fin(b, s * .35, .2, .18, .2, .05, .12, s * .4, '#e8eef6'); }
  sph(b, 0, .74, .54, .06, '#151530', 5); for (const s of [-1, 1]) b.add(G.cyl(.006, .006, .22, 3), T(s * .1, .72, .52, 0, 0, Math.PI / 2), '#8a8aa0', 6);
});
const turtleM = mk(b => {
  sph(b, 0, 0, 0, .55, '#5a9a3a', 6, .32, .62); sph(b, 0, -.1, 0, .5, '#e8d08a', 6, .12, .58);
  sph(b, 0, .02, .66, .2, '#9ac86a', 6);
  for (const s of [-1, 1]) { sph(b, s * .09, .1, .82, .06, '#ffffff', 5); sph(b, s * .1, .1, .87, .03, '#151530', 5); fin(b, s * .55, -.05, .25, .3, .05, .13, s * -.2, '#9ac86a'); fin(b, s * .4, -.05, -.4, .18, .05, .1, 0, '#9ac86a'); }
  for (const [x, z] of [[0, 0], [.25, .2], [-.25, .2], [.25, -.22], [-.25, -.22]]) sph(b, x, .26, z, .13, '#7ab04a', 6, .05, .13);
});
const jellyM = mk(b => {
  b.add(G.lathe([[0, 0], [1, .05], [.95, .4], [.65, .8], [0, .95]], 22), T(), '#b8a8ff', 5);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; for (let j = 0; j < 5; j++) sph(b, Math.cos(a) * .55 + Math.sin(j + k) * .06, -.25 - j * .35, Math.sin(a) * .55, .07, '#d8ccff', 4); }
});
const shellM = mk(b => { sph(b, 0, .12, 0, .55, '#ffb8a0', 6, .14, .5); for (let k = 0; k < 7; k++) { const a = -.9 + k * .3; b.add(G.rbox(.07, .06, .5, .03), T(Math.sin(a) * .22, .24, Math.cos(a) * .22 - .05, 0, a, 0), '#ff9a80', 6); }
  b.add(G.rbox(.34, .14, .2, .05), T(0, .1, -.48), '#ff9a80', 6); });
const sockM = mk(b => { b.add(G.capsule(.16, .4, 10), T(0, .38, 0), '#ff4a4a', 5); b.add(G.capsule(.15, .25, 10), T(0, .1, .2, Math.PI / 2), '#ff4a4a', 5);
  for (let k = 0; k < 3; k++) b.add(G.torus(.165, .04, 0, TAU, 14, 6), T(0, .35 + k * .17, 0, Math.PI / 2), '#ffffff', 5); });
const crownM = mk(b => { b.add(G.cyl(.4, .4, .3, 20), T(0, .15, 0), '#ffcf3a', 5); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.cyl(.09, 0, .3, 6), T(Math.cos(a) * .38, .44, Math.sin(a) * .38), '#ffcf3a', 5); sph(b, Math.cos(a) * .4, .16, Math.sin(a) * .4, .06, ['#e8332a', '#38d6ff', '#4fdc6a'][k % 3], 5); } });
const conchM = mk(b => { b.add(G.lathe([[0, 0], [.18, .1], [.42, .45], [.45, .75], [.25, 1.0], [.05, 1.25], [0, 1.3]], 18), T(0, .1, 0, Math.PI / 2 - .3, 0, 0), '#ffcfb8', 6);
  for (let k = 0; k < 4; k++) b.add(G.torus(.42 - k * .08, .04, 0, TAU, 16, 5), T(0, .1 + .3 * Math.sin(.3), .35 + k * .25, -.3), '#ffa88a', 6); b.add(G.cyl(.28, .2, .1, 16), T(0, .1, 0, Math.PI / 2 - .3), '#ff8fb3', 6); });
const pearlM = mk(b => { sph(b, 0, .5, 0, .42, '#fff6fa', 5); sph(b, .14, .66, .3, .08, '#ffffff', 4); });
const toothM = mk(b => { b.add(G.cyl(.3, 0, .8, 3), T(0, .45, 0), '#fffaf0', 5); b.add(G.rbox(.5, .14, .2, .05), T(0, .07, 0), '#f2e6cc', 6); });
const purseM = mk(b => { b.add(G.rbox(.9, .14, .5, .1), T(0, .2, 0), '#4a3a2a', 6); for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(G.torus(.12, .03, 0, Math.PI * 1.5, 10, 5), T(s * .55, .25, z * .25, Math.PI / 2, 0, 0), '#5a4a3a', 6); });
const iceM = mk(b => { b.add(G.cyl(.35, .35, .9, 6), T(0, .55, 0), '#cfeeff', 5); b.add(G.cyl(.35, 0, .4, 6), T(0, 1.2, 0), '#e6f8ff', 5); b.add(G.cyl(0, .35, .2, 6), T(0, 0, 0), '#bfe6ff', 5); });
const kelpLeafM = mk(b => { sph(b, 0, .1, 0, .5, '#5abf3a', 3, .05, .22); sph(b, .1, .12, .1, .3, '#8fe06a', 3, .04, .14); });

/* ---------- props for the reefs ---------- */
const diveFlagM = mk(b => { b.add(G.cyl(.06, .06, 3, 8), T(0, 1.5, 0), '#c9d2e8', 5); b.add(G.rbox(1.2, .7, .05, .05), T(.62, 2.6, 0), '#e8332a', 6); b.add(G.rbox(1.38, .14, .06, .03), T(.62, 2.6, 0, 0, 0, -.52), '#ffffff', 6); });
const spongeM = mk(b => { b.add(G.cyl(2.1, 2.2, 1, 9), T(0, .5, 0), '#ffd84a', 6); for (let k = 0; k < 12; k++) { const a = k * 2.39, r = .4 + (k % 4) * .4; b.add(G.cyl(.18, .18, .06, 10), T(Math.cos(a) * r, 1.0, Math.sin(a) * r), '#d9a520', 6); } });
const clamM = mk(b => { sph(b, 0, .35, 0, 1.4, '#6a5ac8', 6, .4, 1.2); for (let k = 0; k < 7; k++) b.add(G.rbox(.12, .1, 2.2, .04), T(-.9 + k * .3, .62, 0, 0, (k - 3) * .12, 0), '#8a7ae8', 6);
  b.add(G.sphere(16, 10), T(0, .75, -.9, -1.0, 0, 0, 1.4, .3, 1.2), '#7d6ae0', 6); sph(b, 0, .75, .1, .38, '#fff6fa', 5); });
const ventM = mk(b => { b.add(G.lathe([[2.2, 0], [1.6, .6], [1.1, 1.4], [.8, 1.6], [0, 1.6]], 18), T(), '#4a4a5a', 8); b.add(G.disc(16), T(0, 1.62, 0, 0, 0, 0, .7), '#ff8a3a', 4); });
const anchorM = mk(b => { b.add(G.cyl(.25, .25, 5, 10), T(0, 2.5, 0, 0, 0, .1), '#5a6070', 5); b.add(G.torus(.55, .15, 0, TAU, 16, 6), T(-.25, 5.3, 0), '#5a6070', 5); b.add(G.rbox(2.4, .3, .3, .1), T(-.2, 4.2, 0), '#5a6070', 5);
  b.add(G.torus(1.6, .25, Math.PI * 1.1, Math.PI * 1.9, 18, 6), T(.15, 1.7, 0, 0, 0, Math.PI), '#5a6070', 5); for (const s of [-1, 1]) b.add(G.cyl(.4, 0, .7, 4), T(.15 + s * 1.55, 1.75, 0, 0, 0, s * .6), '#5a6070', 5); });
const columnM = mk(b => { b.add(G.cyl(.8, .8, 6, 16), T(0, 3, 0), '#f2ece0', 6); b.add(G.rbox(2, .5, 2, .08), T(0, 6.2, 0), '#e8e0d0', 6); b.add(G.rbox(2, .4, 2, .08), T(0, .2, 0), '#e8e0d0', 6); });
const tubeM = mk(b => { for (let k = 0; k < 5; k++) { const x = Math.cos(k * 2.4) * .5, z = Math.sin(k * 2.4) * .5, h = 2 + (k % 3); b.add(G.cyl(.2, .22, h, 10), T(x, h / 2, z), '#f2ece0', 6); sph(b, x, h + .1, z, .26, '#e8332a', 3, .2, .26); } });
const anemoneM = mk(b => { b.add(G.cyl(.6, .7, .5, 16), T(0, .25, 0), '#7a3aa8', 6); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = .3 + (k % 2) * .25; b.add(G.capsule(.07, .5, 6), T(Math.cos(a) * r, .8, Math.sin(a) * r, Math.sin(a) * .3, 0, -Math.cos(a) * .3), '#ff9ad8', 3); } });
const starfishM = mk(b => b.add(starGeo(1, .38, .18), T(0, .1, 0, Math.PI / 2), '#ff7a3a', 6));

Object.assign(CH, {
  moo: { name: 'Puff the Pufferfish', snd: 'puff',
    greet: ['Hiya, little diver! I\'m Puff! Welcome to Sunny Shallows!', 'Ooh, a submarine! Don\'t worry, I only puff up when I\'m happy!'],
    good: ['PUFF! Sorry, I\'m just so happy!', 'Fin-tastic!', 'Puff-ect answer!', 'You\'re o-fish-ally brilliant!'],
    bad: ['Hmm, not quite. Try another one!', 'Oops! Have another go, buddy.'],
    draw(W, t, act) {
      const inf = act >= 0 ? Math.sin(Math.PI * Math.min(1, act * 1.3)) : 0, s = 1 + inf * .55, bob = Math.sin(t * 1.8) * .12;
      const B = X(W, T(0, 1.15 + bob + inf * .3, 0, Math.sin(t * 1.1) * .06, Math.sin(t * .6) * .35, 0, s, s, s));
      part(B, puffBody);
      for (const k of [-1, 1]) part(B, puffFin, T(k * .55, -.05, .1, 0, k > 0 ? 0 : Math.PI, Math.sin(t * 12 + k) * .5));
      part(B, puffTail, T(0, 0, -.68, 0, Math.sin(t * 6) * .4, 0));
    } },
  gloop: { name: 'Sir Socktopus', snd: 'boing',
    greet: ['Good day! I am Sir Socktopus. Welcome to my Kelp Forest!', 'Eight legs, eight socks! One must look smart under the sea.'],
    good: ['Splendid! Simply splendid!', 'Jolly good show!', 'Eight cheers for you!', 'Top hat, top answer!'],
    bad: ['Oh dear, not quite. Do try again!', 'A small slip of the tentacle! Have another go.'],
    draw(W, t, act) {
      const j = act >= 0 ? Math.sin(Math.PI * act) * .8 : 0, sp = act >= 0 ? TAU * ease(act) : Math.sin(t * .5) * .25;
      const B = X(W, T(0, .55 + j + Math.sin(t * 1.6) * .06, 0, 0, sp, 0));
      part(B, sockHead, T(0, .05, 0));
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2, w = act >= 0 ? Math.sin(t * 14 + k) * .6 : Math.sin(t * 2.4 + k * .8) * .22;
        part(B, sockLeg[k], T(Math.sin(a) * .3, .1, Math.cos(a) * .3, -.1 + w, a, 0)); }
    } },
  fizz: { name: 'Crabby Carl', snd: 'snip',
    greet: ['Snip snap! I\'m King Carl of Coral Castle! Bow, please. Sideways!', 'Welcome to my castle! Mind the bubbles, they tickle my shell.'],
    good: ['SNIP SNAP! Correct!', 'Royally right!', 'Crab-tastic!', 'A crown-worthy answer!'],
    bad: ['Snip... not quite. Try again!', 'Hmm, that went a bit sideways. Another go!'],
    draw(W, t, act) {
      const side = act >= 0 ? Math.sin(act * TAU * 2) * .6 : Math.sin(t * .8) * .25, j = act >= 0 ? Math.abs(Math.sin(act * TAU * 2)) * .3 : 0;
      const B = X(W, T(side, j, 0, 0, Math.sin(t * .4) * .2, Math.sin(t * 6) * .03));
      part(B, carlBody);
      for (const s of [-1, 1]) { const up = act >= 0 ? 2.4 : 1.2 + Math.sin(t * 1.5 + s) * .15, snap = Math.max(0, Math.sin(t * (act >= 0 ? 16 : 3) + s)) * .5;
        const C = T(s * .6, .7, .35, -.3, 0, s * up);
        part(B, clawM, C); part(B, pincerM, X(C, T(0, -.6, .1, 0, 0, s * (.2 + snap)))); part(B, pincerM, X(C, T(0, -.6, .1, 0, 0, -s * (.2 + snap)))); }
    } },
  dave: { name: 'Jelly Jill', snd: 'disco',
    greet: ['Hiii! I\'m Jelly Jill! Welcome to Jelly Lagoon, let\'s dance!', 'Can you feel the beat? Blub, 2, 4, 6, 8!'],
    good: ['Glow-tastic!', 'You\'ve got the wiggle!', 'Shine on, superstar!', 'Jelly-bration time!'],
    bad: ['Oopsie, wrong step! Try again.', 'Not quite, but nice wiggle!'],
    draw(W, t, act) {
      const pulse = Math.sin(t * 3.2), sp = act >= 0 ? TAU * 2 * ease(act) : Math.sin(t * 1.4) * .4;
      const B = X(W, T(0, .35 + pulse * .12 + (act >= 0 ? Math.sin(Math.PI * act) : 0), 0, 0, sp, Math.sin(t * 2) * .08));
      const glow = act >= 0 ? [1.4, 1.1 + .4 * Math.sin(act * 30), 1.4] : [1, 1, 1];
      part(B, jillBell, T(0, 0, 0, 0, 0, 0, 1 - pulse * .06, 1 + pulse * .08, 1 - pulse * .06), { ...OL, tint: glow });
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; part(B, jillTent, T(Math.cos(a) * .5, 1.5, Math.sin(a) * .45, Math.sin(t * 3 + k) * .3, 0, Math.cos(t * 2.6 + k) * .25), { noShadow: true }); }
    } },
  harry: { name: 'Grandpa Shelly', snd: 'achoo',
    greet: ['Well hello there, young diver! I\'m Grandpa Shelly. I\'m 150 years old!', 'Welcome to Volcano Vents! Lovely and warm down here. Ah... ah... CHOO!'],
    good: ['Ah-CHOO! Oh, excuse me. That\'s correct!', 'Shell-ebrate!', 'Right as rain, young one!', 'Turtle-y awesome!'],
    bad: ['Not quite, young one. Take your time!', 'Slow and steady! Try again.'],
    draw(W, t, act) {
      const sn = act >= 0 && act < .35 ? Math.sin(act / .35 * Math.PI) : 0, br = 1 + Math.sin(t * 1.4) * .02;
      const B = X(W, T(0, .15 + sn * .4, 0, -sn * .25, Math.sin(t * .4) * .3, 0, br, 1 / br, br));
      part(B, shellyBody);
      for (const s of [-1, 1]) { part(B, flipM, T(s * .75, .65, .45, 0, s > 0 ? -.3 : Math.PI + .3, Math.sin(t * (act >= 0 ? 10 : 2) + s) * .3)); part(B, flipM, T(s * .6, .55, -.6, 0, s > 0 ? .4 : Math.PI - .4, 0, .6, 1, .6)); }
      if (act >= 0 && act < .9) { const p = act / .9; for (let i = 0; i < 7; i++) { const q = clamp(p * 1.4 - i * .07, 0, 1); if (q <= 0) continue;
        E.draw(bubbleM, X(B, T(Math.sin(i * 2.3) * .5 * q, 1.0 + q * (.8 + i * .2), 1.5 + q * 1.4, 0, 0, 0, .08 + q * .16)), { alpha: .55 * (1 - q), noShadow: true }); } }
    } },
  penny: { name: 'Nora the Narwhal', snd: 'brr',
    greet: ['Brrr-illiant, a visitor! I\'m Nora! Welcome to Frosty Fjord!', 'Careful, the ice is super slippy! Wheee!'],
    good: ['Cool as ice!', 'Horn-tastic!', 'Snow way, that\'s right!', 'Brrr-avo!'],
    bad: ['Brrr, not quite! Try again.', 'Oops, that one melted. Another try!'],
    draw(W, t, act) {
      const j = act >= 0 ? Math.sin(Math.PI * act) * 1.2 : 0, roll = act >= 0 ? TAU * ease(act) : 0;
      const B = X(W, T(0, .25 + j + Math.sin(t * 1.5) * .1, 0, Math.sin(t * 1.2) * .05, Math.sin(t * .5) * .3, 0));
      const R = X(B, T(0, 1.1, 0, 0, 0, roll));
      part(R, noraBody, T(0, -1.1, 0));
      part(R, hornM, X(T(0, .15, .98, Math.PI / 2 - .25), T(0, 0, 0, 0, act >= 0 ? t * 20 : t * 2, 0)));
      part(R, noraTail, T(0, 0, -.95, Math.sin(t * 3) * .25, 0, 0));
      for (const s of [-1, 1]) part(R, flipM, T(s * .55, -.35, .35, 0, s > 0 ? -.3 : Math.PI + .3, Math.sin(t * 3 + s) * .3), { ...OL, tint: [.85, .95, 1.2] });
    } },
  terry: { name: 'Nervous Norman', snd: 'gulp',
    greet: ['Eek! Oh... it\'s you. Hi! I\'m Norman. I\'m a shark, but please don\'t be scared. I\'m scared enough for both of us.', 'W-welcome to Treasure Trench! Is it dark here or is it just me?'],
    good: ['Phew! You got it!', 'Jaw-some! Not scary at all!', 'Fin-credible!', 'You make me feel brave!'],
    bad: ['Eep! Not quite. It\'s okay, try again!', 'Gulp... wrong one. You got this!'],
    draw(W, t, act) {
      const shiver = act < 0 ? Math.sin(t * 40) * .012 : 0, jump = act >= 0 ? Math.sin(Math.PI * act) * 1.1 : 0;
      const B = X(W, T(shiver, .25 + jump + Math.sin(t * 1.3) * .1, 0, act >= 0 ? -.3 * Math.sin(Math.PI * act) : 0, Math.sin(t * .5) * .3, Math.sin(t * .9) * .05));
      part(B, normBody); part(B, normTail, T(0, 1.05, -1.1, 0, Math.sin(t * (act >= 0 ? 12 : 4)) * .35, 0));
    } },
  squawk: { name: 'Captain Squawk', snd: 'squawk',
    greet: ['Squawk! Ahoy, matey! Welcome to Shipwreck Bay! Shipwreck Bay!', 'Arrr! A new pirate! A new pirate! Like my fishbowl? Squawk!'],
    good: ['Squawk! Correct! Correct!', 'Shiver me timbers, that\'s right! That\'s right!', 'Pieces of eight! Pieces of eight!', 'Arrr-mazing! Arrr-mazing!'],
    bad: ['Squawk! Wrong way, matey! Try again!', 'Arrr, not quite! Not quite!'],
    draw(W, t, act) {
      const fly = act >= 0 ? Math.sin(Math.PI * act) * 1.8 : 0, fl = act >= 0 ? 24 : 4;
      const B = X(W, T(0, fly + Math.abs(Math.sin(t * 2)) * .05, 0, 0, act >= 0 ? TAU * ease(act) : Math.sin(t * .7) * .3, Math.sin(t * 1.4) * .06));
      part(B, squawkBody);
      for (const s of [-1, 1]) part(B, wingP, T(s * .48, 1.15, -.05, 0, 0, s * (.25 + Math.abs(Math.sin(t * fl)) * (act >= 0 ? 1.3 : .2))));
      E.draw(bowlM, X(B, T(0, 1.65, .05, 0, 0, 0, .58)), { alpha: .22, noShadow: true });
    } },
  teddy: { name: 'Sergeant Seahorse', snd: 'toot',
    greet: ['Ten-HUT! Sergeant Seahorse reporting! Welcome to the Lost City!', 'Left, right, left! Hello, young diver!'],
    good: ['Ten out of ten, soldier!', 'Salute! Correct!', 'Marvellous marching math!', 'Sea-riously good!'],
    bad: ['At ease! Try that one again.', 'Hmm, not quite. Quick march to another answer!'],
    draw(W, t, act) {
      const hop = act >= 0 ? Math.abs(Math.sin(act * 15)) * .5 : Math.abs(Math.sin(t * 2.2)) * .08, sp = act >= 0 ? TAU * ease(act) : Math.sin(t * .5) * .25;
      const B = X(W, T(0, .3 + hop + Math.sin(t * 1.4) * .08, 0, Math.sin(t * 2.2) * .05, sp + .75, 0, 1.15, 1.15, 1.15));
      part(B, horseBody); part(B, horseFin, T(0, 1.05, -.2, 0, Math.sin(t * 18) * .5, 0));
    } },
  bubbles: { name: 'Bubbles the Blue Whale', snd: 'whale',
    greet: ['Hellooooo, little diver! I\'m Bubbles! Welcome to Rainbow Reef!', 'Blub blub! You came all this way down? You\'re amazing!'],
    good: ['Whale done!', 'That\'s fin-tastic!', 'Splash-tastic!', 'You\'re a rainbow superstar!'],
    bad: ['Ooh, not quite. Let\'s try again, sweetie!', 'Blub blub... have another go!'],
    draw: CH.bubbles.draw }
});
const airM = mk(b => {
  b.add(G.cyl(.55, .55, 2.2, 18), T(-.35, 1.1, 0), '#2f8fe8', 5); b.add(G.cyl(.55, .55, 2.2, 18), T(.75, 1.1, 0), '#ffd21f', 5);
  sph(b, -.35, 2.2, 0, .55, '#2f8fe8', 5); sph(b, .75, 2.2, 0, .55, '#ffd21f', 5);
  b.add(G.rbox(.6, .5, .1, .05), T(.2, 1.2, .55), '#151530', 5); b.add(G.rbox(.3, .14, .03, .03), T(.2, 1.2, .61), '#4fdc6a', 4);
  b.add(G.torus(.35, .07, 0, Math.PI, 14, 6), T(.2, 2.7, 0), '#c9d2e8', 5); sph(b, .2, 3.15, 0, .22, '#ffffff', 4);
});
PILOTS.cat.name = 'Scuba Cat';
