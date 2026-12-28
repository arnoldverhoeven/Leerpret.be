'use strict';
/* Compass Kids: drawing the country or the globe, the camera, the compass, the labels, landing and flying off, the picture quality and the main loop. */
const merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, camF = .95, camCut = 1, READY = false, BUSY = 0;
const rebake = () => { if (!W || !W.ready || GLOBE) return; const D = W.def; E.bake(ENV, D.box || [-62, -62, 62, 62], D.y0 ?? -6, D.y1 ?? 30); };
/* ---------- everything that moves ---------- */
function drawNpc(dt) {
  if (MINI && MINI.noNpc) return; const N = W.npc, far = Math.hypot(N.x - camE[0], N.z - camE[2]); if (far > 95) return; const p = MODE === 'title' || SHOT ? camE : mePos(), px = p[0] ?? p.x, pz = p[2] ?? p.z, tgt = Math.hypot(px - N.x, pz - N.z) < 14 ? Math.atan2(px - N.x, pz - N.z) : N.ry; N.fy += clamp(angDiff(tgt, N.fy), -2.2 * dt, 2.2 * dt); if (npcT > 0) npcT -= dt; const s = W.def.npcS || 1;
  drawFriend(W.id, T(N.x, N.p[1], N.z, 0, N.fy, 0, s), time, { talk: npcT > 0, eye: camE });
}
function drawItems(dt) {
  if (W.qi && !SHOT) for (const it of W.qi) { if (it.got || Math.hypot(it.x - camE[0], it.z - camE[2]) > 80) continue; const m = (COLM[it.mesh] || COLM.star)(), y = it.y + .85 + Math.sin(time * 2.5 + it.i) * .15, sc = ITSC[it.mesh] || 1.1; E.draw(m, T(it.x, y, it.z, 0, time * 1.4 + it.i, .12, sc), { ...OL, em: .1 }); if (Math.random() < .03) PT.add({ p: [it.x + rr(-.6, .6), y + rr(-.5, .8), it.z + rr(-.6, .6)], k: 2, c: [1, .95, .7], s0: .08, s1: .32, life: .7 }); }
  if (RACE) for (const s of RACE.L) if (!s.got) E.draw(starM, T(s.x, s.y + 1.5 + Math.sin(time * 3 + s.x) * .2, s.z, 0, time * 2, 0, 2), { ...OL, em: .15 });
  // the little ones with their questions
  for (const L of W.little || []) { if (Math.hypot(L.x - camE[0], L.z - camE[2]) > 70) continue; if (L.happy > 0) L.happy -= dt; const p = mePos(), d = Math.hypot(p[0] - L.x, p[2] - L.z), tgt = d < 9 ? Math.atan2(p[0] - L.x, p[2] - L.z) : L.ry; L.fy = (L.fy ?? L.ry) + clamp(angDiff(tgt, L.fy ?? L.ry), -3 * dt, 3 * dt); const hop = L.happy > 0 ? Math.abs(Math.sin(time * 9)) * .5 : 0; drawFriend(W.id, T(L.x, L.y + hop, L.z, 0, L.fy, 0, LITS[W.id] || .5), time + L.t, { baby: 1, talk: L.happy > 0, eye: camE, awake: L.got }); }
}
const LITS = { kenya: .42, egypt: .48, canada: .46, india: .42, peru: .48, france: .55, belgium: .55 };
function drawMe(dt) {
  if (MODE === 'title' || MINI && MINI.hideMe) return; const talk = sayWho === 'me' && sayT > .4; if (PL.ride && PL.ride.draw) PL.ride.draw(PL.ride); if (PL.ride && PL.ride.hideMe) return;
  drawKid(myLook(), { M: T(PL.x, PL.y - (PL.wade ? 0 : 0), PL.z, PL.pitch || 0, PL.yaw, PL.roll || 0, KIDS_ * PL.s), t: time, anim: PL.anim, ph: PL.ph, hat: S.hat, talk, dizzy: PL.dizzy > 0, mood: PL.dizzy > 0 ? 'oh' : undefined, k: PL.k });
  if (PL.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 5 + i * TAU / 4; E.draw(starM, T(PL.x + Math.cos(a) * .6, PL.y + 2.3, PL.z + Math.sin(a) * .6, 0, a * 2, 0, .24), { noSh: true }); }
}
/* the title: George, his balloon and an animal friend, in the country where you were */
const titleAt = () => W.def.title || [0, 16, Math.PI];
function drawTitle() {
  const [x, z, a] = titleAt(), tall = innerWidth < innerHeight, f = (dx, dz, s, yw, dy = 0) => { const X_ = x - Math.cos(a) * dx + Math.sin(a) * dz, Z_ = z + Math.sin(a) * dx + Math.cos(a) * dz; return T(X_, floorAt(X_, Z_) + dy, Z_, 0, a + Math.PI + yw, 0, s); }, up = time % 11 > 8.2; if (up && time % 11 < 8.25) burst(add(M4.pt(f(0, 0, 1, 0), [0, 2.4, 0]), [0, 0, 0]), 26);
  drawKid(myLook(), { M: f(tall ? -.55 : -.7, 0, 1.75, .12 + Math.sin(time * .5) * .14), t: time, anim: up ? 'juich' : time % 11 < 3.4 ? 'zwaai' : 'sta', hat: S.hat, mood: 'lach' }); drawFriend(W.id, f(tall ? 1.25 : 1.75, .1, (W.def.npcT || 1) * 1.12, -.3), time, { eye: camE, talk: time % 9 > 7.2 }); drawBalloon(f(tall ? -1.5 : -5.4, tall ? 7.5 : 4.6, tall ? 1.15 : 1.25, 0, .1 + Math.sin(time * .8) * .12), { paint: S.paint, fire: time % 6 < .8 ? 1 : 0 });
}
const titleCam = () => { const [x, z, a] = titleAt(), tall = innerWidth < innerHeight, b = a + Math.sin(time * .16) * .14, r = tall ? 9.6 : 8.6, y = gh(x, z); return [[x - Math.sin(b) * r, y + 2.4 + Math.sin(time * .21) * .15, z - Math.cos(b) * r], [x, y + (tall ? 2.5 : 1.75), z], tall ? .95 : .74]; };

