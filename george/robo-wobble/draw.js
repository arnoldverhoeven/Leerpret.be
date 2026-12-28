'use strict';
/* Robo Wobble: drawing the world, the camera, the labels, going through the portal, the picture quality and the main loop. */
const merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, camF = .95, camCut = 1, READY = false, BUSY = 0;
const rebake = () => { if (!W || !W.ready) return; const D = W.def; E.bake(ENV, D.box || [-62, -62, 62, 62], D.y0 ?? -6, D.y1 ?? 30); };
/* ---------- everything that moves ---------- */
function drawNpc(dt) {
  if (MINI && MINI.id === 'race') return;
  const N = W.npc, far = Math.hypot(N.x - camE[0], N.z - camE[2]); if (far > 95) return; const p = MODE === 'title' ? camE : mePos(), tgt = Math.hypot(p[0] - N.x, p[2] - N.z) < 14 ? Math.atan2(p[0] - N.x, p[2] - N.z) : N.ry; N.fy += clamp(angDiff(tgt, N.fy), -2.2 * dt, 2.2 * dt); if (npcT > 0) npcT -= dt; const s = W.def.npcS || 1;
  NPCR[W.id](T(N.x, N.p[1], N.z, 0, N.fy, 0, s), time, { talk: npcT > 0, eye: camE });
}
function drawItems() { if (!W.qi) return; for (const it of W.qi) { if (it.got || Math.hypot(it.x - camE[0], it.z - camE[2]) > 80) continue; const m = (COLM[it.mesh] || COLM.star)(), y = it.y + .75 + Math.sin(time * 2.5 + it.i) * .15, sc = ITSC[it.mesh] || 1; E.draw(m, T(it.x, y, it.z, 0, time * 1.4 + it.i, .12, sc), { ...OL, em: .1 }); if (Math.random() < .03) PT.add({ p: [it.x + rr(-.6, .6), y + rr(-.5, .8), it.z + rr(-.6, .6)], k: 2, c: [1, .95, .7], s0: .08, s1: .32, life: .7 }); } }
function drawMe(dt) {
  if (MODE === 'puzzle' || MODE === 'title' || MINI && MINI.hideMe) return; const talk = sayWho === 'me' && sayT > .4, v = [PL.vel[0], PL.vy, PL.vel[1]]; if (!PL.ride) WOB.tick(dt, [PL.vel[0], PL.air ? PL.vy : 0, PL.vel[1]], PL.yaw); else WOB.tick(dt, [Math.sin(PL.yaw) * PL.ride.v || 0, 0, Math.cos(PL.yaw) * PL.ride.v || 0], PL.yaw);
  if (PL.ride && PL.ride.draw) PL.ride.draw(PL.ride);
  drawBolt({ M: T(PL.x, PL.y, PL.z, PL.pitch || 0, PL.yaw, PL.roll || 0, PL.s), t: time, anim: PL.anim, ph: PL.ph, look: myLook(), wob: WOB, talk, toast: PL.toast, flame: PL.jet, vel: v, steer: PL.steer || 0, roll: PL.ball });
  if (PL.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 5 + i * TAU / 4; E.draw(starS, T(PL.x + Math.cos(a) * .66, PL.y + 2.5, PL.z + Math.sin(a) * .66, 0, a * 2, 0, .24), { noSh: true }); }
  if (S.pet !== 'none' && (S.pet !== 'dusty' || S.dog) && MODE === 'roam' && !PL.ride) drawPet(S.pet, { M: T(petS.x, petS.y, petS.z, 0, petS.yaw, 0), t: time, ph: petS.ph, run: petS.v > 1.4, sniff: petS.sniff });
}
/* the title: Bolt and his friends, in the world where you were */
const titleAt = () => W.def.title || [0, 16, Math.PI];
function drawTitle() {
  const [x, z, a] = titleAt(), tall = innerWidth < innerHeight, f = (dx, dz, s, yw) => { const X_ = x - Math.cos(a) * dx + Math.sin(a) * dz, Z_ = z + Math.sin(a) * dx + Math.cos(a) * dz; return T(X_, floorAt(X_, Z_), Z_, 0, a + Math.PI + yw, 0, s); }, up = time % 11 > 8.2; if (up && time % 11 < 8.25) burst(add(M4.pt(f(0, 0, 1, 0), [0, 2.6, 0]), [0, 0, 0]), 26); WOB.tick(.016, [0, up ? Math.sin(time * 9) * 2 : 0, 0], 0);
  drawBolt({ M: f(0, 0, 1.45, Math.sin(time * .5) * .16), t: time, anim: up ? 'dance' : time % 11 < 3.4 ? 'wave' : 'idle', look: myLook(), wob: WOB, toast: up && S.head === 'toaster' ? (time % 1.4) / 1.4 : 0 }); drawPet(S.pet === 'none' ? 'dusty' : S.pet, { M: f(tall ? 1.35 : 1.9, -.7, 1.15, -.35), t: time, ph: 0 });
  const o = W.id === 'candy' ? 'junk' : 'candy'; NPCR[W.id](f(tall ? -1.9 : -3.1, tall ? 2.8 : 1.4, .92, .42), time, {}); NPCR[o](f(tall ? 2.4 : 4.2, tall ? 3.8 : 2.6, .92, -.5), time + 3, {});
}
const titleCam = () => { const [x, z, a] = titleAt(), tall = innerWidth < innerHeight, b = a + Math.sin(time * .16) * .14, r = tall ? 10.4 : 9.4, y = gh(x, z); return [[x - Math.sin(b) * r, y + 2.5 + Math.sin(time * .21) * .15, z - Math.cos(b) * r], [x, y + (tall ? 2.6 : 1.9), z], tall ? .95 : .74]; };

