'use strict';
/* Bolt, the clumsy kitchen robot – and his pet vacuum dog. Every part is its own mesh so he can wobble. */
const TAU = Math.PI * 2;
const OL = { lijn: .035, lijnKl: [.05, .06, .17] };
const SPH = G.sphere(28, 18), SPHm = G.sphere(18, 11), SPHs = G.sphere(12, 7);
const lathe = (pr, s = 28) => G.lathe(pr, s);
const cylG = (r1, r2, h, s = 28) => lathe([[0, -h / 2], [r1, -h / 2], [r2, h / 2], [0, h / 2]], s);
const CY = cylG(1, 1, 1), CY8 = cylG(1, 1, 1, 8), CY6 = cylG(1, 1, 1, 6), CONE = cylG(1, .001, 1);
const tor = (R, r, s = 32, t = 12, a0 = 0, a1 = TAU) => G.torus(R, r, a0, a1, s, t);
const BOX = (w, h, d, r = .06) => G.rbox(w, h, d, r);
const ph = T;
const X = (a, b) => M4.mul(a, b);
const mk = f => { const b = new Build(); f(b); return b.mesh(); };
const mixc = (a, b, t) => { const A = typeof a === 'string' ? lin(a) : a, B = typeof b === 'string' ? lin(b) : b; return A.map((v, i) => v + (B[i] - v) * t); };

const CHROME = '#c9d3dd', DARK = '#363e52', RED = '#e5392f', SPONGE = '#f7d02c', SCRUB = '#3fa34d';
const PAINTS = [
  { id: 'orange', name: 'Pumpkin', c: '#ff8a1f', cost: 0 },
  { id: 'teal', name: 'Mint', c: '#21b5a8', cost: 25 },
  { id: 'red', name: 'Tomato', c: '#e5392f', cost: 25 },
  { id: 'purple', name: 'Grape', c: '#7a4fd0', cost: 35 },
  { id: 'pink', name: 'Bubblegum', c: '#ff6fb0', cost: 35 },
  { id: 'lime', name: 'Lime', c: '#8ccf2e', cost: 45 },
  { id: 'blue', name: 'Ocean', c: '#2f80e0', cost: 45 },
  { id: 'gold', name: 'Golden', c: '#f2b51b', cost: 200 }
];
const HEADS = [
  { id: 'toaster', name: 'Toaster', cost: 0 },
  { id: 'kettle', name: 'Kettle', cost: 60 },
  { id: 'fishbowl', name: 'Fishbowl', cost: 90 },
  { id: 'tv', name: 'Retro TV', cost: 120 },
  { id: 'vacuum', name: 'Vacuum', cost: 160 }
];

