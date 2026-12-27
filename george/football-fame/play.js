'use strict';
/* The football games: penalty, free kick, header, number dribble, sprint race, defending, and whole matches. */

let MG = null, CAMX = null, MATCH = null;
const GC = [HL, 0, PC[1]];                 // centre of the east goal
const TZ = [-1.9, 0, 1.9], TY = [1.35, 1.7, 1.35];
const TCOL = [[.4, .75, 1.6], [1.6, 1.15, .2], [1.6, .4, .9]];
const tgtPos = i => [HL + .15, TY[i], PC[1] + TZ[i]];
const NUMTEX = {}; const numTex = (s, col = '#13203d', bg = '#ffffff') => NUMTEX[s + col + bg] || (NUMTEX[s + col + bg] = textTex([s], { bg, c: col, w: 256, h: 128, fs: 84, r: 40 }));
const mgEl = $('#mg'), mgA = [...$('#mgA').children];
function mgAsk(title, prog, Q, onPick) {
  $('#mgT').textContent = title; $('#mgN').textContent = prog; $('#mgQ').textContent = Q.q; { const t = tipOf(Q), el = $('#mgTip'); el.textContent = t ? '💡 ' + t : ''; el.hidden = !t; } mgEl.hidden = false;
  $('#mgA').classList.toggle('klein', Q.o.some(s => String(window.TR ? window.TR(s) : s).length > 5));
  mgA.forEach((b, i) => { b.className = ''; b.innerHTML = esc(Q.o[i]); b.disabled = false; b.onclick = () => { if (b.disabled) return; mgA.forEach(x => x.disabled = true); const ok = Q.o[i] === Q.a; b.classList.add(ok ? 'goed' : 'fout');
    if (!ok) { mgA.forEach((x, j) => { if (Q.o[j] === Q.a) x.classList.add('goed'); }); $('#mgQ').textContent = Q.learn; $('#mgTip').hidden = true; SND.wrong(); } else SND.good(); onPick(i, ok); }; });
}
const mgHide = () => { mgEl.hidden = true; };
const oppKit = () => MATCH ? MATCH.opp.kit : pick(OPP[lvl()]).kit;
function rewardMult() { return club().mult; }

