'use strict';
/* The divers: the same kids as in Taco Tijd, now with a bubble helmet so they can breathe under water. */

const HUID = ['#ffd9b8', '#f0bd92', '#d79a6b', '#b0744a', '#85532f'];
const HAARKLEUR = ['#2a1b14', '#4a2d1c', '#7b4a26', '#b9812f', '#e8c063', '#b8452b'];
const TRUI = ['#e5392f', '#ff8a1f', '#f7c21b', '#3fa34d', '#17a2a8', '#2f6fe0', '#7a4fd0', '#e85a9b'];
const TRUINAAM = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink'];
// the same kids as in Taco Tijd; George is the one you start with, the others unlock while you play
const DIVERS = [
  { id: 'george', name: 'George', huid: 0, haar: 'kuif', hk: 2, trui: 5 },
  { id: 'alvin', name: 'Alvin', huid: 2, haar: 'stekels', hk: 0, trui: 3, need: { visits: 3 } },
  { id: 'yunus', name: 'Yunus Emre', huid: 1, haar: 'kort', hk: 1, trui: 0, need: { missions: 3 } },
  { id: 'amal', name: 'Amal', huid: 1, haar: 'staart', hk: 1, trui: 6, need: { sheep: 4 } },
  { id: 'mamin', name: 'Mohammed-Amin', huid: 1, haar: 'krullen', hk: 0, trui: 1, need: { chests: 3 } },
  { id: 'rania', name: 'Rania', huid: 2, haar: 'lang', hk: 0, trui: 7, need: { stickers: 2 } },
  { id: 'mohamed', name: 'Mohamed', huid: 2, haar: 'pet', hk: 0, trui: 4, need: { missions: 8 } },
  { id: 'laila', name: 'Laila', huid: 1, haar: 'vlechten', hk: 2, trui: 4, need: { days: 3 } },
  { id: 'salomao', name: 'Salomao', huid: 3, haar: 'kort', hk: 0, trui: 2, need: { sheep: 12 } }
];
const SPHx = G.sphere(36, 24), SPH = G.sphere(22, 14), SPHs = G.sphere(12, 7);
const mulc = (c, k) => (typeof c === 'string' ? lin(c) : c).map(v => Math.min(1, v * k));

