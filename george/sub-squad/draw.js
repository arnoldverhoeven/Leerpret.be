'use strict';
/* Sub Squad: drawing the sea, the camera, the labels, the picture quality, building the world and the main loop. */
const merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, camF = .95, camCut = 1, READY = false, BUSY = 1, camBig = 0, camUp_ = 0;
const bakeAt = { x: 1e9, z: 1e9, y: 0, r: 0, t: 0, sig: 0 };
/* the shadows of everything that stands still are painted once, for the part of the sea around you */
const sceneSig = () => { let s = 0; for (const c of JCELL.values()) if (c.m) s += c.k * 7 + 1; for (const c of CCELL.values()) if (c.m) s += c.k * 3 + 2; for (const C of CHUNKS) if (C.lod >= 0 && C.lod < 2) s += C.ci * 31 + C.cj * 17 + C.lod; return s; };
function bakeTick(dt) { const c = MODE === 'title' ? camA : hereP(), up = !UND, R = up ? 150 : E.q === 2 ? 108 : 88; bakeAt.t -= dt; const mv = Math.hypot(c[0] - bakeAt.x, c[2] - bakeAt.z); let dirty = bakeNow || mv > R * .36 || R !== bakeAt.r; if (!dirty && bakeAt.t < 0) { bakeAt.t = 1; const s = sceneSig(); if (s !== bakeAt.sig) dirty = 1; } if (!dirty) return; bakeNow = 0; bakeAt.x = c[0]; bakeAt.z = c[2]; bakeAt.r = R; bakeAt.t = 1; bakeAt.sig = sceneSig(); const y = gh(c[0], c[2]); E.bake(ENV, [c[0] - R, c[2] - R, c[0] + R, c[2] + R], Math.max(-96, y - 34), Math.min(up ? 58 : 4, Math.max(up ? 40 : -1, y + 44))); }

