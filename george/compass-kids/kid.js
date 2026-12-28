'use strict';
/* The rangers: George and his friends, the same children as in the other Leerpret games, now with a ranger shirt, a scarf, a backpack and
   walking boots. Shared by the explorer games. */
const HUID = ['#ffd9b8', '#f0bd92', '#d79a6b', '#b0744a', '#85532f'];
const HAARKLEUR = ['#2a1b14', '#4a2d1c', '#7b4a26', '#b9812f', '#e8c063', '#b8452b'];
const TRUI = ['#e5392f', '#ff8a1f', '#f7c21b', '#3fa34d', '#17a2a8', '#2f6fe0', '#7a4fd0', '#e85a9b'];
const TRUINAAM = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink'];
// George is the one you start with, the others unlock while you play
const DIVERS = [
  { id: 'george', name: 'George', huid: 0, haar: 'kuif', hk: 2, trui: 5 },
  { id: 'alvin', name: 'Alvin', huid: 2, haar: 'stekels', hk: 0, trui: 3, need: { visits: 3 } },
  { id: 'yunus', name: 'Yunus Emre', huid: 1, haar: 'kort', hk: 1, trui: 0, need: { missions: 3 } },
  { id: 'amal', name: 'Amal', huid: 1, haar: 'paard', hk: 1, trui: 6, need: { sheep: 4 }, g: 1 },
  { id: 'mamin', name: 'Mohammed-Amin', huid: 1, haar: 'krullen', hk: 0, trui: 1, need: { chests: 3 } },
  { id: 'rania', name: 'Rania', huid: 2, haar: 'lang', hk: 0, trui: 7, need: { stickers: 2 }, g: 1 },
  { id: 'mohamed', name: 'Mohamed', huid: 2, haar: 'pet', hk: 0, trui: 4, need: { missions: 8 } },
  { id: 'laila', name: 'Laila', huid: 1, haar: 'vlechten', hk: 2, trui: 4, need: { days: 3 }, g: 1 },
  { id: 'salomao', name: 'Salomao', huid: 3, haar: 'kort', hk: 0, trui: 2, need: { sheep: 12 } }
];
// what the hair looks like under a hat
const HATHAIR = { kuif: 'kort', stekels: 'kort', krullen: 'krulk', pet: 'kort', knot: 'bob' };
const BODY = [[.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49]];
const bodyR = y => { for (let i = 0; i < BODY.length - 1; i++) { const [r0, y0] = BODY[i], [r1, y1] = BODY[i + 1]; if (y <= y1) return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0), 0, 1); } return .12; };
const MIRX = T(0, 0, 0, 0, 0, 0, -1, 1, 1);
function kidMeshes(l) { const a = kidParts(l); G.q = .5; const b = kidParts(l); G.q = 1; for (const k in a) a[k].low = b[k]; return a; }
// hair grows from the crown (at the back, on top): every corner gets its angle around the crown and its distance from it
const CROWN = [0, .8, -.6]; function combed(b, v0) { for (let v = v0; v < b.n; v++) { const w = v * 8, x = b.f[w], y = b.f[w + 1] - .36, z = b.f[w + 2], l = Math.hypot(x, y, z) || 1, c = clamp((y * CROWN[1] + z * CROWN[2]) / l, -1, 1), f = (y * .6 + z * .8) / l; b.f[w + 6] = Math.abs(Math.atan2(x / l, f)); b.f[w + 7] = Math.acos(c); } }
// a lock of hair: round on top, a point at the bottom, bent around the head
const LOCK = (() => { const g = G.sphere(12, 9); return G.warp(g, (x, y, z) => { const t = (1 - y) / 2, k = t < .4 ? 1 : 1 - Math.pow((t - .4) / .6, 1.6) * .86; return [x * k, y, z * k - (y * y) * .22]; }); })();
const basisY = n => { const m = basis([0, 0, 0], n, Math.abs(n[1]) > .99 ? [1, 0, 0] : [0, 0, 1]); m[12] = m[13] = m[14] = 0; return m; };
function kidParts(l) {
  const skin = HUID[l.huid ?? 0], sk = lin(skin), hair = HAARKLEUR[l.hk ?? 2], shirt = TRUI[l.trui] || TRUI[5], R = .42, CL = MT.cloth, HM = MT.hair, HO = { top: shade(hair, .16) }, scarf = l.trui === 1 || l.trui === 2 ? '#2f9a5a' : '#ffa51f', pants = '#a98a5c', trim = shade(shirt, -.24);
  const h = new Build(), at = (x, y, z, ...r) => T(x, y + .36, z, ...r), hr = (g, m, c) => { const v0 = h.n; h.add(g, m, c || hair, HM, HO); combed(h, v0); return h; };
  h.add(SPHx, at(0, 0, 0, 0, 0, 0, R, R * .97, R * .96), skin, MT.soft);
  for (const s of [-1, 1]) {
    h.add(SPHs, at(s * R * .98, -.04, -.02, 0, 0, 0, .07, .1, .08), skin, MT.soft); h.add(SPHt, at(s * R * 1.09, -.04, .015, 0, 0, 0, .03, .055, .035), sk.map((v, i) => v * [.95, .74, .68][i]), MT.soft);
    h.add(SPHs, at(s * .235, -.12, .325, 0, s * .62, 0, .07, .045, .02), [Math.min(1, sk[0] * 1.02), sk[1] * .62, sk[2] * .6], MT.soft);
    h.add(G.capsule(.018, .09, 8), at(s * .155, .137, .374, -.3, s * .35, Math.PI / 2 - s * .02), mulc(hair, .8), HM);
  }
  h.add(SPHs, at(0, -.065, .405, 0, 0, 0, .042, .036, .04), sk.map((v, i) => v * [.97, .86, .82][i]), MT.soft);
  const H = l.haar || 'kuif', cur = H === 'krullen' || H === 'krulk';
  if (!cur) hr(SPHx, at(0, .062, -.062, 0, 0, 0, .437, .425, .43));
  // rows of locks over the back of the head, like shingles: the lowest row makes the hairline in the neck
  const locks = (rows, k0 = 1) => rows.forEach(([el, n, sp, w, hh], r) => { const k = l.nb && el > 0 ? k0 * .94 : k0; for (let i = 0; i < n; i++) { const a = Math.PI + (i - (n - 1) / 2) * sp, ce = Math.cos(el), nx = Math.sin(a) * ce, ny = Math.sin(el), nz = Math.cos(a) * ce; hr(LOCK, X(at(nx * .425 * k, .055 + ny * .41 * k, -.055 + nz * .42 * k), X(T(0, 0, 0, 0, a, 0), T(0, 0, 0, -el * .82 + .1, 0, ((i * 7 + r * 3) % 5 - 2) * .06, w, hh, .05))), shade(hair, ((i * 5 + r * 3) % 4 - 1.5) * .035)); } });
  if (H === 'kuif' || H === 'kort') locks([[.62, 4, .62, .15, .16], [.2, 7, .45, .13, .15], [-.22, 8, .4, .115, .14]]); else if (H === 'bob') locks([[-.3, 9, .36, .125, .17]], 1.04); else if (H === 'lang') locks([[.35, 5, .5, .15, .2], [-.15, 7, .42, .135, .22]], 1.05);
  if (H === 'kort') for (const s of [-1, 1]) hr(SPHs, at(s * .385, -.02, .04, 0, 0, 0, .05, .11, .07));
  if (H === 'stekels') { locks([[-.22, 9, .37, .1, .13]]); for (let i = 0; i < 34; i++) { const y = 1 - i / 34 * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .72 && y < .55) continue; const n = V.norm([x * .9, y + .25, z * .8 - .12]); hr(G.warp(G.cyl(.1, .004, .3, 9, 4), (px, py, pz) => [px, py, pz * .62 - Math.pow(py + .15, 2) * .3]), X(at(x * .37, .075 + y * .37, -.06 + z * .36), X(basisY(n), T(0, .1, 0, 0, i, 0, .92 + (i * 5 % 3) * .12)))); } }
  if (cur) for (let i = 0; i < 110; i++) { const y = 1 - 2 * (i + .5) / 110, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (H === 'krulk' && y > .42) continue; if (y - z * .95 > .0 && y > -.45) hr(SPHs, at(x * .42, y * .42 + .04, z * .41 - .03, 0, 0, 0, .1 + .02 * Math.sin(i * 7))); }
  if (H === 'kuif') { // a quiff over the whole forehead, swept to one side, that runs back into the hair
    for (let i = 0; i < 8; i++) { const u = i / 7; hr(SPH, at(-.305 + u * .6, .315 + Math.sin(.35 + u * 2.35) * .105, .2 - Math.pow(u - .5, 2) * .42, -.62, (u - .5) * .7, -.38, .1, .085, .165), shade(hair, (i % 3 - 1) * .03)); }
    for (let i = 0; i < 6; i++) { const u = i / 5; hr(SPH, at(-.25 + u * .5, .375 + Math.sin(.3 + u * 2.4) * .062, .035, -.22, 0, -.34, .125, .075, .18)); } }
  const fringe = () => { for (let i = 0; i < 6; i++) hr(SPH, at(-.22 + i * .088, .3 - Math.abs(i - 2.5) * .02, .3, -.75, 0, (i - 2.5) * .12, .1, .07, .13)); };
  if (H === 'lang' || H === 'bob') { const L = H === 'lang'; hr(SPHx, at(0, L ? -.12 : -.02, L ? -.19 : -.1, 0, 0, 0, L ? .435 : .455, L ? .53 : .4, L ? .32 : .4)); fringe(); for (const s of [-1, 1]) { hr(SPH, at(s * .37, L ? -.24 : -.1, .03, 0, 0, s * .12, .11, L ? .32 : .2, .17)); if (L) hr(SPH, at(s * .3, -.5, -.06, 0, 0, s * .2, .12, .14, .14)); } }
  if (H === 'paard') { fringe(); h.add(G.torus(.075, .035), at(0, .26, -.43, .5), shirt, CL); for (let k = 0; k < 6; k++) { const u = k / 5; hr(SPH, at(0, .24 - u * .62 + Math.sin(u * 3) * .05, -.49 - Math.sin(u * 2.4) * .14, 0, 0, 0, .13 - u * .05, .15 - u * .04, .13 - u * .05)); } }
  if (H === 'vlechten') { fringe(); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) { const u = k / 6; hr(SPH, at(s * (.37 - u * .03), -.06 - u * .5, -.1 + u * .06, 0, 0, 0, .075, .07, .075)); } h.add(SPHs, at(s * .34, -.6, -.04, 0, 0, 0, .05), shirt, CL); hr(SPH, at(s * .34, -.68, -.04, 0, 0, 0, .06, .08, .06)); } }
  if (H === 'pet') { h.add(G.lathe([[.44, -.02], [.462, 0], [.462, .035], [.452, .13], [.4, .255], [.29, .35], [.15, .4], [0, .415]], 32), at(0, .11, -.05, -.1), shirt, CL); h.add(G.star(5, .046, .02, .014), at(0, .275, .425, -.2), '#ffffff', CL); locks([[-.3, 7, .4, .11, .12]]); h.add(G.sheet((u, v) => { const a = (u - .5) * 2.3, r = .4 + v * .27; return [Math.sin(a) * r * .86, -.05 * v - .18 * Math.sin(a) * Math.sin(a) * (.4 + v * .4), Math.cos(a) * r]; }, 14, 5, .035), at(0, .24, -.02), mulc(shirt, .75), CL); h.add(SPHs, at(0, .49, -.05, 0, 0, 0, .045), '#ffffff', CL); }
  // ranger shirt: buttons, two pockets, a badge; a scarf with a knot
  const b = new Build(), Y1 = T(0, 0, 0, 0, 0, 0, 1, 1, .82), Y2 = T(0, 0, 0, 0, 0, 0, 1, 1, .83), on = (a, y, d = .004) => { const r = bodyR(y) + d; return T(Math.sin(a) * r, y, Math.cos(a) * r * .82, 0, a, 0); };
  b.add(G.lathe([[0, -.06], [.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49], [0, .5]], 26), Y1, shirt, CL, { ao: .18 });
  b.add(G.sheet((u, v) => { const y = .02 + u * .43, r = bodyR(y) + .008, a = (v - .5) * .2; return [Math.sin(a) * r, y, Math.cos(a) * r * .82]; }, 8, 2, .008), T(), trim, CL); for (let k = 0; k < 4; k++) b.add(SPHt, X(on(0, .08 + k * .095, .014), T(0, 0, 0, 0, 0, 0, .014)), '#fff6e0', MT.gloss);
  for (const s of [-1, 1]) { const M = on(s * .62, .285, .004); b.add(G.rbox(.105, .1, .03, .012, 1), M, trim, CL); b.add(G.rbox(.112, .035, .036, .01, 1), X(M, T(0, .042, .003)), shirt, CL); b.add(SPHt, X(M, T(0, .035, .024, 0, 0, 0, .009)), '#fff6e0', MT.gloss); b.add(G.slab([[.02, .06], [.12, .02], [.085, -.06], [.0, -.01]], .03, .008, [.055, .0]), T(s * .015, .47, .135, -.55, s < 0 ? Math.PI : 0, 0, 1, 1, s < 0 ? -1 : 1), shirt, CL); }
  b.add(G.star(5, .034, .015, .014), X(on(.62, .37, .008), T(0, .0, .0)), '#ffd21f', MT.metal);
  // scarf
  b.add(G.torus(.132, .042, 0, TAU, 22, 8), T(0, .475, -.005, Math.PI / 2, 0, 0, 1, .84, .8), scarf, CL); b.add(G.sheet((u, v) => { const w = (1 - u) * .19, a = (v - .5) * 2; return [a * w, .45 - u * .2, .175 - Math.abs(a) * .045 * (1 - u) + u * .035]; }, 5, 6, .02), T(0, 0, .012), scarf, CL); b.add(SPHs, T(0, .435, .195, 0, 0, 0, .034, .028, .024), shade(scarf, -.18), CL);
  // belt with a buckle, shorts
  b.add(G.lathe([[0, -.11], [.205, -.1], [.255, -.02], [.26, .03], [0, .03]], 26), Y2, pants, CL); b.add(G.lathe([[.258, .0], [.268, .008], [.268, .05], [.256, .058]], 26), Y2, '#6a4428', MT.soft); b.add(G.rbox(.075, .055, .02, .01, 1), T(0, .03, .222), '#ffd21f', MT.metal); b.add(G.rbox(.04, .028, .026, .006, 1), T(0, .03, .222), '#6a4428', MT.soft); b.add(G.cyl(.1, .1, .1, 14), T(0, .5, 0), skin, MT.soft);
  // backpack with a rolled mat and a water bottle
  const BP = '#c0752e'; b.add(G.rbox(.37, .36, .18, .06, 3), T(0, .27, -.285), BP, CL); b.add(G.rbox(.38, .12, .19, .05, 2), T(0, .42, -.285), shade(BP, -.18), CL); b.add(G.rbox(.26, .14, .07, .03, 2), T(0, .19, -.385), shade(BP, .14), CL); b.add(G.rbox(.04, .06, .03, .008, 1), T(0, .24, -.42), '#ffd21f', MT.metal);
  b.add(G.cyl(.065, .065, .42, 14), T(0, .52, -.29, 0, 0, Math.PI / 2), '#2f9a5a', CL); for (const s of [-1, 1]) { b.add(G.torus(.068, .012, 0, TAU, 14, 5), T(s * .12, .52, -.29, 0, Math.PI / 2, 0), '#6a4428', MT.soft); b.add(G.disc(12), T(s * .211, .52, -.29, 0, 0, -s * Math.PI / 2, .045, 1, .045), '#8fd8a4', CL); b.add(G.sheet((u, v) => { const a = .3 + u * 2.35, y = .29 + Math.sin(a) * .185, z = Math.cos(a) * .2 - .015, w = (v - .5) * .055; return [s * (.145 + (1 - Math.abs(u - .4)) * .015) + w, y, z]; }, 10, 1, .014), T(), '#8a5222', CL); }
  b.add(G.lathe([[0, 0], [.045, .005], [.045, .13], [.025, .155], [.025, .18], [0, .18]], 12), T(.225, .13, -.27), '#5fc8ff', MT.gloss); b.add(G.cyl(.028, .028, .03, 10), T(.225, .32, -.27), '#ffffff', MT.gloss);
  // arm: short sleeve with a cuff, elbow, hand with a thumb; a watch on the left. The left one is the mirror image
  const armOf = left => { const q = new Build(), a = (g, m_, c, mt) => q.add(g, left ? X(MIRX, m_) : m_, c, mt); a(G.capsule(.092, .1), T(0, -.07, 0), shirt, CL); a(G.torus(.086, .02, 0, TAU, 14, 5), T(0, -.155, 0, Math.PI / 2), trim, CL); a(G.capsule(.062, .17), T(0, -.24, 0), skin, MT.soft); a(SPHs, T(0, -.38, .01, 0, 0, 0, .078, .085, .07), skin, MT.soft); a(G.capsule(.026, .04, 7, 3), T(-.05, -.36, .055, .5, 0, .5), skin, MT.soft); if (left) { a(G.torus(.063, .014, 0, TAU, 14, 5), T(0, -.31, 0, Math.PI / 2), '#22304a', MT.soft); a(G.cyl(.036, .036, .02, 12), T(-.066, -.31, 0, 0, 0, Math.PI / 2), '#7ae04a', MT.glow); } return q.mesh(); };
  // leg: shorts with a pocket, knee, thick sock, walking boot with laces
  const p = new Build(), BT = '#7a4a28'; p.add(G.capsule(.105, .1), T(0, -.045, 0), pants, CL).add(G.lathe([[.112, -.13], [.117, -.115], [.11, -.09]], 14), T(), shade(pants, -.2), CL).add(G.rbox(.02, .08, .08, .01, 1), T(.104, -.05, 0), shade(pants, -.14), CL).add(G.capsule(.075, .06), T(0, -.15, 0), skin, MT.soft)
    .add(G.capsule(.08, .07), T(0, -.225, 0), '#f4ecd8', CL).add(G.torus(.078, .02, 0, TAU, 14, 5), T(0, -.195, 0, Math.PI / 2), '#e5392f', CL).add(G.lathe([[.088, -.33], [.094, -.29], [.09, -.245], [.08, -.24]], 14), T(0, 0, .005), BT, MT.soft)
    .add(G.warp(G.rbox(.18, .125, .31, .055, 3), (x, y, z) => [x * (1 - Math.max(0, z) * .35), y * (1 - Math.max(0, z) * .7) - Math.max(0, z) * .04, z]), T(0, -.31, .05), BT, MT.soft).add(G.rbox(.19, .035, .325, .015, 1), T(0, -.367, .05), '#3a2a22', MT.matte); for (let k = 0; k < 3; k++) p.add(G.box(.085, .012, .016), T(0, -.245 - k * .016, .075 + k * .034, .45), '#ffd21f', MT.matte);
  return { hoofd: h.mesh(), romp: b.mesh(), arm: armOf(0), armL: armOf(1), been: p.mesh() };
}
let GEZ = null;
function bouwGezichten() {
  const R = .36, mouth = (w, t, a0, a1, y) => mk(b => b.add(G.torus(w, t, Math.PI * a0, Math.PI * a1, 18, 6), T(0, R + y, .389, .28), '#d0322a', MT.gloss));
  GEZ = { oog: mk(b => { for (const s of [-1, 1]) { b.add(SPHs, T(s * .15, 0, .372, 0, s * .36, 0, .053, .082, .03), '#1d1512', MT.gloss); b.add(SPHs, T(s * .15 + .017, .03, .4, 0, 0, 0, .018, .022, .012), '#ffffff', MT.glow); b.add(SPHt, T(s * .15 - .014, -.034, .398, 0, 0, 0, .009, .01, .007), '#ffffff', MT.glow); } }),
    blij: mouth(.09, .012, 1.14, 1.86, -.125),
    oh: mk(b => { b.add(G.torus(.05, .013, 0, TAU, 20, 6), T(0, R - .18, .386, .3, 0, 0, 1, 1.15, 1), '#d0322a', MT.gloss); b.add(SPHs, T(0, R - .18, .383, .3, 0, 0, .05, .057, .01), '#6e101c', MT.matte); }),
    lach: mk(b => { b.add(G.sheet((u, v) => { const a = Math.PI * (1 + u), q = v * .125; return [Math.cos(a) * q * 1.08, Math.sin(a) * q * .92, Math.sqrt(Math.max(0, .06 - q * q * .7)) * .12]; }, 20, 5, 0, true), T(0, R - .118, .37, .24), '#6e101c', MT.matte); b.add(SPHs, T(0, R - .2, .389, .3, 0, 0, .062, .032, .012), '#ff6a7a', MT.soft); b.add(G.rbox(.19, .034, .02, .012), T(0, R - .134, .3885, .24), '#ffffff', MT.gloss); b.add(G.torus(.127, .0095, Math.PI * 1.0, Math.PI * 2, 20, 6), T(0, R - .118, .394, .24, 0, 0, 1.08, .92, 1), '#c8303a', MT.gloss); }),
    draai: mk(b => { for (const s of [-1, 1]) { const q = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU * 2.2, r = .012 + k / 26 * .062; q.push([Math.cos(a * s) * r, Math.sin(a) * r, 0]); } b.add(G.tube(q, .0095, 5), T(s * .15, 0, .398, 0, s * .36, 0), '#1d1512', MT.gloss); } }),
    wimp: mk(b => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(G.capsule(.009, .04, 5), T(s * (.16 + k * .03), .085 - k * .012, .388 - k * .01, 0, s * .36, s * (.5 + k * .45)), '#1d1512', MT.gloss); }) };
}
bouwGezichten();
let KIDHAND = null, KIDHAND2 = null, KIDHEAD = null;
const KIDMESH = {}, lookKey = l => `${l.huid}-${l.haar}-${l.hk}-${l.trui}${l.nb ? '-n' : ''}`, kidMesh = l => KIDMESH[lookKey(l)] || (KIDMESH[lookKey(l)] = kidMeshes(l));
function diverLook(id, shirt) { const d = DIVERS.find(x => x.id === id) || DIVERS[0]; return shirt != null && TRUI[shirt] ? { ...d, trui: shirt } : d; }

