'use strict';
/* Rex Rangers — the dinosaur friends, each with a funny gimmick.
   Every friend faces +Z, stands on y = 0 and is drawn with draw(W, t, act): t = time, act = 0..1 during a celebration (or -1).
   rad = how far George has to stay away from them. */

/* ---------- shape helpers ---------- */
const EL = (b, x, y, z, rx, ry, rz, col, aux = 6, ax = 0, ay = 0, az = 0) => b.add(G.sphere(20, 12), T(x, y, z, ax, ay, az, rx, ry, rz), col, aux);
const TUBE = (b, a, c, r0, r1, col, aux = 6, seg = 14) => { const d = V.sub(c, a), l = len(d); b.add(G.cyl(r0, r1, l, seg), basis(mix3(a, c, .5), d, [0, 0, 1]), col, aux); };
const CONE = (b, a, c, r, col, aux = 5, seg = 12) => TUBE(b, a, c, r, 0, col, aux, seg);
const EYES = (b, x, y, z, r = .11, iris = '#2a2440', lid = null) => {
  for (const s of [-1, 1]) {
    EL(b, s * x, y, z, r, r * 1.12, r * .8, '#ffffff', 5);
    EL(b, s * x, y + .005, z + r * .62, r * .62, r * .7, r * .3, iris, 5);
    EL(b, s * x, y + .005, z + r * .78, r * .34, r * .4, r * .2, '#121226', 5);
    EL(b, s * x + r * .22, y + r * .36, z + r * .86, r * .16, r * .16, r * .08, '#ffffff', 4);
    if (lid) EL(b, s * x, y + r * .42, z + .01, r * 1.06, r * .62, r * .86, lid, 6, -.35);
  }
};
// side eyes for long dino faces (one on each side of the head, looking forward-ish)
const SEYES = (b, x, y, z, r = .14, iris = '#2a2440') => { for (const s of [-1, 1]) { EL(b, s * x, y, z, r * .8, r * 1.1, r, '#ffffff', 5, 0, s * .5); EL(b, s * (x + r * .35), y, z + r * .45, r * .48, r * .62, r * .48, iris, 5); EL(b, s * (x + r * .5), y + .005, z + r * .6, r * .26, r * .34, r * .26, '#121226', 5); EL(b, s * (x + r * .58), y + r * .3, z + r * .7, r * .12, r * .12, r * .08, '#ffffff', 4); } };
const BLUSH = (b, x, y, z, r = .07) => { for (const s of [-1, 1]) EL(b, s * x, y, z, r, r * .6, r * .3, '#ff8fae', 6); };
const NOSTR = (b, x, y, z, r = .03) => { for (const s of [-1, 1]) EL(b, s * x, y, z, r, r, r * .6, '#3a2020', 6); };
const SMILE = (b, y, z, w = .15, col = '#3a1a2a') => b.add(G.torus(w, .025, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, y, z), col, 6);
const ftr = (t, period, dur, off = 0) => { const c = (t + off) % period; return c < dur ? c / dur : -1; }; // a little timed gimmick: 0..1 or -1
const bump = p => p < 0 ? 0 : Math.sin(Math.PI * p);
const PS = (W, m, M, o) => part(W, m, M, o);
// a tail made of a few tapered tubes, curving up a little
const TAIL = (b, x0, y0, z0, L, r, col, up = .1, seg = 4) => { let p = [x0, y0, z0]; for (let k = 0; k < seg; k++) { const q = [x0, y0 + Math.sin((k + 1) / seg * 1.4) * L * up, z0 - (k + 1) / seg * L]; TUBE(b, p, q, r * (1 - k / seg * .9), r * (1 - (k + 1) / seg * .9), col, 6); p = q; } };
const LEG4 = (b, x, z, h, r, col, top) => { TUBE(b, [x, top, z], [x, .2, z], r, r * .85, col); EL(b, x, .15, z + .06, r * 1.05, .18, r * 1.25, col, 6); for (const a of [-.4, 0, .4]) EL(b, x + Math.sin(a) * r * .8, .1, z + r * 1.1, r * .22, .1, r * .22, '#fff6e0', 5); };

/* ---------- shared props ---------- */
const heartM = mk(b => { EL(b, -.13, .05, 0, .17, .17, .1, '#ff4a7a', 4); EL(b, .13, .05, 0, .17, .17, .1, '#ff4a7a', 4); b.add(G.cyl(.25, 0, .3, 4), T(0, -.12, 0, 0, Math.PI / 4, 0, 1, 1, .35), '#ff4a7a', 4); });
const noteM = mk(b => { EL(b, 0, 0, 0, .1, .08, .05, '#22223a', 5, 0, 0, .4); b.add(G.cyl(.018, .018, .32, 6), T(.08, .16, 0), '#22223a', 5); b.add(G.rbox(.14, .05, .03, .01), T(.14, .3, 0, 0, 0, -.4), '#22223a', 5); });
const puffM = mk(b => EL(b, 0, 0, 0, 1, 1, 1, '#f2e6c8', 9));
const leafPuffM = mk(b => EL(b, 0, 0, 0, .2, .05, .3, '#4fbf3a', 9));
// a white egg with coloured dots (like on the poster): centre (x,y,z), radii rx/ry, dot colour
const eggPropM = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#38b6ff'));
const eggPropM2 = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#ff6aa8'));
const eggPropM3 = mk(b => SPOTEGG(b, 0, 0, 0, .2, .26, '#5fc84a'));
const snowPuffM = mk(b => EL(b, 0, 0, 0, 1, 1, 1, '#ffffff', 6));
const RANGER_HAT = '#6a8a3a';

/* ---------- dress-up accessories (sunglasses, hats, scarves...) ---------- */
// sunglasses facing +Z: lenses at ±x, centred at (0,y,z); kind = 'round' | 'star' | 'heart' | 'cool'
const SHADES = (b, x, y, z, r, lens = '#1a1a2a', frame = '#ff5fa8', kind = 'round', armZ = -.25) => {
  for (const s of [-1, 1]) {
    if (kind === 'star') { b.add(starGeo(r * 1.25, r * .62, r * .35), T(s * x, y, z), frame, 5); b.add(starGeo(r, r * .48, r * .4), T(s * x, y, z + .01), lens, 5); }
    else if (kind === 'heart') { for (const k of [-1, 1]) EL(b, s * x + k * r * .45, y + r * .2, z, r * .62, r * .62, r * .25, lens, 5); b.add(G.cyl(r * .95, 0, r * 1.1, 4), T(s * x, y - r * .45, z, 0, Math.PI / 4, 0, 1, 1, .25), lens, 5); }
    else if (kind === 'cool') { b.add(G.rbox(r * 2.3, r * 1.3, r * .3, r * .3), T(s * x, y, z, 0, 0, s * -.12), lens, 5); b.add(G.rbox(r * 2.5, r * .3, r * .32, r * .1), T(s * x, y + r * .6, z, 0, 0, s * -.12), frame, 5); }
    else { EL(b, s * x, y, z, r, r, r * .3, lens, 5); b.add(G.torus(r, r * .16, 0, TAU, 18, 5), T(s * x, y, z), frame, 5); }
    EL(b, s * x - s * r * .35, y + r * .35, z + r * .25, r * .22, r * .14, r * .05, '#ffffff', 4); // the shine
    TUBE(b, [s * (x + r), y + r * .1, z], [s * (x + r * 1.1), y + r * .1, z + armZ], r * .12, r * .12, frame, 5, 6);
  }
  TUBE(b, [-x + r * .9, y + r * .15, z], [x - r * .9, y + r * .15, z], r * .14, r * .14, frame, 5, 6);
};
// sunglasses for dinos with eyes on the sides of the head: one lens over each eye, a bridge over the snout
const SIDESHADES = (b, x, y, z, r, lens, frame, bz, ang = .6, tint = 4) => {
  const R = r * 1.3, inner = [];
  for (const s of [-1, 1]) {
    const cx = s * (x + r * .6), cz = z + r * .7, M = T(cx, y, cz, 0, s * ang, 0);
    b.add(G.sphere(20, 12), X(M, T(0, 0, 0, 0, 0, 0, R, R * .82, r * .28)), lens, 5);
    b.add(G.torus(R, r * .17, 0, TAU, 20, 6), X(M, T(0, 0, 0, 0, 0, 0, 1, .82, 1)), frame, 5);
    b.add(G.sphere(10, 6), X(M, T(-s * R * .35, R * .3, r * .22, 0, 0, 0, R * .22, R * .14, r * .06)), '#ffffff', tint);
    const c = Math.cos(ang), sn = Math.sin(ang), out = [cx + s * c * R, y + r * .1, cz - sn * R]; inner.push([cx - s * c * R, y + r * .2, cz + sn * R]);
    TUBE(b, out, [out[0] - s * r * .1, out[1] + r * .1, out[2] - r * 3], r * .14, r * .12, frame, 5, 6);
  }
  const mL = [-r * .5, y + r * .45, bz], mR = [r * .5, y + r * .45, bz];
  TUBE(b, inner[0], mL, r * .2, r * .2, frame, 5, 6); TUBE(b, mL, mR, r * .22, r * .22, frame, 5, 6); TUBE(b, mR, inner[1], r * .2, r * .2, frame, 5, 6);
};
const BOWTIE = (b, x, y, z, w, col = '#e8332a', dot = '#ffffff', rx = 0) => { for (const s of [-1, 1]) { b.add(G.cyl(w * .55, 0, w, 4), T(x + s * w * .5, y, z, rx, 0, s * Math.PI / 2, 1, 1, .35), col, 5); EL(b, x + s * w * .55, y + w * .12, z + w * .1, w * .08, w * .08, w * .04, dot, 5); } EL(b, x, y, z + w * .05, w * .22, w * .22, w * .18, col, 5); };
const FLOWER = (b, x, y, z, r, petal = '#ff5fa8', mid = '#ffd21f', rx = 0, ry = 0) => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; EL(b, x + Math.cos(a) * r * Math.cos(ry), y + Math.sin(a) * r * Math.cos(rx), z + Math.sin(a) * r * Math.sin(rx) + Math.cos(a) * r * Math.sin(ry), r * .6, r * .6, r * .25, petal, 5, rx, ry); } EL(b, x, y, z + r * .1, r * .45, r * .45, r * .3, mid, 5, rx, ry); };
// a ring around a neck: centre c, axis direction d, radius R
const COLLAR = (b, c, d, R, thick, col, aux = 6) => b.add(G.torus(R, thick, 0, TAU, 20, 8), X(basis(c, d, [0, 0, 1]), T(0, 0, 0, Math.PI / 2, 0, 0)), col, aux);
const PEARLS = (b, c, d, R, n, col = '#fff6f0') => { const M = basis(c, d, [0, 0, 1]); for (let k = 0; k < n; k++) { const a = k / n * TAU; b.add(G.sphere(8, 6), X(M, T(Math.cos(a) * R, 0, Math.sin(a) * R, 0, 0, 0, R * .16)), col, 5); } };
const sparkM = mk(b => { b.add(starGeo(.16, .04, .02), T(), '#ffffff', 4); b.add(starGeo(.1, .025, .025), T(0, 0, .01, 0, 0, .4), '#fff6a0', 4); });
// every few seconds a twinkle on the sunglasses
const GLINT = (M, x, y, z, t, off = 0) => { const g = ftr(t, 3.5, .45, off); if (g >= 0) E.draw(sparkM, X(M, T(x, y, z, 0, 0, g * 3, .4 + bump(g) * 1.2)), { noShadow: true }); };

