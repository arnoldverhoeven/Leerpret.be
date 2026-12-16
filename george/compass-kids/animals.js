'use strict';
/* Compass Kids — the animal friends, rebuilt with proper animal shapes and a funny gimmick each.
   Every friend faces +Z, stands on y = 0 and is drawn with draw(W, t, act): t = time, act = 0..1 during a celebration (or -1). */

/* ---------- shape helpers ---------- */
const EL = (b, x, y, z, rx, ry, rz, col, aux = 6, ax = 0, ay = 0, az = 0) => b.add(G.sphere(20, 12), T(x, y, z, ax, ay, az, rx, ry, rz), col, aux);
// a tapered tube from point a to point c
const TUBE = (b, a, c, r0, r1, col, aux = 6, seg = 14) => { const d = V.sub(c, a), l = len(d); b.add(G.cyl(r0, r1, l, seg), basis(mix3(a, c, .5), d, [0, 0, 1]), col, aux); };
const CONE = (b, a, c, r, col, aux = 5, seg = 12) => TUBE(b, a, c, r, 0, col, aux, seg);
// big cartoon eyes looking forward (+z); iris colour optional
const EYES = (b, x, y, z, r = .11, iris = '#2a2440', lid = null) => {
  for (const s of [-1, 1]) {
    EL(b, s * x, y, z, r, r * 1.12, r * .8, '#ffffff', 5);
    EL(b, s * x, y + .005, z + r * .62, r * .62, r * .7, r * .3, iris, 5);
    EL(b, s * x, y + .005, z + r * .78, r * .34, r * .4, r * .2, '#121226', 5);
    EL(b, s * x + r * .22, y + r * .36, z + r * .86, r * .16, r * .16, r * .08, '#ffffff', 4);
    if (lid) EL(b, s * x, y + r * .42, z + .01, r * 1.06, r * .62, r * .86, lid, 6, -.35);
  }
};
const BLUSH = (b, x, y, z, r = .07) => { for (const s of [-1, 1]) EL(b, s * x, y, z, r, r * .6, r * .3, '#ff8fae', 6); };
const NOSTR = (b, x, y, z, r = .03) => { for (const s of [-1, 1]) EL(b, s * x, y, z, r, r, r * .6, '#3a2020', 6); };
const LEGQ = (b, x, y0, z, h, r, col, hoof) => { TUBE(b, [x, y0, z], [x, .12, z], r, r * .8, col); EL(b, x, .08, z + .02, r * 1.05, .1, r * 1.2, hoof || col, 6); };
const ftr = (t, period, dur, off = 0) => { const c = (t + off) % period; return c < dur ? c / dur : -1; }; // a little timed gimmick: 0..1 or -1
const bump = p => p < 0 ? 0 : Math.sin(Math.PI * p);
const PS = (W, m, M, o) => part(W, m, M, o);

/* ---------- shared props ---------- */
const friesCupM = mk(b => { b.add(G.cyl(.16, .26, .42, 14), T(0, .21, 0), '#e8332a', 6); b.add(G.cyl(.265, .265, .04, 14), T(0, .41, 0), '#ffffff', 6);
  for (let k = 0; k < 9; k++) { const a = k * 2.4, r = (k % 3) * .07; b.add(G.rbox(.05, .34, .05, .015), T(Math.cos(a) * r, .55 + (k % 4) * .03, Math.sin(a) * r, Math.sin(k) * .2, 0, Math.cos(k) * .2), '#ffd75a', 5); } });
const fryM = mk(b => b.add(G.rbox(.05, .26, .05, .015), T(0, 0, 0), '#ffd75a', 5));
const dropM2 = mk(b => EL(b, 0, 0, 0, 1, 1.3, 1, '#9fdcff', 5));
const puffM = mk(b => EL(b, 0, 0, 0, 1, 1, 1, '#f2e6c8', 3));
const zM = mk(b => { b.add(G.rbox(.5, .08, .06, .02), T(0, .2, 0), '#ffffff', 4); b.add(G.rbox(.5, .08, .06, .02), T(0, -.2, 0), '#ffffff', 4); b.add(G.rbox(.56, .08, .06, .02), T(0, 0, 0, 0, 0, -.62), '#ffffff', 4); });
const heartM = mk(b => { EL(b, -.13, .05, 0, .17, .17, .1, '#ff4a7a', 4); EL(b, .13, .05, 0, .17, .17, .1, '#ff4a7a', 4); b.add(G.cyl(.25, 0, .3, 4), T(0, -.12, 0, 0, Math.PI / 4, 0, 1, 1, .35), '#ff4a7a', 4); });
const noteM = mk(b => { EL(b, 0, 0, 0, .1, .08, .05, '#22223a', 5, 0, 0, .4); b.add(G.cyl(.018, .018, .32, 6), T(.08, .16, 0), '#22223a', 5); b.add(G.rbox(.14, .05, .03, .01), T(.14, .3, 0, 0, 0, -.4), '#22223a', 5); });

/* ===================== Pieter the Pigeon (Belgium): head-bobbing fries thief ===================== */
const pigBody = mk(b => {
  EL(b, 0, .78, -.02, .42, .44, .56, '#8f9bb8', 6, -.25);           // body
  EL(b, 0, .8, .2, .34, .38, .34, '#a3aec8', 6);                     // chest
  EL(b, 0, 1.08, .22, .29, .25, .26, '#5f9a8e', 6);                  // shiny green neck
  for (const s of [-1, 1]) {
    EL(b, s * .17, 1.06, .3, .13, .14, .1, '#9a6fb0', 6);           // purple shimmer
    EL(b, s * .36, .86, -.08, .13, .3, .5, '#7f8aa8', 6, -.25);      // wing
    for (const z of [-.12, -.32]) b.add(G.rbox(.04, .07, .22, .02), T(s * .48, .83 + z * .2, z, -.25, 0, 0), '#3d4256', 6); // wing bars
    TUBE(b, [s * .14, .48, .05], [s * .14, .08, .1], .045, .04, '#ff8a7a');
    for (const a of [-.45, 0, .45]) TUBE(b, [s * .14, .05, .1], [s * .14 + Math.sin(a) * .16, .03, .1 + Math.cos(a) * .16], .03, .022, '#ff8a7a');
  }
  EL(b, 0, .66, -.62, .2, .05, .32, '#6b7592', 6, .35); EL(b, 0, .56, -.86, .2, .045, .1, '#2a2e3e', 6, .35);   // tail with dark tip
});
const pigHead = mk(b => {
  EL(b, 0, 0, 0, .25, .25, .27, '#8f9bb8', 6);
  EYES(b, .12, .06, .17, .085, '#ff8a2a');
  CONE(b, [0, -.02, .22], [0, -.06, .42], .055, '#3a3a44');
  EL(b, 0, .02, .26, .05, .035, .05, '#f2f2f2', 6);                 // white cere
});
CH.belgium = { name: 'Pieter the Pigeon', snd: 'coo',
  greet: ['Coo-coo! Welcome to Antwerp! I\'m Pieter. I know EVERY square in this city.', 'Hello, explorer! Did you bring fries? Pigeons LOVE fries. Belgian fries are the best!'],
  good: ['Coo-rrect!', 'Frit-tastic!', 'Waffle-licious!', 'That\'s a ten out of ten, coo!'], bad: ['Coo-ps! Try again.', 'Hmm, not quite. Have another peck at it!'],
  draw(W, t, act) {
    const peck = ftr(t, 5.5, 1.1), bob = Math.sin(t * 7) * .07, hop = act >= 0 ? bump(act) * 1.6 : 0, fl = act >= 0 ? Math.sin(t * 40) * .9 : 0;
    const B = X(W, T(0, hop, 0, 0, act >= 0 ? TAU * act : 0, 0));
    PS(B, pigBody);
    const hx = peck >= 0 ? -.25 * bump(peck) : 0, hz = peck >= 0 ? .25 * bump(peck) : bob, hy = peck >= 0 ? -.55 * bump(peck) : 0;
    PS(B, pigHead, T(hx, 1.34 + hy, .26 + hz, peck >= 0 ? 1.1 * bump(peck) : Math.sin(t * 7) * .1, peck >= 0 ? -.5 * bump(peck) : Math.sin(t * .8) * .35, 0));
    if (act >= 0) for (const s of [-1, 1]) PS(B, pigWing, T(s * .38, .95, -.05, 0, 0, s * (.6 + fl)));
    PS(W, friesCupM, T(-.7, 0, .35, 0, .4, 0));
    if (peck >= .5) PS(B, fryM, T(-.25, 1.34 - .55 * bump(peck) - .02, .7, Math.PI / 2, 0, 0));        // Pieter steals a fry!
  } };
