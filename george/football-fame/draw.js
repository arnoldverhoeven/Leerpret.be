'use strict';
/* Drawing the world, the labels above things, the camera and the main loop. */

const ENV = { sun: SUN, sunC: [1.55, 1.5, 1.38], sky: [.55, .7, .92], gnd: [.36, .4, .28], fog: [.82, .92, 1], fogD: .0035, top: [.28, .58, .95], up: [0, 1, 0], lit: 1, wet: 0 };
let camF = .95, SCORETEX = null, CLUBTEX = null, signsReady = false;
function clubTex() { CLUBTEX = textTex([club().name.toUpperCase()], { bg: club().col, c: club().col === '#ffcc1f' || club().col === '#f2b51b' ? '#13203d' : '#ffffff', w: 512, h: 96, fs: 70 }); }
function scoreTex() {
  if (SCORETEX) return SCORETEX;
  const M = MATCH;
  return SCORETEX = M ? textTex([`${club().short} ${M.us} - ${M.them} ${M.opp.short}`, `${M.min}'`], { bg: '#1d1f2a', c: '#ffcc1f', c2: '#ffffff', w: 512, h: 256, fs: 64, sub: .8, r: 8 })
    : textTex([`GOALS TODAY: ${S.goals}`, `${club().name}`], { bg: '#1d1f2a', c: '#ffcc1f', c2: '#ffffff', w: 512, h: 256, fs: 60, sub: .8, r: 8 });
}
const clubRGB = () => lin(club().col).map(v => v * 1.6 + .08);
const UP = [0, 1, 0];
// keep the camera out of buildings: slide it closer to George when a wall is in between
function camClip(p, eye) {
  const from = add(p, [0, 1.4, 0]); let best = 1;
  const inside = q => { for (const s of ALLSOL) { if (s.r != null || (s.h ?? 9) < 2.5 || q[1] > (s.h ?? 9)) continue; if (q[0] > s.x0 - .3 && q[0] < s.x1 + .3 && q[2] > s.z0 - .3 && q[2] < s.z1 + .3) return true; }
    for (const s of homeSolids()) if (q[0] > s[0] - .3 && q[0] < s[1] + .3 && q[2] > s[2] - .3 && q[2] < s[3] + .3 && q[1] < 8) return true; return false; };
  for (let i = 1; i <= 12; i++) { const u = i / 12; if (inside(mix3(from, eye, u))) { best = Math.max(.15, (i - 1) / 12); break; } }
  return mix3(from, eye, best);
}

