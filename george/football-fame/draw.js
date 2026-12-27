'use strict';
/* Drawing the world, the labels above things, the camera, the picture quality and the main loop. */

let camF = .95, camW = 0, SCORETEX = null, CLUBTEX = null, signsReady = false, VIEW = null;
const darkOn = c => c === '#ffcc1f' || c === '#f2b51b' || c === '#ffffff';
function clubTex() { CLUBTEX = textTex([club().name.toUpperCase()], { bg: club().col, c: darkOn(club().col) ? '#13203d' : '#ffffff', w: 640, h: 128, fs: 88, r: 12 }); }
function scoreTex() {
  if (SCORETEX) return SCORETEX;
  const M = MATCH;
  return SCORETEX = M ? textTex([`${TR(club().short)} ${M.us} - ${M.them} ${TR(M.opp.short)}`, `${M.min}'`], { bg: '#10152b', c: '#ffcc1f', c2: '#ffffff', w: 768, h: 160, fs: 84, sub: .62, r: 4 })
    : textTex([`GOALS TODAY: ${S.goals}`, `${club().name}`], { bg: '#10152b', c: '#ffcc1f', c2: '#ffffff', w: 768, h: 160, fs: 76, sub: .62, r: 4 });
}
const clubRGB = () => RGB(club().col);
const UP = [0, 1, 0];
// keep the camera out of buildings: slide it closer to George when a wall is in between
function camClip(p, eye) {
  const from = add(p, [0, 1.4, 0]); let best = 1;
  const inside = q => { for (const s of ALLSOL) { if (s.r != null || (s.h ?? 9) < 2.5 || q[1] > (s.h ?? 9)) continue; if (q[0] > s.x0 - .3 && q[0] < s.x1 + .3 && q[2] > s.z0 - .3 && q[2] < s.z1 + .3) return true; }
    for (const s of homeSolids()) if (q[0] > s[0] - .3 && q[0] < s[1] + .3 && q[2] > s[2] - .3 && q[2] < s[3] + .3 && q[1] < 8) return true; return false; };
  for (let i = 1; i <= 12; i++) { const u = i / 12; if (inside(mix3(from, eye, u))) { best = Math.max(.15, (i - 1) / 12); break; } }
  return mix3(from, eye, best);
}

/* ---------- the big screen shows the game itself (the previous picture), with the score underneath ---------- */
const LIVE = { t: 0, tex: null, on: 0 };
function liveShot(dt) {
  const gl = E.gl, T_ = E.T; if (!E.post || !T_ || E.q < 1) { LIVE.on = 0; return; } LIVE.t -= dt; if (LIVE.t > 0) return; LIVE.t = .09;
  if (!LIVE.tex) { LIVE.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, LIVE.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 384, 216); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); LIVE.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, LIVE.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, LIVE.tex, 0); }
  const a = T_.w / T_.h, k = 16 / 9, w = a > k ? T_.h * k : T_.w, h = a > k ? T_.h : T_.w / k, x = (T_.w - w) / 2, y = (T_.h - h) / 2; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T_.cf); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, LIVE.f); gl.blitFramebuffer(x | 0, y | 0, (x + w) | 0, (y + h) | 0, 0, 0, 384, 216, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, LIVE.f); gl.colorMask(false, false, false, true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); LIVE.on = 1;
}
const QUADF = mk(b => b.add({ ...QUAD, t: [0, 0, 1, 0, 1, 1, 0, 1], ok: 0 }, T(), '#ffffff', MT.flat));