/* ---------- you, your submarine, the title ---------- */
function drawMe(dt) {
  if (MODE === 'title' || MODE === 'sub' || MINI && MINI.hideMe || SHOT && SHOT.hide) return; if (PL.ride && PL.ride.draw) PL.ride.draw(PL.ride); if (PL.ride && PL.ride.hideMe) return; const talk = sayWho === 'me' && sayT > .4, s = KIDS_ * PL.s, M = X(T(PL.x, PL.y + .84 * s, PL.z, PL.pit || 0, PL.yaw, PL.roll || 0, s), T(0, -.84, 0));
  drawKid(myLook(), { M, t: time, anim: PL.anim, ph: PL.ph, hat: S.hat, talk, dizzy: PL.dizzy > 0, mood: PL.dizzy > 0 ? 'oh' : undefined, k: PL.k, dry: !PL.wet || PL.top && PL.anim === 'drijf' });
  if (PL.y < -40 && UND) { const k = sstep(-40, -60, PL.y); E.light([PL.x + Math.sin(PL.yaw) * 4.5, PL.y + 1.2, PL.z + Math.cos(PL.yaw) * 4.5], 12, [1.25 * k, 1.12 * k, .8 * k]); } // a lamp on your mask where it is dark
  if (PL.dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 5 + i * TAU / 4; E.draw(starM, T(PL.x + Math.cos(a) * .6, PL.y + 2.3, PL.z + Math.sin(a) * .6, 0, a * 2, 0, .24), { noSh: true }); }
}
function drawSubHere(dt) {
  if (MODE === 'title' || MINI && MINI.noSub) return; const s = SUB; if (SHOT && SHOT.hide && MODE === 'sub') return; if (V.dist(s.p, camE) > 170) return; const me = MODE === 'sub', deep = s.p[1] < -1.6; if (!me && !s.call) { s.v = lerp(s.v, 0, 1 - Math.exp(-dt * 2)); s.roll *= 1 - Math.min(1, dt * 2); s.pit *= 1 - Math.min(1, dt * 2); }
  const bob = Math.sin(time * 1.1) * (deep ? .06 : .12), M = T(s.p[0], s.p[1] + bob, s.p[2], s.pit + Math.sin(time * .9) * .015, s.yaw, s.roll + Math.sin(time * .8) * (deep ? .012 : .035)); drawSub(M, { paint: S.paint, look: me ? myLook() : null, hat: S.hat, spin: s.ph, talk: sayWho === 'me' && sayT > .4, turn: s.roll * 3, anim: SHOT && SHOT.fish ? 'kijk' : PL.happy > 0 ? 'juich' : 'stuur' });
  const dk = UND ? clamp((-s.p[1] - 12) / 30, .12, 1) : .1, p = P3(M, [0, .5, 8]); if (V.dist(p, camE) < 60) { E.light(p, 15, mul([1.5, 1.35, .95], dk)); if (dk > .5) E.light(P3(M, [0, .3, 20]), 19, mul([1.3, 1.2, .9], dk)); }
}
/* the title: George and Puff on the beach of Home Island, with the submarine at the pier */
const titleAt = () => WDEF.cheese.title;
function drawTitle() {
  const D = titleAt(), up = time % 11 > 8.2; if (up && time % 11 < 8.25) burst([D.me[0], D.me[1] + 2.6, D.me[2]], 26); drawKid(myLook(), { M: T(...D.me, 0, D.me3 + Math.sin(time * .5) * .14, 0, D.s || 1.3), t: time, anim: up ? 'juich' : time % 11 < 3.4 ? 'zwaai' : 'sta', hat: S.hat, mood: 'lach', dry: 1 });
  const s = D.sub, M = T(s[0], s[1] + Math.sin(time * 1.1) * .13, s[2], Math.sin(time * .9) * .03, s[3], Math.sin(time * .7) * .05, s[4] || 1.2); drawSub(M, { paint: S.paint, spin: time * 2 }); if (D.draw) D.draw(time);
}
const titleCam = () => { const D = titleAt(), tall = innerWidth < innerHeight, c = tall ? D.tall : D.cam, a = Math.sin(time * .16) * .05, e = c[0], q = c[1], dx = e[0] - q[0], dz = e[2] - q[2]; return [[q[0] + dx * Math.cos(a) + dz * Math.sin(a), e[1] + Math.sin(time * .21) * .1, q[2] - dx * Math.sin(a) + dz * Math.cos(a)], q, c[2]]; };
/* sunbeams that come through the surface, and tiny specks that drift by */
const beamM = once('beam', b => { b.add(G.warp(G.cyl(.5, 1, 1, 12, 1, true), (x, y, z) => [x, y, z]), T(0, -.5, 0), '#ffffff', MT.flat); });
const BEAMS = Array.from({ length: 9 }, (_, k) => ({ a: k * 2.4, r: 7 + (k * 37 % 19), w: .5 + (k * 13 % 7) * .16, s: k * 1.7 })); let speckT = 0;
function drawWater(dt) {
  if (!UND) return; const e = camE; if (seaUp && e[1] > -95) E.draw(seaUp, T(Math.round(e[0] / 24) * 24, 0, Math.round(e[2] / 24) * 24), { noSh: true }); const dp = -e[1], k = clamp(1.25 - dp / 46, 0, 1) * (LOOK ? LOOK.cau : 1);
  if (k > .04 && E.q) for (const B of BEAMS) { const x0 = Math.round((e[0] + Math.cos(B.a) * B.r) / 26) * 26 + Math.cos(B.s * 5) * 11, z0 = Math.round((e[2] + Math.sin(B.a) * B.r) / 26) * 26 + Math.sin(B.s * 3) * 11, d = Math.hypot(x0 - e[0], z0 - e[2]), f = (.45 + .55 * Math.sin(time * .5 + B.s)) * k * clamp((30 - d) / 12, 0, 1) * clamp((d - 3) / 5, 0, 1); if (f < .03) continue; const L = Math.min(30, dp + 13), c = LOOK ? LOOK.a : [.5, .9, 1]; E.draw(beamM, X(T(x0, -.2, z0, -.36, 0, -.38), T(0, 0, 0, 0, 0, 0, B.w * 1.7, L, B.w * 1.7)), { alpha: .055 * f, noSh: true, tint: [c[0] * .6 + .5, c[1] * .4 + .6, 1], z: 1 }); }
  if (E.q && (speckT -= dt) < 0) { speckT = .05; const f = V.norm(V.sub(camA, e)), a = Math.random() * TAU, q = V.add(e, V.add(V.mul(f, rr(4, 16)), [Math.cos(a) * rr(1, 8), rr(-4, 4), Math.sin(a) * rr(1, 8)])); if (q[1] < -.6 && q[1] > gh(q[0], q[2])) PT.add({ p: q, v: [rr(-.2, .2), rr(-.12, .1), rr(-.2, .2)], k: 0, c: e[1] < -50 ? [.6, .9, 1] : [.95, 1, .96], a: .5, s0: .012, s1: rr(.02, .045), life: 3.5, fl: .3 }); }
}