const pigWing = mk(b => EL(b, 0, -.05, 0, .1, .28, .4, '#7f8aa8', 6));

/* ===================== Coco the Rooster (France): crows in a beret, with a baguette ===================== */
const roostBody = mk(b => {
  EL(b, 0, .95, 0, .44, .48, .5, '#fff3dc', 6, -.2);
  EL(b, 0, 1.3, .22, .26, .3, .26, '#ffe2a8', 6);
  for (const s of [-1, 1]) { EL(b, s * .4, .98, -.05, .12, .3, .42, '#f2d79a', 6, -.2);
    TUBE(b, [s * .16, .62, .02], [s * .16, .07, .1], .05, .045, '#ffb02e'); for (const a of [-.5, 0, .5]) TUBE(b, [s * .16, .05, .1], [s * .16 + Math.sin(a) * .2, .03, .1 + Math.cos(a) * .2], .035, .025, '#ffb02e'); }
  // tail feathers in the colours of the French flag
  [['#2a4ab8', -.35], ['#ffffff', 0], ['#e8332a', .35]].forEach(([c, a], i) => b.add(G.torus(.42, .07, 0, Math.PI * .9, 14, 6), T(Math.sin(a) * .18, 1.05, -.5, 0, Math.PI / 2 + a * .4, 0, 1, 1, .7), c, 6));
  b.add(G.cyl(.09, .09, 1.15, 12), T(.5, .95, .1, 0, 0, Math.PI / 2 - .35), '#d9a24a', 8);
});
const roostHead = mk(b => {
  EL(b, 0, 0, 0, .23, .25, .24, '#fff3dc', 6);
  for (let k = 0; k < 4; k++) EL(b, 0, .24 + Math.sin(k * .9) * .04, -.12 + k * .09, .05, .1, .06, '#e8332a', 6);
  EYES(b, .1, .05, .15, .08, '#c87a1a');
  EL(b, 0, -.2, .17, .05, .1, .05, '#e8332a', 6);
  EL(b, 0, .2, -.04, .26, .06, .26, '#22223a', 6, -.15, 0, .25); EL(b, .04, .27, -.04, .04, .05, .04, '#22223a', 6);   // beret
});
const roostBeakT = mk(b => CONE(b, [0, 0, 0], [0, -.02, .17], .05, '#ffb02e'));
const roostBeakB = mk(b => CONE(b, [0, 0, 0], [0, .0, .13], .04, '#e89a1e'));
CH.france = { name: 'Coco the Rooster', snd: 'crow',
  greet: ['Cock-a-doodle-BONJOUR! I\'m Coco. Welcome to France!', 'Bonjour, mon ami! Want a bite of my baguette? It\'s only a little bit pecked.'],
  good: ['Magnifique!', 'Cock-a-doodle-YES!', 'Formidable!', 'Très bien!'], bad: ['Oh là là, not quite!', 'Non, non! Try again, mon ami.'],
  draw(W, t, act) {
    const crow = ftr(t, 7, 1.6, 2), c = bump(crow), y = act >= 0 ? bump(act) * 2 : 0;
    const B = X(W, T(0, y, 0, act >= 0 ? -TAU * ease(act) : 0, Math.sin(t * .6) * .25, 0));
    PS(B, roostBody);
    const H = X(B, T(0, 1.58, .3, -c * .9 + Math.sin(t * 3) * .05, 0, 0));
    PS(H, roostHead); PS(H, roostBeakT, T(0, -.02, .2, -c * .35)); PS(H, roostBeakB, T(0, -.06, .2, c * .5));
    if (crow >= .3 && crow < .9) for (let k = 0; k < 3; k++) { const p = ((crow - .3) * 3 + k / 3) % 1; PS(B, noteM, T(.3 + p * .8, 2.1 + p * 1, .3 + k * .1, 0, 0, Math.sin(p * 9) * .3, .9), { noShadow: true }); }
  } };

/* ===================== Pippo the Hedgehog (Italy): pizza-tossing chef ===================== */
const hedgeB = mk(b => {
  EL(b, 0, .62, 0, .5, .56, .5, '#e9c9a2', 6);
  EL(b, 0, .62, -.06, .56, .6, .5, '#7a5236', 3);
  for (let k = 0; k < 140; k++) { const n = V.norm(randDir()); if (n[2] > .25 || n[1] < -.45) continue; const p = [n[0] * .52, .62 + n[1] * .56, -.06 + n[2] * .48]; CONE(b, p, add(p, mul(V.norm(add(n, [0, .25, -.6])), .32)), .06, k % 3 ? '#5a3a24' : '#8a6040', 8, 5); }
  b.add(G.rbox(.7, .55, .1, .1), T(0, .5, .48), '#ffffff', 6); b.add(G.rbox(.72, .08, .11, .03), T(0, .78, .49), '#e8332a', 6);
  for (const s of [-1, 1]) EL(b, s * .22, .1, .22, .14, .1, .2, '#c89870', 6);
  TUBE(b, [-.42, .72, .15], [-.55, .45, .3], .1, .08, '#e9c9a2'); EL(b, -.55, .44, .31, .1, .1, .1, '#e9c9a2');
  TUBE(b, [.42, .78, .15], [.62, .98, .33], .1, .08, '#e9c9a2'); EL(b, .62, 1.0, .34, .1, .1, .1, '#e9c9a2');
});
const hedgeH = mk(b => {
  EL(b, 0, 0, 0, .3, .3, .3, '#e9c9a2', 6); CONE(b, [0, -.04, .2], [0, -.08, .5], .16, '#e9c9a2', 6); EL(b, 0, -.08, .5, .07, .06, .06, '#2a1a1a', 5);
  EYES(b, .12, .08, .22, .085); BLUSH(b, .2, -.06, .22, .06);
  for (const s of [-1, 1]) EL(b, s * .22, .2, -.02, .08, .1, .05, '#c89870', 6);
  b.add(G.cyl(.25, .27, .26, 16), T(0, .34, -.04), '#ffffff', 6); for (const [x, z] of [[0, 0], [.13, .1], [-.13, .1], [.11, -.12], [-.11, -.12]]) EL(b, x, .55, z - .04, .17, .14, .17, '#ffffff', 6);
  // a big Italian moustache
  for (const s of [-1, 1]) EL(b, s * .1, -.15, .44, .12, .04, .05, '#4a2a1a', 6, 0, 0, s * .35);
});
const pizzaPieM = mk(b => { b.add(G.cyl(.42, .42, .05, 24), T(), '#e8b860', 6); b.add(G.cyl(.36, .36, .06, 24), T(0, .01, 0), '#e8432a', 6);
  for (let k = 0; k < 7; k++) EL(b, Math.cos(k * 2.3) * .22, .045, Math.sin(k * 2.3) * .22, .05, .02, .05, k % 2 ? '#fff6d0' : '#9a2a2a', 6); for (let k = 0; k < 4; k++) EL(b, Math.cos(k * 1.7 + 1) * .12, .05, Math.sin(k * 1.7 + 1) * .12, .06, .015, .03, '#3a9a3a', 6); });
CH.italy = { name: 'Pippo the Hedgehog', snd: 'squeak',
  greet: ['Ciao! I\'m Pippo, the spikiest pizza chef in Italy!', 'Ciao, ciao! Watch me throw my pizza! ...and catch it. Usually.'],
  good: ['Perfetto!', 'Bravissimo!', 'Mamma mia, that\'s right!', 'Delizioso!'], bad: ['Ouch, not quite! Try again.', 'Almost! Another go?'],
  draw(W, t, act) {
    const toss = ftr(t, 4.5, 1.3), sp = act >= 0 ? TAU * 2 * ease(act) : 0, jig = Math.abs(Math.sin(t * 3)) * .04;
    const B = X(W, T(0, jig + (act >= 0 ? bump(act) * .6 : 0), 0, 0, sp + Math.sin(t * .5) * .2, 0));
    PS(B, hedgeB); PS(B, hedgeH, T(0, 1.32, .12, Math.sin(t * 2) * .06, Math.sin(t * .9) * .25, 0));
    const py = toss >= 0 ? bump(toss) * 1.5 : 0; PS(B, pizzaPieM, T(.62, 1.1 + py, .34, 0, t * (toss >= 0 ? 14 : 3), Math.sin(t * 2) * .1));
  } };