/* ---------- body parts (built once per paint / head) ---------- */
const BOLT = {};
function boltBody(paint) {
  return mk(b => {
    // cooking pot body with rim, rivets and a little window
    b.add(lathe([[0, 0], [.44, 0], [.5, .06], [.53, .3], [.53, .52], [.49, .6], [0, .6]], 32), ph(0, .55, 0), paint, 5);
    b.add(tor(.53, .045, 40, 10), ph(0, 1.12, 0, Math.PI / 2), DARK, 5);
    b.add(tor(.52, .035, 40, 8), ph(0, .6, 0, Math.PI / 2), DARK, 5);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(SPHs, ph(Math.sin(a) * .535, 1.03, Math.cos(a) * .535, 0, 0, 0, .03), CHROME, 5); }
    // round gauge window on the belly
    b.add(cylG(.17, .17, .05), ph(0, .86, .52, Math.PI / 2), CHROME, 5);
    b.add(cylG(.135, .135, .05), ph(0, .86, .535, Math.PI / 2), '#fffdf5', 5);
    for (let k = 0; k < 5; k++) { const a = -1 + k * .5; b.add(BOX(.012, .035, .01, .004), ph(Math.sin(a) * .1, .86 + Math.cos(a) * .1, .565, 0, 0, -a), DARK, 6); }
    // buttons and a lever
    for (const [x, c] of [[-.27, SCRUB], [-.36, '#ffcc1f'], [.27, '#2f80e0'], [.36, RED]]) b.add(SPHs, ph(x, .74 - Math.abs(x) * .2, .47 - Math.abs(x) * .12, 0, 0, 0, .05), c, 5);
    b.add(BOX(.2, .04, .03, .015), ph(0, .66, .5), DARK, 6);
    // pot handles as ears at the side
    for (const s of [-1, 1]) b.add(tor(.11, .03, 20, 8), ph(s * .6, 1.0, 0, 0, Math.PI / 2, 0), DARK, 5);
    // hips + shoulder bolts
    for (const s of [-1, 1]) { b.add(SPHm, ph(s * .22, .56, 0, 0, 0, 0, .1), DARK, 5); b.add(cylG(.08, .08, .06, 6), ph(s * .55, .96, 0, 0, 0, Math.PI / 2), CHROME, 5); }
    // power cord tail with a plug
    for (let k = 0; k < 7; k++) b.add(SPHs, ph(Math.sin(k * .9) * .05, .7 - k * .055, -.53 - k * .08, 0, 0, 0, .045), DARK, 6);
    b.add(BOX(.12, .1, .1, .03), ph(0, .3, -1.12), DARK, 6);
    for (const s of [-1, 1]) b.add(BOX(.02, .02, .08, .005), ph(s * .03, .3, -1.2), CHROME, 5);
    // neck spring
    for (let k = 0; k < 4; k++) b.add(tor(.11, .024, 16, 6), ph(0, 1.18 + k * .055, 0, Math.PI / 2), CHROME, 5);
  });
}
function boltLeg() {
  return mk(b => {
    b.add(CY, ph(0, -.2, 0, 0, 0, 0, .065, .4, .065), DARK, 5);
    b.add(SPHs, ph(0, -.22, .03, 0, 0, 0, .07), CHROME, 5); // knee bolt
    // sponge foot with holes and a green scrub sole
    b.add(BOX(.36, .17, .54, .07), ph(.02, -.47, .07), SPONGE, 6);
    b.add(BOX(.36, .06, .54, .03), ph(.02, -.57, .07), SCRUB, 6);
    for (const [x, z] of [[-.08, .2], [.1, .05], [-.05, -.08], [.1, .27], [0, .33]]) b.add(SPHs, ph(.02 + x, -.385, .07 + z, 0, 0, 0, .035, .012, .035), '#c99d0f', 6);
  });
}
function boltArm(side) {
  return mk(b => {
    for (let k = 0; k < 7; k++) b.add(tor(.065, .019, 14, 6), ph(side * (.06 + k * .065), -k * .045, 0, 0, Math.PI / 2, 0), CHROME, 5);
    const hx = side * .52, hy = -.36;
    if (side < 0) { // oven mitt with a heart patch
      b.add(BOX(.22, .3, .15, .07), ph(hx, hy, 0, 0, 0, .25), RED, 6);
      b.add(BOX(.1, .15, .11, .05), ph(hx + .13, hy + .08, .01, 0, 0, -.6), RED, 6);
      b.add(BOX(.25, .07, .17, .03), ph(hx - .02, hy + .16, 0, 0, 0, .25), '#fffdf5', 6);
      b.add(SPHs, ph(hx + .02, hy - .03, .08, 0, 0, 0, .045, .045, .015), '#ffd1e6', 6);
    } else { // whisk hand
      b.add(CY, ph(hx, hy + .1, 0, 0, 0, -.15, .035, .22, .035), DARK, 5);
      for (let k = 0; k < 5; k++) b.add(tor(.11, .011, 18, 5), ph(hx + .04, hy - .12, 0, 0, k * Math.PI / 5, -.15, 1, 1.6, 1), CHROME, 5);
    }
  });
}
function boltHead(kind) {
  return mk(b => {
    if (kind === 'kettle') {
      b.add(lathe([[0, -.38], [.42, -.38], [.48, -.2], [.46, .12], [.34, .32], [.12, .38], [0, .4]], 32), ph(0, 0, 0), '#8fd0e8', 5);
      b.add(SPHm, ph(0, .42, 0, 0, 0, 0, .09), DARK, 5);
      b.add(tor(.22, .04, 24, 8, 0, Math.PI), ph(0, .3, -.32, 0, 0, 0), DARK, 5);
      b.add(cylG(.07, .03, .35), ph(.42, -.02, 0, 0, 0, -1.0), '#8fd0e8', 5);
      b.add(tor(.46, .03, 32, 8), ph(0, -.36, 0, Math.PI / 2), DARK, 5);
    } else if (kind === 'fishbowl') {
      b.add(SPH, ph(0, 0, 0, 0, 0, 0, .5), '#cfefff', 4);
      b.add(tor(.3, .04, 24, 8), ph(0, .42, 0, Math.PI / 2), '#cfefff', 5);
      b.add(cylG(.4, .4, .08), ph(0, -.42, 0), DARK, 5);
    } else if (kind === 'tv') {
      b.add(BOX(1.05, .78, .7, .14), ph(0, 0, 0), '#b8784a', 6);
      b.add(BOX(.78, .58, .06, .1), ph(-.08, 0, .34), '#2b3248', 5);
      for (const y of [.14, -.1]) b.add(cylG(.05, .05, .06), ph(.4, y, .36, Math.PI / 2), '#e8d7b0', 5);
      for (const s of [-1, 1]) b.add(CY, ph(s * .18, .55, 0, 0, 0, s * .5, .015, .45, .015), DARK, 5);
    } else if (kind === 'vacuum') {
      b.add(CY, ph(0, 0, 0, 0, 0, 0, .46, .74, .46), '#e5392f', 5);
      b.add(cylG(.47, .47, .1), ph(0, .36, 0), DARK, 5);
      b.add(SPHm, ph(0, .44, 0, 0, 0, 0, .16, .08, .16), DARK, 5);
      for (let k = 0; k < 6; k++) b.add(tor(.08, .03, 14, 6), ph(-.45 - k * .04, .1 - k * .1, -.1, 0, Math.PI / 2, .4), '#555d70', 5);
    } else { // toaster
      b.add(BOX(1.1, .72, .72, .17), ph(0, 0, 0), CHROME, 5);
      b.add(BOX(1.12, .11, .74, .04), ph(0, -.3, 0), DARK, 5);
      for (const s of [-1, 1]) { b.add(BOX(.38, .05, .12, .02), ph(s * .25, .36, 0), '#2a2f40', 6); b.add(BOX(.42, .03, .16, .015), ph(s * .25, .345, 0), '#ff9b3d', 4); }
      b.add(BOX(.07, .26, .07, .02), ph(.58, 0, .12), DARK, 5);
      b.add(BOX(.13, .08, .13, .03), ph(.64, .13, .12), RED, 6);
      b.add(cylG(.06, .06, .04), ph(.57, -.15, .2, 0, 0, Math.PI / 2), '#ffcc1f', 5);
      for (let k = 0; k < 3; k++) b.add(BOX(.02, .3, .02, .005), ph(-.57, .02, -.15 + k * .15), '#9aa3ad', 5);
    }
    // antenna (bulb drawn separately so it can blink)
    b.add(CY, ph(-.3, .5, -.15, 0, 0, -.25, .02, .3, .02), DARK, 5);
    b.add(SPHs, ph(-.27, .36, -.15, 0, 0, 0, .05), CHROME, 5);
  });
}
const FACE = {};
function faceParts() {
  FACE.eye = mk(b => { b.add(SPH, ph(0, 0, 0, 0, 0, 0, .2, .22, .1), '#ffffff', 5); b.add(tor(.2, .02, 28, 6), ph(0, 0, .02, 0, 0, 0, 1, 1.1, 1), CHROME, 5); });
  FACE.pupil = mk(b => { b.add(SPH, ph(0, 0, 0, 0, 0, 0, .095, .105, .05), '#151826', 5); b.add(SPHs, ph(.03, .04, .04, 0, 0, 0, .028), '#ffffff', 4); });
  FACE.lid = mk(b => b.add(SPH, ph(0, 0, 0, 0, 0, 0, .21, .23, .11), CHROME, 5));
  FACE.brow = mk(b => b.add(BOX(.22, .05, .05, .02), ph(0, 0, 0), DARK, 6));
  FACE.grill = mk(b => { for (let k = -2; k <= 2; k++) b.add(BOX(.05, .11 - Math.abs(k) * .018, .03, .015), ph(k * .08, Math.abs(k) * .013, 0), '#2a2f40', 6); });
  FACE.oh = mk(b => { b.add(tor(.07, .025, 20, 6), ph(0, 0, 0), '#2a2f40', 6); b.add(SPHs, ph(0, 0, -.01, 0, 0, 0, .06, .06, .01), '#7a1f1f', 6); });
  FACE.nose = mk(b => { b.add(CY, ph(0, .02, .07, Math.PI / 2 - .3, 0, 0, .025, .2, .025), DARK, 5); b.add(lathe([[0, -.06], [.08, -.05], [.1, 0], [.09, .012], [0, -.03]]), ph(0, -.03, .17, -1.2), CHROME, 5); });
  FACE.cheek = mk(b => b.add(SPHs, ph(0, 0, 0, 0, 0, 0, .07, .045, .02), '#ff8fa8', 6));
  FACE.bulb = mk(b => b.add(SPHm, ph(0, 0, 0, 0, 0, 0, .1), '#ffd34d', 4));
  FACE.toast = mk(b => { b.add(BOX(.3, .36, .07, .06), ph(0, 0, 0), '#cf8a3e', 6); b.add(BOX(.26, .3, .074, .05), ph(0, 0, 0), '#f4d6a0', 6); b.add(SPHs, ph(-.06, .05, .04, 0, 0, 0, .05, .035, .01), '#f6c63b', 6); });
  FACE.fish = mk(b => { b.add(SPHm, ph(0, 0, 0, 0, 0, 0, .14, .1, .06), '#ff8a1f', 5); b.add(CONE, ph(-.17, 0, 0, 0, 0, Math.PI / 2, .08, .1, .03), '#ff8a1f', 5); });
  FACE.steam = mk(b => b.add(SPHm, ph(0, 0, 0), '#ffffff', 6));
  FACE.star = mk(b => { for (let k = 0; k < 5; k++) b.add(CONE, ph(0, 0, 0, 0, 0, k * TAU / 5 + Math.PI / 2, .1, .22, .05), '#ffd34d', 4); b.add(SPHs, ph(0, 0, 0, 0, 0, 0, .1, .1, .05), '#ffd34d', 4); });
}
const boltCache = {};
function boltParts(paint, head) {
  const key = paint + '|' + head;
  if (!boltCache[key]) boltCache[key] = { body: boltBody(PAINTS.find(p => p.id === paint)?.c || '#ff8a1f'), head: boltHead(head) };
  return boltCache[key];
}
function initBolt() { BOLT.leg = boltLeg(); BOLT.armL = boltArm(-1); BOLT.armR = boltArm(1); faceParts(); BOLT.dog = dogMesh(); BOLT.dogLeg = mk(b => b.add(CY, ph(0, -.06, 0, 0, 0, 0, .04, .12, .04), DARK, 5)); }