/* anim: sta | loop | zwem | zwaai | juich | dans | zit | rijd | graaf | gooi | bal | kijk | vlieg
   o: { M (feet at origin, facing +Z), t, anim, ph (walk), k, mood, hat, dizzy, talk } */
function drawKid(look, o) {
  if (o.hat && !look.nb) look = { ...look, haar: HATHAIR[look.haar] || look.haar, nb: 1 };
  const m = kidMesh(look), t = o.t || 0, an = o.anim || 'sta', op = o.opt || KOL; let mood = o.mood || 'blij';
  let y = 0, lean = 0, aL = [0, .14], aR = [0, -.14], lL = 0, lR = 0, sL = 0, sR = 0, hx = Math.sin(t * 1.3) * .03, hy = Math.sin(t * .7) * .12, hz = 0, sq = 1 + Math.sin(t * 2.6) * .012, roll = 0, spin = 0;
  if (an === 'loop') { const p = o.ph || t * 11, f = o.f || 1, s = Math.sin(p); lL = s * .95 * f; lR = -s * .95 * f; aL = [-s * .9 * f, .2]; aR = [s * .9 * f, -.2]; y += Math.abs(Math.cos(p)) * .09 * f; lean = .17 * f; roll = s * .035; hy = 0; hx = -.1; }
  if (an === 'zwem') { const s = Math.sin(t * 7), c = Math.cos(t * 3.2); lean = 1.05; lL = s * .45 - .1; lR = -s * .45 - .1; aL = [2.4 + c * .9, .35]; aR = [2.4 - c * .9, -.35]; hx = -.75; hy = 0; y += .2; }
  if (an === 'wading') { const s = Math.sin(o.ph || t * 6); lL = s * .6; lR = -s * .6; aL = [.2, 1.25 + s * .2]; aR = [.2, -1.25 + s * .2]; roll = s * .06; }
  if (an === 'drijf') { const s = Math.sin(t * 5); lL = s * .3 + .15; lR = -s * .3 + .15; aL = [.3, 1.2 + s * .25]; aR = [.3, -1.2 - s * .25]; hy = Math.sin(t * .8) * .2; }
  if (an === 'zwaai') { aR = [0, -2.5 + Math.sin(t * 9) * .35]; hy = .1; hz = .06; }
  if (an === 'juich') { const s = Math.abs(Math.sin(t * 6)); y += s * .34; aL = [0, 2.7]; aR = [0, -2.7]; lL = -.25 * s; lR = .25 * s; sq = .95 + .07 * s; mood = o.mood || 'lach'; }
  if (an === 'spring') { aL = [.4, 2.1]; aR = [.4, -2.1]; lL = .7; lR = -.35; hx = -.12; mood = o.mood || 'lach'; }
  if (an === 'val') { aL = [.2, 1.9 + Math.sin(t * 14) * .3]; aR = [.2, -1.9 + Math.sin(t * 14 + 1) * .3]; lL = -.3; lR = .4; hx = .1; mood = o.mood || 'oh'; }
  if (an === 'dans') { const s = Math.sin(t * 5); roll = s * .14; aL = [.9 + s * .5, .7]; aR = [.9 - s * .5, -.7]; y += Math.abs(s) * .1; hy = s * .3; mood = 'lach'; }
  if (an === 'zit') { aL = [.9, .25]; aR = [.9, -.25]; lL = lR = 1.4; sL = -.16; sR = .16; }
  if (an === 'rijd') { const s = Math.sin(o.ph || t * 8); aL = [1.0 + s * .06, .12]; aR = [1.0 + s * .06, -.12]; lL = lR = .55; sL = -.62; sR = .62; lean = .1 + s * .04; y += Math.abs(s) * .03; mood = o.mood || 'lach'; }
  if (an === 'graaf') { const s = Math.sin(t * 9); lean = .75; aL = [.5 + s * .3, .12]; aR = [.7 - s * .5, -.12]; lL = -.15; lR = .5; hx = -.3; hy = 0; }
  if (an === 'gooi') { const k = o.k ?? .5; aR = [k < .4 ? -1.2 * k / .4 : -1.2 + (k - .4) / .6 * 3.6, -.3]; aL = [.4, .6]; lean = k < .4 ? -.12 : .16; lR = -.3; }
  if (an === 'kijk') { aL = [2.15, -.42]; aR = [2.15, .42]; hx = -.06; hy = Math.sin(t * .8) * .3; }
  if (an === 'denk') { aR = [1.9, -.3]; hx = .1; hy = .25; mood = 'oh'; }
  if (an === 'draag') { aL = [1.35, -.02]; aR = [1.35, .02]; }
  const root = X(o.M, X(T(0, y + .7, 0, lean, spin, roll, 1, sq, 1), T(0, -.7, 0))), P = (mm, q) => E.draw(mm, X(root, q), op);
  P(m.been, T(-.115, .335, 0, -lL, 0, sL)); P(m.been, T(.115, .335, 0, -lR, 0, sR));
  P(m.romp, T(0, .38, 0)); const AL = T(-.255, .75, 0, -aL[0], 0, -aL[1]), AR = T(.255, .75, 0, -aR[0], 0, -aR[1]); P(m.armL, AL); P(m.arm, AR); KIDHAND = X(root, X(AR, T(0, -.42, .03))); KIDHAND2 = X(root, X(AL, T(0, -.42, .03)));
  const hd = T(0, .83, .01, hx + (o.up || 0), hy + (o.turn || 0), hz); P(m.hoofd, hd); KIDHEAD = X(root, hd); if (o.hat) { P(hatOf(o.hat), hd); if (HATP[o.hat]) E.draw(HATP[o.hat](), X(KIDHEAD, T(0, .86, -.03, 0, t * 14, 0)), op); }
  const knip = ((t + (look.hk || 0) * .7) % 3.7) < .12 ? .12 : 1, face = (mm, q) => E.draw(mm, X(root, q), { noSh: true }); if (o.talk) mood = Math.sin(t * 17) > 0 ? 'oh' : 'lach'; if (o.dizzy) face(GEZ.draai, X(hd, T(0, .375, 0))); else { face(GEZ.oog, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip * (mood === 'lach' ? .86 : 1), 1))); if (look.g) face(GEZ.wimp, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip, 1))); } face(GEZ[mood] || GEZ.blij, hd);
  return root;
}
const KOL = { ol: .022 };

