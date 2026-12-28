'use strict';
/* Rex Rangers: drawing the islands, the camera, the labels, the compass, the picture quality and the main loop. */
const KIDS_ = 1.15, merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, CAMS = null, camF = .95, bakeNow = 1, READY = false, LOADING = 1;
const bakeAt = { x: 1e9, z: 1e9, r: 0, t: 0, sig: '' }, UP = [0, 1, 0];

let hopFrom = [0, 0, 0], hopT = 0;
/* ---------- the scenery around the camera: fine close by, simple far away; new pieces are made a few at a time ---------- */
function scenery(dt) {
  const e = camE, fly = MODE === 'sub' || MODE === 'enter', h = e[1] - Math.max(0, gh(e[0], e[2])), many = LOADING ? 999 : 1; if (V.dist(e, hopFrom) > 40) hopT = 1.2; hopFrom = e; hopT -= dt; // just flown to another place: make the ground there quickly
  landTick(e, LOADING ? 999 : hopT > 0 ? 4 : E.q === 2 ? 2 : 1); groveTick(e, many); if (h < 45) carpetTick(fly ? e : mePosAny(), LOADING ? 99 : 1); if (!LOADING) { let b = null, bd = 1e9; for (const Z of ZONES) { if (Z.built === 2) continue; const d = Math.hypot(Z.c[0] - e[0], Z.c[1] - e[2]) - Z.r; if (d < bd) { bd = d; b = Z; } } if (b) buildStep(b, bd < 260 ? 3 : 1); }
  // shadows of everything that stands still: painted again when you are somewhere else, or when something new appeared
  const c = fly ? SUB.pos : MODE === 'title' ? camA : mePosAny(), R = fly ? 230 : E.q === 2 ? 118 : 96; bakeAt.t -= dt; const mv = Math.hypot(c[0] - bakeAt.x, c[2] - bakeAt.z); let dirty = bakeNow || mv > R * .42 || R !== bakeAt.r; if (!dirty && bakeAt.t < 0) { bakeAt.t = .8; const s = sceneSig(c, R); if (s !== bakeAt.sig) { dirty = 1; bakeAt.sig = s; } }
  if (dirty) { bakeNow = 0; bakeAt.x = c[0]; bakeAt.z = c[2]; bakeAt.r = R; bakeAt.t = .8; bakeAt.sig = sceneSig(c, R); const y = Math.max(0, gh(c[0], c[2])); E.bake(ENV, [c[0] - R, c[2] - R, c[0] + R, c[2] + R], -4, Math.min(120, y + (fly ? 95 : 62))); }
}
const sceneSig = (c, R) => { let s = ''; for (const g of GROVES) if (g.on === 1 && Math.abs(g.c[0] - c[0]) < R + 40 && Math.abs(g.c[2] - c[2]) < R + 40) s += g.k + ','; for (const Z of ZONES) if (Z.built === 2 && Math.hypot(Z.c[0] - c[0], Z.c[1] - c[2]) < Z.r + R) s += Z.id; for (const C of CHUNKS) if (C.lod === 0 && Math.hypot(C.c[0] - c[0], C.c[2] - c[2]) < R + 40) s += '.'; return s; };

