'use strict';
/* The 10 robot worlds: colours, props, friends and roaming gimmicks. */
const PR = {};
function buildProps() {
  // ---- junkyard ----
  PR.tire = mk(b => { b.add(tor(.9, .38, 36, 16), ph(0, 0, 0, Math.PI / 2), '#26282f', 6); b.add(cylG(.55, .55, .2), ph(0, 0, 0), '#9aa3ad', 5); });
  PR.tires = mk(b => { for (let k = 0; k < 3; k++) { b.add(tor(.9, .38, 36, 16), ph(Math.sin(k) * .15, .38 + k * .72, 0, 0, k, 0), '#26282f', 6); } });
  PR.washer = mk(b => { b.add(BOX(2.2, 2.4, 2, .25), ph(0, 1.2, 0), '#f2f4f7', 5); b.add(tor(.62, .12, 32, 10), ph(0, 1.25, 1.02), '#9aa3ad', 5); b.add(SPH, ph(0, 1.25, .98, 0, 0, 0, .55, .55, .12), '#8fd3f4', 5); b.add(BOX(2.3, .35, 2.1, .1), ph(0, 2.5, 0), RED, 6); b.add(SPHs, ph(-.6, 2.1, 1.02, 0, 0, 0, .1), '#ffcc1f', 5); b.add(BOX(.6, 1, .05, .1), ph(.3, .55, 1.02), '#3a2418', 6); });
  PR.screwTree = mk(b => { b.add(CY, ph(0, 1.8, 0, 0, 0, 0, .22, 3.6, .22), '#b8c0c8', 5); for (let k = 0; k < 9; k++) b.add(tor(.24, .05, 20, 6), ph(0, .3 + k * .38, 0, Math.PI / 2 + .25), '#9aa3ad', 5); b.add(cylG(.6, .6, .3, 6), ph(0, 3.7, 0), '#8a939d', 5);
    for (const [x, y, z, s] of [[0, 4.4, 0, 1.2], [.9, 4.1, .3, .8], [-.8, 4.2, -.2, .85], [.2, 4.0, -.9, .75], [-.3, 4.1, .9, .8]]) b.add(SPH, ph(x, y, z, 0, 0, 0, s), '#4cb54a', 3); });
  PR.drum = mk(b => { b.add(CY, ph(0, .7, 0, 0, 0, 0, .55, 1.4, .55), '#2f6fe0', 5); for (const y of [.3, 1.1]) b.add(tor(.56, .04), ph(0, y, 0, Math.PI / 2), '#1d3f8a', 5); });
  PR.crane = mk(b => { b.add(BOX(.5, 7, .5, .05), ph(0, 3.5, 0), '#ff8a1f', 6); b.add(BOX(6, .45, .45, .05), ph(2.5, 7, 0), '#ff8a1f', 6); for (let k = 0; k < 7; k++) b.add(BOX(.08, .5, .6, .02), ph(0, .5 + k, 0, 0, 0, .6), '#c25f00', 6); });
  PR.magnet = mk(b => { b.add(CY, ph(0, 1.4, 0, 0, 0, 0, .03, 2.8, .03), '#2a2f40', 5); b.add(lathe([[0, 0], [.9, 0], [.9, .35], [0, .35]]), ph(0, -.2, 0), RED, 5); b.add(BOX(.25, .5, .25, .04), ph(-.6, -.4, 0), CHROME, 5); b.add(BOX(.25, .5, .25, .04), ph(.6, -.4, 0), CHROME, 5); });
  PR.gear = mk(b => { b.add(cylG(1, 1, .3), ph(0, 0, 0, Math.PI / 2), '#ffcc1f', 5); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.add(BOX(.3, .3, .3, .05), ph(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0, 0, 0, a), '#ffcc1f', 5); } b.add(cylG(.3, .3, .34), ph(0, 0, 0, Math.PI / 2), '#8a6d00', 5); });
  PR.nut = mk(b => { b.add(cylG(.35, .35, .16, 6), ph(0, 0, 0, Math.PI / 2), '#ffd34d', 5); b.add(cylG(.16, .16, .18), ph(0, 0, 0, Math.PI / 2), '#7a5d00', 5); });
  PR.spring = mk(b => { b.add(cylG(.9, .9, .2), ph(0, .1, 0), '#3fa34d', 5); for (let k = 0; k < 4; k++) b.add(tor(.55, .07, 24, 8), ph(0, .3 + k * .14, 0, Math.PI / 2), CHROME, 5); b.add(cylG(.8, .8, .16), ph(0, .9, 0), '#ffcc1f', 5); });
  // ---- candy ----
  PR.lolly = mk(b => { b.add(CY, ph(0, 1.6, 0, 0, 0, 0, .09, 3.2, .09), '#fffdf5', 6); b.add(cylG(1, 1, .3, 36), ph(0, 3.6, 0, Math.PI / 2), '#ff5fa2', 5); for (let k = 0; k < 3; k++) b.add(tor(.3 + k * .22, .06, 30, 8), ph(0, 3.6, .16), k % 2 ? '#fff' : '#ffd34d', 5); });
  PR.cupcake = mk(b => { b.add(cylG(.9, 1.15, 1.2, 20), ph(0, .6, 0), '#7fd3f7', 6); b.add(lathe([[0, 0], [1.25, 0], [1.1, .5], [.7, .95], [.25, 1.3], [0, 1.4]]), ph(0, 1.2, 0), '#ffb3d1', 5); b.add(SPH, ph(0, 2.75, 0, 0, 0, 0, .3), RED, 5); b.add(BOX(.5, .7, .1, .1), ph(0, .45, 1.07), '#3a2418', 6); for (let k = 0; k < 7; k++) b.add(BOX(.08, .08, .2, .04), ph(Math.sin(k * 2.4) * .8, 1.9 + (k % 3) * .2, Math.cos(k * 2.4) * .8, 0, k, .5), ['#ffcc1f', '#3fa34d', '#2f9be0'][k % 3], 6); });
  PR.gumball = mk(b => { b.add(SPH, ph(0, 2.4, 0, 0, 0, 0, 1.1), '#d8f3ff', 5); for (let k = 0; k < 14; k++) b.add(SPHs, ph(Math.sin(k * 2.3) * .55, 2.1 + (k % 4) * .2, Math.cos(k * 1.7) * .55, 0, 0, 0, .22), ['#e5392f', '#ffcc1f', '#3fa34d', '#2f9be0', '#e85a9b'][k % 5], 5); b.add(cylG(.7, .9, 1.4, 24), ph(0, .7, 0), RED, 5); b.add(BOX(.4, .4, .2, .05), ph(0, .9, .85), CHROME, 5); });
  PR.cane = mk(b => { for (let k = 0; k < 10; k++) b.add(CY, ph(0, .15 + k * .3, 0, 0, 0, 0, .14, .3, .14), k % 2 ? '#fff' : RED, 5); b.add(tor(.35, .14, 24, 10, 0, Math.PI), ph(.35, 3.1, 0), RED, 5); });
  PR.donut = mk(b => { b.add(tor(.9, .45, 32, 14), ph(0, .5, 0, Math.PI / 2), '#d89a52', 6); b.add(tor(.9, .4, 32, 14, 0, TAU), ph(0, .62, 0, Math.PI / 2, 0, 0, 1, 1, .7), '#ff8fc8', 5); });
  // ---- fridge ----
  PR.iceBlock = mk(b => b.add(BOX(1.6, 1.6, 1.6, .2), ph(0, .8, 0), '#bfeaff', 5));
  PR.milk = mk(b => { b.add(BOX(1.2, 2.2, 1.2, .08), ph(0, 1.1, 0), '#ffffff', 6); b.add(BOX(1.24, .9, 1.24, .05), ph(0, 1.1, 0), '#2f80e0', 6); b.add(BOX(.9, .5, 1.2, .05), ph(0, 2.4, 0, 0, 0, .78), '#ffffff', 6); });
  PR.snowbot = mk(b => { b.add(SPH, ph(0, .9, 0, 0, 0, 0, .9), '#fff', 6); b.add(SPH, ph(0, 2.1, 0, 0, 0, 0, .6), '#fff', 6); b.add(CONE, ph(0, 2.1, .7, Math.PI / 2, 0, 0, .1, .4, .1), '#ff8a1f', 6); for (const s of [-1, 1]) b.add(SPHs, ph(s * .2, 2.3, .52, 0, 0, 0, .07), '#151826', 5); b.add(CY, ph(0, 2.75, 0, 0, 0, 0, .4, .5, .4), '#2a2f40', 6); });
  PR.peas = mk(b => { b.add(BOX(1.4, 1.8, .5, .3), ph(0, .9, 0), '#3fa34d', 6); for (let k = 0; k < 3; k++) b.add(SPHs, ph(-.3 + k * .3, 1, .28, 0, 0, 0, .14), '#9be05a', 6); });
  // ---- pinball ----
  PR.bumper = mk(b => { b.add(cylG(1.1, 1.1, .5), ph(0, .25, 0), '#1b1f3a', 5); b.add(cylG(.9, .9, .9), ph(0, .9, 0), '#ff3fb4', 5); b.add(tor(1, .14), ph(0, .55, 0, Math.PI / 2), '#ffe14d', 4); b.add(cylG(.95, .95, .12), ph(0, 1.4, 0), '#fffdf5', 4); });
  PR.flipper = mk(b => { b.add(lathe([[0, 0], [.6, 0], [.6, .4], [0, .4]]), ph(0, 0, 0), '#ffe14d', 4); b.add(BOX(4, .4, .7, .3), ph(1.9, .2, 0), '#ff3fb4', 5); });
  PR.ball = mk(b => b.add(SPH, ph(0, 1.6, 0, 0, 0, 0, 1.6), '#e8eef5', 5));
  PR.neon = mk(b => b.add(tor(2, .12, 48, 10), ph(0, 0, 0), '#39e6ff', 4));
  PR.light = mk(b => b.add(SPHs, ph(0, 0, 0), '#ffe14d', 4));
  // ---- disco ----
  PR.discoBall = mk(b => { b.add(CY, ph(0, 5.5, 0, 0, 0, 0, .03, 3, .03), '#2a2f40', 5); b.add(SPH, ph(0, 3.6, 0, 0, 0, 0, 1.1), '#d8dde6', 5); for (let k = 0; k < 40; k++) { const a = k * 2.4, y = Math.sin(k * 1.7) * .9; b.add(BOX(.25, .25, .05, .02), ph(Math.cos(a) * Math.sqrt(1.2 - y * y) * 1.0, 3.6 + y, Math.sin(a) * Math.sqrt(1.2 - y * y) * 1.0, 0, -a + Math.PI / 2, 0), '#ffffff', 5); } });
  PR.speaker = mk(b => { b.add(BOX(1.6, 2.6, 1.3, .1), ph(0, 1.3, 0), '#2a2f40', 6); for (const [y, r] of [[1.9, .45], [.8, .6]]) { b.add(cylG(r, r, .1), ph(0, y, .66, Math.PI / 2), '#7a4fd0', 5); b.add(cylG(r * .4, r * .4, .14), ph(0, y, .68, Math.PI / 2), '#151826', 5); } });
  PR.tile = mk(b => b.add(BOX(1.9, .12, 1.9, .05), ph(0, .06, 0), '#ffffff', 4));
  // ---- toy shop ----
  PR.block = mk(b => b.add(BOX(1, 1, 1, .1), ph(0, .5, 0), '#ffffff', 6));
  PR.teddy = mk(b => { const c = '#b77a45'; b.add(SPH, ph(0, .9, 0, 0, 0, 0, .8, .9, .7), c, 3); b.add(SPH, ph(0, 2.1, 0, 0, 0, 0, .6), c, 3); for (const s of [-1, 1]) { b.add(SPHm, ph(s * .45, 2.6, 0, 0, 0, 0, .22), c, 3); b.add(SPHm, ph(s * .7, 1.1, .2, 0, 0, 0, .25, .45, .25), c, 3); b.add(SPHm, ph(s * .4, .25, .4, 0, 0, 0, .3, .25, .35), c, 3); b.add(SPHs, ph(s * .2, 2.25, .52, 0, 0, 0, .07), '#151826', 5); } b.add(SPHm, ph(0, 1.95, .5, 0, 0, 0, .22, .16, .15), '#e8c79a', 6); b.add(SPHs, ph(0, 2.02, .62, 0, 0, 0, .07), '#151826', 5); b.add(BOX(.5, .2, .1, .05), ph(0, 1.55, .5), RED, 6); });
  PR.train = mk(b => { b.add(BOX(1.6, 1.1, 1.1, .15), ph(0, .9, 0), RED, 6); b.add(BOX(.9, 1, 1.15, .1), ph(-.5, 1.8, 0), '#2f6fe0', 6); b.add(CY, ph(.5, 1.7, 0, 0, 0, 0, .2, .8, .2), '#2a2f40', 6); for (const x of [-.5, .5]) for (const z of [-.6, .6]) b.add(cylG(.32, .32, .12), ph(x, .32, z, Math.PI / 2), '#ffcc1f', 6); });
  PR.top = mk(b => { b.add(lathe([[0, 0], [.2, .1], [1, .8], [.9, 1.1], [.2, 1.3], [.08, 1.8], [0, 1.8]], 32), ph(0, 0, 0), '#7a4fd0', 5); b.add(tor(.95, .08, 32, 8), ph(0, .9, 0, Math.PI / 2), '#ffcc1f', 5); });
  // ---- clock ----
  PR.clockTower = mk(b => { b.add(BOX(2.4, 7, 2.4, .15), ph(0, 3.5, 0), '#8a5a3c', 6); b.add(CONE, ph(0, 8, 0, 0, Math.PI / 4, 0, 2, 2, 2), '#3a4f8a', 6); b.add(cylG(1, 1, .2), ph(0, 5.6, 1.22, Math.PI / 2), '#fffdf5', 5); b.add(BOX(.08, .7, .05, .02), ph(0, 5.85, 1.34), '#151826', 6); b.add(BOX(.5, .08, .05, .02), ph(.2, 5.6, 1.34), '#151826', 6); });
  PR.hourglass = mk(b => { b.add(cylG(.9, .9, .2), ph(0, .1, 0), '#8a5a3c', 6); b.add(cylG(.9, .9, .2), ph(0, 3, 0), '#8a5a3c', 6); b.add(lathe([[0, .2], [.75, .3], [.1, 1.55], [.75, 2.8], [0, 2.9]]), ph(0, 0, 0), '#cfefff', 4); b.add(CONE, ph(0, .55, 0, 0, 0, 0, .6, .6, .6), '#f2c36b', 6); });
  // ---- lava lamp lagoon ----
  PR.lamp = mk(b => { b.add(cylG(.9, .5, 1, 24), ph(0, .5, 0), '#c8d2dc', 5); b.add(lathe([[0, 1], [.5, 1], [.85, 2.6], [.45, 4], [0, 4]]), ph(0, 0, 0), '#ff7ab8', 4); b.add(cylG(.45, .2, .7, 24), ph(0, 4.35, 0), '#c8d2dc', 5); });
  PR.blob = mk(b => b.add(SPH, ph(0, 0, 0, 0, 0, 0, .5, .6, .5), '#ffd34d', 4));
  PR.palm = mk(b => { for (let k = 0; k < 7; k++) b.add(cylG(.28, .25, .6), ph(Math.sin(k * .3) * .3, .3 + k * .55, 0, 0, 0, -.05), '#8a5a3c', 6); for (let k = 0; k < 6; k++) b.add(SPH, ph(Math.cos(k) * 1.1, 4, Math.sin(k) * 1.1, 0, -k, .5, 1.3, .14, .45), '#26c281', 5); });
  // ---- rocket garage ----
  PR.rocket = mk(b => { b.add(CY, ph(0, 2.2, 0, 0, 0, 0, .8, 3, .8), '#fffdf5', 5); b.add(CONE, ph(0, 4.3, 0, 0, 0, 0, .8, 1.3, .8), RED, 5); for (let k = 0; k < 3; k++) { const a = k * TAU / 3; b.add(BOX(.1, 1.2, .9, .05), ph(Math.sin(a) * .8, 1, Math.cos(a) * .8, 0, a, 0), RED, 6); } b.add(cylG(.32, .32, .1), ph(0, 2.8, .78, Math.PI / 2), '#8fd3f4', 5); b.add(cylG(.6, .45, .5), ph(0, .45, 0), '#555d70', 5); });
  PR.dish = mk(b => { b.add(CY, ph(0, 1, 0, 0, 0, 0, .15, 2, .15), '#9aa3ad', 5); b.add(lathe([[0, 0], [1.2, .5], [1.25, .55], [0, .08]]), ph(0, 2, 0, .6), '#e8eef5', 5); b.add(SPHs, ph(0, 2.5, .3, 0, 0, 0, .15), RED, 5); });
  PR.tank = mk(b => { b.add(CY, ph(0, 1.2, 0, 0, 0, 0, .7, 2.4, .7), '#ffcc1f', 5); b.add(SPH, ph(0, 2.4, 0, 0, 0, 0, .7), '#ffcc1f', 5); b.add(BOX(.8, .3, .05, .02), ph(0, 1.4, .71), '#2a2f40', 6); });
  // ---- rally ----
  PR.cone = mk(b => { b.add(BOX(.9, .1, .9, .04), ph(0, .05, 0), '#ff7a1a', 6); b.add(CONE, ph(0, .6, 0, 0, 0, 0, .35, 1.1, .35), '#ff7a1a', 6); b.add(tor(.2, .05, 20, 6), ph(0, .7, 0, Math.PI / 2), '#fff', 6); });
  PR.arch = mk(b => { for (const s of [-1, 1]) b.add(BOX(.6, 4, .6, .1), ph(s * 3.4, 2, 0), '#151826', 6); for (let k = 0; k < 14; k++) b.add(BOX(.5, .5, .5, .02), ph(-3.25 + k * .5, 4.2 + (k % 2) * 0, 0), k % 2 ? '#fff' : '#151826', 6); for (let k = 0; k < 14; k++) b.add(BOX(.5, .5, .5, .02), ph(-3.25 + k * .5, 3.7, 0), k % 2 ? '#151826' : '#fff', 6); });
  PR.flag = mk(b => { b.add(CY, ph(0, 1.2, 0, 0, 0, 0, .05, 2.4, .05), '#2a2f40', 5); b.add(BOX(.8, .5, .04, .02), ph(.42, 2.15, 0), '#3fa34d', 6); });
  // ---- shared ----
  PR.pad = mk(b => { b.add(cylG(1.5, 1.6, .25, 6), ph(0, .12, 0), '#2a2f40', 5); b.add(cylG(1.25, 1.25, .28, 6), ph(0, .14, 0), '#39e6ff', 4); });
  PR.portal = mk(b => { b.add(cylG(2.2, 2.3, .3, 40), ph(0, .15, 0), '#2a2f40', 5); b.add(tor(2, .25, 48, 12), ph(0, .35, 0, Math.PI / 2), '#7a4fd0', 5); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(SPHs, ph(Math.cos(a) * 2.05, .62, Math.sin(a) * 2.05, 0, 0, 0, .14), '#ffd34d', 4); } });
  PR.portalGlow = mk(b => b.add(cylG(1.9, 1.9, .05, 40), ph(0, 0, 0), '#b78cff', 4));
  PR.bigNut = mk(b => { b.add(cylG(.45, .45, .22, 6), ph(0, 0, 0, Math.PI / 2), '#ffd34d', 5); b.add(cylG(.2, .2, .24), ph(0, 0, 0, Math.PI / 2), '#a07800', 5); });
  PR.toastBig = mk(b => { b.add(BOX(.75, .9, .18, .15), ph(0, 0, 0), '#cf8a3e', 6); b.add(BOX(.64, .76, .19, .12), ph(0, 0, 0), '#f4d6a0', 6); });
  PR.puff = mk(b => b.add(SPHm, ph(0, 0, 0), '#ffffff', 6));
  PR.confetti = mk(b => b.add(BOX(.18, .18, .03, .01), ph(0, 0, 0), '#ffffff', 4));
}