function drawAll(dt) {
  const D = W.def; if (MODE === 'title') drawTitle(); drawCommon(dt); if (MODE !== 'title') drawNpc(dt); drawItems(); drawMe(dt); if (D.draw) D.draw(time, dt); if (MINI && MINI.draw) MINI.draw(dt);
  for (const l of W.lamps) { const d = Math.hypot(l.p[0] - camE[0], l.p[2] - camE[2]); if (d < 60 && (!l.on || l.on())) E.light(l.p, l.r, l.fl ? mul(l.c, .75 + .25 * Math.sin(time * 9 + l.p[0])) : l.c); }
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = mePos(), clr = MODE === 'roam' && !window.CAMF ? [pm[0], pm[1] + 1.1, pm[2], 1.3] : null; // things between you and the camera become see-through
  const foc = MODE === 'puzzle' && PZ ? [PZ.Q.x, PZ.Q.y, PZ.Q.z] : MODE === 'title' ? camA : MINI && MINI.focus ? MINI.focus() : pm;
  VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: [0, 1, 0], fov: camF, far: D.view || 420, near: .25, focus: foc, size: MINI && MINI.size || (MODE === 'puzzle' ? 11 : PL.ride ? 22 : 17) }; E.fx.ao = .75; E.render([VIEW], ENV, time);
}

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .4 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.thru || (s.r && s.r < 1.3)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.3, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
function camera(dt) {
  let eye, at_, f = .95, k = 6; const tall = innerWidth < innerHeight, D = W.def;
  if (MODE === 'puzzle' && PZ) { [eye, at_, f] = puzzleCam(); k = 5; }
  else if (MODE === 'mini' && MINI && MINI.cam) { const c = MINI.cam(dt); eye = c[0]; at_ = c[1]; f = c[2] || .9; k = c[3] || 6; }
  else if (MODE === 'roam' || MODE === 'mini') { const p = mePos(), R = PL.ride, big = R ? R.k ?? 3 : PL.glide || PL.jet ? 2 : 0, back = (tall ? 9.2 : 7.4) + big, h = (tall ? 4.6 : 3.6) + big * .5, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], ly = PL.air && !R ? lerp(p[1], PL.camY ?? p[1], .5) : p[1]; PL.camY = PL.air ? PL.camY ?? p[1] : p[1]; const q = [p[0], ly, p[2]]; eye = add(add(q, mul(cf, -back)), [0, h, 0]); at_ = add(add(q, [0, 1.35 + big * .18, 0]), mul(cf, 3.6)); if (D.camUp) { const u = D.camUp(p); eye[1] += u; } eye = camClip(add(p, [0, 1.9 + big * .3, 0]), eye); if (D.ceil) eye[1] = Math.min(eye[1], D.ceil); }
  else [eye, at_, f] = titleCam();
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; }
  if (!window.CAMF) eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + .9); const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 4));
  if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camF = f; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.3)); } if (!window.CAMF) camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + .7);
}
const arrowTo = Q => { const a = Math.atan2(Q.front[0] - PL.x, Q.front[1] - PL.z); PL.yaw = a; camYaw = a; };

