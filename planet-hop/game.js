'use strict';
/* Planet Hop: Space Math Adventure — fly a little rocket through a real 3D galaxy.
   Everything the player sees is in English. */
const $ = s => document.querySelector(s);
const cv = $('#c');
if (!E.init(cv)) { document.body.innerHTML = '<p style="color:#fff;padding:30px;font:20px sans-serif">Sorry! This device can\'t show 3D graphics (WebGL2).</p>'; throw new Error('no webgl2'); }
E.resize(); addEventListener('resize', () => E.resize());

/* ---------- helpers ---------- */
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(V.sub(a, b)), mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rnd = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261212);
const pick = a => a[Math.floor(Math.random() * a.length)];
const R_ = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const randDir = () => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
const X = (a, b) => M4.mul(a, b);
// matrix whose local Y points along n and local Z towards hint
function basis(p, n, hint, s = 1) {
  const y = V.norm(n); let x = V.cross(y, hint || [0, 0, 1]); if (len(x) < 1e-3) x = V.cross(y, [1, 0, 0]); x = V.norm(x); const z = V.cross(x, y);
  return new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]);
}
const mk = f => { const b = new Build(); f(b); return b.mesh(); };
const OL = { lijn: .03, lijnKl: [.05, .06, .17] };
const part = (W, mesh, local, o = OL) => E.draw(mesh, local ? X(W, local) : W, o);
const fwd = (y, p) => [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)];

/* ---------- shapes ---------- */
function starGeo(Ro = 1, ri = .45, d = .28) {
  const p = [], n = [], i = [], pts = [];
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + Math.PI / 2, q = k % 2 ? ri : Ro; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
  for (const s of [1, -1]) { const b = p.length / 3; p.push(0, 0, d * s); n.push(0, 0, s);
    for (const [x, y] of pts) { p.push(x, y, 0); const l = Math.hypot(x, y); n.push(x / l * .6, y / l * .6, s * .8); }
    for (let k = 0; k < 10; k++) i.push(b, b + 1 + k, b + 1 + (k + 1) % 10); }
  return { p, n, i };
}
function rockGeo(seed) {
  const g = G.sphere(16, 10);
  for (let j = 0; j < g.p.length; j += 3) { const [x, y, z] = [g.p[j], g.p[j + 1], g.p[j + 2]];
    const k = 1 + .26 * Math.sin(x * 3.1 + seed) * Math.sin(y * 2.7 + seed * 2) + .16 * Math.sin(z * 4.3 + seed * 3) + .08 * Math.sin((x + y) * 7 + seed);
    g.p[j] = x * k; g.p[j + 1] = y * k * .82; g.p[j + 2] = z * k; }
  return g;
}

/* ---------- the rocket and Captain Blip ---------- */
const rocketM = mk(b => {
  b.add(G.lathe([[0, -1.2], [.5, -1.2], [.68, -.85], [.74, -.2], [.7, .5], [.53, 1.0], [0, 1.0]], 28), T(), '#f3f4fa', 5);
  b.add(G.lathe([[.55, .98], [.43, 1.22], [.22, 1.46], [0, 1.6]], 28), T(), '#ff4a3a', 5);
  b.add(G.torus(.72, .07, 0, TAU, 28, 8), T(0, -.78, 0, Math.PI / 2), '#ff4a3a', 5);
  b.add(G.torus(.75, .05, 0, TAU, 28, 8), T(0, .05, 0, Math.PI / 2), '#ffd21f', 5);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; b.add(G.rbox(.09, .95, .62, .04), T(Math.sin(a) * .82, -.92, Math.cos(a) * .82, 0, a, 0), '#ff4a3a', 5); }
  b.add(G.cyl(.42, .56, .32, 20), T(0, -1.34, 0), '#4a5070', 5);
  b.add(G.torus(.42, .06, 0, TAU, 24, 8), T(0, .3, -.6, .12), '#ffd21f', 5);
  for (const y of [-.35, .7]) b.add(G.sphere(12, 8), T(0, y, .7, 0, 0, 0, .12, .12, .06), '#38d6ff', 5);
});
const glassM = mk(b => b.add(G.sphere(22, 14), T(0, .3, -.58, 0, 0, 0, .44, .44, .32), '#bfe9ff', 5));
const flameM = mk(b => { b.add(G.lathe([[0, 0], [.42, -.02], [.34, -.5], [0, -1.5]], 16), T(), '#ff7a1f', 4); b.add(G.lathe([[0, .02], [.26, 0], [.2, -.4], [0, -1.0]], 16), T(0, .01, 0), '#fff07a', 4); });
const blipHead = mk(b => {
  b.add(G.sphere(24, 16), T(0, .5, 0, 0, 0, 0, .5, .48, .5), '#6fe06a', 6);
  b.add(G.sphere(20, 14), T(0, .6, .3, 0, 0, 0, .3, .3, .24), '#ffffff', 5);
  b.add(G.sphere(14, 9), T(0, .61, .5, 0, 0, 0, .13, .13, .08), '#151530', 5);
  b.add(G.sphere(8, 6), T(.06, .68, .56, 0, 0, 0, .045), '#ffffff', 4);
  b.add(G.torus(.15, .03, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .4, .44), '#1a3a1a', 6);
  for (const s of [-1, 1]) b.add(G.sphere(10, 6), T(s * .3, .42, .34, 0, 0, 0, .08, .05, .04), '#ff8fb3', 6);
});
const blipBody = mk(b => {
  b.add(G.capsule(.26, .3, 14), T(0, -.38, 0), '#6fe06a', 6);
  b.add(G.sphere(14, 9), T(0, -.42, .16, 0, 0, 0, .18, .2, .12), '#b7f5a8', 6);
  for (const s of [-1, 1]) { b.add(G.cyl(.07, .07, .3, 8), T(s * .13, -.78, 0), '#4fb84a', 6); b.add(G.sphere(12, 8), T(s * .13, -.92, .06, 0, 0, 0, .12, .07, .16), '#ff7a2f', 5);
    b.add(G.capsule(.06, .28, 8), T(s * .33, -.36, 0, 0, 0, s * .5), '#6fe06a', 6); }
});
const blipAnt = mk(b => { b.add(G.cyl(.025, .025, .45, 8), T(0, .22, 0), '#4fb84a', 6); b.add(G.sphere(12, 8), T(0, .48, 0, 0, 0, 0, .09), '#ff4a3a', 5); });
function drawBlip(W, t, wob = 0, body = false) {
  if (body) part(W, blipBody);
  part(W, blipHead);
  part(W, blipAnt, T(0, .92, 0, Math.sin(t * 7) * (.15 + wob), 0, Math.sin(t * 5.3) * (.2 + wob)));
}

/* ---------- residents with silly gimmicks ---------- */
const sph = (b, x, y, z, sx, col, aux = 6, sy = sx, sz = sx) => b.add(G.sphere(16, 10), T(x, y, z, 0, 0, 0, sx, sy, sz), col, aux);
const eyes = (b, x, y, z, r = .12) => { for (const s of [-1, 1]) { sph(b, s * x, y, z, r, '#ffffff', 5); sph(b, s * x, y + .01, z + r * .8, r * .5, '#151530', 5); sph(b, s * x + .03, y + r * .45, z + r * 1.1, r * .18, '#ffffff', 4); } };