/* ---------- shooting games: penalty, free kick, header ---------- */
const VAR = {
  penalty: { title: '🎯 Penalty', spot: [HL - 9, BR, PC[1]], q: () => mathQ(lvl()) },
  freekick: { title: '🧱 Free kick', spot: [HL - 14, BR, PC[1] + 5], q: () => measureQ(lvl()) },
  header: { title: '💥 Header', spot: [HL - 5.5, BR, PC[1] - 1], q: () => patternQ(lvl()) }
};
function startShot(o) {
  const V_ = VAR[o.variant], spot = V_.spot.slice(), dir = V.norm([GC[0] - spot[0], 0, GC[2] - spot[2]]);
  MG = { kind: 'shot', ...o, i: 0, made: 0, phase: 'ask', t: 0, spot, dir, keeperKit: MATCH ? 'gk2' : 'gk', opp: o.opp || oppKit(), ball: { p: spot.slice(), v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lock: true, home: spot.slice() } };
  MG.wall = o.variant === 'freekick' ? [-1, 0, 1].map(k => { const c = add(spot, mul(dir, 5.5)), sd = [-dir[2], 0, dir[0]]; return add(c, mul(sd, k * .72)); }) : [];
  enterMG(); nextShot();
}
function nextShot() {
  const m = MG; m.phase = 'ask'; m.t = 0; m.keeper = { z: PC[1], dz: PC[1], roll: 0, catch: false, party: 0 };
  m.ball.p = m.variant === 'header' ? [HL - .4, BR, PC[1] - HW + .5] : m.spot.slice(); m.ball.v = [0, 0, 0];
  const back = sub2(m.spot, mul(m.dir, m.variant === 'header' ? 0 : 1.8)); PLY.x = back[0]; PLY.z = back[2]; PLY.h = 0; PLY.yaw = Math.atan2(m.dir[0], m.dir[2]); PLY.anim = 'sta';
  m.Q = VAR[m.variant].q(); m.labels = m.Q.o.map((s, i) => numTex(s, '#13203d', ['#bcdcff', '#ffe08a', '#ffc4e0'][i]));
  const prog = m.ctx === 'match' ? `${MATCH.min}'` : `Shot ${m.i + 1} of ${m.shots} · ⚽ ${m.made}`;
  mgAsk(VAR[m.variant].title + (m.ctx === 'match' ? ' · your chance!' : ''), prog, m.Q, (i, ok) => { m.pick = i; m.ok = ok; m.dive = ok ? pick([0, 1, 2].filter(j => j !== i)) : i; m.phase = 'run'; m.t = 0; setTimeout(mgHide, ok ? 300 : 1900); });
}
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function shotTick(dt) {
  const m = MG; m.t += dt; const k = m.keeper, b = m.ball;
  if (m.phase === 'ask') { k.z = PC[1] + Math.sin(time * 1.6) * .8; }
  if (m.phase === 'run') {
    if (m.variant === 'header') { // the cross comes in from the corner and George jumps
      const u = Math.min(1, m.t / 1.15), from = [HL - .4, BR, PC[1] - HW + .5], to = add(m.spot, [0, 2.05, 0]);
      b.p = mix3(from, to, u); b.p[1] += Math.sin(u * Math.PI) * 5; if (m.t < .05) SND.kick();
      if (u > .62) { PLY.h = Math.sin(clamp((u - .62) / .38, 0, 1) * Math.PI * .5) * .75; PLY.anim = 'header'; PLY.k = (u - .62) / .38 * .5; }
      if (u >= 1) { m.phase = 'fly'; m.t = 0; m.from = b.p.slice(); SND.tap(); PLY.k = .6; }
    } else { const u = Math.min(1, m.t / .55), from = sub2(m.spot, mul(m.dir, 1.8)), to = sub2(m.spot, mul(m.dir, .55)); const p = mix3(from, to, u); PLY.x = p[0]; PLY.z = p[2]; PLY.anim = u < 1 ? 'loop' : 'kick'; PLY.ph += dt * 12; PLY.k = 0;
      if (u >= 1) { PLY.kick = 1; m.phase = 'fly'; m.t = 0; m.from = b.p.slice(); SND.kick(); } }
  }
  if (m.phase === 'fly') {
    if (m.variant === 'header') PLY.h = Math.max(0, PLY.h - dt * 2.5); else { PLY.anim = 'kick'; PLY.k = Math.min(1, .5 + m.t * 1.4); }
    const dur = m.variant === 'freekick' ? .85 : .6, u = Math.min(1, m.t / dur), to = tgtPos(m.pick);
    const curve = m.variant === 'freekick' ? 2.6 : .9;
    b.p = mix3(m.from, to, u); b.p[1] += Math.sin(u * Math.PI) * curve; if (m.variant === 'freekick') b.p[2] += Math.sin(u * Math.PI) * (m.pick - 1 || 1) * -1.2;
    b.rx += dt * 30;
    const ku = clamp((m.t - .12) / .4, 0, 1); k.z = lerp(k.z, PC[1] + TZ[m.dive], ku * .3); k.roll = (m.dive - 1) * ease(ku) * 1.1; k.h = m.dive === 1 ? Math.sin(ku * Math.PI) * .4 : Math.sin(ku * Math.PI) * .5;
    for (const w of m.wall) w.jump = Math.sin(clamp(m.t / .5, 0, 1) * Math.PI) * .7;
    if (u >= 1) { m.phase = 'after'; m.t = 0;
      if (m.ok) { m.made++; b.v = [6, -1, 0]; b.p = to.slice(); b.inNet = GOALS[0]; SND.cheer(); crowdJump = 2.5; flash(); burst(to, 40); PLY.dance = 2.2; PLY.danceK = R_(0, 3);
        banner(pick(['GOAAAL! ⚽', 'GOAL! 🎉', 'WHAT A GOAL!', 'TOP CORNER! 🔥']), m.ctx === 'match' ? `${club().short} scores!` : m.Q.learn); }
      else { k.catch = true; SND.ooh(); k.party = 1.6; say(pick(['Saved! 🧤', 'The keeper got it!', 'So close!']), 'me', 1.6); } }
  }
  if (m.phase === 'after') {
    if (m.ok) { b.v[1] -= 20 * dt; b.p = add(b.p, mul(b.v, dt)); if (b.p[1] < BR) { b.p[1] = BR; b.v[1] *= -.4; } b.p[0] = Math.min(b.p[0], HL + 1.5); b.v[0] *= .9; }
    else { b.p = [HL - .4, 1.2, k.z + (m.dive - 1) * .5]; }
    k.roll *= Math.exp(-dt * 3); k.h = Math.max(0, (k.h || 0) - dt);
    if (m.t > (m.ok ? 2 : 2.4)) { b.inNet = null; m.i++;
      if (m.ctx === 'match') { const ok = m.ok; MG = null; m.onDone(ok); }
      else if (m.i < m.shots) nextShot(); else finishShot(); }
  }
  // camera: behind the shooter, looking at the goal
  const side = [-m.dir[2], 0, m.dir[0]], hd = m.variant === 'header', tall = innerWidth < innerHeight;
  const eye = add(add(sub2(m.spot, mul(m.dir, (hd ? 4.5 : m.variant === 'freekick' ? 4.2 : 3.6) + (tall ? 1.5 : 0))), mul(side, (hd ? 2.2 : 1.5) * (tall ? .45 : 1))), [0, m.variant === 'freekick' ? 3.4 : 2.4, 0]);
  CAMX = [eye, [HL, 1.15, PC[1]], tall ? .92 : m.variant === 'freekick' ? .6 : .55];
}
function finishShot() {
  if (MG.variant === 'penalty' && MG.made === MG.shots) stick('perfect');
  const m = MG, c = m.made * 3 * rewardMult(), st = m.made; exitMG();
  S.trained[m.variant] = (S.trained[m.variant] || 0) + 1; S.best[m.variant] = Math.max(S.best[m.variant] || 0, m.made);
  showResult(m.made === m.shots ? '🏆 Perfect!' : m.made ? '⚽ Well played!' : '💪 Keep practising!', `<p class="groot2">${'⚽'.repeat(m.made)}${'❌'.repeat(m.shots - m.made)}</p><p style="text-align:center"><b>${m.made} of ${m.shots}</b> goals</p>`, c, st);
}