function drawWorld() {
  const SD = stadium(); E.draw(groundM, T(), { noShadow: true }); E.draw(pitchM, T(), OL); E.draw(SD.m, T(), OL); E.draw(townM, T(), OL);
  SD.crowd.forEach((c, i) => E.draw(c, T(0, crowdJump > 0 ? Math.abs(Math.sin(time * 8 + i * 1.7)) * .35 : 0, 0), { ...OL, noShadow: true }));
  drawHood();
  E.draw(goalM, T(HL, 0, PC[1]), OL); E.draw(goalM, T(-HL, 0, PC[1], 0, Math.PI, 0), OL); E.draw(miniGoalM, T(GOALS[2].x, 0, GOALS[2].z, 0, -Math.PI / 2, 0), OL);
  for (const h of HEDGES) E.draw(hedgeM, T(h[0], 0, h[1]), OL);
  E.draw(homeMesh(S.home, S.paint || 0), T(), OL);
  for (const t of TREES) if (vis(t.x, t.z, 150)) E.draw(t.kind ? pineM : treeM, T(t.x, 0, t.z, 0, t.ph, Math.sin(time * .8 + t.ph) * .015, t.s), OL);
  if (signsReady) {
    for (const s of SIGNS) { E.draw(QUADM, s.M, { tex: s.tex, noShadow: true }); }
    E.draw(QUADM, T(EX + 16.8, 14, -30, 0, -Math.PI / 2, 0, 13, 7, 1), { tex: scoreTex(), noShadow: true });
    // a band of adverts for our games under the roof of the main stand
    if (AD_TEX.length) { const y = SD.fasciaY - .8; let k = 3; for (let x = -32; x <= 32; x += 6.4) E.draw(QUADM, T(x, y, STAND_Z + 2.75, 0, 0, 0, 6.2, 1.16, 1), { tex: AD_TEX[k++ % AD_TEX.length], noShadow: true }); }
    if (CLUBTEX) { E.draw(QUADM, T(0, 4.4, -9.5, 0, Math.PI, 0, 7.8, 1.45, 1), { tex: CLUBTEX, noShadow: true }); E.draw(QUADM, T(0, 4.4, -8.92, 0, 0, 0, 7.8, 1.45, 1), { tex: CLUBTEX, noShadow: true }); }
  }
  // club flags on the stand roof
  const cc = clubRGB(); for (let x = -HL, k = 0; x <= HL; x += 6, k++) E.draw(flagM, T(x, 4.75, STAND_Z + .9, 0, Math.sin(time * 2 + k) * .25, 0, 1.2, .9, 1), { ...OL, tint: k % 2 ? [1.5, 1.5, 1.5] : cc });
  // the crowd (they jump when someone scores)
  const opp = MATCH ? lin(MATCH.opp.c1).map(v => v * 1.6 + .08) : [.3, .55, 1.4];
  for (const f of FANS) { const j = crowdJump > 0 ? Math.abs(Math.sin(time * 9 + f.ph)) * .45 : Math.max(0, Math.sin(time * 1.5 + f.ph)) * .05;
    const M = T(f.x, f.y + j, f.z, 0, f.ry || 0, 0, f.s); E.draw(fanM, M, { ...OL, tint: f.c === 0 ? cc : f.c === 1 ? [1.5, 1.5, 1.5] : opp, noShadow: true });
    if (crowdJump > 0 || (f.ph > 5.2)) for (const s of [-1, 1]) E.draw(fanArmM, X(M, T(s * .25, .62, 0, 0, 0, s * (2.6 + Math.sin(time * 10 + f.ph) * .3))), { ...OL, noShadow: true }); }
  // pigeons and ducks
  for (const p of PIGEONS) { const M = T(p.x, p.y, p.z, 0, p.yaw, 0, 1.3); E.draw(pigeonM, X(M, T(0, p.fly > 0 ? 0 : Math.abs(Math.sin(p.ph)) * .03, 0, p.fly > 0 ? 0 : Math.max(0, Math.sin(p.ph * .7)) * .5, 0, 0)), OL);
    if (p.fly > 0) for (const s of [-1, 1]) E.draw(wingM, X(M, T(s * .08, .22, 0, 0, s > 0 ? 0 : Math.PI, Math.sin(time * 30) * .8)), OL); }
  for (const d of DUCKS) { const x = -50 + Math.cos(d.a) * d.r, z = 24 + Math.sin(d.a) * d.r; E.draw(duckM, T(x, .2 + Math.sin(time * 3 + d.r) * .03, z, 0, -d.a, 0, 1.2), OL); }
  // the ice-cream truck
  { const TM = T(TRUCK.x, 0, TRUCK.z, 0, TRUCK.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0); E.draw(truckM, TM, OL);
    const stop = TRUCK.stop > 0, root = drawKid({ huid: 2, haar: 'krullen', hk: 0, kit: 'npc_ice' }, { M: X(TM, T(.45, .78, 1.6, 0, 0, 0, 1.05)), t: time + 7, anim: stop ? 'zwaai' : 'zit', name: 'SCOOP', num: '' });
    E.draw(paperHatM, X(root, T(0, 1.6, 0, -.1)), OL);
    if (TRUCK.serve > 0) { TRUCK.serve -= 1 / 60; E.draw(iceConeM, X(TM, T(-1.45, 1.8, -.6)), OL); }
    if (signsReady) E.draw(QUADM, X(TM, T(-1.19, 2.25, -.6, 0, -Math.PI / 2, 0, 2, .45, 1)), { tex: rtex('truckSign', () => textTex(['ICE CREAM'], { bg: '#ff5fa8', c: '#ffffff', w: 512, h: 112, fs: 74 })), noShadow: true });
    if (signsReady) E.draw(QUADM, X(TM, T(1.19, 1.9, -.75, 0, Math.PI / 2, 0, 2.6, .9, 1)), { tex: rtex('truckSign2', () => textTex(['MR. SCOOP', 'ice cream · free for stars!'], { bg: '#ffffff', c: '#ff5fa8', c2: '#13203d', w: 512, h: 176, fs: 70 })), noShadow: true }); }
  // sprinklers
  for (const [x, z] of SPRINK) { const up = sprinkOn > 0 ? Math.min(1, sprinkOn * 2, (9 - sprinkOn) * 3) : 0; E.draw(G_SPRINK, T(x, -.3 + up * .45, z), OL);
    if (up > .5) for (let k = 0; k < 10; k++) { const a = time * 2.2 + k * .63, u = ((time * 1.4 + k * .1) % 1), r = u * 3.4, M = T(x + Math.cos(a) * r, .35 + Math.sin(u * Math.PI) * 1.4, z + Math.sin(a) * r, 0, 0, 0, .1 + u * .08); E.draw(SPH_STEAM, M, { tint: [.6, .85, 1.5], alpha: .7, noShadow: true }); } }
  // Hovey the fox
  { const party = FOX.party > 0 || crowdJump > 0, cop = FOX.copy > 0, b = party ? Math.abs(Math.sin(time * 8)) * .4 : Math.abs(Math.sin(time * 2.2)) * .06;
    const spin = cop && FOX.k === 2 ? time * 6 : 0, M = T(FOX.p[0], b, FOX.p[2], 0, FOX.yaw + spin + (cop ? 0 : Math.sin(time * 1.3) * .2), cop && FOX.k === 1 ? Math.sin(time * 3) * .3 : 0, .95);
    E.draw(foxM, M, OL); E.draw(foxTailM, X(M, T(0, .55, -.4, 0, Math.sin(time * 6) * .5, 0)), OL);
    for (const s of [-1, 1]) { const up = party || cop ? 2.6 + Math.sin(time * 9 + s) * .4 : .3 + Math.sin(time * 2 + s) * .15; E.draw(foxArmM, X(M, T(s * .72, 1.4, 0, 0, 0, s * up)), OL); } }
  // the keeper on the east goal during free play
  if (!MG) { const K = KEEPER, M = T(K.x, 0, K.z, 0, -Math.PI / 2, K.dive * .7); drawKid({ huid: 2, haar: 'kort', hk: 0, kit: 'gk' }, { M: X(M, T(0, Math.abs(K.dive) * .3, 0, 0, 0, 0, 1.2)), t: time, anim: K.hold > 0 ? 'juich' : K.sad > 0 ? 'think' : 'sta', name: 'KEVIN', num: 1 }); }
  // Coach Bart outside the clubhouse
  drawKid({ huid: 1, haar: 'kort', hk: 0, kit: 'training' }, { M: T(SPOT.coach[0], 0, SPOT.coach[2], 0, Math.atan2(PLY.x - SPOT.coach[0], PLY.z - SPOT.coach[2]), 0, 1.4), t: time + 3, anim: Math.hypot(PLY.x - SPOT.coach[0], PLY.z - SPOT.coach[2]) < 6 ? 'zwaai' : 'sta', name: 'COACH', num: '' });
  // training spots: a glowing ring and a floating ball
  if (!MG) for (const k of ['penalty', 'freekick', 'header', 'dribble', 'sprint']) { const p = SPOT[k]; E.draw(ringM, T(p[0], .02, p[2], 0, time, 0, 1.2 + Math.sin(time * 3) * .08), { tint: [1.6, 1.4, .3], noShadow: true });
    E.draw(ballM, T(p[0], 1.6 + Math.sin(time * 2 + p[0]) * .2, p[2], time * 1.5, time, 0, .3), OL); }
  // balls
  for (const b of activeBalls()) drawBall(b);
  if (MG) for (const b of BALLS.slice(1)) drawBall(b);
  // pets
  if (S.pet && S.pet !== 'parrot' && !MG) { const hop = PET.hop > 0 ? Math.abs(Math.sin(PET.hop * 12)) * .4 : Math.abs(Math.sin(PET.ph)) * .06; const M = T(PET.x, hop, PET.z, 0, PET.yaw, 0, 1.25); E.draw(petM[S.pet], M, OL);
    if (S.pet === 'dog') E.draw(tailM, X(M, T(0, .45, -.32, -.8, 0, Math.sin(time * 18) * .6)), OL); }
}
const G_SPRINK = mk(b => { b.add(G.cyl(.12, .12, .5, 10), T(0, .25, 0), '#2a2d35', 5); b.add(G.cyl(.18, .14, .12, 10), T(0, .52, 0), '#3fe08a', 5); });
const G_POLE = mk(b => b.add(G.cyl(.05, .05, 1.6, 6), T(0, .6, 0), '#dddddd', 5));
function drawBall(b) { E.draw(ballM, X(T(...b.p), T(0, 0, 0, b.rx, 0, b.rz, BR)), OL); }