/* ---------- labels above things ---------- */
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, miniEl].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const on = !behind && Math.abs(x) < .94 && Math.abs(y) < .86; if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), innerHeight - 60); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}
function markers() {
  poolN = 0; if (MODE === 'roam' && !PL.ride && !anyOpen()) {
    const me = mePos(), Q = nextPad(), w = wOf(W.id), q = curQ(), st = qs(W.id), paid = paidOK(w), near = (x, z) => Math.hypot(me[0] - x, me[2] - z);
    if (Q && paid) { const d = near(Q.x, Q.z); place(poolEl(`<b>🧩 ${Q.i + 1}</b><small></small>`, 'doel'), [Q.x, Q.y + 4.2, Q.z], d > 7, Math.round(d) + ' m'); }
    for (const P of W.pads) if (P !== Q && near(P.x, P.z) < 16) { const s = stars(W.id, P.i); place(poolEl(`<b>${s ? '⭐'.repeat(s) : '🔒'} ${P.i + 1}</b>`, s ? 'klaar' : 'slot'), [P.x, P.y + 2.8, P.z], true, null, false); }
    { const N = W.npc, d = near(N.x, N.z), job = q && !st.on && paid; if (job && d > 3.4) place(poolEl('<i>💬</i>', d < 30 || !Q ? 'doel' : ''), [N.x, N.p[1] + (W.def.npcH || 3.3), N.z], d < 42 || !Q); else if (d < 12 && d > 3.4) place(poolEl(`<b>${w.npc.name}</b>`), [N.x, N.p[1] + (W.def.npcH || 3.3), N.z], true, null, false); }
    if (!Q && !q || near(W.portal[0], W.portal[2]) < 15) place(poolEl('<i>🌀</i>', !Q && !q ? 'doel' : ''), [W.portal[0], W.portal[1] + 5.2, W.portal[2]], true, null, !Q && !q);
    if (W.qi) { let off = 0; W.qi.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }, k) => { if (d > 34 && k > 0) return; const p = [it.x, it.y + 1.9, it.z], r = E.project(VIEW, p), on = r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight; if (on || off++ < 1) place(poolEl(`<i>${q ? q.icon : '✨'}</i>`, 'doel'), p, true); }); }
    if (q && st.on && q.ev && W.evAt && W.evAt[q.ev]) { const p = W.evAt[q.ev](); if (p && near(p[0], p[2]) > 5) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [p[0], p[1] + 2.6, p[2]], true); }
    for (const u of W.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.z], d = near(p[0], p[1]); if (d < 24 && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], (u.y ?? gh(p[0], p[1])) + (u.up || 2.8), p[1]], true, null, false); }
  } else if (MODE === 'mini' && MINI && MINI.mark) MINI.mark(place, poolEl);
  for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0) { if (!praat.hidden) praat.hidden = true; return; } sayT -= dt; const p = sayWho === 'npc' ? [W.npc.x, W.npc.p[1] + (W.def.npcH || 3.3) + .3, W.npc.z] : sayWho === 'at' ? sayAt : MODE === 'puzzle' && PZ ? (() => { const [x, z] = gposP(PZ.Q, PZ.bx, PZ.by); return [x, PZ.Q.y + 2.8, z]; })() : add(mePos(), [0, 2.75 * PL.s, 0]);
  let q = VIEW ? E.project(VIEW, p) : { ok: false }; praat.hidden = false; const w = praat.offsetWidth / 2, h = praat.offsetHeight; if (!q.ok || q.x < -60 || q.x > innerWidth + 60 || q.y < 20 || q.y > innerHeight + 30) q = { x: innerWidth / 2, y: 0 }; const x = clamp(q.x, w + 8, innerWidth - w - 8); praat.style.left = x + 'px'; praat.style.top = clamp(q.y, h + topY(x - w, x + w) + 8, innerHeight - 26) + 'px';
}

