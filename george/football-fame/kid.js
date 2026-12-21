'use strict';
/* George the footballer — the same George as in Taco Team, Sub Squad and Compass Kids, now in his Hove Sport kit:
   white shirt with red short sleeves, red shorts, red socks, and his name + number on the back. */
const SPHx = G.sphere(36, 24), SPH = G.sphere(22, 14), SPHs = G.sphere(12, 7);
const mulc = (c, k) => (typeof c === 'string' ? lin(c) : c).map(v => Math.min(1, v * k));
const HUID = ['#ffd9b8', '#f0bd92', '#d79a6b', '#b0744a', '#85532f'];
const HAARKLEUR = ['#2a1b14', '#4a2d1c', '#7b4a26', '#b9812f', '#e8c063', '#b8452b'];
const HAIRS = ['kuif', 'kort', 'stekels', 'krullen', 'pet', 'paard', 'vlechten', 'lang', 'knot', 'bob'];
const HAIRNAME = { kuif: 'Quiff', kort: 'Short', stekels: 'Spiky', krullen: 'Curly', pet: 'Cap', paard: 'Ponytail', vlechten: 'Braids', lang: 'Long hair', knot: 'Bun', bob: 'Bob' };
const ACCS = ['none', 'band', 'bril', 'beide'];
const ACCNAME = { none: 'Nothing', band: 'Headband', bril: 'Glasses', beide: 'Both' };

/* outfits: free kits, club kits (unlock by joining the club) and fun kits (after unlocking the full game) */
const KITS = [
  { id: 'hove', name: 'Hove Sport', shirt: '#ffffff', sleeve: '#e3262b', shorts: '#e3262b', socks: '#e3262b', boots: '#1d1f2a', text: '#e3262b', trim: '#e3262b' },
  { id: 'away', name: 'Hove Away', shirt: '#e3262b', sleeve: '#ffffff', shorts: '#ffffff', socks: '#e3262b', boots: '#1d1f2a', text: '#ffffff', trim: '#ffffff' },
  { id: 'training', name: 'Training', shirt: '#2a3550', sleeve: '#2a3550', shorts: '#2a3550', socks: '#ffffff', boots: '#ff7a1a', text: '#ffcc1f', trim: '#ffcc1f', bib: '#c8f03c' },
  { id: 'scheldt', name: 'Scheldt City', club: 1, shirt: '#2f80e0', sleeve: '#2f80e0', shorts: '#ffffff', socks: '#2f80e0', boots: '#1d1f2a', text: '#ffffff', trim: '#ffffff', pat: 'hoops', pc: '#ffffff' },
  { id: 'royal', name: 'Royal Diamonds', club: 2, pay: 1, shirt: '#5b2a9e', sleeve: '#5b2a9e', shorts: '#2a1650', socks: '#f2b51b', boots: '#f2b51b', text: '#f2b51b', trim: '#f2b51b', pat: 'sash', pc: '#f2b51b' },
  { id: 'sol', name: 'Atlético Sol', club: 3, pay: 1, shirt: '#ffcc1f', sleeve: '#e3262b', shorts: '#e3262b', socks: '#ffcc1f', boots: '#e3262b', text: '#e3262b', trim: '#e3262b', pat: 'stripes', pc: '#e3262b' },
  { id: 'london', name: 'London Lightning', club: 4, pay: 1, shirt: '#16224a', sleeve: '#16224a', shorts: '#16224a', socks: '#7fd3f7', boots: '#ffffff', text: '#7fd3f7', trim: '#7fd3f7', pat: 'bolt', pc: '#ffe14d' },
  { id: 'stars', name: 'World Stars', club: 5, pay: 1, shirt: '#ffffff', sleeve: '#f2b51b', shorts: '#f2b51b', socks: '#ffffff', boots: '#f2b51b', text: '#f2b51b', trim: '#f2b51b', pat: 'stars', pc: '#f2b51b' },
  { id: 'gold', name: 'Golden Legend', pay: 1, cost: 400, shirt: '#f2b51b', sleeve: '#f2b51b', shorts: '#f2b51b', socks: '#f2b51b', boots: '#ffffff', text: '#ffffff', trim: '#ffffff', shiny: 1 },
  { id: 'lava', name: 'Lava Blaster', pay: 1, cost: 300, shirt: '#1d1f2a', sleeve: '#ff5a1a', shorts: '#1d1f2a', socks: '#ff5a1a', boots: '#ff5a1a', text: '#ffcc1f', trim: '#ff5a1a', pat: 'flames', pc: '#ff7a1a' },
  { id: 'dino', name: 'Dino Kit', pay: 1, cost: 350, shirt: '#3fa34d', sleeve: '#3fa34d', shorts: '#2c6e36', socks: '#3fa34d', boots: '#2c6e36', text: '#ffffff', trim: '#c8f03c', pat: 'spikes', pc: '#c8f03c' },
  { id: 'hero', name: 'Super Striker', pay: 1, cost: 450, shirt: '#2f80e0', sleeve: '#e3262b', shorts: '#e3262b', socks: '#2f80e0', boots: '#e3262b', text: '#ffcc1f', trim: '#ffcc1f', cape: '#e3262b' },
  { id: 'galaxy', name: 'Galaxy Kit', pay: 1, cost: 500, shirt: '#2b1655', sleeve: '#2b1655', shorts: '#2b1655', socks: '#7a4fd0', boots: '#7fd3f7', text: '#7fd3f7', trim: '#e85a9b', pat: 'stars', pc: '#ffe14d' },
  { id: 'rainbow', name: 'Rainbow Kit', pay: 1, cost: 600, shirt: '#ffffff', sleeve: '#2f80e0', shorts: '#7a4fd0', socks: '#ffcc1f', boots: '#e3262b', text: '#1d1f2a', trim: '#3fa34d', pat: 'rainbow' }
];
const kitOf = id => KITS.find(k => k.id === id) || KITS[0];