/* ===================== Kamal the Camel (Egypt): cool sunglasses, BIG sneezes ===================== */
const camelB = mk(b => {
  const C = '#d6a65a', D = '#b8863e';
  EL(b, 0, 1.55, -.05, .48, .5, .85, C, 6);                         // body
  EL(b, 0, 2.08, -.1, .42, .52, .48, C, 6); EL(b, 0, 2.5, -.1, .26, .2, .3, C, 6);      // hump
  EL(b, 0, 1.35, .1, .4, .3, .6, '#e2b870', 6);                     // belly
  for (const s of [-1, 1]) for (const z of [-.55, .55]) { TUBE(b, [s * .26, 1.3, z], [s * .26, .7, z + .03], .13, .1, C); TUBE(b, [s * .26, .7, z + .03], [s * .26, .12, z], .09, .08, C); EL(b, s * .26, .72, z + .04, .11, .1, .11, D); EL(b, s * .26, .07, z + .06, .14, .08, .17, '#8a6a4a'); }
  TUBE(b, [0, 1.75, .65], [0, 1.62, 1.05], .26, .2, C); EL(b, 0, 1.62, 1.05, .2, .2, .2, C); TUBE(b, [0, 1.62, 1.05], [0, 2.05, 1.38], .2, .16, C); EL(b, 0, 2.05, 1.38, .16, .16, .16, C); TUBE(b, [0, 2.05, 1.38], [0, 2.32, 1.48], .16, .15, C);   // U-shaped camel neck
  TUBE(b, [0, 1.6, -.85], [0, .95, -1.0], .05, .04, C); EL(b, 0, .9, -1.0, .07, .14, .07, '#6a4a2a', 3);           // tail
  for (const z of [-.55, .35]) { b.add(G.torus(.5, .05, Math.PI * .1, Math.PI * .9, 16, 6), T(0, 1.75, z, 0, Math.PI / 2, 0, 1, 1.25, 1), '#e8332a', 6); }
  for (const s of [-1, 1]) { b.add(G.rbox(.04, .5, .35, .03), T(s * .5, 1.65, -.1), '#2a6ad8', 6); for (let k = 0; k < 3; k++) EL(b, s * .52, 1.38, -.22 + k * .12, .03, .07, .03, '#ffd21f', 5); }
});
const camelH = mk(b => {
  const C = '#d6a65a';
  EL(b, 0, 0, 0, .24, .25, .3, C, 6); EL(b, 0, -.1, .3, .19, .16, .24, '#e8c487', 6); EL(b, 0, -.22, .36, .15, .06, .18, '#c99a5a', 6);   // head, muzzle, droopy lip
  NOSTR(b, .07, -.04, .52, .025);
  for (const s of [-1, 1]) EL(b, s * .2, .2, -.1, .05, .09, .04, C, 6, 0, 0, s * .5);
  // sunglasses
  for (const s of [-1, 1]) { b.add(G.cyl(.1, .1, .04, 16), T(s * .12, .08, .27, Math.PI / 2), '#22223a', 5); }
  b.add(G.rbox(.12, .03, .03, .01), T(0, .1, .28), '#22223a', 5); for (const s of [-1, 1]) b.add(G.rbox(.02, .03, .25, .01), T(s * .23, .1, .15), '#22223a', 5);
});
CH.egypt = { name: 'Kamal the Camel', snd: 'achoo', height: 3.2,
  greet: ['Ahlan! Welcome to Egypt! I\'m Kamal. Sorry if I sneeze, it\'s the sand... AH-CHOO!', 'Hello, traveller! Do you like my sunglasses? The desert sun is VERY bright.'],
  good: ['Ahlan wa sahlan, that\'s right!', 'Hump-tastic!', 'Pyramid-perfect!', 'Splendid!'], bad: ['AH-CHOO! Oops, try again.', 'Not quite! Sandy guess.'],
  draw(W, t, act) {
    const sn = act >= 0 ? act : ftr(t, 8, 1.4, 3), pre = sn >= 0 && sn < .55 ? sn / .55 : 0, blow = sn >= .55 ? (sn - .55) / .45 : -1;
    const B = X(W, T(blow >= 0 && blow < .3 ? -.15 : 0, 0, 0, 0, Math.sin(t * .4) * .15, 0));
    PS(B, camelB);
    const nod = pre ? -.55 * ease(pre) : blow >= 0 ? .7 * (1 - blow) : Math.sin(t * 1.4) * .06;
    PS(B, camelH, T(0, 2.5, 1.55, nod, Math.sin(t * .6) * .25, 0));
    if (blow >= 0) for (let k = 0; k < 7; k++) { const p = clamp(blow * 1.2 - k * .03, 0, 1); PS(B, puffM, T(Math.sin(k * 2.1) * .4 * p, 2.4 + Math.cos(k * 1.3) * .3 * p, 2.1 + p * 1.8, 0, 0, 0, .12 + p * .35), { alpha: 1 - p, noShadow: true }); }
  } };

/* ===================== Twiga the Giraffe (Kenya): licks her own ears ===================== */
const girB = mk(b => {
  const C = '#f2c262', S = '#b8682a';
  EL(b, 0, 2.35, -.05, .42, .45, .75, C, 6, .12);
  for (const s of [-1, 1]) for (const z of [-.5, .5]) { TUBE(b, [s * .24, 2.2, z], [s * .24, 1.1, z], .12, .09, C); TUBE(b, [s * .24, 1.1, z], [s * .24, .14, z], .08, .07, C); EL(b, s * .24, 1.12, z, .1, .1, .1, '#e8b050'); EL(b, s * .24, .08, z + .03, .1, .08, .12, '#5a3a2a'); }
  TUBE(b, [0, 2.6, .5], [0, 4.4, .95], .22, .14, C);
  for (let k = 0; k < 9; k++) b.add(G.rbox(.04, .14, .12, .03), T(0, 2.85 + k * .19, .36 + k * .05, -.24, 0, 0), '#a8582a', 6);      // mane
  for (let k = 0; k < 26; k++) { const n = V.norm(randDir()); if (n[1] < -.3) continue; EL(b, n[0] * .42, 2.35 + n[1] * .44, -.05 + n[2] * .73, .12, .12, .03, S, 6, Math.asin(clamp(n[1], -1, 1)) * -1, Math.atan2(n[0], n[2]), 0); }
  for (let k = 0; k < 7; k++) { const t = (k + .5) / 7, p = mix3([0, 2.6, .5], [0, 4.4, .95], t); for (const s of [-1, 1]) EL(b, s * (.2 - t * .06), p[1], p[2], .05, .08, .07, S, 6); }
  TUBE(b, [0, 2.45, -.75], [0, 1.6, -.9], .04, .03, C); EL(b, 0, 1.52, -.9, .07, .14, .07, '#3a2a1a', 3);
});
const girH = mk(b => {
  const C = '#f2c262';
  EL(b, 0, 0, 0, .22, .24, .3, C, 6); EL(b, 0, -.07, .3, .16, .15, .2, '#f8d890', 6); NOSTR(b, .06, -.02, .48, .022);
  EYES(b, .14, .07, .12, .08, '#5a3a1a', C);
  for (const s of [-1, 1]) { TUBE(b, [s * .09, .18, -.05], [s * .11, .42, -.1], .04, .035, C); EL(b, s * .11, .45, -.1, .06, .06, .06, '#5a3a2a', 6); EL(b, s * .26, .14, -.1, .05, .11, .04, C, 6, 0, 0, s * 1.1); }
});
const tongueM = mk(b => { TUBE(b, [0, 0, 0], [0, 0, .32], .045, .03, '#7a4a9a', 5); EL(b, 0, 0, .32, .04, .02, .05, '#7a4a9a', 5); });
CH.kenya = { name: 'Twiga the Giraffe', snd: 'squeak', height: 5,
  greet: ['Jambo! I\'m Twiga. That means giraffe in Swahili!', 'Jambo, jambo! My tongue is so long I can clean my own ears. Wanna see? ...no?'],
  good: ['Sawa sawa! That\'s right!', 'Head and shoulders above the rest!', 'Tall-ented!', 'Asante! Brilliant!'], bad: ['Hmm, not quite. Look again!', 'Almost! Try another one.'],
  draw(W, t, act) {
    const lick = ftr(t, 7, 1.8, 1), st = act >= 0 ? bump(act) : 0;
    const B = X(W, T(0, 0, 0, 0, Math.sin(t * .35) * .15, 0));
    PS(B, girB);
    const yaw = lick >= 0 ? .9 * bump(lick) : Math.sin(t * .7) * .3;
    const H = X(B, X(T(0, 4.55 + st * .5, 1.0, -.1 + Math.sin(t * 1.1) * .06 - st * .4, yaw, lick >= 0 ? -.4 * bump(lick) : 0), T(0, 0, 0, 0, 0, 0, 1.35)));
    PS(H, girH);
    if (lick >= .15 && lick < .85) PS(H, tongueM, T(.05, -.12, .45, 0, -1.6 * bump((lick - .15) / .7), 0));
  } };