// Moolinda the Moo-nicorn — does a backflip over the moon
const mooBody = mk(b => {
  b.add(G.capsule(.5, .9, 18), T(0, .95, 0, Math.PI / 2), '#ffffff', 6);
  [[.4, 1.05, .2, .14, .26, .3], [-.42, .95, -.25, .14, .28, .32], [.15, 1.42, -.3, .3, .12, .28], [-.25, 1.38, .35, .25, .12, .22], [.38, .88, -.5, .13, .22, .2]].forEach(([x, y, z, a, c, d]) => sph(b, x, y, z, a, '#2a2440', 6, c, d));
  for (const [x, z] of [[.28, .45], [-.28, .45], [.28, -.45], [-.28, -.45]]) { b.add(G.cyl(.12, .12, .55, 12), T(x, .35, z), '#ffffff', 6); b.add(G.cyl(.135, .135, .13, 12), T(x, .07, z), '#4a3a55', 6); }
  sph(b, 0, .55, -.1, .18, '#ff9cc8', 6, .13, .2);
});
const mooHead = mk(b => {
  sph(b, 0, .15, .15, .42, '#ffffff', 6, .4, .42);
  sph(b, 0, 0, .48, .33, '#ff9cc8', 6, .25, .22);
  for (const s of [-1, 1]) { sph(b, s * .1, .02, .69, .05, '#7a2a4a', 6, .06, .03); sph(b, s * .43, .32, .1, .2, '#ffffff', 6, .08, .13); }
  eyes(b, .18, .3, .45, .12);
  b.add(G.cyl(.1, .075, .17, 14), T(0, .58, .2, .3), '#ff4a6a', 5);
  b.add(G.cyl(.075, .045, .17, 14), T(0, .74, .25, .3), '#ffd21f', 5);
  b.add(G.cyl(.045, .0, .22, 14), T(0, .92, .31, .3), '#38b6ff', 5);
  b.add(G.rbox(.24, .1, .16, .02), T(.18, -.16, .6, 0, .4, .2), '#ffd34d', 5);
});
const mooTail = mk(b => { b.add(G.cyl(.035, .035, .55, 8), T(0, -.27, 0), '#ffffff', 6); sph(b, 0, -.58, 0, .09, '#2a2440', 6, .14, .09); });

// Grandma Gloop — a jelly granny who wobbles when she giggles
const gloopM = mk(b => {
  b.add(G.lathe([[0, 0], [.78, .04], [.88, .35], [.8, .8], [.6, 1.15], [.32, 1.38], [0, 1.45]], 28), T(), '#86e35a', 5);
  b.add(G.torus(.8, .13, 0, TAU, 28, 8), T(0, .5, 0, Math.PI / 2), '#b46bff', 6);
  eyes(b, .22, 1.02, .6, .15);
  for (const s of [-1, 1]) { b.add(G.torus(.19, .028, 0, TAU, 20, 6), T(s * .22, 1.02, .76), '#ffcf3a', 5); sph(b, s * .44, .84, .56, .1, '#ff8fb3', 6, .06, .05); }
  b.add(G.cyl(.02, .02, .08, 6), T(0, 1.03, .78, 0, 0, Math.PI / 2), '#ffcf3a', 5);
  b.add(G.torus(.17, .035, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .86, .72), '#2a5a1a', 6);
  b.add(G.cyl(.025, .025, .9, 8), T(-.12, .55, .97, 0, 0, .7), '#ffcf3a', 5); b.add(G.cyl(.025, .025, .9, 8), T(.12, .55, .97, 0, 0, -.7), '#ffcf3a', 5);
  for (let k = 0; k < 4; k++) b.add(G.rbox(.44, .09, .07, .03), T(0, .18 + k * .09, .95), k % 2 ? '#ff5fa8' : '#ffd21f', 6);
});
const cherryM = mk(b => { sph(b, 0, .15, 0, .18, '#e8202a', 5); b.add(G.cyl(.02, .015, .3, 6), T(.05, .42, 0, 0, 0, -.3), '#3a7a1a', 6); });

// Disco Dave — a robot with a disco-ball head who can't stop dancing
const daveBody = mk(b => {
  for (const s of [-1, 1]) { b.add(G.cyl(.11, .13, .6, 12), T(s * .22, .42, 0), '#c9d2e8', 5); b.add(G.rbox(.3, .2, .42, .06), T(s * .22, .1, .06), '#ffffff', 5); }
  b.add(G.rbox(.85, .75, .52, .12), T(0, 1.05, 0), '#7d5cff', 5);
  b.add(G.rbox(.88, .1, .55, .04), T(0, .72, 0), '#ffd21f', 5);
  b.add(G.rbox(.5, .3, .04, .03), T(0, 1.08, .27), '#1a1440', 5);
  b.add(G.cyl(.12, .14, .18, 12), T(0, 1.5, 0), '#c9d2e8', 5);
});
const daveHead = mk(b => {
  sph(b, 0, 0, 0, .45, '#d7deea', 5);
  const cols = ['#ffffff', '#9fe6ff', '#ffb3e6', '#fff3a0', '#c0c8d8'];
  for (let k = 0; k < 90; k++) { const n = randDir(); if (n[2] > .5 && Math.abs(n[1]) < .35) continue; b.add(G.rbox(.09, .02, .09, .01, 1), basis(mul(n, .45), n, [0, 1, 0]), cols[k % 5], 5); }
  b.add(G.rbox(.58, .15, .1, .04), T(0, .06, .42), '#151530', 5);
  b.add(G.torus(.13, .03, Math.PI * 1.1, Math.PI * 1.9, 12, 6), T(0, -.17, .41), '#151530', 5);
});
const daveArm = mk(b => { b.add(G.cyl(.08, .08, .55, 10), T(0, -.3, 0), '#c9d2e8', 5); sph(b, 0, -.62, 0, .12, '#ffffff', 5); });
const dotM = mk(b => sph(b, 0, 0, 0, 1, '#ffffff', 4));

// Professor Fizz — a soda can scientist who burps giant bubbles
const fizzBody = mk(b => {
  b.add(G.cyl(.45, .45, 1.1, 28), T(0, .72, 0), '#e8332a', 5);
  b.add(G.cyl(.455, .455, .26, 28), T(0, .8, 0), '#ffffff', 5);
  b.add(G.cyl(.4, .38, .1, 28), T(0, 1.31, 0), '#c9d2e8', 5);
  b.add(G.torus(.08, .02, 0, TAU, 12, 6), T(.12, 1.37, 0, Math.PI / 2), '#c9d2e8', 5);
  b.add(G.cyl(.43, .4, .08, 28), T(0, .13, 0), '#c9d2e8', 5);
  eyes(b, .18, 1.0, .4, .12);
  for (const s of [-1, 1]) { b.add(G.cyl(.07, .07, .14, 8), T(s * .2, .05, 0), '#3a3a55', 5); b.add(G.torus(.15, .045, 0, TAU, 18, 6), T(s * .18, 1.0, .47), '#3a3a55', 5);
    b.add(G.capsule(.055, .2, 8), T(s * .13, .78, .47, 0, 0, s * 1.25), '#6a3a1a', 6); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, rr = k % 3 ? .28 : .12; sph(b, Math.cos(a) * rr, 1.45 + (k % 4) * .06, Math.sin(a) * rr, .1 + .05 * (k % 3), '#dff7ff', 5); }
});
const fizzArm = mk(b => { b.add(G.cyl(.065, .065, .5, 8), T(0, -.26, 0), '#e8332a', 5); sph(b, 0, -.55, 0, .12, '#ffffff', 5); });
const bubbleM = mk(b => sph(b, 0, 0, 0, 1, '#c8f2ff', 5));