/* ---------- hats: they sit on the head, y = 0 is the middle of the head, the top of the hair is at about .48 ---------- */
const HATB = (() => { const at = (x, y, z, ...r) => T(x, y + .36, z, ...r), C = MT.cloth, L = MT.gloss, M_ = MT.metal, GO = '#ffd21f', brim = (b, r, y, c, lift = .05, h = .3) => { b.add(G.lathe([[.36, 0], [r * .7, -.01], [r, lift * .3], [r + .015, lift * .3 + .025], [r * .72, .035], [.445, .05], [.43, h * .55], [.36, h * .95], [.2, h + .05], [0, h + .04]], 34), at(0, y, -.05, -.12), c, C); }, band = (b, y, c, r = .438) => b.add(G.torus(r, .03, 0, TAU, 30, 7), at(0, y, -.055, Math.PI / 2 - .12, 0, 0, 1, 1, 1.3), c, C);
  return {
    ranger: b => { brim(b, .72, .2, '#8a9440', .03, .32); band(b, .28, '#4a3a2a'); b.add(G.star(5, .06, .027, .02), at(0, .3, .4, -.12), GO, M_); b.add(G.warp(G.sphere(10, 8), (x, y, z) => [x * .02, y * .16, z * .05]), at(.4, .38, -.05, -.4, 0, -.25), '#38b6ff', C); },
    explorer: b => { b.add(G.lathe([[.4, 0], [.6, -.035], [.62, -.01], [.47, .04], [.46, .14], [.4, .28], [.26, .36], [0, .38]], 34), at(0, .19, -.05, -.12), '#e8d9b0', C); band(b, .24, '#8a5a34', .458); b.add(SPHs, at(0, .575, -.1, 0, 0, 0, .045), '#8a5a34', C); for (let k = 0; k < 6; k++) b.add(G.tube(Array.from({ length: 8 }, (_, i) => { const u = i / 7 * 1.45, q = k / 6 * TAU; return [Math.cos(q) * .465 * Math.cos(u), .05 + .33 * Math.sin(u), Math.sin(q) * .465 * Math.cos(u)]; }), .008, 5), at(0, .19, -.05, -.12), '#c8b78a', C); },
    dino: b => { b.add(G.lathe([[.47, -.2], [.505, -.06], [.5, .07], [.472, .18], [.395, .3], [.255, .385], [0, .425]], 32, .62, TAU - .62), at(0, .125, -.055, -.12, 0, 0), '#4fc84a', MT.soft); b.add(G.torus(.49, .045, .62, TAU - .62, 30, 7), at(0, .02, -.03, Math.PI / 2 - .12), '#3aa83a', MT.soft); for (let k = 0; k < 6; k++) { const a = -.55 + k * .5, r = .55; b.add(G.slab([[-.1, 0], [.1, 0], [.03, .17], [-.03, .17]], .05, .015, [0, .07]), at(0, .1 + Math.cos(a) * r, -.06 - Math.sin(a) * r, -a, 0, 0), k % 2 ? '#ffd21f' : '#ff9a2a', L); } for (const s of [-1, 1]) { b.add(SPHm, at(s * .2, .5, .23, 0, 0, 0, .11), '#4fc84a', MT.soft); b.add(SPHs, at(s * .21, .52, .305, 0, 0, 0, .07), '#ffffff', L); b.add(SPHs, at(s * .215, .52, .36, 0, 0, 0, .035, .042, .025), '#1d1512', L); CONE(b, [s * .13, .36 + .36, .4], [s * .13, .28 + .36, .42], .03, '#ffffff', L, 8); } },
    bone: b => { b.add(G.torus(.455, .032, 0, TAU, 30, 7), at(0, .19, -.03, Math.PI / 2 - .3), '#e5392f', C); PIPE(b, [[-.2, .86, .1], [.2, .86, .1]], .05, '#f6eed8', L, 10); for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(SPHs, T(s * .225, .86 + q * .055, .1, 0, 0, 0, .07), '#f6eed8', L); },
    party: b => { b.add(G.cyl(.27, .01, .55, 24), at(0, .68, -.05, -.06), '#38b6ff', C); for (let k = 0; k < 3; k++) b.add(G.torus(.225 - k * .075, .022, 0, TAU, 20, 6), at(0, .47 + k * .15, -.05, Math.PI / 2 - .06), k % 2 ? '#ff5fa8' : GO, C); b.add(G.blob(3, .25, 12, 8), at(0, .97, -.07, 0, 0, 0, .09), '#ff5fa8', C); b.add(G.torus(.262, .03, 0, TAU, 22, 6), at(0, .4, -.05, Math.PI / 2 - .06), '#ffffff', C); },
    cowboy: b => { b.add(G.sheet((u, v) => { const a = u * TAU, r = .4 + v * .36; return [Math.sin(a) * r * .95, Math.abs(Math.sin(a)) ** 2.2 * v * .24, Math.cos(a) * r]; }, 36, 5, .035), at(0, .22, -.05, -.1), '#a5682e', C); b.add(G.warp(G.lathe([[.43, 0], [.43, .12], [.38, .3], [.3, .4], [0, .38]], 30), (x, y, z) => [x * (1 - Math.max(0, y - .15) * .5), y - Math.max(0, y - .2) * (1 - Math.min(1, Math.abs(x) * 3.4)) * .5, z]), at(0, .22, -.05, -.1), '#b87838', C); band(b, .29, '#5a3418', .43); b.add(G.star(5, .055, .025, .02), at(0, .31, .385, -.1), GO, M_); },
    chef: b => { b.add(G.lathe([[.45, 0], [.462, .03], [.455, .2], [0, .22]], 30), at(0, .2, -.05, -.1), '#ffffff', C); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; b.add(SPHm, at(Math.cos(a) * .26, .52, Math.sin(a) * .26 - .07, 0, 0, 0, .23, .19, .23), '#ffffff', C); } b.add(SPHm, at(0, .62, -.08, 0, 0, 0, .3, .18, .3), '#ffffff', C); },
    pirate: b => { b.add(G.sheet((u, v) => { const a = u * TAU, r = .42 + v * .2, q = Math.pow(Math.abs(Math.cos(a)), .7); return [Math.sin(a) * r * 1.18, v * .36 * q + (1 - q) * v * .06, Math.cos(a) * (r - v * .1)]; }, 40, 5, .035), at(0, .2, -.05, -.06), '#22222e', C); b.add(G.lathe([[.43, 0], [.42, .15], [.3, .28], [0, .32]], 28), at(0, .2, -.05, -.06), '#22222e', C); const q = Array.from({ length: 41 }, (_, k) => { const a = k / 40 * TAU, r = .62, w = Math.pow(Math.abs(Math.cos(a)), .7); return [Math.sin(a) * r * 1.18, .36 * w + (1 - w) * .06, Math.cos(a) * (r - .1)]; }); b.add(G.tube(q, .022, 6), at(0, .2, -.05, -.06), GO, M_); b.add(SPHs, at(0, .4, .49, 0, 0, 0, .075, .07, .03), '#ffffff', L); for (const s of [-1, 1]) { b.add(SPHt, at(s * .03, .41, .515, 0, 0, 0, .02, .024, .012), '#22222e', L); PIPE(b, [[-.1 * s, .3 + .36, .5], [.1 * s, .36 + .36, .5]], .016, '#ffffff', L, 6); } },
    propeller: b => { const C8 = ['#e5392f', '#f7c21b', '#2f6fe0', '#3fa34d']; for (let k = 0; k < 8; k++) b.add(G.lathe([[.5, 0], [.5, .07], [.472, .18], [.395, .3], [.255, .385], [.02, .42]], 5, k / 8 * TAU, (k + 1) / 8 * TAU), at(0, .125, -.055, -.12), C8[k % 4], C); b.add(G.sheet((u, v) => { const a = (u - .5) * 2.2, r = .43 + v * .24; return [Math.sin(a) * r * .86, -.05 * v - .16 * Math.sin(a) ** 2 * (.4 + v * .4), Math.cos(a) * r]; }, 14, 5, .035), at(0, .2, -.02), '#e5392f', C); b.add(G.cyl(.018, .018, .12, 8), at(0, .53, -.09), '#d8dde6', M_); },
    wizard: b => { brim(b, .74, .22, '#4a35a8', .03, .1); b.add(G.warp(G.lathe([[.43, 0], [.36, .18], [.24, .45], [.12, .72], [0, .95]], 26), (x, y, z) => { const u = Math.max(0, y - .4); return [x + u * u * .5, y - u * u * .2, z - u * .15]; }), at(0, .26, -.05, -.1), '#4a35a8', C); band(b, .3, GO, .425); for (let k = 0; k < 9; k++) { const a = k * 2.1, y = .4 + (k % 4) * .13, r = .4 - (y - .26) * .42; b.add(G.star(5, .055, .024, .02), at(Math.sin(a) * r, y, Math.cos(a) * r - .06, -.3, a, 0), GO, MT.glow); } },
    crown: b => { b.add(G.lathe([[.4, 0], [.43, 0], [.46, .2], [.43, .2]], 32), at(0, .27, -.05, -.1), '#ffcf2a', M_); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, c = Math.cos(a) * .445, s = Math.sin(a) * .445; b.add(G.warp(G.cyl(.09, .004, .24, 8), (x, y, z) => [x, y, z]), at(c, .55, s - .08), '#ffcf2a', M_); b.add(SPHs, at(c * 1.02, .69, s * 1.02 - .09, 0, 0, 0, .04), ['#ff5fa8', '#38b6ff'][k % 2], L); b.add(SPHs, at(c * 1.03, .36, s * 1.03 - .06, 0, 0, 0, .042), ['#e8332a', '#4fc84a', '#38b6ff', '#b47aff'][k % 4], L); } b.add(G.lathe([[.41, .02], [.4, .16], [.25, .3], [0, .34]], 24), at(0, .27, -.05, -.1), '#b0202e', C); }
  }; })();
const HATP = { propeller: () => once('prop', b => { for (const s of [-1, 1]) b.add(G.warp(G.rbox(.24, .014, .07, .006, 1), (x, y, z) => [x, y + z * .25 * s, z]), T(s * .13, .04, 0), s > 0 ? '#ff5fa8' : '#38d6ff', MT.gloss); b.add(SPHs, T(0, .05, 0, 0, 0, 0, .035), '#ffd21f', MT.gloss); }) };
const hatOf = id => once('hat_' + id, HATB[id]), HATS = Object.keys(HATB);
