'use strict';
/* The football games: penalty, free kick, header, keeper, passing, number dribble, sprint race, defending, and whole matches with two real teams. */

let MG = null, CAMX = null, MATCH = null;
const GC = [HL, 0, PC[1]];                 // centre of the east goal
const TZ = [-1.9, 0, 1.9], TY = [1.35, 1.92, 1.35];
const TCOL = [[.35, .72, 1.5], [1.5, 1.05, .2], [1.5, .38, .85]], LBG = ['#bcdcff', '#ffe08a', '#ffc4e0'];
const tgtPos = i => [HL + .15, TY[i], PC[1] + TZ[i]], tgtWest = i => [-HL - .15, TY[i], PC[1] - TZ[i]];
const NUMTEX = {}; const numTex = (s, col = '#13203d', bg = '#ffffff') => NUMTEX[s + col + bg] || (NUMTEX[s + col + bg] = textTex([s], { bg, c: col, w: 256, h: 128, fs: 84, r: 40 }));
const mgEl = $('#mg'), mgA = [...$('#mgA').children];
function mgAsk(title, prog, Q, onPick) {
  clearTimeout(hideT);
  if (MG) MG.Q = Q;
  $('#mgT').textContent = title; $('#mgN').textContent = prog; $('#mgQ').textContent = Q.q; { const t = tipOf(Q), el = $('#mgTip'); el.textContent = t ? '💡 ' + t : ''; el.hidden = !t; } mgEl.hidden = false;
  $('#mgA').classList.toggle('klein', Q.o.some(s => String(window.TR ? window.TR(s) : s).length > 5));
  mgA.forEach((b, i) => { b.className = ''; b.innerHTML = esc(Q.o[i]); b.disabled = false; b.onclick = () => { if (b.disabled) return; mgA.forEach(x => x.disabled = true); const ok = Q.o[i] === Q.a; b.classList.add(ok ? 'goed' : 'fout');
    if (!ok) { mgA.forEach((x, j) => { if (Q.o[j] === Q.a) x.classList.add('goed'); }); $('#mgQ').textContent = Q.learn; $('#mgTip').hidden = true; SND.wrong(); } else SND.good(); onPick(i, ok); }; });
}
let hideT = 0; const mgHide = () => { mgEl.hidden = true; }, mgHideIn = ms => { clearTimeout(hideT); hideT = setTimeout(mgHide, ms); };
const oppKit = () => MATCH ? MATCH.opp.kit : pick(OPP[lvl()]).kit;
function rewardMult() { return club().mult; }
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], isTall = () => innerWidth < innerHeight;
const cut = () => { camSnap = true; };
// lines of the commentator, small and see-through at the bottom
const comment = (t, d = 2.4) => hint('🎙️ ' + t, d);

/* ---------- two teams of six ---------- */
const FORM = [[-28.4, 0], [-17, -7.5], [-17, 7.5], [-6, 0], [6, -8.5], [7, 8]];
const MATES = [{ n: 'MAX', num: 1, l: { huid: 0, haar: 'kort', hk: 3 } }, { n: 'SAM', num: 4, l: { huid: 3, haar: 'krullen', hk: 0 } }, { n: 'NOOR', num: 5, l: { huid: 1, haar: 'vlechten', hk: 1, g: 1 } }, { n: 'ELIAS', num: 6, l: { huid: 2, haar: 'stekels', hk: 0 } }, null, { n: 'LOTTE', num: 11, l: { huid: 0, haar: 'paard', hk: 3, g: 1 } }];
const RIVALS = [[1, 'kort', 1, 0], [2, 'kort', 0, 0], [0, 'stekels', 4, 0], [3, 'krullen', 0, 0], [1, 'bob', 2, 1], [0, 'lang', 3, 1]];
const OP = { us: [], them: [], all: [], ball: { p: [0, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true }, own: null, fly: null, t: 0, want: 0, dog: null, pt: 0, press: null };
const hatFor = kit => { const o = MATCH && MATCH.opp.kit === kit ? MATCH.opp : OPP.flat().find(q => q.kit === kit); return o ? o.hat : null; };
function makeTeams(opp) {
  const hat = hatFor(opp);
  const kit = myLook().kit, mk_ = (side, i, look, name, num) => ({ side, i, look, name, num, hx: FORM[i][0] * side, hz: FORM[i][1] * side, x: FORM[i][0] * side, z: PC[1] + FORM[i][1] * side, yaw: side * Math.PI / 2, vx: 0, vz: 0, ph: i, anim: 'sta', k: 0 });
  OP.us = FORM.map((f, i) => i === 4 ? { ...mk_(1, i, null, '', 0), me: 1 } : mk_(1, i, { ...MATES[i].l, kit: i ? kit : 'gk' }, MATES[i].n, MATES[i].num === S.num ? 12 : MATES[i].num));
  OP.them = FORM.map((f, i) => mk_(-1, i, { huid: RIVALS[i][0], haar: RIVALS[i][1], hk: RIVALS[i][2], g: RIVALS[i][3], hat, kit: i ? opp : 'gk2' }, '', [1, 3, 5, 8, 9, 10][i])); OP.all = OP.us.concat(OP.them);
}
const GEORGE_ = () => OP.us[4];
// a big head right in front of the camera would hide the goal: leave that player out for a moment
const inWay = q => MG && !q.me && /shot|save|def|pass/.test(MG.kind) && MG.phase !== 'replay' && Math.hypot(q.x - camE[0], q.z - camE[2]) < 4.6;
function drawTeam(L, skip) { for (const q of L) { if (skip && skip(q) || inWay(q)) continue; const M = T(q.x, q.y || 0, q.z, 0, q.yaw, 0, q.i ? 1.15 : 1.22); drawKid(q.me ? myLook() : q.look, { M, t: time + q.i * 1.7 + (q.side > 0 ? 0 : 4), anim: q.anim, ph: q.ph, k: q.k, name: q.me ? S.name : q.name, num: q.me ? S.num : q.num, mood: q.mood || null }); } }
// walk somewhere; gives true when you are there
function goTo(q, tx, tz, sp, dt, face) { const dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz), m = Math.min(1, d / .9), k = 1 - Math.exp(-dt * 7); q.vx = lerp(q.vx, d > .05 ? dx / d * sp * m : 0, k); q.vz = lerp(q.vz, d > .05 ? dz / d * sp * m : 0, k); q.x += q.vx * dt; q.z += q.vz * dt; const v = Math.hypot(q.vx, q.vz); q.ph += v * dt * 2.4; q.anim = v > .5 ? v > 5.6 ? 'sprint' : 'loop' : 'sta';
  const w = v > .5 ? Math.atan2(q.vx, q.vz) : face != null ? face : q.yaw; q.yaw += angDiff(w, q.yaw) * (1 - Math.exp(-dt * 9)); return d < .35; }

/* ---------- open play: the teams pass the ball around while the clock runs ---------- */
function opReset(want) { OP.want = want; OP.fly = null; OP.press = null; for (const q of OP.all) { q.x = q.hx * .55 + (q.i ? 0 : q.hx * .45); q.z = PC[1] + q.hz; q.vx = q.vz = 0; q.mood = null; q.anim = 'sta'; q.y = 0; } const o = OP.us[3]; o.x = -1; o.z = PC[1]; OP.own = o; OP.t = .5; OP.ball.p = [0, BR, PC[1]]; }
function opPass(to, hi) { const b = OP.ball, d = Math.hypot(to.x - b.p[0], to.z - b.p[2]), dur = Math.max(.35, d / 17); OP.fly = { from: b.p.slice(), to, t: 0, dur, hi: hi ?? (d > 13 ? 3 : .25), px: to.x + to.vx * dur, pz: to.z + to.vz * dur }; if (OP.own) { OP.own.k = 1; OP.own.kt = .35; } OP.own = null; SND.kick(.45); }
function opTick(dt) {
  const O = OP, b = O.ball, own = O.own, bx = b.p[0], bz = b.p[2] - PC[1]; O.t -= dt; O.pt -= dt;
  if (O.fly) { const f = O.fly; f.t += dt; const u = Math.min(1, f.t / f.dur); b.p = [lerp(f.from[0], f.px, u), BR + Math.sin(u * Math.PI) * f.hi, lerp(f.from[2], f.pz, u)]; b.rx += dt * 22; if (u >= 1) { O.fly = null; if (f.shot) { SND.ooh(); crowdJump = .8; comment(pick(['What a save!', 'Just wide!', 'The keeper has it!', 'Ooooh, so close!'])); } O.own = f.to; O.t = .55 + Math.random() * 1.0; } }
  const side = own ? own.side : O.fly ? O.fly.to.side : 1; if (O.pt <= 0) { O.pt = .3; let bd = 1e9; O.press = null; for (const q of O.all) if (q.side !== side && q.i) { const d = Math.hypot(q.x - bx, q.z - b.p[2]); if (d < bd) { bd = d; O.press = q; } } }
  for (const q of O.all) { const at = q.side === side, D = q.side; let tx = q.hx * .6 + bx * .55 + (at ? D * 4 : -D * 2.5), tz = q.hz * (at ? 1.06 : .8) + bz * .3 + Math.sin(time * .7 + q.i * 2 + (D > 0 ? 0 : 3)) * 1.7, sp = 4.6;
    if (!q.i) { tx = -D * 28.4; tz = clamp(bz * .24, -2.2, 2.2); sp = 3; } else if (q === own) { tx = D * q.x > 19 ? q.x : q.x + D * 5; tz = q.z - PC[1] + Math.sin(time * 1.9 + q.i) * 3.4; sp = 4.2; } else if (O.fly && O.fly.to === q) { tx = O.fly.px; tz = O.fly.pz - PC[1]; sp = 6; } else if (q === O.press) { tx = bx + side * 1.6; tz = bz; sp = 5; }
    goTo(q, clamp(tx, -HL + .8, HL - .8), PC[1] + clamp(tz, -HW + 1, HW - 1), sp, dt, Math.atan2(bx - q.x, b.p[2] - q.z)); if (q.kt > 0) { q.kt -= dt; q.anim = 'kick'; q.k = 1 - q.kt / .35; } }
  if (own) { const f = .72 + .3 * Math.abs(Math.sin(own.ph)); b.p = [own.x + Math.sin(own.yaw) * f, BR, own.z + Math.cos(own.yaw) * f]; b.rx += Math.hypot(own.vx, own.vz) * dt / BR;
    if (O.t <= 0) { const D = own.side, mates = O.all.filter(q => q.side === D && q !== own && q.i); if (D * own.x > 16 && Math.random() < .55) { const k = O.all.find(q => q.side !== D && !q.i); opPass(k, 1.4); O.fly.shot = 1; O.fly.dur = .5; } else { let best = null, bs = -1e9; for (const q of mates) { const d = Math.hypot(q.x - own.x, q.z - own.z), s = D * (q.x - own.x) * .07 - Math.abs(d - 11) * .06 + Math.random() * 1.3; if (s > bs) { bs = s; best = q; } }
        if (Math.random() < (O.want && O.want !== D ? .5 : .1)) { let nb = 1e9; const mx = lerp(own.x, best.x, .6), mz = lerp(own.z, best.z, .6); for (const q of O.all) if (q.side !== D && q.i) { const d = Math.hypot(q.x - mx, q.z - mz); if (d < nb) { nb = d; best = q; } } } opPass(best); } } }
  // sometimes somebody unexpected joins in
  const G_ = O.dog; if (G_) { G_.t += dt; const w = G_.t < 5 ? [bx, b.p[2]] : [G_.x > 0 ? 40 : -40, -11]; goTo(G_, w[0], w[1], G_.t < 5 ? 6.4 : 8.5, dt); if (G_.t > 8) O.dog = null; }
  const g = GEORGE_(); PLY.x = g.x; PLY.z = g.z; PLY.yaw = g.yaw;
  const e = [clamp(bx * .82, -21, 21), isTall() ? 15 : 8.4, isTall() ? -5.5 : -10.7]; CAMX = [e, [clamp(bx * .95, -24, 24), .3, PC[1] + bz * .45 + (isTall() ? 3 : 1)], isTall() ? .95 : .82, 2.6];
}
function dogOn() { const s = Math.random() < .5 ? 1 : -1; OP.dog = { x: s * 26, z: -11.5, vx: 0, vz: 0, yaw: 0, ph: 0, t: 0 }; SND.bark(); comment(pick(['A dog on the pitch! 🐶', 'Hey… who let the dog out? 🐶', 'The dog wants to play too! 🐶']), 3); }