/* ===================== Momo the Snow Monkey (Japan): chilling in a hot tub with a rubber duck ===================== */
const tubM = mk(b => { b.add(G.lathe([[.95, 0], [1.0, .65], [.9, .66], [.86, .06], [0, .06]], 24), T(), '#a8784a', 8); for (let k = 0; k < 3; k++) b.add(G.torus(.97 + k * .015, .035, 0, TAU, 24, 5), T(0, .12 + k * .25, 0, Math.PI / 2), '#5a3a2a', 6);
  b.add(G.cyl(.86, .86, .04, 24), T(0, .5, 0), '#8fd8f0', 5); });
const monkB = mk(b => { EL(b, 0, .62, 0, .4, .42, .36, '#c4b3a2', 3); for (const s of [-1, 1]) { TUBE(b, [s * .34, .85, .05], [s * .72, .72, .25], .1, .08, '#c4b3a2', 3); EL(b, s * .74, .72, .27, .08, .07, .09, '#e89a8a', 6); } });
const monkH = mk(b => { EL(b, 0, 0, 0, .34, .32, .32, '#c4b3a2', 3); EL(b, 0, -.03, .18, .25, .24, .2, '#ff8a8a', 6); EYES(b, .09, .04, .33, .065, '#4a2a1a');
  NOSTR(b, .03, -.07, .38, .018); b.add(G.torus(.06, .015, Math.PI * 1.15, Math.PI * 1.85, 10, 5), T(0, -.13, .37), '#6a2a2a', 6);
  for (const s of [-1, 1]) EL(b, s * .3, .02, .02, .07, .09, .05, '#ff8a8a', 6);
  b.add(G.rbox(.42, .1, .34, .06), T(0, .32, 0, 0, 0, .1), '#ffffff', 6); b.add(G.rbox(.44, .02, .1, .01), T(0, .37, 0, 0, 0, .1), '#ff5fa8', 6); });
const duckM2 = mk(b => { EL(b, 0, .1, 0, .16, .12, .2, '#ffd21f', 5); EL(b, 0, .26, .1, .1, .1, .1, '#ffd21f', 5); CONE(b, [0, .24, .18], [0, .23, .3], .04, '#ff7a2f'); for (const s of [-1, 1]) EL(b, s * .05, .29, .18, .02, .02, .02, '#151530', 5); });
const steamM = mk(b => EL(b, 0, 0, 0, 1, 1, 1, '#ffffff', 3));
CH.japan = { name: 'Momo the Snow Monkey', snd: 'squeak',
  greet: ['Konnichiwa! I\'m Momo. Ahhh... this hot spring is SO cosy. Want to join? Bring a towel!', 'Konnichiwa! This is my rubber duck, Mr. Quack. He is very shy.'],
  good: ['Sugoi! That\'s right!', 'Super-duper!', 'Toasty correct!', 'Banzai!'], bad: ['Ooh, not quite. Try again!', 'Almost! Take a deep breath and try again.'],
  draw(W, t, act) {
    const sp = ftr(t, 6, 1.2), jump = act >= 0 ? bump(act) * 1.4 : 0;
    PS(W, tubM);
    const B = X(W, T(0, jump + Math.sin(t * 1.5) * .02, 0, 0, Math.sin(t * .5) * .2 + (act >= 0 ? TAU * act : 0), 0));
    PS(B, monkB, T(0, -.05 + (sp >= 0 ? bump(sp) * .1 : 0), 0, 0, 0, 0));
    PS(B, monkH, T(0, 1.18 + (sp >= 0 ? bump(sp) * .1 : 0), .05, Math.sin(t * .8) * .08 - .1, Math.sin(t * .6) * .3, Math.sin(t * .4) * .12));
    const dx = Math.sin(t * .7) * .45, dz = Math.cos(t * .5) * .4 + .1; PS(W, duckM2, T(dx, .5 + Math.sin(t * 3) * .02, dz, 0, t * .7, Math.sin(t * 2) * .1));
    for (let k = 0; k < 4; k++) { const p = (t * .25 + k / 4) % 1; PS(W, steamM, T(Math.sin(k * 2 + t * .5) * .5, .7 + p * 1.6, Math.cos(k * 1.4) * .5, 0, 0, 0, .12 + p * .25), { alpha: .45 * (1 - p), noShadow: true }); }
    if (sp >= 0) for (let k = 0; k < 6; k++) { const p = sp; PS(W, dropM2, T(Math.sin(k) * (.4 + p * .5), .7 + Math.sin(Math.PI * p) * .9, Math.cos(k) * (.4 + p * .5) + .3, 0, 0, 0, .06), { noShadow: true }); }
  } };

/* ===================== Bao the Panda (China): munches bamboo... and falls asleep ===================== */
const pandB = mk(b => {
  const W_ = '#fafafa', K = '#22222a';
  EL(b, 0, .7, 0, .6, .62, .55, W_, 6);
  b.add(G.torus(.48, .2, 0, TAU, 24, 10), T(0, 1.02, 0, Math.PI / 2, 0, 0, 1.05, 1, .95), K, 6);
  for (const s of [-1, 1]) { TUBE(b, [s * .3, .32, .2], [s * .38, .18, .7], .22, .2, K); EL(b, s * .38, .2, .75, .2, .2, .12, K); EL(b, s * .38, .2, .86, .11, .11, .03, '#4a4a55', 6); }
});
const pandH = mk(b => {
  const K = '#22222a';
  EL(b, 0, 0, 0, .44, .4, .4, '#fafafa', 6);
  for (const s of [-1, 1]) { EL(b, s * .3, .32, -.04, .14, .14, .1, K); EL(b, s * .15, .04, .32, .1, .14, .07, K, 6, 0, 0, s * -.6); }
  EYES(b, .15, .06, .34, .055);
  EL(b, 0, -.12, .34, .15, .11, .12, '#ffffff', 6); EL(b, 0, -.06, .45, .06, .04, .04, K, 5);
});
const pandArm = mk(b => { TUBE(b, [0, 0, 0], [0, -.15, .42], .16, .14, '#22222a'); EL(b, 0, -.15, .44, .15, .14, .15, '#22222a'); });
const bambooStickM = mk(b => { for (let k = 0; k < 3; k++) { b.add(G.cyl(.06, .06, .4, 10), T(0, .2 + k * .42, 0), '#7ac84a', 5); b.add(G.cyl(.075, .075, .05, 10), T(0, .41 + k * .42, 0), '#5aa83a', 5); }
  for (const s of [-1, 1]) EL(b, s * .14, 1.2, 0, .14, .03, .05, '#4fb04a', 6, 0, 0, s * -.5); });
CH.china = { name: 'Bao the Panda', snd: 'brr',
  greet: ['Nǐ hǎo! I\'m Bao... *yawn*... welcome to China... zzz...', 'Nǐ hǎo! Oops, I fell asleep again. Bamboo makes me sleepy. Munch munch... zzz.'],
  good: ['Hǎo! Very good!', 'Bam-boo-tiful!', 'Panda-tastic!', 'Wow, that woke me up!'], bad: ['Zzz... oh! Not quite.', 'Hmm, try again!'],
  draw(W, t, act) {
    const cyc = t % 10, sleep = act < 0 && cyc > 5 ? Math.min(1, (cyc - 5) * 1.5) * (cyc > 9.4 ? (10 - cyc) / .6 : 1) : 0, wake = act >= 0 ? bump(act) : 0;
    const B = X(W, T(0, wake * .9, 0, sleep * .12, Math.sin(t * .4) * .15, sleep * .15));
    PS(B, pandB);
    const munch = sleep ? 0 : Math.max(0, Math.sin(t * 5)) * .08;
    PS(B, pandH, T(0, 1.42 - sleep * .1, .08, .1 + sleep * .55 - munch, 0, sleep * .25));
    for (const s of [-1, 1]) PS(B, pandArm, T(s * .5, 1.05, .1, sleep * .9 - (s > 0 ? .8 - munch * 3 : .3), 0, s * .3));
    PS(B, bambooStickM, T(.36, .7 - sleep * .4, .55 - sleep * .2, .2 + sleep * 1.1 - munch * 2, 0, .3));
    if (sleep > .5) for (let k = 0; k < 3; k++) { const p = (t * .4 + k / 3) % 1; PS(B, zM, T(.3 + p * .6, 1.9 + p * 1.2, .3, 0, 0, 0, .25 + p * .35), { alpha: 1 - p, noShadow: true }); }
  } };

