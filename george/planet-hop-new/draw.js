'use strict';
/* Planet Hop: drawing the planet or space, the camera, the labels, the picture quality, travelling between places and the main loop. */
const merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, camF = .95, camCut = 1, READY = false, BUSY = 1, camBig = 0;

/* ---------- you, your rocket, the title ---------- */
function drawMe(dt) {
  if (MODE === 'title' || MODE === 'ship' || MODE === 'land' || MINI && MINI.hideMe || SHOT && SHOT.hide || PL.car && MODE === 'roam') return; if (PL.ride && PL.ride.draw) PL.ride.draw(PL.ride); if (PL.ride && PL.ride.hideMe) return; const talk = sayWho === 'me' && sayT > .4, s = KIDS_ * PL.s, M = X(T(PL.x, PL.y + .84 * s, PL.z, PL.pit || 0, PL.yaw, PL.roll || 0, s), T(0, -.84, 0));
  drawPilot(myLook(), { M, t: time, anim: PL.anim, ph: PL.ph, hat: S.hat, talk, dizzy: PL.dizzy > 0, mood: PL.dizzy > 0 ? 'oh' : undefined, k: PL.k, f: PL.mv, jet: PL.jet }); if (PL.jet > .3) E.light([PL.x, PL.y + .2, PL.z], 4, [1.2 * PL.jet, .7 * PL.jet, .25 * PL.jet]);
}
function drawShipHere(dt) {
  if (MODE === 'title' || !W) return; const s = SHIP, talk = sayWho === 'me' && sayT > .4; if (MODE === 'land') { drawShip(shipMat(), { paint: S.paint, look: myLook(), hat: S.hat, fire: s.fire, mood: 'lach' }); if (s.fire > .3) E.light(V.add(s.p, [0, -2.6, 0]), 16, [1.6 * s.fire, .95 * s.fire, .4 * s.fire]); return; }
  if (MODE === 'ship') { if (SHOT && SHOT.hide) return; drawShip(shipMat(), { paint: S.paint, look: myLook(), hat: S.hat, fire: s.fire, talk, turn: s.roll * -1.2, anim: PL.happy > 0 ? 'juich' : 'stuur' }); return; } if (W.pad && !(MINI && MINI.noShip) && cDist(W.pad.x, W.pad.z) < 80) drawShip(T(W.pad.x, W.pad.y + STAND, W.pad.z, -Math.PI / 2, W.pad.ry, 0), { paint: S.paint });
}
/* the title: Blip and Moolinda on Cheese Moon, with the rocket ready to go */
const titleAt = () => W.def.title;
function drawTitle() {
  const D = titleAt(), up = time % 11 > 8.2, c = W.c; if (up && time % 11 < 8.25) burst([D.me[0] + c[0], D.me[1] + 2.6, D.me[2] + c[1]], 26); drawPilot(myLook(), { M: T(D.me[0] + c[0], D.me[1], D.me[2] + c[1], 0, D.me[3] + Math.sin(time * .5) * .14, 0, D.s || 1.3), t: time, anim: up ? 'juich' : time % 11 < 3.4 ? 'zwaai' : 'sta', hat: S.hat, mood: 'lach' });
  const s = D.ship; drawShip(T(s[0] + c[0], s[1] + Math.sin(time * .9) * .16, s[2] + c[1], s[3] + Math.sin(time * .7) * .03, s[4], s[5] + Math.sin(time * .6) * .06, s[6] || 1.2), { paint: S.paint, fire: .75 + .15 * Math.sin(time * 3), look: pilotLook(S.pilot === 'george' ? 'blip' : 'george') }); if (D.draw) D.draw(time);
}
const titleCam = () => { const D = titleAt(), C = W.c, tall = innerWidth < innerHeight, c = tall ? D.tall : D.cam, a = Math.sin(time * .16) * .05, e = c[0], q = c[1], dx = e[0] - q[0], dz = e[2] - q[2]; return [[q[0] + dx * Math.cos(a) + dz * Math.sin(a) + C[0], e[1] + Math.sin(time * .21) * .1, q[2] - dx * Math.sin(a) + dz * Math.cos(a) + C[1]], [q[0] + C[0], q[1], q[2] + C[1]], c[2]]; };
// where the ball is on top: under you, or under the middle of the picture on the title and in photos
const inMini = f => { setO(MINI.P); const r = f(); setO(null); return r; };
const topAt = () => MODE === 'title' ? [camA[0], camA[2]] : MODE === 'land' && W.pad ? [W.pad.x, W.pad.z] : MINI && MINI.top ? inMini(MINI.top) : [PL.x, PL.z];
// under the horizon the ball goes on: a ring in the colour of the ground, seen when you land and take off
const skirtM = {}; const skirtOf = P => skirtM[P.id] || (skirtM[P.id] = (() => { const b = new Build(), D = P.def, r0 = P.L * .4, r1 = P.R * 3.06, n = 40, m = 14, c = D.under || C3('#ffcf48'), id = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = lerp(r0, r1, j / m); id.push(b.vert(Math.cos(a) * r, 0, Math.sin(a) * r, 0, 1, 0, c[0], c[1], c[2], 255, D.gmat ?? MT.plan, 0, 0, D.gm ?? 0, 0, 0)); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, e = a + n + 1; b.I.push(id[a], id[a + 1], id[e], id[e], id[a + 1], id[e + 1]); } const k = b.mesh(); k.for = null; return k; })());