/* ===================== Professor Pip the Owl (Ranger Camp): spins his head all the way round ===================== */
const pipB = mk(b => { BOWTIE(b, 0, 1.5, .5, .2, '#e8332a', '#ffffff', -.3); b.add(G.rbox(.26, .34, .08, .03), T(.38, .62, .5, 0, -.3, .1), '#3a7ad8', 6); b.add(G.rbox(.22, .3, .085, .02), T(.38, .62, .505, 0, -.3, .1), '#fff6e0', 6); EL(b, 0, .85, 0, .62, .72, .56, '#a87a4a', 10); EL(b, 0, .78, .3, .44, .5, .3, '#f2e2c0', 10);
  for (const s of [-1, 1]) { EL(b, s * .58, .85, -.05, .14, .45, .34, '#8a5a32', 9, 0, 0, s * .15); EL(b, s * .2, .12, .2, .14, .08, .18, '#ffb02e', 6); }
  b.add(G.rbox(.5, .32, .06, .03), T(0, .72, .58), '#4fc84a', 5); b.add(starGeo(.1, .045, .02), T(0, .75, .62), '#ffd21f', 5); });
const pipH = mk(b => { EL(b, 0, 0, 0, .5, .44, .46, '#a87a4a', 10); for (const s of [-1, 1]) { EL(b, s * .2, .02, .32, .2, .2, .1, '#f2e2c0', 6); CONE(b, [s * .32, .3, 0], [s * .42, .55, -.05], .1, '#8a5a32', 10); }
  EYES(b, .2, .03, .36, .13, '#ff9a1f'); for (const s of [-1, 1]) b.add(G.torus(.15, .02, 0, TAU, 16, 5), T(s * .2, .03, .47), '#2a2a32', 5); b.add(G.rbox(.12, .02, .02, .01), T(0, .05, .47), '#2a2a32', 5);
  CONE(b, [0, -.08, .42], [0, -.2, .52], .06, '#ffb02e');
  b.add(G.cyl(.62, .62, .04, 24), T(0, .36, 0), RANGER_HAT, 6); EL(b, 0, .48, 0, .34, .2, .34, RANGER_HAT, 6); b.add(G.cyl(.35, .35, .07, 20), T(0, .42, 0), '#3a5a2a', 6); });
const CH_DINO = {};
CH_DINO.camp = { name: 'Professor Pip', snd: 'hoot', rad: 1.4,
  greet: ['Hoo! Do you like my bow tie? A professor must always look smart. Even in the jungle!', 'Hoo-hoo! Welcome to Ranger Camp! I\'m Professor Pip. I know EVERYTHING about dinosaurs. Well... almost.', 'Hello, Ranger! Ready for an adventure on Dino Islands?'],
  good: ['Hoo-ray!', 'Owl-standing!', 'Dino-mite!', 'Excellent, Ranger!'], bad: ['Hoo... not quite! Try again.', 'Hmm, think again, Ranger!'],
  draw(W, t, act) {
    const spin = act >= 0 ? TAU * act : (() => { const g = ftr(t, 8, 1.6, 2); return g >= 0 ? TAU * Math.sin(g * Math.PI * .5) ** 2 : 0; })();
    const B = X(W, T(0, act >= 0 ? bump(act) * .8 : 0, 0, 0, Math.sin(t * .6) * .2, 0, 1.3));
    PS(B, pipB); PS(B, pipH, T(0, 1.72, 0, Math.sin(t * 1.4) * .08, spin, 0));
  } };

/* ===================== Steggy the Stegosaurus (Fern Forest): sneezes so hard her plates rattle ===================== */
const stegB = mk(b => { const C = '#3fae8a', D = '#2f8a6a';
  EL(b, 0, 1.6, 0, .95, .95, 1.6, C, 9); EL(b, 0, 1.3, .2, .75, .55, 1.3, '#bff0c8', 9);
  for (const [x, z, h] of [[-.55, .9, 1.1], [.55, .9, 1.1], [-.6, -.8, 1.5], [.6, -.8, 1.5]]) LEG4(b, x, z, h, .26, C, 1.4);
  TAIL(b, 0, 1.6, -1.4, 2.2, .45, C, .15); for (const s of [-1, 1]) for (const k of [0, 1]) CONE(b, [s * .05, 1.95, -3.2 - k * .3], [s * .55, 2.3, -3.5 - k * .35], .08, '#fff2d8');
  for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, z = 1.2 - k * .33, f = Math.sin((k + 1) / 10 * Math.PI), y = 2.3 + f * .3, h = .42 + f * .5; // big rounded plates, alternating left/right
    const P = T(s * .17, y + h * .6, z, -.12, 0, s * .2); b.add(G.sphere(16, 10), X(P, T(0, 0, 0, 0, 0, 0, .07, h * .75, h * .5)), '#ff8a1f', 5); b.add(G.sphere(14, 8), X(P, T(0, -.03, 0, 0, 0, 0, .085, h * .5, h * .32)), '#ffc83a', 5); CONE(b, [s * .17, y + h * 1.1, z], [s * .17 + s * .03, y + h * 1.45, z - .05], .07, '#ff8a1f', 5, 6); }
  TUBE(b, [0, 1.6, 1.3], [0, 1.25, 1.9], .42, .32, C); });
const stegH = mk(b => { for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI; FLOWER(b, Math.cos(a) * .3, .18 + Math.sin(a) * .14, .08, .075, ['#ff5fa8', '#ffd21f', '#ffffff', '#b47aff'][k % 4], k % 4 === 1 ? '#ff8a2a' : '#ffd21f', -.35); } const C = '#3fae8a'; EL(b, 0, 0, 0, .34, .3, .45, C, 9); EL(b, 0, -.08, .3, .26, .18, .22, '#bff0c8', 9); SEYES(b, .24, .1, .1, .12); BLUSH(b, .22, -.05, .3, .06); SMILE(b, -.1, .44, .12); NOSTR(b, .08, .02, .5, .025);
  for (const s of [-1, 1]) EL(b, s * .1, .22, .1, .08, .1, .04, '#1a1a2a', 6, .3); });