// the end of the see-through tunnel lies just behind the thing you ride, so the thing itself stays whole
const clearTo = (p, r, l) => { const a = V.sub(p, camE), L = Math.hypot(a[0], a[1], a[2]) || 1, k = Math.max(.2, (L - l) / L); return [camE[0] + a[0] * k, camE[1] + a[1] * k, camE[2] + a[2] * k, r]; };
function drawAll(dt) {
  if (MODE === 'title') drawTitle(); for (const P of ACT) { setO(P); drawCommon(P, dt); if (P.def.draw) P.def.draw(time, dt, P); } setO(null); drawFishes(dt); if (!UND || camE[1] > -3) drawAir(time); drawSubHere(dt); drawFriends(); drawMe(dt); if (MINI && MINI.draw) { setO(MINI.P); MINI.draw(dt); setO(null); } if (RACE) for (const s of RACE.L) if (!s.got) E.draw(starM, T(s.x, s.y + Math.sin(time * 3 + s.x) * .2, s.z, 0, time * 2, 0, 2.1), { ...OL, em: .2 }); drawTiles(); drawWater(dt);
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = MODE === 'sub' ? SUB.p : mePos(), clr = window.CAMF || SHOT ? null : MODE === 'roam' ? [pm[0], pm[1] + 1.1, pm[2], 1.3] : MODE === 'sub' ? clearTo([pm[0], pm[1] + .4, pm[2]], 2.7, 3.4) : MODE === 'mini' && MINI && MINI.o && MINI.Q ? clearTo([MINI.Q.x, MINI.Q.y + 1.2, MINI.Q.z], MINI.o.clr ?? 2.3, MINI.o.len ?? 2.4) : null; // things between you and the camera become see-through
  const foc = MODE === 'title' ? camA : MINI && MINI.focus ? MINI.focus() : pm; E.fan = pm; VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: [0, 1, 0], fov: camF, far: UND ? Math.max(130, (LOOK ? LOOK.vis : 110) + 60) : 1500, near: .22, focus: foc, size: MINI && MINI.size || (MODE === 'sub' ? 24 : PL.ride ? 22 : 17) }; E.fx.ao = .75; E.render([VIEW], ENV, time); if (SHOT) shotGrab();
}
/* the numbers to dance on */
const tileM = once('tile', b => { b.add(G.puck(1.1, .18, .08, 6), T(0, .02, 0, 0, .52, 0), '#3a3f7a', MT.gloss); b.add(G.puck(.96, .2, .06, 6), T(0, .05, 0, 0, .52, 0), '#ffffff', MT.glow); }), numTex = {}, numOf = n => numTex[n] || (numTex[n] = textTex(String(n), { c: '#ffffff', rim: '#1a2350', w: 192, h: 160, fs: 130 }));
function drawTiles() { if (!W || !W.tiles || MINI || SHOT) return; const st = qs(W.id), q = curQ(); if (!q || q.type !== 'tiles') return; for (const t of W.tiles) { const nx = q.seq[st.n] === t.n, x = t.x + (t.sh > 0 ? Math.sin(time * 50) * .08 : 0), c = t.on ? [.35, 1.1, .5] : t.sh > 0 ? [1.3, .3, .3] : [.5 + .4 * Math.sin(time * 2 + t.i), .55, 1.1]; E.draw(tileM, T(x, t.y, t.z), { ...OL, tint: c, em: .35 }); E.draw(QUADM, T(x, t.y + 1.05 + Math.sin(time * 2 + t.i) * .08, t.z, 0, Math.atan2(camE[0] - x, camE[2] - t.z), 0, 1.5, 1.25, 1), { tex: numOf(t.n), noSh: true, alpha: t.on ? .55 : .999 }); if (V.dist([x, t.y, t.z], camE) < 34) E.light([x, t.y + .8, t.z], 4, mul(c, .7)); } }

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .4 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.thru || (s.r && s.r < 1.5)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.3, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
let camTop = 0; // is the camera above the water?
function camera(dt) {
  let eye, at_, f = .95, k = 6, side = 0; const tall = innerWidth < innerHeight;
  if (SHOT) { const s = SHOT; eye = s.eye; at_ = s.fish ? s.at : [lerp(s.at[0], PL.x, .16), lerp(s.at[1], PL.y + 1.6, .16), lerp(s.at[2], PL.z, .16)]; f = s.fov; if (innerWidth < innerHeight * 1.5) f = 2 * Math.atan(Math.tan(f / 2) * 1.5 * innerHeight / innerWidth); k = 5; side = eye[1] < 0 ? -1 : 1; if (s.fish && s.t < .05) k = 14; }
  else if (MODE === 'mini' && MINI && MINI.cam) { setO(MINI.P); const c = MINI.cam(dt); setO(null); eye = c[0]; at_ = c[1]; f = c[2] || .9; k = c[3] || 6; side = MINI.wet === undefined ? eye[1] < -.2 ? -1 : 1 : MINI.wet ? -1 : 1; if (side < 0) eye[1] = Math.min(eye[1], -.75); }
  else if (MODE === 'sub') { const p = SUB.p, A = SUB.auto, big = (A ? 3.4 : 0) + clamp(SUB.v / 17, 0, 1) * 1.6; camBig = lerp(camBig, big, 1 - Math.exp(-dt * 1.6)); const back = (tall ? 13 : 10.6) + camBig, v = clamp(SUB.vy / 7.5, -1, 1); camUp_ = lerp(camUp_, v, 1 - Math.exp(-dt * 2)); const cf = [Math.sin(camYaw), 0, Math.cos(camYaw)]; eye = add(add(p, mul(cf, -back)), [0, (tall ? 4.8 : 3.9) + camBig * .3 - camUp_ * 3.4, 0]); at_ = add(add(p, mul(cf, 6)), [0, .9 + camUp_ * 2.4, 0]); if (PL.top) { side = 1; eye[1] = Math.max(eye[1], 2.6); } else { side = -1; eye[1] = Math.min(eye[1], -.8); } eye = camClip(add(p, [0, 1, 0]), eye); f = 1; }
  else if (MODE === 'roam' || MODE === 'mini') {
    const p = mePos(), R = PL.ride, big = R ? R.k ?? 3 : PL.fly ? 2.4 : 0, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)]; if (PL.wet && !PL.top) { const v = clamp(PL.vy / 5.9, -1.2, 1.2); camUp_ = lerp(camUp_, v, 1 - Math.exp(-dt * 2.2)); const back = (tall ? 8.8 : 7) + big; eye = add(add(p, mul(cf, -back)), [0, (tall ? 3.6 : 2.9) + big * .4 - camUp_ * 2.5, 0]); at_ = add(add(p, mul(cf, 3.4)), [0, 1.05 + camUp_ * 1.7, 0]); eye[1] = Math.min(eye[1], -.8); side = -1; }
    else { camUp_ = lerp(camUp_, 0, 1 - Math.exp(-dt * 3)); const wet = PL.wet, back = (tall ? 9.2 : 7.4) + big, h = (wet ? tall ? 4.4 : 3.5 : tall ? 4.6 : 3.6) + big * .5, ly = PL.air && !R ? lerp(p[1], PL.camY ?? p[1], .5) : p[1]; PL.camY = PL.air ? PL.camY ?? p[1] : p[1]; const q = [p[0], ly, p[2]]; eye = add(add(q, mul(cf, -back)), [0, h, 0]); at_ = add(add(q, [0, (wet ? 1.5 : 1.35) + big * .18, 0]), mul(cf, 3.6)); side = 1; eye[1] = Math.max(eye[1], .8); } eye = camClip(add(p, [0, PL.wet && !PL.top ? 1.1 : 1.9 + big * .3, 0]), eye); }
  else { [eye, at_, f] = titleCam(); side = eye[1] < 0 ? -1 : 1; }
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; side = eye[1] < 0 ? -1 : 1; }
  if (!window.CAMF) { eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + .75); if (side > 0) eye[1] = Math.max(eye[1], .7); } const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 4));
  if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camF = f; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.3)); }
  if (!window.CAMF) { camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + .55); if (side < 0 && camE[1] > -.55) camE[1] = -.55; if (side > 0 && camE[1] < .55) camE[1] = Math.max(.55, gh(camE[0], camE[2]) + .55); if (side !== camTop) { if (camTop && MODE !== 'title') { SND.surf(side); if (side > 0) splash([lerp(camE[0], camA[0], .25), 0, lerp(camE[2], camA[2], .25)], 8, .8); } camTop = side; } }
}
/* ---------- labels above things ---------- */
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, miniEl].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const on = !behind && Math.abs(x) < .94 && Math.abs(y) < .86; if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), innerHeight - 60); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}