/* ===================== Tara the Elephant (India): flappy ears and a trunk fountain ===================== */
const eleB = mk(b => {
  const C = '#a3a9b9';
  EL(b, 0, 1.45, 0, .72, .72, .95, C, 6);
  for (const s of [-1, 1]) for (const z of [-.55, .55]) { TUBE(b, [s * .38, 1.3, z], [s * .38, .2, z], .24, .22, C); EL(b, s * .38, .14, z + .02, .25, .14, .26, '#c8ccd6'); for (const a of [-.4, 0, .4]) EL(b, s * .38 + Math.sin(a) * .18, .12, z + .22, .05, .05, .03, '#f2f2f6', 6); }
  TUBE(b, [0, 1.6, -.9], [0, .95, -1.1], .05, .03, C); EL(b, 0, .9, -1.1, .06, .12, .06, '#5a5a6a', 3);
  // a colourful Indian blanket with tassels
  b.add(G.rbox(1.1, .1, 1.1, .05), T(0, 2.15, 0), '#ff5fa8', 6); b.add(G.rbox(1.14, .05, 1.14, .02), T(0, 2.12, 0), '#ffd21f', 5);
  for (const s of [-1, 1]) { b.add(G.rbox(.05, .55, 1.0, .03), T(s * .62, 1.85, 0), '#ff5fa8', 6); for (let k = 0; k < 5; k++) EL(b, s * .64, 1.55, -.4 + k * .2, .04, .06, .04, '#ffd21f', 5); }
});
const eleH = mk(b => {
  const C = '#a3a9b9';
  EL(b, 0, 0, 0, .5, .5, .48, C, 6); EYES(b, .25, .08, .36, .075, '#3a2a2a'); BLUSH(b, .3, -.08, .38);
  for (const s of [-1, 1]) CONE(b, [s * .2, -.28, .35], [s * .26, -.5, .7], .06, '#fffbea', 5);
  b.add(G.rbox(.3, .25, .05, .08), T(0, .32, .38, -.3), '#ffd21f', 5); EL(b, 0, .3, .42, .07, .07, .04, '#e8332a', 5);
});
const earL = mk(b => { EL(b, -.36, -.05, 0, .42, .52, .05, '#a3a9b9', 6); EL(b, -.34, -.05, .03, .32, .4, .03, '#e8b6c0', 6); });
const earR = mk(b => { EL(b, .36, -.05, 0, .42, .52, .05, '#a3a9b9', 6); EL(b, .34, -.05, .03, .32, .4, .03, '#e8b6c0', 6); });
const trunkM = mk(b => { const P = [[0, 0, 0], [0, -.22, .1], [0, -.45, .16], [0, -.68, .18], [0, -.86, .17], [0, -1.0, .23], [0, -1.06, .35], [0, -1.02, .46]];
  for (let k = 0; k < P.length - 1; k++) { const r = .19 - k * .016; TUBE(b, P[k], P[k + 1], r, r - .016, '#a3a9b9'); EL(b, ...P[k + 1], r - .01, r - .01, r - .01, '#a3a9b9'); if (k < 5) b.add(G.torus(r - .01, .012, 0, TAU, 14, 4), basis(mix3(P[k], P[k + 1], .5), V.sub(P[k + 1], P[k]), [1, 0, 0]), '#8a90a0', 6); }
  EL(b, 0, -1.0, .5, .07, .07, .03, '#5a5a6a', 6); });
CH.india = { name: 'Tara the Elephant', snd: 'trumpet', height: 3.2,
  greet: ['Namaste! I\'m Tara. Elephants never forget, so I\'ll remember you FOREVER!', 'Namaste! Hot day, isn\'t it? Want a little shower? *PFFFSHH*'],
  good: ['Bahut accha! Very good!', 'Trunk-tastic!', 'Ele-fantastic!', 'Wonderful!'], bad: ['Toot! Not quite.', 'Almost! Try again, friend.'],
  draw(W, t, act) {
    const spray = act >= 0 ? act : ftr(t, 7.5, 2, 1), up = spray >= 0 ? bump(Math.min(1, spray * 1.3)) : 0;
    const B = X(W, T(0, act >= 0 ? bump(act) * .4 : 0, 0, act >= 0 ? -.25 * bump(act) : 0, Math.sin(t * .4) * .15, 0));
    PS(B, eleB);
    const H = X(B, T(0, 1.9, .95, Math.sin(t * 1.2) * .05 - up * .2, Math.sin(t * .6) * .2, 0)); PS(H, eleH);
    const fl = Math.sin(t * 3.2) * .35 + .35; PS(H, earL, T(-.3, .05, 0, 0, -(.2 + fl * .8), 0)); PS(H, earR, T(.3, .05, 0, 0, .2 + fl * .8, 0));
    // the trunk curls up when she sprays
    PS(X(H, T(0, -.1, .42)), trunkM, T(0, 0, 0, -up * 2.3 + Math.sin(t * 1.6) * .12, 0, 0));
    if (spray >= .2) for (let k = 0; k < 14; k++) { const p = ((spray - .2) * 2 + k / 14) % 1, a = k * 2.4; PS(B, dropM2, T(Math.cos(a) * p * .8, 3.9 + Math.sin(Math.PI * p) * 1.4 - p * 1.6, 1.7 + Math.sin(a) * p * .8 + p * .4, 0, 0, 0, .07), { alpha: .85, noShadow: true }); }
  } };

/* ===================== Maple the Moose (Canada): antlers full of leaves ===================== */
const mooseB = mk(b => {
  const C = '#6e4529', D = '#4a2c18';
  EL(b, 0, 1.75, -.05, .55, .6, .85, C, 6); EL(b, 0, 2.0, .45, .5, .55, .45, D, 6);
  for (const s of [-1, 1]) for (const z of [-.55, .55]) { TUBE(b, [s * .3, 1.5, z], [s * .3, .8, z], .14, .1, C); TUBE(b, [s * .3, .8, z], [s * .3, .12, z], .08, .07, '#c8b08a'); EL(b, s * .3, .07, z + .04, .1, .08, .12, '#2a1a10'); }
  TUBE(b, [0, 2.0, .75], [0, 2.35, 1.05], .26, .22, D);
  // red and black lumberjack scarf
  b.add(G.torus(.3, .09, 0, TAU, 20, 8), T(0, 2.2, .9, Math.PI / 2 - .7), '#e8332a', 6); for (let k = 0; k < 6; k++) b.add(G.rbox(.05, .2, .2, .02), T(Math.cos(k) * .3, 2.2 + Math.sin(k) * .1, .9 + Math.sin(k) * .2, 0, k, 0), '#22222a', 6);
  b.add(G.rbox(.16, .5, .08, .03), T(.2, 1.95, 1.1, .3, 0, .2), '#e8332a', 6);
});
const mooseH = mk(b => {
  const C = '#6e4529';
  EL(b, 0, 0, 0, .3, .3, .32, C, 6); TUBE(b, [0, -.05, .2], [0, -.18, .62], .24, .2, C); EL(b, 0, -.2, .66, .22, .2, .18, '#8a5a3a', 6); NOSTR(b, .09, -.14, .82, .03);
  EL(b, 0, -.42, .15, .07, .16, .07, C, 6);                         // dewlap
  EYES(b, .16, .1, .2, .075, '#3a2010');
  for (const s of [-1, 1]) { EL(b, s * .26, .14, -.12, .06, .13, .05, C, 6, 0, 0, s * .8);
    TUBE(b, [s * .16, .24, -.08], [s * .42, .4, -.1], .06, .055, '#e0cfa8'); EL(b, s * .42, .4, -.1, .07, .07, .07, '#e0cfa8');
    const m = T(s * .7, .5, -.1, 0, 0, s * .45);     b.add(G.sphere(18, 10), X(m, T(0, 0, 0, 0, 0, 0, .38, .07, .27)), '#e0cfa8', 6);
    for (let k = 0; k < 5; k++) { const a = -.9 + k * .45, e = [Math.cos(a) * .36 * s, 0, Math.sin(a) * .26]; b.add(G.cyl(.05, 0, .26, 6), X(m, basis(add([e[0] * .9, .04, e[2] * .9], [0, .1, 0]), [e[0] * .4 * s * s, 1, e[2] * .5], [0, 0, 1])), '#e0cfa8', 6); } }
  // a red maple leaf stuck on the left antler
  b.add(starGeo(.17, .08, .03), T(-.62, .7, .05, -.4, .3, .5), '#e8332a', 5);
});
const leafM2 = mk(b => b.add(starGeo(.12, .06, .02), T(), '#e86a2a', 5));
CH.canada = { name: 'Maple the Moose', snd: 'moo', height: 3.3,
  greet: ['Hello, bonjour! I\'m Maple. Welcome to Canada, eh!', 'Hey there! Sorry about the leaves, my antlers catch EVERYTHING. Sorry! Sorry!'],
  good: ['Awesome, eh!', 'Moose-tastic!', 'Sweet as maple syrup!', 'Correct-o-moose!'], bad: ['Sorry, not quite!', 'Oops! Try again, eh.'],
  draw(W, t, act) {
    const shake = act >= 0 ? act : ftr(t, 7, 1.2, 4), sh = shake >= 0 ? Math.sin(shake * 40) * .3 * bump(shake) : 0;
    const B = X(W, T(0, act >= 0 ? bump(act) * .5 : 0, 0, 0, Math.sin(t * .35) * .15, 0));
    PS(B, mooseB); PS(B, mooseH, T(0, 2.55, 1.15, Math.sin(t * 1.1) * .06, Math.sin(t * .5) * .2 + sh * .3, sh));
    if (shake >= 0) for (let k = 0; k < 6; k++) { const p = clamp(shake * 1.3 - k * .08, 0, 1); PS(B, leafM2, T(Math.sin(k * 2.2) * (.4 + p * .8), 3.1 - p * 3, 1 + Math.cos(k * 1.7) * p * .6, p * 6 + k, p * 4, 0), { noShadow: true }); }
  } };