// the end of the see-through tunnel lies just behind the thing you ride, so the thing itself stays whole
const clearTo = (p, r, l) => { const a = V.sub(p, camE), L = Math.hypot(a[0], a[1], a[2]) || 1, k = Math.max(.2, (L - l) / L); return [camE[0] + a[0] * k, camE[1] + a[1] * k, camE[2] + a[2] * k, r]; };
function drawAll(dt) {
  const D = W.def; if (GLOBE) { drawGlobe(dt); drawFriends(); } else { if (MODE === 'title') drawTitle(); drawCommon(dt); if (MODE !== 'title') { drawNpc(dt); drawFriends(); } drawItems(dt); drawMe(dt); if (D.draw) D.draw(time, dt); if (MINI && MINI.draw) MINI.draw(dt); }
  for (const l of W.lamps) { const d = Math.hypot(l.p[0] - camE[0], l.p[2] - camE[2]); if (d < 60 && (!l.on || l.on())) E.light(l.p, l.r, l.fl ? mul(l.c, .75 + .25 * Math.sin(time * 9 + l.p[0])) : l.c); }
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = mePos(), clr = window.CAMF || SHOT ? null : MODE === 'roam' ? [pm[0], pm[1] + 1.1, pm[2], 1.3] : MODE === 'mini' && MINI && MINI.o && MINI.Q ? clearTo([MINI.Q.x, MINI.Q.y + 1.5, MINI.Q.z], MINI.o.clr ?? 2.3, MINI.o.len ?? 2.4) : null; // things between you and the camera become see-through
  const foc = GLOBE ? [Math.sin(camYaw) * 9, 0, Math.cos(camYaw) * 9] : MODE === 'title' ? camA : MINI && MINI.focus ? MINI.focus() : pm;
  VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: [0, 1, 0], fov: camF, far: D.view || 420, near: .25, focus: foc, size: MINI && MINI.size || (GLOBE ? 30 : PL.ride ? 22 : 17) }; E.fx.ao = .75; E.render([VIEW], ENV, time); if (SHOT) shotGrab();
}

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .4 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.thru || (s.r && s.r < 1.3)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.3, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
function camera(dt) {
  let eye, at_, f = .95, k = 6; const tall = innerWidth < innerHeight, D = W.def;
  if (GLOBE) { [eye, at_, f, k] = flyCam(); }
  else if (SHOT) { eye = SHOT.eye; at_ = [lerp(SHOT.at[0], PL.x, .16), lerp(SHOT.at[1], PL.y + 1.6, .16), lerp(SHOT.at[2], PL.z, .16)]; f = SHOT.fov; if (innerWidth < innerHeight * 1.5) f = 2 * Math.atan(Math.tan(f / 2) * 1.5 * innerHeight / innerWidth); k = 5; }
  else if (MODE === 'mini' && MINI && MINI.cam) { const c = MINI.cam(dt); eye = c[0]; at_ = c[1]; f = c[2] || .9; k = c[3] || 6; }
  else if (MODE === 'roam' || MODE === 'mini') { const p = mePos(), R = PL.ride, big = R ? R.k ?? 3 : PL.glide ? 2 : 0, back = (tall ? 9.2 : 7.4) + big, h = (tall ? 4.6 : 3.6) + big * .5, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], ly = PL.air && !R ? lerp(p[1], PL.camY ?? p[1], .5) : p[1]; PL.camY = PL.air ? PL.camY ?? p[1] : p[1]; const q = [p[0], ly, p[2]]; eye = add(add(q, mul(cf, -back)), [0, h, 0]); at_ = add(add(q, [0, 1.35 + big * .18, 0]), mul(cf, 3.6)); if (D.camUp) { const u = D.camUp(p); eye[1] += u; } eye = camClip(add(p, [0, 1.9 + big * .3, 0]), eye); if (D.ceil) eye[1] = Math.min(eye[1], D.ceil); }
  else [eye, at_, f] = titleCam();
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; }
  if (!window.CAMF && !GLOBE) eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + .9, D.water !== undefined ? D.water + .5 : -99); const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 4));
  if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camF = f; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.3)); } if (!window.CAMF && !GLOBE) camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + .7);
}
/* ---------- labels above things ---------- */
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, miniEl].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const on = !behind && Math.abs(x) < .94 && Math.abs(y) < .86; if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), innerHeight - 60); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}
function markers() {
  poolN = 0; if (MODE === 'fly' && GLOBE && !anyOpen()) flyMarkers();
  else if (MODE === 'roam' && !PL.ride && !anyOpen() && !SHOT) {
    const me = mePos(), w = wOf(W.id), q = curQ(), st = qs(W.id), paid = paidOK(w), near = (x, z) => Math.hypot(me[0] - x, me[2] - z), N = W.npc, d = near(N.x, N.z), job = q && !st.on && paid, ny = N.p[1] + (W.def.npcH || 3);
    if (job && d > 3.4) place(poolEl('<i>💬</i>', 'doel'), [N.x, ny, N.z], true); else if (d < 14 && d > 3.4) place(poolEl(`<b>${w.npc.name}</b>`), [N.x, ny, N.z], true, null, false);
    const [lx, ly, lz] = W.land, ld = near(lx, lz); if (!q && ld > 6 || ld < 18 && ld > 3.4) place(poolEl('<i>🎈</i>', !q ? 'doel' : ''), [lx, ly + 11, lz], true, null, !q);
    if (W.qi) { let off = 0; W.qi.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }, k) => { if (it.far === 1 && it.t < 40 && d > 11) return; if (d > 34 && k > 0) return; const p = [it.x, it.y + 2.1, it.z], r = E.project(VIEW, p), on = r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight; if (on || off++ < 1) place(poolEl(`<i>${q ? q.icon : '✨'}</i>`, 'doel'), p, true); }); }
    if (W.little) { let off = 0; W.little.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }) => { const p = [it.x, it.y + 2, it.z], r = E.project(VIEW, p), on = r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight; if (on || off++ < 1) place(poolEl('<i>❓</i>', 'doel'), p, d > 2); }); }
    if (RACE) for (const s of RACE.L) if (!s.got) { place(poolEl('<i>⭐</i>', 'doel'), [s.x, s.y + 3.2, s.z], true); break; }
    if (q && st.on && q.ev && W.evAt && W.evAt[q.ev]) { const p = W.evAt[q.ev](); if (p && near(p[0], p[2]) > 5) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [p[0], p[1] + 2.6, p[2]], true); }
    for (const I of W.infos) { const p = I.post || [I.x, I.z], d = near(p[0], p[1]); if (d < 26 && d > 2.2) place(poolEl('<i>📸</i>', S.photos.includes(I.id) ? 'oud' : 'nieuw'), [p[0], (I.y ?? gh(p[0], p[1])) + 2.4, p[1]], true, null, false); }
    for (const u of W.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.z], d = near(p[0], p[1]); if (d < 26 && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], (u.y ?? gh(p[0], p[1])) + (u.up || 2.8), p[1]], true, null, false); }
    if (W.chest && !S.chests.includes(W.id)) { const C = W.chest, d = near(C.x, C.z); if (d < 16 && d > 2) place(poolEl('<i>🎁</i>', 'nieuw'), [C.x, C.y + 2.1, C.z], true, null, false); }
  } else if (MODE === 'mini' && MINI && MINI.mark) MINI.mark(place, poolEl);
  if (MODE !== 'title') friendMarkers(); for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