/* ---------- the teams walk out of the tunnel ---------- */
function startWalkOut(done) {
  const M = MATCH; makeTeams(M.opp.kit); MG = { kind: 'intro', t: 0, cut: 0, done }; enterMG(); MG.skip = () => { if (MG && MG.kind === 'intro' && MG.t > .6) MG.t = Math.max(MG.t, 6.6); }; cut();
  for (const q of OP.all) { q.x = q.side * -.85; q.z = -52.4 - q.i * 1.55; q.yaw = 0; } AU.chant(1.2, 0); crowdJump = 5; banner(`${esc(club().name)} <span style="color:#fff">–</span> ${esc(M.opp.name)}`, `${wx().em} ${M.opp.flag} ${esc(M.opp.city)}`, 3600);
}
function introTick(dt) {
  const m = MG; m.t += dt; const t = m.t, g = GEORGE_();
  if (t < 3.4) { for (const q of OP.all) goTo(q, q.side * -1.15, -34 - q.i * 1.45, 3.7, dt); const u = t / 3.4; CAMX = [[1.9 - u * 3.4, 1.45 + u * .5, -40.5 + u * 5.5], [0, 1.15, -47.5 + u * 5], isTall() ? .95 : .72, 60]; if (Math.random() < dt * 14) burst([rr(-5, 5), 4, -49], 5); }
  else { if (!m.cut) { m.cut = 1; for (const q of OP.all) { q.x = q.side * -(1.15 + q.i * 1.35); q.z = PC[1]; q.yaw = 0; q.vx = q.vz = 0; } comment(pick(['Welcome to the big match!', 'The fans are ready. Are you?', 'What a day for football!'])); }
    for (const q of OP.all) { q.anim = (q.i + Math.floor(t * 1.4)) % 4 === 0 ? 'zwaai' : q.me ? 'juich' : 'sta'; } const u = clamp((t - 3.4) / 3, 0, 1); CAMX = [[-7.6 + u * 15.2, 1.7, PC[1] + (isTall() ? 8.5 : 5.4)], [-6.4 + u * 12.8, 1.0, PC[1]], isTall() ? .95 : .66, 60]; }
  PLY.x = g.x; PLY.z = g.z; if (t > 6.6) { const f = m.done; MG = null; SND.whistle(); f(); }
}

/* ---------- shooting games: penalty, free kick, header ---------- */
const VAR = {
  penalty: { title: '🎯 Penalty', spot: [HL - 9, BR, PC[1]], q: () => mathQ(lvl()) },
  freekick: { title: '🧱 Free kick', spot: [HL - 14, BR, PC[1] + 5], q: () => measureQ(lvl()) },
  header: { title: '💥 Header', spot: [HL - 5.5, BR, PC[1] - 1], q: () => patternQ(lvl()) }
};
// where the others stand: ours (4), theirs (up to 5)
const STAGE = {
  penalty: [[[17, -38.2], [17.4, -21.4], [13.6, -34], [13, -25]], [[17.2, -36.2], [17.6, -23], [13.6, -31.6], [12.6, -29], [16.8, -40]]],
  freekick: [[[24.6, -35.4], [25.8, -26.6], [22.4, -32.4], [8.6, -27]], [[23.6, -34.2], [24.8, -27.8]]],
  header: [[[25.6, -26.2], [21.8, -23.8], [22.4, -37.6], [13.4, -31]], [[25.4, -33.4], [26.8, -27.8], [21.6, -36], [12.6, -28.6], [23.8, -24.4]]],
  save: [[[-17, -38.6], [-17, -21.4], [-12, -36], [-12, -24.6]], [[-17.2, -36.6], [-17.4, -23.2], [-11, -31], [-11.4, -28]]],
  def: [[[-23.4, -36.6], [-25, -24.4], [-11, -38.6], [-6, -30]], [[-15.6, -37.4], [-17.4, -39.4], [-6, -35], [-9, -33]]]
};
function setStage(k, face) { if (!OP.all.length) return; const [A, B] = STAGE[k], us = OP.us.filter(q => q.i && !q.me), th = OP.them.filter(q => q.i); us.forEach((q, i) => place_(q, A[i], face)); th.forEach((q, i) => place_(q, B[i], face)); }
function place_(q, p, face) { q.off = !p; if (!p) return; q.x = p[0]; q.z = p[1]; q.y = 0; q.vx = q.vz = 0; q.mood = null; q.anim = 'sta'; q.yaw = Math.atan2(face[0] - p[0], face[2] - p[1]); q.sx = q.x; q.sz = q.z; }
// they follow the ball with their eyes, run to the scorer or hang their heads
function stageTick(dt, look, party, them) { if (!MATCH) return; for (const q of OP.all) { if (!q.i || q.off || q.me) continue; const mine = q.side > 0;
    if (party && mine) { const a = q.i * 1.4, r = 1.7; if (goTo(q, party[0] + Math.cos(a) * r, party[2] + Math.sin(a) * r, 6.6, dt, Math.atan2(party[0] - q.x, party[2] - q.z))) { q.anim = q.i % 2 ? 'juich' : 'dans1'; q.mood = 'lach'; } } else if (them && !mine) { q.anim = 'juich'; q.mood = 'lach'; } else if ((party && !mine) || (them && mine)) { q.anim = 'think'; } else goTo(q, q.sx + Math.sin(time * 1.3 + q.i * 2) * .5, q.sz + Math.cos(time * 1.1 + q.i) * .4, 2.4, dt, Math.atan2(look[0] - q.x, look[2] - q.z)); } }