function drawWorld() {
  // goals with their nets
  for (const g of GOALS) { if (!vis(g.x, g.z, 120)) continue; E.draw(g.fr, g.M, OL); g.net.draw(g.M); }
  // the board over the entrance, the big screen
  if (CLUBTEX) for (const [z, r] of [[-9.38, Math.PI], [-9.02, 0]]) E.draw(QUADM, T(0, 4.4, z, 0, r, 0, 5.4, 1.08, 1), { tex: CLUBTEX, noSh: true });
  if (vis(EX + 17, -30, 140)) { const M = (y, w, h) => T(EX + 16.82, y, -30, 0, -Math.PI / 2, 0, w, h, 1), big = BIGTXT.t > 0; if (big) E.draw(QUADM, M(14, 13.4, 7.5), { tex: BIGTXT.tex, noSh: true, tint: [.8 + .3 * Math.sin(time * 9) ** 2, 1, 1].fill(.85 + .35 * Math.sin(time * 9) ** 2) }); else { if (LIVE.on) { E.draw(QUADF, M(15.05, 13.3, 5.3), { tex: LIVE.tex, noSh: true }); E.draw(QUADM, T(EX + 16.78, 17.2, -34.9, 0, -Math.PI / 2, 0, 2.2, .6, 1), { tex: rtex('live', () => textTex(['● LIVE'], { bg: '#e3262b', c: '#ffffff', w: 224, h: 64, fs: 46, r: 14 })), noSh: true }); } E.draw(QUADM, LIVE.on ? M(11.3, 13.3, 2.1) : M(14, 13.3, 5), { tex: scoreTex(), noSh: true }); } }
  drawHood();
  // pigeons and ducks
  for (const p of PIGEONS) { if (!vis(p.x, p.z, 50)) continue; const M = T(p.x, p.y, p.z, 0, p.yaw, 0, 1.3); E.draw(pigeonM, X(M, T(0, p.fly > 0 ? 0 : Math.abs(Math.sin(p.ph)) * .03, 0, p.fly > 0 ? 0 : Math.max(0, Math.sin(p.ph * .7)) * .5, 0, 0)), OL);
    if (p.fly > 0) for (const s of [-1, 1]) E.draw(wingM, X(M, T(s * .08, .22, 0, 0, s > 0 ? 0 : Math.PI, Math.sin(time * 30) * .8)), OL); }
  if (vis(-50, 24, 70)) for (const d of DUCKS) { const x = -50 + Math.cos(d.a) * d.r, z = 24 + Math.sin(d.a) * d.r; E.draw(duckM, T(x, .06 + Math.sin(time * 3 + d.r) * .02, z, 0, -d.a, 0, 1.2), OL); if (Math.random() < .03) PT.add({ p: [x, .09, z], k: 8, c: [1, 1, 1], a: .35, s0: .2, s1: .9, life: 1.6, st: .3, rot: 0 }); }
  // the ice-cream truck
  if (vis(TRUCK.x, TRUCK.z, 110)) { const TM = T(TRUCK.x, 0, TRUCK.z, 0, TRUCK.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0); E.draw(truckM, TM, OL);
    const stop = TRUCK.stop > 0, root = drawKid({ huid: 2, haar: 'krullen', hk: 0, kit: 'npc_ice' }, { M: X(TM, T(.45, .78, 1.6, 0, 0, 0, 1.05)), t: time + 7, anim: stop ? 'zwaai' : 'zit', name: 'SCOOP', num: '' });
    E.draw(paperHatM, X(root, T(0, 1.6, 0, -.1)), OL); if (ENV.nite) E.light(M4.pt(TM, [-1.6, 2.2, -.6]).slice(0, 3), 7, [1, .7, .8]);
    if (TRUCK.serve > 0) { TRUCK.serve -= 1 / 60; E.draw(iceConeM, X(TM, T(-1.45, 1.8, -.6)), OL); }
    E.draw(QUADM, X(TM, T(-1.23, 3.3, -.6, 0, -Math.PI / 2, 0, 2.5, .56, 1)), { tex: rtex('truckSign', () => textTex(['ICE CREAM'], { bg: '#ff5fa8', c: '#ffffff', w: 512, h: 112, fs: 74 })), noSh: true });
    E.draw(QUADM, X(TM, T(1.19, 1.9, -.75, 0, Math.PI / 2, 0, 2.6, .9, 1)), { tex: rtex('truckSign2', () => textTex(['MR. SCOOP', 'ice cream · free for stars!'], { bg: '#ffffff', c: '#ff5fa8', c2: '#13203d', w: 512, h: 176, fs: 70 })), noSh: true }); }
  // sprinklers: real fountains of drops
  for (const [x, z] of SPRINK) { const up = sprinkOn > 0 ? Math.min(1, sprinkOn * 2, (9 - sprinkOn) * 3) : 0; if (up > .02) E.draw(G_SPRINK, T(x, -.3 + up * .45, z), OL); if (up > .5) for (let k = 0; k < 4; k++) { const a = time * 2.2 + k * TAU / 4 + rr(-.1, .1), q = rr(2.4, 5.4); PT.add({ p: [x, .4, z], v: [Math.cos(a) * q, rr(3, 4.6), Math.sin(a) * q], k: 1, c: [.8, .94, 1], a: .7, s0: .035, s1: .07, life: .95, gr: 9 }); } }
  // Hovey the fox
  if (MODE === 'title') { FOX.p[0] = -1.95; FOX.p[2] = PC[1] + 3.95; FOX.yaw = .14; FOX.copy = time % 13 < 5 ? 1 : 0; FOX.k = 0; FOX.party = time % 13 > 9.4 ? 1 : 0; }
  if (RES && RES.anim !== 'think') { FOX.p[0] = PLY.x - (innerWidth < innerHeight ? 1.15 : 1.6); FOX.p[2] = PLY.z - 1.25; FOX.yaw = .3; FOX.copy = 0; FOX.party = RES.anim === 'beker' ? 1 : 0; }
  if (vis(FOX.p[0], FOX.p[2], 70)) { const party = FOX.party > 0 || crowdJump > 0, cop = FOX.copy > 0, b = party ? Math.abs(Math.sin(time * 8)) * .4 : Math.abs(Math.sin(time * 2.2)) * .06;
    const spin = cop && FOX.k === 2 ? time * 6 : 0, M = T(FOX.p[0], b, FOX.p[2], 0, FOX.yaw + spin + (cop ? 0 : Math.sin(time * 1.3) * .2), cop && FOX.k === 1 ? Math.sin(time * 3) * .3 : 0, MODE === 'title' ? .84 : .95);
    E.draw(foxM, M, OL); E.draw(FOXBACK, M, { tex: shirtTex('HOVEY', 1, '#a3141a'), noSh: true, alpha: .9999 }); E.draw(FOXFRONT, M, { tex: crestTex(1, '#c81f28', 'LEERPRET'), noSh: true, alpha: .9999 }); E.draw(foxTailM, X(M, T(0, .62, -.42, 0, Math.sin(time * 6) * .4, 0)), OL);
    for (const s of [-1, 1]) { const up = party || cop ? 2.6 + Math.sin(time * 9 + s) * .4 : .3 + Math.sin(time * 2 + s) * .15; E.draw(foxArmM, X(M, T(s * .6, 1.36, 0, 0, 0, s * up)), OL); } }
  // the keeper on the east goal during free play
  if (!MG && vis(HL, PC[1], 80)) { const K = KEEPER, fly = Math.abs(K.dive), M = T(K.x, fly * .35, K.z, 0, -Math.PI / 2, 0); drawKid({ huid: 2, haar: 'kort', hk: 0, kit: 'gk' }, { M: X(M, X(T(0, .75, 0, 0, 0, K.dive * 1.25), T(0, -.75, 0, 0, 0, 0, 1.2))), t: time, anim: fly > .25 ? 'vlieg' : K.hold > 0 ? 'juich' : K.sad > 0 ? 'think' : BALLS[0].p[0] > -5 ? 'klaar' : 'sta', name: 'KEVIN', num: 1 }); }
  // Coach Bart outside the clubhouse
  if (vis(SPOT.coach[0], SPOT.coach[2], 70)) drawKid({ huid: 1, haar: 'kort', hk: 0, kit: 'training' }, { M: T(SPOT.coach[0], 0, SPOT.coach[2], 0, Math.atan2(PLY.x - SPOT.coach[0], PLY.z - SPOT.coach[2]), 0, 1.4), t: time + 3, anim: Math.hypot(PLY.x - SPOT.coach[0], PLY.z - SPOT.coach[2]) < 6 ? 'zwaai' : 'sta', name: 'COACH', num: '' });
  // training spots: a glowing ring and a floating ball
  if (!MG && MODE !== 'title') for (const k of TRAIN) { const p = SPOT[k]; if (!vis(p[0], p[2], 80)) continue; E.draw(ringM, T(p[0], .05, p[2], 0, time, 0, 1.2 + Math.sin(time * 3) * .08, .5, 1.2 + Math.sin(time * 3) * .08), GLOWY); E.draw(ballM, T(p[0], 1.6 + Math.sin(time * 2 + p[0]) * .2, p[2], time * 1.5, time, 0, .3), OL); if (Math.random() < .06) { const a = Math.random() * TAU; PT.add({ p: [p[0] + Math.cos(a) * 1.2, .1, p[2] + Math.sin(a) * 1.2], v: [0, rr(.5, 1.2), 0], k: 2, c: [1, .85, .3], s0: .16, s1: 0, life: .9 }); } }
  // balls
  if (MODE !== 'title' && !(MG && (MG.kind === 'idle' || MG.kind === 'intro'))) for (const b of activeBalls()) drawBall(b);
  // pets
  if (S.pet && S.pet !== 'parrot' && !MG) drawPet();
  drawExtras();
}
function drawPet() { const hop = PET.hop > 0 ? Math.abs(Math.sin(PET.hop * 12)) * .4 : Math.abs(Math.sin(PET.ph)) * .06, M = T(PET.x, hop, PET.z, 0, PET.yaw, 0, 1.25); E.draw(petM[S.pet], M, OL); if (S.pet === 'dog') E.draw(tailM, X(M, T(0, .45, -.34, -.8, 0, Math.sin(time * 18) * .6)), OL); }
const G_SPRINK = mk(b => { b.add(G.cyl(.12, .12, .5, 12), T(0, .25, 0), '#2a2d35', MT.gloss); b.add(G.puck(.18, .12, .03, 14), T(0, .52, 0), '#3fe08a', MT.gloss); });
const G_POLE = mk(b => { for (let k = 0; k < 6; k++) b.add(G.cyl(.06, .06, .32, 10), T(0, -.04 + k * .32, 0), k % 2 ? '#ffffff' : '#e3262b', MT.gloss); b.add(SPHt, T(0, 1.8, 0, 0, 0, 0, .1), '#ffc51f', MT.metal); });
const snowBallM = mk(b => { b.add(G.sphere(28, 18), T(), '#ff7a1a', MT.gloss); for (let k = 0; k < 12; k++) { const y = 1 - 2 * (k + .5) / 12, r = Math.sqrt(1 - y * y), a = k * 2.4, v = [Math.cos(a) * r, y, Math.sin(a) * r]; b.add(G.lathe([[.27, 0], [.25, .03], [0, .06]], 5), X(T(v[0] * .955, v[1] * .955, v[2] * .955), basisY(v)), '#20222c', MT.gloss); } });
function drawBall(b) { const g = b.r || BR; E.draw(b.basket ? basketM : wx().snow ? snowBallM : ballM, X(T(...b.p), T(0, 0, 0, b.rx, 0, b.rz, g)), OL); if (b.v && Math.hypot(b.v[0], b.v[2]) > 11) b.tr = [...(b.tr || []).slice(-9), b.p.slice()]; else if (b.tr) b.tr = b.tr.length > 1 ? b.tr.slice(1) : null; if (b.tr && b.tr.length > 1) { const n = b.tr.length; E.strip(b.tr.map((p, k) => { const q = b.tr[Math.min(n - 1, k + 1)], o = b.tr[Math.max(0, k - 1)], d = V.norm(V.sub(q, o)), e = V.norm(V.sub(camE, p)), s = V.norm(V.cross(d, e)); return [p, s, g * .8 * k / n, [1, 1, 1, .34 * k / n]]; })); } }