/* ---------- the compass: the letters turn with you, the orange arrow shows the way ---------- */
const kompasEl = $('#kompas'), roosEl = $('#roos'), kpijl = $('#kpijl'), ktekst = $('#ktekst'); let komA = null, komT = '';
const goalYaw = () => { if (GLOBE) { const g = flyGoal(); if (!g) return null; const q = toW(geoV(g.lat, g.lon)); return Math.hypot(q[0], q[2]) < .02 ? null : Math.atan2(q[0], q[2]); } const q = curQ(), st = qs(W.id), me = mePos(); let p = null; if (RACE) { const s = RACE.L.find(s => !s.got); p = s && [s.x, s.z]; } else if (!q) p = [W.land[0], W.land[2]]; else if (!st.on) p = [W.npc.x, W.npc.z]; else if (W.qi && W.qi.length) { const L = W.qi.filter(i => !i.got && !(i.far === 1 && i.t < 40)).sort((a, b) => Math.hypot(a.x - me[0], a.z - me[2]) - Math.hypot(b.x - me[0], b.z - me[2])); p = L[0] && [L[0].x, L[0].z]; } else if (W.little && W.little.length) { const L = W.little.filter(i => !i.got).sort((a, b) => Math.hypot(a.x - me[0], a.z - me[2]) - Math.hypot(b.x - me[0], b.z - me[2])); p = L[0] && [L[0].x, L[0].z]; } else if (q.ev && W.evAt && W.evAt[q.ev]) { const e = W.evAt[q.ev](); p = e && [e[0], e[2]]; } return p && Math.hypot(p[0] - me[0], p[1] - me[2]) > 2 ? Math.atan2(p[0] - me[0], p[1] - me[2]) : null; };
function kompasTick(dt) {
  const show = (MODE === 'roam' || MODE === 'fly') && !SHOT; if (kompasEl.hidden === show) kompasEl.hidden = !show; if (!show) return; const ny = GLOBE ? northYaw() : Math.PI, a = angDiff(ny, camYaw); komA = komA === null ? a : komA + angDiff(a, komA) * (1 - Math.exp(-dt * 7)); // the angle of the north on the dial
  roosEl.style.transform = `rotate(${(-komA / RAD).toFixed(1)}deg)`; const g = goalYaw(); if (kpijl.hidden !== (g === null)) kpijl.hidden = g === null; if (g !== null) kpijl.style.transform = `rotate(${(-angDiff(g, camYaw) / RAD).toFixed(1)}deg)`; const h = ((ny - (GLOBE ? FL.yaw : PL.yaw)) / RAD % 360 + 360) % 360, t = DIRL[dirIx(h)]; if (t !== komT) ktekst.textContent = komT = t; if (W.qi && MODE === 'roam') for (const i of W.qi) if (i.far) i.t += dt;
}
kompasEl.addEventListener('click', () => { const g = goalYaw(); SND.tap(); pop(kompasEl); if (g === null) { const h = ((GLOBE ? northYaw() - FL.yaw : Math.PI - PL.yaw) / RAD % 360 + 360) % 360; hint(`You are looking to the ${DIRS[dirIx(h)]}`, 3); return; } hint(`Go to the ${DIRS[dirIx((GLOBE ? northYaw() - g : Math.PI - g) / RAD)]}! 🧭`, 3.5); });
function bubble(dt) {
  if (sayT <= 0 || sayWho === 'npc' && !W.npc) { if (!praat.hidden) praat.hidden = true; return; } sayT -= dt; const p = sayWho === 'npc' ? [W.npc.x, W.npc.p[1] + (W.def.npcH || 3.3) + .3, W.npc.z] : sayWho === 'at' ? sayAt : GLOBE ? [0, FL.y + 1.5, 0] : add(mePos(), [0, 2.35 * PL.s, 0]);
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
  if (!paused) { if (MODE === 'roam') { walk(dt); shotTick(dt); } else if (MODE === 'fly') flyTick(dt); else if (MODE === 'mini') miniTick(dt); if (W.def.tick && MODE !== 'title') W.def.tick(dt, time); } netTick(dt); kompasTick(dt);
  PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; music(); if (MODE === 'roam' || MODE === 'fly') missionCard(); }
}
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = Math.max(0, (now - last) / 1000); last = now; if (!READY || BUSY || document.hidden) { PF.skip = 1.5; return; } if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && (MODE === 'roam' || MODE === 'fly')) { E.setQ(PF.next); PF.next = undefined; rebake(); PF.skip = 2; }
  gameTick(dt); camera(dt); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); drawAll(dt); markers(); bubble(dt); if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}