const EV_ = q => W.evAt && W.evAt[q.ev] ? W.evAt[q.ev]() : null;
function markers() {
  poolN = 0; const go = MODE === 'roam' || MODE === 'sub';
  if (go && !PL.ride && !anyOpen() && !SHOT && !QZ) {
    const me = hereP(), near = (x, y, z) => Math.hypot(me[0] - x, me[1] - y, me[2] - z), seen = p => { const r = E.project(VIEW, p); return r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight; };
    if (NEAR) {
      const w = wOf(W.id), q = curQ(), st = qs(W.id), paid = paidOK(w), N = W.npc, ny = N.p[1] + (W.def.npcH || FRH[W.id] || 2.6) + .7, d = near(N.x, N.p[1], N.z), job = q && !st.on && paid; if (job && d > 4.4) place(poolEl('<i>💬</i>', 'doel'), [N.x, ny, N.z], true); else if (d < 18 && d > 4) place(poolEl(`<b>${w.npc.name}</b>`), [N.x, ny, N.z], true, null, false);
      if (W.qi) { let off = 0; W.qi.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }, k) => { if (d > 40 && k > 0) return; const p = [it.x, it.y + (it.hi ? 1.2 : 2.2), it.z]; if (seen(p) || off++ < 1) place(poolEl(`<i>${q ? q.icon : '✨'}</i>`, 'doel'), p, true); }); }
      if (W.little) { let off = 0; W.little.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }) => { const p = [it.x, it.y + 2.1, it.z]; if (seen(p) || off++ < 1) place(poolEl('<i>❓</i>', 'doel'), p, d > 2); }); }
      if (RACE) for (const s of RACE.L) if (!s.got) { place(poolEl('<i>⭐</i>', 'doel'), [s.x, s.y + 1.6, s.z], true); break; } if (q && st.on && q.ev) { const p = EV_(q); if (p && near(p[0], p[1], p[2]) > 5) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [p[0], p[1] + 2.4, p[2]], true); }
      if (W.tiles && q && q.type === 'tiles') { const t = W.tiles[0]; if (near(t.x, t.y, t.z) > 22) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [t.x, t.y + 2.4, t.z], true); }
      for (const I of W.infos) { const y = I.y ?? gh(I.x, I.z), d = near(I.x, y, I.z); if (d < 28 && d > 2.4) place(poolEl('<i>📸</i>', S.photos.includes(I.id) ? 'oud' : 'nieuw'), [I.x, y + 2.4, I.z], true, null, false); }
      for (const u of W.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.y ?? gh(u.x, u.z), u.z], d = near(...p); if (d < 28 && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], p[1] + (u.up || 2.6), p[2]], true, null, false); }
      const C = W.chest, i = WORLDS.indexOf(w); if (C && !S.chests.includes(i)) { const d = near(C.x, C.y, C.z); if (d < 17 && d > 2) place(poolEl('<i>🧰</i>', 'nieuw'), [C.x, C.y + 2.1, C.z], true, null, false); }
    } else { const g = goalZ(); if (g && !SUB.auto) { const y = clamp(me[1], g.h + 6, -2); place(poolEl(`<i>${g.em}</i><b>${g.name}</b><small></small>`, 'doel'), [g.c[0], y, g.c[1]], true, farTo(g) + ' m'); } }
    if (NEAR && W && !curQ() || NEAR && !paidOK(W.id)) { const g = goalZ(); if (g && g.id !== W.id && MODE === 'sub') place(poolEl(`<i>${g.em}</i><small></small>`, ''), [g.c[0], clamp(me[1], g.h + 6, -2), g.c[1]], true, farTo(g) + ' m'); }
    for (const u of SEA.use) if (u.icon && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.y ?? gh(u.x, u.z), u.z], d = near(...p); if (d < (u.far || 34) && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], p[1] + (u.up || 2.2), p[2]], true, null, false); }
    if (MODE === 'roam' && !SUB.call) { const d = near(...SUB.p); if (d < 90 && d > 7) place(poolEl('<i class="sb"></i>', ''), [SUB.p[0], SUB.p[1] + 2.6, SUB.p[2]], true, null, false); } if (AIRV < 40 && MODE === 'roam') { let b = null; for (const P of ACT) for (const a of P.airs || []) { const d = near(...a); if (!b || d < b[0]) b = [d, a]; } if (b && b[0] > 4) place(poolEl('<i>🫧</i><small></small>', 'doel'), [b[1][0], b[1][1] + 3, b[1][2]], true, Math.round(b[0]) + ' m'); }
  } else if (MODE === 'mini' && MINI && MINI.mark) { setO(MINI.P); MINI.mark(place, poolEl); setO(null); }
  if (MODE !== 'title') friendMarkers(); for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0 || sayWho === 'npc' && (!W || !W.npc)) { if (!praat.hidden) praat.hidden = true; return; } sayT -= dt; const me = MODE === 'sub' ? add(SUB.p, [0, 2.6, 0]) : add(mePos(), [0, (PL.wet && PL.anim !== 'sta' && !PL.top ? 1.9 : 2.5) * PL.s, 0]), p = sayWho === 'npc' ? [W.npc.x, W.npc.p[1] + (W.def.npcH || FRH[W.id] || 2.6) + .4, W.npc.z] : sayWho === 'at' ? sayAt : me;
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