/* ---------- drawing ---------- */
const signTex = {}, signOf = s => { const t = TRX(s.txt); return signTex[t] || (signTex[t] = textTex([t.toUpperCase()], { c: '#fff3d0', w: 640, h: 160, fs: 104, ...s.o })); };
const turn = (x, z) => Math.atan2(camE[0] - x, camE[2] - z) + Math.sin(time * 2.1 + x) * .8; // flat things swing to and fro, so you always see what they are
const faceMe = Z => { const p = MODE === 'title' ? camE : mePosAny(); return Math.atan2(p[0] - Z.home[0], p[2] - Z.home[1]); };
function drawPlace(Z, dt) {
  const d = eyeD(...Z.c); if (d > 300) return; for (const s of Z.signs) if (Math.hypot(s.M[12] - camE[0], s.M[14] - camE[2]) < 95) E.draw(QUADM, s.M, { tex: signOf(s), noSh: true, alpha: .999 });
  if (MODE === 'title') return; const run = RACE && RACE.Z === Z && RACE.wait <= 0 ? RACE.run : null; Z.fy = Z.fy === undefined ? faceMe(Z) : Z.fy + clamp(angDiff(faceMe(Z), Z.fy), -1.7 * dt, 1.7 * dt); const a = act.who === Z.who && act.t >= 0 ? act.t : -1, sc = Z.who === 'lake' ? 1.05 : 1.25;
  if (eyeD(...Z.home) < (E.q ? 190 : 120)) { if (run) CH[Z.who].draw(T(run.x, gh(run.x, run.z), run.z, 0, run.yaw, 0, .95), time, -1, { mv: run.ph }); else CH[Z.who].draw(T(...Z.homePos, 0, Z.fy, 0, sc), time + Z.r, a); }
  if (Z.train && d < 200) drawBruno(Z); drawSnack(Z, dt); drawNotes(Z); if (!open_(Z)) return; const q = curQ(Z);
  if (q) q.items.forEach((it, i) => { if (it.got && q.type !== 'visit' || eyeD(it.x, it.z) > 120) return; if (q.type === 'visit') { const b = npcAct[i]; CH[Z.who].draw(T(...it.pos, 0, Math.atan2(mePosAny()[0] - it.x, mePosAny()[2] - it.z), 0, Z.who === 'lake' ? .4 : .55), time + i * 1.7, b != null ? b : -1, { baby: 1 }); return; }
    E.draw((ITEM[q.mesh] || ITEM.star)(), X(T(...it.pos), T(0, .55 + Math.sin(time * 2.5 + i) * .2, 0, 0, turn(it.x, it.z), 0, (ITSC[q.mesh] || 1.3) * .95)), { ...OL, em: .12 }); if (Math.random() < .03) PT.add({ p: [it.x + rr(-.7, .7), it.pos[1] + rr(.3, 1.6), it.z + rr(-.7, .7)], k: 2, c: [1, .95, .7], s0: .08, s1: .34, life: .7 }); });
  if (RACE && RACE.Z === Z) RACE.items.forEach(it => { if (!it.got) E.draw(starM3, T(it.pos[0], it.pos[1] + Math.sin(time * 3 + it.x) * .2, it.pos[2], 0, turn(it.x, it.z), 0, 1.5), { ...OL, em: .15 }); });
  for (const s of Z.stars) { if (s.got > 0) s.got -= dt; else if (eyeD(s.p[0], s.p[2]) < 75) E.draw(starM3, T(s.p[0], s.p[1] + Math.sin(time * 2.6 + s.p[0]) * .14, s.p[2], 0, turn(s.p[0], s.p[2]), 0, .85), { ...OL, em: .12 }); }
  if (!S.secrets.includes(Z.id) && eyeD(...Z.secret) < 80) { E.draw(ammoM, T(...atG(Z.secret[0], Z.secret[1], 1.5 + Math.sin(time * 2) * .2), 0, time * 1.6, 0, 1.15), { ...OL, em: .15 }); if (Math.random() < .06) PT.add({ p: atG(Z.secret[0] + rr(-1, 1), Z.secret[1] + rr(-1, 1), rr(.5, 2.4)), k: 2, c: [1, .85, .3], s0: .1, s1: .45, life: .9 }); }
}
function drawSky(dt) {
  const me = mePosAny();
  for (const s of STARS) { if (s.got > 0) { s.got = Math.max(0, s.got - dt); continue; } if (V.dist(s.p, camE) < 260) E.draw(starM3, T(...s.p, 0, turn(s.p[0], s.p[2]), 0, 2.2), { ...OL, em: .15 }); }
  for (const s of SHEEP) { if (S.sheep.includes(s.id) || V.dist(s.p, camE) > 330) continue; let p = add(s.p, [0, Math.sin(time * 1.3 + s.ph) * .8, 0]), k = 2; if (s.beam) { s.beam += dt / .8; p = mix3(p, add(me, [0, 1.2, 0]), ease(Math.min(1, s.beam))); k = 2 * (1 - Math.min(1, s.beam) * .85); if (s.beam >= 1) { s.beam = 0; S.sheep.push(s.id); starsUp(2, me); checkDivers(); pop($('#schapen')); say(S.sheep.length >= sheepTotal ? 'ALL the lost eggs are rescued! What a hero!' : pick(['A lost dino egg! +2 ⭐', 'Got it! A mama dino will be so happy!', 'Egg rescued! +2 ⭐']), 'me', 2.4); setTimeout(() => hint('🐣 Bring the egg to the warm nest at Ranger Camp: it will hatch!', 4.5), 2600); continue; } }
    const M = T(...p, 0, time * .5 + s.ph, Math.sin(time * 2 + s.ph) * .12, k); E.draw(eggBasketM, M, OL); E.draw(eggOf(s.id), X(M, T(0, .28, 0, 0, 0, .2, .86)), OL); if (!s.beam) { E.draw(cloudM3, T(p[0], p[1] - 1.9, p[2], 0, s.ph, 0, 1.1, .8, 1), { noSh: true }); if (Math.random() < .06) PT.add({ p: add(p, [rr(-1.5, 1.5), rr(-1, 2), rr(-1.5, 1.5)]), k: 2, c: [1, .95, .7], s0: .2, s1: .9, life: 1 }); } }
  for (const r of RINGS) { if (r.t > 0) r.t -= dt; if (V.dist(r.p, camE) > 300) continue; const a = r.t > 0 ? Math.max(0, 1 - (25 - r.t) * 1.6) : 1; if (a > 0) E.draw(ringM3, T(...r.p, Math.sin(time + r.yaw) * .1, r.yaw + time * .3, time * .4, 3.2 * (r.t > 0 ? 2 - a : 1)), { ...OL, alpha: a < 1 ? a : 1 }); }
  for (const c of CHESTS) { if (eyeD(c.x, c.z) > 190) continue; const got = S.chests.includes(c.id); if (c.o > 0 && c.o < 1) c.o = Math.min(1, c.o + dt * 1.8); const o = got ? c.o || 1 : 0, M = T(...c.p, 0, c.yaw, 0, 1.35); E.draw(crateM, M, OL); E.draw(crateLidM, X(M, T(0, 1.15, -.62, -o * 1.9)), OL); if (!got) { E.draw(starM3, T(c.p[0], c.p[1] + 2.9 + Math.sin(time * 2 + c.id) * .2, c.p[2], 0, turn(c.p[0], c.p[2]), 0, .9), { ...OL, em: .15 }); } else if (o > .3) E.draw(ITEM.bone(), X(M, T(0, 1.1 + Math.sin(time * 2) * .05, 0, 0, time, .4, .8)), OL); }
}
function drawMe(dt) {
  const look = myLook(), hat = myHat(), talk = sayWho === 'me' && sayT > .4;
  if (MODE === 'sub') { drawSub(T(...SUB.pos, 0, SUB.yaw, SUB.roll), SHOP.paint.find(x => x.id === S.paint), look, hat, boosting ? 1.4 : .35); return; }
  const k = MODE === 'enter' ? ease(Math.min(1, TR_.t)) : 0; if (MODE === 'enter') { const p = mix3(TR_.from, add(SUB.pos, [0, .14, 0]), k); p[1] += Math.sin(k * Math.PI) * 1.6; if (k < .98) drawKid(look, { M: T(...p, 0, PLY.yaw, 0, KIDS_), t: time, anim: 'spring', hat }); }
  drawSub(T(...SUB.pos, 0, SUB.yaw, 0), SHOP.paint.find(x => x.id === S.paint), k > .98 ? look : null, hat, SUB.call ? .6 : 0); if (MODE === 'enter') return;
  if (PLY.mount) { drawRide(PLY.mount, look, hat); return; }
  const M = T(PLY.x, PLY.y, PLY.z, 0, PLY.yaw, 0, KIDS_); if (MODE === 'scope') return; const dance = PLY.anim === 'dans';
  drawKid(look, { M: PLY.ride ? T(PLY.x, PLY.y + .02, PLY.z, 0, PLY.yaw, 0, 1.12) : M, t: time, anim: PLY.anim, ph: PLY.ph, hat, dizzy: dizzy > 0, talk, mood: PLY.air || dance ? 'lach' : undefined, up: PLY.swim ? 0 : undefined });
  if (PLY.glide > 0 && PLY.air) E.draw(ITEM.leaf(), X(M, T(0, 2.0, -.35, Math.PI / 2 - .25, 0, Math.sin(time * 3) * .1, 2.1)), OL);
  if (dizzy > 0) for (let i = 0; i < 4; i++) { const a = time * 5 + i * TAU / 4; E.draw(starM3, T(PLY.x + Math.cos(a) * .62, PLY.y + 2.2, PLY.z + Math.sin(a) * .62, 0, a * 2, 0, .2), { noSh: true }); }
}
/* the title: George and his friends at Ranger Camp */
const TTX = 1.5, TTZ = 63, titleP = (x, z) => [TTX + x, gh(TTX + x, TTZ + z), TTZ + z];
function drawTitle() {
  const tall = innerWidth < innerHeight, up = time % 12 > 9, f = (x, z, s, yw) => T(...titleP(x, z), 0, yw, 0, s); if (up && time % 12 < 9.05) burst(add(titleP(0, 0), [0, 2.4, 0]), 26);
  drawKid(myLook(), { M: f(0, .4, 1.5, Math.sin(time * .5) * .15), t: time, anim: up ? 'juich' : time % 12 < 4 ? 'zwaai' : 'sta', hat: S.hat, mood: 'lach' }); const A = k => up ? (time % 12 - 9) / 3 : -1;
  if (tall) { CH.volcano.draw(f(2.5, -3.4, 1, -.35), time, A()); CH.fern.draw(f(-3.1, -2.8, .95, .5), time + 3, A()); CH.camp.draw(f(-1.75, .5, .62, .4), time + 2, A()); CH.canyon.draw(f(1.85, .9, .5, -.4), time + 5, A(), { baby: 1 }); CH.lake.draw(f(.6, -11, innerWidth / innerHeight > .6 ? .72 : .95, .1), time, A()); }
  else { CH.volcano.draw(f(7.0, -5.4, 1.18, -.46), time, A()); CH.plains.draw(f(-5.2, -1.2, 1.05, .55), time + 3, A()); CH.camp.draw(f(-2.1, .5, .72, .35), time + 2, A()); CH.lake.draw(f(13.6, -13, 1.1, -.5), time, A()); if (E.q) { CH.canyon.draw(f(2.2, 1.1, .55, -.4), time + 5, A(), { baby: 1 }); CH.fern.draw(f(-3.6, 2.0, .34, .6), time + 1, A(), { baby: 1 }); CH.honk.draw(f(-9.6, -4.6, 1, .7), time + 7, A()); } }
  drawSub(T(TTX + (tall ? -4.5 : -13), gh(TTX, TTZ) + (tall ? 9 : 7.2) + Math.sin(time * .6) * .5, TTZ + (tall ? -16 : -15), 0, .55 + Math.sin(time * .3) * .15, 0), SHOP.paint.find(x => x.id === S.paint), null, null, .4);
}
const titleCam = () => { const tall = innerWidth < innerHeight, a = Math.sin(time * .16) * .16, r = tall ? 11.5 : 11, y = gh(TTX, TTZ); return [[TTX + Math.sin(a) * r, y + (tall ? 2.6 : 2.1) + Math.sin(time * .21) * .15, TTZ + Math.cos(a) * r], [TTX, y + (tall ? 2.6 : 1.95), TTZ - 1], tall ? .98 : .72]; };