/* draw Bolt. o: {pos:[x,y,z], yaw, t, anim:'idle'|'walk'|'jump'|'fall'|'dizzy'|'happy'|'wave'|'sad'|'think', ph, paint, head, toast(0..1), blink, look:[x,y], scale} */
function drawBolt(o) {
  const t = o.t || 0, an = o.anim || 'idle', P = boltParts(o.paint || 'orange', o.head || 'toaster'), sc = o.scale || 1;
  let bob = Math.sin(t * 2.2) * .02, lean = 0, roll = 0, legL = 0, legR = 0, armL = 0, armR = 0, armLz = 0, armRz = 0, headTilt = Math.sin(t * 1.3) * .05, headYaw = Math.sin(t * .7) * .12, squash = 1, toastY = .06 + Math.sin(t * 3) * .01;
  let mood = 'happy', look = o.look || [Math.sin(t * .9) * .02, 0];
  if (an === 'walk') { const s = Math.sin(o.ph || t * 10); legL = s * .7; legR = -s * .7; armL = -s * .5; armR = s * .5; bob = Math.abs(Math.cos(o.ph || t * 10)) * .09; lean = .12; roll = Math.sin(o.ph || t * 10) * .07; headYaw = 0; headTilt = -Math.sin((o.ph || t * 10) * 2) * .05; }
  else if (an === 'run') { const s = Math.sin(o.ph || t * 14); legL = s * 1; legR = -s * 1; armL = -s * .8; armR = s * .8; bob = Math.abs(Math.cos(o.ph || t * 14)) * .14; lean = .22; roll = s * .1; headYaw = 0; }
  else if (an === 'jump') { legL = -.6; legR = .3; armLz = -1.2; armRz = 1.2; squash = 1.06; mood = 'wow'; toastY = .3; }
  else if (an === 'fall') { lean = -1.2; armLz = -1.6; armRz = 1.6; legL = .8; legR = -.4; mood = 'oh'; toastY = .5; }
  else if (an === 'dizzy') { roll = Math.sin(t * 5) * .18; headTilt = Math.sin(t * 7) * .25; mood = 'dizzy'; armLz = -.4; armRz = .4; toastY = .15; }
  else if (an === 'happy') { const h = Math.abs(Math.sin(t * 8)); bob = h * .35; squash = 1 + (1 - h) * .08; armLz = -2.3 + Math.sin(t * 16) * .3; armRz = 2.3 - Math.sin(t * 16) * .3; mood = 'wow'; toastY = .2 + h * .5; }
  else if (an === 'wave') { armRz = 1.2 + Math.sin(t * 9) * .3; armR = -.2; mood = 'happy'; headTilt = .12; }
  else if (an === 'sad') { lean = .2; headTilt = -.2; armLz = .15; armRz = -.15; mood = 'sad'; bob = 0; toastY = 0; }
  else if (an === 'think') { armRz = 1.5; armR = -1.2; headTilt = .18 + Math.sin(t * 2) * .05; mood = 'think'; look = [.03, .04]; }
  else if (an === 'push') { lean = .3; armL = -1.4; armR = -1.4; legL = Math.sin(t * 8) * .4; legR = -legL; }
  if (o.mood) mood = o.mood;
  const p = o.pos, root = X(ph(p[0], p[1] + bob, p[2], 0, o.yaw || 0, 0, sc), ph(0, 0, 0, lean, 0, roll, 1, squash, 1)), op = o.ol === false ? E.none : OL;
  E.draw(P.body, root, op);
  for (const [s, a] of [[-1, legL], [1, legR]]) E.draw(BOLT.leg, X(root, ph(s * .22, .56, 0, a)), op);
  E.draw(BOLT.armL, X(root, ph(-.58, .96, 0, armL, 0, -.15 + armLz)), op);
  E.draw(BOLT.armR, X(root, ph(.58, .96, 0, armR, 0, .15 + armRz)), op);
  const head = X(root, ph(0, 1.72, 0, headTilt * .3, headYaw, headTilt));
  E.draw(P.head, head, op);
  const kind = o.head || 'toaster', fz = kind === 'tv' ? .38 : kind === 'kettle' ? .44 : kind === 'vacuum' ? .47 : kind === 'fishbowl' ? .42 : .37, ex = kind === 'tv' ? -.08 : 0;
  // eyes, pupils, blinking lids, brows
  const blink = o.blink || ((t * 1000 % 3700) < 120);
  for (const s of [-1, 1]) {
    const e = X(head, ph(ex + s * .22, .08, fz, 0, 0, 0, kind === 'fishbowl' ? .8 : 1));
    E.draw(FACE.eye, e, op);
    let px = look[0], py = look[1];
    if (mood === 'dizzy') { const a = t * 9 * s; px = Math.cos(a) * .06; py = Math.sin(a) * .06; }
    E.draw(FACE.pupil, X(e, ph(px + (mood === 'think' ? .04 : 0), py + (mood === 'sad' ? -.05 : 0), .07)), E.none);
    if (blink || mood === 'sad') E.draw(FACE.lid, X(e, ph(0, blink ? 0 : .12, .005, 0, 0, 0, 1.02, blink ? 1 : .5, 1.05)), E.none);
    const br = mood === 'sad' ? -s * .4 : mood === 'wow' ? s * .1 : mood === 'think' ? (s > 0 ? -.3 : .2) : mood === 'oh' ? s * .2 : s * -.12;
    E.draw(FACE.brow, X(e, ph(0, mood === 'wow' || mood === 'oh' ? .36 : .3, .06, 0, 0, br)), E.none);
  }
  E.draw(FACE.nose, X(head, ph(ex, -.04, fz + .02, 0, 0, 0, .85)), E.none);
  const mouth = X(head, ph(ex, -.27, fz + .03));
  if (mood === 'oh' || mood === 'wow') E.draw(FACE.oh, X(mouth, ph(0, 0, 0, 0, 0, 0, mood === 'wow' ? 1.2 : 1)), E.none);
  else E.draw(FACE.grill, X(mouth, ph(0, 0, 0, 0, 0, mood === 'sad' ? Math.PI : 0, 1, mood === 'sad' ? .7 : 1)), E.none);
  for (const s of [-1, 1]) E.draw(FACE.cheek, X(head, ph(ex + s * .37, -.14, fz - .02)), E.none);
  const bulb = .6 + .4 * Math.sin(t * 6);
  E.draw(FACE.bulb, X(head, ph(-.34, .78, -.15, 0, 0, 0, .9 + bulb * .2)), { ...op, tint: mood === 'sad' ? [.5, .6, 1] : [1, .7 + bulb * .3, .4 + bulb * .3] });
  if (kind === 'toaster') { const ty = .28 + (o.toast != null ? o.toast : toastY); E.draw(FACE.toast, X(head, ph(.25, ty, 0, 0, 0, .08)), op); E.draw(FACE.toast, X(head, ph(-.25, .26 + Math.max(0, (o.toast != null ? o.toast : toastY) - .2) * .6, 0, 0, 0, -.05)), op); }
  if (kind === 'fishbowl') E.draw(FACE.fish, X(head, ph(Math.sin(t * 1.5) * .2, -.1, -.05, 0, Math.cos(t * 1.5) > 0 ? 0 : Math.PI, 0)), E.none);
  if (kind === 'kettle' && (mood === 'wow' || an === 'happy')) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; E.draw(FACE.steam, X(head, ph(.62 + u * .3, .2 + u * .6, 0, 0, 0, 0, .06 + u * .12)), { alpha: (1 - u) * .8, noShadow: true }); }
  if (mood === 'dizzy') for (let k = 0; k < 4; k++) { const a = t * 4 + k * TAU / 4; E.draw(FACE.star, X(head, ph(Math.cos(a) * .6, .75 + Math.sin(t * 7 + k) * .05, Math.sin(a) * .6, 0, a * 2, 0, .9)), { noShadow: true }); }
}

