'use strict';
/* Rex Rangers: everything that grows between the places. Per piece of land a list of plants, chosen by the kind of land; close by they are real
   plants, far away simple shapes. Around your feet a carpet of grass, flowers, ferns, pebbles and shells that is laid out while you walk. */
// name: [model, far shape, size of the far shape, radius of the trunk (0 = you walk through it), scale from, to, wind]
const SPEC = {
  leafy: [k => PRE.leafy(k % 2), 'round', 1, .55, .85, 1.35], gold: [k => PRE.leafy(k % 2, ['#c9862a', '#ffd257']), 'round', 1, .55, .85, 1.2], apple: [k => TREE.apple(k % 2), 'round', .85, .5, .9, 1.25], poplar: [k => TREE.poplar(k % 2), 'cone', 1.1, .5, .9, 1.2],
  tfern: [k => PRE.tfern(k % 3), 'para', 1, .45, .85, 1.35], cycad: [k => PRE.cycad(k % 2), null, 1, .6, .8, 1.4], arauc: [k => PRE.arauc(k % 2), 'tall', 1.15, .6, .8, 1.25], umbr: [k => PRE.umbr(k % 2), 'umb', 1, .45, .9, 1.5],
  horse: [k => PRE.horse(k % 2), null, 1, .35, .8, 1.5], swamp: [k => PRE.swamp(k % 2), 'umb', 1.2, .75, .8, 1.3], dead: [() => PRE.dead(0), 'bare', 1, .4, .8, 1.3], burnt: [() => PRE.dead(1), 'bare', 1.1, .4, .9, 1.5], bone: [() => PRE.dead(2), 'bare', .9, .4, .7, 1.1],
  palm: [k => PRE.palm2(k % 2), 'para', 1.05, .4, .85, 1.25], pine: [k => PRE.pine2(k % 2), 'cone', 1, .45, .75, 1.35], spine: [k => PRE.pine2(k % 2, 1), 'scone', 1, .45, .75, 1.35],
  rock: [k => PRE.rock2(k % 3), null, 1, 1, .6, 1.9], rrock: [k => PRE.rock2(k % 3, '#c2643a', MT.mesa), null, 1, 1, .6, 2], brock: [k => PRE.rock2(k % 3, '#4a403e'), null, 1, 1, .6, 2], ice: [k => PRE.ice(k % 3), null, 1, 1, .8, 2.2], srock: [k => PRE.snowy(k % 2), null, 1, 1.05, .7, 1.8],
  bush: [k => TREE.bush(k % 3), null, 1, 0, .7, 1.3], dry: [k => PRE.drybush(k % 2), null, 1, 0, .8, 1.6], gfern: [k => PRE.gfern(k % 2), null, 1, 0, .8, 1.7], cactus: [k => PRE.cactus(k % 2), null, 1, .45, .8, 1.3], shroom: [k => PRE.shroom(k % 3), null, 1, .55, .5, 1]
};
// what grows in the land around each place: name, how often
const FLORA = {
  camp: 'leafy 6 apple 2 poplar 2 pine 1 bush 4 gfern 1 rock 1', fern: 'tfern 7 cycad 3 leafy 2 gfern 8 horse 1 arauc 1 rock 1', desert: 'horse 3 palm 1 dry 6 rrock 4 cactus 3 bone 1', eggbeach: 'palm 6 leafy 1 bush 3 dry 1 rock 1',
  volcano: 'burnt 5 pine 2 brock 5 gfern 3 cycad 1', canyon: 'umbr 2 rrock 5 dry 5 horse 2 bone 1 cactus 1', lake: 'arauc 6 tfern 3 pine 2 gfern 4 leafy 2 bush 2', plains: 'umbr 5 dry 5 bush 2 rock 1 gold 1', swamp: 'swamp 7 gfern 4 tfern 2 dead 2 horse 2 bush 1',
  cliffs: 'pine 5 rock 4 bush 3 arauc 1', bay: 'palm 8 bush 3 cycad 2 rock 1', rocks: 'rock 6 umbr 2 dry 3 arauc 1 bush 2', honk: 'leafy 5 gold 2 bush 4 shroom 2 poplar 1', ice: 'spine 7 srock 4 ice 3', wild: 'leafy 4 pine 3 tfern 2 palm 1 bush 4 gfern 2 rock 1', high: 'pine 8 rock 3 bush 1', cold: 'spine 8 srock 3 ice 1', beach: 'palm 5 bush 1 rock 1'
};
const FLO = Object.fromEntries(Object.entries(FLORA).map(([k, t]) => { const w = t.split(' '), L = []; for (let i = 0; i < w.length; i += 2) for (let n = +w[i + 1]; n-- > 0;) L.push(w[i]); return [k, L]; }));
const TREEC = 80, TREEN = Math.ceil(HALF * 2 / TREEC), GROVES = Array.from({ length: TREEN * TREEN }, (_, k) => ({ k, c: [(k % TREEN + .5) * TREEC - HALF, 0, (Math.floor(k / TREEN) + .5) * TREEC - HALF], L: [], near: null, far: null, on: -1 })), WSOL = new Map(); // WSOL: trunks to bump into, per 12 m
const wkey = (x, z) => Math.floor((x + HALF) / 12) * 200 + Math.floor((z + HALF) / 12);
const wildSolid = (x, z, r, h = 9) => { const k = wkey(x, z); if (!WSOL.has(k)) WSOL.set(k, []); WSOL.get(k).push({ x, z, r, h }); };
function landKind(x, z, y, R) { if (z < COLD_Z + 24 + R() * 20) return 'cold'; if (y < 2.1 && R() < .7) return 'beach'; let best = null, bd = 1e9; for (const Z of ZONES) { const d = Math.hypot(x - Z.c[0], z - Z.c[1]) / Z.r; if (d < bd) { bd = d; best = Z; } } if (y > 17 && R() < .8) return best.id === 'volcano' && bd < 2.4 ? 'volcano' : 'high'; return bd < 2.5 - R() * .5 ? best.id : 'wild'; }
function plantWild() { // a regular net of places, shaken a little: never two trees in one spot
  const R = rng(4242), ST = 6.6, n = Math.floor(HALF * 2 / ST);
  for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) { const x = -HALF + (i + .15 + R() * .7) * ST, z = -HALF + (j + .15 + R() * .7) * ST, q = R(), q2 = R(), y = gh(x, z); if (y < 1.25 || y > 58) continue;
    let zd = 9; for (const Z of ZONES) zd = Math.min(zd, Math.hypot(x - Z.c[0], z - Z.c[1]) / Z.r); if (zd < 1.1) continue; const dn = vnoise(x * .017 + 5, z * .017 - 3), ny = gn(x, z, 2)[1], steep = 1 - ny; if (steep > .4 || Math.hypot(x - VOLC.x, z - VOLC.z) < 34) continue;
    let p = sstep(.22, .5, dn) * .9 + .12; if (y > 40) p *= .3; if (steep > .22) p *= .45; if (zd < 1.35) p *= .7; if (y < 2) p *= .45; if (q > p) continue; if (pathD(x, z) < 3.6 || nearRiver(x, z, 2.2)) continue;
    const F = FLO[landKind(x, z, y, R)], nm = F[Math.floor(q2 * F.length)]; addPlant(nm, x, z, R); }
}
function addPlant(nm, x, z, R, s0 = 1) { const Q = SPEC[nm], s = (Q[4] + R() * (Q[5] - Q[4])) * s0, v = Math.floor(R() * 6), g = GROVES[clamp(Math.floor((z + HALF) / TREEC), 0, TREEN - 1) * TREEN + clamp(Math.floor((x + HALF) / TREEC), 0, TREEN - 1)], y = gh(x, z), t = .9 + R() * .2; g.L.push([nm, v, x, y - .12 * s, z, R() * TAU, s, s * (.92 + R() * .16), R() * 9, t]); if (Q[3]) wildSolid(x, z, Q[3] * s, /rock|ice/.test(nm) ? y + 1.1 * s : 99); return s; }
function groveNear(g) { const M = new Map(); for (const [nm, v, x, y, z, a, s, sy, ph, t] of g.L) { const m = SPEC[nm][0](v), k = m.id || (m.id = ++Decor.n); let q = M.get(k); if (!q) M.set(k, q = { m, l: [] }); q.l.push([x, y, z, a, s, sy, ph, /rock|ice|bone|burnt/.test(nm) ? 0 : 2, t, t, t]); } g.near = [...M.values()].map(({ m, l }) => { const w = E.inst(m, l, { lo: m.mkLow(), lod: 1 }); w.key = 'tree'; w.for = null; return w; }); }
function groveFar(g) { const M = new Map(); for (const [nm, , x, y, z, a, s, , ph, t] of g.L) { const f = SPEC[nm][1]; if (!f) continue; let q = M.get(f); if (!q) M.set(f, q = []); const k = s * SPEC[nm][2]; q.push([x, y, z, a, k, k, ph, 0, t * (nm === 'gold' ? 1.6 : 1), t, t * (nm === 'gold' ? .5 : 1)]); } g.far = [...M].map(([f, l]) => { const w = E.inst(FARM[f](), l, {}); w.key = 'far'; w.noSh = 1; return w; }); }
const grovesOf = new Set();
// the right version for every grove; budget: how many may be made now
function groveTick(eye, budget = 1) {
  const R1 = E.q === 0 ? 95 : E.q === 1 ? 150 : 215, R2 = E.q === 0 ? 420 : 900; for (const g of GROVES) { if (!g.L.length) continue; const d = Math.hypot(g.c[0] - eye[0], g.c[2] - eye[2]) - TREEC * .6; let w = d < R1 + (g.on === 1 ? 14 : 0) ? 1 : d < R2 ? 2 : 0; if (w === g.on) continue;
    if (w === 1 && !g.near) { if (budget <= 0) { w = g.far ? 2 : g.on; if (w === g.on || w < 0) continue; } else { groveNear(g); for (const m of g.near) { m.hide = true; E.stat.push(m); } budget--; } } if (w === 2 && !g.far) { if (budget <= -3) continue; groveFar(g); for (const m of g.far) { m.hide = true; E.stat.push(m); } budget -= .3; }
    if (g.near) for (const m of g.near) m.hide = w !== 1; if (g.far) for (const m of g.far) m.hide = w !== 2; g.on = w; }
}

