'use strict';
/* Extra decoration for the 10 worlds: more props, colourful ground patches, hills to climb and a scenery rim. */
function buildProps2() {
  // shared building blocks (white, tinted when drawn)
  PR.platSide = mk(b => b.add(cylG(1, 1.04, 1, 40), ph(0, .5, 0), '#ffffff', 5));
  PR.platTop = mk(b => b.add(cylG(1.03, 1.03, .16, 40), ph(0, 0, 0), '#ffffff', 5));
  PR.patch = mk(b => b.add(cylG(1, 1, .04, 32), ph(0, 0, 0), '#ffffff', 6));
  PR.stone = mk(b => b.add(cylG(.62, .66, .1, 10), ph(0, .03, 0), '#ffffff', 6));
  PR.mound = mk(b => b.add(SPH, ph(0, 0, 0, 0, 0, 0, 1, .55, 1), '#ffffff', 3));
  PR.balloon = mk(b => { b.add(SPH, ph(0, 1.5, 0, 0, 0, 0, .55, .68, .55), '#ffffff', 5); b.add(CY, ph(0, .7, 0, 0, 0, 0, .012, 1.4, .012), '#555d70', 5); });
  PR.cloud = mk(b => { for (const [x, y, s] of [[0, 0, 1.4], [1.3, -.2, 1], [-1.3, -.2, 1.05], [.6, .5, .9], [-.6, .45, .95]]) b.add(SPHm, ph(x, y, 0, 0, 0, 0, s, s * .75, s * .8), '#ffffff', 6); });
  PR.flower = mk(b => { b.add(CY, ph(0, .3, 0, 0, 0, 0, .04, .6, .04), '#3fa34d', 6); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(SPHs, ph(Math.cos(a) * .17, .66, Math.sin(a) * .17, 0, 0, 0, .13, .06, .13), '#ffffff', 6); } b.add(SPHs, ph(0, .68, 0, 0, 0, 0, .1), '#ffd34d', 6); });
  // junkyard
  PR.car = mk(b => { b.add(BOX(3, .9, 1.6, .25), ph(0, .75, 0), '#e5392f', 6); b.add(BOX(1.6, .8, 1.5, .25), ph(-.2, 1.55, 0), '#e5392f', 6); b.add(BOX(1.4, .6, 1.52, .1), ph(-.2, 1.6, 0), '#8fd3f4', 5); for (const x of [-1, 1]) for (const z of [-.8, .8]) b.add(tor(.3, .15, 20, 8), ph(x, .35, z), '#26282f', 6); b.add(SPHs, ph(1.52, .85, .5, 0, 0, 0, .14), '#ffe14d', 4); b.add(SPHs, ph(1.52, .85, -.5, 0, 0, 0, .14), '#ffe14d', 4); });
  PR.barrels = mk(b => { const C = ['#2f9be0', '#ffcc1f', '#3fa34d', '#e85a9b']; [[0, 0], [1.1, .2], [.5, .95]].forEach(([x, z], k) => { b.add(CY, ph(x, .65, z, 0, 0, 0, .5, 1.3, .5), C[k], 5); b.add(tor(.51, .04), ph(x, .3, z, Math.PI / 2), '#26282f', 5); b.add(tor(.51, .04), ph(x, 1, z, Math.PI / 2), '#26282f', 5); }); b.add(CY, ph(.55, 1.65, .4, 0, 0, 0, .5, .7, .5), C[3], 5); });
  PR.tv = mk(b => { b.add(BOX(1.4, 1.1, 1.1, .15), ph(0, .55, 0), '#8a5a3c', 6); b.add(BOX(1, .75, .1, .1), ph(-.1, .6, .55), '#7fe0c0', 4); b.add(CY, ph(.2, 1.4, 0, 0, 0, .5, .03, .7, .03), DARK, 5); b.add(CY, ph(-.2, 1.4, 0, 0, 0, -.5, .03, .7, .03), DARK, 5); b.add(SPHs, ph(.55, .8, .56, 0, 0, 0, .07), '#ffcc1f', 5); });
  // candy
  PR.icecream = mk(b => { b.add(CONE, ph(0, .9, 0, Math.PI, 0, 0, .55, 1.8, .55), '#e8b06a', 6); b.add(SPH, ph(0, 1.95, 0, 0, 0, 0, .62), '#ff9fc8', 3); b.add(SPH, ph(.1, 2.55, 0, 0, 0, 0, .52), '#a8e6cf', 3); b.add(SPH, ph(0, 3.05, .05, 0, 0, 0, .42), '#fff3b0', 3); b.add(SPHs, ph(0, 3.5, 0, 0, 0, 0, .14), RED, 5); });
  PR.choco = mk(b => { b.add(BOX(2.2, .5, 1.4, .08), ph(0, .25, 0), '#6b3a1f', 6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.add(BOX(.46, .14, .6, .06), ph(-.78 + i * .52, .55, -.33 + j * .66), '#7d4627', 6); b.add(BOX(1.2, .54, 1.44, .04), ph(.55, .26, 0), '#e5392f', 6); });
  PR.gummy = mk(b => { b.add(SPH, ph(0, .7, 0, 0, 0, 0, .55, .7, .45), '#ffffff', 4); b.add(SPH, ph(0, 1.55, 0, 0, 0, 0, .42), '#ffffff', 4); for (const s of [-1, 1]) { b.add(SPHs, ph(s * .3, 1.9, 0, 0, 0, 0, .15), '#ffffff', 4); b.add(SPHs, ph(s * .5, .9, .1, 0, 0, 0, .18, .3, .18), '#ffffff', 4); b.add(SPHs, ph(s * .25, .15, .1, 0, 0, 0, .2, .18, .25), '#ffffff', 4); } });
  // fridge
  PR.cheese = mk(b => { b.add(lathe([[0, 0], [1.3, 0], [1.3, .9], [0, .9]], 3), ph(0, 0, 0), '#ffc93c', 6); for (const [x, y, z] of [[.4, .5, .55], [-.3, .3, .62], [.7, .7, -.2]]) b.add(SPHs, ph(x, y, z, 0, 0, 0, .14), '#d79b00', 6); });
  PR.tomato = mk(b => { b.add(SPH, ph(0, .7, 0, 0, 0, 0, .8, .7, .8), '#ff4d3d', 5); for (let k = 0; k < 5; k++) b.add(BOX(.08, .04, .35, .02), ph(Math.sin(k * 1.26) * .15, 1.38, Math.cos(k * 1.26) * .15, 0, k * 1.26, 0), '#3fa34d', 6); });
  PR.carrot = mk(b => { b.add(CONE, ph(0, .9, 0, Math.PI, 0, 0, .35, 1.8, .35), '#ff8a1f', 6); for (let k = 0; k < 3; k++) b.add(BOX(.08, .6, .2, .04), ph(0, 2.05, 0, 0, k, .3 * (k - 1)), '#3fa34d', 6); });
  PR.jello = mk(b => { b.add(cylG(.95, 1.05, 1.2, 8), ph(0, .6, 0), '#7fe07a', 4); b.add(SPHs, ph(0, 1.35, 0, 0, 0, 0, .2), RED, 5); });
  // pinball
  PR.coinStack = mk(b => { for (let k = 0; k < 8; k++) b.add(cylG(.6, .6, .14, 24), ph(Math.sin(k) * .05, .08 + k * .16, 0), '#ffd34d', 5); });
  PR.star = mk(b => { for (let k = 0; k < 5; k++) b.add(CONE, ph(Math.sin(k * 1.257) * .45, 2 + Math.cos(k * 1.257) * .45, 0, 0, 0, -k * 1.257, .3, .7, .12), '#ffe14d', 4); b.add(cylG(.45, .45, .24, 10), ph(0, 2, 0, Math.PI / 2), '#ffe14d', 4); b.add(CY, ph(0, .8, 0, 0, 0, 0, .06, 1.6, .06), '#2a2f40', 5); });
  // disco
  PR.pillar = mk(b => { b.add(CY, ph(0, 1.5, 0, 0, 0, 0, .45, 3, .45), '#ffffff', 4); b.add(cylG(.6, .6, .2), ph(0, .1, 0), DARK, 5); b.add(cylG(.6, .6, .2), ph(0, 3, 0), DARK, 5); });
  PR.jukebox = mk(b => { b.add(BOX(1.6, 2.2, 1, .2), ph(0, 1.1, 0), '#e5392f', 6); b.add(SPH, ph(0, 2.2, 0, 0, 0, 0, .8, .5, .5), '#ffcc1f', 5); b.add(BOX(1.1, .9, .1, .08), ph(0, 1.25, .5), '#39e6ff', 4); for (let k = 0; k < 4; k++) b.add(BOX(.12, .12, .05, .02), ph(-.36 + k * .24, .6, .52), ['#ff3fb4', '#ffe14d', '#3fa34d', '#7a4fd0'][k], 4); });
  // toys
  PR.duck = mk(b => { b.add(SPH, ph(0, .7, 0, 0, 0, 0, .9, .7, 1.1), '#ffd21f', 4); b.add(SPH, ph(0, 1.6, .45, 0, 0, 0, .55), '#ffd21f', 4); b.add(SPHs, ph(0, 1.5, 1.05, 0, 0, 0, .28, .1, .3), '#ff8a1f', 5); for (const s of [-1, 1]) b.add(SPHs, ph(s * .25, 1.75, .9, 0, 0, 0, .08), '#151826', 5); });
  PR.beachball = mk(b => { const C = ['#e5392f', '#ffffff', '#2f9be0', '#ffffff', '#ffcc1f', '#ffffff']; for (let k = 0; k < 6; k++) b.add(SPH, ph(0, .9, 0, 0, k * TAU / 6, 0, .9 - k * .001, .9, .9 - k * .02), C[k], 4); });
  PR.crayon = mk(b => { b.add(CY, ph(0, 1.2, 0, 0, 0, 0, .35, 2.4, .35), '#ffffff', 5); b.add(CONE, ph(0, 2.7, 0, 0, 0, 0, .35, .6, .35), '#ffffff', 5); b.add(CY, ph(0, 1.2, 0, 0, 0, 0, .36, 1.2, .36), '#fffdf5', 6); });
  // clock
  PR.alarm = mk(b => { b.add(cylG(1, 1, .7, 32), ph(0, 1.1, 0, Math.PI / 2), '#e5392f', 5); b.add(cylG(.85, .85, .1, 32), ph(0, 1.1, .36, Math.PI / 2), '#fffdf5', 5); b.add(BOX(.07, .6, .04, .02), ph(0, 1.35, .42), '#151826', 6); b.add(BOX(.45, .07, .04, .02), ph(.2, 1.1, .42), '#151826', 6); for (const s of [-1, 1]) { b.add(SPH, ph(s * .6, 2.05, 0, 0, 0, 0, .35, .3, .35), '#ffcc1f', 5); b.add(CY, ph(s * .55, .25, 0, 0, 0, s * .3, .07, .5, .07), DARK, 5); } });
  PR.grandfather = mk(b => { b.add(BOX(1.2, 4, .8, .12), ph(0, 2, 0), '#8a5a3c', 6); b.add(cylG(.45, .45, .08, 24), ph(0, 3.3, .41, Math.PI / 2), '#fffdf5', 5); b.add(BOX(.5, 1.6, .05, .05), ph(0, 1.5, .41), '#ffd34d', 5); b.add(CONE, ph(0, 4.3, 0, 0, Math.PI / 4, 0, .9, .6, .6), '#5a3424', 6); });
  // lava
  PR.mushroom = mk(b => { b.add(CY, ph(0, .7, 0, 0, 0, 0, .25, 1.4, .25), '#fff3e0', 5); b.add(SPH, ph(0, 1.5, 0, 0, 0, 0, 1.05, .6, 1.05), '#ffffff', 4); for (let k = 0; k < 5; k++) b.add(SPHs, ph(Math.sin(k * 1.3) * .6, 1.8, Math.cos(k * 1.3) * .6, 0, 0, 0, .16), '#fffdf5', 5); });
  PR.crystal = mk(b => { for (const [x, z, h, a] of [[0, 0, 2.4, 0], [.5, .2, 1.6, .35], [-.4, .3, 1.3, -.3], [.1, -.5, 1.1, .2]]) b.add(cylG(.32, .001, h, 6), ph(x, h / 2, z, a * .5, 0, a), '#ffffff', 4); });
  PR.volcano = mk(b => { b.add(cylG(2.4, .8, 2.2, 24), ph(0, 1.1, 0), '#6b3a4a', 6); b.add(cylG(.75, .75, .1, 24), ph(0, 2.22, 0), '#ff7a1a', 4); });
  // rocket garage
  PR.planet = mk(b => { b.add(SPH, ph(0, 0, 0, 0, 0, 0, 1), '#ffffff', 5); b.add(tor(1.55, .1, 40, 6), ph(0, 0, 0, Math.PI / 2 + .4), '#ffd34d', 5); });
  PR.crate = mk(b => { b.add(BOX(1.3, 1.3, 1.3, .08), ph(0, .65, 0), '#ffffff', 6); for (const s of [-1, 1]) b.add(BOX(1.34, .14, 1.34, .02), ph(0, .65 + s * .4, 0), DARK, 6); });
  PR.satellite = mk(b => { b.add(BOX(.8, .8, .8, .1), ph(0, 2.4, 0), '#d7dde4', 5); for (const s of [-1, 1]) b.add(BOX(1.4, .05, .7, .02), ph(s * 1.15, 2.4, 0), '#2f6fe0', 5); b.add(CY, ph(0, 1.2, 0, 0, 0, 0, .08, 2.4, .08), DARK, 5); b.add(cylG(.5, .5, .1, 20), ph(0, 2.4, .5, Math.PI / 2), '#e8eef5', 5); });
  // rally
  PR.stand = mk(b => { for (let k = 0; k < 3; k++) { b.add(BOX(5, .5, 1, .06), ph(0, .25 + k * .55, -k * .9), '#9aa3ad', 6); for (let j = 0; j < 7; j++) b.add(SPHm, ph(-2.1 + j * .7, .85 + k * .55, -k * .9, 0, 0, 0, .25), ['#e5392f', '#ffcc1f', '#2f9be0', '#3fa34d', '#e85a9b', '#ff8a1f', '#7a4fd0'][(j + k * 3) % 7], 5); } b.add(BOX(5.4, .15, 3, .05), ph(0, 2.6, -1, -.15), '#e5392f', 6); for (const s of [-1, 1]) b.add(CY, ph(s * 2.5, 1.4, -.1, 0, 0, 0, .06, 2.6, .06), DARK, 5); });
  PR.trophy = mk(b => { b.add(BOX(1.2, .5, 1.2, .08), ph(0, .25, 0), '#2a2f40', 6); b.add(CY, ph(0, .8, 0, 0, 0, 0, .14, .7, .14), '#ffd34d', 5); b.add(lathe([[0, 0], [.7, .2], [.85, 1.1], [0, 1.1]]), ph(0, 1.1, 0), '#ffd34d', 5); for (const s of [-1, 1]) b.add(tor(.3, .07, 20, 6, 0, Math.PI), ph(s * .8, 1.75, 0, 0, 0, s * -Math.PI / 2), '#ffd34d', 5); });
}