/* ---------- where are you? ---------- */
let whereT = 0; // how far from the middle of a place: 1 = on its edge (m = extra metres). A place can have more circles, like the island of the volcano
const dToZ = (P, p, m = 0) => { let d = Math.hypot(p[0] - P.c[0], p[2] - P.c[1]) / (P.r + m); if (P.def.more) for (const [x, z, r] of P.def.more) d = Math.min(d, Math.hypot(p[0] - x, p[2] - z) / (r + m)); return d; };
function whereTick(dt, now) {
  if (!now && (whereT -= dt) > 0) return; whereT = .25; const p = MODE === 'title' ? camA : hereP(), e = camE; ACT.length = 0; ACT.push(SEA); for (const id in PLACES) { const P = PLACES[id]; if (dToZ(P, e, 120) < 1 || dToZ(P, p, 90) < 1) ACT.push(P); }
  let b = null, bd = 1e9; for (const id in PLACES) { const d = dToZ(PLACES[id], p); if (d < bd) { bd = d; b = PLACES[id]; } } const was = NEAR, w0 = W; if (!MINI && !QZ && !SHOT && !QBUSY && !(RACE && bd > 1 && W === b)) { NEAR = bd < (NEAR && W === b ? 1.3 : 1.12); if (b !== W && (NEAR || !W)) { W = b; } else if (!W) W = b; } if (MODE === 'title') return; if (NEAR && (!was || w0 !== W)) entered(W, w0); if (was && !NEAR) left(w0); setSky(skyWant(e[0], e[2]));
}
function entered(P) {
  const w = wOf(P.id), paid = paidOK(w), first = !S.visited[w.id]; questItems(P); mcK = ''; missionCard(); if (!SUB.auto || SUB.auto.end - SUB.auto.s < 90) { banner(`${w.em} ${w.name}`, first && paid ? 'New place!' : ''); SND.arrive(); } $('#kijk').hidden = paid; if (!paid) peekT = 30; if (paid) S.at = w.id;
  if (first && paid) { S.visited[w.id] = 1; save(); hud(); setTimeout(() => { starsUp(3, hereP()); checkDivers(); }, 700); setTimeout(() => { if (W === P && NEAR && (MODE === 'roam' || MODE === 'sub') && sayT <= 0) say(w.npc.lines[0], 'npc', 5); }, 3200); } save(); music();
}
function left(P) { $('#kijk').hidden = true; mcK = ''; missionCard(); music(); }
function peekTick(dt) { if (!NEAR || !W || paidOK(W.id) || MODE !== 'roam' && MODE !== 'sub' || anyOpen() || SUB.auto) return; peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`; if (peekT <= 0) { peekT = 30; openSlot(`Do you want to stay in ${wOf(W.id).name}?`); } }
// back to a free place, after a look around
function backHome() { const p = hereP(), L = WORLDS.filter(w => w.free).sort((a, b) => Math.hypot(a.c[0] - p[0], a.c[1] - p[2]) - Math.hypot(b.c[0] - p[0], b.c[1] - p[2])); goPlace(L[0].id); }
function goPlace(id, y) { const D = WDEF[id], C = zoneOf(id).c, s = D.dock || [0, D.R * .5]; sailTo(C[0] + s[0], C[1] + s[1], { y: s[2] }); }

/* ---------- main loop ---------- */
let last = performance.now(), musT = 1, loadT = 0;
function streamTick(ms) { landTick(camE, 1); const n = cellTick(camE, ms); carpetTick(MODE === 'title' ? camA : hereP(), 1); return n; }
function gameTick(dt) {
  time += dt; shake = Math.max(0, shake - dt); for (const P of ACT) { P.t += dt; for (const m of P.mov) if (m.tick) { const x = m.x, y = m.y, z = m.z, a = m.ry || 0; m.tick(m, dt, time); m.mx = m.x - x; m.my = (m.y || 0) - (y || 0); m.mz = m.z - z; if (m.ry !== undefined && m.ry !== a) { m.dr = m.ry - a; m.c = Math.cos(m.ry); m.s = Math.sin(m.ry); } else m.dr = 0; } }
  if (!paused) { if (MODE === 'roam') { roamTick(dt); shotTick(dt); if (SUB.call) subCome(dt); } else if (MODE === 'sub') { subTick(dt); shotTick(dt); } else if (MODE === 'mini') miniTick(dt); if (MODE !== 'title') { for (const P of ACT) if (P.def.tick) { setO(P); P.def.tick(dt, time, P); } setO(null); airTick(dt); peekTick(dt); } } whereTick(dt); netTick(dt);
  const rb = $('#roepB'), rs = MODE === 'roam' && !SUB.call && Math.hypot(SUB.p[0] - PL.x, SUB.p[2] - PL.z) > 11; if (rb.hidden === rs) rb.hidden = !rs; PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; music(); missionCard(); }
}
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = Math.max(0, (now - last) / 1000); last = now; if (!READY || BUSY || document.hidden) { PF.skip = 1.5; return; } if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && MODE !== 'mini') { E.setQ(PF.next); PF.next = undefined; bakeNow = 1; PF.skip = 2; }
  gameTick(dt); camera(dt); lightTick(dt); streamTick(SUB.auto ? 9 : 5); bakeTick(dt); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); drawAll(dt); markers(); bubble(dt); if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}

/* ---------- building the sea ---------- */
async function buildSeaWorld(prog) {
  const br = () => new Promise(r => setTimeout(r, 0)); for (const Z of ZONES) { const D = WDEF[Z.id]; if (!D) continue; for (const f of D.flats || []) FLATS.push([f[0] + Z.c[0], f[1] + Z.c[1], ...f.slice(2)]); } for (const f of WDEF.sea.flats || []) FLATS.push(f); await makeHeights(br, p => prog(p * .45));
  SEA = mkPlace('sea', WDEF.sea, [0, 0], 9999); for (const Z of ZONES) { const D = WDEF[Z.id]; if (!D) continue; PLACES[Z.id] = mkPlace(Z.id, D, Z.c, Z.r); } ACT = [SEA, ...Object.values(PLACES)];
  { const K = planner(SEA); WDEF.sea.plan(K, SEA); SEA.K = K; } let i = 0; for (const id in PLACES) { const P = PLACES[id], K = planner(P), D = P.def; K.big = D.big; npcPlan(K, P, D); D.plan(K, P); findPlan(K, P, D); P.K = K; prog(.45 + .15 * ++i / 10); await br(); } if (WDEF.sea.plan2) WDEF.sea.plan2(SEA.K, SEA); makeChunks(); buildSea(); prog(.66); await br();
}
async function start0() {
  laadP(.02); await wait(.02); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} await buildSeaWorld(p => laadP(.02 + p * .9)); const q = /[?&]w=(\w+)/.exec(location.search); if (q && PLACES[q[1]]) S.at = q[1]; if (!paidOK(S.at) || !PLACES[S.at]) S.at = 'cheese';
  MODE = 'title'; [camE, camA] = titleCam(); W = PLACES.cheese; whereTick(0, 1); lightTick(0, 1); setSky(skyWant(camE[0], camE[2])); landTick(camE, 100); cellTick(camE, 999, 150); laadP(.8); await wait(.01); while (!E.small()) await wait(.02); await E.settle(9); laadP(.93); await wait(.01); E.resize(); camCut = 1; camera(.016); bakeNow = 1; bakeTick(1); drawAll(.001); await E.drawn(8); laadP(1);
}
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
(async () => { await start0(); READY = true; BUSY = 0; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); /* a slow computer: keep a light version at hand */ })();
requestAnimationFrame(mainFrame);
// where you begin: at the place where you were, or on the beach of Home Island
function putMe(id) { const P = PLACES[id], D = P.def, C = P.c, s = D.start; PL.x = C[0] + s[0]; PL.z = C[1] + s[1]; PL.y = s[3] ?? floorAt(PL.x, PL.z); PL.wet = PL.y < -1.1 ? 1 : 0; PL.yaw = camYaw = s[2] || 0; PL.vel = [0, 0]; PL.vy = 0; PL.air = false; PL.ride = null; PL.pit = PL.roll = 0; PL.s = 1; PL.top = PL.wet ? 0 : 1; PL.camY = PL.y; const u = D.sub || [s[0] + 6, s[1] + 4, 0]; SUB.p = [C[0] + u[0], u[3] ?? clamp(gh(C[0] + u[0], C[1] + u[1]) + 5, -70, -.55), C[1] + u[1]]; SUB.yaw = u[2] || 0; SUB.v = 0; SUB.auto = null; SHOT = null; camCut = 1; }
$('#start').addEventListener('click', async () => {
  if (!READY || BUSY) return; AU.unlock(); SND.go(); const gat = $('#gat'); gat.hidden = false; void gat.offsetWidth; gat.classList.add('in'); await wait(.4); BUSY = 1; try { putMe(S.at); MODE = 'roam'; NEAR = false; camera(.016); whereTick(0, 1); lightTick(0, 1); setSky(skyWant(camE[0], camE[2])); landTick(camE, 100); await wait(.01); cellTick(camE, 999, 95); await E.settle(9); bakeNow = 1; camera(.016); bakeTick(1); drawAll(.001); await E.drawn(6); } catch (e) { console.error(e); } BUSY = 0; last = performance.now(); PF.skip = 2.5; $('#titel').hidden = true; $('#balk').hidden = false; gat.classList.remove('in'); setTimeout(() => { gat.hidden = true; }, 420); PL.frozen = false; roamControls(); mcK = ''; missionCard(); hud(); music(); questItems();
  if (!S.intro) { S.intro = true; save(); setTimeout(() => { if (MODE === 'roam') say('The sea! Come on, let\'s dive in!', 'me', 3); }, 2600); setTimeout(() => { if (MODE === 'roam') hint('Walk and swim with the stick · ⬆ up and jump · ⬇ dive down', 6); }, 5600); setTimeout(() => { if (MODE === 'roam') hint('Follow the orange 💬 to Puff the Pufferfish!', 5); }, 13500); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) setTimeout(() => { starsUp(10, mePos()); SND.win(); banner('🎁 Daily gift!', '+10 ⭐'); }, 2600); } S.lastDay = dayKey(); save(); checkDivers();
});
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); }); $('#roepB').addEventListener('click', () => callSub()); addEventListener('keydown', e => { if (e.code === 'KeyQ' && e.target.tagName !== 'INPUT' && !anyOpen()) callSub(); });
window.SQ = { S, PL, SUB, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, up(v) { input.hold = !!v; }, down(v) { input.down = !!v; }, tp(x, y, z, yaw) { PL.x = x; PL.z = z; PL.y = Math.max(y ?? -999, floorAt(x, z, y ?? 1e9)); PL.wet = PL.y < -1.1 ? 1 : 0; if (yaw !== undefined) PL.yaw = camYaw = yaw; PL.air = false; PL.vel = [0, 0]; PL.vy = 0; camCut = 1; }, hopIn, hopOut, callSub, sailTo, goPlace, startMini, endMini, openMap, openPas, openKast, openSlot, openCard, closeCard, drawSettings, talkNpc, fishPhoto, questDone, get MODE() { return MODE; }, get W() { return W; }, get NEAR() { return NEAR; }, get MINI() { return MINI; }, get BUSY() { return BUSY; }, get READY() { return READY; }, get use() { return use; } };