/* ---------- the carpet around your feet ---------- */
const CARP = new Map(), CC = 16, GRW = ['#b4b4b4', '#ffffff'];
const FLOWC = [['#ffffff', '#ffc51f'], ['#ff6fae', '#ffe14d'], ['#ffd21f', '#e8862a'], ['#b98aff', '#fff3a0'], ['#ff7a4a', '#ffe14d'], ['#7fc4ff', '#ffffff']];
const shellCM = k => once('cshell' + k, b => { if (k === 0) { for (let j = 0; j < 10; j++) { const a = j * .62, r = .03 + j * .014; b.add(SPHl, T(Math.cos(a) * r * 1.5, .05, Math.sin(a) * r * 1.5, 0, 0, 0, .035 + j * .006, .04, .035 + j * .006), j % 2 ? '#e8b48a' : '#fbe3c4', MT.gloss); } } else if (k === 1) b.add(G.star(5, .19, .08, .08), T(0, .05, 0, Math.PI / 2), '#ff8a5a', MT.soft); else { b.add(G.warp(G.sphere(10, 6), (x, y, z) => [x * (1 + .12 * Math.sin(Math.atan2(z, x) * 9)), Math.max(0, y), z]), T(0, .01, 0, .2, 0, 0, .15, .1, .13), '#ffd6de', MT.gloss, { top: '#ffffff' }); } });
const pebM = k => once('peb' + k, b => { for (let j = 0; j < 4; j++) b.add(G.blob(k * 4 + j, .2, 7, 5), T(Math.cos(j * 1.9) * .24 * j * .6, .04, Math.sin(j * 1.9) * .24 * j * .6, 0, j, 0, .14 - j * .022, .09 - j * .012, .12 - j * .02), ['#b8b0a4', '#c9875a', '#5a504c', '#dfe8f4'][k], MT.stone); });
function carpetCell(ci, cj) {
  const out = [], R = rng(ci * 7349 + cj * 9151 + 17), M = new Map(), x0 = ci * CC, z0 = cj * CC, put = (m, q) => { const k = m.id || (m.id = ++Decor.n); let g = M.get(k); if (!g) M.set(k, g = { m, l: [] }); g.l.push(q); }, n = E.q === 2 ? 105 : 58;
  for (let k = 0; k < n; k++) { const x = x0 + R() * CC, z = z0 + R() * CC, a = R() * TAU, q = R(), e = R(), y = gh(x, z); if (y < .32) { if (y > -.9 && y < .1 && q < .1) { const Z = zoneAt(x, z, 1.4); if (Z && (Z.id === 'swamp' || Z.id === 'lake')) put(PL.reed(), [x, y, z, a, .9 + e * .5, .9 + e * .7, a, 2]); } continue; } if (floorAt(x, z, y + .5) > y + .06 || DIGS.some(D => Math.abs(D.x - x) < 2.6 && Math.abs(D.z - z) < 2.6)) continue; // no grass through floors, bridges and dig pits
    const c = landCol(x, z, y, gn(x, z)[1]), rk = c[3], sd = c[4]; if (rk > .45) { if (q < .1) put(pebM(1 + (x > 200 ? 0 : 1) - (c[0] > 150 ? 0 : 0)), [x, y, z, a, .8 + e]); continue; }
    if (sd < -.4) { if (q < .035) put(PRE.snowy(0), [x, y - .1, z, a, .16 + e * .3]); continue; } if (sd > .5) { if (y < 1.7 ? q < .06 : q < .035) put(y < 2 && c[2] > 120 ? shellCM(Math.floor(e * 3)) : pebM(c[2] < 100 ? 1 : 0), [x, y, z, a, .8 + e * .6]); else if (q > .93 && c[0] > 190) put(PL.tuft(['#b09a4e', '#e6d487']), [x, y, z, a, .8 + e * .7, .8 + e * .5, a, 2]); continue; }
    if (pathD(x, z) < 2.1) { if (q < .1) put(pebM(0), [x, y, z, a, .5 + e * .5]); continue; } const t = lin([c[0] / 255, c[1] / 255, c[2] / 255]).map(v => v * 2), Z = zoneAt(x, z, 1.5), id = Z ? Z.id : '', lush = vnoise(x * .09, z * .09 + 4);
    if (id === 'volcano') { if (q < .12) put(pebM(2), [x, y, z, a, .8 + e]); else if (q > .85) put(PL.grass(GRW, 13), [x, y, z, a, .9 + e * .5, .7 + e * .5, a, 2, ...t]); continue; }
    if (q < .055 + lush * .05 && id !== 'desert' && id !== 'plains') { const f = FLOWC[Math.floor(vnoise(x * .05, z * .05) * 17 + (e < .25 ? 1 : 0)) % 6]; for (let i = 0; i < 3; i++) put(PL.flower(...f), [x + (R() - .5) * 1.1, y, z + (R() - .5) * 1.1, R() * TAU, .7 + R() * .5, .7 + R() * .6, a, 2]); continue; } if ((id === 'fern' || id === 'lake' || id === 'swamp') && q > .86) { put(PRE.gfern(0), [x, y, z, a, .4 + e * .5, .4 + e * .5, a, 2]); continue; }
    put(PL.grass(GRW, 13), [x, y - .02, z, a, .95 + e * .6, (id === 'plains' ? 1.5 : .8) + e * .6, a, 2, ...t]); }
  for (const { m, l } of M.values()) { const w = E.inst(m, l, { noSh: 1, small: 1, far: 58, fade: 1 }); w.key = 'carpet'; out.push(w); } return out;
}
let carpK = '';
function carpetTick(p, budget = 1) {
  if (E.q === 0) { if (CARP.size) carpetClear(); return; } const R = E.q === 2 ? 46 : 32, r = Math.ceil(R / CC), ci = Math.floor(p[0] / CC), cj = Math.floor(p[2] / CC); const L = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = (ci + i + .5) * CC - p[0], z = (cj + j + .5) * CC - p[2], d = Math.hypot(x, z); if (d < R + CC * .6) L.push([d, ci + i, cj + j]); } L.sort((a, b) => a[0] - b[0]); const want = new Set();
  for (const [, i, j] of L) { const k = i + ',' + j; want.add(k); if (CARP.has(k)) continue; if (budget <= 0) continue; budget--; const m = carpetCell(i, j); CARP.set(k, m); for (const q of m) E.stat.push(q); }
  if (CARP.size > want.size + 14) { const del = new Set(); for (const [k, m] of CARP) if (!want.has(k)) { for (const q of m) { E.free(q); del.add(q); } CARP.delete(k); } E.stat = E.stat.filter(m => !del.has(m)); }
}
function carpetClear() { const del = new Set(); for (const m of CARP.values()) for (const q of m) { E.free(q); del.add(q); } CARP.clear(); E.stat = E.stat.filter(m => !del.has(m)); }