// Hiccup Harry — a little dragon whose hiccups come out as fire
const harryBody = mk(b => {
  sph(b, 0, .72, 0, .62, '#ff8a2a', 6, .66, .58);
  sph(b, 0, .65, .32, .44, '#ffd36b', 6, .5, .3);
  for (const s of [-1, 1]) { sph(b, s * .3, .12, .18, .18, '#ff8a2a', 6, .12, .24); sph(b, s * .55, .75, .2, .13, '#ff8a2a', 6, .2, .13); }
  b.add(G.cyl(.18, .02, .75, 12), T(0, .42, -.72, -1.2), '#ff8a2a', 6);
  b.add(G.cyl(.12, 0, .22, 4), T(0, .28, -1.08, -1.6), '#9b5cff', 6);
  for (let k = 0; k < 4; k++) { const a = .5 + k * .38; b.add(G.cyl(.09, 0, .2, 4), T(0, .72 + .7 * Math.cos(a), -.62 * Math.sin(a), -a), '#9b5cff', 6); }
  sph(b, 0, 1.45, .1, .46, '#ff8a2a', 6, .42, .44);
  sph(b, 0, 1.33, .5, .3, '#ffa452', 6, .22, .28);
  for (const s of [-1, 1]) { sph(b, s * .1, 1.38, .77, .05, '#7a2a1a', 6); b.add(G.cyl(.07, 0, .26, 10), T(s * .22, 1.9, 0, -.3, 0, s * -.35), '#fff3a0', 5); }
  eyes(b, .18, 1.62, .4, .14);
});
const wingM = mk(b => { b.add(G.rbox(.6, .38, .05, .1), T(.32, .1, 0, 0, 0, .3), '#9b5cff', 6); b.add(G.rbox(.4, .22, .06, .08), T(.45, .32, 0, 0, 0, .6), '#b88aff', 6); });
const fireM = mk(b => sph(b, 0, 0, 0, 1, '#ffb02e', 4));

const CH = {
  moo: { name: 'Moolinda the Moo-nicorn', snd: 'moo',
    greet: ['Moo-hoo! Welcome to Cheese Moon! Want some cheese? It\'s VERY old.', 'Hello, space cadet! I\'m Moolinda. Solve a sum and I\'ll do a flip!'],
    good: ['MOO-gical!', 'Udderly brilliant!', 'Holy cow, you\'re good!', 'That deserves a backflip!'],
    bad: ['Moo-oops! Try another one.', 'Hmm, not quite. Moo-ve to another answer!'],
    draw(W, t, act) {
      let y = 0, flip = 0; if (act >= 0) { y = Math.sin(Math.PI * act) * 2.6; flip = -TAU * ease(act); }
      const B = X(W, X(T(0, 1 + y, 0, flip), T(0, -1, 0)));
      part(B, mooBody); part(B, mooHead, T(0, 1.25, .85, Math.sin(t * 2) * .08 + Math.sin(t * 9) * .02, Math.sin(t * .7) * .3, 0));
      part(B, mooTail, T(0, 1.15, -.95, -.6 + Math.sin(t * 4) * .15, 0, Math.sin(t * 6) * .5));
    } },
  gloop: { name: 'Grandma Gloop', snd: 'boing',
    greet: ['Oh my jiggly jelly, a visitor! Sit down, dearie. Let\'s do some sums.', 'Hello sweetie! I\'m knitting a scarf for a comet. Help me count?'],
    good: ['Ooh, that tickles! Correct!', 'Wibbly-wobbly WONDERFUL!', 'You clever little cherry!', 'Jiggle-tastic!'],
    bad: ['Oh dear, not quite, dearie.', 'Close! Have another wobble at it.'],
    draw(W, t, act) {
      const a = act >= 0 ? .24 * Math.sin(act * 42) * (1 - act) : .035 * Math.sin(t * 5), j = act >= 0 ? Math.sin(Math.PI * act) * .7 : 0;
      const B = X(W, T(0, j, 0, 0, Math.sin(t * .6) * .2, 0, 1 + a, 1 - a * 1.3, 1 + a));
      part(B, gloopM); part(B, cherryM, T(0, 1.42 + Math.max(0, -a) * 2, 0, 0, 0, Math.sin(t * 3) * .2));
    } },
  dave: { name: 'Disco Dave', snd: 'disco',
    greet: ['Groovy, baby! Welcome to Disco Planet!', 'Can you feel the beat? It goes 2, 4, 6, 8!'],
    good: ['GROOVY!', 'Far out, space cadet!', 'You\'ve got the math moves!', 'Boogie time!'],
    bad: ['Whoops, wrong step! Try again.', 'Not quite, but nice moves!'],
    draw(W, t, act) {
      const sp = act >= 0 ? TAU * 2 * ease(act) : 0, beat = Math.sin(t * 6);
      const B = X(W, T(0, Math.abs(beat) * .08, 0, 0, Math.sin(t * 3) * .25 + sp, beat * .06));
      part(B, daveBody); part(B, daveHead, T(0, 1.95, 0, 0, t * 1.5, 0));
      const up = Math.floor(t / 1.2) % 2;
      for (const s of [-1, 1]) { const r = act >= 0 ? s * (2.6 + Math.sin(act * 30) * .4) : ((s > 0) === !!up ? s * 2.7 : s * .3 + beat * .1 * s); part(B, daveArm, T(s * .5, 1.32, 0, 0, 0, r)); }
      for (let k = 0; k < 3; k++) { const h = (t * 2 + k * .33) % 1; E.draw(dotM, X(B, T(-.15 + k * .15, 1.08, .3, 0, 0, 0, .05)), { tint: [1, .3 + .7 * h, 1 - h], noShadow: true }); }
    } },
  fizz: { name: 'Professor Fizz', snd: 'burp',
    greet: ['Fizz-tastic! A visitor! I\'m Professor Fizz. Let\'s do science! I mean... math!', 'Welcome to Fizz Planet! Mind the bubbles!'],
    good: ['*BURP* ...pardon me! Correct!', 'Fizz-bang-brilliant!', 'Eureka! You got it!', 'Bubbly good!'],
    bad: ['Hmm, that went a bit flat. Try again!', 'Not quite! Shake it up and try again.'],
    draw(W, t, act) {
      const j = act >= 0 && act < .15 ? Math.sin(act / .15 * Math.PI) * .18 : 0;
      const B = X(W, T(0, j, 0, act >= 0 && act < .25 ? -.18 : 0, Math.sin(t * .8) * .2, 0));
      part(B, fizzBody);
      for (const s of [-1, 1]) part(B, fizzArm, T(s * .5, .98, 0, 0, 0, s * (.35 + (s > 0 ? Math.sin(t * 2) * .3 + .4 : 0))));
      for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1; E.draw(bubbleM, X(B, T(Math.sin(k * 2 + t) * .25, 1.65 + ph * 1.4, 0, 0, 0, 0, .07 * (1 - ph) + .03)), { alpha: .5, noShadow: true }); }
      if (act >= 0 && act < .85) { const p = act / .85; E.draw(bubbleM, X(B, T(0, .78 + p * 2.4, .6 + p * .3, 0, 0, 0, .15 + p * .6)), { alpha: .32, noShadow: true }); }
    } },
  harry: { name: 'Hiccup Harry', snd: 'hic',
    greet: ['Hi! I\'m Harry. I\'m a dragon! *hic* Sorry. I always have the hiccups.', 'Welcome to Volcano Planet! *hic* Don\'t stand in front of me!'],
    good: ['*HIC!* ...that was a happy hiccup!', 'Hot stuff! Correct!', 'Roar-some!', 'Fire-tastic!'],
    bad: ['Oops! *hic* Try again.', 'Not quite! *hic* You can do it!'],
    draw(W, t, act) {
      const mini = act < 0 && (t % 4.5) < .35, k = act >= 0 ? act : (t % 4.5) / .35;
      const j = (act >= 0 && act < .3) ? Math.sin(act / .3 * Math.PI) * .45 : mini ? Math.sin(k * Math.PI) * .18 : 0;
      const br = 1 + Math.sin(t * 2.4) * .03;
      const B = X(W, T(0, j, 0, 0, Math.sin(t * .5) * .25, 0, br, 1 / br, br));
      part(B, harryBody);
      for (const s of [-1, 1]) part(B, wingM, T(s * .38, 1.0, -.38, 0, s > 0 ? -.6 : Math.PI + .6, Math.sin(t * (act >= 0 ? 22 : 7)) * .35));
      if (act >= 0 && act < .9) { const p = act / .9; for (let i = 0; i < 5; i++) { const q = clamp(p * 1.3 - i * .08, 0, 1); if (q <= 0) continue; const z = .8 + q * (1.8 + i * .4);
        E.draw(fireM, X(B, T(Math.sin(i * 2.3) * .2 * q, 1.35 + q * .5, z, 0, 0, 0, .15 + q * .45)), { alpha: 1 - q, tint: i % 2 ? [1, .55, .2] : [1, 1, .6], noShadow: true }); } }
      if (mini) E.draw(fireM, X(B, T(0, 1.5 + k * .4, .9 + k * .4, 0, 0, 0, .12 + k * .15)), { alpha: .6 * (1 - k), tint: [.5, .5, .55], noShadow: true });
    } }
};