const mad3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
function drawAll(dt) {
  if (MODE === 'title') drawTitle(); for (const Z of ZONES) drawPlace(Z, dt); drawMuseum(); if (MODE !== 'title') { drawSky(dt); drawMe(dt); ridesTick(dt); babyTick(dt); drawDigs(); drawNest(dt); shotTick(dt); drawFriends(); } lifeTick(dt);
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = mePosAny(), mo = PLY.mount || (PLY.ride ? { def: { rad: 2.4, s: 1 } } : null), cp = mo ? mad3([pm[0], pm[1] + 2, pm[2]], V.norm(V.sub(camE, [pm[0], pm[1] + 2, pm[2]])), mo.def.jeep ? 2.6 : 2 + mo.def.rad * 2) : null, clr = MODE === 'walk' && !CAMS && !window.CAMF ? cp ? [...cp, 2] : [pm[0], pm[1] + 1.2, pm[2], 1.3] : null, // things between you and the camera become see-through (but not the animal that you ride)
     fly = MODE === 'sub' || MODE === 'enter';
  VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: UP, fov: camF, far: 1500, near: fly ? .5 : .28, focus: fly ? SUB.pos : MODE === 'title' ? [TTX, 3, TTZ] : pm, size: fly ? 34 : MODE === 'title' ? 17 : PLY.mount || PLY.ride ? 24 : 17 }; E.fx.ao = .75; E.render([VIEW], ENV, time);
}

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .5 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.h > 90 || (s.r && s.r < 1.8)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.25, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
function camera(dt) {
  let eye, at_, f = .95, k = 5; const tall = innerWidth < innerHeight;
  if (CAMS) { eye = CAMS.eye(); at_ = CAMS.at(); f = CAMS.fov || .8; k = CAMS.k || 4; }
  else if (MODE === 'scope') { eye = scopeEye(); const d = [Math.sin(SCOPE.yaw) * Math.cos(SCOPE.pitch), Math.sin(SCOPE.pitch), Math.cos(SCOPE.yaw) * Math.cos(SCOPE.pitch)]; at_ = add(eye, mul(d, 60)); f = .26; k = 60; }
  else if (MODE === 'sub') { const d = fwd(SUB.yaw, 0), b = tall ? 27 : 22; eye = add(add(SUB.pos, mul(d, -b)), [0, tall ? 13 : 9.5, 0]); at_ = add(add(SUB.pos, mul(d, 9)), [0, tall ? 3.4 : 4, 0]); k = 4; f = tall ? 1.02 : .95; }
  else if (MODE === 'walk' || MODE === 'enter') { const p = MODE === 'enter' ? mix3(TR_.from, SUB.pos, ease(Math.min(1, TR_.t))) : mePos(), R = PLY.mount, big = R ? (R.def.jeep ? 1.8 : R.fl ? 5 : 1.6 + R.def.rad * 1.3) : PLY.ride ? 5 : PLY.glide > 0 ? 3 : 0, back = (tall ? 9.4 : 7.7) + big, h = (tall ? 4.7 : 3.9) + big * .5, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)]; eye = add(add(p, mul(cf, -back)), [0, h, 0]); at_ = add(add(p, [0, 1.4 + big * .18, 0]), mul(cf, 4)); k = 6; if (MODE === 'walk') eye = camClip(add(p, [0, 1.9 + big * .3, 0]), eye); }
  else [eye, at_, f] = titleCam();
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; }
  if (MODE !== 'scope' && !window.CAMF) eye[1] = Math.max(eye[1], Math.max(0, gh(eye[0], eye[2])) + 1.1); const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 3));
  if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.4)); } if (MODE !== 'scope' && !window.CAMF) camE[1] = Math.max(camE[1], Math.max(0, gh(camE[0], camE[2])) + .9);
}