/* friendly world robots */
function npcMesh(kind, c) {
  return mk(b => {
    if (kind === 'rusty') { b.add(BOX(1.1, 1.1, 1, .2), ph(0, 1, 0), c, 6); b.add(SPHm, ph(0, 2, 0, 0, 0, 0, .6), c, 6); b.add(cylG(.6, .6, .3, 24), ph(0, .3, 0), '#26282f', 6); }
    else if (kind === 'blender') { b.add(cylG(.6, .7, .8), ph(0, .4, 0), c, 5); b.add(lathe([[0, .8], [.55, .8], [.7, 2.2], [0, 2.2]]), ph(0, 0, 0), '#cfefff', 4); b.add(cylG(.72, .72, .2), ph(0, 2.3, 0), c, 5); }
    else if (kind === 'fridgebot') { b.add(BOX(1.3, 2.4, 1, .25), ph(0, 1.3, 0), '#f2f4f7', 5); b.add(BOX(1.32, .06, 1.02, .02), ph(0, 1.7, 0), '#9aa3ad', 5); b.add(BOX(.08, .5, .1, .03), ph(.5, 2.2, .52), c, 6); }
    else { b.add(SPH, ph(0, 1.1, 0, 0, 0, 0, .9), c, 5); b.add(cylG(.5, .7, .4), ph(0, .2, 0), '#2a2f40', 5); }
    for (const s of [-1, 1]) { b.add(SPHm, ph(s * .25, kind === 'fridgebot' ? 2.1 : kind === 'blender' ? 1.4 : 1.3, kind === 'fridgebot' ? .52 : kind === 'blender' ? .6 : .7, 0, 0, 0, .18, .2, .1), '#fff', 5); b.add(SPHs, ph(s * .25, kind === 'fridgebot' ? 2.1 : kind === 'blender' ? 1.4 : 1.3, kind === 'fridgebot' ? .6 : kind === 'blender' ? .68 : .78, 0, 0, 0, .09), '#151826', 5); }
    b.add(CY, ph(0, kind === 'fridgebot' ? 2.75 : 2.6, 0, 0, 0, 0, .03, .6, .03), DARK, 5); b.add(SPHs, ph(0, kind === 'fridgebot' ? 3.05 : 2.9, 0, 0, 0, 0, .13), '#ffd34d', 4);
  });
}