/* ===================== Ace the Eagle (USA): sunglasses and superhero poses ===================== */
const eagB = mk(b => {
  EL(b, 0, 1.0, 0, .48, .58, .48, '#5a3a24', 6, -.15); EL(b, 0, 1.0, .18, .34, .42, .3, '#6a4630', 6);
  for (const s of [-1, 1]) { TUBE(b, [s * .16, .55, .05], [s * .17, .12, .12], .08, .06, '#ffcf3a'); for (const a of [-.5, 0, .5]) CONE(b, [s * .17, .07, .14], [s * .17 + Math.sin(a) * .2, .02, .14 + Math.cos(a) * .2], .035, '#3a3a3a'); }
  EL(b, 0, .78, -.58, .28, .07, .3, '#ffffff', 6, .5);
});
const eagH = mk(b => { EL(b, 0, 0, 0, .3, .3, .3, '#ffffff', 6); EL(b, 0, -.2, .05, .3, .14, .28, '#ffffff', 6);
  b.add(G.torus(.13, .08, 0, Math.PI * .75, 12, 8), T(0, -.02, .32, 0, Math.PI / 2, Math.PI * .1, 1, 1, .8), '#ffcf3a', 5); CONE(b, [0, .04, .25], [0, -.02, .45], .1, '#ffcf3a');
  b.add(G.rbox(.5, .14, .06, .06), T(0, .08, .26), '#22223a', 5); b.add(G.rbox(.54, .03, .04, .01), T(0, .15, .27), '#c9a33a', 5);
  EL(b, 0, .18, .16, .25, .05, .12, '#ffffff', 6, -.4); });
const eagWing = mk(b => { EL(b, 0, -.35, 0, .1, .42, .32, '#4a2c18', 6); for (let k = 0; k < 5; k++) EL(b, 0, -.75 - k * .02, -.2 + k * .1, .05, .18, .08, '#3a2214', 6); });
CH.usa = { name: 'Ace the Eagle', snd: 'squawk',
  greet: ['Howdy! I\'m Ace. Super-eagle of the USA! *strikes a pose*', 'Hello there! These sunglasses? They make me fly 10% faster.'],
  good: ['Awesome!', 'Soaring high!', 'Totally right!', 'Eagle-eyed!'], bad: ['Whoops, not quite!', 'Try again, buddy!'],
  draw(W, t, act) {
    const pose = act >= 0 ? act : ftr(t, 6, 1.6, 2), p = bump(pose);
    const B = X(W, T(0, act >= 0 ? bump(act) * 2 : 0, 0, act >= 0 ? -TAU * ease(act) : 0, Math.sin(t * .5) * .2, 0));
    PS(B, eagB); PS(B, eagH, T(0, 1.68 + p * .1, .1, -p * .3, Math.sin(t * .8) * .3 * (1 - p), 0));
    for (const s of [-1, 1]) PS(B, eagWing, T(s * .45, 1.4, -.05, 0, 0, s * (.25 + p * 2.0 + (act >= 0 ? Math.sin(t * 30) * .3 : 0))));
  } };

/* ===================== Axel the Axolotl (Mexico): maracas in a sombrero ===================== */
const axB = mk(b => { const C = '#ffb6cc';
  EL(b, 0, .42, -.15, .36, .3, .55, C, 5); TUBE(b, [0, .45, -.6], [0, .5, -1.2], .2, .02, C, 5); EL(b, 0, .5, -.85, .03, .22, .35, '#ff9ab8', 5);
  for (const s of [-1, 1]) for (const z of [.1, -.45]) { TUBE(b, [s * .3, .35, z], [s * .45, .08, z + .08], .08, .06, C, 5); for (const a of [-.4, 0, .4]) EL(b, s * .45 + Math.sin(a) * .08, .05, z + .14 + Math.cos(a) * .04, .035, .025, .05, C, 5); } });
const axH = mk(b => { const C = '#ffb6cc';
  EL(b, 0, 0, 0, .44, .32, .36, C, 5); EYES(b, .24, .1, .22, .08); b.add(G.torus(.2, .025, Math.PI * 1.15, Math.PI * 1.85, 14, 6), T(0, -.04, .34), '#c84a6a', 6); BLUSH(b, .3, -.06, .28);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = -.6 + k * .6, base = [s * .38, .12 + k * -.02, -.05]; const tip = [s * (.72 + Math.cos(a) * .05), .12 + Math.sin(a) * .35, -.12]; TUBE(b, base, tip, .05, .02, '#ff5f8a', 5); for (let j = 1; j < 4; j++) EL(b, ...mix3(base, tip, j / 4), .05, .05, .05, '#ff7fa2', 3); }
  // sombrero
  b.add(G.cyl(.62, .62, .05, 28), T(0, .3, 0), '#f2c84a', 8); b.add(G.cyl(.26, .2, .32, 20), T(0, .46, 0), '#f2c84a', 8); b.add(G.torus(.62, .04, 0, TAU, 28, 6), T(0, .31, 0, Math.PI / 2), '#e8332a', 5); b.add(G.torus(.25, .04, 0, TAU, 20, 6), T(0, .36, 0, Math.PI / 2), '#2fbf4a', 5); });
const maracaShakeM = mk(b => { b.add(G.cyl(.025, .025, .3, 6), T(0, .15, 0), '#8a5a2a', 6); EL(b, 0, .38, 0, .11, .14, .11, '#e8332a', 5); EL(b, 0, .38, 0, .115, .03, .115, '#ffd21f', 5); });
CH.mexico = { name: 'Axel the Axolotl', snd: 'blub',
  greet: ['¡Hola! I\'m Axel the axolotl. I always smile! *shake shake*', '¡Hola, amigo! Welcome to Mexico! Can you dance? I can! *maracas*'],
  good: ['¡Muy bien!', '¡Fantástico!', 'Smile-tastic!', '¡Olé!'], bad: ['Oops, not quite. Smile and try again!', '¡Casi! Almost!'],
  draw(W, t, act) {
    const dance = Math.sin(t * 6), sp = act >= 0 ? TAU * ease(act) : 0;
    const B = X(W, T(dance * .05, Math.abs(dance) * .05 + (act >= 0 ? bump(act) * .5 : 0), 0, 0, sp + Math.sin(t * .7) * .25, dance * .05));
    PS(B, axB); PS(B, axH, T(0, .8, .45, Math.sin(t * 3) * .06, 0, dance * .1));
    for (const s of [-1, 1]) PS(B, maracaShakeM, T(s * .45, .65, .45, -.3 + Math.sin(t * 12 + s) * .35, 0, s * .4));
  } };