/* ---------- space sheep, stars and rocks ---------- */
const sheepM = mk(b => {
  for (const [x, y, z, r] of [[0, 0, 0, .5], [.35, .15, .1, .36], [-.35, .15, .1, .36], [0, .35, 0, .38], [.2, -.2, -.25, .35], [-.2, -.2, -.25, .35], [0, .1, -.4, .36], [0, -.25, .2, .33]]) sph(b, x, y, z, r, '#fbfbff', 3);
  sph(b, 0, .05, .55, .24, '#2a2440', 6, .27, .27);
  for (const s of [-1, 1]) { sph(b, s * .11, .12, .75, .08, '#ffffff', 5); sph(b, s * .11, .12, .81, .04, '#151530', 5); sph(b, s * .27, .18, .5, .13, '#2a2440', 6, .05, .07);
    for (const z of [.25, -.25]) b.add(G.cyl(.06, .06, .3, 8), T(s * .2, -.55, z), '#2a2440', 6); }
});
const helmM = mk(b => sph(b, 0, 0, .08, 1, '#cdeeff', 5));
const starM = mk(b => b.add(starGeo(1, .45, .28), T(), '#ffd21f', 5));
const rockMs = [0, 1, 2].map(k => mk(b => b.add(rockGeo(k * 1.7 + .4), T(), ['#8a7a6a', '#76708a', '#9a7a5a'][k], 8)));
const sunM = mk(b => sph(b, 0, 0, 0, 1, '#fff2b0', 4));

/* ---------- planets ---------- */
const SUN = V.norm([.45, .8, .4]);
const PL = [
  { id: 'cheese', name: 'Cheese Moon', pos: [0, 0, 0], r: 14, free: true, who: 'moo' },
  { id: 'jelly', name: 'Jelly Planet', pos: [190, 35, -230], r: 18, free: true, who: 'gloop' },
  { id: 'disco', name: 'Disco Planet', pos: [-270, -30, -200], r: 20, free: false, who: 'dave' },
  { id: 'fizz', name: 'Fizz Planet', pos: [-110, 70, -440], r: 16, free: false, who: 'fizz' },
  { id: 'volcano', name: 'Volcano Planet', pos: [240, -45, -500], r: 22, free: false, who: 'harry' }
];
const CHAR_N = V.norm([-.24, 1, .1]), BLIP_N = V.norm([-.1, 1, .3]);
const onS = (n, r, off) => basis(mul(n, r + off), n, [0, 0, 1]);
const surfDirs = (count, cap = .95) => { const o = []; while (o.length < count) { const n = randDir(); if (n[1] < cap && V.dot(n, CHAR_N) < .985 && V.dot(n, BLIP_N) < .985 && V.dot(n, V.norm([0, 1, .5])) < .955) o.push(n); } return o; };
function pad(b, r) {
  b.add(G.cyl(3, 3.3, .5, 32), T(0, r + .02, 0), '#58628a', 5);
  b.add(G.torus(2.5, .12, 0, TAU, 32, 6), T(0, r + .28, 0, Math.PI / 2), '#ffd21f', 4);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; sph(b, Math.cos(a) * 2.95, r + .3, Math.sin(a) * 2.95, .13, '#38d6ff', 4); }
}
for (const p of PL) {
  const r = p.r; p.extra = [];
  p.mesh = mk(b => {
    pad(b, r);
    if (p.id === 'cheese') {
      b.add(G.sphere(72, 44), T(0, 0, 0, 0, 0, 0, r), '#ffd34d', 8);
      for (const n of surfDirs(30)) { const s = 1 + rnd() * 2.4;
        b.add(G.disc(24), X(onS(n, r, .02), T(0, 0, 0, 0, 0, 0, s * 1.2, 1, s * 1.2)), '#ffe58a', 8);
        b.add(G.disc(24), X(onS(n, r, .04), T(0, 0, 0, 0, 0, 0, s, 1, s)), '#d99a26', 8); }
    } else if (p.id === 'jelly') {
      b.add(G.sphere(72, 44), T(0, 0, 0, 0, 0, 0, r), '#ff5fa8', 5);
      for (const n of surfDirs(10)) { b.add(G.sphere(16, 10), X(onS(n, r, .9), T(0, 0, 0, 0, 0, 0, 1.1)), '#e8202a', 5); b.add(G.cyl(.1, .08, 1.6, 6), X(onS(n, r, 2.4), T(0, 0, 0, 0, 0, .3)), '#3a7a1a', 6); }
      for (const n of surfDirs(12)) b.add(G.lathe([[0, 0], [1.1, .05], [1.0, .5], [.7, .8], [.8, 1.0], [.45, 1.35], [.5, 1.5], [0, 2.0]], 18), X(onS(n, r, -.1), T(0, 0, 0, 0, rnd() * 3, 0, .9)), '#fff6fa', 6);
      const cols = ['#ffd21f', '#38d6ff', '#4fdc6a', '#ffffff', '#7d5cff', '#ff7a2f'];
      for (const n of surfDirs(110)) b.add(G.capsule(.12, .5, 6), X(onS(n, r, .1), X(T(0, 0, 0, 0, rnd() * TAU, 0), T(0, 0, 0, Math.PI / 2))), cols[Math.floor(rnd() * 6)], 5);
    } else if (p.id === 'disco') {
      b.add(G.sphere(72, 44), T(0, 0, 0, 0, 0, 0, r), '#2a1670', 5);
      const cols = ['#ff5fa8', '#38d6ff', '#ffd21f', '#7d5cff', '#4fdc6a', '#ff7a2f'];
      for (const n of surfDirs(320)) b.add(G.rbox(1.0, .14, 1.0, .05, 1), onS(n, r, .02), cols[Math.floor(rnd() * 6)], 5);
    } else if (p.id === 'fizz') {
      b.add(G.sphere(72, 44), T(0, 0, 0, 0, 0, 0, r), '#3fd8c8', 8);
      for (const n of surfDirs(5)) { const lean = rnd() * .5 - .25; for (let k = 0; k < 6; k++) b.add(G.cyl(.45, .45, 1.5, 14), X(onS(n, r, -1 + k * 1.5 + .75), T(0, 0, 0, lean)), k % 2 ? '#ff4a3a' : '#ffffff', 5); }
      for (const n of surfDirs(9)) b.add(G.rbox(2.2, 2.2, 2.2, .35, 2), X(onS(n, r, .7), T(0, 0, 0, rnd(), rnd() * 3, rnd())), '#e8fbff', 5);
      for (const n of surfDirs(2)) { b.add(G.cyl(2.6, 2.6, .45, 28), X(onS(n, r, .3), T(0, 0, 0, .25)), '#ffd21f', 5); b.add(G.cyl(2.25, 2.25, .5, 28), X(onS(n, r, .32), T(0, 0, 0, .25)), '#fff3a0', 5); }
      for (const n of surfDirs(16)) p.extra.push({ n, ph: rnd() });
    } else {
      b.add(G.sphere(72, 44), T(0, 0, 0, 0, 0, 0, r), '#6a2c24', 8);
      for (const n of surfDirs(7)) { b.add(G.cyl(3.4, 1.1, 3.8, 22), onS(n, r, 1.6), '#4a221c', 8); b.add(G.disc(20), X(onS(n, r, 3.52), T(0, 0, 0, 0, 0, 0, 1.05)), '#ff6a1a', 4); p.extra.push({ n, ph: rnd() }); }
      for (const n of surfDirs(12)) { const s = 1.2 + rnd() * 1.6; b.add(G.disc(20), X(onS(n, r, .04), T(0, 0, 0, 0, 0, 0, s, 1, s * .7)), '#ff7a1f', 4); }
    }
  });
  if (p.id === 'jelly') p.shell = mk(b => sph(b, 0, 0, 0, r * 1.05, '#ffc2df', 5));
  if (p.id === 'disco') p.ring = mk(b => { const cols = ['#ff5fa8', '#38d6ff', '#ffd21f', '#4fdc6a']; for (let k = 0; k < 36; k++) b.add(G.torus(r * 1.8, .55, k / 36 * TAU, (k + 1) / 36 * TAU, 3, 8), T(0, 0, 0, Math.PI / 2), cols[k % 4], 4); });
  p.padPos = add(p.pos, [0, r + .25, 0]);
  p.charPos = add(p.pos, mul(CHAR_N, r + .02));
  p.blipPos = add(p.pos, mul(BLIP_N, r + .02));
}

