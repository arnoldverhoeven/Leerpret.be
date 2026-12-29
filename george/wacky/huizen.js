'use strict';
/* Wacky Isle: houses with windows, doors and roofs, autumn trees, roads and other things that stand in more than one place. */
// for the ground: how far outside a rounded square, a line; EDG makes the soft number that the ground needs (above .5 = inside)
const EDG = (d, e = 4) => clamp(.5 - d / e, 0, 1);
// paths of earth: L = squares [x, z, w, d, turned] or lines { p: [[x, z] …], w }. Gives how much of a path there is (0..1)
const PADEN = (m, L, e = 1.5) => { let b = 9; for (const q of L) { let d; if (q.p) d = m.line(q.p) - q.w / 2; else if (q.r) d = m.d(q.x, q.z) - q.r; else { const dx = m.dx(q[0]), dz = m.dz(q[1]), c = Math.cos(q[4] || 0), s = Math.sin(q[4] || 0), a = Math.abs(dx * c - dz * s) - q[2] / 2 + .6, f = Math.abs(dx * s + dz * c) - q[3] / 2 + .6; d = Math.hypot(Math.max(a, 0), Math.max(f, 0)) + Math.min(Math.max(a, f), 0) - .6; } if (d < b) b = d; } return EDG(b, e); };