/* ---------- labels above things ---------- */
// how far the buttons, the mission and the compass reach down between two places on the screen
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, $('#kompas .bol')].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
for (const Z of ZONES) { Z.el = document.createElement('div'); Z.el.className = 'merk plek'; merkDiv.append(Z.el); }
const subEl = document.createElement('div'); subEl.className = 'merk'; subEl.innerHTML = '<i>🎈</i><small></small>'; merkDiv.append(subEl);
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const on = !behind && Math.abs(x) < .94 && Math.abs(y) < .86; if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), innerHeight - 60); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}
function markers() {
  const play = MODE === 'walk' || MODE === 'sub', me = mePosAny(), g = goal();
  for (const Z of ZONES) { const d = Math.hypot(me[0] - Z.c[0], me[2] - Z.c[1]), h = `<b>${open_(Z) ? '' : '🔒 '}${ZEM[Z.id]} ${Z.name}</b><small></small>`; if (Z.el._h !== h) { Z.el.innerHTML = h; Z.el._h = h; Z.el._w = 0; } Z.el.classList.toggle('doel', Z === g); const sc = MODE === 'scope', near = MODE === 'sub' ? 340 : 0; place(Z.el, at(Z.c[0], Z.c[1], sc ? 10 : 24), sc && Z !== ZH || play && !CAMS && Z !== ZH && (d < near || Z === g), sc ? '' : Math.round(d / 10) * 10 + ' m', !sc && Z === g); }
  place(subEl, add(SUB.pos, [0, 11, 0]), MODE === 'walk' && !CAMS && Math.hypot(me[0] - SUB.pos[0], me[2] - SUB.pos[2]) > 40, Math.round(V.dist(me, SUB.pos)) + ' m', false); poolN = 0;
  if (MODE === 'sub') for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && V.dist(me, s.p) < 150) place(poolEl('<i>🥚</i>'), add(s.p, [0, 4, 0]), true, null, false);
  if (MODE === 'walk' && ZH && !CAMS && PLY.y - gh(PLY.x, PLY.z) < 30) { const Z = ZH, q = curQ(Z);
    if (open_(Z) && q && !(RACE && RACE.Z === Z)) { if (ready(Z, q)) place(poolEl('<i>💬</i>', 'doel'), add(Z.homePos, [0, Z.who === 'lake' ? 9 : 5.4, 0]), true); else if (q.type === 'compass') q.items.forEach(it => { if (!it.got && V.dist(me, it.pos) < 22) place(poolEl(`<i>${q.icon}</i>`, 'doel'), add(it.pos, [0, 2.6, 0]), true); }); else if (q.type === 'race') place(poolEl(`<i>${q.icon}</i>`, 'doel'), add(Z.homePos, [0, 5.4, 0]), true, null, V.dist(me, Z.homePos) > 14); else if (q.type === 'ride') place(poolEl(`<i>${q.icon}</i>`, 'doel'), add(carPos(Z), [0, 8, 0]), !PLY.ride);
      else { let off = 0; q.items.map(it => ({ it, d: V.dist(me, it.pos) })).filter(o => !o.it.got).sort((x, y) => x.d - y.d).forEach(({ it, d }, k) => { if (d > 38 && k > 1) return; const w = add(it.pos, [0, q.type === 'visit' ? 2.9 : 2.3, 0]), r = E.project(VIEW, w), on = r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight; if (on || off++ < 1) place(poolEl(`<i>${q.icon}</i>`, 'doel'), w, true); }); } }
    if (RACE && RACE.Z === Z && RACE.wait <= 0) { let off = 0; RACE.items.filter(i => !i.got).sort((a, b) => V.dist(me, a.pos) - V.dist(me, b.pos)).forEach(it => { const r = E.project(VIEW, it.pos), on = r.ok && r.x > 20 && r.x < innerWidth - 20; if (on || off++ < 1) place(poolEl('<i>⭐</i>'), add(it.pos, [0, 1.5, 0]), true); }); }
    if (!(RACE && RACE.Z === Z)) { for (const ph of Z.photos) { const d = Math.hypot(me[0] - ph.x, me[2] - ph.z), got = S.photos.includes(ph.id); if (d < (got ? 16 : 46)) place(poolEl(got || d < 24 ? `<b>${got ? '' : '📸 '}${ph.name}</b>` : '<i>📸</i>', got ? '' : 'nieuw'), atG(ph.x, ph.z, Math.min(ph.up, 9)), true, null, false); }
      if (open_(Z)) for (const D of Z.digs) if (!S.digs.includes(D.id) && Math.hypot(me[0] - D.x, me[2] - D.z) < 34) place(poolEl('<i>⛏️</i>'), [D.x, D.y + 2.9, D.z], true, null, false);
      const dA = V.dist(me, Z.airPos); if (dA < 34) place(poolEl(dA < 13 ? '<b>🔥 Ranger station</b>' : '<i>🔥</i>'), add(Z.airPos, [0, 5.9, 0]), true, null, false);
      for (const R of RIDE) if (R !== PLY.mount && R.Z === Z && (open_(Z) || R.def.jeep) && Math.hypot(me[0] - R.x, me[2] - R.z) < 20 && !PLY.mount) place(poolEl(`<b>${R.def.jeep ? '🚙 The jeep' : '🦖 ' + R.def.name}</b>`), [R.x, R.y + (R.def.jeep ? 3 : FH[R.who][0] * R.def.s + .5), R.z], true, null, false);
      if (open_(Z) && S.fed[Z.id] !== dayKey() && !(Z.snack && Z.snack.on) && V.dist(me, Z.homePos) < 16) place(poolEl('<i>🍽️</i>'), [Z.home[0] - 4.6, Z.homePos[1] + 2, Z.home[1] + 2.4], true, null, false); if (Z.snack && Z.snack.on) for (const p of Z.snack.L) if (!p.t) place(poolEl(`<b>${p.f}</b>`, 'nieuw'), [p.x, p.y - .1, p.z], true);
      if (Z.song && Z.song.on) { const n = Z.notes[TUNE[Z.song.i]]; place(poolEl('<i>⬇️</i>', 'doel'), [n.x, gh(n.x, n.z) + 1.9 + Math.sin(time * 6) * .2, n.z], true); } if (Z.nest && V.dist(me, [Z.nest[0], me[1], Z.nest[1]]) < 26) place(poolEl(`<b>${S.sheep.length > S.babies.length ? '🐣 Hatch an egg' : '🥚 Warm nest'}</b>`, S.sheep.length > S.babies.length ? 'nieuw' : ''), [Z.nest[0], gh(...Z.nest) + 5.6, Z.nest[1]], true, null, false); if (Z.scope && PLY.y - gh(PLY.x, PLY.z) < 7 && Math.hypot(me[0] - 34, me[2] - 46) < 22) place(poolEl('<i>🔭</i>'), [Z.scope[0], Z.homePos[1] + Z.scopeY + 5, Z.scope[1]], true, null, false); } }
  if (play) friendMarkers(); for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function bubble(dt) {
  if (sayT <= 0 || CAMS && sayWho !== 'npc') { if (!praat.hidden) praat.hidden = true; if (sayT > 0) sayT -= dt; return; } sayT -= dt; let p; if (sayWho === 'npc' && sayAt) p = sayAt; else if (sayWho === 'me' || !sayWho) p = MODE === 'sub' ? add(SUB.pos, [0, 3.4, 0]) : add(mePos(), [0, PLY.mount ? FH[PLY.mount.who][0] * PLY.mount.def.s * .75 + 2.4 : 2.9, 0]); else { const Z = zoneOf(sayWho), r = RACE && RACE.Z === Z && RACE.wait <= 0 ? RACE.run : null; p = r ? [r.x, gh(r.x, r.z) + 4, r.z] : add(Z.homePos, [0, Z.who === 'lake' ? 11 : FH[Z.who][0] * 1.25 + (Z.who === 'volcano' ? 1.7 : .7), 0]); }
  let q = VIEW ? E.project(VIEW, p) : { ok: false }; praat.hidden = false; const w = praat.offsetWidth / 2, h = praat.offsetHeight; if (!q.ok || q.x < -60 || q.x > innerWidth + 60 || q.y < 20 || q.y > innerHeight + 30) q = { x: innerWidth / 2, y: 0 }; praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, h + topY(clamp(q.x, w + 8, innerWidth - w - 8) - w, clamp(q.x, w + 8, innerWidth - w - 8) + w) + 8, innerHeight - 26) + 'px';
}
/* ---------- the compass ---------- */
const kompasRoos = $('#roos'), kompasPijl = $('#kpijl'), kompasTxt = $('#ktekst');
function compassTick() {
  if (MODE === 'title') return; const yaw = MODE === 'sub' ? SUB.yaw : camYaw, view = (Math.atan2(Math.sin(yaw), -Math.cos(yaw)) + TAU) % TAU; kompasRoos.style.transform = `rotate(${-view}rad)`; const here = mePosAny(), Z = ZH, q = Z && open_(Z) ? curQ(Z) : null; let tgt = null, label = '';
  if (q && q.type === 'compass' && !ready(Z, q)) { tgt = q.dir * TAU / 8; label = DIRA[q.dir]; } else if (!Z) { const g = goal(); if (g) { tgt = bearing(here, at(g.c[0], g.c[1])); label = DIRA[dir8(tgt)]; } } kompasPijl.hidden = tgt == null; if (tgt != null) kompasPijl.style.transform = `rotate(${tgt - view}rad)`; const t = label ? `go ${label}` : DIRA[dir8(view)]; if (kompasTxt._t !== t) kompasTxt.textContent = kompasTxt._t = t;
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

/* ---------- main loop ---------- */
let last = performance.now();
function step(dt) {
  time += dt; bonkCD -= dt; warnCD -= dt; hotCD -= dt; shake = Math.max(0, shake - dt); if (act.who) { act.t += dt / 1.6; if (act.t >= 1) act = { who: null, t: -1 }; } for (const k in npcAct) { npcAct[k] += dt / 1.2; if (npcAct[k] > 1) delete npcAct[k]; } for (const Z of ZONES) for (const b of Z.bounce) b.t += dt;
  if (!paused) { if (MODE === 'walk') walk(dt); else if (MODE === 'sub') drive(dt); else if (MODE === 'scope') scopeTick(dt); else if (MODE === 'enter') { TR_.t += dt / .7; if (TR_.t >= 1) { MODE = 'sub'; TR_ = null; controls('sub'); SUB.speed = 2; SUB.vy = 5; hud(); music(); hint('Steer with the stick · hold 🔥 UP to climb · stick down to sink · land to hop out', 5); } } subTick(dt); if (MODE !== 'title' && MODE !== 'scope') zoneTick(dt); }
  digTick(dt); PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; if (MODE !== 'title') { music(); if (!ZH) missionCard(); } }
}
let musT = 1;
function mainFrame(now) {
  requestAnimationFrame(mainFrame); const raw = (now - last) / 1000; last = now; if (!READY || document.hidden) { PF.skip = 1.5; return; } if (saveT > 0 && (saveT -= raw) <= 0) reallySave(); if (E.want !== E.cur && E.best()) PF.skip = 2.5;
  const idle = perf(raw), dt = Math.min(.05, raw); if (idle) return; if (PF.next !== undefined && MODE === 'walk') { E.setQ(PF.next); PF.next = undefined; bakeNow = 1; PF.skip = 2; }
  step(dt); camera(dt); netTick(dt); if (PICQ.length) { picTick(); PF.skip = 1; } E.resize(); makeLow(1); scenery(dt); mapStep(1); drawAll(dt); markers(); bubble(dt); compassTick(); if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (DEBUG) { $('#fps').textContent = `${Math.round(1 / Math.max(.001, raw))} fps · q${E.q} · ${E.scale.toFixed(2)} · ${Math.round(E.cntT / 1000)}k · ${E.cntD}`; $('#fps').hidden = false; }
}