function drawMe() {
  const R = RIDES.find(r => r.id === S.ride);
  let p = mePos(), yaw = PLY.yaw, anim = PLY.anim; if (MODE === 'title') { yaw = Math.atan2(camE[0] - p[0], camE[2] - p[2]); anim = 'zwaai'; }
  if (MG && MG.kind === 'shot' && MG.phase === 'after' && !MG.ok) anim = 'think';
  const flipR = PLY.flip > 0 ? -TAU * ease(1 - PLY.flip) : 0;
  let M = T(p[0], p[1], p[2], 0, yaw, dizzy > 0 ? Math.sin(time * 9) * .12 : 0, 1.15);
  if (flipR) M = X(M, X(T(0, .8, 0, flipR, 0, 0), T(0, -.8, 0)));
  if (R) { const RM = T(p[0], p[1], p[2], 0, yaw, R.fly ? Math.sin(time) * .05 : 0, 1.15); E.draw(rideM[R.id], RM, OL);
    if (R.fly) E.draw(rotorM, X(RM, T(0, 2.22, .2, 0, time * 25, 0)), OL);
    const seat = { bike: [.95, -.3], scooter: [.95, -.35], kart: [.35, -.35], car: [.5, -.3], heli: [.75, .1] }[R.id]; M = X(RM, T(0, seat[0] - .45, seat[1], 0, 0, 0, 1)); anim = 'zit'; }
  if (PLY.nap > 0) { M = X(T(p[0], .78, p[2], 0, 0, 0, 1.15), T(0, 0, 0, -Math.PI / 2, 0, 0)); anim = 'sta'; }
  if (PLY.sit > 0 && !R) M = X(M, T(0, ROOM ? .22 : 0, 0));
  drawKid(myLook(), { M, t: time, anim, ph: PLY.ph, hold: !!HELD, k: PLY.kick > 0 ? 1 - PLY.kick : PLY.k, name: S.name, num: S.num, mood: dizzy > 0 || PLY.freeze > 0 ? 'oh' : null });
  if (HELD && KIDHAND) { const hm = { cone: iceConeM, waffle: waffleM, banana: bananaM, box: boxHeldM, fries: friesHeldM, flowers: flowersHeldM }[HELD.m]; const up = HELD.m === 'cone' || HELD.m === 'fries' || HELD.m === 'flowers'; E.draw(hm, X(KIDHAND, T(0, up ? .1 : .04, .05, HELD.m === 'waffle' ? 1.2 : up ? .85 : 0, 0, 0, 1.3)), OL); }
  if (PLY.nap > 0) for (let k = 0; k < 3; k++) { const u = (time * .5 + k / 3) % 1; E.draw(QUADM, T(p[0] + u * .6, 1.3 + u * 1.2, p[2] - .6, 0, 0, 0, .35 + u * .2, .35 + u * .2, 1), { tex: rtex('zzz', () => textTex(['Z'], { w: 128, h: 128, fs: 110, c: '#2f80e0' })), alpha: 1 - u, noShadow: true }); }
  if (PLY.wet > 0) for (let k = 0; k < 4; k++) { const u = (time * 1.5 + k / 4) % 1; E.draw(SPH_STEAM, T(p[0] + Math.sin(k * 2) * .4, p[1] + 1.8 - u * 1.6, p[2] + Math.cos(k * 2) * .4, 0, 0, 0, .06), { tint: [.6, .85, 1.5], noShadow: true }); }
  if (S.pet === 'parrot') { const pm = X(M, T(.32, 1.42, -.05, 0, Math.sin(time) * .3, 0, 1)); E.draw(petM.parrot, pm, OL); }
  if (dizzy > 0) for (let k = 0; k < 4; k++) { const a = time * 5 + k * TAU / 4; E.draw(starM, T(p[0] + Math.cos(a) * .6, p[1] + 2.15 + Math.sin(time * 7 + k) * .05, p[2] + Math.sin(a) * .6, 0, a * 2, 0, .14), { ...OL, noShadow: true }); }
  if (PLY.sugar > 0 && PLY.mv > .5) for (let k = 0; k < 3; k++) E.draw(starM, T(p[0] - Math.sin(yaw) * (.6 + k * .5), p[1] + .4 + k * .15, p[2] - Math.cos(yaw) * (.6 + k * .5), 0, time * 9 + k, 0, .12), { tint: [1.6, 1.4, .3], noShadow: true });
}
function drawMG() {
  const m = MG; if (!m) return;
  if (m.kind === 'shot') {
    const k = m.keeper, km = T(HL - .6, k.h || 0, k.z, 0, -Math.PI / 2, k.roll || 0);
    drawKid({ huid: 3, haar: 'kort', hk: 0, kit: m.keeperKit }, { M: X(km, T(0, 0, 0, 0, 0, 0, 1.22)), t: time, anim: k.catch ? (m.t > .5 ? 'dans4' : 'juich') : m.phase === 'fly' ? 'juich' : 'sta', name: 'KEEPER', num: 1 });
    if (m.phase === 'ask' || m.phase === 'run' || (m.phase === 'fly' && m.t < .3)) m.labels.forEach((tx, i) => { const p = tgtPos(i), pulse = 1 + Math.sin(time * 4 + i) * .05;
      E.draw(ringM, T(p[0] - .05, p[1], p[2], 0, 0, Math.PI / 2, .74 * pulse), { tint: TCOL[i], noShadow: true });
      E.draw(QUADM, T(p[0] - .12, p[1], p[2], 0, -Math.PI / 2, 0, 1.3, .65, 1), { tex: tx, noShadow: true }); });
    for (const w of m.wall) drawKid({ huid: 1, haar: 'kort', hk: 1, kit: m.opp }, { M: T(w[0], w.jump || 0, w[2], 0, Math.atan2(-m.dir[0], -m.dir[2]), 0, 1.15), t: time, anim: w.jump > .1 ? 'juich' : 'sta', name: '', num: R_(2, 2) });
  }
  if (m.kind === 'dribble') {
    for (const c of m.cones) { if (c.got && c.pop <= 0) continue; const s = c.got ? 1 + (1 - c.pop) * .6 : 1, y = c.got ? (1 - c.pop) * 2 : 0;
      E.draw(trafficConeM, T(c.p[0], y, c.p[2], 0, 0, 0, s * 1.2), c.got ? { ...OL, alpha: c.pop } : OL);
      const yaw = Math.atan2(camE[0] - c.p[0], camE[2] - c.p[2]), nxt = !c.got && c.n === m.seq[m.k];
      E.draw(QUADM, T(c.p[0], 1.6 + y + Math.sin(time * 3 + c.p[0]) * .08, c.p[2], 0, yaw, 0, 1.25, .62, 1), { tex: numTex(String(c.n), '#13203d', '#ffffff'), noShadow: true, alpha: c.got ? c.pop : 1 }); }
  }
  if (m.kind === 'sprint') { drawKid({ huid: 2, haar: 'stekels', hk: 0, kit: m.kit }, { M: T(m.rival, 0, -13.4, 0, Math.PI / 2, 0, 1.15), t: time, anim: m.t < 0 ? 'sta' : m.done ? (m.win ? 'think' : 'juich') : 'loop', ph: m.rph, name: 'RIVAL', num: 9 });
    E.draw(QUADM, T(18, 2.6, -12.9, 0, -Math.PI / 2, 0, 2.4, .6, 1), { tex: numTex('FINISH', '#ffffff', '#e3262b'), noShadow: true });
    for (const z of [-11.8, -14]) E.draw(G_POLE, T(18, .2, z, 0, 0, 0, 1, 1.5, 1), OL); }
  if (m.kind === 'def') {
    drawKid({ huid: 1, haar: 'stekels', hk: 1, kit: m.kit }, { M: T(m.att[0], 0, m.att[2], 0, m.phase === 'dodge' ? -Math.PI / 2 + Math.sin(m.t * 3) * .5 : -Math.PI / 2, 0, 1.15), t: time, anim: m.fall ? 'val' : 'loop', ph: m.ph || 0, name: '', num: 9 });
    drawKid({ huid: 0, haar: 'kort', hk: 3, kit: 'gk2' }, { M: T(-HL + .7, 0, m.gk.z, 0, Math.PI / 2, m.gk.roll, 1.22), t: time, anim: 'juich', name: 'MAX', num: 1 });
    if (m.fall && m.t < 2.4) for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2; E.draw(starM, T(m.att[0] + Math.cos(a) * .5, 2, m.att[2] + Math.sin(a) * .5, 0, a, 0, .14), { ...OL, noShadow: true }); }
  }
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c || f.mode !== 'walk') continue; if (dist(c.pos, camE) > 160) continue;
    const look = { huid: f.huid, haar: f.haar, hk: f.hk, g: f.g, acc: f.acc, kit: f.kit }, R = RIDES.find(r => r.id === c.ride);
    let M = T(...c.pos, 0, c.yaw, 0, 1.15);
    if (R) { E.draw(rideM[R.id], M, OL); if (R.fly) E.draw(rotorM, X(M, T(0, 2.22, .2, 0, time * 25, 0)), OL); const seat = { bike: [.95, -.3], scooter: [.95, -.35], kart: [.35, -.35], car: [.5, -.3], heli: [.75, .1] }[R.id]; M = X(M, T(0, seat[0] - .45, seat[1])); }
    drawKid(look, { M, t: time + id.length, anim: R ? 'zit' : f.emo && f.emo.e === '👋' ? 'zwaai' : c.anim, ph: f.ph, name: '', num: f.num }); }
}