/* a window in a wall that looks to +z. o: { k: frame, g: glass, s: sill, lit: light inside, cur: curtains, box: flowers, lu: shutters, n: 0 = no cross, rnd: round top } */
function WIN(A, M, w, h, o = {}) {
  const q = (g, m, c, mt = MT.paint, e) => A(g, X(M, m), c, mt, e), k = o.k || '#ffffff', gl = o.lit ? '#ffd98a' : o.g || '#7cc4ec'; if (o.rnd) { q(G.slab([[-w / 2 - .12, -h / 2 - .1], [w / 2 + .12, -h / 2 - .1], [w / 2 + .12, h / 2], ...Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * Math.PI) * (w / 2 + .12), h / 2 + Math.sin(i / 8 * Math.PI) * (w / 2 + .12)]), [-w / 2 - .12, h / 2]], .14, .03, [0, 0]), T(0, 0, .03), k); q(G.slab([[-w / 2, -h / 2], [w / 2, -h / 2], ...Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * Math.PI) * w / 2, h / 2 + Math.sin(i / 10 * Math.PI) * w / 2])], .06, .01, [0, 0]), T(0, 0, .1), gl, o.lit ? MT.lamp : MT.gloss); }
  else { q(G.rbox(w + .24, h + .24, .14, .04, 1), T(0, 0, .03), k); q(G.box(w, h, .06), T(0, 0, .09), gl, o.lit ? MT.lamp : MT.gloss); }
  if (!o.lit) q(G.slab([[-w * .36, -h * .22], [-w * .2, -h * .22], [w * .16, h * .4], [0, h * .4]], .01, 0, [0, 0]), T(0, 0, .128), '#e6f6ff', MT.gloss);
  if (o.cur) for (const s of [-1, 1]) q(G.slab([[s * w * .48, h * .48], [s * w * .1, h * .48], [s * w * .36, -h * .1], [s * w * .48, -h * .46]].slice()[s > 0 ? 'slice' : 'reverse'](), .012, 0, [s * w * .36, h * .2]), T(0, 0, .13), o.cur, MT.cloth);
  if (o.n !== 0) { q(G.box(.065, h, .05), T(0, 0, .14), k); if (h > 1.05) q(G.box(w, .065, .05), T(0, h * .12, .14), k); } q(G.rbox(w + .46, .12, .32, .03, 1), T(0, -h / 2 - .15, .13), o.s || k);
  if (o.lu) for (const s of [-1, 1]) { q(G.rbox(w * .46, h + .16, .08, .03, 1), T(s * (w * .75 + .13), 0, .06), o.lu); for (let j = 0; j < 4; j++) q(G.box(w * .34, .05, .03), T(s * (w * .75 + .13), (j - 1.5) * h * .22, .11), shade(o.lu, -.25)); }
  if (o.box) { q(G.rbox(w + .2, .28, .34, .05, 1), T(0, -h / 2 - .02, .34), '#a8602e', MT.wood); for (let j = 0; j < 7; j++) q(SPHt, T((j / 6 - .5) * w, -h / 2 + .2 + (j % 2) * .07, .36, 0, 0, 0, .15), j % 2 ? '#4fa83e' : o.box, MT.soft); }
}
/* a door. o: { k: frame, rnd: round top, win: little window, two: two doors, step } */
function DOOR(A, M, w, h, c = '#c8281e', o = {}) {
  const q = (g, m, col, mt = MT.paint, e) => A(g, X(M, m), col, mt, e), k = o.k || '#fff6e4', arc = (r, y) => Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * Math.PI) * r, y + Math.sin(i / 10 * Math.PI) * r]);
  if (o.rnd) { q(G.slab([[-w / 2 - .16, 0], [w / 2 + .16, 0], ...arc(w / 2 + .16, h - w / 2)], .2, .04, [0, 0]), T(0, 0, .04), k, o.km || MT.stone); q(G.slab([[-w / 2, 0], [w / 2, 0], ...arc(w / 2, h - w / 2)], .1, .02, [0, 0]), T(0, 0, .13), c); } else { q(G.rbox(w + .34, h + .17, .2, .05, 1), T(0, (h + .17) / 2, .04), k, o.km || MT.paint); q(G.rbox(w, h, .1, .03, 1), T(0, h / 2, .13), c); }
  const n = o.two ? 2 : 1, W_ = w / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * W_, s = o.two ? (i ? -1 : 1) : 1; if (o.two) q(G.box(.04, h * .97, .04), T(0, h * .485, .185), shade(c, -.35)); const hi = o.rnd ? h - w * .42 : h; for (const [y, hh] of o.win ? [[hi * .26, hi * .36]] : [[hi * .26, hi * .36], [hi * .7, hi * .34]]) q(G.rbox(W_ * .66, hh, .04, .03, 1), T(x, y, .185), shade(c, .12)); if (o.win) { q(G.rbox(W_ * .6, hi * .34, .05, .03, 1), T(x, hi * .7, .18), k); q(G.rbox(W_ * .5, hi * .28, .05, .02, 1), T(x, hi * .7, .195), '#8fd0f2', MT.gloss); } q(SPHs, T(x + s * W_ * .38, h * .46, .24, 0, 0, 0, .065), '#ffcf3a', MT.metal); }
  if (o.step !== 0) q(G.rbox(w + .8, .16, .7, .04, 1), T(0, .06, .42), '#c8c2b4', MT.stone);
}
/* a roof with two slopes; the ridge runs along x. M: the middle of the top of the walls, w × d: the house, h: how high, o: { ov: how far it sticks out, m, wall, wm, ridge } */
function ROOF(A, M, w, d, h, c = '#a8432a', o = {}) {
  const ov = o.ov ?? .5, L = Math.hypot(d / 2, h), a = Math.atan2(h, d / 2), k = ov / Math.cos(a), t = .2; for (const s of [-1, 1]) { const mid = (L + k) / 2; A(G.rbox(w + ov * 2, t, L + k, .06, 1), X(M, T(0, h - Math.sin(a) * mid + Math.cos(a) * t / 2, s * Math.cos(a) * mid, s * a, 0, 0)), c, o.m || MT.roof); A(G.rbox(w + ov * 2 + .06, .18, .16, .04, 1), X(M, T(0, h - Math.sin(a) * (L + k), s * Math.cos(a) * (L + k))), o.g || '#f4ecdc', MT.paint); }
  A(G.capsule(.13, w + ov * 2 - .1, 8, 3), X(M, T(0, h + .16, 0, 0, 0, Math.PI / 2)), o.ridge || shade(c, -.2), MT.stone); for (const s of [-1, 1]) A(G.slab([[-d / 2, 0], [d / 2, 0], [0, h]], .3, .01, [0, h * .3]), X(M, T(s * (w / 2 - .15), 0, 0, 0, s * Math.PI / 2, 0)), o.wall || '#c8603e', o.wm || MT.brick);
}
const CHIM = (A, M, h = 1.6, c = '#b8583a', w = .8) => { A(G.box(w, h, w), X(M, T(0, h / 2, 0)), c, MT.brick); A(G.rbox(w + .2, .18, w + .2, .04, 1), X(M, T(0, h, 0)), '#d8cfba', MT.stone); for (const s of [-1, 1]) A(G.cyl(.13, .15, .36, 9), X(M, T(s * w * .22, h + .24, 0)), '#c8603a', MT.paint); };
// a façade with steps, like in the old towns. w: wide, h: where the steps begin, n: steps at every side, t: how high one step is
const TRAP = (w, h, n, t, th) => { const P = [], sw = (w - w * .24) / 2 / n; P.push([-w / 2, 0], [w / 2, 0], [w / 2, h]); for (let i = 0; i < n; i++) { P.push([w / 2 - i * sw, h + (i + 1) * t], [w / 2 - (i + 1) * sw, h + (i + 1) * t]); } P.push([w * .12, h + (n + .9) * t], [-w * .12, h + (n + .9) * t]); for (let i = n - 1; i >= 0; i--) { P.push([-w / 2 + (i + 1) * sw, h + (i + 1) * t], [-w / 2 + i * sw, h + (i + 1) * t]); } P.push([-w / 2, h]); return G.slab(P, th, .03, [0, h * .7]); };
Object.assign(BLD, {
  huis(b, M, o = {}) {
    const A = adder(b, M), w = o.w || 6, d = o.d || 6, h = o.h || 5.6, c = o.c || '#e8c8a0', m = o.m || MT.paint, fl = o.fl || 2, k = o.k || '#ffffff', rf = o.roof || 'zadel', rh = o.rh || d * .42, fh = h / fl, dx = o.dx ?? -w * .24, W_ = { k, cur: o.cur, lu: o.lu, box: o.box, lit: o.lit, rnd: o.rnd };
    if (o.roof !== 'trap') A(G.rbox(w, h, d, .06, 1), T(0, h / 2, 0), c, m); else { A(G.box(w - .1, h, d - .3), T(0, h / 2, -.15), shade(c, -.06), m); A(TRAP(w, h, o.st || 4, o.sh || .72, .5), T(0, 0, d / 2 - .25), c, m); for (let i = 0; i < (o.st || 4); i++) for (const s of [-1, 1]) { const sw = (w - w * .24) / 2 / (o.st || 4); A(G.rbox(sw + .14, .14, .66, .03, 1), T(s * (w / 2 - (i + .5) * sw), h + (i + 1) * (o.sh || .72) + .05, d / 2 - .25), '#f0e8d8', MT.stone); } A(G.rbox(w * .24 + .16, .16, .66, .04, 1), T(0, h + ((o.st || 4) + .9) * (o.sh || .72) + .05, d / 2 - .25), '#f0e8d8', MT.stone); }
    A(G.box(w + .12, .5, d + .12), T(0, .24, 0), o.pl || '#a89f92', MT.stone); if (rf === 'zadel') { if (o.turn) ROOF(A, T(0, h, 0, 0, Math.PI / 2, 0), d, w, o.rh || w * .42, o.rc || '#a8432a', { wall: c, wm: m }); else ROOF(A, T(0, h, 0), w, d, rh, o.rc || '#a8432a', { wall: c, wm: m }); } else if (rf === 'trap') ROOF(A, T(0, h, -.35, 0, Math.PI / 2, 0), d - .8, w - .3, (o.st || 4) * (o.sh || .72) * .96, o.rc || '#a8432a', { ov: .12, wall: c, wm: m }); else { A(G.box(w + .3, .3, d + .3), T(0, h + .1, 0), '#d8d0c2', MT.stone); A(G.box(w - .5, .1, d - .5), T(0, h + .24, 0), '#8a8f98', MT.conc); }
    const nw = o.nw || Math.max(1, Math.round(w / 2.3)), ww = Math.min(1.25, w / nw * .56), wh = Math.min(1.7, fh * .56), z = d / 2 + (rf === 'trap' ? 0 : 0); for (let f = 0; f < fl; f++) for (let i = 0; i < nw; i++) { const x = nw === 1 ? 0 : ((i + .5) / nw - .5) * w * .94; if (!f && o.shop) continue; if (!f && Math.abs(x - dx) < ww * .5 + .75) continue; WIN(A, T(x, (f + .54) * fh, z), ww, wh, { ...W_, box: f || !o.box ? W_.box : 0 }); }
    if (o.shop) { WIN(A, T(-dx * .5 + (dx > 0 ? -w * .08 : w * .08), fh * .5, z), w * .5, fh * .52, { k: o.dc || '#8a3a1a', n: 0 }); } DOOR(A, T(dx, 0, z), o.dw || 1.15, Math.min(2.35, fh * .82), o.dc || '#8a3a1a', { k, rnd: o.drnd, win: 1 }); if (rf === 'trap' || rf === 'zadel' && o.turn) WIN(A, T(0, h + (rf === 'trap' ? (o.st || 4) * (o.sh || .72) * .34 : (o.rh || w * .42) * .3), z), .8, .9, { ...W_, box: 0 });
    if (o.awn) { const [c1, c2] = o.awn, n = Math.round(w / .5); for (let i = 0; i < n; i++) A(G.sheet((u, v) => [-w * .48 + (i + v) / n * w * .96, fh * .98 - u * .55 - (u > .8 ? (u - .8) * 1.1 : 0), z + .1 + Math.min(u, .84) * 1.5], 5, 1, .035), T(), i % 2 ? c2 : c1, MT.cloth); } if (o.side !== 0) for (const s of [-1, 1]) for (let f = 0; f < fl; f++) for (let i = 0; i < Math.max(1, Math.round(d / 3.4)); i++) WIN(A, T(s * w / 2, (f + .54) * fh, ((i + .5) / Math.max(1, Math.round(d / 3.4)) - .5) * d * .9, 0, s * Math.PI / 2, 0), 1.0, wh * .92, { ...W_, box: 0, lu: 0 });
    if (o.chim) CHIM(A, T(w * .26, h + (rf === 'plat' ? .2 : rh * .3), -d * .16), rf === 'plat' ? 1.4 : rh * .95 + .6);
  },
  muur(b, M, l = 4, h = 1, c = '#c8603e', m = MT.brick) { const A = adder(b, M); A(G.box(l, h, .34), T(0, h / 2, 0), c, m); A(G.rbox(l + .08, .14, .5, .04, 1), T(0, h + .04, 0), '#e0d8c8', MT.stone); },
  trede(b, M, w = 1.6, d = .9, c = '#c98a4e') { const A = adder(b, M); A(G.rbox(w, .12, d, .04, 1), T(0, 0, 0), c, MT.wood); A(G.rbox(.1, .5, .1, .03, 1), T(-w * .4, -.26, 0, 0, 0, .5), '#a8703a', MT.wood); },
  postbox(b, M) { ST.postbox(b, M); },
  planter(b, M, c, k) { ST.planter(b, M, c, k); },
  cafe(b, M, c) { ST.cafe(b, M, c); }
});
let leafG_ = null; const leafG = () => leafG_ || (leafG_ = G.sheet((u, v) => { const w = Math.sin(Math.PI * Math.min(1, u * .96 + .04)) * .3 * (1 + .25 * Math.sin(u * 14)); return [(v - .5) * 2 * w, Math.abs(v - .5) * .12, (u - .5) * .7]; }, 5, 2, .01));
// autumn trees; k: shape, c: which colour. Some are used as they are, for the woods