let cupM = null;
function drawMe() {
  const R = RIDES.find(r => r.id === S.ride);
  let p = mePos(), yaw = PLY.yaw, anim = PLY.anim;
  if (MG && (MG.hideMe || MG.kind === 'idle' || MG.kind === 'intro')) return; if (MG && MG.kind === 'shot' && MG.phase === 'after') anim = MG.ok ? ['dans1', 'dans2', 'juich', 'dans4'][PLY.danceK % 4] : 'think'; if (MG && MG.kind === 'pass' && MG.phase === 'after') anim = 'juich';
  const flipR = PLY.flip > 0 ? -TAU * ease(1 - PLY.flip) : 0;
  let M = T(p[0], p[1], p[2], 0, yaw, dizzy > 0 ? Math.sin(time * 9) * .12 : 0, 1.15);
  if (PLY.diveR) M = X(T(p[0], p[1] + .8, p[2], 0, yaw, PLY.diveR), T(0, -.8, 0, 0, 0, 0, 1.15));
  if (flipR) M = X(M, X(T(0, .8, 0, flipR, 0, 0), T(0, -.8, 0)));
  if (R) { const RM = T(p[0], p[1], p[2], 0, yaw, R.fly ? Math.sin(time) * .05 : -PLY.lean * .12, 1.15); E.draw(rideM[R.id], RM, OL);
    if (R.fly) E.draw(rotorM, X(RM, T(0, 2.34, .2, 0, time * 25, 0)), OL); if (ENV.nite) E.light(M4.pt(RM, [0, .9, 1.4]).slice(0, 3), 12, [1.3, 1.2, .9], V.norm([Math.sin(yaw), -.2, Math.cos(yaw)]), .75);
    const seat = { bike: [.95, -.3], scooter: [.95, -.35], kart: [.35, -.35], car: [.5, -.3], heli: [.75, .1] }[R.id]; M = X(RM, T(0, seat[0] - .45, seat[1], 0, 0, 0, 1)); anim = 'zit'; }
  if (PLY.nap > 0) { M = X(T(p[0], .78, p[2], 0, 0, 0, 1.15), T(0, 0, 0, -Math.PI / 2, 0, 0)); anim = 'sta'; }
  if (PLY.sit > 0 && !R) M = X(M, T(0, (ROOM ? .22 : 0) + (PLY.hs || 0) / 1.15, 0));
  const cup = PLY.cup > 0 && !R && !MG && PLY.mv < .3 && PLY.kick <= 0; if (cup) anim = 'beker'; else if (RES) anim = RES.anim; // the match is won: up with the cup!
  const jam = (WX === 'rain' && PLY.mv < .1 && !MG && !ROOM && !R && anim === 'sta');
  drawKid(MG && MG.kind === 'save' ? { ...myLook(), kit: 'gk' } : myLook(), { M, t: time, anim, ph: PLY.ph, hold: !!HELD, k: PLY.kick > 0 ? 1 - PLY.kick : PLY.k, name: S.name, num: S.num, mood: dizzy > 0 || PLY.freeze > 0 ? 'oh' : PLY.mood || null, dizzy: dizzy > 0, brolly: jam ? '#e3262b' : null }); MEHEAD = KIDHEAD;
  if (cup && KIDHAND) { cupM = cupM || mk(b => cupR(b, 0, 0, 0, 1, '#ffd83a')); E.draw(cupM, X(T(KIDHAND[12], KIDHAND[13] + .02, KIDHAND[14], 0, yaw, 0), T(.2, 0, .1, 0, 0, -.16 + Math.sin(time * 4.4) * .1, 1.55)), { ...OL, em: .1 }); if (Math.random() < .25) PT.add({ p: [KIDHAND[12] + rr(-.1, .6), KIDHAND[13] + rr(.2, 1), KIDHAND[14] + rr(-.1, .4)], v: [0, .25, 0], k: 1, c: [1.4, 1.2, .6], s0: rr(.03, .07), life: .5, gr: 0, a: .9 }); }
  if (HELD && KIDHAND) { const hm = { cone: iceConeM, waffle: waffleM, banana: bananaM, box: boxHeldM, fries: friesHeldM, flowers: flowersHeldM }[HELD.m]; const up = HELD.m === 'cone' || HELD.m === 'fries' || HELD.m === 'flowers'; E.draw(hm, X(KIDHAND, T(0, up ? .1 : .04, .05, HELD.m === 'waffle' ? 1.2 : up ? .85 : 0, 0, 0, 1.3)), OL); }
  if (PLY.nap > 0) for (let k = 0; k < 3; k++) { const u = (time * .5 + k / 3) % 1; E.draw(QUADM, T(p[0] + u * .6, 1.3 + u * 1.2, p[2] - .6, 0, 0, 0, .35 + u * .2, .35 + u * .2, 1), { tex: rtex('zzz', () => textTex(['Z'], { w: 128, h: 128, fs: 110, c: '#2f80e0' })), alpha: 1 - u, noSh: true }); }
  if (PLY.wet > 0 && Math.random() < .5) PT.add({ p: [p[0] + rr(-.3, .3), p[1] + rr(.5, 1.7), p[2] + rr(-.3, .3)], v: [0, -.5, 0], k: 1, c: [.7, .88, 1], s0: .035, life: .5, gr: 6, a: .9 });
  if (S.pet === 'parrot') E.draw(petM.parrot, X(M, T(.32, 1.42, -.05, 0, Math.sin(time) * .3, 0, 1)), OL);
  if (dizzy > 0) for (let k = 0; k < 4; k++) { const a = time * 5 + k * TAU / 4; E.draw(starM, T(p[0] + Math.cos(a) * .6, p[1] + 2.15 + Math.sin(time * 7 + k) * .05, p[2] + Math.sin(a) * .6, 0, a * 2, 0, .14), OLs); }
  // dust and sparks behind running feet
  if (PLY.mv > .55 && !PLY.air && !R && !ROOM && Math.random() < .35) { const wet = ENV.wet, sn = ENV.snow; PT.add({ p: [p[0] + rr(-.15, .15), .08, p[2] + rr(-.15, .15)], v: [rr(-.5, .5), rr(.4, 1), rr(-.5, .5)], k: wet || sn ? 1 : 0, c: sn ? [1, 1, 1] : wet ? [.75, .88, 1] : onPitch(p[0], p[2]) ? [.45, .7, .28] : [.8, .74, .62], a: wet || sn ? .8 : .3, s0: wet || sn ? .04 : .08, s1: wet || sn ? .03 : .28, life: .45, gr: wet || sn ? 5 : 0 }); }
  if (PLY.sugar > 0 && PLY.mv > .5) for (let k = 0; k < 2; k++) PT.add({ p: [p[0] - Math.sin(yaw) * .5 + rr(-.2, .2), p[1] + rr(.2, 1.2), p[2] - Math.cos(yaw) * .5 + rr(-.2, .2)], k: 2, c: [1, .85, .25], s0: .3, s1: 0, life: .45 });
}
const OLs = { ...OL, noSh: true }, onPitch = (x, z) => Math.abs(x) < HL + 3 && Math.abs(z - PC[1]) < HW + 3;
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c || f.mode !== 'walk') continue; if (dist(c.pos, camE) > 160) continue;
    const look = { huid: f.huid, haar: f.haar, hk: f.hk, g: f.g, acc: f.acc, kit: f.kit, hat: f.hat }, R = RIDES.find(r => r.id === c.ride);
    let M = T(...c.pos, 0, c.yaw, 0, 1.15);
    if (R) { E.draw(rideM[R.id], M, OL); if (R.fly) E.draw(rotorM, X(M, T(0, 2.34, .2, 0, time * 25, 0)), OL); const seat = { bike: [.95, -.3], scooter: [.95, -.35], kart: [.35, -.35], car: [.5, -.3], heli: [.75, .1] }[R.id]; M = X(M, T(0, seat[0] - .45, seat[1])); }
    drawKid(look, { M, t: time + id.length, anim: R ? 'zit' : f.emo && f.emo.e === '👋' ? 'zwaai' : c.anim, ph: f.ph, name: '', num: f.num }); }
}