/* ---------- landing and flying off ---------- */
function placeStart() { const [x, y, z, ry] = W.land, s = W.def.start; PL.x = s ? s[0] : x + Math.sin(ry) * 3.4; PL.z = s ? s[1] : z + Math.cos(ry) * 3.4; PL.y = floorAt(PL.x, PL.z); PL.yaw = camYaw = s && s[2] !== undefined ? s[2] : ry; PL.vel = [0, 0]; PL.vy = 0; PL.air = false; PL.ride = null; PL.frozen = false; PL.dizzy = 0; PL.pitch = PL.roll = 0; PL.s = 1; PL.glide = 0; PL.camY = PL.y; SHOT = null; camCut = 1; }
async function loadWorld(id, prog) { await buildWorld(id, prog); placeStart(); [camE, camA] = titleCam(); while (!E.small()) await wait(.02); await E.settle(9); prog(.95); await wait(.01); E.resize(); camCut = 1; camera(.016); drawAll(.001); await E.drawn(8); prog(1); }
async function loadGlobe(id, prog) { await buildGlobe(id, prog); camCut = 1; camYaw = FL.yaw; while (!E.small()) await wait(.02); await E.settle(9); prog(.95); await wait(.01); E.resize(); MODE = 'fly'; camera(.016); drawAll(.001); await E.drawn(8); prog(1); }
// behind a curtain of clouds the next place is put together
async function travel(name, pic, f, after) {
  if (BUSY) return; if (MINI) endMini(); if (QZ) askStop(); const gat = $('#gat'); PL.frozen = true; stickEnd(); landB.hidden = true; turbo.hidden = true; SND.fly(); gat.querySelector('.em').innerHTML = pic; gat.querySelector('.nm').textContent = name; const bar = gat.querySelector('.lb i'); bar.style.width = '3%'; gat.hidden = false; void gat.offsetWidth; gat.classList.add('in'); reallySave(); await wait(.36); BUSY = 1; hideFact(); const t0 = performance.now();
  try { await f(p => { bar.style.width = Math.round(p * 100) + '%'; }); } catch (e) { console.error(e); location.reload(); return; } if (performance.now() - t0 < 900) await wait(.6); BUSY = 0; last = performance.now(); PF.skip = 2.5; gat.classList.remove('in'); setTimeout(() => { gat.hidden = true; }, 340); after();
}
const goWorld = id => travel(wOf(id).name, flagImg(id), p => { MODE = 'roam'; return loadWorld(id, p); }, () => { S.world = id; entered(); }), landIn = goWorld;
// to: fly there right away (from the map)
function flyOff(to) { const from = W && W.id !== 'globe' ? W.id : S.world; if (typeof to === 'string') FL.goal = to; if (GLOBE) { missionCard(); return; } travel('Up, up and away!', '', p => loadGlobe(from, p), () => { MODE = 'fly'; PL.frozen = false; roamControls(); mcK = ''; missionCard(); hud(); music(); $('#kijk').hidden = true; if (!S.flown) { S.flown = 1; save(); setTimeout(() => { if (MODE === 'fly') hint('🎈 Steer with the stick · hold TURBO to go faster', 5); }, 900); setTimeout(() => { if (MODE === 'fly') hint('🧭 The orange arrow on the compass shows the way', 5); }, 7000); setTimeout(() => { if (MODE === 'fly') hint(coarse ? '🚩 Hold ⬇ near a flag and you land!' : '⌨️ Space bar: turbo · arrow down: land', 5); }, 13500); } else if (S.post) { const g = wOf(S.post), h = here(); setTimeout(() => { if (MODE === 'fly') hint(`📮 ${g.name}: ${DIRS[dirIx(bearing(h, g))]}, ${kmLeft(g)} km`, 5); }, 900); } }); }
// post for another country: which way is it, and how far?
function takePost() { const L = WORLDS.filter(w => w.id !== W.id && paidOK(w) && w.id !== S.post), a = wOf(W.id), b = pick(L); S.post = b.id; S.postFrom = W.id; save(); SND.good(); banner(`📮 ${b.name}`, `${DIRS[dirIx(bearing(a, b))]} · ${kmOf(a, b)} km`); hint(`Bring this letter to ${b.name}! Take your balloon.`, 4.5); missionCard(); }
function entered() {
  const w = wOf(W.id), first = !S.visited[w.id], paid = paidOK(w); MODE = 'roam'; PL.frozen = false; roamControls(); mcK = ''; W.fact = null; hideFact(); questItems(); missionCard(); hud(); music(); PL.y += 2.4; PL.air = true; PL.vy = 0; PL.jt = 0; peekT = 0; FL.goal = null; $('#kijk').hidden = paid; if (!paid) peekT = 30;
  if (S.post === w.id && paid) { S.post = null; S.mail++; setTimeout(() => { banner('Post delivered! 📮', '+8 ⭐'); starsUp(8, mePos()); SND.win(); burst(add(mePos(), [0, 1.4, 0]), 26); }, 1500); }
  if (first && paid) { S.visited[w.id] = 1; setTimeout(() => { SND.stamp(); banner('New passport stamp! 🛂', `${w.name} · ${visitedN()} of ${WORLDS.length}`); hud(); pop($('#paspoort')); checkDivers(); }, 600); setTimeout(() => { if (W.id === w.id && MODE === 'roam') say(w.npc.lines[0], 'npc', 5); }, 3600); } save();
}