CH_DINO.fern = { name: 'Steggy the Stegosaurus', snd: 'achoo', rad: 2.2,
  greet: ['I made my flower crown myself! Ah... ah... the flowers make me sneeze! ACHOO!', 'Stomp stomp! Hi, I\'m Steggy! My brain is the size of a lemon, but my heart is HUGE!', 'Hello, little Ranger! Want to count my back plates? I always lose count. Ah... ah... ACHOO!'],
  good: ['Plate-tastic!', 'Stomp-endous!', 'Fern-tastic!', 'Yay, that\'s right!'], bad: ['Oopsie, not quite!', 'Hmm, try again, friend!'],
  draw(W, t, act) {
    const sn = act >= 0 ? act : ftr(t, 7, 1.2, 3), jolt = sn > .55 ? bump((sn - .55) / .45) : 0, pre = sn >= 0 && sn <= .55 ? sn / .55 : 0;
    const B = X(W, T(0, jolt * .25, -jolt * .3, 0, Math.sin(t * .4) * .15, Math.sin(t * 40) * .02 * jolt));
    PS(B, stegB); PS(B, stegH, T(0, 1.15 + pre * .25, 2.1, -pre * .5 + jolt * .6, Math.sin(t * .8) * .3, 0));
    if (jolt > .1) for (let k = 0; k < 6; k++) { const u = (sn - .55) / .45; E.draw(leafPuffM, X(B, T(Math.sin(k * 2) * u * 1.5, 1.3 + u * 1.2 + Math.cos(k) * .3, 2.4 + u * 2.4, k, k * 2, 0, 1 + u)), { ...OL, alpha: 1 - u * .8 }); }
  } };

/* ===================== Cody the Coelophysis (Red Rock Desert): can't stop zooming in circles ===================== */
const codB = mk(b => { for (const s of [-1, 1]) { EL(b, s * .24, .1, .12, .14, .1, .26, '#ffffff', 5); EL(b, s * .24, .04, .12, .145, .04, .27, '#e8332a', 5); TUBE(b, [s * .37, .1, .05], [s * .37, .12, .25], .02, .02, '#38b6ff', 5); EL(b, s * .24, .15, .32, .06, .04, .04, '#ffd21f', 5); } const C = '#ff8a3a', S = '#c85a1a';
  EL(b, 0, 1.3, 0, .38, .42, .75, C, 9); EL(b, 0, 1.2, .15, .28, .3, .55, '#ffe0b0', 9); for (let k = 0; k < 4; k++) b.add(G.torus(.38, .05, Math.PI * .1, Math.PI * .9, 10, 4), T(0, 1.3, -.4 + k * .25, 0, Math.PI / 2, 0, 1, 1.1, 1), S, 6);
  TAIL(b, 0, 1.35, -.6, 2, .26, C, .05); TUBE(b, [0, 1.5, .55], [0, 2.1, .85], .16, .12, C);
  for (const s of [-1, 1]) { TUBE(b, [s * .22, 1.2, 0], [s * .26, .7, .2], .14, .1, C); TUBE(b, [s * .26, .7, .2], [s * .24, .12, -.05], .08, .06, C); EL(b, s * .24, .08, .1, .1, .06, .2, S, 6); TUBE(b, [s * .25, 1.35, .5], [s * .3, 1.1, .75], .05, .04, C); } });
const codH = mk(b => { SIDESHADES(b, .14, .08, .02, .09, '#38b6ff', '#ffd21f', .39); const C = '#ff8a3a'; EL(b, 0, 0, .05, .2, .2, .38, C, 9); EL(b, 0, -.07, .3, .14, .1, .2, '#ffe0b0', 9); SEYES(b, .14, .08, .02, .09); SMILE(b, -.06, .45, .08); NOSTR(b, .05, .02, .44, .018);
  for (let k = 0; k < 3; k++) CONE(b, [0, .17, -.1 + k * .1], [0, .3, -.15 + k * .1], .05, '#c85a1a'); });
CH_DINO.desert = { name: 'Cody the Coelophysis', snd: 'squeak', rad: 1.3,
  greet: ['New sneakers, new shades! Now I\'m even FASTER. Zoom!', 'Zoom zoom! Hi! I\'m Cody! I\'m one of the very FIRST dinosaurs! And the fastest! Probably!', 'Hey hey hey! Wanna race? I\'ll give you a head start! ...okay, a tiny one.'],
  good: ['Zoom-tastic!', 'Speedy and smart!', 'Wheee, correct!', 'Super fast answer!'], bad: ['Too fast! Try again!', 'Nope! Zoom back and try again!'],
  draw(W, t, act) {
    const z = act >= 0 ? act : ftr(t, 6, 1.6, 1);
    let M = W; if (z >= 0) { const a = z * TAU, r = 2.2; M = X(W, T(Math.sin(a) * r, bump(z) * .2, (1 - Math.cos(a)) * r * .6, 0, a + Math.PI / 2, -.25)); }
    const run = z >= 0 ? t * 22 : t * 2;
    const B = X(M, T(0, Math.abs(Math.sin(run)) * .08, 0, z >= 0 ? .2 : 0, Math.sin(t * .7) * .2, 0, 1.15));
    PS(B, codB); { const H_ = X(B, T(0, 2.2, .95, Math.sin(t * 3) * .1, Math.sin(t * 1.3) * .3, 0)); PS(H_, codH); GLINT(H_, -.22, .13, .2, t, 3); }
  } };

/* ===================== Maia the Maiasaura (Egg Beach): juggles her eggs (carefully!) ===================== */
const maiB = mk(b => { PEARLS(b, [0, 2.22, 1.2], [0, .7, .45], .34, 14); const C = '#b47ad8';
  EL(b, 0, 1.5, 0, .85, .9, 1.35, C, 9); EL(b, 0, 1.3, .25, .65, .6, 1.05, '#f2d8ff', 9);
  for (const [x, z] of [[-.55, -.6], [.55, -.6]]) { TUBE(b, [x, 1.3, z], [x, .2, z + .1], .34, .25, C); EL(b, x, .14, z + .2, .3, .14, .36, C, 6); }
  for (const s of [-1, 1]) TUBE(b, [s * .5, 1.5, .9], [s * .6, 1.0, 1.3], .14, .1, C);
  TAIL(b, 0, 1.5, -1.2, 2.2, .45, C, .1); TUBE(b, [0, 1.9, 1], [0, 2.6, 1.45], .38, .3, C);
  b.add(G.cyl(.62, .58, .9, 18), T(0, 1.35, .55, .25), '#ffffff', 6); b.add(G.torus(.62, .04, 0, TAU, 18, 4), T(0, 1.8, .45, Math.PI / 2 + .25), '#ff5fa8', 5); });
const maiH = mk(b => { FLOWER(b, .3, .25, .05, .11, '#ff5fa8', '#ffd21f', 0, .9); FLOWER(b, .38, .12, -.05, .07, '#ffffff', '#ff8a2a', 0, 1.1); const C = '#b47ad8'; EL(b, 0, 0, 0, .36, .34, .42, C, 9); EL(b, 0, -.12, .38, .3, .12, .28, '#ffd27a', 5); EYES(b, .15, .12, .28, .11, '#2a6a3a', C); BLUSH(b, .26, -.02, .3); SMILE(b, -.08, .58, .15);
  for (const s of [-1, 1]) EL(b, s * .12, .26, .2, .05, .07, .02, '#1a1a2a', 6, .2, 0, s * .3); EL(b, 0, .32, -.05, .1, .14, .25, '#9a5ac8', 9); });
CH_DINO.eggbeach = { name: 'Maia the Maiasaura', snd: 'coo', rad: 1.9,
  greet: ['Do you like the flower in my hair? The babies picked it for me!', 'Hello, sweetie! I\'m Maia. My name means "good mother lizard". I look after ALL the babies on this beach!', 'Welcome to Egg Beach! Shhh... the eggs are sleeping. Mostly.'],
  good: ['That\'s my clever Ranger!', 'Egg-cellent!', 'You make me so proud!', 'Wonderful!'], bad: ['Oh dear, not quite, sweetie.', 'Try again, little one!'],
  draw(W, t, act) {
    const B = X(W, T(0, act >= 0 ? bump(act) * .6 : 0, 0, 0, Math.sin(t * .5) * .2, 0, 1.1));
    PS(B, maiB); const look = Math.sin(t * 2.2) * .25;
    PS(B, maiH, T(0, 2.85, 1.6, -.25 + Math.abs(Math.sin(t * 2.2)) * .25, look * .5, 0));
    for (let k = 0; k < 3; k++) { const a = t * 3.2 + k * TAU / 3; E.draw([eggPropM, eggPropM2, eggPropM3][k], X(B, T(Math.cos(a) * .7, 1.3 + Math.abs(Math.sin(a)) * .9, 2.15, a * .3, a, 0, .8)), OL); }
  } };

/* ===================== Rexy the T-Rex (T-Rex Volcano): tiny arms, BIG feelings ===================== */
const rexB = mk(b => { EL(b, 0, 3.45, -.35, 1.05, .14, 1.15, '#d8232a', 5, -.75); EL(b, 0, 3.47, -.35, .95, .13, 1.05, '#e8332a', 5, -.75); COLLAR(b, [0, 3.62, .55], [0, .6, .35], .62, .12, '#ffffff', 9); for (let k = 0; k < 6; k++) EL(b, -.45 + k * .18, 3.75, .62 + Math.sin(k) * .05, .035, .035, .035, '#1a1a2a', 6); const C = '#5fae4a', Bl = '#d8f0b0';
  EL(b, 0, 2.6, 0, 1.05, 1.25, 1.55, C, 9, -.35); EL(b, 0, 2.3, .55, .75, .95, .9, Bl, 9, -.35);
  for (const s of [-1, 1]) { EL(b, s * .7, 1.9, -.2, .45, .75, .6, C, 9); TUBE(b, [s * .75, 1.4, -.1], [s * .78, .55, -.35], .3, .22, C); TUBE(b, [s * .78, .55, -.35], [s * .75, .15, .1], .18, .16, C); EL(b, s * .75, .12, .35, .3, .12, .5, C, 6); for (const a of [-.3, 0, .3]) EL(b, s * .75 + Math.sin(a) * .2, .1, .82, .07, .07, .1, '#ffffff', 5); }
  TAIL(b, 0, 2.2, -1.2, 3.2, .7, C, .18, 5); TUBE(b, [0, 3.4, .9], [0, 3.9, 1.25], .62, .52, C);
  for (let k = 0; k < 6; k++) CONE(b, [0, 3.6 - k * .05, .5 - k * .55], [0, 4.0 - k * .1, .3 - k * .55], .12, '#3f8a3a'); });