function kidMeshes(l) {
  const skin = lin(HUID[l.huid]), hair = HAARKLEUR[l.hk], shirt = TRUI[l.trui], R = .42;
  const jeans = l.trui === 5 ? '#5a4636' : '#2c4272';
  const h = new Build(), at = (x, y, z, ...r) => T(x, y + .36, z, ...r);
  h.add(SPHx, at(0, 0, 0, 0, 0, 0, R, R * .97, R * .96), skin, 6);
  for (const s of [-1, 1]) {
    h.add(SPHs, at(s * R * .98, -.04, -.02, 0, 0, 0, .07, .1, .08), skin, 6);
    h.add(SPHs, at(s * .235, -.12, .325, 0, s * .62, 0, .07, .045, .02), [Math.min(1, skin[0] * 1.02), skin[1] * .62, skin[2] * .6], 6);
    h.add(G.capsule(.018, .09, 8), at(s * .155, .125, .378, -.3, s * .35, Math.PI / 2 - s * .14), mulc(hair, .8));
  }
  h.add(SPHs, at(0, -.065, .405, 0, 0, 0, .042, .036, .04), skin.map((v, i) => v * [.97, .86, .82][i]), 6);
  const cap = (k = 1) => h.add(SPHx, at(0, .062, -.062, 0, 0, 0, .437 * k, .425 * k, .43 * k), hair);
  const H = l.haar;
  if (H !== 'krullen') cap();
  if (H === 'kort') for (const s of [-1, 1]) h.add(SPHs, at(s * .385, -.02, .04, 0, 0, 0, .05, .11, .07), hair);
  if (H === 'stekels') for (let i = 0; i < 24; i++) { const a = i * 2.4, r = .36 * Math.sqrt(i / 24); const x = Math.cos(a) * r, z = Math.sin(a) * r - .06; h.add(G.cyl(.1, .005, .24, 8), at(x, .4 - r * .32, z + .02, z * 1.7 + .1, 0, -x * 1.7), hair); }
  if (H === 'krullen') for (let i = 0; i < 110; i++) { const y = 1 - 2 * (i + .5) / 110, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y - z * .95 > .0 && y > -.45) h.add(SPHs, at(x * .42, y * .42 + .04, z * .41 - .03, 0, 0, 0, .1 + .02 * Math.sin(i * 7)), hair); }
  if (H === 'kuif') for (let i = 0; i < 5; i++) h.add(SPH, at(-.17 + i * .085, .41 + Math.sin(i * .8) * .035, .16, -.5, 0, -.35, .1, .085, .17), hair);
  if (H === 'pet') { h.add(SPH, at(0, .12, -.045, -.12, 0, 0, .44, .37, .445), shirt); h.add(G.sheet((u, v) => { const a = (u - .5) * 2.3, r = .4 + v * .27; return [Math.sin(a) * r * .86, -.05 * v - .18 * Math.sin(a) * Math.sin(a) * (.4 + v * .4), Math.cos(a) * r]; }, 14, 5, .03), at(0, .24, -.02), mulc(shirt, .75)); h.add(SPHs, at(0, .49, -.05, 0, 0, 0, .045), '#ffffff'); }
  if (H === 'lang') { h.add(SPH, at(0, -.23, -.2, .1, 0, 0, .4, .46, .22), hair); for (const s of [-1, 1]) h.add(SPH, at(s * .37, -.2, .0, 0, 0, s * .12, .1, .34, .15), hair); h.add(G.torus(.425, .028, .35, Math.PI - .35, 20, 8), at(0, .03, .03, -.5), shirt, 5); }
  if (H === 'staart') { h.add(G.torus(.09, .04), at(0, .2, -.46, .5), shirt); h.add(SPH, at(0, .02, -.62, .35, 0, 0, .14, .34, .15), hair); h.add(SPH, at(0, -.22, -.67, 0, 0, 0, .08, .17, .09), hair); }
  if (H === 'knotjes') for (const s of [-1, 1]) { h.add(SPH, at(s * .29, .41, -.06, 0, 0, 0, .17), hair); h.add(G.torus(.11, .035), at(s * .23, .32, -.05, Math.PI / 2, 0, -s * .6), shirt); }
  if (H === 'vlechten') for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) h.add(SPHs, at(s * (.41 + .02 * i), -.06 - i * .12, -.08, 0, 0, 0, .105 - .011 * i), hair); h.add(G.torus(.06, .028), at(s * .49, -.6, -.08, Math.PI / 2), shirt); h.add(SPHs, at(s * .5, -.67, -.08, 0, 0, 0, .06, .09, .06), hair); }
  const b = new Build();
  b.add(G.lathe([[0, -.06], [.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49], [0, .5]], 22), T(0, 0, 0, 0, 0, 0, 1, 1, .82), shirt);
  b.add(G.lathe([[.253, .14], [.262, .15], [.256, .21], [.243, .22]], 22), T(0, 0, 0, 0, 0, 0, 1, 1, .83), '#fff6e4');
  b.add(G.lathe([[0, -.1], [.2, -.08], [.247, 0], [.25, .03], [0, .03]], 22), T(0, 0, 0, 0, 0, 0, 1, 1, .83), jeans);
  b.add(G.cyl(.1, .1, .1, 14), T(0, .5, 0), skin, 6);
  // a little air tank on the back
  b.add(G.capsule(.09, .28, 12), T(-.08, .28, -.27), '#ffd21f', 5); b.add(G.capsule(.09, .28, 12), T(.08, .28, -.27), '#ffd21f', 5);
  const a = new Build();
  a.add(G.capsule(.085, .12), T(0, -.08, 0), shirt).add(G.capsule(.062, .16), T(0, -.22, 0), skin, 6).add(SPHs, T(0, -.36, .01, 0, 0, 0, .085), skin, 6);
  const p = new Build(); // leg with a little flipper
  p.add(G.capsule(.098, .16), T(0, -.1, 0), jeans).add(G.rbox(.17, .12, .29, .06), T(0, -.27, .045), shirt)
    .add(G.rbox(.2, .04, .42, .03), T(0, -.33, .22, -.05), '#17a2a8', 5);
  return { hoofd: h.mesh(), romp: b.mesh(), arm: a.mesh(), been: p.mesh() };
}
let GEZ = null;
function bouwGezichten() {
  const R = .36;
  const oog = new Build(); for (const s of [-1, 1]) { oog.add(SPHs, T(s * .15, 0, .372, 0, s * .36, 0, .053, .082, .03), '#1d1512', 5); oog.add(SPHs, T(s * .15 + .017, .03, .4, 0, 0, 0, .018, .022, .012), '#ffffff', 4); }
  const blij = new Build().add(G.torus(.085, .016, Math.PI * 1.12, Math.PI * 1.88, 14, 6), T(0, R - .125, .385, .28), '#7a2a22');
  const lach = new Build(); lach.add(G.sheet((u, v) => { const a = Math.PI * (1 + u); return [Math.cos(a) * .1 * v, Math.sin(a) * .1 * v, 0]; }, 16, 3, .012), T(0, R - .14, .392, .28), '#6b1f1c').add(SPHs, T(0, R - .21, .378, .28, 0, 0, .045, .03, .012), '#f0787a');
  const oh = new Build().add(G.torus(.04, .016, 0, TAU, 12, 6), T(0, R - .19, .385, .28), '#7a2a22');
  GEZ = { oog: oog.mesh(), blij: blij.mesh(), lach: lach.mesh(), oh: oh.mesh() };
  GEZ.bol = mk(bb => bb.add(SPHx, T(0, .4, .03, 0, 0, 0, .64, .62, .62), '#d6f2ff', 5));
  GEZ.kraag = mk(bb => { bb.add(G.torus(.33, .07, 0, TAU, 24, 8), T(0, -.12, .02, Math.PI / 2), '#c9d2e8', 5); bb.add(SPHs, T(.32, -.1, .2, 0, 0, 0, .05), '#ff7a2f', 5); });
}
bouwGezichten();
const KIDMESH = {};
const lookKey = l => `${l.huid}-${l.haar}-${l.hk}-${l.trui}`;
const kidMesh = l => KIDMESH[lookKey(l)] || (KIDMESH[lookKey(l)] = kidMeshes(l));
function diverLook(id, shirt) { const d = DIVERS.find(x => x.id === id) || DIVERS[0]; return shirt != null && TRUI[shirt] ? { ...d, trui: shirt } : d; }