/* ---------- start ---------- */
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
(async () => {
  laadP(.03); await wait(.02); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} let id = S.world; if (!paidOK(id) || !WDEF[id]) id = 'belgium'; const q = /[?&]w=(\w+)/.exec(location.search); if (q && WDEF[q[1]]) id = q[1];
  await loadWorld(id, p => laadP(.03 + p * .97)); READY = true; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); // a slow computer: keep a light version at hand
})();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', () => {
  if (!READY) return; AU.unlock(); $('#titel').hidden = true; $('#balk').hidden = false; placeStart(); entered(); S.world = W.id;
  if (!S.intro) { S.intro = true; save(); setTimeout(() => { if (MODE === 'roam') say(W.def.hello || wOf(W.id).npc.lines[0], 'npc', 4.5); }, 1400); setTimeout(() => { if (MODE === 'roam') hint('Walk with the stick · tap JUMP to jump', 5); }, 6400); setTimeout(() => { if (MODE === 'roam') hint(`🧭 Follow the orange arrow to ${wOf(W.id).npc.name}!`, 5); }, 12500); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) setTimeout(() => { starsUp(10, mePos()); SND.win(); banner('🎁 Daily gift!', '+10 ⭐'); }, 2600); } S.lastDay = dayKey(); save(); checkDivers();
});
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); });
window.CK = { S, PL, FL, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, tp(x, z, yaw) { PL.x = x; PL.z = z; PL.y = floorAt(x, z); if (yaw !== undefined) PL.yaw = camYaw = yaw; PL.air = false; PL.vel = [0, 0]; camCut = 1; }, goWorld, flyOff, startMini, endMini, openMap, openPas, openKast, openSlot, openCard, closeCard, drawSettings, talkNpc, get MODE() { return MODE; }, get W() { return W; }, get MINI() { return MINI; }, get BUSY() { return BUSY; }, get READY() { return READY; }, get use() { return use; } };
