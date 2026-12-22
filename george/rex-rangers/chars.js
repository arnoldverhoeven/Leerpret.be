'use strict';
/* Sub Squad: Ocean Math Adventure — steer a little yellow submarine through a real 3D ocean.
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

/* ---------- the submarine and Captain Blip ---------- */
// built along +Y (nose), the cockpit dome points to -Z (up when diving)
const rocketM = mk(b => {
  b.add(G.lathe([[0, -1.62], [.3, -1.55], [.58, -1.22], [.74, -.55], [.76, .35], [.66, .95], [.42, 1.32], [0, 1.45]], 30), T(), '#ffd21f', 5);
  b.add(G.torus(.75, .07, 0, TAU, 30, 8), T(0, -.95, 0, Math.PI / 2), '#ff7a2f', 5);
  b.add(G.torus(.74, .06, 0, TAU, 30, 8), T(0, .7, 0, Math.PI / 2), '#ff7a2f', 5);
  b.add(G.cyl(.42, .5, .55, 22), T(0, .12, -.82, Math.PI / 2), '#ffbf1a', 5);
  b.add(G.torus(.43, .06, 0, TAU, 22, 8), T(0, .12, -1.08), '#ff7a2f', 5);
  for (const s of [-1, 1]) for (const y of [-.45, .15, .72]) { b.add(G.torus(.17, .045, 0, TAU, 16, 6), T(s * .72, y, -.08, 0, 0, Math.PI / 2), '#c9d2e8', 5); b.add(G.sphere(12, 8), T(s * .71, y, -.08, 0, 0, 0, .05, .14, .14), '#38d6ff', 5); }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.add(G.rbox(.09, .62, .7, .04), T(Math.sin(a) * .62, -1.28, Math.cos(a) * .62, 0, a, 0), '#ff7a2f', 5); }
  b.add(G.cyl(.16, .24, .3, 16), T(0, -1.72, 0), '#4a5070', 5);
  b.add(G.cyl(.05, .05, .6, 8), T(.22, .35, -1.3, Math.PI / 2), '#8a93a8', 5); b.add(G.rbox(.14, .3, .12, .03), T(.22, .5, -1.6), '#8a93a8', 5);
  b.add(G.sphere(14, 10), T(0, 1.42, 0, 0, 0, 0, .2, .08, .2), '#fff3a0', 4);
});
const glassM = mk(b => b.add(G.sphere(22, 14), T(0, .12, -1.1, 0, 0, 0, .44, .44, .4), '#bfe9ff', 5));
const flameM = mk(b => { for (let k = 0; k < 2; k++) b.add(G.rbox(.62, .07, .16, .03), T(0, 0, 0, 0, k * Math.PI / 2, 0), '#ffcf3a', 5); b.add(G.sphere(10, 7), T(0, 0, 0, 0, 0, 0, .1), '#4a5070', 5); });
const blipHead = mk(b => {
  b.add(G.sphere(24, 16), T(0, .5, 0, 0, 0, 0, .5, .48, .5), '#6fe06a', 6);
  b.add(G.sphere(20, 14), T(0, .6, .3, 0, 0, 0, .3, .3, .24), '#ffffff', 5);
  b.add(G.sphere(14, 9), T(0, .61, .5, 0, 0, 0, .13, .13, .08), '#151530', 5);
  b.add(G.sphere(8, 6), T(.06, .68, .56, 0, 0, 0, .045), '#ffffff', 4);
  b.add(G.torus(.15, .03, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, .4, .44), '#1a3a1a', 6);
  for (const s of [-1, 1]) b.add(G.sphere(10, 6), T(s * .3, .42, .34, 0, 0, 0, .08, .05, .04), '#ff8fb3', 6);
});
const blipTorso = mk(b => {
  b.add(G.capsule(.26, .28, 14), T(0, -.38, 0), '#6fe06a', 6);
  b.add(G.sphere(14, 9), T(0, -.42, .17, 0, 0, 0, .18, .2, .12), '#b7f5a8', 6);
  b.add(G.torus(.27, .05, 0, TAU, 20, 6), T(0, -.6, 0, Math.PI / 2), '#ff7a2f', 5);
});
const blipLeg = mk(b => { b.add(G.cyl(.075, .075, .28, 8), T(0, -.14, 0), '#4fb84a', 6); b.add(G.sphere(12, 8), T(0, -.3, .06, 0, 0, 0, .12, .07, .17), '#ff7a2f', 5); });
const blipArm = mk(b => { b.add(G.capsule(.06, .22, 8), T(0, -.17, 0), '#6fe06a', 6); b.add(G.sphere(10, 7), T(0, -.34, 0, 0, 0, 0, .085), '#6fe06a', 6); });
const blipAnt = mk(b => { b.add(G.cyl(.025, .025, .45, 8), T(0, .22, 0), '#4fb84a', 6); b.add(G.sphere(12, 8), T(0, .48, 0, 0, 0, 0, .09), '#ff4a3a', 5); });
// pilots: every character shares the same little rig (torso, legs, arms) so they can all walk, jump and fly
function rig(c1, c2, shoe, belly) {
  return {
    torso: mk(b => { b.add(G.capsule(.26, .28, 14), T(0, -.38, 0), c1, 6); b.add(G.sphere(14, 9), T(0, -.42, .17, 0, 0, 0, .18, .2, .12), belly || c2, 6); b.add(G.torus(.27, .05, 0, TAU, 20, 6), T(0, -.6, 0, Math.PI / 2), shoe, 5); }),
    leg: mk(b => { b.add(G.cyl(.075, .075, .28, 8), T(0, -.14, 0), c2, 6); b.add(G.sphere(12, 8), T(0, -.3, .06, 0, 0, 0, .12, .07, .17), shoe, 5); }),
    arm: mk(b => { b.add(G.capsule(.06, .22, 8), T(0, -.17, 0), c1, 6); b.add(G.sphere(10, 7), T(0, -.34, 0, 0, 0, 0, .085), c1, 6); })
  };
}
const eye1 = (b, x, y, z, r) => { b.add(G.sphere(14, 9), T(x, y, z, 0, 0, 0, r, r, r * .8), '#ffffff', 5); b.add(G.sphere(10, 7), T(x, y + .01, z + r * .7, 0, 0, 0, r * .45, r * .45, r * .3), '#151530', 5); b.add(G.sphere(6, 4), T(x + r * .2, y + r * .25, z + r * .9, 0, 0, 0, r * .15), '#ffffff', 4); };
const smile = (b, y, z, col = '#3a1a2a', w = .15) => b.add(G.torus(w, .03, Math.PI * 1.15, Math.PI * 1.85, 12, 6), T(0, y, z), col, 6);
const PILOTS = {
  blip: { name: 'Blip', em: '👽', head: blipHead, ant: blipAnt, antY: .92, ...rig('#6fe06a', '#4fb84a', '#ff7a2f', '#b7f5a8') },
  zuzu: { name: 'Zuzu', em: '🐰', need: { visits: 3 },
    head: mk(b => { b.add(G.sphere(24, 16), T(0, .45, 0, 0, 0, 0, .46, .44, .44), '#ff9cc8', 6); for (const s of [-1, 1]) { eye1(b, s * .16, .52, .3, .13); b.add(G.sphere(10, 6), T(s * .3, .36, .32, 0, 0, 0, .07, .045, .04), '#ff5fa8', 6); }
      b.add(G.sphere(10, 7), T(0, .4, .43, 0, 0, 0, .06, .045, .04), '#c42a6a', 5); smile(b, .3, .4); for (const s of [-1, 1]) b.add(G.rbox(.07, .12, .03, .02), T(s * .04, .22, .42), '#ffffff', 5); }),
    ant: mk(b => { for (const s of [-1, 1]) { b.add(G.capsule(.09, .5, 10), T(s * .16, .32, 0, 0, 0, s * -.2, 1, 1, .6), '#ff9cc8', 6); b.add(G.capsule(.05, .38, 8), T(s * .16, .32, .04, 0, 0, s * -.2, 1, 1, .4), '#ffd8ea', 6); } }), antY: .78,
    ...rig('#ff9cc8', '#ff7ab0', '#38d6ff', '#ffffff') },
  robo: { name: 'Robo Rob', em: '🤖', need: { missions: 5 },
    head: mk(b => { b.add(G.rbox(.8, .62, .62, .14), T(0, .45, 0), '#c9d2e8', 5); b.add(G.rbox(.62, .4, .05, .08), T(0, .45, .31), '#1a2040', 5);
      for (const s of [-1, 1]) { b.add(G.sphere(10, 7), T(s * .14, .5, .33, 0, 0, 0, .08, .08, .03), '#38d6ff', 4); b.add(G.cyl(.08, .08, .1, 12), T(s * .42, .45, 0, 0, 0, Math.PI / 2), '#ff7a2f', 5); }
      b.add(G.torus(.1, .025, Math.PI * 1.1, Math.PI * 1.9, 10, 5), T(0, .37, .33), '#38d6ff', 4); }),
    ant: mk(b => { b.add(G.cyl(.025, .025, .3, 8), T(0, .15, 0), '#8a93a8', 5); b.add(G.sphere(10, 7), T(0, .32, 0, 0, 0, 0, .08), '#ff4a3a', 4); }), antY: .76,
    ...rig('#c9d2e8', '#8a93a8', '#ff7a2f', '#38d6ff') },
  cat: { name: 'Astro Cat', em: '🐱', need: { sheep: 5 },
    head: mk(b => { b.add(G.sphere(24, 16), T(0, .45, 0, 0, 0, 0, .46, .42, .44), '#ff9a3a', 6); for (const s of [-1, 1]) { b.add(G.cyl(.16, 0, .26, 4), T(s * .25, .85, 0, 0, Math.PI / 4, s * -.3), '#ff9a3a', 6); b.add(G.sphere(12, 8), T(s * .15, .5, .33, 0, 0, 0, .12, .14, .09), '#7ad85a', 5); b.add(G.sphere(8, 6), T(s * .15, .5, .42, 0, 0, 0, .04, .1, .03), '#151530', 5);
        for (const k of [-1, 1]) b.add(G.cyl(.008, .008, .4, 4), T(s * .3, .36 + k * .04, .35, 0, 0, Math.PI / 2 + k * .15 * s), '#ffffff', 4); }
      b.add(G.sphere(12, 8), T(0, .36, .38, 0, 0, 0, .18, .12, .1), '#fff3e0', 6); b.add(G.sphere(8, 6), T(0, .42, .46, 0, 0, 0, .05, .04, .03), '#ff5fa8', 5); }),
    ant: null, ...rig('#ffffff', '#d8dde8', '#38d6ff', '#38d6ff') },
  dex: { name: 'Dino Dex', em: '🦕', need: { days: 3 },
    head: mk(b => { b.add(G.sphere(24, 16), T(0, .45, .04, 0, 0, 0, .44, .42, .5), '#7ad85a', 6); b.add(G.sphere(16, 10), T(0, .36, .38, 0, 0, 0, .3, .2, .22), '#9be87a', 6);
      for (const s of [-1, 1]) { eye1(b, s * .17, .58, .45, .12); b.add(G.sphere(6, 4), T(s * .08, .38, .58, 0, 0, 0, .03), '#2a5a1a', 5); } smile(b, .28, .5, '#2a5a1a', .12);
      for (let k = 0; k < 4; k++) b.add(G.cyl(.08, 0, .16, 4), T(0, .86 - k * .05, -.05 - k * .14, -.4 - k * .3), '#ffb02e', 6); }),
    ant: null, ...rig('#7ad85a', '#5fc04a', '#ffb02e', '#d8f5b0') },
  sparkle: { name: 'Sparkle', em: '🦄', need: { stickers: 3 },
    head: mk(b => { b.add(G.sphere(24, 16), T(0, .45, 0, 0, 0, 0, .44, .42, .44), '#ffffff', 6); b.add(G.sphere(16, 10), T(0, .34, .32, 0, 0, 0, .24, .18, .18), '#ffe8f2', 6);
      for (const s of [-1, 1]) { eye1(b, s * .17, .52, .32, .12); b.add(G.cyl(.08, 0, .2, 8), T(s * .25, .85, -.05, 0, 0, s * -.4), '#ffffff', 6); }
      ['#ff5fa8', '#b46bff', '#38d6ff'].forEach((c, i) => b.add(G.sphere(12, 8), T(0, .78 - i * .14, -.2 - i * .1, 0, 0, 0, .14, .14, .14), c, 6)); smile(b, .27, .43); }),
    ant: mk(b => { b.add(G.cyl(.07, .05, .14, 10), T(0, .07, 0), '#ff5fa8', 5); b.add(G.cyl(.05, .03, .14, 10), T(0, .2, 0), '#ffd21f', 5); b.add(G.cyl(.03, 0, .16, 10), T(0, .34, 0), '#38d6ff', 5); }), antY: .82,
    ...rig('#ffffff', '#f0e6ff', '#b46bff', '#ffd8ea') },
  glorp: { name: 'Glorp', em: '🟣', need: { missions: 15 },
    head: mk(b => { b.add(G.lathe([[0, 0], [.5, .05], [.52, .35], [.38, .7], [.15, .95], [0, 1.02]], 22), T(0, .02, 0), '#9b5cff', 5); for (const [x, y, r] of [[-.2, .5, .11], [.2, .5, .11], [0, .7, .13]]) eye1(b, x, y, .34 - (y - .5) * .4, r); smile(b, .28, .45, '#3a1a5a', .17); }),
    ant: null, ...rig('#9b5cff', '#7d45e0', '#4fdc6a', '#c9a8ff') },
  nova: { name: 'Nova', em: '⭐', need: { days: 7 },
    head: mk(b => { b.add(starGeo(.62, .34, .26), T(0, .5, 0), '#ffd21f', 5); for (const s of [-1, 1]) eye1(b, s * .12, .56, .24, .1); smile(b, .4, .27, '#8a4a0a', .1); for (const s of [-1, 1]) b.add(G.sphere(8, 6), T(s * .24, .44, .22, 0, 0, 0, .06, .04, .03), '#ff8f6a', 6); }),
    ant: null, ...rig('#ffb02e', '#ff9a2a', '#ff5fa8', '#fff3a0') }
};
// o: {pilot, wob, body, walk (phase), mv (0..1), wave, air, hat}
function drawBlip(W, t, o = {}) {
  const P = PILOTS[o.pilot] || PILOTS.blip;
  const mv = o.mv || 0, ph = o.walk || 0, sw = Math.sin(ph) * .7 * mv;
  if (o.body) {
    part(W, P.torso);
    for (const s of [-1, 1]) part(W, P.leg, T(s * .13, -.62, 0, o.air ? -.6 : sw * s, 0, 0));
    for (const s of [-1, 1]) { const wv = o.wave && s > 0;
      part(W, P.arm, T(s * .27, -.22, 0, wv ? 0 : -sw * s * .8, 0, wv ? 2.6 + Math.sin(t * 12) * .35 : s * (o.air ? 1.9 : .35))); }
  }
  const bob = o.body ? Math.abs(Math.sin(ph)) * .06 * mv : 0;
  part(W, P.head, T(0, bob, 0, 0, 0, Math.sin(ph) * .06 * mv));
  if (o.hat) { part(W, o.hat.m, T(0, .9 + bob, 0, 0, 0, Math.sin(ph) * .06 * mv)); if (o.hat.prop) part(W, o.hat.prop, T(0, .9 + bob, 0, 0, t * 14, 0)); }
  if (P.ant) part(W, P.ant, T(0, P.antY + bob, 0, Math.sin(t * 7) * (.15 + (o.wob || 0)) * (P === PILOTS.blip ? 1 : .4) + mv * .2, 0, Math.sin(t * 5.3) * (.2 + (o.wob || 0)) * (P === PILOTS.blip ? 1 : .4)));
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


/* ---------- two more residents ---------- */
// Chilly Penny — a penguin ice-cream chef who gets brain freeze
const pennyBody = mk(b => {
  sph(b, 0, .85, 0, .55, '#22284a', 6, .78, .5);
  sph(b, 0, .78, .2, .42, '#ffffff', 6, .64, .34);
  for (const s of [-1, 1]) { sph(b, s * .2, .06, .2, .16, '#ff9a2a', 5, .06, .26); }
  sph(b, 0, 1.62, .05, .38, '#22284a', 6, .36, .36);
  sph(b, 0, 1.55, .22, .27, '#ffffff', 6, .24, .2);
  b.add(G.cyl(.09, 0, .26, 10), T(0, 1.5, .44, Math.PI / 2), '#ff9a2a', 5);
  eyes(b, .13, 1.66, .37, .1);
  b.add(G.torus(.36, .08, 0, TAU, 22, 8), T(0, 1.32, 0, Math.PI / 2), '#ff5fa8', 6);
  b.add(G.rbox(.16, .4, .08, .04), T(.22, 1.08, .32, 0, 0, .2), '#ff5fa8', 6);
  b.add(G.cyl(.32, .3, .32, 18), T(0, 2.08, 0), '#ffffff', 6); sph(b, 0, 2.3, 0, .36, '#ffffff', 6, .22, .36);
});
const pennyFlip = mk(b => b.add(G.capsule(.09, .4, 8), T(0, -.28, 0, 0, 0, 0, 1, 1, .5), '#22284a', 6));
const coneM = mk(b => { b.add(G.cyl(0, .16, .45, 12), T(0, .22, 0), '#d99a4a', 6); sph(b, 0, .5, 0, .17, '#ff9cc8', 6); sph(b, 0, .72, 0, .14, '#8fe3c0', 6); });
// Tiny-Arms Terry — a T. rex who tries to clap but his arms are too short
const terryBody = mk(b => {
  sph(b, 0, 1.0, -.1, .62, '#5fc95a', 6, .7, .7);
  sph(b, 0, .95, .25, .42, '#c8f08a', 6, .55, .3);
  for (const s of [-1, 1]) { sph(b, s * .34, .45, -.05, .24, '#5fc95a', 6, .4, .3); sph(b, s * .36, .08, .12, .22, '#5fc95a', 6, .1, .3);
    for (const k of [-1, 0, 1]) b.add(G.cyl(.04, 0, .12, 5), T(s * .36 + k * .08, .06, .42, Math.PI / 2), '#ffffff', 5); }
  b.add(G.cyl(.34, .04, 1.3, 14), T(0, .7, -.95, -1.15), '#5fc95a', 6);
  for (let k = 0; k < 5; k++) b.add(G.cyl(.08, 0, .2, 4), T(0, 1.62 - k * .18, -.45 - k * .2, -.5 - k * .2), '#2f8f3a', 6);
  sph(b, 0, 1.78, .3, .44, '#5fc95a', 6, .38, .55);
  sph(b, 0, 1.58, .55, .36, '#5fc95a', 6, .18, .36);
  for (let k = 0; k < 6; k++) b.add(G.cyl(.035, 0, .1, 5), T(-.25 + k * .1, 1.5, .78 - Math.abs(k - 2.5) * .05, Math.PI), '#ffffff', 5);
  eyes(b, .2, 1.95, .7, .12);
  for (const s of [-1, 1]) sph(b, s * .2, 2.12, .66, .12, '#2f8f3a', 6, .04, .06);
});
const terryArm = mk(b => { b.add(G.capsule(.05, .12, 8), T(0, -.1, 0), '#5fc95a', 6); for (const k of [-1, 1]) b.add(G.cyl(.02, 0, .07, 5), T(k * .03, -.24, 0, Math.PI), '#ffffff', 5); });
const flakeM = mk(b => sph(b, 0, 0, 0, 1, '#ffffff', 4));
Object.assign(CH, {
  penny: { name: 'Chilly Penny', snd: 'brr',
    greet: ['Brrr-illiant, a visitor! I\'m Penny, the ice cream chef of Ice Cream Planet!', 'Welcome! Careful, the ice is super slippy!'],
    good: ['Cool as ice!', 'Brrr-avo!', 'Ice-ice-baby, that\'s right!', 'Sprinkles for you!'],
    bad: ['Brrr, not quite! Try again.', 'Oops, that one melted. Another try!'],
    draw(W, t, act) {
      const frz = act >= 0 && act > .25 && act < .85, sh = frz ? Math.sin(t * 60) * .04 : 0, wad = Math.sin(t * 4) * .08;
      const B = X(W, T(sh, act >= 0 && act < .25 ? Math.sin(act / .25 * Math.PI) * .2 : 0, 0, 0, Math.sin(t * .5) * .2, wad));
      const o = frz ? { ...OL, tint: [.55, .75, 1.5] } : OL;
      part(B, pennyBody, null, o);
      part(B, pennyFlip, T(-.52, 1.15, 0, 0, 0, -.4 + Math.sin(t * 3) * .15), o);
      part(B, pennyFlip, T(.52, 1.15, 0, act >= 0 && act < .3 ? -1.2 : 0, 0, act >= 0 && act < .3 ? 1.6 : .9), o);
      if (!(act >= 0 && act > .25)) part(B, coneM, T(.62, 1.0, .35, 0, 0, -.2));
      if (frz) for (let k = 0; k < 6; k++) { const ph = ((act - .25) * 3 + k / 6) % 1; E.draw(flakeM, X(B, T(Math.sin(k * 2.1) * .8 * ph, 2.1 + ph * 1.2, .3 + Math.cos(k * 1.7) * .6 * ph, 0, 0, 0, .06)), { alpha: 1 - ph, noShadow: true }); }
    } },
  terry: { name: 'Tiny-Arms Terry', snd: 'roar',
    greet: ['ROOOAR! ...was that scary? I\'m Terry! Welcome to Dino Planet!', 'Hi friend! I wanted to wave, but... my arms are a bit short.'],
    good: ['ROAR-some! I\'d clap, but... you know.', 'Dino-mite!', 'Tyranno-SORE-us? No, Tyranno-CORRECT-us!', 'Stomp-tastic!'],
    bad: ['Hmm, not quite. Stomp and try again!', 'Rawr... wrong one. You got this!'],
    draw(W, t, act) {
      const stomp = act >= 0 ? Math.abs(Math.sin(act * 18)) * .18 : Math.abs(Math.sin(t * 1.5)) * .03;
      const B = X(W, T(0, stomp, 0, act >= 0 && act < .3 ? -.25 : 0, Math.sin(t * .6) * .25, 0));
      part(B, terryBody);
      for (const s of [-1, 1]) part(B, terryArm, T(s * .3, 1.28, .5, act >= 0 ? -1.2 + Math.sin(t * 30) * .5 : -.9 + Math.sin(t * 2 + s) * .2, 0, s * (act >= 0 ? .2 + Math.sin(t * 30 + s) * .25 : .2)));
    } }
});

/* ---------- critters and things to find ---------- */
const cheeseM = mk(b => { b.add(G.rbox(.7, .45, .55, .08), T(0, .23, 0), '#ffd34d', 5); for (const [x, y, z] of [[.36, .3, .1], [-.2, .35, .28], [.1, .12, -.28]]) sph(b, x, y, z, .1, '#e0a92c', 6); });
const mouseM = mk(b => {
  sph(b, 0, .28, 0, .3, '#b8b4c8', 6, .26, .42); sph(b, 0, .4, .38, .2, '#b8b4c8', 6);
  for (const s of [-1, 1]) { b.add(G.cyl(.15, .15, .03, 14), T(s * .16, .6, .32, Math.PI / 2, 0, s * .4), '#ff9cc8', 6); sph(b, s * .08, .46, .55, .05, '#151530', 5); }
  sph(b, 0, .38, .6, .05, '#ff5fa8', 5); b.add(G.cyl(.02, .01, .6, 6), T(0, .3, -.6, -1.2), '#ff9cc8', 6);
});
const yarnM = mk(b => { sph(b, 0, .4, 0, .4, '#b46bff', 3); for (let k = 0; k < 4; k++) b.add(G.torus(.4, .03, 0, TAU, 20, 5), T(0, .4, 0, k * .8, k * .5, 0), '#d9b3ff', 6); });
const eggM = mk(b => { sph(b, 0, .55, 0, .4, '#fff3d6', 5, .55, .4); for (const [x, y, z] of [[.25, .7, .25], [-.3, .5, .2], [0, .95, -.2], [.1, .35, -.35], [-.15, .85, .3]]) sph(b, x, y, z, .09, '#ff7a2f', 6); });
const recordM = mk(b => { b.add(G.cyl(.55, .55, .05, 28), T(0, 0, 0, Math.PI / 2), '#151530', 5); b.add(G.cyl(.2, .2, .07, 20), T(0, 0, 0, Math.PI / 2), '#ff5fa8', 6); });
const scoopM = mk(b => { sph(b, 0, .35, 0, .35, '#ffffff', 6); for (let k = 0; k < 8; k++) { const a = k * 2.4; b.add(G.capsule(.03, .08, 5), T(Math.cos(a) * .3, .5 + (k % 3) * .06, Math.sin(a) * .3, a), ['#ff5fa8', '#38d6ff', '#ffd21f'][k % 3], 5); } });
const boneM = mk(b => { b.add(G.capsule(.09, .6, 8), T(0, .15, 0, 0, 0, Math.PI / 2), '#f4ecd8', 6); for (const s of [-1, 1]) for (const z of [-.1, .1]) sph(b, s * .42, .15, z, .12, '#f4ecd8', 6); });
const leafM = mk(b => { sph(b, 0, .1, 0, .45, '#4fdc6a', 6, .06, .25); b.add(G.cyl(.02, .02, .5, 5), T(0, .1, 0, Math.PI / 2), '#2f8f3a', 6); });
const capM = mk(b => { b.add(G.cyl(.38, .4, .12, 21), T(0, .06, 0), '#ffd21f', 5); b.add(G.cyl(.3, .3, .13, 18), T(0, .07, 0), '#e8332a', 5); });
const lemonM = mk(b => { b.add(G.cyl(.7, .7, .18, 24), T(0, 0, 0, Math.PI / 2), '#ffd21f', 5); b.add(G.cyl(.6, .6, .2, 24), T(0, 0, 0, Math.PI / 2), '#fff3a0', 5); });
const gogglesM = mk(b => { for (const s of [-1, 1]) { b.add(G.torus(.18, .06, 0, TAU, 18, 6), T(s * .22, .25, 0), '#3a3a55', 5); b.add(G.cyl(.15, .15, .03, 16), T(s * .22, .25, 0, Math.PI / 2), '#38d6ff', 5); } b.add(G.torus(.28, .03, 0, Math.PI, 12, 5), T(0, .25, -.1, Math.PI / 2), '#3a3a55', 5); });
const stickerM = mk(b => { b.add(starGeo(1, .5, .22), T(), '#ffcf3a', 5); b.add(G.torus(1.25, .1, 0, TAU, 30, 6), T(), '#ff7a2f', 5); });
const pumpM = mk(b => {
  b.add(G.rbox(1, 2, .7, .15), T(0, 1, 0), '#e8332a', 5); b.add(G.rbox(.7, .5, .05, .05), T(0, 1.45, .36), '#151530', 5);
  b.add(G.rbox(.3, .14, .03, .03), T(0, 1.45, .39), '#4fdc6a', 4); b.add(G.cyl(.08, .08, .8, 8), T(.55, 1.1, 0, 0, 0, .4), '#151530', 5);
  b.add(G.rbox(1.15, .25, .8, .08), T(0, 2.05, 0), '#ffd21f', 5); b.add(G.rbox(.4, .2, .06, .04), T(0, .9, .37), '#ffffff', 5);
});
const trampM = mk(b => { b.add(G.cyl(2.2, 2.3, .9, 28), T(0, .45, 0), '#8ff0ff', 5); b.add(G.torus(2.2, .2, 0, TAU, 28, 8), T(0, .9, 0, Math.PI / 2), '#ffffff', 5); });
const geyserM = mk(b => { b.add(G.lathe([[2.2, 0], [1.6, .6], [1.0, .7], [.8, .3], [0, .3]], 24), T(), '#8a8aa0', 8); b.add(G.disc(20), T(0, .32, 0, 0, 0, 0, .8), '#bff6ff', 4); });
const tileM = mk(b => b.add(G.rbox(3, .3, 3, .2, 1), T(0, .15, 0), '#ffffff', 5));
const speakerM = mk(b => { b.add(G.rbox(2, 3, 1.6, .2), T(0, 1.5, 0), '#2a2440', 5); for (const [y, r] of [[2.2, .55], [1.0, .75]]) { b.add(G.cyl(r, r, .1, 22), T(0, y, .8, Math.PI / 2), '#58628a', 5); b.add(G.cyl(r * .35, r * .35, .14, 16), T(0, y, .82, Math.PI / 2), '#ff5fa8', 5); } });
const nestM = mk(b => { b.add(G.torus(1.2, .4, 0, TAU, 20, 8), T(0, .3, 0, Math.PI / 2), '#9a7a5a', 3); b.add(G.disc(20), T(0, .1, 0, 0, 0, 0, 1.1), '#6a4a3a', 6); });
const flagM = mk(b => { b.add(G.cyl(.06, .06, 3, 8), T(0, 1.5, 0), '#c9d2e8', 5); b.add(G.rbox(1.2, .7, .05, .05), T(.62, 2.6, 0), '#ff7a2f', 6); });
const ringM = mk(b => b.add(G.torus(1, .1, 0, TAU, 32, 6), T(), '#ffffff', 4));

/* ---------- three faraway residents ---------- */
// Captain Squawk — a pirate parrot who repeats everything twice
const squawkBody = mk(b => {
  sph(b, 0, .9, 0, .5, '#2fbf4a', 6, .62, .48); sph(b, 0, .85, .25, .32, '#ffd36b', 6, .45, .25);
  sph(b, 0, 1.55, .05, .38, '#ff4a3a', 6, .36, .38);
  b.add(G.cyl(.15, 0, .38, 10), T(0, 1.42, .42, 2.1), '#ffcf3a', 5);
  sph(b, .15, 1.62, .3, .11, '#ffffff', 5); sph(b, .16, 1.63, .4, .055, '#151530', 5);
  b.add(G.cyl(.12, .12, .03, 14), T(-.15, 1.62, .34, Math.PI / 2 - .3), '#151530', 5); b.add(G.torus(.38, .02, 0, TAU, 20, 5), T(0, 1.62, .02, .25, 0, .2), '#151530', 5);
  b.add(G.rbox(.95, .08, .5, .04), T(0, 1.86, 0, 0, 0, 0), '#22223a', 5); sph(b, 0, 1.92, 0, .3, '#22223a', 5, .22, .3); sph(b, 0, 1.95, .27, .07, '#ffffff', 4);
  b.add(G.cyl(.05, .05, .35, 8), T(.15, .2, .05), '#ff9a2a', 6); b.add(G.cyl(.06, .04, .4, 8), T(-.15, .2, .05), '#8a5a3a', 6);
  for (const [c, a] of [['#38b6ff', -.25], ['#ff4a3a', 0], ['#ffd21f', .25]]) b.add(G.capsule(.06, .45, 6), T(a * .5, .5, -.45, .9, 0, a), c, 6);
});
const wingP = mk(b => b.add(G.rbox(.12, .55, .35, .08), T(0, -.22, 0), '#38b6ff', 6));
// Teddy Bonkers — a wind-up teddy who keeps running out of steam
const teddyBody = mk(b => {
  sph(b, 0, .85, 0, .55, '#b8794a', 6, .6, .5); sph(b, 0, .82, .25, .36, '#f2d0a8', 6, .42, .28);
  for (const s of [-1, 1]) { sph(b, s * .28, .2, .1, .2, '#b8794a', 6, .2, .26); sph(b, s * .28, .14, .32, .1, '#f2d0a8', 6, .1, .04); }
  sph(b, -.13, 1.25, .45, .1, '#e8332a', 5, .09, .06); sph(b, .13, 1.25, .45, .1, '#e8332a', 5, .09, .06); sph(b, 0, 1.25, .48, .05, '#c42222', 5);
  sph(b, 0, 1.68, 0, .45, '#b8794a', 6, .42, .42); sph(b, 0, 1.6, .38, .2, '#f2d0a8', 6, .15, .14); sph(b, 0, 1.66, .53, .07, '#22171a', 5, .05, .04);
  for (const s of [-1, 1]) { sph(b, s * .33, 2.0, 0, .15, '#b8794a', 6); sph(b, s * .33, 2.0, .06, .08, '#f2d0a8', 6); sph(b, s * .16, 1.8, .38, .07, '#151530', 5); sph(b, s * .16 + .02, 1.83, .44, .02, '#ffffff', 4); }
  b.add(G.torus(.07, .02, Math.PI * 1.1, Math.PI * 1.9, 10, 5), T(0, 1.52, .5), '#22171a', 5);
});
const teddyArm = mk(b => b.add(G.capsule(.11, .3, 8), T(0, -.22, 0), '#b8794a', 6));
const keyM = mk(b => { b.add(G.cyl(.04, .04, .3, 8), T(0, 0, -.15, Math.PI / 2), '#c9d2e8', 5); for (const s of [-1, 1]) b.add(G.torus(.13, .04, 0, TAU, 14, 6), T(s * .14, 0, -.32, 0, Math.PI / 2, 0), '#ffd21f', 5); });
// Bubbles the Space Whale — floats around and sprays rainbows
const whaleBody = mk(b => {
  sph(b, 0, 2.2, 0, 1.1, '#4f8ff0', 6, .9, 1.7); sph(b, 0, 1.85, .25, .9, '#bfe0ff', 6, .55, 1.4);
  for (const s of [-1, 1]) { sph(b, s * .72, 2.35, 1.05, .2, '#ffffff', 5); sph(b, s * .8, 2.36, 1.15, .1, '#151530', 5); sph(b, s * .82, 2.42, 1.2, .03, '#ffffff', 4); sph(b, s * .65, 2.05, 1.25, .12, '#ff8fb3', 6, .07, .06);
    b.add(G.rbox(.7, .1, .35, .05), T(s * 1.1, 1.75, .4, 0, s * .4, s * -.5), '#3f7fe0', 6); }
  b.add(G.torus(.35, .05, Math.PI * 1.15, Math.PI * 1.85, 14, 6), T(0, 2.0, 1.55, -.4), '#22223a', 5);
  b.add(G.cyl(.12, .12, .1, 12), T(0, 3.08, .4), '#2f5fb0', 5);
});
const tailM = mk(b => { b.add(G.cyl(.35, .18, 1.1, 12), T(0, 0, -.5, Math.PI / 2), '#4f8ff0', 6); b.add(G.rbox(1.6, .12, .6, .1), T(0, 0, -1.15), '#3f7fe0', 6); });
const archM = mk(b => ['#ff4a4a', '#ff9a2a', '#ffd21f', '#4fdc6a', '#38b6ff', '#5a5aff', '#b46bff'].forEach((c, i) => b.add(G.torus(1.4 - i * .12, .06, 0, Math.PI, 20, 5), T(), c, 4)));
Object.assign(CH, {
  squawk: { name: 'Captain Squawk', snd: 'squawk',
    greet: ['Squawk! Ahoy, matey! Welcome to Pirate Cove! Pirate Cove!', 'Arrr! A new pirate! A new pirate! Squawk!'],
    good: ['Squawk! Correct! Correct!', 'Shiver me timbers, that\'s right! That\'s right!', 'Pieces of eight! Pieces of eight!', 'Arrr-mazing! Arrr-mazing!'],
    bad: ['Squawk! Wrong way, matey! Try again!', 'Arrr, not quite! Not quite!'],
    draw(W, t, act) {
      const fly = act >= 0 ? Math.sin(Math.PI * act) * 1.8 : 0, fl = act >= 0 ? 24 : 4;
      const B = X(W, T(0, fly + Math.abs(Math.sin(t * 2)) * .05, 0, 0, act >= 0 ? TAU * ease(act) : Math.sin(t * .7) * .3, Math.sin(t * 1.4) * .06));
      part(B, squawkBody);
      for (const s of [-1, 1]) part(B, wingP, T(s * .48, 1.15, -.05, 0, 0, s * (.25 + Math.abs(Math.sin(t * fl)) * (act >= 0 ? 1.3 : .2))));
    } },
  teddy: { name: 'Teddy Bonkers', snd: 'wind',
    greet: ['Hello! I\'m Teddy Bonkers! Welcome to Toy Planet! *click-click-click*', 'Hiya! Wind me up and let\'s play!'],
    good: ['Wind me up, that\'s RIGHT!', 'Toy-tally awesome!', 'Bonkers good!', '*squeak* Correct!'],
    bad: ['Oops, my gears say no! Try again.', 'Hmm, not quite. Give it another spin!'],
    draw(W, t, act) {
      const cyc = t % 9, droop = act < 0 && cyc > 6.5 && cyc < 8.6 ? Math.min(1, (cyc - 6.5) * 2) : 0, jolt = act < 0 && cyc >= 8.6 ? Math.sin((cyc - 8.6) / .4 * Math.PI) * .4 : 0;
      const jig = act >= 0 ? Math.sin(act * 30) : 0;
      const B = X(W, T(jig * .25, act >= 0 ? Math.abs(Math.sin(act * 15)) * .45 : jolt, 0, droop * .35, Math.sin(t * .5) * .2, jig * .2));
      part(B, teddyBody);
      for (const s of [-1, 1]) part(B, teddyArm, T(s * .52, 1.2, .05, act >= 0 ? -2.6 + jig * .4 : -droop * .3, 0, s * (act >= 0 ? .4 : .35 - droop * .2)));
      part(B, keyM, T(0, 1.0, -.48, 0, 0, t * (act >= 0 ? 18 : droop ? .2 : 2)));
    } },
  bubbles: { name: 'Bubbles the Space Whale', snd: 'whale',
    greet: ['Hellooooo, little astronaut! I\'m Bubbles! Welcome to Rainbow Planet!', 'Blub blub! You came all this way? You\'re amazing!'],
    good: ['Whale done!', 'That\'s fin-tastic!', 'Splash-tastic!', 'You\'re a rainbow superstar!'],
    bad: ['Ooh, not quite. Let\'s try again, sweetie!', 'Blub blub... have another go!'],
    draw(W, t, act) {
      const B = X(W, T(0, .6 + Math.sin(t * 1.2) * .35, 0, Math.sin(t * .9) * .05, Math.sin(t * .3) * .35, act >= 0 ? Math.sin(act * TAU) * .5 : Math.sin(t * .8) * .06));
      part(B, whaleBody); part(B, tailM, T(0, 2.2, -1.6, Math.sin(t * 2.5) * .3, 0, 0));
      if (act >= 0) { for (let k = 0; k < 8; k++) { const ph = (act * 2.5 + k / 8) % 1; E.draw(bubbleM, X(B, T(Math.sin(k * 2.3) * ph, 3.2 + ph * 2.2, .4 + Math.cos(k * 1.9) * ph, 0, 0, 0, .12 + ph * .12)), { alpha: .6 * (1 - ph), noShadow: true }); }
        E.draw(archM, X(B, T(0, 4.2, .4, 0, 0, 0, 1.4 * Math.min(1, act * 3))), { noShadow: true, alpha: Math.min(1, (1 - act) * 3) }); }
      else { const ph = (t * .8) % 1; E.draw(bubbleM, X(B, T(0, 3.2 + ph * 1.2, .4, 0, 0, 0, .1)), { alpha: .5 * (1 - ph), noShadow: true }); }
    } }
});

/* ---------- things on the faraway planets ---------- */
const duckM = mk(b => { sph(b, 0, .35, 0, .38, '#ffd21f', 6, .3, .45); sph(b, 0, .7, .18, .25, '#ffd21f', 6); b.add(G.cyl(.1, .02, .2, 8), T(0, .66, .45, Math.PI / 2), '#ff7a2f', 5); for (const s of [-1, 1]) sph(b, s * .11, .78, .36, .05, '#151530', 5); });
const blockM = mk(b => { b.add(G.rbox(1, 1, 1, .12), T(0, .5, 0), '#ffffff', 5); for (const [rx, ry] of [[0, 0], [0, Math.PI / 2], [0, Math.PI], [0, -Math.PI / 2]]) b.add(G.rbox(.5, .5, .04, .05), X(T(0, .5, 0, rx, ry, 0), T(0, 0, .51)), '#fff6d8', 5); });
const balloonM = mk(b => { sph(b, 0, 1.1, 0, .6, '#ff4a4a', 5, .75, .6); b.add(G.cyl(.08, .02, .14, 8), T(0, .32, 0), '#ff4a4a', 5); b.add(G.cyl(.01, .01, .9, 4), T(0, -.2, 0), '#ffffff', 6); });
const coinM = mk(b => { b.add(G.cyl(.45, .45, .1, 22), T(0, 0, 0, Math.PI / 2), '#ffcf3a', 5); b.add(G.torus(.38, .04, 0, TAU, 20, 5), T(0, 0, .05), '#e0a92c', 5); });
const chestM = mk(b => { b.add(G.rbox(1.2, .7, .8, .08), T(0, .35, 0), '#8a5a3a', 6); b.add(G.cyl(.4, .4, 1.2, 16, 0, Math.PI), T(0, .7, 0, 0, 0, Math.PI / 2), '#a0683f', 6); b.add(G.rbox(1.24, .1, .84, .03), T(0, .65, 0), '#ffcf3a', 5); b.add(G.rbox(.16, .22, .06, .03), T(0, .6, .42), '#ffcf3a', 5); });
const mapM = mk(b => { b.add(G.rbox(1, .04, .8, .02), T(0, .1, 0, 0, .3, 0), '#f2e2b8', 6); b.add(G.rbox(.3, .06, .06, .02), T(.1, .13, 0, 0, .8, 0), '#e8332a', 4); b.add(G.rbox(.3, .06, .06, .02), T(.1, .13, 0, 0, -.8, 0), '#e8332a', 4); });
const soldierM = mk(b => { b.add(G.cyl(.25, .25, .6, 14), T(0, .7, 0), '#e8332a', 5); b.add(G.cyl(.22, .22, .5, 14), T(0, .25, 0), '#2a3a8a', 5); sph(b, 0, 1.2, 0, .22, '#ffd8b8', 6); b.add(G.cyl(.2, .2, .45, 14), T(0, 1.55, 0), '#151530', 5); sph(b, 0, 1.2, .2, .04, '#151530', 5); for (const s of [-1, 1]) sph(b, s * .08, 1.25, .19, .03, '#151530', 5); b.add(G.rbox(.06, .5, .06, .02), T(.12, .7, .26, 0, 0, .7), '#ffffff', 5); });
const bugM = mk(b => { sph(b, 0, .4, 0, .22, '#fff07a', 4); sph(b, 0, .42, .2, .14, '#3a3a55', 6); for (const s of [-1, 1]) { sph(b, s * .2, .55, -.05, .18, '#dff7ff', 5, .04, .12); sph(b, s * .06, .46, .32, .03, '#ffffff', 4); } });
const gemM = mk(b => { b.add(G.cyl(.45, 0, .6, 6), T(0, .9, 0), '#ffffff', 5); b.add(G.cyl(0, .45, .5, 6), T(0, .35, 0), '#ffffff', 5); });
const locoM = mk(b => {
  b.add(G.rbox(1.6, .5, 3.2, .1), T(0, .5, 0), '#e8332a', 5); b.add(G.cyl(.6, .6, 2, 18), T(0, 1.2, .5, Math.PI / 2), '#2a6ad8', 5);
  b.add(G.cyl(.22, .32, .7, 12), T(0, 2.0, 1.1), '#151530', 5); b.add(G.rbox(1.5, 1.4, 1, .1), T(0, 1.4, -1.05), '#ffd21f', 5); b.add(G.rbox(1.7, .15, 1.2, .05), T(0, 2.15, -1.05), '#e8332a', 5);
  for (const s of [-1, 1]) for (const z of [-1, 0, 1.1]) b.add(G.cyl(.38, .38, .2, 16), T(s * .82, .38, z, 0, 0, Math.PI / 2), '#151530', 5);
  sph(b, 0, 1.2, 1.55, .25, '#fff3a0', 4);
});
const wagonM = mk(b => { b.add(G.rbox(1.6, .9, 2.4, .12), T(0, .75, 0), '#ffffff', 5); b.add(G.rbox(1.3, .2, 2.1, .05), T(0, 1.15, 0), '#fff6d8', 6); for (const s of [-1, 1]) for (const z of [-.8, .8]) b.add(G.cyl(.32, .32, .2, 14), T(s * .82, .32, z, 0, 0, Math.PI / 2), '#151530', 5); });
const topM = mk(b => { b.add(G.lathe([[0, 0], [.6, .5], [1.4, 1.1], [1.2, 1.5], [.2, 1.7], [.15, 2.3], [0, 2.3]], 22), T(), '#ffffff', 5); b.add(G.torus(1.35, .12, 0, TAU, 22, 6), T(0, 1.2, 0, Math.PI / 2), '#ff5fa8', 5); });
const cannonM = mk(b => { b.add(G.rbox(1.6, .5, 2, .1), T(0, .35, 0), '#8a5a3a', 6); b.add(G.cyl(.5, .38, 2.4, 16), T(0, 1.05, .2, -1.0), '#2a2a3a', 5); b.add(G.torus(.42, .08, 0, TAU, 14, 6), T(0, 1.65, 1.15, -1.0 + Math.PI / 2), '#ffcf3a', 5); for (const s of [-1, 1]) for (const z of [-.6, .6]) b.add(G.cyl(.35, .35, .15, 14), T(s * .85, .35, z, 0, 0, Math.PI / 2), '#5a3a2a', 6); });
const springM = mk(b => { for (let k = 0; k < 5; k++) b.add(G.torus(.9, .1, 0, TAU, 20, 6), T(0, .15 + k * .25, 0, Math.PI / 2), '#c9d2e8', 5); b.add(G.cyl(1.2, 1.2, .2, 22), T(0, 1.4, 0), '#ff5fa8', 5); });
const cloudM = mk(b => { for (const [x, y, z, r] of [[0, .6, 0, 1.4], [1.2, .5, .2, 1], [-1.2, .5, -.1, 1.05], [.4, 1.1, -.5, .9], [-.4, 1.0, .6, .85]]) sph(b, x, y, z, r, '#ffffff', 3); });
const xM = mk(b => { b.add(G.rbox(2.2, .08, .4, .05), T(0, .04, 0, 0, .78, 0), '#e8332a', 4); b.add(G.rbox(2.2, .08, .4, .05), T(0, .04, 0, 0, -.78, 0), '#e8332a', 4); });

/* ---------- hats for Blip ---------- */
const HAT = {
  party: { m: mk(b => { b.add(G.cyl(.3, 0, .7, 16), T(0, .38, 0), '#ff5fa8', 5); b.add(G.torus(.2, .04, 0, TAU, 14, 5), T(0, .25, 0, Math.PI / 2), '#ffd21f', 5); b.add(G.torus(.12, .035, 0, TAU, 14, 5), T(0, .5, 0, Math.PI / 2), '#38d6ff', 5); sph(b, 0, .76, 0, .09, '#ffd21f', 5); }) },
  crown: { m: mk(b => { b.add(G.cyl(.32, .32, .25, 20), T(0, .15, 0), '#ffcf3a', 5); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.cyl(.07, 0, .22, 6), T(Math.cos(a) * .3, .38, Math.sin(a) * .3), '#ffcf3a', 5); sph(b, Math.cos(a) * .32, .16, Math.sin(a) * .32, .05, ['#e8332a', '#38d6ff', '#4fdc6a'][k % 3], 5); } }) },
  pirate: { m: mk(b => { b.add(G.rbox(.95, .08, .5, .04), T(0, .1, 0), '#22223a', 5); sph(b, 0, .18, 0, .3, '#22223a', 5, .22, .3); sph(b, 0, .2, .27, .06, '#ffffff', 4); }) },
  cowboy: { m: mk(b => { b.add(G.cyl(.62, .62, .05, 24), T(0, .08, 0), '#a0683f', 6); b.add(G.cyl(.3, .26, .35, 18), T(0, .27, 0), '#a0683f', 6); b.add(G.cyl(.31, .31, .07, 18), T(0, .14, 0), '#22223a', 6); }) },
  chef: { m: mk(b => { b.add(G.cyl(.3, .3, .3, 18), T(0, .16, 0), '#ffffff', 6); for (const [x, z] of [[0, 0], [.15, .1], [-.15, .1], [.1, -.15], [-.1, -.15]]) sph(b, x, .42, z, .2, '#ffffff', 6); }) },
  propeller: { m: mk(b => { sph(b, 0, .06, 0, .38, '#e8332a', 5, .2, .38); b.add(G.rbox(.3, .04, .25, .02), T(0, .02, .38), '#38d6ff', 5); b.add(G.cyl(.03, .03, .2, 6), T(0, .3, 0), '#c9d2e8', 5); }),
    prop: mk(b => { b.add(G.rbox(.9, .03, .12, .02), T(0, .4, 0), '#ffd21f', 5); b.add(G.rbox(.12, .03, .9, .02), T(0, .4, 0), '#4fdc6a', 5); }) },
  wizard: { m: mk(b => { b.add(G.cyl(.55, .55, .05, 22), T(0, .06, 0), '#5a3ad8', 5); b.add(G.cyl(.28, .02, .9, 16), T(0, .5, -.05, -.15), '#5a3ad8', 5); for (let k = 0; k < 3; k++) b.add(starGeo(.1, .045, .03), T(Math.cos(k * 2) * .18, .3 + k * .18, .2), '#ffd21f', 4); }) },
  helmet: { m: mk(b => { b.add(G.torus(.42, .06, 0, TAU, 22, 6), T(0, -.02, 0, Math.PI / 2), '#c9d2e8', 5); }), glass: true }
};
const helmetGlass = mk(b => sph(b, 0, .5, 0, .62, '#cdeeff', 5));