function startShot(o) {
  const V_ = VAR[o.variant], spot = V_.spot.slice(), dir = V.norm([GC[0] - spot[0], 0, GC[2] - spot[2]]);
  MG = { kind: 'shot', ...o, i: 0, made: 0, phase: 'ask', t: 0, spot, dir, keeperKit: MATCH ? 'gk2' : 'gk', opp: o.opp || oppKit(), ball: { p: spot.slice(), v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true, home: spot.slice() } };
  MG.hat = hatFor(MG.opp); MG.wall = o.variant === 'freekick' ? [-1, 0, 1].map(k => { const c = add(spot, mul(dir, 5.5)), sd = [-dir[2], 0, dir[0]]; return add(c, mul(sd, k * .72)); }) : [];
  if (MATCH) setStage(o.variant, spot); enterMG(); nextShot(); cut();
}
function nextShot() {
  const m = MG; m.phase = 'ask'; m.t = 0; m.keeper = { z: PC[1], roll: 0, h: 0 }; m.rep = 0;
  m.ball.p = m.variant === 'header' ? [HL - .4, BR, PC[1] - HW + .5] : m.spot.slice(); m.ball.v = [0, 0, 0]; m.ball.tr = null;
  const back = sub2(m.spot, mul(m.dir, m.variant === 'header' ? 0 : 1.8)); PLY.x = back[0]; PLY.z = back[2]; PLY.h = 0; PLY.yaw = Math.atan2(m.dir[0], m.dir[2]); PLY.anim = 'sta';
  m.Q = VAR[m.variant].q(); m.labels = m.Q.o.map((s, i) => numTex(s, '#13203d', LBG[i]));
  const prog = m.ctx === 'match' ? `${MATCH.min}'` : `Shot ${m.i + 1} of ${m.shots} · ⚽ ${m.made}`;
  mgAsk(VAR[m.variant].title + (m.ctx === 'match' ? ' · your chance!' : ''), prog, m.Q, (i, ok) => { m.pick = i; m.ok = ok; m.dive = ok ? pick([0, 1, 2].filter(j => j !== i)) : i; m.phase = 'run'; m.t = 0; mgHideIn(ok ? 300 : 1900); });
}
const durOf = m => m.variant === 'freekick' ? .85 : .6;
// ball, keeper and wall at moment t after the kick: for the shot itself and for the replay
function flyAt(m, t) {
  const b = m.ball, k = m.keeper, dur = durOf(m), u = clamp(t / dur, 0, 1), to = tgtPos(m.pick), s = m.dive - 1, fk = m.variant === 'freekick';
  if (t < 0) b.p = m.from.slice(); else { b.p = mix3(m.from, to, u); b.p[1] += Math.sin(u * Math.PI) * (fk ? 2.6 : .9); if (fk) b.p[2] += Math.sin(u * Math.PI) * (m.pick - 1 || 1) * -1.2; }
  const ku = ease(clamp((t - .1) / .42, 0, 1)); k.z = lerp(m.kz, PC[1] + TZ[m.dive], ku * (s ? .55 : 1)); k.roll = s * ku * 1.2; k.h = Math.sin(clamp((t - .1) / .7, 0, 1) * Math.PI) * (s ? .55 : .42); k.fly = ku;
  for (const w of m.wall) w.jump = Math.sin(clamp(t / .5, 0, 1) * Math.PI) * .7;
  if (t > dur) { const q = t - dur; if (s) k.roll = s * lerp(1.2, 1.5, Math.min(1, q * 3)); if (m.ok) { const x = Math.min(HL + 1.5, to[0] + q * 7); let y = to[1] - 1.2 * q - 9 * q * q; if (y < BR) y = BR + Math.abs(Math.sin((q - .35) * 9)) * .3 * Math.exp(-q * 3); b.p = [x, y, to[2] * 1]; } else b.p = [HL - .62, Math.max(.34, 1.15 + k.h * .6 - Math.min(1, q * 3) * (s ? .75 : 0)), k.z + s * lerp(.9, 1.25, Math.min(1, q * 3))]; }
}
function shotTick(dt) {
  const m = MG; m.t += dt; const k = m.keeper, b = m.ball;
  if (m.phase === 'ask') k.z = PC[1] + Math.sin(time * 1.6) * .8;
  if (m.phase === 'run') {
    if (m.variant === 'header') { // the cross comes in from the corner and George jumps
      const u = Math.min(1, m.t / 1.15), from = [HL - .4, BR, PC[1] - HW + .5], to = add(m.spot, [0, 2.05, 0]);
      b.p = mix3(from, to, u); b.p[1] += Math.sin(u * Math.PI) * 5; b.rx += dt * 20; if (m.t < .05) SND.kick();
      if (u > .62) { PLY.h = Math.sin(clamp((u - .62) / .38, 0, 1) * Math.PI * .5) * .75; PLY.anim = 'header'; PLY.k = (u - .62) / .38 * .5; }
      if (u >= 1) { m.phase = 'fly'; m.t = 0; m.from = b.p.slice(); m.kz = k.z; SND.tap(); PLY.k = .6; }
    } else { const u = Math.min(1, m.t / .55), from = sub2(m.spot, mul(m.dir, 1.8)), to = sub2(m.spot, mul(m.dir, .55)); const p = mix3(from, to, u); PLY.x = p[0]; PLY.z = p[2]; PLY.anim = u < 1 ? 'loop' : 'kick'; PLY.ph += dt * 12; PLY.k = 0;
      if (u >= 1) { PLY.kick = 1; m.phase = 'fly'; m.t = 0; m.from = b.p.slice(); m.kz = k.z; SND.kick(1.2); shake = .04; } }
  }
  if (m.phase === 'fly') {
    if (m.variant === 'header') PLY.h = Math.max(0, PLY.h - dt * 2.5); else { PLY.anim = 'kick'; PLY.k = Math.min(1, .5 + m.t * 1.4); }
    b.v = [15, 0, 0]; flyAt(m, m.t); b.rx += dt * 30;
    if (m.t >= durOf(m)) { m.phase = 'after'; m.t = 0; b.v = [0, 0, 0];
      if (m.ok) { m.made++; goalFx(tgtPos(m.pick), 1); PLY.dance = 2.2; PLY.danceK = R_(0, 3);
        banner(pick(['GOAAAL! ⚽', 'GOAL! 🎉', 'WHAT A GOAL!', 'TOP CORNER! 🔥']), m.ctx === 'match' ? `${club().short} scores!` : m.Q.learn); }
      else { SND.ooh(); crowdJump = .5; say(pick(['Saved! 🧤', 'The keeper got it!', 'So close!']), 'me', 1.6); } }
  }
  if (m.phase === 'after') { flyAt(m, durOf(m) + m.t);
    if (m.t > (m.ok ? 2 : 2.3)) { if (m.ok && !m.rep && (m.ctx === 'match' || m.i === m.shots - 1)) startReplay(m, m.variant === 'header' ? 0 : -.22, durOf(m) + .75, t => { flyAt(m, t); if (m.variant === 'header') { PLY.anim = 'header'; PLY.k = .6; PLY.h = Math.max(0, .75 - Math.max(0, t) * 2.5); } else { PLY.anim = 'kick'; PLY.k = clamp(.5 + t * 1.4, 0, 1); } if (t > durOf(m) && !m.rn) { m.rn = 1; netHit(GOALS[0], tgtPos(m.pick), 1); } }, shotEnd); else shotEnd(); } }
  if (MG === m && m.phase !== 'replay') { stageTick(dt, b.p, m.phase === 'after' && m.ok ? mePos() : null, 0); m.focus = m.phase === 'ask' ? [HL, 1.2, PC[1]] : null;
    // camera: behind the shooter, looking at the goal
    const side = [-m.dir[2], 0, m.dir[0]], hd = m.variant === 'header', tall = isTall(), fk = m.variant === 'freekick';
    if (m.phase === 'after' && m.ok && m.t > .55) { const p = mePos(), a = -1.1 + m.t * .22; CAMX = [[p[0] + Math.cos(a) * 5.2, 1.9, p[2] - Math.sin(a) * 5.2], [p[0], 1.15, p[2]], tall ? .95 : .75, 4.5]; }
    else CAMX = [add(add(sub2(m.spot, mul(m.dir, (hd ? 5.4 : fk ? 5.4 : 5.6) + (tall ? 1.6 : 0))), mul(side, (hd ? 2.6 : 2.35) * (tall ? .4 : 1))), [0, (fk ? 3.5 : 2.5) + (tall ? 2.6 : 0), 0]), [HL, (fk ? .35 : hd ? .7 : .55) - (tall ? .3 : 0), PC[1] + (tall ? 0 : .7)], tall ? .92 : fk ? .56 : hd ? .62 : .52]; }
}
function shotEnd() { const m = MG; m.phase = 'done'; m.ball.inNet = null; m.i++; if (m.ctx === 'match') { const ok = m.ok; MG = null; m.onDone(ok); } else if (m.i < m.shots) { nextShot(); cut(); } else finishShot(); }
// everything that happens around a goal: net, noise, flash, confetti, boards, screen, the wave
function goalFx(p, mine, g = GOALS[0]) { netHit(g, p, 1.1); SND.net(); if (mine) { SND.cheer(); crowdJump = 3; flash(); burst(p, 46); SC.goal = 4; bigScreen('GOAL!', club().col === '#ffcc1f' || club().col === '#f2b51b' ? '#13203d' : club().col, 4); ola(); setTimeout(() => AU.chant(1.1), 1500); if (MATCH) { rocket(-18, STAND_Z - 12, 22); setTimeout(() => rocket(18, STAND_Z - 12, 24), 350); } } else { SND.ooh(); crowdJump = 0; } }

/* ---------- slow motion from another side ---------- */
function startReplay(m, t0, t1, pose, done) {
  m.phase = 'replay'; m.rep = 1; m.rn = 0; m.R = { t: t0, t1, pose, done, cam: R_(0, 2) }; m.old = m.kind; document.body.classList.add('rep'); PLY.dance = 0; cut(); SND.photo(); m.skip = () => { if (m.R) m.R.t = m.R.t1; };
}
function replayTick(dt) { const m = MG, R = m.R, b = m.ball; R.t += dt * .42; R.pose(R.t); b.rx += dt * 12; stageStill(); const p = b.p, W = m.west ? -1 : 1, tall = isTall();
  CAMX = R.cam === 0 ? [[W * (HL + 5.2), 2.5, PC[1] + 3.4], [lerp(p[0], W * HL, .35), 1.15, lerp(p[2], PC[1], .3)], tall ? .9 : .62, 60] : R.cam === 1 ? [[W * (HL - 4.6), .75, PC[1] + 7.6], [p[0], Math.max(.7, p[1] * .8), p[2]], tall ? .9 : .6, 60] : [[p[0] - W * 3.4, p[1] + 1.15, p[2] + 1.0], [p[0] + W * 3, p[1] * .7 + .3, lerp(p[2], PC[1], .15)], tall ? .95 : .8, 60];
  if (!R.end && R.t >= R.t1) { R.end = 1; document.body.classList.remove('rep'); m.R = null; const f = R.done; m.phase = 'done'; f(); } }