/* ---------- collectables and obstacles ---------- */
const STARS = [], SHEEP = [], ROCKS = [];
const bez = (a, c, b, u) => mix3(mix3(a, c, u), mix3(c, b, u), u);
PL.slice(1).forEach((q, qi) => {
  const a = PL[0].pos, b = q.pos, mid = mix3(a, b, .5), side = V.norm(V.cross(V.sub(b, a), [0, 1, 0]));
  const c = add(add(mid, mul(side, (qi % 2 ? -1 : 1) * 45)), [0, 25, 0]);
  for (let k = 3; k <= 13; k++) STARS.push({ p: bez(a, c, b, k / 16), got: 0 });
  for (const u of [.35, .7]) SHEEP.push({ id: SHEEP.length, p: add(bez(a, c, b, u), add(mul(side, (rnd() - .5) * 40), [0, (rnd() - .5) * 20, 0])), ph: rnd() * TAU });
});
for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; STARS.push({ p: add(PL[1].pos, [Math.cos(a) * 34, Math.sin(a * 2) * 4, Math.sin(a) * 34]), got: 0 }); }
SHEEP.push({ id: 8, p: [60, 40, 90], ph: 1 }, { id: 9, p: [-160, 90, -330], ph: 2 });
for (let k = 0; k < 46; k++) { const a = rnd() * TAU, d = 68 + rnd() * 40;
  ROCKS.push({ p: [Math.cos(a) * d, (rnd() - .5) * 26, Math.sin(a) * d], s: 1.6 + rnd() * 2.8, m: rockMs[k % 3], ax: [rnd() * TAU, rnd() * TAU], sp: (rnd() - .5) * .8 }); }
const DUST = Array.from({ length: 110 }, () => [rnd() * 90 - 45, rnd() * 60 - 30, rnd() * 90 - 45]);

/* ---------- saved progress ---------- */
const KEY = 'planethop-v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || { stars: 0, sheep: [], fuel: 100, visited: {} };
S.visited.cheese = 1;
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- sound (tiny synth, no files) ---------- */
let AC = null;
function tone(f0, f1, dur, type = 'sine', vol = .15, delay = 0, vib = 0) {
  if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .05);
}
const SND = {
  star() { tone(880, 1320, .12, 'sine', .12); tone(1320, 1760, .15, 'sine', .1, .07); },
  bonk() { tone(320, 70, .25, 'triangle', .25); },
  baa() { tone(420, 360, .5, 'sawtooth', .07, 0, 9); },
  good() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .13, i * .08)); },
  bad() { tone(200, 150, .25, 'square', .06); },
  moo() { tone(150, 105, .9, 'sawtooth', .08, 0, 5); },
  boing() { tone(180, 620, .35, 'sine', .18, 0, 14); },
  disco() { [392, 523, 659, 523, 784].forEach((f, i) => tone(f, f, .12, 'square', .05, i * .1)); },
  burp() { tone(95, 60, .5, 'sawtooth', .14, 0, 22); },
  hic() { tone(500, 900, .09, 'square', .07); tone(140, 60, .35, 'sawtooth', .06, .08); },
  land() { tone(300, 120, .6, 'triangle', .12); },
  lift() { tone(80, 260, 1.2, 'sawtooth', .06); }
};
let hum = null;
function startHum() { if (!AC || hum) return; const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 48; f.type = 'lowpass'; f.frequency.value = 200; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(AC.destination); o.start(); hum = { o, f, g }; }

/* ---------- state ---------- */
const RK = { pos: [...PL[0].padPos], yaw: Math.PI, pitch: Math.PI / 2, roll: 0, speed: 0, push: [0, 0, 0], mode: 'title', at: PL[0], t: 0, from: null };
RK.pos[1] += 1.5;
let time = 0, camE = [14, 20, 30], camA = [0, 14, 0], shake = 0, act = { who: null, t: -1 }, bonkCD = 0, warnCD = 0, boosting = false;
const input = { x: 0, y: 0, boost: false, keys: {} };
const goal = () => PL.find(p => p.free && !S.visited[p.id]) || null;

/* ---------- speech + hints ---------- */
const praat = $('#praat'), melding = $('#melding');
let sayT = 0, sayWho = null, hintT = 0;
function say(txt, who, dur = 3) { praat.textContent = txt; praat.hidden = false; praat.classList.remove('pop'); void praat.offsetWidth; praat.classList.add('pop'); sayT = dur; sayWho = who; }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; melding.style.opacity = 1; hintT = dur; }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function hud() {
  $('#tank i').style.width = S.fuel + '%'; $('#tank').classList.toggle('laag', S.fuel < 20);
  $('#qTank i').style.width = S.fuel + '%';
  $('#sterN').textContent = S.stars; $('#schaapN').textContent = S.sheep.length + '/10';
}

/* ---------- controls ---------- */
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), landB = $('#land');
let stickId = null;
stuur.addEventListener('pointerdown', e => { stickId = e.pointerId; stuur.setPointerCapture(e.pointerId); stick(e); });
stuur.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; };
stuur.addEventListener('pointerup', stickEnd); stuur.addEventListener('pointercancel', stickEnd);
function stick(e) { const r = stuur.getBoundingClientRect(), h = r.width / 2; let x = (e.clientX - r.left - h) / h, y = (e.clientY - r.top - h) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { input.boost = true; turbo.classList.add('aan'); turbo.setPointerCapture(e.pointerId); });
const tEnd = () => { input.boost = false; turbo.classList.remove('aan'); };
turbo.addEventListener('pointerup', tEnd); turbo.addEventListener('pointercancel', tEnd);
addEventListener('keydown', e => { input.keys[e.code] = true; if (e.code === 'Space') e.preventDefault(); if ((e.code === 'KeyL' || e.code === 'Enter') && !landB.hidden) landB.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; tEnd(); });