/* ---------- labels above things ---------- */
const merkDiv = $('#merkers'), pool = []; let poolN = 0;
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } e.className = 'merk ' + (cls || ''); e.hidden = false; return e; }
function place(el, wp) { const q = E.project(wp); if (!q.ok || q.x < -40 || q.x > innerWidth + 40 || q.y < 40 || q.y > innerHeight + 40) { el.hidden = true; return; } el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`; }
const LABELS = [['coach', '⚽ Coach Bart', 'doel'], ['shop', '🏠 Dream Shop'], ['bank', '🐷 Piggy Bank'], ['waffle', '🧇 Waffles'], ['penalty', '🎯 Penalty'], ['freekick', '🧱 Free kick'], ['header', '💥 Header'], ['dribble', '🔢 Dribble'], ['sprint', '🏃 Sprint'], ['mascot', '🦊 Hovey'], ['home', '🏠 My home'], ['tramp', '🤸 Trampoline']];
function markers() {
  poolN = 0;
  if (MODE === 'walk' && ROOM) { for (const q of ROOM.opts) { const d = Math.hypot(ROOM.o[0] + q.p[0] - PLY.x, ROOM.o[2] + q.p[1] - PLY.z); if (d < 1.6) continue; place(poolEl(`<b>${q.label}</b>`), [ROOM.o[0] + q.p[0], 2.2, ROOM.o[2] + q.p[1]]); }
    place(poolEl('<b>🚪 Exit</b>', 'doel'), [ROOM.o[0], 1.2, ROOM.o[2] + ROOM.d / 2 - .3]); }
  else if (MODE === 'walk' && !MG) {
    for (const [k, txt, cls] of LABELS) { const p = SPOT[k], d = Math.hypot(p[0] - PLY.x, p[2] - PLY.z); if (d > 38 || d < 2.5) continue; place(poolEl(`<b>${txt}</b>`, k === 'coach' && S.matches === 0 ? 'doel' : cls), add(p, [0, k === 'coach' ? 3.2 : k === 'mascot' ? 3.4 : k === 'home' ? 2.2 : 2.4, 0])); }
    if (NETS) for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>⚽ ${esc(f.name)}</b>`, 'vriend'), add(fp, [0, 2.6, 0])); }
    if (myEmo) place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, 2.4, 0]));
    hoodMarks(poolEl, place);
  }
  for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0) { praat.hidden = true; return; } sayT -= dt;
  const wp = sayAt === 'me' ? add(mePos(), [0, 2.4, 0]) : sayAt;
  let q = E.project(wp); praat.hidden = false;
  if (!q.ok || q.x < 0 || q.x > innerWidth || q.y < 80 || q.y > innerHeight) q = { x: innerWidth / 2, y: 190 };
  const w = praat.offsetWidth / 2; praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 120, innerHeight - 20) + 'px';
}