const rexH = mk(b => { const C = '#5fae4a'; EL(b, 0, 0, .15, .62, .58, .85, C, 9); EL(b, 0, -.28, .5, .5, .26, .55, '#d8f0b0', 9); SEYES(b, .44, .22, .1, .17, '#c87a1a'); BLUSH(b, .48, -.05, .45, .09);
  EL(b, 0, -.2, .74, .44, .2, .34, '#7a1a2a', 6); EL(b, 0, -.3, .8, .3, .08, .24, '#ff6a7a', 5);
  for (let k = 0; k < 7; k++) { const a = (k / 6 - .5) * 2.2, x = Math.sin(a) * .4, z = .74 + Math.cos(a) * .3; CONE(b, [x, -.07, z], [x, -.19, z + .01], .055, '#ffffff', 5, 8); } for (const x of [-.25, .25]) CONE(b, [x, -.36, .95], [x, -.27, .96], .045, '#ffffff', 5, 8); NOSTR(b, .16, .18, .98, .04);
  for (const s of [-1, 1]) EL(b, s * .32, .44, .25, .14, .06, .2, '#3f8a3a', 6, -.4);
  b.add(G.cyl(.36, .38, .22, 20), T(0, .62, .05, -.15), '#ffd21f', 5); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; CONE(b, [Math.cos(a) * .34, .7, .05 + Math.sin(a) * .34], [Math.cos(a) * .36, .98, .05 + Math.sin(a) * .36], .07, '#ffd21f', 5, 8); EL(b, Math.cos(a) * .36, 1.0, .05 + Math.sin(a) * .36, .05, .05, .05, k % 2 ? '#ff5fa8' : '#38b6ff', 5); } for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; EL(b, Math.cos(a) * .38, .62, .05 + Math.sin(a) * .38, .07, .07, .04, ['#e8332a', '#4fc84a', '#38b6ff', '#b47aff'][k], 5, 0, -a + Math.PI / 2); } });
const rexArm = mk(b => { const C = '#5fae4a'; // a tiny arm with a little hand and TWO fingers (just like a real T-Rex)
  EL(b, 0, 0, 0, .12, .12, .12, C, 9); TUBE(b, [0, 0, 0], [0, -.2, .1], .1, .085, C); EL(b, 0, -.2, .1, .085, .085, .085, C, 9); TUBE(b, [0, -.2, .1], [0, -.24, .28], .08, .07, C);
  EL(b, 0, -.25, .31, .09, .07, .08, C, 9);
  for (const s of [-1, 1]) { const tip = [s * .07, -.31, .46]; TUBE(b, [s * .035, -.26, .34], tip, .035, .03, C, 6, 8); EL(b, tip[0], tip[1], tip[2], .032, .032, .032, C, 6); CONE(b, [tip[0], tip[1] + .005, tip[2] + .01], [tip[0] + s * .01, tip[1] - .04, tip[2] + .07], .024, '#fff6e0', 5, 8); }
});
CH_DINO.volcano = { name: 'Rexy the T-Rex', snd: 'roar', rad: 2.6,
  greet: ['Behold my royal crown and my royal cape! I am the king! ...The king with tiny arms.', 'ROOOOAR! ...Oh, sorry. Hello! I\'m Rexy. I\'m the king of the dinosaurs. The king with the tiniest arms.', 'ROAR! Did I scare you? No? Oh. Do you want to be friends instead?'],
  good: ['ROAR-SOME!', 'T-Rex-cellent!', 'King-sized correct!', 'Mega-roar!'], bad: ['Grrr... not quite. Try again!', 'Oops! Roar again!'],
  draw(W, t, act) {
    const clap = ftr(t, 6, 2.2, 2), roar = act >= 0 ? act : -1;
    const B = X(W, T(0, roar >= 0 ? bump(roar) * 1.2 : Math.abs(Math.sin(t * 1.4)) * .05, 0, 0, Math.sin(t * .35) * .2, 0, 1.15));
    PS(B, rexB);
    const hu = roar >= 0 ? -bump(roar) * .6 : 0;
    PS(B, rexH, T(0, 4.1, 1.55, .1 + hu + Math.sin(t * 1.6) * .05, Math.sin(t * .9) * .25, 0));
    for (const s of [-1, 1]) { const reach = clap >= 0 ? Math.sin(clap * Math.PI * 6) * .35 : Math.sin(t * 3 + s) * .1; PS(B, rexArm, T(s * .5, 2.95, 1.36, -.25 - Math.abs(reach), s * .15, -s * reach, 1.25)); }
  } };

/* ===================== Rapto the Velociraptor (Raptor Canyon): a show-off who does cartwheels ===================== */
const rapB = mk(b => { COLLAR(b, [0, 1.55, .63], [0, .5, .2], .17, .03, '#ffd21f', 5); b.add(G.cyl(.08, .08, .02, 14), T(0, 1.4, .78, Math.PI / 2 - .3), '#ffd21f', 5); b.add(starGeo(.05, .025, .015), T(0, 1.4, .8, -.3), '#ff5fa8', 5); const C = '#3a7ad8', F = '#ffd21f';
  EL(b, 0, 1.15, 0, .36, .42, .7, C, 9); EL(b, 0, 1.05, .2, .26, .3, .48, '#bfe0ff', 9);
  for (const s of [-1, 1]) { TUBE(b, [s * .2, 1.0, 0], [s * .24, .55, .2], .15, .1, C); TUBE(b, [s * .24, .55, .2], [s * .22, .12, -.1], .08, .07, C); EL(b, s * .22, .08, .05, .1, .06, .2, C, 6); b.add(G.torus(.1, .03, 0, Math.PI * .8, 8, 4), T(s * .22, .18, .1, 0, Math.PI / 2, 0), '#ffffff', 5);
    TUBE(b, [s * .28, 1.25, .45], [s * .38, .95, .75], .06, .05, C); for (let k = 0; k < 4; k++) EL(b, s * (.36 + k * .01), 1.1 - k * .06, .55 + k * .05, .03, .16, .1, k % 2 ? F : '#ff5fa8', 9, 0, 0, s * .4); }
  TAIL(b, 0, 1.2, -.6, 1.9, .22, C, .05); for (let k = 0; k < 4; k++) EL(b, 0, 1.25, -2.3 - k * .12, .2 - k * .03, .04, .12, k % 2 ? F : '#ff5fa8', 9);
  TUBE(b, [0, 1.35, .55], [0, 1.85, .75], .15, .12, C); });
const rapH = mk(b => { SIDESHADES(b, .15, .08, .05, .1, '#1a1a2a', '#ff5fa8', .43); const C = '#3a7ad8'; EL(b, 0, 0, .1, .22, .22, .4, C, 9); EL(b, 0, -.08, .35, .16, .1, .22, '#bfe0ff', 9); SEYES(b, .15, .08, .05, .1, '#ff7a1f'); SMILE(b, -.06, .52, .09); NOSTR(b, .05, .03, .52, .018);
  for (let k = 0; k < 5; k++) EL(b, 0, .22 + Math.sin(k * .7) * .05, -.1 - k * .09, .03, .18 - k * .02, .06, k % 2 ? '#ffd21f' : '#ff5fa8', 9, -.5 - k * .15); });
CH_DINO.canyon = { name: 'Rapto the Velociraptor', snd: 'squawk', rad: 1.3,
  greet: ['Skree! Check out my shades and my golden chain. I\'m the coolest raptor in the canyon!', 'Skree! I\'m Rapto! Did you know raptors had FEATHERS? Look at my fabulous feathers!', 'Skree-skree! Watch this! *cartwheel* ...Ta-daaa!'],
  good: ['Fabulous!', 'Feather-tastic!', 'Skree-mendous!', 'Claw-some!'], bad: ['Skree! Not quite!', 'Nope! Show me again!'],
  draw(W, t, act) {
    const cw = act >= 0 ? act : ftr(t, 7, 1.1, 4);
    const B = X(W, T(0, bump(cw) * 1.6, 0, 0, Math.sin(t * .8) * .25, cw >= 0 ? TAU * ease(cw) : 0, 1.25));
    PS(B, rapB); { const H_ = X(B, T(0, 1.9, .82, Math.sin(t * 2.6) * .1, Math.sin(t * 1.2) * .4, 0)); PS(H_, rapH); GLINT(H_, -.24, .14, .24, t, 1); }
  } };