/* a mesh with UVs on a curved patch (for name/number prints) */
function uvPatch(f, nu = 12, nv = 6) {
  const p = [], n = [], t = [], i = [];
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv, q = f(u, v), e = 1e-3;
    const du = V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))), m = V.norm(V.cross(du, dv));
    p.push(...q); n.push(...m); t.push(u, 1 - v); }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const x = a * (nv + 1) + b; i.push(x, x + nv + 1, x + 1, x + 1, x + nv + 1, x + nv + 2); }
  return { p, n, t, i };
}
// the back and front of the shirt follow the body shape (same profile as the torso lathe below)
const BODY = [[.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49]];
const bodyR = y => { for (let i = 0; i < BODY.length - 1; i++) { const [r0, y0] = BODY[i], [r1, y1] = BODY[i + 1]; if (y <= y1) return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0), 0, 1); } return .12; };
const BACK = (() => { const b = new Build(); b.add(uvPatch((u, v) => { const a = Math.PI + (u - .5) * 1.6, y = .05 + v * .34, r = bodyR(y) + .009; return [Math.sin(a) * r, y, Math.cos(a) * (r * .82 + .006)]; }, 16, 10), T(0, 0, 0), '#ffffff', 4); return b.mesh(); })();
const FRONT = (() => { const b = new Build(); b.add(uvPatch((u, v) => { const a = (u - .5) * .9, y = .2 + v * .14, r = bodyR(y) + .009; return [Math.sin(a) * r, y, Math.cos(a) * (r * .82 + .006)]; }, 8, 4), T(0, 0, 0), '#ffffff', 4); return b.mesh(); })();
const TEX = {};
function shirtTex(name, num, col) {
  const k = name + '|' + num + '|' + col; if (TEX[k]) return TEX[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 92; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; while (g.measureText(name).width > 470 && fs > 30) { fs -= 4; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; }
  g.fillText(name, 256, 210);
  g.font = `800 190px 'Baloo 2', 'Arial Black', sans-serif`; g.fillText(String(num), 256, 88);
  return TEX[k] = E.texture(c);
}
function crestTex(num, col) { const k = 'f' + num + col; if (TEX[k]) return TEX[k]; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 92px 'Baloo 2', 'Arial Black', sans-serif`; g.fillText(String(num), 62, 66);
  g.beginPath(); g.arc(196, 64, 34, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.font = `800 40px 'Baloo 2', sans-serif`; g.fillText('★', 196, 66); return TEX[k] = E.texture(c); }

function kidMeshes(l) {
  const K = kitOf(l.kit), skin = lin(HUID[l.huid ?? 0]), hair = HAARKLEUR[l.hk ?? 2], R = .42, aux = K.shiny ? 5 : 6;
  const h = new Build(), at = (x, y, z, ...r) => T(x, y + .36, z, ...r);
  h.add(SPHx, at(0, 0, 0, 0, 0, 0, R, R * .97, R * .96), skin, 6);
  for (const s of [-1, 1]) {
    h.add(SPHs, at(s * R * .98, -.04, -.02, 0, 0, 0, .07, .1, .08), skin, 6);
    h.add(SPHs, at(s * .235, -.12, .325, 0, s * .62, 0, .07, .045, .02), [Math.min(1, skin[0] * 1.02), skin[1] * .62, skin[2] * .6], 6);
    h.add(G.capsule(.018, .09, 8), at(s * .155, .125, .378, -.3, s * .35, Math.PI / 2 - s * .14), mulc(hair, .8));
  }
  h.add(SPHs, at(0, -.065, .405, 0, 0, 0, .042, .036, .04), skin.map((v, i) => v * [.97, .86, .82][i]), 6);
  const H = l.haar || 'kuif';
  if (H !== 'krullen') h.add(SPHx, at(0, .062, -.062, 0, 0, 0, .437, .425, .43), hair);
  if (H === 'kort') for (const s of [-1, 1]) h.add(SPHs, at(s * .385, -.02, .04, 0, 0, 0, .05, .11, .07), hair);
  if (H === 'stekels') for (let i = 0; i < 24; i++) { const a = i * 2.4, r = .36 * Math.sqrt(i / 24); const x = Math.cos(a) * r, z = Math.sin(a) * r - .06; h.add(G.cyl(.1, .005, .24, 8), at(x, .4 - r * .32, z + .02, z * 1.7 + .1, 0, -x * 1.7), hair); }
  if (H === 'krullen') for (let i = 0; i < 110; i++) { const y = 1 - 2 * (i + .5) / 110, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y - z * .95 > .0 && y > -.45) h.add(SPHs, at(x * .42, y * .42 + .04, z * .41 - .03, 0, 0, 0, .1 + .02 * Math.sin(i * 7)), hair); }
  if (H === 'kuif') for (let i = 0; i < 5; i++) h.add(SPH, at(-.17 + i * .085, .41 + Math.sin(i * .8) * .035, .16, -.5, 0, -.35, .1, .085, .17), hair);
  const fringe = () => { for (let i = 0; i < 6; i++) h.add(SPH, at(-.22 + i * .088, .3 - Math.abs(i - 2.5) * .02, .3, -.75, 0, (i - 2.5) * .12, .1, .07, .13), hair); };
  if (H === 'lang' || H === 'bob') { const L = H === 'lang'; h.add(SPHx, at(0, L ? -.14 : -.02, -.1, 0, 0, 0, .455, L ? .52 : .4, .4), hair); fringe();
    for (const s of [-1, 1]) { h.add(SPH, at(s * .37, L ? -.24 : -.1, .03, 0, 0, s * .12, .11, L ? .32 : .2, .17), hair); if (L) h.add(SPH, at(s * .3, -.5, -.06, 0, 0, s * .2, .12, .14, .14), hair); } }
  if (H === 'paard') { fringe(); h.add(SPHs, at(0, .27, -.41, 0, 0, 0, .07), '#ff5fa8');
    for (let k = 0; k < 6; k++) { const u = k / 5; h.add(SPH, at(0, .24 - u * .62 + Math.sin(u * 3) * .05, -.47 - Math.sin(u * 2.4) * .14, 0, 0, 0, .13 - u * .05, .15 - u * .04, .13 - u * .05), hair); } }
  if (H === 'vlechten') { fringe(); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) { const u = k / 6; h.add(SPH, at(s * (.37 - u * .03), -.06 - u * .5, -.1 + u * .06, 0, 0, 0, .075, .07, .075), hair); }
      h.add(SPHs, at(s * .34, -.6, -.04, 0, 0, 0, .05), '#ff5fa8'); h.add(SPH, at(s * .34, -.68, -.04, 0, 0, 0, .06, .08, .06), hair); } }
  if (H === 'knot') { fringe(); h.add(SPH, at(0, .44, -.16, 0, 0, 0, .17, .15, .17), hair); h.add(G.torus(.12, .025, 0, TAU, 16, 5), at(0, .36, -.14, Math.PI / 2 - .4, 0, 0), '#ff5fa8'); }
  const A = l.acc || 'none';
  if (A === 'band' || A === 'beide') h.add(G.torus(.445, .035, 0, TAU, 28, 6), at(0, .2, -.03, Math.PI / 2 - .42, 0, 0, 1, 1, .98), K.trim === '#ffffff' ? K.sleeve : K.trim);
  if (A === 'bril' || A === 'beide') { for (const s of [-1, 1]) { h.add(G.torus(.078, .014, 0, TAU, 18, 5), at(s * .15, .02, .39, 0, s * .3, 0), '#1d1f2a'); h.add(G.rbox(.02, .02, .3, .01), at(s * .33, .03, .24, 0, 0, 0), '#1d1f2a'); }
    h.add(G.rbox(.07, .018, .02, .008), at(0, .04, .41), '#1d1f2a'); }
  if (H === 'pet') { h.add(SPH, at(0, .12, -.045, -.12, 0, 0, .44, .37, .445), K.sleeve); h.add(G.sheet((u, v) => { const a = (u - .5) * 2.3, r = .4 + v * .27; return [Math.sin(a) * r * .86, -.05 * v - .18 * Math.sin(a) * Math.sin(a) * (.4 + v * .4), Math.cos(a) * r]; }, 14, 5, .03), at(0, .24, -.02), mulc(K.sleeve, .75)); h.add(SPHs, at(0, .49, -.05, 0, 0, 0, .045), '#ffffff'); }
  // torso: shirt with collar trim, then shorts
  const b = new Build();
  b.add(G.lathe([[0, -.06], [.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49], [0, .5]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .82), K.shirt, aux);
  b.add(G.torus(.115, .022, 0, TAU, 20, 6), T(0, .485, 0, Math.PI / 2, 0, 0, 1, .82, 1), K.trim, aux);
  b.add(G.lathe([[.255, .005], [.262, .015], [.262, .045], [.252, .05]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .83), K.trim, aux);
  if (K.pat === 'hoops') for (const y of [.12, .26]) b.add(G.lathe([[.256, y], [.262, y + .01], [.258, y + .07], [.25, y + .08]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .83), K.pc, aux);
  if (K.pat === 'stripes') for (let k = -2; k <= 2; k++) { const a = k * .38; b.add(G.rbox(.06, .4, .02, .01), T(Math.sin(a) * .25, .23, Math.cos(a) * .21, 0, a, 0), K.pc, aux); }
  if (K.pat === 'sash') b.add(G.rbox(.62, .1, .02, .01), T(0, .25, .215, 0, 0, -.7), K.pc, aux);
  if (K.pat === 'bolt') { b.add(G.rbox(.07, .2, .02, .01), T(.03, .32, .216, 0, 0, -.5), K.pc, 4); b.add(G.rbox(.07, .2, .02, .01), T(-.03, .16, .216, 0, 0, -.5), K.pc, 4); b.add(G.rbox(.12, .05, .02, .01), T(0, .24, .216), K.pc, 4); }
  if (K.pat === 'stars') for (let k = 0; k < 7; k++) { const a = -1 + k * .33, y = .1 + (k % 3) * .12; b.add(SPHs, T(Math.sin(a) * .255, y, Math.cos(a) * .213, 0, 0, 0, .03, .03, .012), K.pc, 4); }
  if (K.pat === 'flames') for (let k = -3; k <= 3; k++) { const a = k * .3; b.add(G.cyl(.05, .002, .22, 8), T(Math.sin(a) * .25, .12 + Math.abs(Math.sin(k * 1.7)) * .06, Math.cos(a) * .21, 0, 0, 0), K.pc, 4); }
  if (K.pat === 'spikes') for (let k = 0; k < 5; k++) b.add(G.cyl(.06, .002, .14, 8), T(0, .1 + k * .085, -.215, -1.3), K.pc, aux);
  if (K.pat === 'rainbow') ['#e3262b', '#ff8a1f', '#ffcc1f', '#3fa34d', '#2f80e0', '#7a4fd0'].forEach((c, k) => b.add(G.lathe([[.256, .06 + k * .05], [.262, .065 + k * .05], [.258, .105 + k * .05], [.25, .11 + k * .05]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .83), c, 6));
  if (K.bib) b.add(G.lathe([[.258, .12], [.266, .13], [.262, .4], [.2, .45]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .84), K.bib, 6);
  b.add(G.lathe([[0, -.11], [.205, -.1], [.255, -.02], [.26, .03], [0, .03]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .83), K.shorts, aux);
  b.add(G.cyl(.1, .1, .1, 14), T(0, .5, 0), skin, 6);
  if (K.cape) b.add(G.sheet((u, v) => [(u - .5) * (.42 + v * .25), .46 - v * .62, -.24 - v * .14 - Math.sin(u * Math.PI) * .03], 8, 6, .02), T(0, 0, 0), K.cape, 6);
  // arm: red short sleeve, then skin
  const a = new Build();
  a.add(G.capsule(.092, .1), T(0, -.07, 0), K.sleeve, aux).add(G.torus(.085, .016, 0, TAU, 14, 5), T(0, -.16, 0, Math.PI / 2), K.trim, aux)
    .add(G.capsule(.062, .17), T(0, -.24, 0), skin, 6).add(SPHs, T(0, -.38, .01, 0, 0, 0, .085), skin, 6);
  // leg: shorts, knee, long sock, boot with studs and a stripe
  const p = new Build();
  p.add(G.capsule(.1, .06), T(0, -.03, 0), K.shorts, aux).add(G.capsule(.075, .06), T(0, -.12, 0), skin, 6)
    .add(G.capsule(.08, .13), T(0, -.22, 0), K.socks, aux).add(G.torus(.078, .014, 0, TAU, 14, 5), T(0, -.16, 0, Math.PI / 2), K.trim === K.socks ? '#ffffff' : K.trim, aux)
    .add(G.rbox(.17, .11, .29, .06), T(0, -.31, .045), K.boots, 5).add(G.rbox(.172, .025, .2, .01), T(0, -.3, .06), '#ffffff', 5);
  for (const [x, z] of [[-.05, .12], [.05, .12], [-.05, -.04], [.05, -.04]]) p.add(G.cyl(.018, .012, .03, 6), T(x, -.375, .045 + z), '#d8dde6', 5);
  return { hoofd: h.mesh(), romp: b.mesh(), arm: a.mesh(), been: p.mesh() };
}
let GEZ = null;
function bouwGezichten() {
  const R = .36;
  const oog = new Build(); for (const s of [-1, 1]) { oog.add(SPHs, T(s * .15, 0, .372, 0, s * .36, 0, .053, .082, .03), '#1d1512', 5); oog.add(SPHs, T(s * .15 + .017, .03, .4, 0, 0, 0, .018, .022, .012), '#ffffff', 4); }
  const blij = new Build().add(G.torus(.09, .012, Math.PI * 1.14, Math.PI * 1.86, 16, 6), T(0, R - .125, .388, .28), '#d0322a', 5);
  const lach = new Build().add(G.torus(.11, .013, Math.PI * 1.1, Math.PI * 1.9, 18, 6), T(0, R - .12, .39, .28), '#d0322a', 5);
  const oh = new Build().add(G.torus(.035, .012, 0, TAU, 14, 6), T(0, R - .19, .385, .28), '#d0322a', 5);
  const wimp = new Build(); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) wimp.add(G.capsule(.009, .04, 5), T(s * (.16 + k * .03), .085 - k * .012, .388 - k * .01, 0, s * .36, s * (.5 + k * .45)), '#1d1512', 5);
  GEZ = { oog: oog.mesh(), blij: blij.mesh(), lach: lach.mesh(), oh: oh.mesh(), wimp: wimp.mesh() };
}
bouwGezichten();
let KIDHAND = null;
const KIDMESH = {};
const lookKey = l => `${l.huid}-${l.haar}-${l.hk}-${l.kit}-${l.acc || 'none'}`;
const kidMesh = l => KIDMESH[lookKey(l)] || (KIDMESH[lookKey(l)] = kidMeshes(l));

/* anim: sta | loop | sprint | kick | juich | zwaai | val | dans1..dans4 | zit | keepy | duim
   o: { M (feet at origin, facing +Z), t, anim, ph, k (0..1 for kick), name, num } */
function drawKid(look, o) {
  const m = kidMesh(look), t = o.t || 0, an = o.anim || 'sta', K = kitOf(look.kit);
  let y = 0, lean = 0, aL = [0, .14], aR = [0, -.14], lL = 0, lR = 0, hx = Math.sin(t * 1.3) * .03, hy = Math.sin(t * .7) * .12, sq = 1 + Math.sin(t * 2.6) * .012, roll = 0, spin = 0, mood = o.mood || 'blij';
  if (an === 'loop' || an === 'sprint') { const f = an === 'sprint' ? 1.25 : 1, s = Math.sin(o.ph || t * 11); lL = s * .95 * f; lR = -s * .95 * f; aL = [-s * .9 * f, .2]; aR = [s * .9 * f, -.2]; y += Math.abs(Math.cos(o.ph || t * 11)) * .09 * f; lean = .17 * f; hy = 0; hx = -.1; }
  if (an === 'kick') { const k = o.k ?? .5, sw = k < .5 ? -k * 2 * 1.1 : -1.1 + (k - .5) * 2 * 2.6; lR = sw; lL = .15; aL = [.6, .9]; aR = [-.5, -.6]; lean = -.12 + k * .1; roll = -.08; mood = 'lach'; }
  if (an === 'juich') { const s = Math.abs(Math.sin(t * 6)); y += s * .34; aL = [0, 2.7]; aR = [0, -2.7]; lL = -.25 * s; lR = .25 * s; sq = .95 + .07 * s; mood = 'lach'; }
  if (an === 'zwaai') { aR = [0, -2.5 + Math.sin(t * 9) * .35]; hy = .1; }
  if (an === 'val') { lean = -1.3; aL = [0, 2.2]; aR = [0, -2.2]; lL = -.5; lR = .3; mood = 'oh'; y += .15; }
  if (an === 'dans1') { const s = Math.sin(t * 5); roll = s * .14; aL = [.9 + s * .5, .7]; aR = [.9 - s * .5, -.7]; y += Math.abs(s) * .1; hy = s * .3; mood = 'lach'; } // groove
  if (an === 'dans2') { aL = [0, 1.55]; aR = [0, -1.55]; roll = Math.sin(t * 3) * .35; lean = .2; mood = 'lach'; } // airplane
  if (an === 'dans3') { const s = Math.sin(t * 8); aL = [1.4 + s * .3, .5]; aR = [1.4 - s * .3, -.5]; spin = t * 6; y += .05; mood = 'lach'; } // spin
  if (an === 'dans4') { const s = Math.sin(t * 9); aL = [.5, 1 + s * .4]; aR = [.5, -1 - s * .4]; lL = Math.max(0, s) * .8; lR = Math.max(0, -s) * .8; y += Math.abs(s) * .12; hx = s * .15; mood = 'lach'; } // chicken dance
  if (an === 'zit') { aL = [.9, .25]; aR = [.9, -.25]; lL = 1.4; lR = 1.4; }
  if (an === 'keepy') { const s = Math.sin(t * 9); lR = Math.max(0, s) * -1.0; aL = [.3, .7]; aR = [.3, -.7]; hx = .25; mood = 'lach'; }
  if (an === 'header') { const s = Math.min(1, (o.k ?? .5) * 2); y += Math.sin(s * Math.PI) * .5; hx = -.5 + s * .9; aL = [0, 1.2]; aR = [0, -1.2]; }
  if (o.hold && an !== 'kick' && an !== 'juich') aR = [1.25, -.18];
  if (an === 'think') { aR = [1.9, -.3]; hx = .15; hy = .25; mood = 'oh'; }
  const root = X(o.M, X(T(0, y + .7, 0, lean, spin, roll, 1, sq, 1), T(0, -.7, 0))), P = (mm, q) => E.draw(mm, X(root, q), o.opt || OL);
  if (an !== 'zit') { P(m.been, T(-.115, .335, 0, -lL)); P(m.been, T(.115, .335, 0, -lR)); } else { P(m.been, T(-.115, .335, 0, -1.4)); P(m.been, T(.115, .335, 0, -1.4)); }
  P(m.romp, T(0, .38, 0)); P(m.arm, T(-.255, .75, 0, -aL[0], 0, -aL[1])); P(m.arm, T(.255, .75, 0, -aR[0], 0, -aR[1])); KIDHAND = X(root, X(T(.255, .75, 0, -aR[0], 0, -aR[1]), T(0, -.42, .03)));
  // prints: number + name on the back, small number and crest on the front
  if (o.name != null) { E.draw(BACK, X(root, T(0, .38, 0)), { tex: shirtTex(String(o.name).toUpperCase(), o.num ?? 8, K.text), noShadow: true }); E.draw(FRONT, X(root, T(0, .38, 0)), { tex: crestTex(o.num ?? 8, K.text), noShadow: true }); }
  const hd = T(0, .83, .01, hx, hy, 0); P(m.hoofd, hd);
  const knip = (t % 3.7) < .12 ? .12 : 1, face = (mm, q) => E.draw(mm, X(root, q), { noShadow: true }); face(GEZ.oog, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip, 1))); if (look.g) face(GEZ.wimp, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip, 1))); face(GEZ[mood], hd);
  return root;
}