/* ---------- flying ---------- */
let near = null;
function fly(dt) {
  const k = input.keys;
  const kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
  const sx = clamp(input.x + kx, -1, 1), sy = clamp(input.y + ky, -1, 1);
  const wantBoost = input.boost || k.Space || k.ShiftLeft || k.ShiftRight;
  boosting = wantBoost && S.fuel > 0;
  if (wantBoost && S.fuel <= 0 && warnCD <= 0) { say('Out of fuel! Land on a planet and do some math to fill up.', 'blip', 3.5); warnCD = 6; }
  if (boosting) { S.fuel = Math.max(0, S.fuel - dt * 5.5); save(); }
  RK.yaw -= sx * 1.5 * dt;
  RK.pitch = clamp(RK.pitch - sy * 1.1 * dt, -1.05, 1.05);
  if (Math.abs(sy) < .1) RK.pitch *= 1 - .35 * dt;
  RK.roll = lerp(RK.roll, sx * .65, 1 - Math.exp(-dt * 5));
  RK.speed = lerp(RK.speed, boosting ? 40 : 14, 1 - Math.exp(-dt * (boosting ? 1.8 : 1.2)));
  // gently turn back when flying off into the void
  if (len(RK.pos) > 950) { const to = V.norm(mul(RK.pos, -1)); RK.yaw = lerp(RK.yaw, RK.yaw + angDiff(Math.atan2(to[0], to[2]), RK.yaw), 1 - Math.exp(-dt * 1.5)); if (warnCD <= 0) { say('Whoa, that\'s the edge of the galaxy! Turning back...', 'blip', 3); warnCD = 8; } }
  const f = fwd(RK.yaw, RK.pitch);
  RK.pos = add(RK.pos, mul(add(mul(f, RK.speed), RK.push), dt));
  RK.push = mul(RK.push, Math.exp(-dt * 2.5));
  // planets: bump off the surface
  near = null; let nd = 1e9;
  for (const p of PL) { const d = dist(RK.pos, p.pos);
    if (d < p.r + 2) { const n = V.norm(V.sub(RK.pos, p.pos)); RK.pos = add(p.pos, mul(n, p.r + 2)); RK.push = mul(n, 10); RK.speed *= .3; bonk(); }
    if (d - p.r < 32 && d - p.r < nd) { nd = d - p.r; near = p; } }
  for (const r of ROCKS) { const d = dist(RK.pos, r.p), m = r.s * 1.1 + 1.2; if (d < m) { const n = V.norm(V.sub(RK.pos, r.p)); RK.pos = add(r.p, mul(n, m)); RK.push = mul(n, 12); RK.speed *= .4; bonk(); } }
  for (const s of STARS) if (!s.got && dist(RK.pos, s.p) < 3.6) { s.got = 30; S.stars++; save(); SND.star(); pop($('#sterren')); hud(); }
  for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && dist(RK.pos, s.p) < 5) { s.beam = .001; SND.baa(); }
  if (near) { landB.hidden = false; landB.textContent = near.free ? `🛬 Land on ${near.name}` : `👀 Peek at ${near.name}`;
    if (!near.hi) { near.hi = 1; say(near.free ? `Ooh, ${near.name}! Press LAND!` : `${near.name}! Let's take a peek!`, 'blip', 2.5); } }
  else landB.hidden = true;
  for (const p of PL) if (p !== near && dist(RK.pos, p.pos) - p.r > 60) p.hi = 0;
}
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function bonk() { shake = .4; if (bonkCD > 0) return; bonkCD = 1.2; SND.bonk(); say(pick(['Bonk! My nose!', 'Oopsie!', 'Who put that there?!', 'Ouch! Space is bumpy!']), 'blip', 1.6); }

/* ---------- landing, quiz, take-off ---------- */
const landedPos = p => add(p.padPos, [0, 1.5, 0]);
landB.addEventListener('click', () => { if (RK.mode !== 'fly' || !near) return; startLanding(near); });
function startLanding(p) {
  RK.mode = 'landing'; RK.t = 0; RK.at = p; RK.from = { pos: [...RK.pos], pitch: RK.pitch, yaw: RK.yaw, roll: RK.roll };
  landB.hidden = true; melding.hidden = true; hintT = 0; $('#stuur').hidden = turbo.hidden = true; input.boost = false; tEnd(); SND.land();
}
function landed() {
  const p = RK.at; RK.mode = 'landed'; RK.speed = 0; RK.push = [0, 0, 0];
  const ch = CH[p.who];
  if (p.free) { openQuiz(p); say(pick(ch.greet), p.who, 4.5); if (!S.visited[p.id]) { S.visited[p.id] = 1; save(); } }
  else { $('#slotTitel').textContent = `${p.name} is locked`; $('#slotTekst').textContent = `${ch.name} can't wait to meet you! Unlock the whole galaxy to land on all 5 planets and meet every silly space friend.`; $('#slot').hidden = false; say(pick(ch.greet), p.who, 4.5); act = { who: p.who, t: 0, loop: true }; SND[ch.snd](); }
}
function takeOff() {
  $('#quiz').hidden = $('#slot').hidden = true; praat.hidden = true;
  const p = RK.at, g = goal(), tgt = g && g !== p ? g.pos : (p === PL[0] ? PL[1].pos : PL[0].pos), d = V.sub(tgt, p.pos);
  RK.mode = 'takeoff'; RK.t = 0; p.hi = 1; RK.from = { yaw: RK.yaw, toYaw: Math.atan2(d[0], d[2]) }; act = { who: null, t: -1 }; SND.lift();
}
$('#opstijgen').addEventListener('click', takeOff);
$('#slotTerug').addEventListener('click', takeOff);
$('#slotKoop').addEventListener('click', () => hint('The full galaxy is coming soon! 🚀', 3));

let Q = null;
function openQuiz(p) { Q = { p, n: 0 }; $('#quiz').hidden = false; nextQ(); hud(); }
function nextQ() {
  const box = $('#antw'), v = $('#vraag'), full = S.fuel >= 100;
  $('#opstijgen').className = full ? 'knop groot' : 'knop licht';
  $('#qTitel').textContent = full ? 'Tank full! Bonus stars:' : 'Fuel up with math!';
  $('#qTeller').textContent = full ? '+1 ⭐ each' : '+20 ⛽ each';
  const q = Q.cur = makeQ(Q.p); v.textContent = q.q; v.classList.toggle('lang', q.q.length > 34);
  box.innerHTML = '';
  for (const c of q.c) { const b = document.createElement('button'); b.textContent = c.t; if (c.t.length > 6) b.className = 'klein'; b.onclick = () => answer(b, c.ok); box.append(b); }
}
function answer(b, ok) {
  if (Q.busy) return; const ch = CH[Q.p.who];
  if (ok) { Q.busy = true; b.classList.add('goed'); S.fuel = Math.min(100, S.fuel + 20); S.stars++; save(); hud(); pop($('#sterren'));
    SND.good(); setTimeout(() => SND[ch.snd](), 250); act = { who: Q.p.who, t: 0 }; say(pick(ch.good), Q.p.who, 2.2); blipHop = 0;
    setTimeout(() => { Q.busy = false; nextQ(); }, 1300); }
  else { b.classList.add('fout'); b.disabled = true; SND.bad(); say(pick(ch.bad), Q.p.who, 2.2); }
}
const r10 = v => Math.max(10, Math.round(v / 10) * 10);
function choices(ans, step, fmt = v => String(v), min = 0) {
  const s = new Set([ans]); let n = 0;
  while (s.size < 4 && n++ < 80) { const v = ans + (R_(1, 3) * step) * (Math.random() < .5 ? -1 : 1); if (v >= min) s.add(v); }
  return [...s].sort(() => Math.random() - .5).map(v => ({ t: fmt(v), ok: v === ans }));
}
function makeQ(p) {
  const r = Math.random();
  if (r < .17) { const o = pick(PL.filter(q => q !== p)), d = r10(dist(p.pos, o.pos) - p.r - o.r), flown = r10(d * (.2 + Math.random() * .6)) % d || 10;
    return { q: `${o.name} is ${d} km away. You already flew ${flown} km. How many km are left?`, c: choices(d - flown, 10, v => v + ' km', 10) }; }
  if (r < .29) { const s = R_(1, 9), d = R_(1, 3), h = v => ((v - 1 + 12) % 12) + 1;
    return { q: `You blast off at ${s} o'clock. The trip takes ${d} hour${d > 1 ? 's' : ''}. When do you land?`, c: choices(s + d, 1, v => h(v) + ' o\'clock', 1) }; }
  switch (p.id) {
    case 'cheese': { const a = R_(2, 12), b = R_(1, 9); return { q: `${a} + ${b} = ?`, c: choices(a + b, 1) }; }
    case 'jelly': { const t = pick([2, 5, 10]), a = R_(1, 10); return { q: `${a} × ${t} = ?`, c: choices(a * t, t === 2 ? 2 : t === 5 ? 5 : 10, String, 1) }; }
    case 'disco': { const a = R_(11, 30), b = R_(2, 9); return { q: `${a} − ${b} = ?`, c: choices(a - b, 1) }; }
    case 'fizz': { const t = pick([3, 4]), a = R_(2, 10); return { q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) }; }
    default: { const t = R_(6, 9), a = R_(2, 10); return { q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) }; }
  }
}