function drawAll(dt) {
  if (HP) { const t = topAt(); E.bd = { x: t[0], z: t[1], R: HP.R, L: HP.L }; } else E.bd = null;
  if (MODE === 'title') drawTitle(); for (const P of ACT) { setO(P); drawCommon(P, dt); if (P.def.draw) P.def.draw(time, dt, P); } setO(null); if (HP) { drawPets(dt); if (MODE === 'land') { const t = topAt(); E.draw(skirtOf(HP), T(t[0], (HP.def.uy ?? -1.6), t[1]), { noSh: true }); } } drawShipHere(dt); if (HP && CAR.on && MODE !== 'title' && !(SHOT && SHOT.hide) && !(MINI && MINI.noCar)) drawBuggy(CAR, PL.car && MODE === 'roam' ? { look: myLook(), hat: S.hat, talk: sayWho === 'me' && sayT > .4 } : {}); drawFriends(); drawMe(dt); if (MINI && MINI.draw) { setO(MINI.P); MINI.draw(dt); setO(null); } if (RACE) for (const s of RACE.L) if (!s.got) E.draw(starM, T(s.x, s.y + Math.sin(time * 3 + s.x) * .2, s.z, 0, time * 2, 0, 1.9), { ...OL, em: .2 }); drawTiles();
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = MODE === 'ship' || MODE === 'land' ? SHIP.p : mePos(), clr = window.CAMF || SHOT ? null : MODE === 'roam' && !PL.car ? [pm[0], pm[1] + 1.1, pm[2], 1.3] : null; // things between you and the camera become see-through
  const foc = MODE === 'title' ? camA : MINI && MINI.focus ? inMini(MINI.focus) : pm; E.fan = pm; VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: MODE === 'title' && titleAt().up || undefined, fov: camF, far: HP ? MODE === 'land' ? 700 : 420 : 1900, near: MODE === 'land' ? .6 : .22, focus: foc, size: MINI && MINI.size || (MODE === 'land' ? clamp(SHIP.p[1] * .4, 14, 40) : MODE === 'ship' ? 26 : PL.ride || PL.car ? 22 : 17) }; E.fx.ao = .75; E.render([VIEW], ENV, time); if (SHOT) shotGrab();
}
/* the numbers to dance on */
const tileM = once('tile', b => { b.add(G.puck(1.1, .18, .08, 6), T(0, .02, 0, 0, .52, 0), '#3a3f7a', MT.gloss); b.add(G.puck(.96, .2, .06, 6), T(0, .05, 0, 0, .52, 0), '#ffffff', MT.glow); }), numTex = {}, numOf = n => numTex[n] || (numTex[n] = textTex(String(n), { c: '#ffffff', rim: '#1a2350', w: 192, h: 160, fs: 130 }));
function drawTiles() { if (!W || !W.tiles || MINI || SHOT) return; const st = qs(W.id), q = curQ(); if (!q || q.type !== 'tiles') return; for (const t of W.tiles) { const nx = q.seq[st.n] === t.n, x = t.x + (t.sh > 0 ? Math.sin(time * 50) * .08 : 0), c = t.on ? [.35, 1.1, .5] : t.sh > 0 ? [1.3, .3, .3] : [.5 + .4 * Math.sin(time * 2 + t.i), .55, 1.1]; E.draw(tileM, T(x, t.y, t.z), { ...OL, tint: c, em: .35 }); E.draw(QUADM, T(x, t.y + 1.05 + Math.sin(time * 2 + t.i) * .08, t.z, 0, Math.atan2(camE[0] - x, camE[2] - t.z), 0, 1.5, 1.25, 1), { tex: numOf(t.n), noSh: true, alpha: t.on ? .55 : .999 }); if (cDist(x, t.z) < 34) E.light([x, t.y + .8, t.z], 4, mul(c, .7)); } }

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .4 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.thru || (s.r && s.r < 1.5)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.3, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
function camera(dt) {
  let eye, at_, f = .95, k = 6; const tall = innerWidth < innerHeight;
  if (SHOT) { const s = SHOT; eye = s.eye; at_ = s.fish || MODE === 'ship' ? s.at : [lerp(s.at[0], PL.x, .16), lerp(s.at[1], PL.y + 1.6, .16), lerp(s.at[2], PL.z, .16)]; f = s.fov; if (innerWidth < innerHeight * 1.5) f = 2 * Math.atan(Math.tan(f / 2) * 1.5 * innerHeight / innerWidth); k = 5; if (s.fish && s.t < .05) k = 14; }
  else if (MODE === 'mini' && MINI && MINI.cam) { setO(MINI.P); const c = MINI.cam(dt); setO(null); eye = c[0]; at_ = c[1]; f = c[2] || .9; k = c[3] || 6; }
  else if (MODE === 'land') { const L = LND, P = W.pad, h = SHIP.p[1] - P.y - STAND, u = clamp(h / 60, 0, 1), a = (L ? L.a : 0) + h * .006 + (L && L.up ? L.t * .12 : 0), r = lerp(12.5, tall ? 60 : 44, u), H = lerp(3.4, 15, u) + h * lerp(.45, 1.12, u); eye = [P.x - Math.sin(a) * r, P.y + H, P.z - Math.cos(a) * r]; at_ = [P.x, P.y + lerp(2.4, h * .62, clamp(h / 12, 0, 1)), P.z]; f = tall ? 1.15 : .95; k = 9; }
  else if (MODE === 'ship') { const p = SHIP.p, A = SHIP.auto, big = (A ? 3.2 : 0) + clamp(SHIP.v / 40, 0, 1) * 3; camBig = lerp(camBig, big, 1 - Math.exp(-dt * 1.6)); const back = (tall ? 15 : 12) + camBig, v = clamp(-SHIP.pit, -1, 1), cf = [Math.sin(camYaw), 0, Math.cos(camYaw)]; eye = add(add(p, mul(cf, -back)), [0, (tall ? 5.4 : 4.2) + camBig * .3 - v * 5, 0]); at_ = add(add(p, mul(cf, 7)), [0, 1 + v * 3.4, 0]); for (const w of WORLDS) { const d = V.sub(eye, w.sp), l = V.len(d); if (l < w.sr + 2) eye = V.add(w.sp, V.mul(d, (w.sr + 2) / l)); } f = 1.02 + clamp(SHIP.v / 200, 0, .16); }
  else if (MODE === 'roam' || MODE === 'mini') {
    const p = mePos(), R = PL.ride, car = PL.car, big = R ? R.k ?? 3 : car ? 2.4 + clamp(CAR.v / 17, 0, 1) * 1.4 : PL.fly ? 2.2 : 0, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], back = (tall ? 9.2 : 7.4) + big, h = (tall ? 4.6 : 3.6) + big * .5, ly = PL.air && !R && PL.jet < .2 && !PL.vent ? lerp(p[1], PL.camY ?? p[1], .5) : p[1]; PL.camY = PL.air && PL.jet < .2 && !PL.vent ? lerp(PL.camY ?? p[1], p[1], 1 - Math.exp(-dt * .8)) : p[1]; const q = [p[0], ly, p[2]]; eye = add(add(q, mul(cf, -back)), [0, h, 0]); at_ = add(add(q, [0, 1.35 + big * .18, 0]), mul(cf, 3.6)); eye = camClip(add(p, [0, 1.9 + big * .3, 0]), eye); }
  else [eye, at_, f] = titleCam();
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; } if (!window.CAMF && HP) eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + .75, waterY() + .5);
  const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 4)); if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camF = f; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.3)); } if (!window.CAMF && HP) camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + .55);
}
/* ---------- labels above things ---------- */
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, miniEl].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
let HUDO = [], hudOT = 0; const botY = (a, b) => { if (time - hudOT > .25 || time < hudOT) { hudOT = time; HUDO = [turbo, duikB, landB].map(e => { const r = e.hidden ? { width: 0 } : e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.top] : null; }).filter(Boolean); } let y = innerHeight - 24; for (const [l, r, t] of HUDO) if (b > l && a < r) y = Math.min(y, t - 8); return y; };
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = e._h3 = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } if (HP) { wp = E.wr(wp); const b = E.bd, dx = wp[0] - b.x, dz = wp[2] - b.z, l = Math.hypot(dx, dz), mx = 27; if (l > mx) { const q = [b.x + dx / l * mx, 0, b.z + dz / l * mx]; if (!edge) { el.hidden = true; return; } q[1] = gh(q[0], q[2]) + 3.4; wp = q; } wp = E.bendP(wp); } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const on = !behind && Math.abs(x) < .94 && Math.abs(y) < .86; if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), MODE === 'mini' ? innerHeight - 60 : botY(X_ - hw, X_ + hw) - (on ? 0 : (el._h3 || (el._h3 = el.offsetHeight || 60)) / 2)); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}