// the ends of the thicker branches of the same bare tree

/* ---------- along a line: fences, hedges, lamps ---------- */
// copies of a mesh of 3 metres long from a to b, with something solid. o: { l: length of the mesh, h, s: scale, solid: 0 }

// white stripes on the road, a zebra crossing: flat on the ground, bent along with the world
const verf = (b, x, z, w, d, ry = 0, c = '#ffffff', y = .035, m = MT.paint) => { const n = Math.max(1, Math.ceil(w / 2.4)), k = Math.max(1, Math.ceil(d / 2.4)); b.add(G.sheet((u, v) => { const a = (u - .5) * w, e = (v - .5) * d, X_ = x + a * Math.cos(ry) + e * Math.sin(ry), Z_ = z - a * Math.sin(ry) + e * Math.cos(ry); return [X_, gh(X_, Z_) + y, Z_]; }, n, k, .012), ID, c, m); };
BLD.lijnen = (b, M, L) => { for (const l of L) verf(b, l[0] + HP.c[0], l[1] + HP.c[1], l[2], l[3], l[4] || 0, l[5] || '#ffffff', l[6]); };
// a circle painted on the ground
const verfring = (b, x, z, r, w = .12, c = '#ffffff', a0 = 0, a1 = TAU, y = .035) => b.add(G.sheet((u, v) => { const a = a0 + (a1 - a0) * u, q = r + (v - .5) * w, X_ = x + Math.cos(a) * q, Z_ = z + Math.sin(a) * q; return [X_, gh(X_, Z_) + y, Z_]; }, Math.ceil(r * 5 * (a1 - a0) / TAU) + 4, 1, .012), ID, c, MT.paint);
BLD.ringen = (b, M, L) => { for (const l of L) verfring(b, l[0] + HP.c[0], l[1] + HP.c[1], l[2], l[3], l[4], l[5], l[6]); };
/* ---------- something to swing, slide or jump on: you sit down, and with the jump button you hop off ---------- */
// at(t, R): [x, y, z, yaw, pit, roll], anim; sec: how long at most
function zitOp(o) { let was = null; SND.tap(); landB.hidden = true; PL.vel = [0, 0]; PL.jet = 0; controls({ stick: 0, jump: '⬆' }); PL.ride = { free: 1, k: o.k ?? 2, t: 0, o, oog: o.oog, draw: o.draw, tick(dt, R) { R.t += dt; const p = o.at(R.t, R, dt); PL.x = p[0]; PL.y = p[1]; PL.z = p[2]; PL.yaw = p[3]; PL.pit = p[4] || 0; PL.roll = p[5] || 0; PL.anim = o.anim || 'zit'; PL.mood = o.mood || 'blijst'; if (o.cam) camYaw += angDiff(p[3] + o.cam, camYaw) * (1 - Math.exp(-dt * 2)); if (R.t > .5 && (input.jumpHit || R.uit || R.t > (o.sec || 14))) { input.jumpHit = false; zitAf(o, was); return; } input.jumpHit = false; was = [p[0], p[1], p[2]]; } }; if (o.say) say(o.say, 'me', 2); }
function zitAf(o, p) { PL.ride = null; PL.pit = PL.roll = 0; PL.mood = null; const e = o.out ? o.out() : [PL.x + Math.sin(PL.yaw) * 1.4, PL.z + Math.cos(PL.yaw) * 1.4]; PL.vy = o.vy ?? 5; PL.air = true; PL.jt = 0; PL.fly = 0; PL.jp = 1; PL.vel = [wx(e[0] - PL.x) * 1.4, wx(e[1] - PL.z) * 1.4]; PL.y += .3; roamControls(); if (o.end) o.end(); }