const stageStill = () => { for (const q of OP.all) if (q.anim !== 'juich') q.anim = q.anim === 'loop' ? 'sta' : q.anim; };
function finishShot() {
  if (MG.variant === 'penalty' && MG.made === MG.shots) stick('perfect');
  const m = MG, c = m.made * 3 * rewardMult(), st = m.made; exitMG();
  S.trained[m.variant] = (S.trained[m.variant] || 0) + 1; S.best[m.variant] = Math.max(S.best[m.variant] || 0, m.made);
  showResult(m.made === m.shots ? '🏆 Perfect!' : m.made ? '⚽ Well played!' : '💪 Keep practising!', `<p class="groot2">${'⚽'.repeat(m.made)}${'❌'.repeat(m.shots - m.made)}</p><p style="text-align:center"><b>${m.made} of ${m.shots}</b> goals</p>`, c, st);
}

/* ---------- keeper: the right answer shows where the ball will go ---------- */
function startSave(o) {
  MG = { kind: 'save', west: 1, ...o, i: 0, made: 0, phase: 'ask', t: 0, spot: [-HL + 9, BR, PC[1]], opp: o.opp || oppKit(), ball: { p: [-HL + 9, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true } };
  if (MATCH) setStage('save', MG.spot); enterMG(); nextSave(); cut();
}
function nextSave() {
  const m = MG; m.phase = 'ask'; m.t = 0; m.rep = 0; m.ball.p = m.spot.slice(); m.ball.tr = null; m.sh = { x: m.spot[0] + 2.2, z: m.spot[2] + .5, ph: 0, anim: 'sta', k: 0, look: { huid: R_(0, 3), haar: pick(['kort', 'stekels', 'krullen', 'paard', 'bob']), hk: R_(0, 4), kit: m.opp, hat: hatFor(m.opp) } }; PLY.x = -HL + .55; PLY.z = PC[1]; PLY.h = 0; PLY.yaw = Math.PI / 2; PLY.anim = 'klaar'; PLY.diveR = 0;
  m.Q = mathQ(lvl()); m.labels = m.Q.o.map((s, i) => numTex(s, '#13203d', LBG[i])); mgAsk('🧤 Keeper' + (m.ctx === 'match' ? ' · save it!' : ''), m.ctx === 'match' ? `${MATCH.min}'` : `Shot ${m.i + 1} of ${m.shots} · 🧤 ${m.made}`, m.Q, (i, ok) => { m.pick = i; m.ok = ok; m.aim = m.Q.o.indexOf(m.Q.a); m.phase = 'run'; m.t = 0; mgHideIn(ok ? 300 : 1900); });
}
function saveAt(m, t) { const b = m.ball, dur = .62, u = clamp(t / dur, 0, 1), to = tgtWest(m.aim), s = m.pick - 1, ku = ease(clamp((t - .08) / .44, 0, 1)), cu = m.ok ? .9 : 1; if (t < 0) b.p = m.spot.slice(); else { b.p = mix3(m.spot, to, Math.min(u, cu)); b.p[1] += Math.sin(Math.min(u, cu) * Math.PI) * .9; }
  PLY.z = PC[1] - s * 1.05 * ku; PLY.h = Math.sin(clamp((t - .08) / .72, 0, 1) * Math.PI) * (s ? .5 : .4); PLY.diveR = -s * ku * 1.2; PLY.anim = 'vlieg'; PLY.k = ku;
  if (t > dur * cu) { const q = t - dur * cu; if (m.ok) { if (s) { const a = mix3(m.spot, to, cu); b.p = [a[0] + q * 8, Math.max(BR, a[1] + 3.4 * q - 8 * q * q), a[2] - s * q * 5.4]; } else b.p = [PLY.x + .5, 1.45 + PLY.h, PLY.z]; } else { let y = to[1] - 1.2 * q - 9 * q * q; if (y < BR) y = BR; b.p = [Math.max(-HL - 1.5, to[0] - q * 7), y, to[2]]; } if (s) PLY.diveR = -s * lerp(1.2, 1.5, Math.min(1, q * 3)); } }
function saveTick(dt) {
  const m = MG; m.t += dt; const b = m.ball, q = m.sh;
  if (m.phase === 'ask') { PLY.anim = 'klaar'; PLY.z = PC[1] + Math.sin(time * 2.1) * .5; }
  if (m.phase === 'run') { const u = Math.min(1, m.t / .6); q.x = lerp(m.spot[0] + 2.2, m.spot[0] + .6, u); q.z = lerp(m.spot[2] + .5, m.spot[2], u); q.ph += dt * 12; q.anim = u < 1 ? 'loop' : 'kick'; PLY.z = lerp(PLY.z, PC[1], dt * 6); if (u >= 1) { m.phase = 'fly'; m.t = 0; q.k = .5; SND.kick(1.2); } }
  if (m.phase === 'fly' || m.phase === 'after') { q.k = Math.min(1, q.k + dt * 1.4); }
  if (m.phase === 'fly') { b.v = [-15, 0, 0]; saveAt(m, m.t); b.rx -= dt * 30; if (m.t >= (m.ok ? .56 : .62)) { m.phase = 'after'; m.t = 0; b.v = [0, 0, 0]; if (m.ok) { m.made++; SND.tap(); SND.cheer(); crowdJump = 2.6; burst(b.p, 26); bigScreen('SAVE!', '#1f8a4c', 3); banner(pick(['SAVE! 🧤', 'WHAT A SAVE!', 'SUPER KEEPER!']), m.ctx === 'match' ? 'No goal today!' : m.Q.learn); stick('keeper'); } else { goalFx(tgtWest(m.aim), 0, GOALS[1]); say(pick(['Wrong corner… 😮', 'So close!', 'Next one is mine!']), 'me', 1.6); } } }
  if (m.phase === 'after') { saveAt(m, (m.ok ? .56 : .62) + m.t); if (m.t > .9) { PLY.diveR *= Math.exp(-dt * 7); PLY.anim = m.ok ? 'juich' : 'think'; if (m.ok) { PLY.h = 0; } }
    if (m.t > (m.ok ? 2.1 : 2.3)) { if (m.ok && !m.rep && (m.ctx === 'match' || m.i === m.shots - 1)) startReplay(m, -.15, 1.35, t => { saveAt(m, t); q.anim = 'kick'; q.k = clamp(.5 + t * 1.4, 0, 1); }, saveEnd); else saveEnd(); } }
  if (MG === m && m.phase !== 'replay') { stageTick(dt, b.p, m.phase === 'after' && m.ok && m.t > .9 ? mePos() : null, m.phase === 'after' && !m.ok); m.focus = m.phase === 'ask' ? [-HL, 1.2, PC[1]] : null; const tall = isTall(); CAMX = [[m.spot[0] + 6 + (tall ? 2.6 : 0), tall ? 5.4 : 2.8, PC[1] - (tall ? .3 : 2.5)], [-HL, .55 - (tall ? .1 : 0), PC[1] - (tall ? 0 : .6)], tall ? .92 : .5]; }
}
function saveEnd() { const m = MG; m.phase = 'done'; PLY.diveR = 0; PLY.h = 0; m.i++; if (m.ctx === 'match') { const ok = m.ok; MG = null; m.onDone(ok); } else if (m.i < m.shots) { nextSave(); cut(); } else { const c = m.made * 3 * rewardMult(); exitMG(); S.trained.keeper = (S.trained.keeper || 0) + 1; S.best.keeper = Math.max(S.best.keeper || 0, m.made); showResult(m.made === m.shots ? '🏆 Nothing gets past you!' : m.made ? '🧤 Good saves!' : '💪 Keep practising!', `<p class="groot2">${'🧤'.repeat(m.made)}${'❌'.repeat(m.shots - m.made)}</p><p style="text-align:center"><b>${m.made} of ${m.shots}</b> saves</p>`, c, m.made); } }

/* ---------- passing: play the ball to the team-mate with the right answer ---------- */
function startPass(o) {
  const match = o.ctx === 'match'; MG = { kind: 'pass', ...o, need: match ? 2 : 4, i: 0, lost: 0, phase: 'ask', t: 0, x: match ? 1 : -16, step: match ? 9 : 9.5, z: 0, opp: o.opp || oppKit(), ball: { p: [0, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true } }; if (!MATCH) makeTeams(MG.opp); enterMG(); nextPass(1); cut();
}
function nextPass(first) {
  const m = MG, U = [1, 3, 5].map(i => OP.us[i]), D_ = [1, 2, 3].map(i => OP.them[i]); m.phase = 'ask'; m.t = 0; const zs = (isTall() ? [-4.5, 0, 4.5] : [-8.4, 0, 8.4]).map(z => clamp(z + rr(-1.2, 1.2) * (isTall() ? .3 : 1) + m.z * .3, -14, 14)); m.U = U; m.D = D_; m.rec = null;
  U.forEach((q, i) => { q.off = 0; q.tx = m.x + 8.6 + (i === 1 ? 2.2 : 0) + rr(-.6, .6); q.tz = PC[1] + zs[i]; if (first) { q.x = q.tx - 3; q.z = q.tz; } }); D_.forEach((q, i) => { q.off = 0; q.tx = m.x + 6 + (i === 1 ? 1 : 0); q.tz = PC[1] + zs[i] + (i - 1) * -2.6 + (i === 1 ? 2.4 : 0); if (first) { q.x = q.tx + 3; q.z = q.tz; } });
  for (const q of OP.all) if (!U.includes(q) && !D_.includes(q)) q.off = 1; const k = OP.them[0]; k.off = 0; k.x = HL - .7; k.z = PC[1]; k.yaw = -Math.PI / 2; PLY.x = m.x; PLY.z = PC[1] + m.z; PLY.h = 0; PLY.yaw = Math.PI / 2; PLY.anim = 'sta';
  m.Q = Math.random() < .5 ? mathQ(lvl()) : patternQ(lvl()); m.labels = m.Q.o.map((s, i) => numTex(s, '#13203d', LBG[i]));
  mgAsk('🔁 Passing' + (m.ctx === 'match' ? ' · build the attack!' : ''), m.ctx === 'match' ? `${MATCH.min}'` : `Pass ${m.i + 1} of ${m.need}`, m.Q, (i, ok) => { m.pick = i; m.ok = ok; m.phase = 'pass'; m.t = 0; m.from = m.ball.p.slice(); PLY.kick = 1; SND.kick(.8); PLY.anim = 'kick'; const q = m.U[i]; PLY.yaw = Math.atan2(q.x - PLY.x, q.z - PLY.z); mgHideIn(ok ? 300 : 1900); });
}
function passTick(dt) {
  const m = MG; m.t += dt; const b = m.ball, tall = isTall(), lead = m.phase === 'shoot' || m.phase === 'after';
  if (m.phase === 'ask') { b.p = [PLY.x + .5, BR, PLY.z + .62]; for (const q of m.U) goTo(q, q.tx + Math.sin(time * 1.4 + q.i) * .7, q.tz + Math.cos(time * 1.2 + q.i * 2) * .5, 5.4, dt, Math.atan2(PLY.x - q.x, PLY.z - q.z)); for (const q of m.D) goTo(q, q.tx + Math.sin(time * 1.7 + q.i * 3) * .8, q.tz, 5, dt, Math.atan2(PLY.x - q.x, PLY.z - q.z)); }
  if (m.phase === 'pass') { const q = m.U[m.pick], d = m.D[m.pick], tg = m.ok ? q : d, u = Math.min(1, m.t / (m.ok ? .55 : .42)); b.p = [lerp(m.from[0], tg.x, u), BR + Math.sin(u * Math.PI) * (m.ok ? 1.1 : .3), lerp(m.from[2], tg.z, u)]; b.rx += dt * 20; if (!m.ok) goTo(d, lerp(PLY.x, q.x, .62), lerp(PLY.z, q.z, .62), 8, dt); goTo(q, q.tx, q.tz, 4, dt, Math.atan2(PLY.x - q.x, PLY.z - q.z)); PLY.anim = 'kick'; PLY.k = Math.min(1, .5 + m.t * 1.4);
    if (u >= 1) { if (m.ok) { SND.tap(); SND.star(); m.rec = q; m.phase = 'back'; m.t = 0; say(pick(['Go go go!', 'Nice pass!', 'Perfect!', 'One-two!']), [q.x, 2.4, q.z], 1.1); m.gx = PLY.x; m.gz = PLY.z; m.nz = clamp((q.z - PC[1]) * .45 + rr(-2, 2), -9, 9); } else { SND.ooh(); m.lost++; m.phase = 'lost'; m.t = 0; say(pick(['Oh no, intercepted!', 'They got the ball…']), 'me', 1.6); } } }
  // George runs on, his team-mate gives the ball back
  if (m.phase === 'back') { const nx = m.x + m.step, u = Math.min(1, m.t / 1.25), q = m.rec; PLY.x = lerp(m.gx, nx, ease(u)); PLY.z = lerp(m.gz, PC[1] + m.nz, ease(u)); PLY.anim = u < 1 ? 'sprint' : 'sta'; PLY.ph += dt * 15; PLY.yaw = Math.atan2(nx - m.gx, PC[1] + m.nz - m.gz); if (m.t < .6) { b.p = [q.x + Math.sin(q.yaw) * .6, BR, q.z + Math.cos(q.yaw) * .6]; m.bf = b.p.slice(); q.anim = 'sta'; } else { if (!m.bk) { m.bk = 1; SND.kick(.7); q.kt = .35; } const w = Math.min(1, (m.t - .6) / .65); b.p = [lerp(m.bf[0], nx + .6, w), BR + Math.sin(w * Math.PI) * .7, lerp(m.bf[2], PC[1] + m.nz, w)]; b.rx += dt * 20; } if (q.kt > 0) { q.kt -= dt; q.anim = 'kick'; q.k = 1 - q.kt / .35; } for (const d of m.D) goTo(d, d.tx + m.step * .9, d.tz, 5, dt); for (const w of m.U) if (w !== q) goTo(w, w.tx + m.step * .8, w.tz, 5, dt);
    if (u >= 1 && m.t > 1.28) { m.bk = 0; m.x = nx; m.z = m.nz; m.i++; if (m.i < m.need) nextPass(); else { m.phase = 'shoot'; m.t = 0; m.from = b.p.slice(); PLY.yaw = Math.atan2(HL - PLY.x, PC[1] - PLY.z); m.tz = PC[1] + pick([-2.2, 2.2]); comment(pick(['Through on goal!', 'Nobody can stop this!', 'Now… shoot!']), 1.6); } } }
  if (m.phase === 'shoot') shootAt(m, m.t, dt);
  if (m.phase === 'after') { shootAt(m, .95 + m.t, dt); if (m.t > 2.1) { if (!m.rep) startReplay(m, .12, 1.6, t => { shootAt(m, t, 0); if (t > .95 && !m.rn) { m.rn = 1; netHit(GOALS[0], b.p, 1); } }, () => passEnd(true)); else passEnd(true); } }
  if (m.phase === 'lost' && m.t > (m.ctx === 'match' ? 2.1 : 2.2)) { if (m.ctx === 'match') return passEnd(false); if (m.lost >= 4) return passEnd(false); nextPass(1); cut(); }
  if (MG === m && m.phase === 'after' && MATCH) stageTick(dt, b.p, mePos(), 0);
  if (MG === m && m.phase !== 'replay') { m.focus = m.phase === 'ask' ? [m.x + 8, 1, PC[1]] : null; const p = mePos(); CAMX = m.phase === 'after' && m.t > .4 ? [[p[0] + 3.4, 1.9, p[2] + 4.6], [p[0], 1.15, p[2]], tall ? .95 : .75, 4.5] : lead ? [[PLY.x - 5.4, 2.7, PLY.z + 1.8], [HL, 1, PC[1]], tall ? .95 : .7, 4] : tall ? [[p[0] - 10.6, 11.4, PC[1] + (p[2] - PC[1]) * .4], [p[0] + 5.6, -.6, PC[1] + (p[2] - PC[1]) * .3], .98, 3.2] : [[p[0] - 6.6, 4.7, p[2] * .5 + PC[1] * .5 + 1.4], [p[0] + 6.4, .1, PC[1] + (p[2] - PC[1]) * .3], .86, 3.2]; }
}
function shootAt(m, t, dt) { const b = m.ball, k = OP.them[0], s = Math.sign(m.tz - PC[1]); PLY.anim = t < .35 ? 'loop' : 'kick'; if (t < .35) PLY.ph += dt * 13; PLY.k = clamp((t - .35) * 1.6, 0, 1); if (t < .42) b.p = [m.from[0] + t * 1.2, BR, m.from[2]]; else { if (dt && !m.kk) { m.kk = 1; SND.kick(1.3); } const u = Math.min(1, (t - .42) / .53), to = [HL + .15, 1.5, m.tz], f = [m.from[0] + .5, BR, m.from[2]]; b.p = mix3(f, to, u); b.p[1] += Math.sin(u * Math.PI) * .7; if (u >= 1) { const q = t - .95; let y = 1.5 - 1.2 * q - 9 * q * q; b.p = [Math.min(HL + 1.5, HL + .15 + q * 7), Math.max(BR, y), m.tz]; if (dt && m.phase === 'shoot') { m.phase = 'after'; m.t = 0; goalFx(to, 1); banner(pick(['TIKI-TAKA! ⚽', 'GOAL! 🎉', 'TEAMWORK! 🔁']), m.ctx === 'match' ? `${club().short} scores!` : 'What a team move!'); PLY.dance = 2.2; PLY.danceK = R_(0, 3); } } }
  const ku = ease(clamp((t - .55) / .4, 0, 1)); k.dv = -s * ku; b.rx += dt * 24; }
function passEnd(ok) { const m = MG; m.phase = 'done'; for (const q of OP.all) q.off = 0; OP.them[0].dv = 0; if (m.ctx === 'match') { MG = null; m.onDone(ok); return; } OP.all = []; OP.us = []; OP.them = []; const n = Math.max(0, m.need - m.lost), c = (ok ? 3 : 0) * rewardMult() + n * 2 * rewardMult(); exitMG(); S.trained.passing = (S.trained.passing || 0) + 1; if (ok) stick('pass'); showResult(ok ? m.lost ? '⚽ Well played!' : '🏆 Perfect passing!' : '💪 Keep practising!', `<p style="text-align:center">${ok ? `4 passes, 1 goal and ${m.lost} balls lost.` : 'The other team was quicker this time. Try again!'}</p>`, c, ok ? Math.max(1, 4 - m.lost) : 0); }

/* ---------- number dribble: collect the numbers in the right order, then score ---------- */
const STEPS = [2, 5, 10, 3, 4, 25];
function startTraining(kind) {
  if (S.ride) S.ride = null;
  if (kind === 'penalty' || kind === 'freekick' || kind === 'header') return startShot({ variant: kind, shots: 3, ctx: 'train' });
  if (kind === 'keeper') return startSave({ shots: 3, ctx: 'train' });
  if (kind === 'passing') return startPass({ ctx: 'train' });
  if (kind === 'sprint') return startSprint();
  const step = STEPS[Math.min(STEPS.length - 1, lvl())], start = step * R_(0, 2) + step, seq = [0, 1, 2, 3, 4].map(i => start + i * step);
  const decoys = shuffleA([start + Math.floor(step / 2) || start + 1, start + step + 1, start + 3 * step - 1, seq[4] + step, start - 1].filter(v => v > 0 && !seq.includes(v))).slice(0, 3);
  const nums = shuffleA([...seq, ...decoys]), pts = [];
  for (const n of nums) { let p, tries = 0; do { p = [-19 + Math.random() * 15, 0, PC[1] - 10.5 + Math.random() * 21]; tries++; } while (tries < 60 && (pts.some(q => Math.hypot(q.p[0] - p[0], q.p[2] - p[2]) < 4) || Math.hypot(p[0] + 4, p[2] - PC[1]) < 3)); pts.push({ n, p, got: 0, pop: 0 }); }
  MG = { kind: 'dribble', step, seq, k: 0, cones: pts, t: 45, area: [-HL + 1, -1, PC[1] - 12.8, PC[1] + 12.8], ball: { p: [-5, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, home: [-5, BR, PC[1]] }, kicked: false, done: false, onGoal: dribbleGoal };
  enterMG('dribble'); PLY.x = -4; PLY.z = PC[1]; PLY.yaw = -Math.PI / 2; camYaw = -Math.PI / 2; PLY.h = 0;
  banner(`Count in ${step}s!`, `${seq.slice(0, 2).join(', ')}, … collect them in order`, 2600);
  hint(`🔢 Dribble to the cones in order: ${seq[0]}, ${seq[1]}, ${seq[2]} …`, 4);
}
function dribbleTick(dt) {
  const m = MG; if (!m.done) m.t -= dt;
  $('#mgPilT').textContent = m.done ? '⚽ Shoot into the goal!' : `Next: ${m.seq[m.k]} · ⏱ ${Math.max(0, Math.ceil(m.t))}`;
  const b = m.ball;
  if (!m.kicked && b.lastKick > time - .05) m.kicked = time;
  if (!m.kicked) { const fw = fwdY(PLY.yaw); b.p = [PLY.x + fw[0] * .75, BR, PLY.z + fw[2] * .75]; b.rx += PLY.mv * dt * 30; b.v = [0, 0, 0]; }
  else { ballStep(b, dt); if (!b.inNet && time - m.kicked > 2.2 && Math.hypot(b.v[0], b.v[2]) < .6) { m.kicked = false; if (m.done) say('Missed! Try again! 💪', 'me', 1.5); } }
  for (const c of m.cones) { if (c.pop > 0) c.pop = Math.max(0, c.pop - dt * 2); if (c.got) continue;
    if (Math.hypot(PLY.x - c.p[0], PLY.z - c.p[2]) < 1.3) {
      if (c.n === m.seq[m.k]) { c.got = 1; c.pop = 1; m.k++; SND.good(); burst(add(c.p, [0, 1.5, 0]), 16); say(String(c.n) + '!', 'me', .9);
        if (m.k >= m.seq.length) { m.done = true; SND.win(); banner('All numbers! 🎉', 'Now SHOOT into the goal! ⚽', 2200); } }
      else if (!c.bump || time - c.bump > 2) { c.bump = time; SND.wrong(); m.t -= 2; say(`That's ${c.n}! Count in ${m.step}s: ${m.seq[m.k]} is next.`, 'me', 2.2); shake = .05; } } }
  if (m.t <= 0 && !m.done) { const got = m.k; exitMG(); showResult('⏱ Time is up!', `<p style="text-align:center">You collected ${got} of 5 numbers.</p><p class="leer">Counting in ${m.step}s: ${m.seq.join(', ')}</p>`, got * rewardMult(), got >= 3 ? 1 : 0); }
}
function dribbleGoal(g, b) {
  const m = MG; if (!m.done || g.name !== 'west') { setTimeout(() => { b.inNet = null; }, 800); return; }
  SND.cheer(); crowdJump = 2.5; flash(); burst([g.x, 1.4, g.z], 40); banner('GOAL! ⚽', 'Number dribble complete!');
  const left = Math.max(0, Math.ceil(m.t)); MG.onGoal = () => {};
  stick('dribble'); setTimeout(() => { exitMG(); S.trained.dribble = (S.trained.dribble || 0) + 1; showResult('🏆 Super dribble!', `<p style="text-align:center">You counted in ${m.step}s and scored with ${left} seconds left!</p><p class="leer">${m.seq.join(' → ')}</p>`, 12 * rewardMult(), 3 + (left >= 20 ? 1 : 0)); }, 1600);
}

/* ---------- sprint race: every right answer is a turbo boost ---------- */
function startSprint() {
  MG = { kind: 'sprint', t: -3.2, me: -18, rival: -18, boost: 0, trip: 0, kit: oppKit(), cnt: 3, done: false, ph: 0, rph: 0 }; MG.hat = hatFor(MG.kit);
  enterMG(); PLY.x = -18; PLY.z = -12.4; PLY.yaw = Math.PI / 2; PLY.h = 0; mgHide();
  banner('Sprint race! 🏃', 'Right answers give you a turbo boost!', 2400);
}
function sprintAsk() { const m = MG; if (!m || m.kind !== 'sprint' || m.done) return; const Q = mathQ(Math.max(0, lvl() - 1));
  mgAsk('🏃 Sprint race', '⚡ right = turbo', Q, (i, ok) => { if (!MG || MG.done) return; if (ok) { m.boost = 1.35; SND.boing(); } else { m.trip = .9; SND.bonk(); } setTimeout(sprintAsk, ok ? 250 : 1200); }); }
function sprintTick(dt) {
  const m = MG; m.t += dt;
  if (m.t < 0) { const c = Math.ceil(-m.t); if (c !== m.cnt && c <= 3) { m.cnt = c; SND.beep(false); $('#mgPilT').textContent = `Ready… ${c}`; } }
  else if (!m.go) { m.go = 1; SND.beep(true); SND.whistle(); $('#mgPilT').textContent = 'GO!'; sprintAsk(); }
  if (m.t >= 0 && !m.done) {
    const sp = m.trip > 0 ? 0 : m.boost > 0 ? 9 : 2.6; m.trip -= dt; m.boost -= dt; m.me += sp * dt; m.rival += 4.4 * dt; m.ph += dt * (sp > 5 ? 16 : sp ? 9 : 0); m.rph += dt * 12;
    $('#mgPilT').textContent = `🏃 ${Math.round(Math.max(0, m.me + 18))} m · 🏁 36 m`;
    if (m.me >= 18 || m.rival >= 18) { m.done = true; m.win = m.me >= 18; mgHide(); SND.whistle(); if (m.win) { stick('sprint'); SND.cheer(); crowdJump = 2; banner('YOU WIN! 🏁', 'Turbo maths!'); } else { SND.ooh(); banner('So close! 🏃', 'Answer faster for more turbo!'); }
      setTimeout(() => { exitMG(); S.trained.sprint = (S.trained.sprint || 0) + 1; showResult(m.win ? '🥇 You won the race!' : '🥈 Second place!', `<p style="text-align:center">${m.win ? 'Your turbo answers were too fast for the rival!' : 'The rival was faster this time. Try again!'}</p>`, (m.win ? 8 : 2) * rewardMult(), m.win ? 2 : 0); }, 1800); }
  }
  PLY.x = m.me; PLY.z = -12.4; PLY.yaw = Math.PI / 2; PLY.anim = m.trip > 0 ? 'val' : m.done ? (m.win ? 'juich' : 'sta') : m.t < 0 ? 'sta' : m.boost > 0 ? 'sprint' : 'loop'; PLY.ph = m.ph;
  const cx = clamp(Math.max(m.me, m.rival) - 2, -15, 15); CAMX = [[cx - 1.5, 3.4, -23], [cx + 1, .8, -12.9], .85];
}

/* ---------- defending in a match ---------- */
function startDefend(onDone) {
  MG = { kind: 'def', phase: 'ask', t: 0, onDone, att: [-10, 0, PC[1]], kit: MATCH.opp.kit, ball: { p: [-9.4, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true }, gk: { z: PC[1], roll: 0 } };
  setStage('def', [-14, 0, PC[1]]); enterMG(); cut(); PLY.x = -20; PLY.z = PC[1]; PLY.yaw = Math.PI / 2; PLY.h = 0;
  const Q = mathQ(lvl());
  mgAsk(`🛡️ Defend! ${MATCH.opp.name} attack`, `${MATCH.min}'`, Q, (i, ok) => { MG.ok = ok; MG.phase = ok ? 'tackle' : 'dodge'; MG.t = 0; mgHideIn(ok ? 300 : 1900); });
}
function defTick(dt) {
  const m = MG; m.t += dt; const b = m.ball;
  if (m.phase === 'ask') { m.att[0] = Math.max(-16.5, m.att[0] - dt * 1.2); m.ph = (m.ph || 0) + dt * 8; b.p = [m.att[0] - .7, BR, m.att[2]]; b.rx -= dt * 8; }
  if (m.phase === 'tackle') { const u = Math.min(1, m.t / .45); PLY.x = lerp(-20, m.att[0] - 1.1, ease(u)); PLY.anim = u < 1 ? 'sprint' : 'kick'; PLY.ph += dt * 14;
    if (u >= 1 && !m.hit) { m.hit = 1; PLY.kick = 1; SND.kick(); b.v = [16, 7, (Math.random() - .5) * 8]; m.fall = 1; SND.cheer(); crowdJump = 1.5; banner('TACKLE! 🛡️', 'Ball cleared!'); for (let k = 0; k < 14; k++) PT.add({ p: [m.att[0] - .5, .1, m.att[2]], v: [rr(-1, 4), rr(1, 3.4), rr(-2, 2)], k: 1, c: [.3, .6, .2], s0: .05, life: .7, gr: 9 }); }
    if (m.hit) { b.v[1] -= 20 * dt; b.p = add(b.p, mul(b.v, dt)); if (b.p[1] < BR) { b.p[1] = BR; b.v[1] *= -.5; } }
    if (m.t > 2.4) { MG = null; m.onDone(true); } }
  if (m.phase === 'dodge') { const u = Math.min(1, m.t / 1.1); m.att = [lerp(-16.5, -23, u), 0, PC[1] + Math.sin(u * Math.PI) * 2.6]; m.ph += dt * 10; b.p = [m.att[0] - .7, BR, m.att[2]];
    if (u < 1) { dizzy = 1.2; PLY.yaw += dt * 8; }
    if (u >= 1 && !m.shot) { m.shot = 1; m.from = b.p.slice(); SND.kick(); m.gkd = pick([-1, 1]); }
    if (m.shot) { const s = Math.min(1, (m.t - 1.1) / .5); b.p = mix3(m.from, [-HL - .3 - Math.max(0, m.t - 1.6) * 2.4, 1.1, PC[1] - m.gkd * 1.8], s); b.p[0] = Math.max(b.p[0], -HL - 1.5); if (m.t > 1.7) b.p[1] = Math.max(BR, 1.1 - (m.t - 1.7) ** 2 * 9); m.gk.roll = m.gkd * ease(s) * 1.1; m.gk.z = PC[1] + m.gkd * ease(s);
      if (s >= 1 && !m.scored) { m.scored = 1; goalFx([-HL - .3, 1.1, PC[1] - m.gkd * 1.8], 0, GOALS[1]); banner('Goal for them 😮', `${MATCH.opp.name} score`); } }
    if (m.t > 3.2) { MG = null; PLY.yaw = Math.PI / 2; m.onDone(false); return; } }
  if (MG === m) stageTick(dt, b.p, m.hit ? mePos() : null, m.scored); const tall = isTall(); const mid = (Math.max(m.hit ? PLY.x : m.att[0], PLY.x) + PLY.x) / 2; CAMX = m.scored ? [[-HL + 6, 2.2, PC[1] + 6], [-HL, 1, PC[1]], tall ? .95 : .7, 3] : [[mid + 2.4, tall ? 6.5 : 3.2, PC[1] + (tall ? 11 : 7.4)], [mid - 1.2, .9, PC[1]], .9, m.hit ? 2.2 : 4];
}

/* ---------- a whole match ---------- */
const WXODDS = ['day', 'day', 'day', 'evening', 'evening', 'night', 'night', 'rain', 'snow'];
function startMatch() {
  if (S.ride) S.ride = null; HELD = null;
  const opp = pick(OPP[lvl()]), wt = S.matches === 0 ? 'day' : pick(WXODDS); MATCH = { opp, wt, us: 0, them: 0, min: 0, k: 0, ev: shuffleA(['att', 'pass', 'def']).concat(['half'], shuffleA(['att', 'save', pick(['att', 'pass'])])), mins: [9, 21, 34, 45, 57, 71, 84] };
  paused = true; PLY.frozen = true; const W = WEATHERS[wt];
  vraag(`<h3>📣 Match day!</h3><div class="duel"><div><img alt="" src="${crestUrl(club())}"><b>${esc(club().name)}</b></div><i>vs</i><div><img alt="" src="${crestUrl(opp)}"><b>${esc(opp.name)}</b></div></div>
    <p>${opp.flag} Today you play against a team from <b>${esc(opp.city)}</b>.</p><p>${W.em} <b>${W.name}</b>${S.hats.includes(opp.hat) ? '' : ` · 🎁 ${esc(hatOf(opp.hat).name)}`}</p><p class="leer">💡 ${esc(opp.fact)}</p>`, [['⚽ Kick off!', () => { paused = false; PLY.frozen = false; kickOff(); }], ['Not now', () => { paused = false; PLY.frozen = false; MATCH = null; }]]);
}
function kickOff() { flash(); setWeather(MATCH.wt); setScene(1); AU.music('match'); startWalkOut(() => { scoreBoard(); nextEvent(); }); }
function scoreBoard() { const M = MATCH; $('#score').hidden = !M; if (!M) return; $('#scA').textContent = club().short; $('#scB').textContent = M.opp.short; $('#scN').textContent = `${M.us} – ${M.them}`; $('#scM').textContent = M.min + "'"; SCORETEX = null; }
const PLAYBY = { att: ['Are they through?', 'What a run on the left!', 'They look for the forward…'], pass: ['A quick attack!', 'Space in the middle!', 'Here come the fast ones!'], def: ['Careful at the back!', 'The other team attacks!', 'They are coming!'], save: ['Hand ball? Penalty for them!', 'The keeper is hurt… quick, put on the gloves!'] };
function nextEvent() {
  const M = MATCH; if (!M) return;
  if (M.k >= M.ev.length) { M.min = 90; scoreBoard(); return endMatch(); }
  const ev = M.ev[M.k], tgt = M.mins[M.k]; M.k++; M.wait = { tgt, run, acc: 0 }; M.fast = 0; if (!OP.all.length) makeTeams(M.opp.kit); for (const q of OP.all) q.off = 0;
  MG = { kind: 'idle', t: 0, skip: () => { M.fast = 1; } }; enterMG(); opReset(ev === 'def' || ev === 'save' ? -1 : 1); cut(); if (!M.dog && M.k > 1 && Math.random() < .22) { M.dog = 1; setTimeout(() => { if (MG && MG.kind === 'idle') dogOn(); }, 500); } else if (PLAYBY[ev]) setTimeout(() => { if (MG && MG.kind === 'idle' && !OP.dog) comment(pick(PLAYBY[ev])); }, 900); if (Math.random() < .6) AU.chant(.8);
  function run() { const fin = (mine, ok) => { if (mine ? ok : !ok) mine ? M.us++ : M.them++; scoreBoard(); setTimeout(nextEvent, 350); }; for (const q of OP.all) q.off = 0; melding.hidden = true; hintT = 0;
    if (ev === 'att') startShot({ variant: pick(['penalty', 'freekick', 'header']), shots: 1, ctx: 'match', opp: M.opp.kit, onDone: g => fin(1, g) });
    else if (ev === 'pass') startPass({ ctx: 'match', opp: M.opp.kit, onDone: g => fin(1, g) });
    else if (ev === 'save') startSave({ shots: 1, ctx: 'match', opp: M.opp.kit, onDone: ok => fin(0, ok) });
    else if (ev === 'def') startDefend(ok => fin(0, ok));
    else { SND.whistle(2); const Q = Math.random() < .5 ? scoreQ(M.us, M.them, club().short, M.opp.short) : timeQ(lvl());
      halfTime(Q, () => setTimeout(nextEvent, 400)); }
  }
}
// the match clock runs in the game loop: a few minutes tick by between the chances (tap to go faster)
function matchClock(dt) { const M = MATCH; if (!M || !M.wait || paused || !MG) return; M.wait.acc += dt * (M.fast ? 6 : 1);
  while (M.wait && M.wait.acc > .24) { M.wait.acc -= .24; if (M.min < M.wait.tgt) { M.min++; scoreBoard(); } else { const r = M.wait.run; M.wait = null; r(); } } }
function halfTime(Q, done) {
  mgAsk('⏸️ Half-time quiz · bonus coins', 'Coach Bart asks…', Q, (i, ok) => { if (ok) { gain(3 * rewardMult(), 0, mePos()); say('Smart! That\'s why you\'re in the team!', 'me', 2); } setTimeout(() => { mgHide(); done(); }, ok ? 900 : 2400); });
}
function endMatch() {
  const M = MATCH; SND.whistle(3); exitMG(); OP.all = []; OP.us = []; OP.them = []; OP.dog = null; const res = M.us > M.them ? 'win' : M.us === M.them ? 'draw' : 'loss', mult = rewardMult();
  const coins = res === 'win' ? 25 * mult : res === 'draw' ? 10 * mult : 4 * mult, stars = (res === 'win' ? 4 : res === 'draw' ? 2 : 1) + M.us;
  S.matches++; stick('match1'); if (res === 'win') { S.wins++; stick('win1'); if (S.wins >= 5) stick('win5'); stick('city_' + M.opp.city); if (M.them === 0) stick('clean'); } if (M.us >= 3) stick('hattrick'); if (M.wt === 'snow') stick('snow'); if (M.wt === 'rain') stick('rain');
  let bank = ''; if (S.saved >= 10) { const it = Math.min(100 * mult, Math.floor(S.saved * .1)); S.saved += it; bank = `<p class="leer">🐷 Piggy Bank: +${it} coins interest (${percentText(S.saved - it, 10)})</p>`; }
  let hatH = ''; if (res === 'win' && !S.hats.includes(M.opp.hat)) { const h = hatOf(M.opp.hat); S.hats.push(h.id); hatH = `<div class="prijs"><img alt="" ${hatPic(h.id)}><div><b>🎁 New hat!</b><span>${esc(h.name)}</span><small>Put it on in your wardrobe 👕</small></div></div>`; if (S.hats.length >= 5) stick('hats5'); if (S.hats.length >= 15) stick('hats15'); }
  if (res === 'win') { SND.cheer(); crowdJump = 4; PLY.cup = 9; fireworks = 8; ola(); TOY.rain = 6; AU.music('win'); bigScreen('WINNERS!', '#e3262b', 8); } else AU.music('town');
  MATCH = null; scoreBoard(); PLY.x = -2; PLY.z = PC[1] + 6; PLY.yaw = 0; camYaw = Math.PI; cut();
  showResult(res === 'win' ? '🏆 You won!' : res === 'draw' ? '🤝 A draw!' : '😮 You lost… next time!', `<p style="text-align:center;font:800 30px/1.1 'Baloo 2',sans-serif;margin:8px 0"><span>${esc(club().short)}</span> <span>${M.us} – ${M.them}</span> <span>${esc(M.opp.short)}</span></p>${hatH}${bank}`, coins, stars, () => { AU.music('town'); setTimeout(() => { flash(); setWeather(homeWX()); setScene(1); }, 5200); });
}
const homeWX = () => S.wx && WEATHERS[S.wx] ? S.wx : clockWX();

/* ---------- shared: entering and leaving a game, the result card ---------- */
function enterMG(ctl) { dizzy = 0; melding.hidden = true; hintT = 0; mgHide(); MODE = 'mg'; controls(ctl || 'none'); if (ctl === 'dribble') MODE = 'walk'; $('#missie').hidden = true; landB.hidden = true; $('#mgPil').hidden = !(MG && (MG.kind === 'dribble' || MG.kind === 'sprint')); PLY.dance = 0; document.body.classList.toggle('spel', MODE === 'mg'); }
function exitMG() { MG = null; CAMX = null; mgHide(); $('#mgPil').hidden = true; MODE = 'walk'; controls('walk'); PLY.h = 0; PLY.anim = 'sta'; PLY.frozen = false; PLY.k = 0; PLY.diveR = 0; dizzy = 0; document.body.classList.remove('spel', 'rep');
  missionCard(); }
// tapping the screen speeds up what you only have to watch
$('#c').addEventListener('pointerdown', () => { if (MG && MG.skip) MG.skip(); });
let afterOk = null, RES = null;
// George on the pitch next to the result card: with the cup, happy, or thinking about the next match. Not when he stands on the running track
function resView(anim) { if (MODE !== 'walk' || ROOM || S.ride || Math.abs(PLY.x) > HL - 4 || Math.abs(PLY.z - PC[1]) > HW - 3) return; RES = { anim, t: 0 }; PLY.yaw = 0; PLY.h = 0; document.body.classList.add('res'); cut(); }
function showResult(title, html, coins, stars, ok) {
  melding.hidden = true; hintT = 0; sayT = 0; resView(PLY.cup > 0 ? 'beker' : stars > 1 ? 'juich' : stars ? 'klap' : 'think');
  paused = true; PLY.frozen = true; const el = $('#uitslag'); afterOk = ok || null;
  $('#uitslagIn').innerHTML = `<h3 style="text-align:center">${title}</h3>${html}<div style="display:flex;justify-content:center;gap:14px;font:800 30px/1 'Baloo 2',sans-serif;margin-top:10px">${coins ? `<span>+${coins} 💰</span>` : ''}${stars ? `<span>+${stars} ⭐</span>` : ''}</div>`;
  el.hidden = false; if (coins || stars) setTimeout(() => gain(coins, stars, null), 300); save();
}
$('#uitslagOk').addEventListener('click', () => { $('#uitslag').hidden = true; if (RES) { RES = null; FOX.p = SPOT.mascot.slice(); document.body.classList.remove('res'); cut(); } paused = false; PLY.frozen = false; reallySave(); missionCard(); if (afterOk) { const f = afterOk; afterOk = null; f(); } checkOffer(); });

/* ---------- drawing the games ---------- */
const plate_ = (p, tx, col, i, yaw, s = 1) => { const pulse = (1 + Math.sin(time * 4 + i) * .05) * s; E.draw(ringM, X(T(p[0], p[1], p[2], 0, yaw, 0), T(0, 0, -.05, Math.PI / 2, 0, 0, .74 * pulse)), { tint: col, noSh: true, em: .6, top: 1, alpha: .999 }); E.draw(QUADM, T(p[0], p[1], p[2], 0, yaw, 0, 1.3 * s, .65 * s, 1), { tex: tx, noSh: true, top: 1, alpha: .9999, z: -1 }); };
const keeperAt = (x, z, h, yaw, roll, o) => drawKid(o.look, { M: X(T(x, h + .1, z, 0, yaw, 0), X(T(0, .0, 0, 0, 0, roll), T(0, 0, 0, 0, 0, 0, 1.22))), t: time, anim: o.anim, k: o.k, name: o.name || 'KEEPER', num: 1, mood: o.mood });
function drawMG() {
  const m = MG; if (!m) return; const wait_ = m.phase === 'ask' || m.phase === 'run' || (m.phase === 'fly' && m.t < .3);
  if (m.kind === 'idle' || m.kind === 'intro') { drawTeam(OP.all); if (m.kind === 'idle') { drawBall(OP.ball); if (OP.own && OP.own.me) E.draw(ringM, T(OP.own.x, .06, OP.own.z, 0, 0, 0, 1.0), { tint: [1.5, 1.2, .2], noSh: true, em: .6 }); } const d = OP.dog; if (d) { const M = T(d.x, Math.abs(Math.sin(d.ph * 1.5)) * .16, d.z, 0, d.yaw, 0, 1.35); E.draw(petM.dog, M, OL); E.draw(tailM, X(M, T(0, .45, -.34, -.8, 0, Math.sin(time * 18) * .6)), OL); } return; }
  if (MATCH && m.kind !== 'pass') drawTeam(OP.all, q => !q.i || q.off || q.me);
  if (m.kind === 'shot') {
    const k = m.keeper; keeperAt(HL - .6, k.z, k.h, -Math.PI / 2, k.roll, { look: { huid: 3, haar: 'kort', hk: 0, kit: m.keeperKit, hat: MATCH ? MATCH.opp.hat : null }, anim: m.phase === 'fly' || m.phase === 'replay' || (m.phase === 'after' && m.t < .9) ? 'vlieg' : m.phase === 'after' ? m.ok ? 'think' : 'juich' : 'klaar', k: k.fly });
    if (wait_) m.labels.forEach((tx, i) => plate_(add(tgtPos(i), [-.12, 0, 0]), tx, TCOL[i], i, -Math.PI / 2));
    for (const w of m.wall) drawKid({ huid: 1, haar: 'kort', hk: 1, kit: m.opp, hat: m.hat }, { M: T(w[0], w.jump || 0, w[2], 0, Math.atan2(-m.dir[0], -m.dir[2]), 0, 1.15), t: time + w[2], anim: w.jump > .1 ? 'juich' : 'sta', name: '', num: 2 });
  }
  if (m.kind === 'save') { const q = m.sh; drawKid(q.look, { M: T(q.x, 0, q.z, 0, -Math.PI / 2, 0, 1.15), t: time, anim: m.phase === 'after' && m.t > .8 ? m.ok ? 'think' : 'juich' : q.anim, ph: q.ph, k: q.k, name: '', num: 9 }); if (wait_) m.labels.forEach((tx, i) => plate_(add(tgtWest(i), [.12, 0, 0]), tx, TCOL[i], i, Math.PI / 2)); }
  if (m.kind === 'pass') { const k = OP.them[0]; drawTeam(OP.all, q => q.off || q.me || q === k); keeperAt(HL - .7, PC[1] + (k.dv || 0) * .9, Math.abs(k.dv || 0) * .3, -Math.PI / 2, (k.dv || 0) * 1.2, { look: k.look, anim: k.dv ? 'vlieg' : 'klaar', k: Math.abs(k.dv || 0) }); if (m.phase === 'ask') m.U.forEach((q, i) => plate_([q.x, 2.75 + Math.sin(time * 3 + i) * .06, q.z], m.labels[i], TCOL[i], i, Math.atan2(camE[0] - q.x, camE[2] - q.z), 1.15)); }
  if (m.kind === 'dribble') {
    for (const c of m.cones) { if (c.got && c.pop <= 0) continue; const s = c.got ? 1 + (1 - c.pop) * .6 : 1, y = c.got ? (1 - c.pop) * 2 : 0;
      E.draw(trafficConeM, T(c.p[0], y, c.p[2], 0, 0, 0, s * 1.2), c.got ? { ...OL, alpha: Math.min(.99, c.pop) } : OL);
      const yaw = Math.atan2(camE[0] - c.p[0], camE[2] - c.p[2]);
      E.draw(QUADM, T(c.p[0], 1.6 + y + Math.sin(time * 3 + c.p[0]) * .08, c.p[2], 0, yaw, 0, 1.25, .62, 1), { tex: numTex(String(c.n), '#13203d', '#ffffff'), noSh: true, ...(c.got ? { alpha: Math.min(.99, c.pop) } : {}) }); }
  }
  if (m.kind === 'sprint') { drawKid({ huid: 2, haar: 'stekels', hk: 0, kit: m.kit, hat: m.hat }, { M: T(m.rival, 0, -13.4, 0, Math.PI / 2, 0, 1.15), t: time, anim: m.t < 0 ? 'sta' : m.done ? (m.win ? 'think' : 'juich') : 'loop', ph: m.rph, name: 'RIVAL', num: 9 });
    E.draw(QUADM, T(18, 2.6, -12.9, 0, -Math.PI / 2, 0, 2.4, .6, 1), { tex: numTex('FINISH', '#ffffff', '#e3262b'), noSh: true });
    for (const z of [-11.8, -14]) E.draw(G_POLE, T(18, .2, z, 0, 0, 0, 1, 1.5, 1), OL); }
  if (m.kind === 'def') {
    drawKid({ huid: 1, haar: 'stekels', hk: 1, kit: m.kit, hat: MATCH && MATCH.opp.hat }, { M: T(m.att[0], m.fall ? Math.sin(clamp((m.t - .45) / .3, 0, 1) * Math.PI) * .35 - ease(clamp((m.t - .45) / .32, 0, 1)) * .5 : 0, m.att[2], 0, m.phase === 'dodge' ? -Math.PI / 2 + Math.sin(m.t * 3) * .5 : -Math.PI / 2, 0, 1.15), t: time, anim: m.fall ? 'val' : 'loop', ph: m.ph || 0, name: '', num: 9 });
    keeperAt(-HL + .7, m.gk.z, Math.abs(m.gk.roll) * .25, Math.PI / 2, m.gk.roll, { look: { huid: 0, haar: 'kort', hk: 3, kit: 'gk' }, anim: m.gk.roll ? 'vlieg' : 'klaar', k: 1, name: 'MAX' });
    if (m.fall && m.t < 2.4) for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2; E.draw(starM, T(m.att[0] + Math.cos(a) * .5, 2, m.att[2] + Math.sin(a) * .5, 0, a, 0, .14), OLs); }
  }
}
const MGT = { shot: shotTick, save: saveTick, pass: passTick, dribble: dribbleTick, sprint: sprintTick, def: defTick, idle: opTick, intro: introTick };
const mgTick = dt => { const f = MG.phase === 'replay' ? replayTick : MGT[MG.kind]; if (f) f(dt); };