const EV_ = q => W.evAt && W.evAt[q.ev] ? W.evAt[q.ev]() : null;
function markers() {
  poolN = 0; const go = MODE === 'roam' || MODE === 'ship';
  if (go && !PL.ride && !anyOpen() && !SHOT && !QZ) {
    const me = hereP(), near = (x, y, z) => Math.hypot(wx(me[0] - x), me[1] - y, wx(me[2] - z)), seen = p => { const r = E.project(VIEW, p); return r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight && cDist(p[0], p[2]) < 30; };
    if (MODE === 'roam') {
      const w = wOf(W.id), q = curQ(), st = qs(W.id), paid = paidOK(w), N = W.npc, ny = N.p[1] + (W.def.npcH || FRH[W.id] || 2.6) + .7, d = near(N.x, N.p[1], N.z), job = q && !st.on && paid; if (job && d > 4.4) place(poolEl('<i>💬</i>', 'doel'), [N.x, ny, N.z], true); else if (d < 18 && d > 4) place(poolEl(`<b>${w.npc.name}</b>`), [N.x, ny, N.z], true, null, false);
      if (W.qi) { let off = 0; W.qi.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }, k) => { if (d > 30 && k > 0) return; const p = [it.x, it.y + (it.hi ? 1.2 : 2.2), it.z]; if (seen(p) || off++ < 1) place(poolEl(`<i>${q ? q.icon : '✨'}</i>`, 'doel'), p, true); }); }
      if (W.little) { let off = 0; W.little.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }) => { const p = [it.x, it.y + 2.1, it.z]; if (seen(p) || off++ < 1) place(poolEl('<i>❓</i>', 'doel'), p, d > 2); }); }
      if (RACE) for (const s of RACE.L) if (!s.got) { place(poolEl('<i>⭐</i>', 'doel'), [s.x, s.y + 1.6, s.z], true); break; } if (q && st.on && q.ev) { const p = EV_(q); if (p && near(p[0], p[1], p[2]) > 5) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [p[0], p[1] + 2.4, p[2]], true); }
      if (W.tiles && q && q.type === 'tiles') { const t = W.tiles[0]; if (near(t.x, t.y, t.z) > 16) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [t.x, t.y + 2.4, t.z], true); }
      for (const I of W.infos) { const y = I.y ?? gh(I.x, I.z), d = near(I.x, y, I.z); if (d < 22 && d > 2.4) place(poolEl('<i>📸</i>', S.photos.includes(I.id) ? 'oud' : 'nieuw'), [I.x, y + 2.4, I.z], true, null, false); }
      for (const u of W.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.y ?? gh(u.x, u.z), u.z], d = near(...p); if (d < 22 && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], p[1] + (u.up || 2.6), p[2]], true, null, false); }
      const C = W.chest, i = WORLDS.indexOf(w); if (C && !S.chests.includes(i)) { const d = near(C.x, C.y, C.z); if (d < 15 && d > 2) place(poolEl('<i>🧰</i>', 'nieuw'), [C.x, C.y + 2.1, C.z], true, null, false); }
      if (W.pad) { const d = near(W.pad.x, W.pad.y, W.pad.z), done = paid && !q; if (done && goalZ()) place(poolEl('<i>🚀</i>', 'doel'), [W.pad.x, W.pad.y + 6.6, W.pad.z], d > 6); else if (d > 9 && d < 26) place(poolEl('<i>🚀</i>', ''), [W.pad.x, W.pad.y + 6.6, W.pad.z], true, null, false); } if (CAR.on && !PL.car) { const d = near(CAR.x, CAR.y, CAR.z); if (d < 20 && d > 4) place(poolEl('<i>🚙</i>', ''), [CAR.x, CAR.y + 2.8, CAR.z], true, null, false); }
    } else {
      const g = SHIP.auto && SHIP.auto.to ? wOf(SHIP.auto.to) : goalZ(); if (g) place(poolEl(`<i>${g.em}</i><b>${g.name}</b><small></small>`, 'doel'), [g.sp[0], g.sp[1] + g.sr * 1.15, g.sp[2]], true, farTo(g) + ' km'); if (!SHIP.auto) for (const w of WORLDS) if (w !== g) { const d = V.dist(w.sp, me) - w.sr; if (d < 260) place(poolEl(`<b>${w.name}</b>`, ''), [w.sp[0], w.sp[1] + w.sr * 1.15, w.sp[2]], true, null, false); }
      for (const u of W.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.y, u.z], d = V.dist(p, me); if (d < (u.far || 150) && d > u.r * .8) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], p[1] + (u.up || 3), p[2]], true, null, false); } for (const I of W.infos) { const d = V.dist([I.x, I.y, I.z], me); if (d < 130 && d > I.rad * .8) place(poolEl('<i>📸</i>', S.photos.includes(I.id) ? 'oud' : 'nieuw'), [I.x, I.y + 3, I.z], true, null, false); } if (W.def.mark) W.def.mark(place, poolEl, me);
    }
  } else if (MODE === 'mini' && MINI && MINI.mark) { setO(MINI.P); MINI.mark(place, poolEl); setO(null); }
  if (MODE !== 'title') friendMarkers(); for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0 || sayWho === 'npc' && (!W || !W.npc)) { if (!praat.hidden) praat.hidden = true; return; } sayT -= dt; const me = MODE === 'ship' || MODE === 'land' ? add(SHIP.p, [0, 3, 0]) : add(mePos(), [0, PL.car ? 2.9 : 2.7 * PL.s, 0]), p = sayWho === 'npc' ? [W.npc.x, W.npc.p[1] + (W.def.npcH || FRH[W.id] || 2.6) + .4, W.npc.z] : sayWho === 'at' ? (typeof sayAt === 'function' ? sayAt() : sayAt) : me;
  let q = VIEW ? E.project(VIEW, p) : { ok: false }; praat.hidden = false; const w = praat.offsetWidth / 2, h = praat.offsetHeight; if (!q.ok || q.x < -60 || q.x > innerWidth + 60 || q.y < 20 || q.y > innerHeight + 30) q = { x: innerWidth / 2, y: 0 }; const x = clamp(q.x, w + 8, innerWidth - w - 8); praat.style.left = x + 'px'; praat.style.top = clamp(q.y, h + topY(x - w, x + w) + 8, innerHeight - 26) + 'px';
}
/* ---------- picture quality: too slow? Then a slightly smaller picture first, and after that a simpler one. Fast again? Back up, step by step ---------- */
const PF = { n: 0, s: 0, skip: 2.5, bad: 0, ok: 0, wait: 6, stuck: 0, top: 0, base: 60, up: null, t: 0, test: 0 };
const pfFloor = () => E.q > 0 ? clamp(1.1 / Math.min(window.devicePixelRatio || 1, 2), .55, .9) : .42, autoQ = () => typeof S.q_ !== 'number';
function lowerQ(n = 1) { if (!autoQ() || E.q < 1) return false; S.qa = Math.max(0, E.q - n); E.setQ(S.qa); bakeNow = 1; if (S.qa === 0) carpetClear(); save(); return true; }
function pfDown(f) { PF.ok = PF.top = 0; if (PF.up) { if (PF.t - PF.up.t < 12) { E.scale = PF.up.s; PF.wait = Math.min(240, PF.wait * 2); PF.up = null; PF.skip = .6; return; } PF.up = null; } const s0 = E.scale, lo = pfFloor(), k = f / PF.base; if (f < 9) { lowerQ(2); E.scale = pfFloor(); } else { if (s0 > lo + .02) E.scale = Math.max(lo, s0 * clamp(Math.sqrt(k), .6, .92)); if (f * (s0 / E.scale) ** 2 < PF.base * .66 || s0 <= lo + .02) lowerQ(); } PF.skip = .6; }
// gives true when this frame must not be drawn: an empty frame tells whether the game is slow, or the browser holds back (a covered window ticks once a second)
function perf(raw) {
  if (PF.test) { if (raw < .6) { PF.test = 0; pfDown(2); return false; } if (--PF.test === 0) { PF.skip = 8; return false; } return true; } if (PF.skip > 0) { PF.skip -= Math.min(raw, .3); return false; }
  PF.t += raw; if (raw > .25) { PF.n = PF.s = 0; if (++PF.stuck >= 5) { PF.stuck = 0; if (raw > .7) { PF.test = 3; return true; } pfDown(2); } return false; } PF.stuck = 0; PF.n++; PF.s += raw; if (PF.s < 1.1) return false; const f = PF.n / PF.s; PF.n = PF.s = 0; if (PF.base < 60 && f > 40) PF.base = 60;
  if (f > 24 && f < 33 && E.scale <= pfFloor() + .03 && E.q === 0) PF.base = 30; if (f < PF.base * .7) { PF.ok = PF.top = 0; if (++PF.bad >= 2) { PF.bad = 0; pfDown(f); } return false; } PF.bad = 0; if (f < PF.base * .92) { PF.ok = PF.top = 0; return false; }
  if (E.scale < .99) { if ((PF.ok += 1.1) > PF.wait) { PF.ok = 0; PF.up = { s: E.scale, t: PF.t }; E.scale = Math.min(1, E.scale + .12); PF.skip = .4; } } else if (autoQ() && S.qa !== undefined && S.qa < (coarse ? 1 : 2) && (S.qaUp || 0) < 2 && ++PF.top > 40) { PF.top = 0; S.qaUp = (S.qaUp || 0) + 1; S.qa++; save(); PF.next = S.qa; } return false;
}