/* ---------- picture quality: too slow? Then a slightly smaller picture first, and after that a simpler one. Fast again? Back up, step by step ---------- */
const PF = { n: 0, s: 0, skip: 2.5, bad: 0, ok: 0, wait: 6, stuck: 0, top: 0, base: 60, up: null, t: 0, test: 0 };
const pfFloor = () => E.q > 0 ? clamp(1.1 / Math.min(window.devicePixelRatio || 1, 2), .55, .9) : .42, autoQ = () => typeof S.q_ !== 'number';
function lowerQ(n = 1) { if (!autoQ() || E.q < 1) return false; S.qa = Math.max(0, E.q - n); E.setQ(S.qa); rebake(); save(); return true; }
function pfDown(f) { PF.ok = PF.top = 0; if (PF.up) { if (PF.t - PF.up.t < 12) { E.scale = PF.up.s; PF.wait = Math.min(240, PF.wait * 2); PF.up = null; PF.skip = .6; return; } PF.up = null; } const s0 = E.scale, lo = pfFloor(), k = f / PF.base; if (f < 9) { lowerQ(2); E.scale = pfFloor(); } else { if (s0 > lo + .02) E.scale = Math.max(lo, s0 * clamp(Math.sqrt(k), .6, .92)); if (f * (s0 / E.scale) ** 2 < PF.base * .66 || s0 <= lo + .02) lowerQ(); } PF.skip = .6; }
// gives true when this frame must not be drawn: an empty frame tells whether the game is slow, or the browser holds back (a covered window ticks once a second)
function perf(raw) {
  if (PF.test) { if (raw < .6) { PF.test = 0; pfDown(2); return false; } if (--PF.test === 0) { PF.skip = 8; return false; } return true; } if (PF.skip > 0) { PF.skip -= Math.min(raw, .3); return false; }
  PF.t += raw; if (raw > .25) { PF.n = PF.s = 0; if (++PF.stuck >= 5) { PF.stuck = 0; if (raw > .7) { PF.test = 3; return true; } pfDown(2); } return false; } PF.stuck = 0; PF.n++; PF.s += raw; if (PF.s < 1.1) return false; const f = PF.n / PF.s; PF.n = PF.s = 0; if (PF.base < 60 && f > 40) PF.base = 60;
  if (f > 24 && f < 33 && E.scale <= pfFloor() + .03 && E.q === 0) PF.base = 30; if (f < PF.base * .7) { PF.ok = PF.top = 0; if (++PF.bad >= 2) { PF.bad = 0; pfDown(f); } return false; } PF.bad = 0; if (f < PF.base * .92) { PF.ok = PF.top = 0; return false; }
  if (E.scale < .99) { if ((PF.ok += 1.1) > PF.wait) { PF.ok = 0; PF.up = { s: E.scale, t: PF.t }; E.scale = Math.min(1, E.scale + .12); PF.skip = .4; } } else if (autoQ() && S.qa !== undefined && S.qa < (coarse ? 1 : 2) && (S.qaUp || 0) < 2 && ++PF.top > 40) { PF.top = 0; S.qaUp = (S.qaUp || 0) + 1; S.qa++; save(); PF.next = S.qa; } return false;
}

/* ---------- main loop ---------- */
let last = performance.now(), musT = 1;
function gameTick(dt) {
  time += dt; W.t += dt; shake = Math.max(0, shake - dt); for (const m of W.mov) if (m.tick) { const x = m.x, y = m.y, z = m.z, a = m.ry || 0; m.tick(m, dt, time); m.mx = m.x - x; m.my = m.y - y; m.mz = m.z - z; if (m.ry !== undefined && m.ry !== a) { m.dr = m.ry - a; m.c = Math.cos(m.ry); m.s = Math.sin(m.ry); } else m.dr = 0; }
  if (!paused) { if (MODE === 'roam') { walk(dt); petTick(dt); } else if (MODE === 'puzzle') puzzleTick(dt); else if (MODE === 'mini') miniTick(dt); if (W.def.tick && MODE !== 'title') W.def.tick(dt, time); }
  PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; music(); if (MODE === 'roam') missionCard(); }
}
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = Math.max(0, (now - last) / 1000); last = now; if (!READY || BUSY || document.hidden) { PF.skip = 1.5; return; } if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && MODE === 'roam') { E.setQ(PF.next); PF.next = undefined; rebake(); PF.skip = 2; }
  gameTick(dt); camera(dt); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); drawAll(dt); markers(); bubble(dt); if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}