/* ===================== Bella the Brachiosaurus (Long Neck Lake): the tallest friend, with the biggest sneeze ===================== */
const braB = mk(b => { const C = '#6ab8e8', Bl = '#d8f0ff';
  EL(b, 0, 3, 0, 1.5, 1.4, 2.2, C, 9); EL(b, 0, 2.6, .2, 1.1, .9, 1.7, Bl, 9);
  for (const [x, z, h] of [[-.85, 1.3, 3], [.85, 1.3, 3], [-.8, -1.2, 2.6], [.8, -1.2, 2.6]]) LEG4(b, x, z, h, .42, C, 2.6);
  TAIL(b, 0, 2.8, -2, 3.6, .6, C, .05, 5);
  for (let k = 0; k < 5; k++) EL(b, Math.sin(k * 2) * .6, 3.6 + Math.cos(k) * .4, -1 + k * .6, .2, .1, .2, '#4a98c8', 6); });
const braNeck = mk(b => { PEARLS(b, [0, .35, .1], [0, 2, .6], .56, 18); const C = '#6ab8e8'; TUBE(b, [0, 0, 0], [0, 2, .6], .55, .42, C); TUBE(b, [0, 2, .6], [0, 4, .9], .42, .34, C); TUBE(b, [0, 4, .9], [0, 5.4, 1.05], .34, .3, C); });
const braH = mk(b => { b.add(G.cyl(.78, .72, .05, 26), T(0, .38, .05, -.12), '#ffb6d8', 6); EL(b, 0, .5, .03, .4, .26, .4, '#ffb6d8', 6, -.12); b.add(G.cyl(.41, .41, .09, 22), T(0, .45, .04, -.12), '#ff5fa8', 5); for (const s of [-1, 1]) b.add(G.cyl(.16, 0, .26, 4), T(.12 * s - .3, .52, -.25, 0, 0, s * Math.PI / 2, 1, 1, .35), '#ff5fa8', 5); EL(b, -.3, .52, -.25, .07, .07, .06, '#ff5fa8', 5); SHADES(b, .2, .14, .68, .13, '#ff5fa8', '#ffffff', 'heart', -.35); const C = '#6ab8e8'; EL(b, 0, 0, .15, .42, .4, .58, C, 9); EL(b, 0, .3, 0, .3, .26, .3, '#5aa8d8', 9); EYES(b, .2, .12, .38, .12, '#3a6a2a', C); BLUSH(b, .3, -.05, .45); SMILE(b, -.12, .68, .16);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(G.cyl(.012, .005, .14, 4), T(s * (.16 + k * .05), .28, .45, -.6, 0, s * (.3 + k * .2)), '#1a1a2a', 6);
  b.add(G.torus(.38, .05, 0, TAU, 16, 5), T(0, .16, .02, 0, 0, 0, 1, .6, 1.2), '#ff5fa8', 5); EL(b, .32, .22, .25, .12, .12, .05, '#ffd21f', 5); });
CH_DINO.lake = { name: 'Bella the Brachiosaurus', snd: 'whale', rad: 3,
  greet: ['My new sun hat is SO big, even the birds park on it! And look, heart sunglasses!', 'Mmmwoooo! Hello down there! I\'m Bella. Sorry, I can\'t hear you, you\'re SO small! Come closer!', 'Hello, little Ranger! I can see the whole island from up here!'],
  good: ['Sky-high correct!', 'Long-neck-tastic!', 'Mmmwoo-nderful!', 'Tall-ented!'], bad: ['Not quite, little one!', 'Hmm, stretch your brain and try again!'],
  draw(W, t, act) {
    const dip = act >= 0 ? bump(act) : 0, sn = ftr(t, 9, 1.4, 5), jolt = sn > .6 ? bump((sn - .6) / .4) : 0;
    const B = X(W, T(0, 0, 0, 0, Math.sin(t * .25) * .12, 0, 1.0));
    PS(B, braB); const N = X(B, T(0, 3.8, 1.9, .42 + dip * .9 - jolt * .25 + Math.sin(t * .7) * .05, Math.sin(t * .5) * .3, 0)); PS(N, braNeck);
    PS(N, braH, T(0, 5.75, 1.15, -.1 + jolt * .3, Math.sin(t * 1.1) * .2, 0, 1.35));
    if (jolt > .1) for (let k = 0; k < 8; k++) { const u = (sn - .6) / .4; E.draw(leafPuffM, X(N, T(Math.sin(k * 2) * u * 2.5, 5.4 + Math.cos(k * 3) * u * 1.5, 1.8 + u * 4, k, k * 2, 0, 1.5)), { ...OL, alpha: 1 - u * .7 }); }
  } };

/* ===================== Trixie the Triceratops (Three Horn Plains): plays ring toss with her horns ===================== */
const triB = mk(b => { const C = '#ffb84a', Bl = '#ffe8b8';
  EL(b, 0, 1.5, 0, 1.0, .95, 1.5, C, 9); EL(b, 0, 1.25, .2, .8, .6, 1.2, Bl, 9);
  for (const [x, z] of [[-.6, .9], [.6, .9], [-.65, -.8], [.65, -.8]]) LEG4(b, x, z, 1.3, .3, C, 1.3);
  TAIL(b, 0, 1.5, -1.3, 1.8, .45, C, .1); });
const triH = mk(b => { { const P = T(.1, .42, .42, -.15, 0, .2); for (let k = 0; k < 4; k++) b.add(G.cyl(.22 - k * .055, .22 - (k + 1) * .055, .14, 16), X(P, T(0, .07 + k * .14, 0)), k % 2 ? '#38b6ff' : '#ffd21f', 5); b.add(G.sphere(10, 7), X(P, T(0, .6, 0, 0, 0, 0, .09)), '#ff5fa8', 9); for (let k = 0; k < 5; k++) b.add(G.sphere(8, 5), X(P, T(Math.cos(k * 1.3) * .14, .1 + k * .09, Math.sin(k * 1.3) * .14, 0, 0, 0, .03)), '#ffffff', 5); } const C = '#ffb84a';
  EL(b, 0, 0, .2, .55, .5, .65, C, 9); { const F = T(0, .35, -.25, -1.1); b.add(G.cyl(1.0, .95, .16, 28), F, '#ff7aa8', 5); for (let k = 0; k < 15; k++) { const a = Math.PI * (-.05 + k / 14 * 1.1); b.add(G.sphere(10, 7), X(F, T(Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0, 0, 0, 0, .17, .1, .17)), '#ffd21f', 5); } for (let k = 0; k < 6; k++) { const a = Math.PI * (.15 + k * .14); b.add(G.sphere(8, 6), X(F, T(Math.cos(a) * .62, .09, -Math.sin(a) * .62, 0, 0, 0, .08, .03, .08)), ['#ffffff', '#ffd21f', '#ff4a8a'][k % 3], 5); } }
  for (const s of [-1, 1]) CONE(b, [s * .3, .38, .35], [s * .38, 1.05, .9], .1, '#fff6e0'); CONE(b, [0, .05, .82], [0, .4, 1.12], .09, '#fff6e0');
  EYES(b, .25, .2, .62, .12, '#2a6a3a'); BLUSH(b, .38, -.05, .6); SMILE(b, -.2, .78, .16); EL(b, 0, -.15, .8, .22, .16, .14, '#e8962a', 6);
   });
const tossRingM = mk(b => b.add(G.torus(.3, .07, 0, TAU, 18, 6), T(), '#38b6ff', 5));
CH_DINO.plains = { name: 'Trixie the Triceratops', snd: 'moo', rad: 2,
  greet: ['It\'s a party! I wear my party hat every day, because every day is a party!', 'Hrrumph! Hi there! I\'m Trixie. Three horns, one frill, and a LOT of flowers!', 'Hello, Ranger! Want to see a trick? *toss* ...Ha! Right on my horn!'],
  good: ['Horn-tastic!', 'Three cheers!', 'Tri-umphant!', 'Frill-iant!'], bad: ['Hrrumph, not quite!', 'Try again, buddy!'],
  draw(W, t, act) {
    const tr = ftr(t, 5, 2, 1), up = tr >= 0 ? tr : -1;
    const B = X(W, T(0, act >= 0 ? bump(act) * 1 : 0, 0, 0, Math.sin(t * .4) * .2, 0, 1.15));
    PS(B, triB); const nod = up >= 0 && up > .8 ? -bump((up - .8) / .2) * .3 : 0;
    PS(B, triH, T(0, 1.75, 1.6, -.15 + nod + Math.sin(t * 1.5) * .05, Math.sin(t * .8) * .2, 0));
    if (up >= 0) { const y = up < .8 ? 2 + Math.sin(up / .8 * Math.PI) * 2.5 : 2.85, z = up < .8 ? 2.6 : 2.4; E.draw(tossRingM, X(B, T(.38, y, z, Math.PI / 2 - up * 6, 0, 0)), OL); }
  } };