/* ---------- number dribble: collect the numbers in the right order, then score ---------- */
const STEPS = [2, 5, 10, 3, 4, 25];
function startTraining(kind) {
  if (S.ride) S.ride = null;
  if (kind === 'penalty' || kind === 'freekick' || kind === 'header') return startShot({ variant: kind, shots: 3, ctx: 'train' });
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
  MG = { kind: 'sprint', t: -3.2, me: -18, rival: -18, boost: 0, trip: 0, kit: oppKit(), cnt: 3, done: false, ph: 0, rph: 0 };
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
  enterMG(); PLY.x = -20; PLY.z = PC[1]; PLY.yaw = Math.PI / 2; PLY.h = 0;
  const Q = mathQ(lvl());
  mgAsk(`🛡️ Defend! ${MATCH.opp.name} attack`, `${MATCH.min}'`, Q, (i, ok) => { MG.ok = ok; MG.phase = ok ? 'tackle' : 'dodge'; MG.t = 0; setTimeout(mgHide, ok ? 300 : 1900); });
}
function defTick(dt) {
  const m = MG; m.t += dt; const b = m.ball;
  if (m.phase === 'ask') { m.att[0] = Math.max(-16.5, m.att[0] - dt * 1.2); m.ph = (m.ph || 0) + dt * 8; b.p = [m.att[0] + .6, BR, m.att[2]]; b.rx -= dt * 8; }
  if (m.phase === 'tackle') { const u = Math.min(1, m.t / .45); PLY.x = lerp(-20, m.att[0] - .9, ease(u)); PLY.anim = u < 1 ? 'sprint' : 'kick'; PLY.ph += dt * 14;
    if (u >= 1 && !m.hit) { m.hit = 1; PLY.kick = 1; SND.kick(); b.v = [16, 7, (Math.random() - .5) * 8]; m.fall = 1; SND.cheer(); crowdJump = 1.5; banner('TACKLE! 🛡️', 'Ball cleared!'); }
    if (m.hit) { b.v[1] -= 20 * dt; b.p = add(b.p, mul(b.v, dt)); if (b.p[1] < BR) { b.p[1] = BR; b.v[1] *= -.5; } }
    if (m.t > 2.4) { MG = null; m.onDone(true); } }
  if (m.phase === 'dodge') { const u = Math.min(1, m.t / 1.1); m.att = [lerp(-16.5, -23, u), 0, PC[1] + Math.sin(u * Math.PI) * 2.6]; m.ph += dt * 10; b.p = [m.att[0] - .6, BR, m.att[2]];
    if (u < 1) { dizzy = 1.2; PLY.yaw += dt * 8; }
    if (u >= 1 && !m.shot) { m.shot = 1; m.from = b.p.slice(); SND.kick(); m.gkd = pick([-1, 1]); }
    if (m.shot) { const s = Math.min(1, (m.t - 1.1) / .5); b.p = mix3(m.from, [-HL - .3, 1.1, PC[1] - m.gkd * 1.8], s); m.gk.roll = m.gkd * ease(s) * 1.1; m.gk.z = PC[1] + m.gkd * ease(s);
      if (s >= 1 && !m.scored) { m.scored = 1; SND.ooh(); banner('Goal for them 😮', `${MATCH.opp.name} score`); } }
    if (m.t > 3.2) { MG = null; PLY.yaw = Math.PI / 2; m.onDone(false); } }
  CAMX = [[-14, 3.6, PC[1] + 8], [-20, 1, PC[1]]];
}