/* ---------- through the portal ---------- */
function placeStart() { const [x, y, z, ry] = W.portal, s = W.def.start; PL.x = s ? s[0] : x - Math.sin(ry) * 4.2; PL.z = s ? s[1] : z - Math.cos(ry) * 4.2; PL.y = floorAt(PL.x, PL.z); PL.yaw = camYaw = s && s[2] !== undefined ? s[2] : ry + Math.PI; PL.vel = [0, 0]; PL.vy = 0; PL.air = false; PL.ride = null; PL.frozen = false; PL.dizzy = 0; PL.pitch = PL.roll = 0; PL.s = 1; PL.ball = undefined; PL.jet = 0; PL.glide = 0; PL.camY = PL.y; petS.x = 1e4; petS.tgt = null; camCut = 1; }
async function loadWorld(id, prog) { await buildWorld(id, prog); placeStart(); [camE, camA] = titleCam(); while (!E.small()) await wait(.02); await E.settle(9); prog(.95); await wait(.01); E.resize(); camCut = 1; camera(.016); drawAll(.001); await E.drawn(8); prog(1); }
async function goWorld(id) {
  if (BUSY) return; if (MINI) endMini(); const gat = $('#gat'), w = wOf(id); PL.frozen = true; stickEnd(); landB.hidden = true; SND.tele(); gat.querySelector('.em').textContent = w.emo; gat.querySelector('.nm').textContent = w.name; const bar = gat.querySelector('.lb i'); bar.style.width = '3%'; gat.hidden = false; void gat.offsetWidth; gat.classList.add('in'); reallySave(); await wait(.34); BUSY = 1; const t0 = performance.now(); MODE = 'roam';
  try { await loadWorld(id, p => { bar.style.width = Math.round(p * 100) + '%'; }); } catch (e) { console.error(e); location.reload(); return; } if (performance.now() - t0 < 700) await wait(.5); S.world = id; BUSY = 0; last = performance.now(); PF.skip = 2.5; gat.classList.remove('in'); setTimeout(() => { gat.hidden = true; }, 320); entered();
}
function entered() {
  const w = wOf(W.id), first = !S.seen.includes(w.id); MODE = 'roam'; PL.frozen = false; roamControls(); mcK = ''; W.fact = null; hideFact(); questItems(); missionCard(); hud(); music(); PL.y += 3; PL.air = true; PL.vy = 0; PL.jt = 0; peekT = 0; const paid = paidOK(w); $('#kijk').hidden = paid; if (!paid) { peekT = 30; setTimeout(() => { if (W.id === w.id && !paidOK(w)) hint(`👀 Have a look around ${w.name}! The puzzles open when you unlock all worlds.`, 5); }, 700); }
  if (first) { S.seen.push(w.id); setTimeout(() => { banner(`${w.emo} ${w.name}`, 'A new world!'); SND.good(); }, 400); if (paid) setTimeout(() => { if (W.id === w.id && MODE === 'roam') say(pick(w.npc.lines.slice(0, 1)), 'npc', 4); }, 3400); } save();
}

/* ---------- start ---------- */
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
(async () => {
  laadP(.03); await wait(.02); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} let id = S.world; if (!paidOK(id) || !worldOpen(worldIdx(id)) && !BOUGHT()) id = 'junk'; const q = /[?&]w=(\w+)/.exec(location.search); if (q && wOf(q[1])) id = q[1];
  await loadWorld(id, p => laadP(.03 + p * .97)); READY = true; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); // a slow computer: keep a light version at hand
})();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', () => {
  if (!READY) return; AU.unlock(); $('#titel').hidden = true; $('#balk').hidden = false; placeStart(); entered(); S.world = W.id;
  if (!S.intro) { S.intro = true; save(); setTimeout(() => { if (MODE === 'roam') say('Hi! I am Bolt. I am made of a toaster and two sponges!', 'me', 4); }, 1500); setTimeout(() => { if (MODE === 'roam') hint('Walk with the stick · tap JUMP to jump', 5); }, 5600); setTimeout(() => { if (MODE === 'roam') hint('🧩 Follow the orange sign to the first puzzle!', 5); }, 12000); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) setTimeout(() => { nutsUp(10, mePos()); SND.win(); banner('🎁 Daily gift!', '+10 🔩'); }, 2600); } S.lastDay = dayKey(); save();
});
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); });
window.RW = { S, PL, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, tp(x, z, yaw) { PL.x = x; PL.z = z; PL.y = floorAt(x, z); if (yaw !== undefined) PL.yaw = camYaw = yaw; PL.air = false; PL.vel = [0, 0]; camCut = 1; }, goWorld, openPuzzle, closePuzzle, startMini, endMini, openMap, openMaak, openKast, openBoek, openSlot, openCard, closeCard, drawSettings, talkNpc, get MODE() { return MODE; }, get W() { return W; }, get PZ() { return PZ; }, get RUN() { return RUN; }, get MINI() { return MINI; }, get BUSY() { return BUSY; }, get READY() { return READY; }, get use() { return use; } };