/* ---------- start ---------- */
$('#start').addEventListener('click', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); startHum(); } catch (e) {}
  $('#titel').hidden = true; $('#balk').hidden = false; hud();
  takeOff();
  setTimeout(() => hint('Steer with the stick or arrow keys · hold BOOST to zoom!', 5), 1800);
  setTimeout(() => { const g = goal(); hint(g ? `Fly to ${g.name}! Follow the green name. 🟢` : 'Rescue all 10 lost space sheep! 🐑', 5); }, 8000);
});

/* ---------- markers ---------- */
const merkDiv = $('#merkers');
for (const p of PL) { p.el = document.createElement('div'); p.el.className = 'merk'; p.el.innerHTML = `<b>${p.name}${p.free ? '' : ' 🔒'}</b><small></small><span class="pijl"></span>`; merkDiv.append(p.el); }
for (const s of SHEEP) { s.el = document.createElement('div'); s.el.className = 'merk'; s.el.innerHTML = '<b>🐑</b>'; merkDiv.append(s.el); }
function place(el, wp, show, label) {
  if (!show) { el.style.opacity = 0; return; }
  const r = M4.pt(E.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; }
  const on = !behind && Math.abs(x) < .92 && Math.abs(y) < .86;
  if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .74) || 1; x /= k; y /= k; }
  el.classList.toggle('rand', !on); el.style.opacity = 1;
  if (label != null) el.querySelector('small').textContent = label;
  const hw = el.offsetWidth / 2 + 6, hh = el.offsetHeight / 2 + 6;
  el.style.left = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw) + 'px'; el.style.top = clamp((.5 - y * .5) * innerHeight, hh + (on ? el.offsetHeight / 2 : 60), innerHeight - hh) + 'px';
}
function markers() {
  const flying = RK.mode === 'fly', g = goal();
  for (const p of PL) { const d = dist(RK.pos, p.pos) - p.r; p.el.classList.toggle('doel', p === g); place(p.el, add(p.pos, [0, p.r + 3, 0]), flying && d > 36, r10(d) + ' km'); }
  for (const s of SHEEP) place(s.el, add(s.p, [0, 2.2, 0]), flying && !S.sheep.includes(s.id) && !s.beam && dist(RK.pos, s.p) < 170, null);
}

/* ---------- main loop ---------- */
const ENV = { space: true, sun: SUN, sunC: [1.55, 1.42, 1.25], sky: [.22, .2, .38], gnd: [.13, .11, .22], fog: [.02, .025, .07], fogD: .0007, top: [0, 0, 0] };
let blipHop = -1, last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  bonkCD -= dt; warnCD -= dt; shake = Math.max(0, shake - dt);
  if (saveT > 0 && (saveT -= dt) <= 0) reallySave();
  if (act.who) { act.t += dt / 1.6; if (act.t >= 1) act = act.loop ? { who: act.who, t: -2.2, loop: true } : { who: null, t: -1 }; }
  if (blipHop >= 0) { blipHop += dt / .7; if (blipHop >= 1) blipHop = -1; }
  for (const s of STARS) if (s.got > 0) s.got = Math.max(0, s.got - dt);

  // sheep being beamed into the rocket
  for (const s of SHEEP) if (s.beam) { s.beam += dt / .7; if (s.beam >= 1) { s.beam = 0; S.sheep.push(s.id); save(); hud(); pop($('#schapen'));
    say(S.sheep.length >= 10 ? 'ALL the sheep are safe! You\'re a Baa-rilliant pilot!' : pick(['Baa-rilliant!', 'Got you, fluffy!', 'Sheep-tastic!', 'Welcome aboard, woolly!']), 'blip', 2.2); } }

  let eye, at, fov = 1.0, k = 2.5;
  const p = RK.at;
  if (RK.mode === 'fly') {
    fly(dt);
    const f = fwd(RK.yaw, RK.pitch);
    eye = add(add(RK.pos, mul(f, -11)), [0, 4.6, 0]); at = add(add(RK.pos, mul(f, 12)), [0, 1.2, 0]); fov = 1.0 + (RK.speed - 14) / 26 * .22; k = 5;
  } else if (RK.mode === 'landing') {
    RK.t += dt / 2.6; const u = ease(Math.min(1, RK.t)), lp = landedPos(p), c = add(lp, [0, 16, 0]);
    RK.pos = bez(RK.from.pos, c, lp, u); RK.pitch = lerp(RK.from.pitch, Math.PI / 2, ease(Math.min(1, RK.t * 1.6)));
    RK.yaw = RK.from.yaw + angDiff(Math.PI, RK.from.yaw) * u; RK.roll = RK.from.roll * (1 - u);
    [eye, at] = landCam(p); if (RK.t >= 1) landed();
  } else if (RK.mode === 'takeoff') {
    RK.t += dt / 2.2; const u = Math.min(1, RK.t), lp = landedPos(p);
    RK.pos = add(lp, [0, 30 * u * u, 0]); RK.yaw = RK.from.yaw + angDiff(RK.from.toYaw, RK.from.yaw) * ease(u);
    RK.pitch = lerp(Math.PI / 2, .15, ease(clamp((u - .45) / .55, 0, 1)));
    eye = add(lp, [0, 5 + 18 * u * u, 18]); at = RK.pos;
    if (RK.t >= 1) { RK.mode = 'fly'; RK.speed = 20; $('#stuur').hidden = turbo.hidden = false; }
  } else {
    if (RK.mode === 'title') { const a = time * .12; eye = add(p.padPos, [Math.sin(a) * 15, 6 + Math.sin(time * .2) * 2, Math.cos(a) * 15]); at = add(p.padPos, [0, 2.2, 0]); }
    else [eye, at] = landCam(p);
  }
  const s = 1 - Math.exp(-dt * k);
  camE = RK.mode === 'title' ? eye : mix3(camE, eye, s); camA = RK.mode === 'title' ? at : mix3(camA, at, s * 1.4 > 1 ? 1 : s * 1.4);
  const sh = shake > 0 ? [Math.sin(time * 70) * shake * .5, Math.cos(time * 63) * shake * .5, 0] : [0, 0, 0];

  // engine hum
  if (hum) { const tgt = RK.mode === 'fly' ? (boosting ? .05 : .022) : RK.mode === 'takeoff' ? .06 : 0; hum.g.gain.value = lerp(hum.g.gain.value, tgt, .1); hum.o.frequency.value = lerp(hum.o.frequency.value, boosting ? 72 : 46, .05); }

  draw();
  E.resize();
  E.render({ eye: add(camE, sh), at: camA, fov, far: 3000, near: .3, focus: RK.mode === 'fly' ? RK.pos : add(p.padPos, [0, 2, 0]), size: 22 }, ENV, time);
  markers(); bubble();
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  requestAnimationFrame(frame);
}
function landCam(p) {
  const m = add(mix3(p.padPos, p.charPos, .5), [0, 1.6, 0]), portrait = innerWidth < innerHeight;
  const eye = add(m, portrait ? [0, 3.4, 15] : [-1.5, 2.6, 12.5]);
  const at = add(m, portrait ? [0, -2.6, 0] : [3.6, -.3, 0]);
  return [eye, at];
}
function bubble() {
  if (sayT <= 0) { praat.hidden = true; return; }
  sayT -= 1 / 60;
  let wp;
  if (sayWho === 'blip') wp = RK.mode === 'fly' ? add(RK.pos, [0, 2.6, 0]) : add(RK.at.blipPos, mul(BLIP_N, 2.2));
  else { const pl = PL.find(q => q.who === sayWho); wp = add(pl.charPos, mul(CHAR_N, 3.6)); }
  const q = E.project(wp); if (!q.ok) { praat.hidden = true; return; }
  praat.hidden = false;
  const w = praat.offsetWidth / 2;
  praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 70, innerHeight) + 'px';
}