/* ---------- going somewhere: the picture with the stars that rush by, while the next place is being built ---------- */
const gat = $('#gat'); let gatOn = 0;
async function gateIn(em, big, small) { gat.querySelector('#gatT i').textContent = em; gat.querySelector('#gatT b').textContent = big; gat.querySelector('#gatT span').textContent = small || ''; $('#gatB').style.width = '4%'; gat.hidden = false; void gat.offsetWidth; gat.classList.add('in'); gatOn = 1; await wait(.34); }
function gateOut() { gat.classList.remove('in'); gatOn = 0; setTimeout(() => { if (!gatOn) gat.hidden = true; }, 340); }
const gateP = p => { $('#gatB').style.width = Math.round(4 + p * 96) + '%'; }, brk_ = () => new Promise(r => setTimeout(r, 0));
const TIPS = ['Hold the jump button in the air: your jetpack takes you up!', 'You can walk all the way around a planet!', 'A geyser shoots you up into the sky.', 'Fill the tank at the pump, then your rocket has turbo.', 'There is a golden sticker hidden on every planet.', 'Fifteen little sheep are lost in space. Can you find them?', 'Take photos of the funny animals for your album!', 'The moon buggy can jump. It can even swim!'];
// the next place, ready to look at: a planet or space
async function goTo(id, prog = gateP) { BUSY = 1; hideFact(); PT.clear(); praat.hidden = true; sayT = 0; melding.hidden = true; if (MINI) { MINI.quit = 1; endMini(); } RACE = null; PL.ride = null; PL.car = 0; if (id === 'space') await buildSpace(brk_, prog); else await buildPlanet(id, brk_, prog); await E.settle(9); prog(.96); const P = W; if (id !== 'space') { PL.x = P.pad.x; PL.z = P.pad.z; PL.y = P.pad.y; carHome(P); questItems(P); } NEAR = id !== 'space'; }
async function shown() { camera(.016); makeLow(1); drawAll(.001); await E.drawn(6); gateP(1); BUSY = 0; last = performance.now(); PF.skip = 2.5; music(); hud(); }
// away from the ground: into space, or straight to another planet
async function leavePlanet(o) {
  const from = wOf(W.id); SND.rocket(0); await gateIn('🚀', 'Into space!', TRX(pick(TIPS))); try { await goTo('space'); } catch (e) { console.error(e); } const s = SHIP, to = o.to && wOf(o.to), dir = to ? V.norm(V.sub(to.sp, from.sp)) : V.norm(V.sub([0, 20, -330], from.sp)); s.p = V.add(from.sp, V.mul(V.norm([dir[0], Math.max(.1, dir[1]), dir[2]]), from.sr + 13)); s.yaw = camYaw = Math.atan2(dir[0], dir[2]); s.pit = s.roll = 0; s.v = 14; s.vy = 0; s.auto = null; s.tur = 0; s.fire = .6; LND = null; MODE = 'ship'; shipMe(); camCut = 1; roamControls(); $('#kijk').hidden = true; mcK = ''; missionCard(); await shown(); gateOut();
  if (to) flyTo(to.id); else if (!S.sky1) { S.sky1 = 1; save(); setTimeout(() => { if (MODE === 'ship') hint('Fly with the stick · ⬆ up · ⬇ down · 🗺️ the map knows the way', 6); }, 1500); setTimeout(() => { if (MODE === 'ship') say('Look! A little sheep in a bubble! Let\'s rescue them all!', 'me', 4); }, 8500); setTimeout(() => { if (MODE === 'ship') hint('🪐 Steer into a planet and you land!', 5); }, 15000); if (!coarse) setTimeout(() => { if (MODE === 'ship') hint('⌨️ Space bar: up · arrow down: down', 5); }, 22000); }
}
// down to a planet
let going = 0;
async function landOn(id) {
  if (BUSY || going || MODE !== 'ship') return; going = 1; const w = wOf(id); SHIP.auto = null; SHIP.v = 0; SND.engine(0); landB.hidden = true; SND.arrive(); await gateIn(w.em, TRX(w.name), TRX(pick(TIPS))); try { await goTo(id); } catch (e) { console.error(e); } landHere(); going = 0; await shown(); gateOut(); const first = !S.visited[id]; banner(`${w.em} ${w.name}`, first && paidOK(w) ? 'New planet!' : '');
}
// you stand on the planet: what happens then
function arrived() {
  const P = W, w = wOf(P.id), paid = paidOK(w), first = !S.visited[w.id]; questItems(P); mcK = ''; missionCard(); $('#kijk').hidden = paid; if (!paid) peekT = 30; if (paid) S.at = w.id;
  if (first && paid) { S.visited[w.id] = 1; save(); hud(); setTimeout(() => { starsUp(3, hereP()); checkPilots(); }, 700); setTimeout(() => { if (W === P && MODE === 'roam' && sayT <= 0 && mDist(P.npc.x, P.npc.z) < 40) say(w.npc.lines[0], 'npc', 5); }, 2600); } save(); music();
}
function peekTick(dt) { if (!W || W.id === 'space' || paidOK(W.id) || MODE !== 'roam' || anyOpen()) return; peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`; if (peekT <= 0) { peekT = 30; openSlot(`Do you want to stay on ${wOf(W.id).name}?`); } }
// back to a free planet, after a look around
function backHome() { goPlace(S.at && paidOK(S.at) && S.at !== W.id ? S.at : 'cheese'); }
function goPlace(id) { if (W && W.id === id) return; if (MODE === 'ship') flyTo(id); else if (MODE === 'roam' || MODE === 'mini') { if (MINI) { MINI.quit = 1; endMini(); } PL.ride = null; if (W && W.pad) { PL.x = W.pad.x; PL.z = W.pad.z; camCut = 1; } takeOff({ to: id }); } }

/* ---------- main loop ---------- */
let last = performance.now(), musT = 1;
function gameTick(dt) {
  time += dt; shake = Math.max(0, shake - dt); for (const P of ACT) { P.t += dt; for (const m of P.mov) if (m.tick) { const x = m.x, y = m.y, z = m.z, a = m.ry || 0; setO(P); m.tick(m, dt, time); setO(null); m.mx = m.x - x; m.my = (m.y || 0) - (y || 0); m.mz = m.z - z; if (m.ry !== undefined && m.ry !== a) { m.dr = m.ry - a; m.c = Math.cos(m.ry); m.s = Math.sin(m.ry); } else m.dr = 0; } }
  if (!paused) { if (MODE === 'roam') { roamTick(dt); shotTick(dt); } else if (MODE === 'ship') { shipTick(dt); shotTick(dt); } else if (MODE === 'land') landTick(dt); else if (MODE === 'mini') miniTick(dt); if (MODE !== 'title') { for (const P of ACT) if (P.def.tick) { setO(P); P.def.tick(dt, time, P); } setO(null); peekTick(dt); } } netTick(dt);
  const rb = $('#roepB'), rs = MODE === 'roam' && !PL.car && !PL.ride && CAR.on && mDist(CAR.x, CAR.z) > 16; if (rb.hidden === rs) rb.hidden = !rs; const lu = $('#lucht'), ls = MODE === 'ship'; if (lu.hidden === ls) lu.hidden = !ls; if (ls) { lu.querySelector('i').style.width = S.fuel + '%'; lu.classList.toggle('laag', S.fuel < 12); } { const j = MODE === 'roam' && !PL.car && PL.jp < .98; if (turbo._j !== j) { turbo._j = j; turbo.classList.toggle('jet', j); } if (j) turbo.style.setProperty('--j', PL.jp.toFixed(2)); }
  if (CAR.fall) carFall(dt); PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; music(); missionCard(); }
}
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = Math.max(0, (now - last) / 1000); last = now; if (!READY || BUSY || document.hidden) { PF.skip = 1.5; return; } if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && MODE !== 'mini') { E.setQ(PF.next); PF.next = undefined; bakeNow = 1; PF.skip = 2; }
  gameTick(dt); if (BUSY) return; camera(dt); if (bakeNow) { bakeNow = 0; bakePlace(); } if (HP) carpetTick(MODE === 'title' ? camA : mePos(), 1); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); drawAll(dt); markers(); bubble(dt); if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}
// the shadows of everything that stands still are painted once
function bakePlace() { const P = W; if (!P || !HP) return; const h = P.L / 2 + 16, D = P.def; E.bake(ENV, [P.c[0] - h, P.c[1] - h, P.c[0] + h, P.c[1] + h], D.y0 ?? -12, D.y1 ?? 34, P.L); }
async function start0() {
  laadP(.02); await wait(.02); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} const q = /[?&]w=(\w+)/.exec(location.search); if (q && isId(q[1])) S.at = q[1]; if (!paidOK(S.at)) S.at = 'cheese'; MODE = 'title'; await buildPlanet('cheese', brk_, p => laadP(.04 + p * .84)); [camE, camA] = titleCam(); await E.settle(9); laadP(.94); await wait(.01); E.resize(); camCut = 1; camera(.016); makeLow(1); drawAll(.001); await E.drawn(8); laadP(1);
}
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
(async () => { await start0(); READY = true; BUSY = 0; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); /* a slow computer: keep a light version at hand */ })();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', async () => {
  if (!READY || BUSY) return; AU.unlock(); SND.go(); const w = wOf(S.at), stay = W && W.id === S.at; if (!stay) { await gateIn(w.em, TRX(w.name), TRX(pick(TIPS))); try { await goTo(S.at); } catch (e) { console.error(e); } } else { PL.x = W.pad.x; PL.z = W.pad.z; PL.y = W.pad.y; carHome(); questItems(); NEAR = true; }
  landHere(S.intro); $('#titel').hidden = true; $('#balk').hidden = false; PL.frozen = false; mcK = ''; missionCard(); hud(); if (!stay) { await shown(); gateOut(); } else { camCut = 1; PF.skip = 1; music(); }
  if (!S.intro) { S.intro = true; save(); setTimeout(() => { if (MODE === 'roam') say('We landed! Welcome to Cheese Moon!', 'me', 3); }, 6400); setTimeout(() => { if (MODE === 'roam') hint('Walk with the stick · ⬆ jump, hold it for the jetpack', 6); }, 9800); setTimeout(() => { if (MODE === 'roam' && !qs('cheese').on) hint('Follow the orange 💬 to Moolinda the Moo-nicorn!', 5); }, 17500); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) setTimeout(() => { starsUp(10, mePos()); SND.win(); banner('🎁 Daily gift!', '+10 ⭐'); }, 5200); } S.lastDay = dayKey(); save(); checkPilots();
});
// whistle: the buggy comes to you
function callCar() { if (MODE !== 'roam' || PL.car || PL.ride || PL.frozen || !CAR.on) return; SND.call(); say(pick(['Here, buggy!', 'Come on, little car!', 'Beep beep, where are you?']), 'me', 1.6); for (let k = 0; k < 14; k++) { const a = camYaw + (k % 2 ? 1 : -1) * (1.3 + (k >> 1) * .35), q = { x: PL.x + Math.sin(a) * 4.4, z: PL.z + Math.cos(a) * 4.4 }, x = q.x, z = q.z; pushOutOf(q, 1.3, gh(x, z), 2); if (Math.hypot(q.x - x, q.z - z) > .4 || Math.abs(gh(x, z) - PL.y) > 2.5 || gh(x, z) < waterY() - .5) continue; Object.assign(CAR, { x, z, y: floorAt(x, z) + 7, v: 0, air: 1, vy: 0, yaw: camYaw, pit: 0, roll: 0, wet: 0, fall: 1 }); break; } }
function carFall(dt) { const C = CAR; if (!C.fall || PL.car) { C.fall = 0; return; } C.vy -= gravNow() * dt; C.y += C.vy * dt; const g = floorAt(C.x, C.z); if (C.y <= g) { C.y = g; if (C.vy < -4) { C.vy *= -.35; SND.land(); puff([C.x, g, C.z], 10, W.def.dust, 1.4); } else { C.vy = 0; C.air = 0; C.fall = 0; } } }
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); }); $('#roepB').addEventListener('click', () => callCar()); addEventListener('keydown', e => { if (e.code === 'KeyQ' && e.target.tagName !== 'INPUT' && !anyOpen()) callCar(); });
window.PH = { S, PL, SHIP, CAR, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, up(v) { input.hold = !!v; }, down(v) { input.down = !!v; }, tp(x, y, z, yaw) { PL.x = x; PL.z = z; PL.y = Math.max(y ?? -999, floorAt(x, z, y ?? 1e9)); if (yaw !== undefined) PL.yaw = camYaw = yaw; PL.air = false; PL.vel = [0, 0]; PL.vy = 0; camCut = 1; }, goPlace, landOn, takeOff, carIn, carOut, startMini, endMini, openMap, openPas, openKast, openSlot, openCard, closeCard, drawSettings, talkNpc, petPhoto, questDone, get MODE() { return MODE; }, get W() { return W; }, get MINI() { return MINI; }, get BUSY() { return BUSY; }, get READY() { return READY; }, get use() { return use; } };