/* ---------- a whole match ---------- */
function startMatch() {
  if (S.ride) S.ride = null; HELD = null;
  const opp = pick(OPP[lvl()]); MATCH = { opp, us: 0, them: 0, min: 0, k: 0, ev: shuffleA(['att', 'att', 'def']).concat(['half'], shuffleA(['att', 'att', 'def'])), mins: [9, 21, 34, 45, 57, 71, 84] };
  paused = true; PLY.frozen = true;
  vraag(`<h3>📣 Match day!</h3><p style="font:800 24px/1.2 'Baloo 2',sans-serif;margin:10px 0">${esc(club().name)} <span style="color:#e3262b">vs</span> ${esc(opp.name)}</p>
    <p>${opp.flag} Today you play against a team from <b>${esc(opp.city)}</b>.</p><p class="leer">💡 ${esc(opp.fact)}</p>`, [['⚽ Kick off!', () => { paused = false; PLY.frozen = false; kickOff(); }], ['Not now', () => { paused = false; PLY.frozen = false; MATCH = null; }]]);
}
function kickOff() { enterMG(); SND.whistle(); scoreBoard(); setTimeout(nextEvent, 1200); }
function scoreBoard() { const M = MATCH; $('#score').hidden = !M; if (!M) return; $('#scA').textContent = club().short; $('#scB').textContent = M.opp.short; $('#scN').textContent = `${M.us} – ${M.them}`; $('#scM').textContent = M.min + "'"; SCORETEX = null; }
function nextEvent() {
  const M = MATCH; if (!M) return;
  if (M.k >= M.ev.length) { M.min = 90; scoreBoard(); return endMatch(); }
  const ev = M.ev[M.k], tgt = M.mins[M.k]; M.k++;
  M.wait = { tgt, run, acc: 0 };
  const camIdle = () => { MG = { kind: 'idle', t: 0 }; enterMG(); };
  camIdle();
  function run() {
    if (ev === 'att') startShot({ variant: pick(['penalty', 'freekick', 'header']), shots: 1, ctx: 'match', opp: M.opp.kit, onDone: g => { if (g) M.us++; scoreBoard(); setTimeout(nextEvent, 500); } });
    else if (ev === 'def') startDefend(ok => { if (!ok) M.them++; scoreBoard(); setTimeout(nextEvent, 500); });
    else { SND.whistle(2); const Q = Math.random() < .5 ? scoreQ(M.us, M.them, club().short, M.opp.short) : timeQ(lvl());
      halfTime(Q, () => setTimeout(nextEvent, 400)); }
  }
}
// the match clock runs in the game loop: a few minutes tick by between the chances
function matchClock(dt) { const M = MATCH; if (!M || !M.wait || paused) return; M.wait.acc += dt;
  while (M.wait && M.wait.acc > .045) { M.wait.acc -= .045; if (M.min < M.wait.tgt) { M.min++; scoreBoard(); } else { const r = M.wait.run; M.wait = null; r(); } } }