function draw() {
  // sun
  E.draw(sunM, T(SUN[0] * 1500, SUN[1] * 1500, SUN[2] * 1500, 0, 0, 0, 80), { noShadow: true });
  // planets
  for (const p of PL) {
    let M = T(...p.pos);
    if (p.id === 'jelly') { const w = Math.sin(time * 2.2) * .015; M = T(...p.pos, 0, 0, 0, 1 + w, 1 - w, 1 + w); }
    E.draw(p.mesh, M);
    if (p.shell) E.draw(p.shell, M, { alpha: .22, noShadow: true });
    if (p.ring) E.draw(p.ring, X(T(...p.pos), T(0, 0, 0, .35, time * .25, .2)), { noShadow: true });
    if (p.id === 'fizz') for (const e of p.extra) { const ph = (time * .12 + e.ph) % 1; E.draw(bubbleM, X(T(...p.pos), T(...mul(e.n, p.r + ph * 10), 0, 0, 0, .3 + 1.1 * (1 - ph))), { alpha: .38 * (1 - ph * .6), noShadow: true }); }
    if (p.id === 'volcano') for (const e of p.extra) for (let i = 0; i < 3; i++) { const ph = (time * .25 + e.ph + i / 3) % 1; E.draw(fireM, X(T(...p.pos), T(...mul(e.n, p.r + 3.8 + ph * 7), 0, 0, 0, .6 + ph * 1.6)), { alpha: .5 * (1 - ph), tint: [.45, .42, .45], noShadow: true }); }
    // resident, facing the camera
    const ch = CH[p.who], W = basis(p.charPos, CHAR_N, V.sub(camE, p.charPos), 1.3);
    if (dist(camE, p.pos) < 420) ch.draw(W, time + p.r, act.who === p.who && act.t >= 0 ? act.t : -1);
  }
  // rocket
  const rocketOn = !(RK.mode === 'title' || RK.mode === 'landed') || true;
  if (rocketOn) {
    const RM = X(T(...RK.pos, -RK.pitch, RK.yaw, RK.roll), T(0, 0, 0, Math.PI / 2));
    E.draw(rocketM, RM, OL);
    const inside = RK.mode === 'fly' || RK.mode === 'takeoff' || RK.mode === 'landing';
    if (inside) drawBlip(X(RM, X(T(0, .3, -.47, -Math.PI / 2, 0, 0, .36), T(0, 0, 0, 0, Math.PI, 0))), time, boosting ? .5 : 0);
    E.draw(glassM, RM, { alpha: .3, noShadow: true });
    const fl = RK.mode === 'fly' ? (boosting ? 1.6 : .75) : RK.mode === 'takeoff' ? 1.8 : RK.mode === 'landing' ? .6 * (1 - RK.t) + .3 : 0;
    if (fl > 0) { const f = 1 + Math.sin(time * 40) * .12 + Math.sin(time * 23) * .08; const fw = RK.mode === 'fly' ? (boosting ? .8 : .55) : .9; E.draw(flameM, X(RM, T(0, -1.45, 0, 0, 0, 0, fw * f, fl * f, fw * f)), { noShadow: true }); }
    if (!inside) { // Blip hops out and waits on the planet
      const hop = blipHop >= 0 ? Math.sin(Math.PI * blipHop) * 1.2 : Math.abs(Math.sin(time * 3)) * .05;
      const W = basis(add(RK.at.blipPos, mul(BLIP_N, .95 + hop)), BLIP_N, V.sub(camE, RK.at.blipPos), .95);
      drawBlip(W, time, 0, true);
    }
  }
  // stars, sheep, rocks
  for (const s of STARS) { if (s.got > 0 || dist(s.p, RK.pos) > 400) continue; E.draw(starM, T(...s.p, 0, time * 2 + s.p[0], 0, 1.1), { noShadow: true }); }
  for (const s of SHEEP) { if (S.sheep.includes(s.id) || dist(s.p, RK.pos) > 450) continue;
    let p = add(s.p, [0, Math.sin(time * 1.3 + s.ph) * .8, 0]), sc = 1.5;
    if (s.beam) { p = mix3(p, RK.pos, ease(s.beam)); sc = 1.5 * (1 - s.beam * .9); }
    const M = T(...p, Math.sin(time + s.ph) * .3, time * .4 + s.ph, Math.sin(time * .7 + s.ph) * .3, sc);
    E.draw(sheepM, M, { ...OL, noShadow: true }); E.draw(helmM, M, { alpha: .2, noShadow: true }); }
  for (const r of ROCKS) { if (dist(r.p, RK.pos) > 500) continue; E.draw(r.m, T(...r.p, r.ax[0] + time * r.sp, r.ax[1] + time * r.sp * .7, 0, r.s), { noShadow: true }); }
  // space dust so you can feel the speed
  if (RK.mode === 'fly' || RK.mode === 'takeoff') {
    const v = mul(fwd(RK.yaw, RK.pitch), RK.speed), sl = .4 + RK.speed * .05;
    for (const d of DUST) { const q = d.map((c, i) => { const w = i === 1 ? 60 : 90; return RK.pos[i] + ((((c - RK.pos[i]) % w) + w * 1.5) % w - w / 2); });
      E.draw(dotM, X(basis(q, v, [0, 1, 0]), T(0, 0, 0, 0, 0, 0, .06, sl, .06)), { noShadow: true, tint: [.8, .85, 1], alpha: .7 }); }
  }
}

hud();
requestAnimationFrame(frame);
window.PH = { view(id) { const p = PL.find(q => q.id === id); RK.at = p; RK.pos = landedPos(p); RK.pitch = Math.PI / 2; RK.yaw = Math.PI; RK.mode = 'landed'; const [e, a] = landCam(p); camE = e; camA = a; }, RK, S, PL, CH, SHEEP, STARS, act: (w) => { act = { who: w, t: 0 }; }, land: p => startLanding(PL.find(q => q.id === p)), takeOff, say, get mode() { return RK.mode; } };