/* ---------- start ---------- */
function placeStart() { const Z = ZONES[0]; SUB.pos = add(Z.dockPos, [0, .12, 0]); SUB.yaw = 2.2; PLY.x = 7; PLY.z = 60; PLY.y = floorAt(7, 60); PLY.yaw = camYaw = Math.PI + .12; }
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; }, breathe = () => Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), wait(.2)]);
(async () => {
  laadP(.03); await breathe(); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} setWeather(S.wx && WEATHERS[S.wx] ? S.wx : clockWX()); placeStart(); laadP(.1); await breathe(); buildSea(); laadP(.2); await breathe(); buildRivers(); buildLava(); laadP(.26); await breathe(); plantWild(); laadP(.34); await breathe();
  [camE, camA] = titleCam(); camF = .9; { let n = 0; while (buildStep(ZONES[0], 2)) { if (++n % 3 === 0) { laadP(.34 + .22 * Math.min(1, n / 40)); await breathe(); } } } laadP(.58); await breathe(); landTick(camE, 999); laadP(.7); await breathe(); groveTick(camE, 999); laadP(.8); await breathe(); while (!E.small()) await wait(.02); await E.settle(9); laadP(.92); await breathe();
  E.resize(); scenery(.001); drawAll(.001); await E.drawn(8); LOADING = 0; laadP(1); READY = true; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); // a slow computer: keep a light version at hand
})();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', () => {
  if (!READY) return; AU.unlock(); $('#titel').hidden = true; $('#balk').hidden = false; $('#kompas').hidden = false; MODE = 'walk'; camCut = 1; controls('walk'); hud(); checkDivers(); zoneTick(0); missionCard(); music(); BABY.p = [PLY.x, PLY.y, PLY.z + 2];
  if (!S.introDone) { S.introDone = 1; save(); setTimeout(() => hint('Welcome to Ranger Camp! 🏕️ Walk with the stick · tap JUMP to jump', 5), 1200); setTimeout(() => { if (MODE === 'walk') hint('🧭 Your compass (top right) shows NORTH, EAST, SOUTH and WEST!', 5.5); }, 8000); setTimeout(() => { if (MODE === 'walk') hint('Hop in your 🎈 dino balloon to fly to the other islands!', 5); }, 16000); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) setTimeout(() => { starsUp(5, mePos()); SND.win(); banner('🎁 Daily gift!', '+5 ⭐'); }, 2400); } S.lastDay = dayKey(); save();
});
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); });
hud(); window.RR = { S, PLY, SUB, ZONES, RIDE, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, pow: () => { input.powHit = true; }, tp(x, z, yaw = 0) { PLY.x = x; PLY.z = z; PLY.y = floorAt(x, z); PLY.yaw = camYaw = yaw; PLY.air = false; PLY.vel = [0, 0]; camCut = 1; }, to(id, dx = 0, dz = 9, yaw = Math.PI) { const Z = zoneOf(id); this.tp(Z.home[0] + dx, Z.home[1] + dz, yaw); }, unlock() { S.unlocked = true; save(); }, get MODE() { return MODE; }, get ZH() { return ZH; }, get use() { return use; }, hopOn, hopOff, openDig, DIGS, openNest, startSnack, startSong, startScope, fireCannon, startRace, startRide, flyTo, openAlbum, openKast, openKaart, erupt, setWeather(w) { setWeather(w); bakeNow = 1; }, answer(ok = true) { const Q = [...document.querySelectorAll('#antw button')]; return Q.length; } };