function halfTime(Q, done) {
  mgAsk('⏸️ Half-time quiz · bonus coins', 'Coach Bart asks…', Q, (i, ok) => { if (ok) { gain(3 * rewardMult(), 0, mePos()); say('Smart! That\'s why you\'re in the team!', 'me', 2); } setTimeout(() => { mgHide(); done(); }, ok ? 900 : 2400); });
}
function endMatch() {
  const M = MATCH; SND.whistle(3); exitMG(); const res = M.us > M.them ? 'win' : M.us === M.them ? 'draw' : 'loss', mult = rewardMult();
  const coins = res === 'win' ? 25 * mult : res === 'draw' ? 10 * mult : 4 * mult, stars = (res === 'win' ? 4 : res === 'draw' ? 2 : 1) + M.us;
  S.matches++; stick('match1'); if (res === 'win') { S.wins++; stick('win1'); if (S.wins >= 5) stick('win5'); stick('city_' + M.opp.city); if (M.them === 0) stick('clean'); } if (M.us >= 3) stick('hattrick');
  let bank = ''; if (S.saved >= 10) { const it = Math.min(100 * mult, Math.floor(S.saved * .1)); S.saved += it; bank = `<p class="leer">🐷 Piggy Bank: +${it} coins interest (${percentText(S.saved - it, 10)})</p>`; }
  if (res === 'win') { SND.cheer(); crowdJump = 3; PLY.dance = 3; fireworks = 8; }
  MATCH = null; scoreBoard(); PLY.x = SPOT.coach[0]; PLY.z = SPOT.coach[2] + 2.4; PLY.yaw = 0; camYaw = 0;
  showResult(res === 'win' ? '🏆 You won!' : res === 'draw' ? '🤝 A draw!' : '😮 You lost… next time!', `<p style="text-align:center;font:800 30px/1.1 'Baloo 2',sans-serif;margin:8px 0">${esc(club().short)} ${M.us} – ${M.them} ${esc(M.opp.short)}</p>${bank}`, coins, stars);
}

/* ---------- shared: entering and leaving a game, the result card ---------- */
function enterMG(ctl) { melding.hidden = true; hintT = 0; mgHide(); MODE = 'mg'; controls(ctl || 'none'); if (ctl === 'dribble') MODE = 'walk'; $('#missie').hidden = true; landB.hidden = true; $('#mgPil').hidden = !(MG && (MG.kind === 'dribble' || MG.kind === 'sprint')); PLY.dance = 0; }
function exitMG() { const wasDribble = MG && MG.kind === 'dribble'; MG = null; CAMX = null; mgHide(); $('#mgPil').hidden = true; MODE = 'walk'; controls('walk'); PLY.h = 0; PLY.anim = 'sta'; PLY.frozen = false; PLY.k = 0; dizzy = 0;
  missionCard(); }
let afterResult = null;
function showResult(title, html, coins, stars) {
  paused = true; PLY.frozen = true; const el = $('#uitslag');
  $('#uitslagIn').innerHTML = `<h3 style="text-align:center">${title}</h3>${html}<div style="display:flex;justify-content:center;gap:14px;font:800 30px/1 'Baloo 2',sans-serif;margin-top:10px">${coins ? `<span>+${coins} 💰</span>` : ''}${stars ? `<span>+${stars} ⭐</span>` : ''}</div>`;
  el.hidden = false; if (coins || stars) setTimeout(() => gain(coins, stars, null), 300); save();
}
$('#uitslagOk').addEventListener('click', () => { $('#uitslag').hidden = true; paused = false; PLY.frozen = false; reallySave(); missionCard(); checkOffer(); });