/* per-world decoration recipe */
const DECO = {
  junk:    { ground: '#8fd15f', hill: [['#a2794a', '#7fcf52'], ['#7b8794', '#9ad86a']], dots: ['#a5e37a', '#6fbf4a', '#c8e86a', '#d9c9a3'], rim: '#5fae4a', flowers: ['#e5392f', '#ffcc1f', '#ffffff', '#e85a9b'], extra: [['car', 3, 1], ['barrels', 4, 1], ['tv', 4, 1], ['tires', 2, .9], ['screwTree', 3, 1]], top: ['barrels', 'tv', 'tires'], balloons: 0, clouds: 6 },
  candy:   { ground: '#ffb8d9', hill: [['#ff7ab8', '#a8e6cf'], ['#8a4b2a', '#ff9fc8'], ['#7fd3f7', '#fff3b0']], dots: ['#ffe066', '#a8e6cf', '#ffffff', '#c8a2ff', '#ff8fc8'], rim: '#ff8fc8', flowers: [], extra: [['icecream', 5, 1], ['choco', 4, 1], ['gummy', 7, 1], ['lolly', 4, 1], ['donut', 3, 1]], top: ['gummy', 'icecream', 'cupcake'], balloons: 10, clouds: 5, tints: { gummy: ['#ff4d6d', '#ffd21f', '#3fd17a', '#ff8a1f', '#7a4fd0'] } },
  fridge:  { ground: '#9fdcf2', hill: [['#5fb4e0', '#c7f0ff'], ['#2f80e0', '#ffe066'], ['#3fa34d', '#b8f2e6']], dots: ['#c7f0ff', '#7fc8ec', '#ffe066', '#b8f2e6', '#ff9fb8'], rim: '#6cc0e6', flowers: [], extra: [['cheese', 4, 1], ['tomato', 5, 1], ['carrot', 6, 1], ['jello', 4, 1], ['snowbot', 2, 1]], top: ['tomato', 'cheese', 'jello'], balloons: 0, clouds: 7, tints: { jello: ['#7fe07a', '#ff5f7a', '#ffb13d', '#7a9bff'] } },
  pinball: { ground: '#3a1f80', hill: [['#ff3fb4', '#5a35a0'], ['#39e6ff', '#2a1550']], dots: ['#5a2fb0', '#ff3fb4', '#39e6ff', '#ffe14d'], rim: '#24104a', flowers: [], extra: [['coinStack', 6, 1], ['star', 5, 1], ['bumper', 3, 1.1], ['ball', 1, 1]], top: ['coinStack', 'star'], balloons: 0, clouds: 0, glowDots: true },
  disco:   { ground: '#2f1f60', hill: [['#7a4fd0', '#ff3fb4'], ['#2f9be0', '#ffe14d']], dots: ['#ff3fb4', '#39e6ff', '#ffe14d', '#7a4fd0', '#3fd17a'], rim: '#1d1538', flowers: [], extra: [['pillar', 8, 1], ['jukebox', 2, 1], ['speaker', 3, 1]], top: ['speaker', 'pillar'], balloons: 0, clouds: 0, glowDots: true, tints: { pillar: ['#ff3fb4', '#39e6ff', '#ffe14d', '#3fd17a'] } },
  toy:     { ground: '#ffd36b', hill: [['#2f9be0', '#e5392f'], ['#3fa34d', '#ffcc1f'], ['#7a4fd0', '#ff8fc8']], dots: ['#e5392f', '#2f9be0', '#3fa34d', '#7a4fd0', '#ffffff'], rim: '#f2a93b', flowers: [], extra: [['duck', 3, 1], ['beachball', 5, 1], ['crayon', 6, 1], ['block', 6, 1], ['teddy', 2, 1]], top: ['beachball', 'duck', 'block'], balloons: 12, clouds: 5, tints: { crayon: ['#e5392f', '#2f9be0', '#3fa34d', '#ffcc1f', '#7a4fd0', '#ff8a1f'] } },
  clock:   { ground: '#f0b96a', hill: [['#b5562e', '#ffd28a'], ['#8a5a3c', '#e9c38a']], dots: ['#ffd28a', '#e5904a', '#fff0c8', '#c97b3a'], rim: '#d48a40', flowers: ['#e5392f', '#7a4fd0', '#ffffff'], extra: [['alarm', 4, 1], ['grandfather', 3, 1], ['gear', 4, 1.1], ['hourglass', 2, 1]], top: ['alarm', 'hourglass'], balloons: 6, clouds: 6 },
  lava:    { ground: '#5a2a6e', hill: [['#ff7a1a', '#7a3a90'], ['#ff3fb4', '#4a1f5e']], dots: ['#ff7a1a', '#ffd34d', '#ff3fb4', '#8a3fc0'], rim: '#3a1d4a', flowers: [], extra: [['mushroom', 6, 1], ['crystal', 6, 1], ['volcano', 2, 1], ['lamp', 3, 1]], top: ['crystal', 'mushroom'], balloons: 0, clouds: 0, glowDots: true, tints: { mushroom: ['#ff3fb4', '#39e6ff', '#ffe14d', '#ff7a1a'], crystal: ['#39e6ff', '#ff7ab8', '#b78cff', '#7fe07a'] } },
  rocket:  { ground: '#6f8fc0', hill: [['#2f6fe0', '#ffcc1f'], ['#e5392f', '#9fd0ff']], dots: ['#ffcc1f', '#9fb6dc', '#ffffff', '#e5392f'], rim: '#4a6aa0', flowers: [], extra: [['crate', 6, 1], ['satellite', 3, 1], ['rocket', 2, 1], ['tank', 2, 1]], top: ['crate', 'satellite'], balloons: 0, clouds: 5, planets: true, tints: { crate: ['#ff8a1f', '#2f9be0', '#3fa34d', '#ffcc1f'] } },
  rally:   { ground: '#62c24f', hill: [['#555d70', '#7fd36a'], ['#e5392f', '#ffcc1f']], dots: ['#7fd36a', '#a5e37a', '#ffcc1f', '#4aa83c'], rim: '#4aa83c', flowers: ['#ffcc1f', '#ffffff', '#e5392f'], extra: [['stand', 2, 1], ['trophy', 1, 1.3], ['cone', 6, 1], ['tires', 3, .9], ['flag', 4, 1]], top: ['cone', 'tires'], balloons: 10, clouds: 6, track: true }
};
const PROP_R = { car: 1.8, barrels: 1.3, tv: .9, icecream: .8, choco: 1.3, gummy: .7, cheese: 1, tomato: .9, carrot: .5, jello: 1.1, coinStack: .7, star: .6, pillar: .7, jukebox: 1, duck: 1, beachball: .9, crayon: .5, alarm: 1.1, grandfather: .9, mushroom: 1.1, crystal: .7, volcano: 2.5, crate: .9, satellite: 1, stand: 2.8, trophy: .9 };