// a house with something solid around it and a roof you can stand on

// one leaf that lies on the ground

// little flags from p to q (real heights)
BLD.slingerv = (b, M, p, q, sag = 1, C = ['#e5342a', '#ffd23a', '#38a8f0', '#3fae4a', '#ff8a1f']) => PP.bunting(b, P3(M, p), P3(M, q), sag, C);
// a football field with white lines. w is along x
BLD.veld = (b, M, w, d, C = ['#5fae34', '#6fbf3e']) => { const x = M[12], z = M[14], l = (a, e, p, q) => verf(b, x + a, z + e, p, q, 0, '#ffffff', .055); for (let k = 0; k < 6; k++) verf(b, x + (k - 2.5) * w / 6, z, w / 6 + .01, d, 0, C[k % 2], .03, MT.turf); for (const s of [-1, 1]) { l(0, s * d / 2, w + .12, .12); l(s * w / 2, 0, .12, d); l(s * (w / 2 - 2.6), 0, .12, d * .5); for (const e of [-1, 1]) l(s * (w / 2 - 1.3), e * d * .25, 2.6, .12); } l(0, 0, .12, d); verfring(b, x, z, 2.4, .12, '#ffffff', 0, TAU, .055); verfring(b, x, z, .1, .2, '#ffffff', 0, TAU, .055); };
/* ---------- footballs you can kick by walking into them. G_: goals [x, z, half the width, which way it looks] ---------- */

/* ---------- a bus, a boat or a train that goes all the way around the world (to the east). o: { x, z, stop: where it waits, sp: speed, w, d, h: how big (solid), dak: [w, d, y] a roof you can stand on,
   seat: [forward, up, to the side], uit: where you hop off, y, toet, water: 1 = it does not honk } ---------- */

// something solid that moves has to be in the right squares of the map

// jump off something that rides: an arc to a free place, straight through the thing itself

// once around the world. o: { say, anim, einde }