/* ---------- labels above things ---------- */
const merkDiv = $('#merkers'), pool = []; let poolN = 0;
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } e.className = 'merk ' + (cls || ''); e.hidden = false; return e; }
const project = p => VIEW ? E.project(VIEW, p) : { x: 0, y: 0, ok: false };
function place(el, wp) { const q = project(wp); if (!q.ok || q.x < -40 || q.x > innerWidth + 40 || q.y < 40 || q.y > innerHeight + 40) { el.hidden = true; return; } el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`; }
const TRAIN = ['penalty', 'freekick', 'header', 'keeper', 'passing', 'dribble', 'sprint'];
const LABELS = [['coach', '⚽ Coach Bart', 'doel'], ['shop', '🏠 Dream Shop'], ['bank', '🐷 Piggy Bank'], ['waffle', '🧇 Waffles'], ['penalty', '🎯 Penalty'], ['freekick', '🧱 Free kick'], ['header', '💥 Header'], ['keeper', '🧤 Keeper'], ['passing', '🔁 Passing'], ['dribble', '🔢 Dribble'], ['sprint', '🏃 Sprint'], ['mascot', '🦊 Hovey'], ['home', '🏠 My home'], ['tramp', '🤸 Trampoline']];
// far away: only a small round picture. Close by: the words too
const tag = (txt, near, cls) => { const i = txt.indexOf(' '); return poolEl(near || i < 1 ? `<b>${txt}</b>` : `<i>${txt.slice(0, i)}</i>`, cls); };
function markers() {
  poolN = 0;
  if (MODE === 'walk' && ROOM) { let best = null, bd = 4.2; const L = ROOM.opts.map(q => { const dd = Math.hypot(ROOM.o[0] + q.p[0] - PLY.x, ROOM.o[2] + q.p[1] - PLY.z); if (dd < bd) { bd = dd; best = q; } return [q, dd]; }); if (PLY.sit <= 0 && PLY.nap <= 0) for (const [q, dd] of L) if (dd >= 1.6) place(tag(q.label, q === best), [ROOM.o[0] + q.p[0], 1.9, ROOM.o[2] + q.p[1]]);
    place(tag('🚪 Exit', PLY.z - ROOM.o[2] > ROOM.d / 2 - 2.6, 'doel'), [ROOM.o[0], 1.0, ROOM.o[2] + ROOM.d / 2 - .1]); }
  else if (MODE === 'walk' && !MG) {
    for (const [k, txt, cls] of LABELS) { const p = SPOT[k], d = Math.hypot(p[0] - PLY.x, p[2] - PLY.z); if (d > 38 || d < 2.5) continue; const f = k === 'coach' && S.matches === 0; place(tag(txt, d < 13 || f, f ? 'doel' : cls), add(p, [0, k === 'coach' ? 3.2 : k === 'mascot' ? 3.6 : k === 'home' ? 2.2 : 2.4, 0])); }
    if (NETS) for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>⚽ ${esc(f.name)}</b>`, 'vriend'), add(fp, [0, 2.6, 0])); }
    if (myEmo) place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, 2.4, 0]));
    hoodMarks(poolEl, place);
  }
  for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0) { praat.hidden = true; return; } sayT -= dt;
  const wp = sayAt === 'me' ? add(mePos(), [0, 2.4, 0]) : sayAt;
  let q = project(wp); praat.hidden = false;
  if (!q.ok || q.x < 0 || q.x > innerWidth || q.y < 80 || q.y > innerHeight) q = { x: innerWidth / 2, y: 190 };
  const w = praat.offsetWidth / 2; praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 120, innerHeight - 20) + 'px';
}