/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  bonkCD -= dt; goalCD -= dt; shake = Math.max(0, shake - dt);
  if (saveT > 0 && (saveT -= dt) <= 0) reallySave();
  if (trial && !paused) { trial.t -= dt; $('#kijk').hidden = false; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(trial.t))).padStart(2, '0')}`;
    if (trial.t <= 0) { const K = kitOf(trial.kit); trial = null; $('#kijk').hidden = true; say('Aww, back to my own kit!', 'me', 2); hint(`👕 Like the ${K.name} kit? Get it in the wardrobe!`, 3.5); if (NETS) NETS.kamer.track(); } } else if (!trial) $('#kijk').hidden = true;
  confetti = confetti.filter(c => (c.t += dt) < 1.6); for (const c of confetti) { c.v[1] -= 12 * dt; c.p = add(c.p, mul(c.v, dt)); }
  if (!paused) {
    if (MODE === 'walk') walk(dt);
    if (MG) { if (MG.kind === 'shot') shotTick(dt); else if (MG.kind === 'dribble') dribbleTick(dt); else if (MG.kind === 'sprint') sprintTick(dt); else if (MG.kind === 'def') defTick(dt);
      else if (MG.kind === 'idle') { CAMX = [[-4, 9, -6], [4, 0, PC[1]]]; PLY.anim = 'sta'; } }
    townTick(dt); matchClock(dt);
  }
  // camera
  let eye, at_, k = 5;
  if (CAMX && MODE === 'mg') { eye = CAMX[0]; at_ = CAMX[1]; k = 3.5; }
  else if (MODE === 'walk' && ROOM) { [eye, at_] = roomCam(innerWidth < innerHeight); k = 5; }
  else if (MODE === 'walk') { const R = RIDES.find(r => r.id === S.ride), p = mePos(), portrait = innerWidth < innerHeight, back = (portrait ? 9 : 7.4) + (R ? (R.fly ? 6 : 1.5) : 0), cf = [Math.sin(camYaw), 0, Math.cos(camYaw)];
    eye = add(add(p, mul(cf, -back)), [0, (portrait ? 4.6 : 3.8) + (R && R.fly ? 3 : 0), 0]); at_ = add(add(p, [0, 1.3, 0]), mul(cf, 4)); k = 6;
    if (PLY.slide >= 0) { eye = [HX + 12, 9, HZ - 8]; at_ = [HX + 3, 3, HZ - 1]; k = 3; } }
  else { const a = time * .07; eye = [Math.sin(a) * 16, 6 + Math.sin(time * .2) * 1.2, PC[1] + Math.cos(a) * 16]; at_ = [0, 1.5, PC[1]]; }
  if (MODE === 'walk' && !CAMX && !ROOM) eye = camClip(mePos(), eye);
  const fovT = CAMX && MODE === 'mg' && CAMX[2] ? CAMX[2] : .95; camF = lerp(camF, fovT, 1 - Math.exp(-dt * 3));
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; }
  const s = 1 - Math.exp(-dt * k);
  if (MODE === 'title' || camSnap) { camE = eye; camA = at_; camSnap = false; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.4)); }
  camE[1] = Math.max(camE[1], .8);
  const sh = shake > 0 ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0];
  netTick(dt);
  E.resize();
  if (ROOM) drawRoom(); else drawWorld(); if (MODE === 'title') { PLY.x = 0; PLY.z = PC[1] + 4; PLY.yaw = 0; } drawMe(); drawMG(); if (!ROOM) drawFriends();
  if (ROOM && S.pet && S.pet !== 'parrot') { const hop = Math.abs(Math.sin(PET.ph)) * .06; const M = T(PET.x, hop, PET.z, 0, PET.yaw, 0, 1.25); E.draw(petM[S.pet], M, OL); if (S.pet === 'dog') E.draw(tailM, X(M, T(0, .45, -.32, -.8, 0, Math.sin(time * 18) * .6)), OL); }
  if (fireworks > 0 && !ROOM) { fireworks -= dt; if (Math.random() < dt * 2.5) { SND.boom(); burst([-30 + Math.random() * 60, 16 + S.club * 2 + Math.random() * 6, PC[1] - 14 + Math.random() * 18], 40, pick([[1.6, .4, .4], [1.6, 1.4, .3], [.4, .8, 1.6], [.5, 1.6, .6], [1.5, .5, 1.5]])); } }
  for (const c of confetti) E.draw(starM, X(T(...c.p), T(0, 0, 0, c.t * 6 + c.r, c.t * 9, 0, .16 * (1 - c.t / 1.6))), { tint: c.c, noShadow: true });
  E.render({ eye: add(camE, sh), at: camA, up: UP, fov: camF, far: 500, near: .3, focus: MG ? camA : mePos(), size: 26 }, ENV, time);
  markers(); bubble(dt);
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  requestAnimationFrame(frame);
}

/* ---------- start ---------- */
(async () => { try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), new Promise(r => setTimeout(r, 2000))]); } catch (e) {} try { await Promise.race([loadAds(), new Promise(r => setTimeout(r, 3000))]); } catch (e) {} makeSigns(); hoodSigns(); clubTex(); signsReady = true; })();
$('#start').addEventListener('click', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {}
  $('#titel').hidden = true; $('#balk').hidden = false; MODE = 'walk'; PLY.x = SPOT.spawn[0]; PLY.z = SPOT.spawn[2]; PLY.yaw = Math.PI; camYaw = Math.PI; camE = [0, 6, 16];
  controls('walk'); hud(); missionCard(); albumCheck();
  { const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (S.introDone && S.lastDay !== day) { S.lastDay = day; save(); setTimeout(() => { SND.win(); banner('🎁 Daily gift!', `Coach Bart gives you ${5 * club().mult} coins`); gain(5 * club().mult, 0, mePos()); }, 2500); } else if (!S.lastDay) S.lastDay = day; }
  if (!S.introDone) setTimeout(() => { say(`Hi! I'm ${S.name[0] + S.name.slice(1).toLowerCase()}! Let's go to Hove Sport! ⚽`, 'me', 3.5); hint('Touch anywhere to walk · walk into the ball to dribble · KICK to shoot', 6); }, 900);
  else setTimeout(() => say('Back on the pitch! ⚽', 'me', 2), 700);
});
hud();
requestAnimationFrame(frame);
window.FF = { S, PLY, get MG() { return MG; }, get MATCH() { return MATCH; }, startTraining, startMatch, openShop, openKast, openCareer, openOffer, joinClub, BALLS, KEEPER, step: (a, b) => { input.x = a; input.y = b; }, kick: () => { input.kickHit = true; },
  tp(x, z, yaw = 0) { PLY.x = x; PLY.z = z; PLY.yaw = yaw; camYaw = yaw; }, unlock() { S.unlocked = true; save(); }, pickAnswer(right) { const Q = [...document.querySelectorAll('#mgA button')]; const b = Q.find(x => right ? x.classList.length === 0 && x.textContent === (MG && MG.Q ? MG.Q.a : '') : false); (b || Q[0]).click(); } };