/* ---------- drawing the games ---------- */
function drawMG() {
  const m = MG; if (!m) return;
  if (m.kind === 'shot') {
    const k = m.keeper, km = T(HL - .6, k.h || 0, k.z, 0, -Math.PI / 2, k.roll || 0);
    drawKid({ huid: 3, haar: 'kort', hk: 0, kit: m.keeperKit }, { M: X(km, T(0, 0, 0, 0, 0, 0, 1.22)), t: time, anim: k.catch ? (m.t > .5 ? 'dans4' : 'juich') : m.phase === 'fly' ? 'juich' : 'sta', name: 'KEEPER', num: 1 });
    if (m.phase === 'ask' || m.phase === 'run' || (m.phase === 'fly' && m.t < .3)) m.labels.forEach((tx, i) => { const p = tgtPos(i), pulse = 1 + Math.sin(time * 4 + i) * .05;
      E.draw(ringM, T(p[0] - .05, p[1], p[2], 0, 0, Math.PI / 2, .74 * pulse), { tint: TCOL[i], noSh: true });
      E.draw(QUADM, T(p[0] - .12, p[1], p[2], 0, -Math.PI / 2, 0, 1.3, .65, 1), { tex: tx, noSh: true }); });
    for (const w of m.wall) drawKid({ huid: 1, haar: 'kort', hk: 1, kit: m.opp }, { M: T(w[0], w.jump || 0, w[2], 0, Math.atan2(-m.dir[0], -m.dir[2]), 0, 1.15), t: time, anim: w.jump > .1 ? 'juich' : 'sta', name: '', num: R_(2, 2) });
  }
  if (m.kind === 'dribble') {
    for (const c of m.cones) { if (c.got && c.pop <= 0) continue; const s = c.got ? 1 + (1 - c.pop) * .6 : 1, y = c.got ? (1 - c.pop) * 2 : 0;
      E.draw(trafficConeM, T(c.p[0], y, c.p[2], 0, 0, 0, s * 1.2), c.got ? { ...OL, alpha: c.pop } : OL);
      const yaw = Math.atan2(camE[0] - c.p[0], camE[2] - c.p[2]), nxt = !c.got && c.n === m.seq[m.k];
      E.draw(QUADM, T(c.p[0], 1.6 + y + Math.sin(time * 3 + c.p[0]) * .08, c.p[2], 0, yaw, 0, 1.25, .62, 1), { tex: numTex(String(c.n), '#13203d', '#ffffff'), noSh: true, alpha: c.got ? c.pop : 1 }); }
  }
  if (m.kind === 'sprint') { drawKid({ huid: 2, haar: 'stekels', hk: 0, kit: m.kit }, { M: T(m.rival, 0, -13.4, 0, Math.PI / 2, 0, 1.15), t: time, anim: m.t < 0 ? 'sta' : m.done ? (m.win ? 'think' : 'juich') : 'loop', ph: m.rph, name: 'RIVAL', num: 9 });
    E.draw(QUADM, T(18, 2.6, -12.9, 0, -Math.PI / 2, 0, 2.4, .6, 1), { tex: numTex('FINISH', '#ffffff', '#e3262b'), noSh: true });
    for (const z of [-11.8, -14]) E.draw(G_POLE, T(18, .2, z, 0, 0, 0, 1, 1.5, 1), OL); }
  if (m.kind === 'def') {
    drawKid({ huid: 1, haar: 'stekels', hk: 1, kit: m.kit }, { M: T(m.att[0], 0, m.att[2], 0, m.phase === 'dodge' ? -Math.PI / 2 + Math.sin(m.t * 3) * .5 : -Math.PI / 2, 0, 1.15), t: time, anim: m.fall ? 'val' : 'loop', ph: m.ph || 0, name: '', num: 9 });
    drawKid({ huid: 0, haar: 'kort', hk: 3, kit: 'gk2' }, { M: T(-HL + .7, 0, m.gk.z, 0, Math.PI / 2, m.gk.roll, 1.22), t: time, anim: 'juich', name: 'MAX', num: 1 });
    if (m.fall && m.t < 2.4) for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2; E.draw(starM, T(m.att[0] + Math.cos(a) * .5, 2, m.att[2] + Math.sin(a) * .5, 0, a, 0, .14), { ...OL, noSh: true }); }
  }
}

const MGT = { shot: shotTick, dribble: dribbleTick, sprint: sprintTick, def: defTick, idle: () => { CAMX = [[-4, 9, -6], [4, 0, PC[1]]]; PLY.anim = 'sta'; } };