/* ---------- picture quality: too slow? Then a slightly smaller picture first, and after that a simpler one. Fast again? Back up, step by step ---------- */
const PF = { n: 0, s: 0, skip: 2.5, bad: 0, ok: 0, wait: 6, stuck: 0, top: 0, base: 60, up: null, t: 0, test: 0 };
const pfFloor = () => E.q > 0 ? clamp(1.1 / Math.min(window.devicePixelRatio || 1, 2), .55, .9) : .42, autoQ = () => typeof S.q_ !== 'number';
function lowerQ(n = 1) { if (!autoQ() || E.q < 1) return false; S.qa = Math.max(0, E.q - n); E.setQ(S.qa); setScene(1); save(); return true; }
function pfDown(f) {
  PF.ok = PF.top = 0; if (PF.up) { if (PF.t - PF.up.t < 12) { E.scale = PF.up.s; PF.wait = Math.min(240, PF.wait * 2); PF.up = null; PF.skip = .6; return; } PF.up = null; }
  const s0 = E.scale, lo = pfFloor(), k = f / PF.base; if (f < 9) { lowerQ(2); E.scale = pfFloor(); } else { if (s0 > lo + .02) E.scale = Math.max(lo, s0 * clamp(Math.sqrt(k), .6, .92)); if (f * (s0 / E.scale) ** 2 < PF.base * .66 || s0 <= lo + .02) lowerQ(); } PF.skip = .6;
}
// gives true when this frame must not be drawn: an empty frame tells whether the game is slow, or the browser holds back (a covered window ticks once a second)
function perf(raw) {
  if (PF.test) { if (raw < .6) { PF.test = 0; pfDown(2); return false; } if (--PF.test === 0) { PF.skip = 8; return false; } return true; }
  if (PF.skip > 0) { PF.skip -= Math.min(raw, .3); return false; }
  PF.t += raw; if (raw > .25) { PF.n = PF.s = 0; if (++PF.stuck >= 5) { PF.stuck = 0; if (raw > .7) { PF.test = 3; return true; } pfDown(2); } return false; } PF.stuck = 0;
  PF.n++; PF.s += raw; if (PF.s < 1.1) return false; const f = PF.n / PF.s; PF.n = PF.s = 0; if (PF.base < 60 && f > 40) PF.base = 60;
  if (f > 24 && f < 33 && E.scale <= pfFloor() + .03 && E.q === 0) PF.base = 30; // some phones never go faster than 30
  if (f < PF.base * .7) { PF.ok = PF.top = 0; if (++PF.bad >= 2) { PF.bad = 0; pfDown(f); } return false; } PF.bad = 0;
  if (f < PF.base * .92) { PF.ok = PF.top = 0; return false; }
  if (E.scale < .99) { if ((PF.ok += 1.1) > PF.wait) { PF.ok = 0; PF.up = { s: E.scale, t: PF.t }; E.scale = Math.min(1, E.scale + .12); PF.skip = .4; } }
  else if (autoQ() && S.qa !== undefined && S.qa < (coarse ? 1 : 2) && (S.qaUp || 0) < 2 && ++PF.top > 40) { PF.top = 0; S.qaUp = (S.qaUp || 0) + 1; S.qa++; save(); PF.next = S.qa; }
  return false;
}