/* ===================== Spike the Spinosaurus (Spino Swamp): fishes all day; his sail blushes when he catches one ===================== */
const spiB = mk(b => { EL(b, 0, 2.05, .35, .72, .7, .62, '#ff8a2a', 6, -.2); for (const s of [-1, 1]) { b.add(G.rbox(.22, .2, .08, .03), T(s * .3, 1.85, .95, -.2), '#e8732a', 6); b.add(G.rbox(.08, .06, .06, .02), T(s * .3, 1.97, 1.0, -.2), '#ffd21f', 5); } TUBE(b, [0, 2.45, .78], [0, 1.6, 1.0], .03, .03, '#c8c8d8', 5, 6); const C = '#4a9a8a', Bl = '#c8f0d8';
  EL(b, 0, 2.1, 0, .85, 1.0, 1.5, C, 9, -.2); EL(b, 0, 1.9, .4, .6, .75, .9, Bl, 9, -.2);
  for (const s of [-1, 1]) { EL(b, s * .55, 1.6, -.2, .35, .55, .45, C, 9); TUBE(b, [s * .6, 1.2, -.1], [s * .62, .45, -.25], .24, .18, C); TUBE(b, [s * .62, .45, -.25], [s * .6, .12, .05], .15, .13, C); EL(b, s * .6, .1, .3, .24, .1, .4, C, 6);
    TUBE(b, [s * .5, 2.4, .9], [s * .6, 1.9, 1.35], .1, .08, C); }
  TAIL(b, 0, 1.9, -1.1, 3, .55, C, .15, 5); TUBE(b, [0, 2.8, .8], [0, 3.3, 1.2], .45, .38, C); });
const spiSail = mk(b => { for (let k = 0; k < 9; k++) { const z = 1 - k * .3, h = 1.5 * Math.sin((k + 1) / 10 * Math.PI) + .3; b.add(G.rbox(.12, h, .32, .04), T(0, h / 2, z), '#e8432a', 5); b.add(G.rbox(.13, .12, .3, .03), T(0, h * .6, z), '#ffd21f', 5); } });
const spiH = mk(b => { SHADES(b, .17, .18, .42, .13, '#ff8a2a', '#1a1a2a', 'round', -.35); const C = '#4a9a8a'; EL(b, 0, 0, 0, .4, .4, .5, C, 9); TUBE(b, [0, -.1, .3], [0, -.18, 1.3], .26, .16, C); EL(b, 0, -.22, .9, .2, .1, .45, '#c8f0d8', 9); SEYES(b, .3, .15, .05, .14, '#ffb02e'); BLUSH(b, .32, -.08, .3);
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) CONE(b, [s * .14, -.22, .5 + k * .14], [s * .15, -.32, .52 + k * .14], .03, '#ffffff', 5); NOSTR(b, .08, -.05, 1.3, .025);
  { const P = T(0, .3, -.05, -.2); b.add(G.cyl(.62, .44, .12, 22), P, '#e8c23a', 6); b.add(G.cyl(.42, .34, .32, 20), X(P, T(0, .2, 0)), '#ffd21f', 6); EL(b, 0, .36, 0, .34, .1, .34, '#ffd21f', 6); b.add(G.cyl(.43, .42, .08, 20), X(P, T(0, .1, 0)), '#3a6a3a', 6); EL(b, .3, .42, .25, .09, .05, .14, '#ff5fa8', 5); CONE(b, [.3, .42, .13], [.3, .48, .02], .06, '#ff5fa8', 5, 6); } });
const spiRod = mk(b => { TUBE(b, [0, 0, 0], [0, 2.2, 2.2], .05, .02, '#8a5a2a'); TUBE(b, [0, 2.2, 2.2], [0, -.6, 3.2], .006, .006, '#ffffff', 5); EL(b, 0, -.6, 3.2, .1, .1, .1, '#e8332a', 5); });
CH_DINO.swamp = { name: 'Spike the Spinosaurus', snd: 'burp', rad: 2.4,
  greet: ['Sunglasses on, life vest on... Captain Spike is ready to fish!', 'Splish splash! I\'m Spike! I\'m the longest meat-eating dinosaur ever. But I only eat FISH. Yum!', 'Shhh! You\'ll scare the fish! ...Oh, hello! Want to go fishing?'],
  good: ['Fin-tastic!', 'Splash-tacular!', 'O-fish-ally correct!', 'What a catch!'], bad: ['Glub, not quite!', 'Swim back and try again!'],
  draw(W, t, act) {
    const catchT = act >= 0 ? act : ftr(t, 8, 1.6, 3), pulse = bump(catchT);
    const B = X(W, T(0, pulse * .3, 0, 0, Math.sin(t * .3) * .2, 0, 1.1));
    PS(B, spiB); PS(B, spiSail, T(0, 2.6, -.1, -.1, 0, 0), { ...OL, tint: [1 + pulse * .4, 1 - pulse * .3, 1 + pulse * .6] });
    { const H_ = X(B, T(0, 3.5, 1.35, .05 + Math.sin(t * 1.2) * .05, Math.sin(t * .7) * .3, 0)); PS(H_, spiH); GLINT(H_, -.22, .25, .5, t, .5); }
    PS(B, spiRod, T(.62, 1.85, 1.35, catchT >= 0 ? -pulse * .7 : Math.sin(t * 2) * .03, 0, 0));
  } };

/* ===================== Petra the Pteranodon (Pterosaur Peaks): loses her sun hat every time she takes off ===================== */
const ptB = mk(b => { COLLAR(b, [0, 2.1, .38], [0, .35, .2], .17, .06, '#e8332a', 5); TUBE(b, [0, 2.08, .2], [-.15, 2.0, -.35], .08, .05, '#e8332a', 5); TUBE(b, [-.15, 2.0, -.35], [-.05, 1.92, -.7], .05, .04, '#e8332a', 5); EL(b, -.05, 1.92, -.72, .07, .03, .06, '#ffffff', 5); const C = '#ff9a5a'; EL(b, 0, 1.6, 0, .4, .5, .55, C, 9); EL(b, 0, 1.5, .15, .3, .38, .38, '#ffe0c8', 9);
  for (const s of [-1, 1]) { TUBE(b, [s * .15, 1.2, 0], [s * .2, .5, .15], .1, .08, C); TUBE(b, [s * .2, .5, .15], [s * .2, .1, .05], .06, .05, C); EL(b, s * .2, .07, .15, .1, .05, .16, C, 6); }
  TUBE(b, [0, 1.95, .3], [0, 2.3, .5], .16, .13, C); });
const ptWing = mk(b => { // leading-edge bone + a triangular skin membrane, darker rim, a little claw
  TUBE(b, [0, 0, .12], [1.2, .06, .2], .1, .07, '#ff8a3a'); TUBE(b, [1.2, .06, .2], [2.7, 0, .05], .07, .03, '#ff8a3a'); CONE(b, [1.2, .1, .22], [1.25, .1, .42], .04, '#fff6e0', 5, 6);
  for (let k = 0; k < 7; k++) { const u = k / 6, x = .1 + u * 2.4, w = (1 - u) * 1.05 + .08; EL(b, x, 0, .1 - w * .5, .26, .035, w * .55, '#ffc96a', 5); EL(b, x, -.005, .1 - w * .92, .22, .03, .08, '#ff8a3a', 5); } });
const ptH = mk(b => { for (const s of [-1, 1]) { b.add(G.cyl(.085, .085, .07, 16), T(s * .1, .2, .14, Math.PI / 2 - .5), '#8a5a2a', 6); EL(b, s * .1, .225, .17, .07, .07, .03, '#9fdcff', 4, -.5); } b.add(G.torus(.27, .03, 0, TAU, 18, 4), T(0, .14, 0, Math.PI / 2 - .25, 0, 0), '#6a3a1a', 6); const C = '#ff9a5a'; EL(b, 0, 0, 0, .26, .26, .3, C, 9); CONE(b, [0, -.05, .2], [0, -.12, 1.1], .13, '#ffd21f'); CONE(b, [0, .1, -.15], [0, .35, -.95], .14, '#e8432a'); EYES(b, .14, .08, .2, .09, '#2a6a8a'); BLUSH(b, .2, -.05, .2, .05); });
const sunHatM = mk(b => { b.add(G.cyl(.55, .55, .04, 20), T(0, 0, 0), '#ffe08a', 6); EL(b, 0, .1, 0, .3, .2, .3, '#ffe08a', 6); b.add(G.cyl(.31, .31, .07, 18), T(0, .08, 0), '#38b6ff', 5); EL(b, .28, .12, .1, .08, .08, .08, '#ff5fa8', 5); });
CH_DINO.cliffs = { name: 'Petra the Pteranodon', snd: 'squawk', rad: 1.6,
  greet: ['Goggles ready, scarf ready... Kraa! Pilot Petra is ready for take-off!', 'Kraa-kraa! I\'m Petra! Fun fact: I\'m NOT a dinosaur, I\'m a flying reptile. But we\'re cousins!', 'Kraa! Hello, Ranger! Hold on to your hat up here. I never can!'],
  good: ['Sky-high!', 'Wing-credible!', 'Kraa-zy good!', 'Soaring!'], bad: ['Kraa! Not quite!', 'Flap back and try again!'],
  draw(W, t, act) {
    const fly = act >= 0 ? act : ftr(t, 9, 2.6, 2), up = bump(fly) * 2.5, flap = fly >= 0 ? Math.sin(t * 14) * .9 : Math.sin(t * 1.2) * .08 + .45;
    const B = X(W, T(0, up, 0, 0, Math.sin(t * .5) * .3 + (fly >= 0 ? fly * TAU : 0), 0, 1.2));
    PS(B, ptB); for (const s of [-1, 1]) PS(B, ptWing, T(s * .3, 1.75, 0, 0, s < 0 ? Math.PI : 0, s * flap));
    PS(B, ptH, T(0, 2.45, .55, Math.sin(t * 1.6) * .1, Math.sin(t * .9) * .4, 0));
    const hatOff = fly >= 0 ? Math.min(1, fly * 2.5) : 0; E.draw(sunHatM, X(B, T(hatOff * 1.4, 2.7 + hatOff * (1 - hatOff) * 3 - hatOff * 2.3 + (fly >= 0 ? -up / 1.2 * hatOff : 0), .55 - hatOff * .8, hatOff * 2, hatOff * 4, 0)), OL);
  } };