const WORLDS = [
  { id: 'junk', name: 'Junkyard Jungle', emo: '🔩', free: true, ground: '#8fd15f', gAux: 1, floor: ['#d9c9a3', '#cbb98f'], wall: '#7b8794', path: '#a2794a',
    env: { sun: V.norm([.5, .85, .4]), sunC: [1.55, 1.48, 1.35], sky: [.55, .68, .9], gnd: [.36, .34, .28], fog: [.82, .9, .98], fogD: .010, top: [.3, .58, .95] },
    props: [['screwTree', 7, 1], ['washer', 3, 1], ['tires', 4, .9], ['drum', 5, 1], ['crane', 1, 1], ['gear', 3, 1.2], ['spring', 2, 1]],
    npc: { name: 'Rusty', kind: 'rusty', c: '#c26a35', lines: ['I am Rusty! I am not old, I am VINTAGE.', 'Why did the robot go to the doctor? It had a virus! 🤒', 'Squeak squeak… does anyone have some oil?', 'Code Bolt over the scrap – one tile at a time!'] } },
  { id: 'candy', name: 'Candy Factory', emo: '🍬', free: true, ground: '#ffb8d9', gAux: 6, floor: ['#fff0f6', '#ffe0ee'], wall: '#ff5fa2', path: '#ffb3d1',
    env: { sun: V.norm([-.4, .85, .45]), sunC: [1.6, 1.45, 1.45], sky: [.8, .62, .85], gnd: [.45, .3, .38], fog: [1, .86, .93], fogD: .010, top: [.98, .6, .82] },
    props: [['lolly', 8, 1], ['cupcake', 3, 1.1], ['gumball', 3, 1], ['cane', 5, .9], ['donut', 4, 1], ['spring', 2, 1]],
    npc: { name: 'Whizzy', kind: 'blender', c: '#ff5fa2', lines: ['I am Whizzy the blender! Bzzzzzzzt! 🍓', 'What is a robot\'s favourite snack? Micro-chips!', '🔁 Repeat makes your code short and sweet!', 'Careful – the belts push you around!'] } },
  { id: 'fridge', name: 'Frozen Fridge', emo: '🧊', free: true, ground: '#9fdcf2', gAux: 6, floor: ['#f4fbff', '#e2f3fc'], wall: '#7fb6d9', path: '#bfeaff', ice: true,
    env: { sun: V.norm([.3, .8, .5]), sunC: [1.4, 1.48, 1.58], sky: [.7, .82, .98], gnd: [.5, .55, .62], fog: [.86, .94, 1], fogD: .012, top: [.55, .78, 1] },
    props: [['iceBlock', 7, 1], ['milk', 3, 1.2], ['snowbot', 3, 1], ['peas', 4, 1], ['spring', 2, 1]],
    npc: { name: 'Frosty', kind: 'fridgebot', c: '#2f80e0', lines: ['Brrr! Close the door, it is cold in here! 🥶', 'Why is the fridge so smart? It is always COOL!', 'On ice you slide until something stops you!', 'Want a frozen pea? They make great snowballs.'] } },
  { id: 'pinball', name: 'Pinball Palace', emo: '🎰', ground: '#3a1f80', gAux: 6, floor: ['#3b1f6e', '#4a2b86'], wall: '#ff3fb4', path: '#5a35a0', bumpers: true,
    env: { sun: V.norm([.3, .9, .3]), sunC: [.95, .75, 1.25], sky: [.4, .25, .65], gnd: [.2, .1, .3], fog: [.2, .08, .32], fogD: .014, top: [.06, .02, .18] },
    props: [['bumper', 8, 1.3], ['neon', 4, 1], ['ball', 2, 1], ['flipper', 2, 1], ['spring', 3, 1]],
    npc: { name: 'Ping', kind: 'ball', c: '#ff3fb4', lines: ['TILT! Just kidding. I am Ping! 🎰', 'Bumpers bounce you two squares. BOING!', 'High score! …oh wait, that is my phone number.', 'Bounce on the big bumpers – wheee!'] } },
  { id: 'disco', name: 'Robot Disco', emo: '🪩', ground: '#2f1f60', gAux: 6, floor: ['#2d2350', '#3a2d66'], wall: '#7a4fd0', path: '#3a2d66', disco: true,
    env: { sun: V.norm([.2, .9, .4]), sunC: [1.1, .9, 1.3], sky: [.5, .35, .7], gnd: [.2, .12, .3], fog: [.18, .1, .3], fogD: .014, top: [.08, .04, .2] },
    props: [['discoBall', 1, 1], ['speaker', 6, 1], ['neon', 4, .8], ['spring', 2, 1]],
    npc: { name: 'DJ Bleep', kind: 'ball', c: '#7a4fd0', lines: ['Wicka-wicka-BLEEP! 🎧', 'Disco pads beam you to the other pad!', 'Do the robot! …oh, you already ARE a robot.', 'Dance on the floor tiles – they light up!'] } },
  { id: 'toy', name: 'Toy Shop Tower', emo: '🧸', ground: '#ffd36b', gAux: 6, floor: ['#fff6dc', '#ffecc0'], wall: '#2f80e0', path: '#f2c36b',
    env: { sun: V.norm([.45, .85, .35]), sunC: [1.6, 1.5, 1.35], sky: [.7, .7, .85], gnd: [.45, .4, .3], fog: [1, .95, .86], fogD: .010, top: [.5, .72, 1] },
    props: [['teddy', 3, 1.1], ['block', 10, 1], ['top', 3, 1], ['train', 1, 1], ['spring', 2, 1]],
    npc: { name: 'Teddy', kind: 'rusty', c: '#b77a45', lines: ['I am Teddy. I give the BEST robot hugs. 🧸', 'Grab the 🔑 key, then open the door.', 'Why was the toy robot tired? It had a short circuit!', 'Choo choo! The toy train never stops.'] } },
  { id: 'clock', name: 'Clock Tower', emo: '🕰️', ground: '#f0b96a', gAux: 6, floor: ['#efe2c6', '#e2d2b0'], wall: '#8a5a3c', path: '#b39a6a',
    env: { sun: V.norm([.5, .75, .4]), sunC: [1.6, 1.42, 1.2], sky: [.7, .65, .7], gnd: [.42, .35, .25], fog: [.98, .9, .78], fogD: .010, top: [.6, .65, .9] },
    props: [['clockTower', 1, 1], ['gear', 8, 1.3], ['hourglass', 3, 1], ['spring', 2, 1]],
    npc: { name: 'Tick', kind: 'ball', c: '#c9a227', lines: ['Tick… tock… tick… tock… I am Tick! ⏰', 'Gates open and close every step. ⏳ waits!', 'What time is it? Time to code!', 'Count the ticks. Then go!'] } },
  { id: 'lava', name: 'Lava-Lamp Lagoon', emo: '🌋', ground: '#5a2a6e', gAux: 6, floor: ['#5a2f6e', '#6b3a80'], wall: '#ff7a1a', path: '#6b3a80', blobs: true,
    env: { sun: V.norm([.3, .8, .5]), sunC: [1.5, 1.1, 1.2], sky: [.6, .35, .55], gnd: [.3, .15, .25], fog: [.42, .18, .38], fogD: .012, top: [.25, .08, .3] },
    props: [['lamp', 7, 1.2], ['palm', 4, 1], ['spring', 2, 1]],
    npc: { name: 'Blobby', kind: 'blender', c: '#ffd34d', lines: ['Bloop! Bloop! I am Blobby! 🫧', 'Blobs go up and down. Step on when they are UP!', 'Never stand still on a sinking blob!', 'Lava lamps are just very slow disco balls.'] } },
  { id: 'rocket', name: 'Rocket Garage', emo: '🚀', ground: '#6f8fc0', gAux: 1, floor: ['#d7dde4', '#c8d0d9'], wall: '#2f80e0', path: '#7b8794',
    env: { sun: V.norm([.4, .85, .4]), sunC: [1.5, 1.5, 1.45], sky: [.55, .65, .85], gnd: [.35, .36, .38], fog: [.8, .86, .95], fogD: .010, top: [.25, .45, .9] },
    props: [['rocket', 4, 1], ['dish', 3, 1], ['tank', 4, 1], ['spring', 2, 1]],
    npc: { name: 'Captain Cog', kind: 'rusty', c: '#2f80e0', lines: ['3… 2… 1… I am Captain Cog! 🚀', 'The 🧲 magnet pulls keys and nuts – even across gaps!', 'Why do robots love space? No rust in a vacuum!', 'Ready for lift-off?'] } },
  { id: 'rally', name: 'Robo Rally', emo: '🏆', ground: '#62c24f', gAux: 1, floor: ['#e2e2e2', '#d0d0d0'], wall: '#151826', path: '#555d70',
    env: { sun: V.norm([.5, .85, .35]), sunC: [1.6, 1.5, 1.35], sky: [.55, .68, .9], gnd: [.35, .34, .28], fog: [.82, .9, .98], fogD: .010, top: [.3, .58, .95] },
    props: [['cone', 10, 1], ['tires', 4, .9], ['arch', 1, 1], ['flag', 4, 1], ['spring', 2, 1]],
    npc: { name: 'Turbo', kind: 'ball', c: '#e5392f', lines: ['Vroom vroom! I am Turbo, the fastest Wobble-bot! 🏎️', 'Everything you learned – one last race!', 'I am fast, but YOU are smart.', 'The trophy is waiting, Bolt!'] } }
];
const WR = 30; // world radius
// fixed puzzle pad spots and the portal in the middle
const PADS = [[0, -11], [10, -5], [10, 8], [-9, 9], [-11, -5]];
function layoutWorld(W) {
  let seed = W.id.split('').reduce((a, c) => a + c.charCodeAt(0) * 7, 13); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const items = [], free0 = (x, z, r) => Math.hypot(x, z) < WR - 2 && Math.hypot(x, z) > 4.5 && PADS.every(p => Math.hypot(x - p[0], z - p[1]) > 7.2 + r) && items.every(i => Math.hypot(x - i.x, z - i.z) > i.r + r + .8);
  const deco = decoLayout(W, rnd, items, free0), free = (x, z, r) => free0(x, z, r) && deco.hills.every(h => Math.hypot(x - h.x, z - h.z) > h.R + r + .6);
  const allProps = W.props.concat(DECO[W.id].extra), TN = DECO[W.id].tints || {};
  for (const [kind, n, s] of allProps) for (let k = 0; k < n; k++) { const r = (PROP_R[kind] || { crane: 2.5, clockTower: 2, washer: 1.6, cupcake: 1.4, discoBall: 1, arch: 1, gumball: 1.3, bumper: 1.5 * s, ball: 1.7, speaker: 1.1, teddy: 1.2, train: 1.2, rocket: 1.2, lamp: 1.1, milk: 1, iceBlock: 1.2, tank: .9, palm: .6, spring: 1 }[kind] || .9) * s;
      for (let t = 0; t < 80; t++) { const a = rnd() * TAU, d = (kind === 'discoBall' ? 0 : 7) + rnd() * (WR - 9), x = Math.cos(a) * d, z = Math.sin(a) * d; if (kind !== 'discoBall' && !free(x, z, r)) continue; items.push({ kind, x, z, r, s, yaw: rnd() * TAU, solid: !['neon', 'spring', 'tile'].includes(kind), tn: TN[kind] ? tint(TN[kind][items.length % TN[kind].length]) : null }); break; } }
  // little props on top of the hills
  const TOPK = DECO[W.id].top; deco.hills.forEach((h, k) => { const l = h.lv[h.lv.length - 1], kind = TOPK[k % TOPK.length]; if (l.r < 1.6) return; const a = rnd() * TAU, o = Math.min(l.r - 1.1, 1.2); items.push({ kind, x: h.x + Math.cos(a) * o, z: h.z + Math.sin(a) * o, y: l.h, r: (PROP_R[kind] || .8) * .8, s: .8, yaw: rnd() * TAU, solid: true, tn: TN[kind] ? tint(TN[kind][k % TN[kind].length]) : null }); });
  const nuts = []; deco.hills.forEach(h => { const l = h.lv[h.lv.length - 1]; nuts.push([h.x, h.z, l.h + .9]); });
  for (let k = nuts.length; k < 18; k++) for (let t = 0; t < 60; t++) { const a = rnd() * TAU, d = 5 + rnd() * (WR - 7), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, .4)) continue; if (nuts.some(n => Math.hypot(n[0] - x, n[1] - z) < 2.5)) continue; nuts.push([x, z, rnd() < .25 ? 2.2 : .9]); break; }
  let npc = null; for (let t = 0; t < 120; t++) { const x = (rnd() - .5) * 12, z = -4 - rnd() * 5; if (free(x, z, 1.2) && Math.abs(x) > 2.2) { npc = [x, z]; break; } }
  return { items, nuts, npc: npc || [5, 5], ...deco };
}