/* ===================== Kiki the Hummingbird (Colombia): never sits still ===================== */
const humB = mk(b => { EL(b, 0, 0, 0, .2, .22, .34, '#1fc89a', 5, -.4); EL(b, 0, -.04, .16, .15, .14, .12, '#e8233a', 5); EL(b, 0, -.2, -.36, .08, .03, .22, '#178a6a', 5, .6); });
const humH = mk(b => { EL(b, 0, 0, 0, .14, .14, .14, '#1fc89a', 5); EYES(b, .07, .03, .1, .05); TUBE(b, [0, -.02, .12], [0, -.06, .52], .02, .008, '#2a2a2a', 5); });
const humWing = mk(b => EL(b, .3, 0, 0, .3, .02, .1, '#bff7e8', 5));
const flowerM = mk(b => { b.add(G.cyl(.04, .04, 1.4, 6), T(0, .7, 0), '#3a9a3a', 6); for (let k = 0; k < 5; k++) EL(b, Math.cos(k * 1.26) * .15, 1.45, Math.sin(k * 1.26) * .15, .12, .04, .12, '#ff5fa8', 6); EL(b, 0, 1.47, 0, .07, .07, .07, '#ffd21f', 5); });
CH.colombia = { name: 'Kiki the Hummingbird', snd: 'squeak', height: 2.5,
  greet: ['¡Hola! I\'m Kiki! Bzzzz! Colombia has more kinds of birds than anywhere!', '¡Hola! Bzz! Sorry, can\'t stop! My wings flap 50 times a SECOND!'],
  good: ['¡Chévere!', 'Bzz-tastic!', 'Super fast and super right!', '¡Excelente!'], bad: ['Bzz! Not quite.', 'Try again! Zoom zoom!'],
  draw(W, t, act) {
    PS(W, flowerM, T(.9, 0, .2));
    const sip = ftr(t, 5, 1.6), dart = Math.sin(t * 2.3) * .35, loop = act >= 0 ? act : -1;
    let M = sip >= 0 ? T(lerp(dart, .55, bump(sip)), 1.55 + Math.sin(t * 9) * .03, lerp(0, .2, bump(sip)), 0, lerp(0, 1.4, bump(sip)), 0) : T(dart, 1.6 + Math.sin(t * 1.7) * .2, Math.cos(t * 1.9) * .2, 0, Math.cos(t * 2.3) * .5, 0);
    if (loop >= 0) M = X(M, X(T(0, .8, 0, -TAU * loop), T(0, -.8, 0)));
    const B = X(W, M); PS(B, humB); PS(B, humH, T(0, .2, .2, .2, 0, 0));
    for (const s of [-1, 1]) PS(B, humWing, T(s * .12, .1, 0, 0, s > 0 ? 0 : Math.PI, Math.sin(t * 70) * .9), { ...OL, alpha: .55 });
  } };

/* ===================== Lola the Llama (Peru): poncho, woolly hat... and a sneaky spit ===================== */
const llB = mk(b => { const C = '#fbf4e8', F = '#efe4d0';
  EL(b, 0, 1.4, 0, .45, .48, .7, C, 3); for (let k = 0; k < 10; k++) EL(b, Math.sin(k * 2) * .35, 1.6 + Math.cos(k * 1.3) * .2, -.5 + k * .11, .18, .18, .18, F, 3);
  for (const s of [-1, 1]) for (const z of [-.45, .45]) { TUBE(b, [s * .23, 1.2, z], [s * .23, .12, z], .11, .07, C, 3); EL(b, s * .23, .07, z + .04, .08, .07, .11, '#5a4a3a'); }
  TUBE(b, [0, 1.6, .55], [0, 2.75, .7], .2, .16, C, 3); EL(b, 0, 1.45, -.72, .12, .15, .12, C, 3);
  // poncho in the colours of the Andes
  b.add(G.rbox(1.0, .12, 1.0, .05), T(0, 1.9, -.05), '#e8332a', 6); ['#ffd21f', '#38b6ff', '#4fdc6a', '#ff5fa8'].forEach((c, k) => { for (const s of [-1, 1]) b.add(G.rbox(.04, .5, .96, .02), T(s * (.5 + k * .005), 1.6 - k * .02, -.05), c, 6); });
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) EL(b, s * .52, 1.3, -.4 + k * .2, .03, .06, .03, '#ffd21f', 5); });
const llH = mk(b => { const C = '#fbf4e8';
  EL(b, 0, 0, 0, .22, .24, .26, C, 3); EL(b, 0, -.08, .24, .15, .14, .17, '#f2e6d4', 6); NOSTR(b, .05, -.04, .4, .02); b.add(G.rbox(.03, .07, .02, .01), T(0, -.14, .4), '#8a6a5a', 6);
  EYES(b, .12, .06, .16, .075, '#3a2a2a', '#f2e6d4');
  for (const s of [-1, 1]) { TUBE(b, [s * .12, .2, -.06], [s * .2, .5, -.08], .06, .03, C, 3); EL(b, s * .2, .56, -.08, .04, .06, .04, '#ff5fa8', 5); }
  // chullo hat with ear flaps and a pompom
  b.add(G.lathe([[.27, 0], [.25, .14], [.15, .26], [0, .32]], 18), T(0, .12, -.02), '#38b6ff', 6); b.add(G.torus(.26, .03, 0, TAU, 18, 5), T(0, .16, -.02, Math.PI / 2), '#ffd21f', 5);
  for (const s of [-1, 1]) { b.add(G.rbox(.04, .24, .12, .03), T(s * .25, .02, -.02), '#e8332a', 6); TUBE(b, [s * .25, -.1, -.02], [s * .25, -.32, 0], .015, .015, '#ffd21f', 5); EL(b, s * .25, -.34, 0, .04, .04, .04, '#ffd21f', 3); }
  EL(b, 0, .46, -.02, .07, .07, .07, '#ff5fa8', 3); });
CH.peru = { name: 'Lola the Llama', snd: 'hic', height: 3.2,
  greet: ['¡Hola! Allillanchu! I\'m Lola the llama. Welcome to the mountains of Peru!', 'Hello! Don\'t make me laugh... when llamas laugh, we SPIT! Pfft! Oops.'],
  good: ['Llama-zing!', '¡Excelente!', 'No pro-blama!', 'Fluff-tastic!'], bad: ['Not quite, llama think...', 'Try again!'],
  draw(W, t, act) {
    const spit = ftr(t, 8, 1.4, 5), sp = bump(spit), hop = act >= 0 ? bump(act) * 1.2 : 0;
    const B = X(W, T(0, hop, 0, 0, Math.sin(t * .4) * .15, 0));
    PS(B, llB); PS(B, llH, T(0, 2.92, .72, spit >= 0 ? (spit < .4 ? -.4 * spit / .4 : .3 * (1 - spit)) : Math.sin(t * 1.2) * .06, Math.sin(t * .6) * .3 * (1 - sp), 0));
    if (spit >= .4) { const p = (spit - .4) / .6; PS(B, dropM2, T(0, 2.86 + Math.sin(Math.PI * p) * .6 - p * 1.2, 1.15 + p * 2.2, 0, 0, 0, .08), { noShadow: true }); }
  } };

/* ===================== Tuca the Toucan (Brazil): balances a mango on his beak ===================== */
const tucB = mk(b => { EL(b, 0, 1.0, 0, .4, .55, .4, '#1e1e26', 6, -.1); EL(b, 0, 1.2, .2, .26, .28, .2, '#ffffff', 6); EL(b, 0, 1.02, .26, .18, .14, .1, '#ffd21f', 6);
  for (const s of [-1, 1]) { EL(b, s * .36, 1.0, -.05, .12, .36, .3, '#15151c', 6, -.1); TUBE(b, [s * .14, .5, .02], [s * .15, .1, .12], .05, .045, '#38b6ff'); for (const a of [-.5, .5]) CONE(b, [s * .15, .07, .12], [s * .15 + Math.sin(a) * .16, .02, .12 + Math.cos(a) * .16], .03, '#38b6ff'); }
  EL(b, 0, .66, -.5, .2, .06, .34, '#15151c', 6, .6); EL(b, 0, .72, -.3, .14, .08, .14, '#e8233a', 6); });
const tucH = mk(b => { EL(b, 0, 0, 0, .27, .28, .28, '#1e1e26', 6); for (const s of [-1, 1]) EL(b, s * .17, .06, .12, .09, .1, .05, '#38b6ff', 6, 0, s * .5, 0); EYES(b, .18, .06, .16, .06, '#3a2a10');
  b.add(G.lathe([[0, 0], [.2, .04], [.23, .3], [.2, .6], [.13, .85], [.05, 1.0], [0, 1.04]], 18), T(0, -.04, .2, Math.PI / 2 - .12, 0, 0, .8, 1, 1), '#ffb21a', 5);
  b.add(G.lathe([[0, 0], [.205, .04], [.235, .2], [0, .2]], 18), T(0, -.04, .21, Math.PI / 2 - .12, 0, 0, .81, 1, 1.02), '#7ad03a', 5);
  b.add(G.lathe([[.21, 0], [.2, .3], [0, .3]], 18), T(0, -.04 - Math.sin(.12) * .45, .2 + .45, Math.PI / 2 - .12, 0, 0, .82, 1, 1.02), '#ff6a1a', 5);
  CONE(b, [0, -.15, 1.08], [0, -.2, 1.26], .06, '#1e1e26', 5); b.add(G.rbox(.012, .02, .95, .01), T(0, -.1, .7, -.12), '#e8233a', 5); });