/* ---------- main loop ---------- */
let last = performance.now(), READY = false;
const camWant = { k: 5 };
function step(dt) {
  time += dt; bonkCD -= dt; goalCD -= dt; shake = Math.max(0, shake - dt); BIGTXT.t -= dt;
  if (trial && !paused) { trial.t -= dt; $('#kijk').hidden = false; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(trial.t))).padStart(2, '0')}`;
    if (trial.t <= 0) { const K = trial.kit ? kitOf(trial.kit) : null, H = trial.hat ? hatOf(trial.hat) : null; trial = null; $('#kijk').hidden = true; say(K ? 'Aww, back to my own kit!' : 'Aww, I want that hat!', 'me', 2); hint(K ? `👕 Like the ${K.name} kit? Get it in the wardrobe!` : `🎩 Beat ${H.team} to win this hat!`, 3.5); if (NETS) NETS.kamer.track(); } } else if (!trial) $('#kijk').hidden = true;
  if (!paused) {
    if (MODE === 'walk') walk(dt);
    if (MG) mgTick(dt);
    townTick(dt); matchClock(dt);
  }
  for (const g of GOALS) g.net.tick(dt); PT.step(dt); extrasTick(dt); soundTick(dt);
}
// the cameras of the games are made for a wide screen: on a tablet (4:3) they look a bit wider, so nobody falls off the edge
const fovK = () => { const a = innerWidth / innerHeight; return !window.CAMF && a >= 1 && a < 1.7 && (MODE !== 'walk' || RES) ? 1.7 / a : 1; };
function camera(dt) {
  let eye, at_, titF, k = 5;
  if (CAMX && MODE === 'mg') { eye = CAMX[0]; at_ = CAMX[1]; k = CAMX[3] ?? 3.5; }
  else if (MODE === 'walk' && ROOM) { [eye, at_] = roomCam(innerWidth < innerHeight); k = 5; }
  else if (RES) { const p = mePos(), a = innerWidth / innerHeight, u = 1 - Math.exp(-(RES.t += dt) * 1.4), d = a < 1 ? 6.6 : 4.9 - u * .5, sx = a < 1 ? 0 : d * Math.tan(.36) * a * fovK() * .5, w = Math.sin(time * .5) * .35; // next to the result card
    eye = [p[0] + sx + w, a < 1 ? 1.9 : 1.55, p[2] + d]; at_ = a < 1 ? [p[0], .35, p[2]] : [p[0] + sx, 1.42, p[2]]; titF = a < 1 ? .85 : .72; k = 60; }
  else if (MODE === 'walk') { const R = RIDES.find(r => r.id === S.ride), p = mePos(), portrait = innerWidth < innerHeight, back = (portrait ? 9 : 7.4) + (R ? (R.fly ? 6 : 1.5) : 0), cf = [Math.sin(camYaw), 0, Math.cos(camYaw)];
    eye = add(add(p, mul(cf, -back)), [0, (portrait ? 4.6 : 3.8) + (R && R.fly ? 3 : 0), 0]); at_ = add(add(p, [0, 1.3, 0]), mul(cf, 4)); k = 6;
    if (PLY.slide >= 0) { eye = [HX + 12, 9, HZ - 8]; at_ = [HX + 3, 3, HZ - 1]; k = 3; } }
  else { [eye, at_, titF] = titleCam(); }
  if (MODE === 'walk' && !CAMX && !ROOM && !RES) eye = camClip(mePos(), eye);
  const fovT = CAMX && MODE === 'mg' && CAMX[2] ? CAMX[2] : .95; camF = titF || (CAMX && CAMX[3] > 40 ? fovT : lerp(camF, fovT, 1 - Math.exp(-dt * 3)));
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) camF = c[2]; }
  const s = 1 - Math.exp(-dt * k);
  if (MODE === 'title' || camSnap) { camE = eye; camA = at_; camSnap = false; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.4)); }
  camE[1] = Math.max(camE[1], .8);
  // passing: all three answers must be in the picture, so look wider when a ring would fall off the edge
  let need = 0; if (MG && MG.kind === 'pass' && MG.phase === 'ask') { const f = V.norm(V.sub(camA, camE)), r = V.norm(V.cross(f, UP)); for (const q of MG.U) { const v = [q.x - camE[0], 2.75 - camE[1], q.z - camE[2]], z = V.dot(v, f); if (z > 1) need = Math.max(need, (Math.abs(V.dot(v, r)) + 1) / z); } need = Math.min(.9, need * innerHeight / innerWidth); }
  camW = lerp(camW, need, need > camW ? 1 - Math.exp(-dt * 9) : 1 - Math.exp(-dt * 2));
}
// the title: George and his friends on the centre spot, the full stand behind them
function titleCam() { const a = Math.sin(time * .16) * .3, tall = innerWidth < innerHeight, r = tall ? 9.6 : 9.2, z0 = PC[1] + 4; return [[Math.sin(a) * r, (tall ? 2.3 : 1.75) + Math.sin(time * .21) * .15, z0 + Math.cos(a) * r], [0, tall ? 1.5 : 1.12, z0], tall ? .92 : .6]; }
const TPAL = [{ x: 2.05, z: -.1, l: { huid: 3, haar: 'krullen', hk: 0, kit: 'away' }, n: 'SAM', num: 7 }, { x: -3.75, z: -.7, l: { huid: 0, haar: 'paard', hk: 3, kit: 'hove', g: 1 }, n: 'LOTTE', num: 10 }, { x: 3.9, z: -.8, l: { huid: 1, haar: 'vlechten', hk: 1, kit: 'training', g: 1 }, n: 'NOOR', num: 4 }];
// behind them: players of the other teams, each with the funny hat of their team
const TRIV = [['gnome', -6.3, -3.1, 0, 3], ['duck', -3.8, -3.3, 2, 1], ['pretzel', -1.3, -3.6, 0, 4], ['lion', 1.4, -3.3, 1, 2], ['cactus', 4.05, -3.4, 2, 0], ['bee', 6.5, -3.1, 0, 2]].map(([h, x, z, huid, hk], k) => { const o = OPP.flat().find(q => q.hat === h); return { x, z, l: { huid, haar: k % 2 ? 'bob' : 'kort', hk, g: k % 2, kit: o.kit, hat: h } }; });
function drawTitle() {
  const z0 = PC[1] + 4, c = time % 13, up = c > 9.4, th = time * 9 / TAU - .25, u = th - Math.floor(th), f = (n, x, z, yw = 0) => T(x, 0, z0 + z, 0, yw, 0, 1.15);
  if (up && c < 9.45) { ola(); burst([0, 2.2, z0], 26); }
  drawKid(myLook(), { M: f(0, 0, 0, Math.sin(time * .5) * .12), t: time, anim: up ? 'juich' : 'keepy', name: S.name, num: S.num, mood: 'lach' }); drawBall({ p: up ? [.8, BR + Math.abs(Math.sin((c - 9.4) * 3)) * 1.1 * Math.exp(-(c - 9.4) * .8), z0 + .3] : [.17, .42 + 4 * .5 * u * (1 - u), z0 + .5], rx: time * 5, rz: 0 });
  for (const [k, q] of TRIV.entries()) drawKid(q.l, { M: f(k, q.x, q.z, -q.x * .07), t: time * .9 + k * 2.3, anim: up ? 'klap' : ['zwaai', 'sta', 'juich', 'klap', 'dans1', 'sta'][(k * 5 + Math.floor((time + k * 1.7) / 5)) % 6], name: '', num: '', mood: 'lach' });
  for (const [k, q] of TPAL.entries()) drawKid(q.l, { M: f(k + 1, q.x, q.z, -q.x * .09), t: time + k * 1.7, anim: up ? 'juich' : ['klap', 'zwaai', 'dans1'][(k + Math.floor(time / 6.5)) % 3], name: q.n, num: q.num, mood: 'lach' });
}
function drawAll(dt) {
  const sh = shake > 0 ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], env = ROOM ? roomEnv() : ENV;
  setScene(); if (ROOM) drawRoom(); else drawWorld(); if (MODE === 'title') { PLY.x = 0; PLY.z = PC[1] + 4; PLY.yaw = 0; drawTitle(); } else drawMe(); drawMG(); if (!ROOM) { drawFriends(); townLights(); weatherTick(dt, camE, camA); hoodFx(dt); }
  if (ROOM && S.pet && S.pet !== 'parrot') drawPet();
  ENV.cheer = clamp(.28 + (crowdJump > 0 ? 1.3 : 0) + (MATCH ? .3 : 0), 0, 2);
  SC.goal = Math.max(0, (SC.goal || 0) - dt); const led = SC.goal > 0 ? 'g' + (Math.floor(time * 5) % 2) : Math.floor(time / 7) % LEDS; for (const m of SC.ads) m.hide = m.set !== 'led' + led;
  const pm = mePos(), clr = !ROOM && !window.CAMF && (MODE === 'walk' || MG && MG.phase === 'after') ? [pm[0], pm[1] + 1.1, pm[2], 1.25] : null;
  VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: UP, fov: 2 * Math.atan(Math.max(Math.tan(camF / 2) * fovK(), window.CAMF ? 0 : camW)), far: ROOM ? 90 : 420, near: .25, focus: MG && MG.focus ? MG.focus : MG ? camA : mePos(), size: ROOM ? 11 : MG ? 20 : 17 };
  E.fx.ao = ROOM ? .5 : .8; E.render([VIEW], env, time); liveShot(dt);
}
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = (now - last) / 1000; last = now; if (!READY || document.hidden) { PF.skip = 1.5; return; }
  if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && MODE === 'walk' && !MG) { E.setQ(PF.next); PF.next = undefined; setScene(1); PF.skip = 2; }
  step(dt); camera(dt); netTick(dt); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); drawAll(dt); markers(); bubble(dt);
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}

/* ---------- start ---------- */
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
const breathe = () => Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), wait(.2)]);
(async () => {
  laadP(.02); await breathe(); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} try { await Promise.race([loadAds(), wait(3)]); } catch (e) {}
  setWeather(S.wx && WEATHERS[S.wx] ? S.wx : clockWX()); laadP(.08); await breathe();
  await buildTown(async p => { laadP(p); await breathe(); }); clubTex(); signsReady = true; while (!E.small()) await wait(.02); setScene(1); laadP(.93); await breathe();
  await E.settle(9); laadP(.97); [camE, camA] = titleCam(); E.resize(); drawAll(.001); await E.drawn(8); laadP(1); READY = true; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600);
  await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); // a slow computer: keep a light version at hand
})();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', () => {
  if (!READY) return; AU.unlock();
  $('#titel').hidden = true; $('#balk').hidden = false; MODE = 'walk'; FOX.p = SPOT.mascot.slice(); FOX.copy = FOX.party = 0; PLY.x = SPOT.spawn[0]; PLY.z = SPOT.spawn[2]; PLY.yaw = Math.PI; camYaw = Math.PI; camE = [0, 6, 16];
  controls('walk'); hud(); missionCard(); albumCheck();
  { const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (S.introDone && S.lastDay !== day) { S.lastDay = day; save(); setTimeout(() => { SND.win(); banner('🎁 Daily gift!', `Coach Bart gives you ${5 * club().mult} coins`); gain(5 * club().mult, 0, mePos()); }, 2500); } else if (!S.lastDay) S.lastDay = day; }
  if (!S.introDone) setTimeout(() => { say(`Hi! I'm ${S.name[0] + S.name.slice(1).toLowerCase()}! Let's go to Hove Sport! ⚽`, 'me', 3.5); hint('Touch anywhere to walk · walk into the ball to dribble · KICK to shoot', 6); }, 900);
  else setTimeout(() => say('Back on the pitch! ⚽', 'me', 2), 700);
});
hud();
window.FF = { S, PLY, get MG() { return MG; }, get MATCH() { return MATCH; }, startTraining, startMatch, openShop, openKast, openCareer, openOffer, joinClub, BALLS, KEEPER, step: (a, b) => { input.x = a; input.y = b; }, kick: () => { input.kickHit = true; },
  tp(x, z, yaw = 0) { PLY.x = x; PLY.z = z; PLY.yaw = yaw; camYaw = yaw; }, unlock() { S.unlocked = true; save(); }, pickAnswer(right) { const Q = [...document.querySelectorAll('#mgA button')]; const b = Q.find(x => right ? x.classList.length === 0 && x.textContent === (MG && MG.Q ? MG.Q.a : '') : false); (b || Q[0]).click(); } };