function decoLayout(W, rnd, items, free) {
  const D = DECO[W.id], hills = [], patches = [], flowers = [], air = [], trail = [];
  // hills: terraced and jump-up plateaus (never on pads, portal or near the edge)
  const want = [[5.5, 3], [5, 3], [4.6, 2], [3.6, 1], [3.2, 1], [3.8, 1]];
  for (const [R0, steps] of want) for (let t = 0; t < 120; t++) {
    const a = rnd() * TAU, d = 9 + rnd() * (WR - 9 - R0 - 2), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (PADS.some(p => Math.hypot(x - p[0], z - p[1]) < R0 + 4.2)) continue;
    if (hills.some(h => Math.hypot(x - h.x, z - h.z) < R0 + h.R + 1.5)) continue;
    const pal = D.hill[hills.length % D.hill.length], tall = steps === 1;
    const lv = []; for (let k = 0; k < steps; k++) lv.push({ r: R0 * (1 - k * (steps === 3 ? .3 : .38)), h: tall ? 1.35 + rnd() * .2 : .55 * (k + 1) });
    hills.push({ x, z, R: R0, lv, side: tint(pal[0]), top: tint(pal[1]) }); break; }
  // colourful ground patches
  for (let k = 0; k < 34; k++) { const a = rnd() * TAU, d = 3 + rnd() * (WR - 3), x = Math.cos(a) * d, z = Math.sin(a) * d; patches.push({ x, z, r: 1 + rnd() * 2.6, y: .015 + k * .0012, c: tint(D.dots[k % D.dots.length]) }); }
  // stepping-stone trails from the portal to every pad
  PADS.forEach(p => { const L = Math.hypot(p[0], p[1]); for (let s = 3.4; s < L - 2.2; s += 1.5) trail.push({ x: p[0] * s / L + Math.sin(s * 1.7) * .25, z: p[1] * s / L + Math.cos(s * 1.3) * .25 }); });
  // flowers / little bits
  if (D.flowers.length) for (let k = 0; k < 60; k++) { const a = rnd() * TAU, d = 4 + rnd() * (WR - 5), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, .2)) continue; flowers.push({ x, z, c: tint(D.flowers[k % D.flowers.length]), s: .8 + rnd() * .6, yaw: rnd() * TAU }); }
  // balloons, clouds, planets in the sky
  const BC = ['#e5392f', '#ffcc1f', '#2f9be0', '#3fa34d', '#e85a9b', '#7a4fd0', '#ff8a1f'];
  for (let k = 0; k < D.balloons; k++) { const a = rnd() * TAU, d = 8 + rnd() * 18; air.push({ k: 'balloon', x: Math.cos(a) * d, z: Math.sin(a) * d, y: 5 + rnd() * 5, c: tint(BC[k % 7]), ph: rnd() * 9 }); }
  for (let k = 0; k < D.clouds; k++) { const a = rnd() * TAU, d = 24 + rnd() * 18; air.push({ k: 'cloud', x: Math.cos(a) * d, z: Math.sin(a) * d, y: 13 + rnd() * 5, s: 1.5 + rnd() * 1.5, ph: rnd() * 9 }); }
  if (D.planets) for (let k = 0; k < 5; k++) { const a = rnd() * TAU, d = 14 + rnd() * 16; air.push({ k: 'planet', x: Math.cos(a) * d, z: Math.sin(a) * d, y: 17 + rnd() * 6, s: 1 + rnd() * 1.4, c: tint(BC[(k * 2) % 7]), ph: rnd() * 9 }); }
  if (D.glowDots) for (let k = 0; k < 30; k++) { const a = rnd() * TAU, d = 5 + rnd() * (WR - 6); air.push({ k: 'spark', x: Math.cos(a) * d, z: Math.sin(a) * d, y: 1.5 + rnd() * 6, c: tint(D.dots[k % D.dots.length]), ph: rnd() * 9 }); }
  return { hills, patches, flowers, air, trail };
}
// height of the ground under (x, z)
function floorAt(L, x, z) { let h = 0; for (const H of L.hills) { const d = Math.hypot(x - H.x, z - H.z); if (d > H.R + .1) continue; for (const l of H.lv) if (d < l.r && l.h > h) h = l.h; } return h; }