/* ===================== Shelly the Archelon (Turtle Bay): a giant sea turtle who naps inside her shell ===================== */
const shB = mk(b => { EL(b, .7, 2.05, -.4, .22, .17, .28, '#ffd21f', 5); EL(b, .7, 2.32, -.22, .15, .15, .15, '#ffd21f', 5); EL(b, .7, 2.3, -.05, .08, .04, .1, '#ff8a2a', 5); for (const s of [-1, 1]) EL(b, .7 + s * .08, 2.38, -.12, .03, .04, .02, '#1a1a2a', 5); EL(b, .7, 2.12, -.68, .08, .1, .08, '#ffd21f', 5, -.6); EL(b, 0, 1.1, 0, 1.6, .85, 1.9, '#4a8a6a', 9); EL(b, 0, .75, 0, 1.55, .4, 1.85, '#e8e0a8', 9);
  { const tile = (x, z, r) => { const v = 1 - (x / 1.6) ** 2 - (z / 1.9) ** 2, y = 1.1 + .85 * Math.sqrt(Math.max(v, 0)), n = [x / 2.56, (y - 1.1) / .72, z / 3.61]; const M = basis([x, y - .02, z], n, [0, 0, 1]); b.add(G.cyl(r, r, .08, 6), M, '#3a8a5a', 6); b.add(G.cyl(r * .78, r * .78, .1, 6), M, '#57a874', 6); };
    tile(0, 0, .42); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .52; tile(Math.cos(a) * .82, Math.sin(a) * .95, .36); } for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; tile(Math.cos(a) * 1.3, Math.sin(a) * 1.55, .26); } }
  for (const [x, z, s] of [[-1.5, 1.1, 1], [1.5, 1.1, 1], [-1.3, -1.3, .8], [1.3, -1.3, .8]]) EL(b, x, .45, z, .9 * s, .18, .45 * s, '#7ab89a', 9, 0, Math.sign(x) * Math.sign(z) * -.5); });
const shH = mk(b => { { const P = T(.05, .33, -.02, -.3, 0, .15); b.add(G.cyl(.52, .44, .07, 22), P, '#ffffff', 6); b.add(G.cyl(.32, .27, .3, 18), X(P, T(0, .17, 0)), '#ffffff', 6); EL(b, 0, .33, 0, .27, .1, .27, '#ffffff', 6); b.add(G.cyl(.325, .31, .09, 18), X(P, T(0, .09, 0)), '#3a7ad8', 5); } EL(b, 0, 0, 0, .45, .4, .55, '#7ab89a', 9); EYES(b, .22, .12, .35, .12, '#2a4a3a'); BLUSH(b, .32, -.06, .38); SMILE(b, -.12, .52, .16); CONE(b, [0, -.02, .45], [0, -.12, .62], .1, '#d8c870');
  SHADES(b, .19, .13, .55, .13, '#e8f6ff', '#ff5fa8', 'round', -.35); });
CH_DINO.bay = { name: 'Shelly the Archelon', snd: 'gulp', rad: 2.4,
  greet: ['Zzz... Oh! Meet Quacky, my rubber duck. He sits on my shell all day.', 'Bloop! Hello! I\'m Shelly, a giant sea turtle as big as a car! I\'m just sunbathing. Zzz...', 'Oh! A visitor! Sorry, I was napping inside my shell again.'],
  good: ['Shell-ebrate!', 'Shell-tastic!', 'Turtle-y awesome!', 'Bloop bloop, correct!'], bad: ['Slow down and try again!', 'Not quite, bloop!'],
  draw(W, t, act) {
    const nap = ftr(t, 10, 3, 4), hide = nap >= 0 ? bump(nap) : 0;
    const B = X(W, T(0, act >= 0 ? bump(act) * .8 : 0, 0, 0, act >= 0 ? act * TAU : Math.sin(t * .3) * .2, 0, 1));
    PS(B, shB); PS(B, shH, T(0, 1.05 - hide * .1, 1.95 - hide * .75, Math.sin(t * .9) * .08, Math.sin(t * .6) * .3, 0, 1 - hide * .3));
  } };

/* ===================== Tank the Ankylosaurus (Boulder Garden): drums on rocks with his tail club ===================== */
const ankB = mk(b => { const C = '#8a7a5a'; EL(b, 0, 1.15, 0, 1.15, .75, 1.6, C, 9); EL(b, 0, .95, .15, .95, .45, 1.35, '#e8d8a8', 9);
  for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) { const x = i * .42, z = j * .4, y = 1.15 + Math.sqrt(Math.max(0, 1 - (x / 1.15) ** 2 - (z / 1.6) ** 2)) * .75; if (Math.abs(i) === 2 && Math.abs(j) === 3) continue; CONE(b, [x, y - .05, z], [x * 1.08, y + .22, z], .14, '#c8b88a', 6, 6); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) CONE(b, [s * 1.05, 1.05, -1 + k * .6], [s * 1.45, 1.1, -1 + k * .6], .12, '#f2e6c8', 5, 6);
  for (const [x, z] of [[-.7, .9], [.7, .9], [-.75, -.9], [.75, -.9]]) LEG4(b, x, z, .8, .28, C, .9);
  TAIL(b, 0, 1.0, -1.4, 1.6, .32, C, 0, 3); });
const ankClub = mk(b => { EL(b, 0, 0, 0, .45, .35, .42, '#c8b88a', 8); for (const s of [-1, 1]) EL(b, s * .35, 0, 0, .25, .22, .25, '#b8a87a', 8); });
const ankH = mk(b => { SHADES(b, .2, .12, .6, .12, '#ff5fa8', '#ffd21f', 'star', -.4); b.add(G.torus(.45, .04, Math.PI * .05, Math.PI * .95, 16, 6), T(0, .1, .05, 0, Math.PI / 2, 0), '#2a2a3a', 6); for (const s of [-1, 1]) { b.add(G.cyl(.16, .16, .1, 16), T(s * .46, .12, .05, 0, 0, Math.PI / 2), '#38b6ff', 5); b.add(G.cyl(.12, .12, .11, 16), T(s * .47, .12, .05, 0, 0, Math.PI / 2), '#2a2a3a', 6); } const C = '#8a7a5a'; EL(b, 0, 0, .1, .45, .36, .5, C, 9); EL(b, 0, -.12, .4, .32, .16, .22, '#e8d8a8', 9); EYES(b, .2, .1, .42, .1, '#3a2a1a', C); BLUSH(b, .3, -.08, .4); SMILE(b, -.14, .58, .12);
  for (const s of [-1, 1]) CONE(b, [s * .35, .15, -.05], [s * .55, .1, -.3], .1, '#f2e6c8', 5, 6); b.add(G.rbox(.6, .1, .2, .04), T(0, .3, .2), '#e8332a', 5); for (const s of [-1, 1]) b.add(G.rbox(.04, .2, .14, .02), T(s * .3, .18, .2), '#e8332a', 5); });
CH_DINO.rocks = { name: 'Tank the Ankylosaurus', snd: 'boing', rad: 2.2,
  greet: ['Star shades, headphones on... BONK BONK! I\'m a ROCK star! Get it?', 'BONK BONK! Hi! I\'m Tank! I\'m covered in armour like a tank, and my tail is a drumstick!', 'Hey, Ranger! Want to hear my rock-and-roll? *BONK* *BONK* *BONK*'],
  good: ['Rock on!', 'Bonk-tastic!', 'Rock-solid answer!', 'Armour-zing!'], bad: ['Bonk! Not quite.', 'Try again, rock star!'],
  draw(W, t, act) {
    const dr = act >= 0 ? act : ftr(t, 5, 2, 1), sw = dr >= 0 ? Math.sin(dr * Math.PI * 6) : Math.sin(t * 1.2) * .2;
    const B = X(W, T(0, act >= 0 ? bump(act) * .8 : 0, 0, 0, Math.sin(t * .4) * .2, 0, 1.1));
    PS(B, ankB); { const H_ = X(B, T(0, 1.05, 1.75, Math.sin(t * 1.4) * .06 - (dr >= 0 ? Math.abs(sw) * .1 : 0), Math.sin(t * .9) * .25, 0)); PS(H_, ankH); GLINT(H_, -.25, .2, .68, t, 2); }
    PS(B, ankClub, T(sw * .9, 1.0 + Math.abs(sw) * .3, -3.1));
  } };