// anim: sta | loop | zwem | zwaai | juich | dans | zit
// o: { M (base matrix, feet at origin, facing +Z), t, anim, mood, hat, ph (walk phase), opt }
function drawKid(look, o) {
  const m = kidMesh(look), t = o.t || 0, an = o.anim || 'sta';
  let y = 0, lean = 0, aL = [0, .14], aR = [0, -.14], lL = 0, lR = 0, hx = Math.sin(t * 1.3) * .03, hy = Math.sin(t * .7) * .12, sq = 1 + Math.sin(t * 2.6) * .012, roll = 0;
  if (an === 'loop') { const s = Math.sin(o.ph || t * 11); lL = s * .95; lR = -s * .95; aL = [-s * .9, .2]; aR = [s * .9, -.2]; y += Math.abs(Math.cos(o.ph || t * 11)) * .09; lean = .17; hy = 0; hx = -.1; }
  if (an === 'zwem') { const s = Math.sin(t * 7), c = Math.cos(t * 3.2); lean = 1.05; lL = s * .45 - .1; lR = -s * .45 - .1; aL = [2.4 + c * .9, .35]; aR = [2.4 - c * .9, -.35]; hx = -.75; hy = 0; y += .2; }
  if (an === 'drijf') { const s = Math.sin(t * 5); lL = s * .3 + .15; lR = -s * .3 + .15; aL = [.3, 1.2 + s * .25]; aR = [.3, -1.2 - s * .25]; hy = Math.sin(t * .8) * .2; }
  if (an === 'zwaai') { aR = [0, -2.5 + Math.sin(t * 9) * .35]; hy = .1; }
  if (an === 'juich') { const s = Math.abs(Math.sin(t * 6)); y += s * .34; aL = [0, 2.7]; aR = [0, -2.7]; lL = -.25 * s; lR = .25 * s; sq = .95 + .07 * s; }
  if (an === 'dans') { const s = Math.sin(t * 5); roll = s * .14; aL = [.9 + s * .5, .7]; aR = [.9 - s * .5, -.7]; y += Math.abs(s) * .1; hy = s * .3; }
  if (an === 'zit') { aL = [.9, .25]; aR = [.9, -.25]; }
  const root = X(o.M, X(T(0, y + .7, 0, lean, 0, roll, 1, sq, 1), T(0, -.7, 0))), P = (mm, q) => E.draw(mm, X(root, q), o.opt || OL);
  if (an !== 'zit') { P(m.been, T(-.115, .335, 0, -lL)); P(m.been, T(.115, .335, 0, -lR)); }
  P(m.romp, T(0, .38, 0)); P(m.arm, T(-.245, .75, 0, -aL[0], 0, -aL[1])); P(m.arm, T(.245, .75, 0, -aR[0], 0, -aR[1]));
  const hd = T(0, .83, .01, hx, hy, 0); P(m.hoofd, hd);
  const knip = (t % 3.7) < .12 ? .12 : 1; P(GEZ.oog, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip, 1))); P(GEZ[o.mood || 'blij'], hd);
  P(GEZ.kraag, hd);
  if (o.hat) { const hm = X(hd, T(0, 1.0, .03, -.05)); E.draw(o.hat.m, X(root, hm), o.opt || OL); if (o.hat.prop) E.draw(o.hat.prop, X(root, X(hm, T(0, 0, 0, 0, t * 14, 0))), o.opt || OL); }
  if (!o.noGlass) E.draw(GEZ.bol, X(root, hd), { alpha: .2, noShadow: true });
  return X(root, X(hd, T(0, .4, .03))); // helmet centre, for bubbles
}