/* ---------- Dusty, the vacuum-cleaner dog ---------- */
function dogMesh() {
  return mk(b => {
    b.add(CY, ph(0, .32, 0, Math.PI / 2, 0, 0, .26, .7, .26), '#2fb3a7', 5);
    for (const z of [-.35, .35]) b.add(cylG(.27, .27, .06), ph(0, .32, z, Math.PI / 2), DARK, 5);
    b.add(SPHm, ph(0, .45, .5, 0, 0, 0, .22, .2, .2), '#2fb3a7', 5);
    for (const s of [-1, 1]) { b.add(SPHs, ph(s * .09, .52, .66, 0, 0, 0, .06), '#fff', 5); b.add(SPHs, ph(s * .09, .52, .7, 0, 0, 0, .03), '#151826', 5); b.add(BOX(.1, .22, .05, .03), ph(s * .2, .55, .45, 0, 0, s * .6), DARK, 6); }
    b.add(cylG(.08, .1, .14), ph(0, .38, .7, Math.PI / 2), DARK, 5);
    for (let k = 0; k < 5; k++) b.add(tor(.05, .018, 12, 5), ph(0, .35 + k * .05, -.4 - k * .03, Math.PI / 2 - k * .2), '#555d70', 5);
  });
}
function drawDog(o) {
  const t = o.t || 0, run = o.anim === 'walk', p = o.pos, hop = run ? Math.abs(Math.sin(t * 12)) * .08 : 0;
  const root = ph(p[0], p[1] + hop, p[2], 0, o.yaw || 0, run ? Math.sin(t * 12) * .06 : 0);
  E.draw(BOLT.dog, root, OL);
  for (const [x, z, k] of [[-.18, .3, 0], [.18, .3, 1], [-.18, -.3, 1], [.18, -.3, 0]]) E.draw(BOLT.dogLeg, X(root, ph(x, .14, z, run ? Math.sin(t * 12 + k * Math.PI) * .6 : 0)), OL);
}