const mangoM = mk(b => { EL(b, 0, 0, 0, .16, .2, .16, '#ffb02e', 5, 0, 0, .4); EL(b, .05, .05, .06, .08, .1, .05, '#e8432a', 5); TUBE(b, [0, .18, 0], [.04, .26, 0], .015, .01, '#5a3a1a', 6); EL(b, .08, .26, 0, .07, .02, .04, '#3a9a3a', 6); });
CH.brazil = { name: 'Tuca the Toucan', snd: 'squawk',
  greet: ['Olá! I\'m Tuca! Look at my beak! It\'s bigger than my head! I can balance a mango on it!', 'Olá, amigo! Welcome to the rainforest of Brazil! Watch this trick!'],
  good: ['Muito bem!', 'Beak-tastic!', 'Que legal!', 'Fantástico!'], bad: ['Ops, not quite!', 'Try again, amigo!'],
  draw(W, t, act) {
    const flip = ftr(t, 4, 1.1), fy = bump(flip) * 1.2, wob = Math.sin(t * 2.2) * .08;
    const B = X(W, T(0, act >= 0 ? bump(act) * 1.8 : 0, 0, act >= 0 ? -TAU * ease(act) : 0, 1.05 + Math.sin(t * .5) * .15, wob * .3));
    PS(B, tucB); const H = X(B, T(0, 1.6, .2, -.15 - (flip >= 0 ? .4 * bump(flip) : 0) + wob, -.45 + Math.sin(t * .7) * .2, wob)); PS(H, tucH);
    if (act < 0) PS(H, mangoM, T(0, .36 + fy, .62, 0, flip >= 0 ? TAU * flip * 2 : 0, flip >= 0 ? TAU * flip : 0));
  } };

/* ===================== Skip the Kangaroo (Australia): with a baby joey in the pouch ===================== */
const kanB = mk(b => { const C = '#c98252', L = '#ebc29a';
  EL(b, 0, 1.05, -.05, .44, .62, .4, C, 6, -.1); EL(b, 0, .95, .22, .3, .42, .16, L, 6);
  EL(b, 0, .72, .28, .3, .2, .12, '#d89a6a', 6);                       // pouch
  for (const s of [-1, 1]) { EL(b, s * .3, .42, -.08, .2, .34, .32, C, 6); TUBE(b, [s * .3, .15, -.1], [s * .3, .06, .55], .09, .07, '#a86a3a'); EL(b, s * .3, .05, .55, .09, .05, .12, '#7a4a2a'); }
  TUBE(b, [0, .55, -.35], [0, .08, -1.25], .2, .05, C);
});
const kanH = mk(b => { const C = '#c98252';
  EL(b, 0, 0, 0, .24, .25, .26, C, 6); TUBE(b, [0, -.05, .14], [0, -.1, .42], .15, .1, C); EL(b, 0, -.1, .43, .06, .05, .05, '#2a1a1a', 5);
  EYES(b, .12, .07, .16, .08, '#3a2010'); BLUSH(b, .17, -.06, .2, .05);
  for (const s of [-1, 1]) { TUBE(b, [s * .12, .18, -.05], [s * .22, .62, -.12], .08, .03, C); EL(b, s * .18, .42, -.06, .03, .14, .02, '#ffb0a0', 6, 0, 0, s * -.2); } });
const kanArm = mk(b => { TUBE(b, [0, 0, 0], [0, -.25, .2], .07, .05, '#c98252'); EL(b, 0, -.27, .22, .08, .07, .08, '#e8332a'); });          // boxing gloves!
const joeyM = mk(b => { EL(b, 0, 0, 0, .14, .14, .14, '#d8956a', 6); EYES(b, .06, .03, .1, .045, '#3a2010'); for (const s of [-1, 1]) TUBE(b, [s * .06, .1, -.02], [s * .1, .3, -.04], .04, .015, '#d8956a'); EL(b, 0, -.02, .14, .03, .025, .025, '#2a1a1a', 5); });
CH.australia = { name: 'Skip the Kangaroo', snd: 'boing',
  greet: ['G\'day, mate! I\'m Skip. I can\'t stop hopping! And this little one is Joey. Say hi, Joey!', 'G\'day! Welcome down under! Want to see my boxing gloves? Pow pow!'],
  good: ['Ripper!', 'Bonzer, mate!', 'Hop-tastic!', 'Fair dinkum, that\'s right!'], bad: ['Crikey, not quite!', 'Have another go, mate!'],
  draw(W, t, act) {
    const hop = act >= 0 ? bump(act) * 2.4 : Math.max(0, Math.sin(t * 2.6)) * .35, peek = ftr(t, 5, 2.2, 1), box = ftr(t, 9, 1.2, 6);
    const B = X(W, T(0, hop, 0, -hop * .06, Math.sin(t * .5) * .2, 0));
    PS(B, kanB); PS(B, kanH, T(0, 1.82, .14, Math.sin(t * 2.6) * .05, Math.sin(t * .7) * .3, 0));
    for (const s of [-1, 1]) { const punch = box >= 0 && (s > 0 ? box < .5 : box >= .5) ? bump((box % .5) * 2) : 0; PS(B, kanArm, T(s * .26, 1.32, .25 + punch * .35, -punch * .9, 0, 0)); }
    const jy = peek >= 0 ? bump(peek) * .22 : 0; if (jy > .02) PS(B, joeyM, T(0, .72 + jy, .32, 0, Math.sin(t * 3) * .5, 0));
  } };

/* ===================== Kiri the Kiwi (New Zealand): really, REALLY wants to fly ===================== */
const kiwB = mk(b => { EL(b, 0, .62, 0, .5, .48, .56, '#8a6a46', 3); for (let k = 0; k < 18; k++) { const n = V.norm(randDir()); if (n[1] < -.2) continue; CONE(b, [n[0] * .45, .62 + n[1] * .43, n[2] * .5], [n[0] * .52, .62 + n[1] * .48 + .02, n[2] * .58 - .08], .07, '#7a5a3a', 3, 5); }
  for (const s of [-1, 1]) { TUBE(b, [s * .18, .25, .05], [s * .2, .06, .14], .06, .05, '#e8c88a'); for (const a of [-.5, 0, .5]) TUBE(b, [s * .2, .04, .14], [s * .2 + Math.sin(a) * .15, .02, .14 + Math.cos(a) * .15], .025, .02, '#e8c88a'); } });
const kiwH = mk(b => { EL(b, 0, 0, 0, .23, .22, .23, '#8a6a46', 3); EYES(b, .1, .05, .17, .055); TUBE(b, [0, -.03, .18], [0, -.38, .8], .04, .015, '#e8c88a', 5);
  // tiny aviator cap with goggles: Kiri is READY to fly
  EL(b, 0, .12, -.02, .25, .14, .25, '#8a4a2a', 6); for (const s of [-1, 1]) { b.add(G.torus(.06, .02, 0, TAU, 12, 5), T(s * .08, .2, .16, -.4), '#c9d2e8', 5); EL(b, s * .08, .2, .16, .05, .05, .02, '#8fe0ff', 4, -.4); } });
const kiwWing = mk(b => EL(b, 0, -.06, 0, .03, .1, .07, '#8a6a46', 3));
CH.newzealand = { name: 'Kiri the Kiwi', snd: 'squeak',
  greet: ['Kia ora! I\'m Kiri. I\'m a kiwi bird. Kiwis can\'t fly... but today I\'m going to try AGAIN!', 'Kia ora! That means hello in Māori. Watch me fly! ...any second now.'],
  good: ['Sweet as!', 'Choice!', 'Kiwi-tastic!', 'Ka pai! Well done!'], bad: ['Not quite! Try again.', 'Almost there!'],
  draw(W, t, act) {
    const tr = act >= 0 ? act : ftr(t, 5.5, 2, 1), up = tr >= 0 ? (tr < .7 ? Math.min(.35, tr * .9) + Math.sin(tr * 60) * .03 : .35 * (1 - (tr - .7) / .3)) : 0, flop = tr >= .85 ? (tr - .85) / .15 : 0;
    const B = X(W, T(0, up, 0, flop * .2, .9 + Math.sin(t * .6) * .2, 0, 1 + flop * .15, 1 - flop * .2, 1 + flop * .15));
    PS(B, kiwB); PS(B, kiwH, T(0, 1.05, .32, .3 + Math.sin(t * 2) * .08 - (tr >= 0 ? .3 : 0), -.45 + Math.sin(t * .9) * .25, 0));
    if (tr >= 0 && tr < .8) for (const s of [-1, 1]) PS(B, kiwWing, T(s * .5, .78, .05, 0, 0, s * (.8 + Math.sin(t * 60) * .7)));
  } };

/* the penguin keeps her ice cream (she was already the most normal-looking one) */
CH.antarctica = { ...CH.penny, name: 'Penny the Penguin', greet: ['Brrr-ello! I\'m Penny, the ice-cream chef of the South Pole!', 'Welcome to Antarctica! I sell ice cream here. Business is... slow. Brrr.'] };