/* ===================== Paro the Parasaurolophus (Honk Valley): honks music through his crest ===================== */
const parB = mk(b => { BOWTIE(b, 0, 2.3, 1.28, .26, '#ffd21f', '#ff5fa8', -.6); const C = '#4fc8a0', Bl = '#d8fff0';
  EL(b, 0, 1.6, 0, .85, .9, 1.35, C, 9, -.15); EL(b, 0, 1.4, .3, .62, .62, 1.0, Bl, 9, -.15);
  for (const s of [-1, 1]) { TUBE(b, [s * .55, 1.3, -.4], [s * .6, .2, -.3], .3, .22, C); EL(b, s * .6, .14, -.1, .26, .12, .34, C, 6); TUBE(b, [s * .5, 1.6, .85], [s * .6, 1.0, 1.2], .12, .1, C); }
  for (let k = 0; k < 5; k++) EL(b, 0, 2.05 + Math.sin(k) * .1, .7 - k * .45, .25, .12, .3, '#ff8a2a', 6);
  TAIL(b, 0, 1.6, -1.2, 2.4, .42, C, .1); TUBE(b, [0, 2.1, .95], [0, 2.75, 1.35], .34, .27, C); });
const parH = mk(b => { { const P = T(.12, .34, .22, -.3, 0, -.2); b.add(G.cyl(.24, .24, .03, 18), P, '#2a2a3a', 6); b.add(G.cyl(.15, .14, .3, 16), X(P, T(0, .15, 0)), '#2a2a3a', 6); b.add(G.cyl(.152, .152, .06, 16), X(P, T(0, .06, 0)), '#ff5fa8', 5); } const C = '#4fc8a0'; EL(b, 0, 0, .1, .34, .32, .45, C, 9); EL(b, 0, -.12, .45, .28, .1, .22, '#ffd27a', 5); EYES(b, .16, .1, .38, .1, '#7a2a6a', C); BLUSH(b, .26, -.06, .38); SMILE(b, -.08, .6, .13);
  TUBE(b, [0, .2, 0], [0, .65, -.7], .14, .12, '#ff8a2a'); TUBE(b, [0, .65, -.7], [0, .78, -1.25], .12, .1, '#ff8a2a'); EL(b, 0, .78, -1.27, .13, .13, .08, '#ffd21f', 5); });
CH_DINO.honk = { name: 'Paro the Parasaurolophus', snd: 'honk', rad: 1.9,
  greet: ['A gentleman musician always wears his top hat and bow tie. HONK!', 'HOOOONK! Hi! I\'m Paro! My crest is like a trumpet. Listen: HONK honk HOOONK!', 'Welcome to Honk Valley! Wanna join my band? I play crest-trumpet!'],
  good: ['HONK-tastic!', 'Music to my crest!', 'Toot toot, correct!', 'Hooonk-erful!'], bad: ['Honk? Not quite!', 'Off-key! Try again!'],
  draw(W, t, act) {
    const hk = act >= 0 ? act : ftr(t, 6, 2, 2), blow = bump(hk);
    const B = X(W, T(0, act >= 0 ? bump(act) * .9 : 0, 0, 0, Math.sin(t * .4) * .2, 0, 1.1));
    PS(B, parB); const H = X(B, T(0, 2.9, 1.5, -.1 - blow * .4 + Math.sin(t * 1.5) * .05, Math.sin(t * .8) * .25, 0, 1 + blow * .08)); PS(H, parH);
    if (hk >= 0) for (let k = 0; k < 3; k++) { const u = (hk * 1.4 + k / 3) % 1; E.draw(noteM, X(H, T(Math.sin(u * 9 + k) * .4, .9 + u * 2, -1.3 - u * 1.2, 0, u * 3, 0, 1.6)), { ...OL, alpha: 1 - u }); }
  } };

/* ===================== Woolly the Mammoth (Mammoth Glacier): sneezes snow with her trunk ===================== */
const mamB = mk(b => { COLLAR(b, [0, 2.85, .95], [0, .25, 1], .82, .16, '#e8332a', 10); COLLAR(b, [0, 2.85, .97], [0, .25, 1], .84, .09, '#ffffff', 10); TUBE(b, [.45, 2.6, 1.45], [.6, 1.9, 1.6], .16, .14, '#e8332a', 10); for (let k = 0; k < 3; k++) b.add(G.cyl(.165, .165, .06, 12), basis([.47 + k * .05, 2.45 - k * .2, 1.48 + k * .04], [.15, -.7, .15], [0, 0, 1]), '#ffffff', 10); const C = '#8a5a3a';
  EL(b, 0, 2.1, -.1, 1.25, 1.25, 1.55, C, 9); EL(b, 0, 2.9, .5, .9, .8, .8, C, 9);
  for (const [x, z] of [[-.65, .8], [.65, .8], [-.65, -.9], [.65, -.9]]) { TUBE(b, [x, 1.6, z], [x, .25, z], .42, .38, C, 9); EL(b, x, .15, z + .05, .4, .16, .42, '#5a3a2a', 6); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; EL(b, Math.cos(a) * 1.08, 1.25, Math.sin(a) * 1.38 - .1, .2, .28, .16, '#7a4a2a', 10, 0, -a); }
  TUBE(b, [0, 2.2, -1.6], [0, 1.6, -2.1], .15, .06, C, 9); });
const mamH = mk(b => { b.add(G.cyl(.5, .5, .12, 20), T(0, .62, -.05, -.15), '#38b6ff', 10); EL(b, 0, .72, -.07, .48, .34, .48, '#38b6ff', 10, -.15); b.add(G.cyl(.495, .495, .05, 20), T(0, .78, -.05, -.15), '#ffffff', 10); EL(b, 0, 1.1, -.1, .17, .17, .17, '#ffffff', 10); const C = '#8a5a3a'; EL(b, 0, 0, 0, .7, .7, .62, C, 10); EL(b, 0, .55, -.1, .45, .35, .45, '#7a4a2a', 10);
  for (const s of [-1, 1]) { EL(b, s * .7, -.05, -.15, .32, .42, .12, C, 9); b.add(G.torus(.55, .1, Math.PI * .1, Math.PI * .95, 12, 6), T(s * .35, -.55, .7, 0, s * .3 - Math.PI / 2, Math.PI / 2), '#fff6e0', 5); }
  EYES(b, .26, .15, .5, .12, '#3a2a1a', C); BLUSH(b, .42, -.08, .5);
  for (const s of [-1, 1]) EL(b, s * .72, .05, -.05, .25, .25, .2, '#ff5fa8', 9); b.add(G.torus(.75, .05, 0, Math.PI, 18, 5), T(0, .05, -.05, 0, 0, 0, 1, 1.05, 1), '#5a5a6a', 6); });
const mamTrunk = mk(b => { const P = [[0, 0, 0], [0, -.35, .15], [0, -.75, .22], [0, -1.15, .25], [0, -1.5, .35], [0, -1.7, .55]]; for (let k = 0; k < P.length - 1; k++) TUBE(b, P[k], P[k + 1], .24 - k * .03, .21 - k * .03, '#8a5a3a', 10); });
CH_DINO.ice = { name: 'Woolly the Mammoth', snd: 'trumpet', rad: 2.4,
  greet: ['My hat, my scarf AND my earmuffs! You can never be too warm on a glacier. Brrr!', 'Pfrrrooo! Hello! I\'m Woolly! I lived in the Ice Age, long after the dinosaurs. That\'s why I wear earmuffs!', 'Brrr! Welcome to the glacier! Want a snowy hug? My fur is VERY warm.'],
  good: ['Ice-tastic!', 'Cool answer!', 'Snow-perb!', 'Woolly wonderful!'], bad: ['Brrr, not quite!', 'Snow problem, try again!'],
  draw(W, t, act) {
    const sn = act >= 0 ? act : ftr(t, 7, 1.6, 3), blow = sn > .5 ? bump((sn - .5) / .5) : 0;
    const B = X(W, T(0, act >= 0 ? bump(act) * .9 : 0, 0, 0, Math.sin(t * .35) * .2, 0, 1.3));
    PS(B, mamB); const H = X(B, T(0, 3.3, 1.35, Math.sin(t * 1.2) * .05, Math.sin(t * .7) * .2, 0)); PS(H, mamH);
    PS(H, mamTrunk, T(0, -.15, .62, -blow * 1.3 + Math.sin(t * 1.6) * .15, 0, Math.sin(t * 1.1) * .15));
    if (blow > .05) for (let k = 0; k < 8; k++) { const u = (sn - .5) / .5; E.draw(snowPuffM, X(H, T(Math.sin(k * 2) * u * 1.5, -.2 + u * 1.5 + Math.cos(k) * .3, 1.5 + u * 3, 0, 0, 0, .25 + u * .2)), { ...OL, alpha: 1 - u * .8 }); }
  } };

Object.assign(CH, CH_DINO);
