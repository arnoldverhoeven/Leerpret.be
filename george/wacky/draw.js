'use strict';
/* Wacky Isle: drawing the world, the camera, the labels, the picture quality, travelling between places and the main loop. */
const merkDiv = $('#merkers'), pool = []; let poolN = 0, VIEW = null, camF = .95, camCut = 1, READY = false, BUSY = 1;

/* ---------- you, your leaf, Wally, the title ---------- */
const bladM = once('zweefblad', b => { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; b.add(G.sheet((u, v) => { const q = a + (v - .5) * .72 * (1 - u * .12), r = .06 + u * 1.35; return [Math.sin(q) * r, .34 - u * u * .5 + Math.cos((v - .5) * Math.PI) * .07 * u, Math.cos(q) * r]; }, 7, 5, .03), T(), k % 2 ? '#5cc23e' : '#48ac36', MT.leaf, { top: '#a8e86a' }); b.add(G.tube([[0, .36, 0], [Math.sin(a) * .7, .26, Math.cos(a) * .7], [Math.sin(a) * 1.3, -.08, Math.cos(a) * 1.3]], .022, 5), T(), '#d8f4a0', MT.leaf); } b.add(G.tube([[0, .34, 0], [.03, -.3, 0], [0, -.95, 0]], .045, 7), T(), '#7ac84a', MT.leaf); });
function drawMe(dt) {
  if (MODE === 'title' || MINI && MINI.hideMe || SHOT && SHOT.hide || PL.car && MODE === 'roam') return; if (PL.ride && PL.ride.draw) PL.ride.draw(PL.ride); if (PL.ride && PL.ride.hideMe) return; const talk = sayWho === 'me' && sayT > .4, s = KIDS_ * PL.s, M = X(T(PL.x, PL.y + .84 * s, PL.z, PL.pit || 0, PL.yaw, PL.roll || 0, s), T(0, -.84, 0)), j = PL.jet || 0;
  drawKid(myLook(), { M, t: time, anim: PL.anim, ph: PL.ph, hat: S.hat, talk, dizzy: PL.dizzy > 0, mood: PL.dizzy > 0 ? 'oh' : PL.mood, k: PL.k, f: PL.mv, jet: 0, pack: 0, apron: MINI && MINI.apron }); if (j > .05 && MODE === 'roam') E.draw(bladM, X(M, T(0, 2.62, .05, Math.sin(time * 3) * .08, time * .3, Math.sin(time * 2.3) * .1, .4 + j * .75, j, .4 + j * .75)), OL);
}
function drawWagen() { if (!W || !W.pad || W.id === 'sea' || MODE === 'title' || cDist(W.pad.x, W.pad.z) > 90) return; const me = PL.ride && PL.ride.hideMe; drawWally(wagenM(), time, { v: WAGEN.v, me, maat: me && WAGEN.mee ? WAGEN.maat : null, sp: WAGEN.sp && time % .3 < .2 }); }
/* the title: you on the beach with a parade of wacky critters */
const titleAt = () => W.def.title, TITW = [{ a: 'olifant', b: 'eend', c: 0, g: { h: 'feest' } }, { a: 'flamingo', b: 'haai', c: 0, g: { f: 'ster' } }, { a: 'aap', b: 'aap', c: 0, g: { h: 'propeller', f: 'bril' } }, { a: 'schaap', b: 'octo', c: 0, g: { n: 'strik' } }, { a: 'pinguin', b: 'eenhoorn', c: 0, g: {} }, { a: 'krab', b: 'panda', c: 0, g: { h: 'kroon' } }];
function drawTitle() {
  const D = titleAt(), up = time % 11 > 8.2, c = W.c, at = (x, z, y = 0) => T(x + c[0], gh(x + c[0], z + c[1]) + y, z + c[1]); { const M = X(at(D.me[0], D.me[2], D.me[1]), T(0, 0, 0, 0, D.me[3] + Math.sin(time * .5) * .14, 0, KIDS_)); if (up && time % 11 < 8.25) burst([M[12], M[13] + 2.4, M[14]], 26); drawKid(myLook(), { M, t: time, anim: up ? 'juich' : time % 11 < 3.4 ? 'zwaai' : 'sta', hat: S.hat, mood: 'lach', pack: 0 }); }
  const L = S.zoo.length > 3 ? S.zoo.slice(-6) : TITW; (innerWidth < innerHeight && D.dieren2 || D.dieren).forEach(([x, z, r, k = 1], i) => { const w = L[i] || TITW[i], q = (time + i * 1.9) % 9; tekenW(X(at(x, z), T(0, 0, 0, 0, r, 0)), w, time + i * 2.3, { k: 1.12 * k, act: up ? 'blij' : q < 2.4 ? 'dans' : q > 7.6 ? 'zwaai' : null, at: q, look: Math.sin(time * .5 + i) * .4 }); }); if (D.wally) { const [x, z, r] = D.wally, h = (time % 14) / 3, u = h < 1 ? h : 1, y = h < 1 ? Math.sin(u * Math.PI) * 5 : 0; drawWally(T(x + c[0], waterY() + y, z + c[1], h < 1 ? -Math.cos(u * Math.PI) * .7 : 0, r, 0), time, { v: h < 1 ? 14 : 3, wet: 1, k: { look: kidLook(S.kid === 'laila' ? 'george' : 'laila') }, sp: h < 1.4 && h > 1 }); if (h > .96 && h < 1.02) splash([x + c[0], waterY(), z + c[1]], 40, 3.2); }
}
const titleCam = () => { const D = titleAt(), C = W.c, tall = innerWidth < innerHeight, c = tall ? D.tall : D.cam, a = Math.sin(time * .16) * .05, e = c[0], q = c[1], dx = e[0] - q[0], dz = e[2] - q[2]; return [[q[0] + dx * Math.cos(a) + dz * Math.sin(a) + C[0], e[1] + Math.sin(time * .21) * .1, q[2] - dx * Math.sin(a) + dz * Math.cos(a) + C[1]], [q[0] + C[0], q[1], q[2] + C[1]], c[2]]; };
// where the ball is on top: under you, or under the middle of the picture on the title and in photos
const inMini = f => { setO(MINI.P); const r = f(); setO(null); return r; };
const topAt = () => MODE === 'title' ? [camA[0], camA[2]] : MINI && MINI.top ? inMini(MINI.top) : [PL.x, PL.z];

// on the back of your critter: the point moves towards the camera, so that the critter and you stay whole
const rijVrij = () => { const w = maatW(); if (!w) return null; const k = maatS(w), p = [CAR.x, CAR.y + 1.4 * k, CAR.z], d = V.sub(camE, p), l = V.len(d) || 1, m = Math.min(l - 2.4, 1.6 + 2.1 * k); return m <= 0 ? null : [p[0] + d[0] / l * m, p[1] + d[1] / l * m, p[2] + d[2] / l * m, 1.7]; };
function drawAll(dt) {
  if (HP) { const t = topAt(); E.bd = { x: t[0], z: t[1], R: HP.R, L: HP.L }; } else E.bd = null;
  if (MODE === 'title') drawTitle(); for (const P of ACT) { setO(P); drawCommon(P, dt); if (P.def.draw) P.def.draw(time, dt, P); } setO(null); if (HP) { drawPets(dt); drawLucht(HP, time); } if (!(MINI && MINI.noWagen)) drawWagen(); if (HP && CAR.on && !(SHOT && SHOT.hide) && !(MINI && MINI.noCar) && MODE !== 'title') drawMaat(dt); drawFriends(); drawMe(dt); if (MINI && MINI.draw) { setO(MINI.P); MINI.draw(dt); setO(null); } if (RACE) for (const s of RACE.L) if (!s.got) E.draw(COLM.ster(), T(s.x, s.y - .2 + Math.sin(time * 3 + s.x) * .2, s.z, 0, time * 2, 0, 1.7), { ...OL, em: .3 }); drawTiles();
  const sh = shake > 0 && !calm ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0], pm = mePos(), clr = window.CAMF || SHOT ? null : MODE === 'roam' && !(PL.car && CAR.truck) && !PL.ride ? (PL.car ? rijVrij() : [pm[0], pm[1] + 1.1, pm[2], 1.3]) : null; // things between you and the camera become see-through
  const foc = MODE === 'title' ? camA : MINI && MINI.focus ? inMini(MINI.focus) : pm; E.fan = pm; VIEW = { clear: clr, eye: add(camE, sh), at: camA, up: MODE === 'title' && titleAt().up || undefined, fov: camF, far: 460, near: .22, focus: foc, size: MINI && MINI.size || (PL.ride || PL.car ? CAR.truck ? 28 : 20 : 17) }; E.fx.ao = .75; E.render([VIEW], ENV, time); if (SHOT) shotGrab();
}
/* the numbers to dance on */
const tileM = once('tile', b => { b.add(G.puck(1.1, .18, .08, 6), T(0, .02, 0, 0, .52, 0), '#8a3a14', MT.gloss); b.add(G.puck(.96, .2, .06, 6), T(0, .05, 0, 0, .52, 0), '#ffffff', MT.glow); }), numTex = {}, numOf = n => numTex[n] || (numTex[n] = textTex(String(n), { c: '#ffffff', rim: '#7a2a0a', w: 192, h: 160, fs: 130 }));
function drawTiles() { if (!W || !W.tiles || MINI || SHOT) return; const st = qs(W.id), q = curQ(); if (!q || q.type !== 'tiles') return; for (const t of W.tiles) { const nx = q.seq[st.n] === t.n, x = t.x + (t.sh > 0 ? Math.sin(time * 50) * .08 : 0), c = t.on ? [.35, 1.1, .5] : t.sh > 0 ? [1.3, .3, .3] : [.5 + .4 * Math.sin(time * 2 + t.i), .55, 1.1]; E.draw(tileM, T(x, t.y, t.z), { ...OL, tint: c, em: .35 }); E.draw(QUADM, T(x, t.y + 1.05 + Math.sin(time * 2 + t.i) * .08, t.z, 0, Math.atan2(camE[0] - x, camE[2] - t.z), 0, 1.5, 1.25, 1), { tex: numOf(t.n), noSh: true, alpha: t.on ? .55 : .999 }); if (cDist(x, t.z) < 34) E.light([x, t.y + .8, t.z], 4, mul(c, .7)); } }

/* ---------- the camera ---------- */
// slide the camera closer when a wall is in between
function camClip(p, eye) { const n = 10; let best = 1; for (let i = 2; i <= n; i++) { const u = i / n, q = mix3(p, eye, u), L = WSOL.get(wkey(q[0], q[2])); if (gh(q[0], q[2]) + .4 > q[1]) { best = (i - 1) / n; break; } let hit = false; if (L) for (const s of L) { if (q[1] > s.h || s.off || s.y0 !== undefined && q[1] < s.y0 || s.thru || (s.r && s.r < 1.5)) continue; const dx = q[0] - s.x, dz = q[2] - s.z; if (s.r ? dx * dx + dz * dz < s.r * s.r : Math.abs(dx * s.c - dz * s.s) < s.w / 2 + .2 && Math.abs(dx * s.s + dz * s.c) < s.d / 2 + .2) { hit = true; break; } } if (hit) { best = Math.max(.3, (i - 1) / n); break; } } return best < 1 ? mix3(p, eye, best) : eye; }
// for a moment the camera looks at something else: f gives [eye, looks at, fov]
let KIJK = null; 
function camera(dt) {
  if (KIJK && ((KIJK.t -= dt) <= 0 || KIJK.P !== W || MODE !== 'roam' || PL.car)) KIJK = null;
  let eye, at_, f = .95, k = 6; const tall = innerWidth < innerHeight;
  if (SHOT) { const s = SHOT; eye = s.eye; at_ = s.fish ? s.at : [lerp(s.at[0], PL.x, .16), lerp(s.at[1], PL.y + 1.6, .16), lerp(s.at[2], PL.z, .16)]; f = s.fov; if (innerWidth < innerHeight * 1.5) f = 2 * Math.atan(Math.tan(f / 2) * 1.5 * innerHeight / innerWidth); k = 5; if (s.fish && s.t < .05) k = 14; }
  else if (MODE === 'mini' && MINI && MINI.cam) { setO(MINI.P); const c = MINI.cam(dt); setO(null); eye = c[0]; at_ = c[1]; f = c[2] || .9; k = c[3] || 6; }
  else if (MODE === 'roam' || MODE === 'mini') {
    const p = mePos(), R = PL.ride, car = PL.car, big = R ? R.k ?? 3 : car ? (CAR.truck ? 6.6 : 2) + clamp(CAR.v / 17, 0, 2) * 1.3 : PL.fly ? 2.2 : 0, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], back = (tall ? 9.2 : 7.4) + big, h = (tall ? 4.6 : 3.6) + big * .5, ly = PL.air && !R && PL.jet < .2 && !PL.vent ? lerp(p[1], PL.camY ?? p[1], .5) : p[1]; PL.camY = PL.air && PL.jet < .2 && !PL.vent ? lerp(PL.camY ?? p[1], p[1], 1 - Math.exp(-dt * .8)) : p[1]; const q = [p[0], ly, p[2]]; eye = add(add(q, mul(cf, -back)), [0, h, 0]); at_ = add(add(q, [0, 1.35 + big * .18, 0]), mul(cf, 3.6)); eye = camClip(add(p, [0, 1.9 + big * .3, 0]), eye); if (!R && !(car && CAR.truck)) { const hv = PL.hv = lerp(PL.hv || 0, clamp((p[1] - Math.max(floorAt(p[0], p[2], p[1] + .5), waterY()) - 3) / 12, 0, 1), 1 - Math.exp(-dt * 3)); eye[1] += hv * 2.4; at_[1] -= hv * 4.6; } const oog = KIJK ? KIJK.f : R && R.oog; if (oog) { const c = oog(); if (c) { eye = c[0]; at_ = c[1]; f = c[2] || f; k = c[3] || 4.5; if (tall) { eye = V.mix(at_, eye, 1.32); } /* a hill in between? then look over it */ for (let j = 0; j < 3; j++) { let op = 0; for (let i = 2; i <= 8; i++) { const u = i / 8, x = lerp(at_[0], eye[0], u), z = lerp(at_[2], eye[2], u); op = Math.max(op, (gh(x, z) + .7 - lerp(at_[1], eye[1], u)) / u); } if (op <= 0) break; eye = [eye[0], eye[1] + op, eye[2]]; } } } }
  else [eye, at_, f] = titleCam();
  if (window.CAMF) { const c = window.CAMF(); eye = c[0]; at_ = c[1]; k = 60; if (c[2]) f = c[2]; } if (!window.CAMF && HP) eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + .75, waterY(eye[0], eye[2]) + .5);
  const s = 1 - Math.exp(-dt * k); camF = MODE === 'title' || k > 40 ? f : lerp(camF, f, 1 - Math.exp(-dt * 4)); if (MODE === 'title' || camCut || k > 40) { camE = eye; camA = at_; camF = f; camCut = 0; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.3)); } if (!window.CAMF && HP) camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + .55);
}
/* ---------- labels above things ---------- */
let HUDB = [], hudBT = 0; const topY = (a, b) => { if (time - hudBT > .5 || time < hudBT || !HUDB.length) { hudBT = time; HUDB = [$('#balk'), missie, miniEl].map(e => { const r = e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.bottom] : [0, 0, 0]; }); } let y = 10; for (const [l, r, t] of HUDB) if (b > l && a < r) y = Math.max(y, t); return y + 6; };
let HUDO = [], hudOT = 0; const botY = (a, b) => { if (time - hudOT > .25 || time < hudOT) { hudOT = time; HUDO = [turbo, duikB, landB].map(e => { const r = e.hidden ? { width: 0 } : e.getBoundingClientRect(); return r.width ? [r.left, r.right, r.top] : null; }).filter(Boolean); } let y = innerHeight - 24; for (const [l, r, t] of HUDO) if (b > l && a < r) y = Math.min(y, t - 8); return y; };
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } if (e._h2 !== html) { e._h2 = html; e._w = e._h3 = 0; } cls = cls || ''; if (e._c !== cls) { e._c = cls; e.className = 'merk ' + cls; } return e; }
function place(el, wp, show, label, edge = true) {
  if (!show || !VIEW) { el.hidden = true; return; } if (HP) { wp = E.wr(wp); const b = E.bd, dx = wp[0] - b.x, dz = wp[2] - b.z, l = Math.hypot(dx, dz), mx = 27; if (l > mx) { const q = [b.x + dx / l * mx, 0, b.z + dz / l * mx]; if (!edge) { el.hidden = true; return; } q[1] = gh(q[0], q[2]) + 3.4; wp = q; } wp = E.bendP(wp); } const r = M4.pt(VIEW.VP, wp); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; } const laag = MODE === 'mini' && MINI && MINI.laag, on = !behind && Math.abs(x) < .94 && Math.abs(y) < (laag ? .99 : .86); if (!on && !edge) { el.hidden = true; return; } if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .7) || 1; x /= k; y /= k; }
  el.hidden = false; el.classList.toggle('rand', !on); if (label != null) { const sm = el.querySelector('small'); if (sm && sm._t !== label) sm.textContent = sm._t = label; } const hw = (el._w || (el._w = el.offsetWidth || 40)) / 2 + 6, X_ = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw), Y_ = clamp((.5 - y * .5) * innerHeight, topY(X_ - hw, X_ + hw) + (on ? 32 : 24), MODE === 'mini' ? innerHeight - (laag ? 4 : 60) : botY(X_ - hw, X_ + hw) - (on ? 0 : (el._h3 || (el._h3 = el.offsetHeight || 60)) / 2)); el.style.transform = `translate(${X_}px,${Y_}px) translate(-50%,${on ? '-100%' : '-50%'})`; if (Math.random() < .02) el._w = 0;
}

// what you can do here, and where you can take a photo
function useMarks(near) { for (const I of W.infos) { const y = I.y ?? gh(I.x, I.z), d = near(I.x, y, I.z); if (d < 22 && d > 2.4) place(poolEl('<i>📸</i>', S.photos.includes(I.id) ? 'oud' : 'nieuw'), [I.x, y + 2.4, I.z], true, null, false); } const cq = curQ(), ev = cq && qs(W.id).on ? cq.ev : null; for (const u of W.use) if (u.icon && !(ev && u.ev === ev) && (!u.off || !u.off())) { const p = u.pos ? u.pos() : [u.x, u.yy ?? gh(u.x, u.z), u.z], d = near(...p); if (d < (u.far || 22) && d > u.r * .9) place(poolEl(`<i>${u.icon}</i>`, 'nieuw'), [p[0], p[1] + (u.up || 2.6), p[2]], true, null, false); } }
// on the road: the gates of the places, and the peppers that ran away
function roadMarks(near) { const g = goalZ(); for (const w of WORLDS) { const p = W.poort && W.poort[w.id]; if (!p) continue; const d = near(p.x, p.y, p.z); if (w === g) place(poolEl(`<i>${w.em}</i><b>${w.name}</b><small></small>`, 'doel'), [p.x, p.y + 7.5, p.z], d > 9, Math.round(d / 10) * 10 + ' m'); else if (d < 60 && d > 9) place(poolEl(`<b>${w.em} ${TRX(w.name)}</b>`, ''), [p.x, p.y + 7.5, p.z], true, null, false); } useMarks(near); if (W.def.mark) W.def.mark(place, poolEl, near); }
// where do you have to be for this mission? The thing you need, your own critter, or the nearest animal that still counts
const EV_ = q => {
  const u = W.use.find(u => u.ev === q.ev && (!u.off || !u.off())); if (u) return u.pos ? u.pos() : [u.x, u.yy ?? gh(u.x, u.z), u.z]; if (q.ev === 'rit') return !PL.car && CAR.on ? [CAR.x, CAR.y, CAR.z] : null;
  if (q.ev === 'voer' || q.ev === 'foto') { let b = null, bd = 1e9; const p = hereP(); for (const F of W.fish) { if (F.zoo || !(q.ev === 'voer' ? voerKan(F) && telNog('voer', F.w.a) : telNog('foto', F.w.a))) continue; const d = Math.hypot(wx(F.p[0] - p[0]), wx(F.p[2] - p[2])) - (F === EV_.f ? 4 : 0); if (d < bd) { bd = d; b = F; } } EV_.f = b; return b && [b.p[0], b.p[1] + petBox(b).h - 1.6, b.p[2]]; }
  if (q.ev === 'goud') { const L = W.goud.filter(g => !S.goud.includes(g.id)).map(g => [g.x, g.y, g.z]), p = hereP(); return L.sort((a, b) => mDist(a[0], a[2], p) - mDist(b[0], b[2], p))[0] || null; } return null; };
function markers() {
  poolN = 0; const go = MODE === 'roam';
  if (go && !PL.ride && !anyOpen() && !SHOT && !QZ) {
    const me = hereP(), near = (x, y, z) => Math.hypot(wx(me[0] - x), me[1] - y, wx(me[2] - z)), seen = p => { const r = E.project(VIEW, p); return r.ok && r.x > 20 && r.x < innerWidth - 20 && r.y > 60 && r.y < innerHeight && cDist(p[0], p[2]) < 30; };
    if (W.id === 'sea') roadMarks(near); else {
      const w = wOf(W.id), q = curQ(), st = qs(W.id), paid = paidOK(w), N = W.npc, ny = N.p[1] + (W.def.hostH || 3.1), d = near(N.x, N.p[1], N.z), job = q && !st.on && paid; if (job && d > 4.4) place(poolEl('<i>💬</i>', 'doel'), [N.x, ny, N.z], true); else if (d < 18 && d > 4) place(poolEl(`<b>${w.npc.name}</b>`), [N.x, ny, N.z], true, null, false);
      if (W.qi) { let off = 0; W.qi.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }, k) => { if (d > 30 && k > 0) return; const p = [it.x, it.y + (it.hi ? 1.2 : 2.2), it.z]; if (seen(p) || off++ < 1) place(poolEl(`<i>${q ? q.icon : '✨'}</i>`, 'doel'), p, true); }); }
      if (W.little) { let off = 0; W.little.filter(i => !i.got).map(it => ({ it, d: near(it.x, it.y, it.z) })).sort((a, b) => a.d - b.d).forEach(({ it, d }) => { const p = [it.x, it.y + 2.1, it.z]; if (seen(p) || off++ < 1) place(poolEl('<i>❓</i>', 'doel'), p, d > 2); }); }
      if (RACE) for (const s of RACE.L) if (!s.got) { place(poolEl('<i>⭐</i>', 'doel'), [s.x, s.y + 1.8, s.z], true); break; } if (q && st.on && q.ev) { const p = EV_(q); if (p && near(p[0], p[1], p[2]) > 5) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [p[0], p[1] + 2.4, p[2]], true); }
      if (W.tiles && q && q.type === 'tiles') { const t = W.tiles[0]; if (near(t.x, t.y, t.z) > 16) place(poolEl(`<i>${q.icon}</i>`, 'doel'), [t.x, t.y + 2.4, t.z], true); }
      useMarks(near);
      const C = W.chest, i = WORLDS.indexOf(w); if (C && !S.chests.includes(i)) { const d = near(C.x, C.y, C.z); if (d < 15 && d > 2) place(poolEl('<i>🧰</i>', 'nieuw'), [C.x, C.y + 2.1, C.z], true, null, false); }
      if (W.pad) { const d = near(W.pad.x, W.pad.y, W.pad.z), done = paid && !q; if (done && goalZ()) place(poolEl('<i>🐋</i>', 'doel'), [W.pad.x, W.pad.y + 5.4, W.pad.z], d > 6); else if (d > 9 && d < 26) place(poolEl('<i>🐋</i>', ''), [W.pad.x, W.pad.y + 5.4, W.pad.z], true, null, false); }
      if (paid) for (const g of W.goud) if (!g.dig && !S.goud.includes(g.id)) { const d = near(g.x, g.y, g.z); if (d < 20 && d > 2.4) place(poolEl('<i>⭐</i>', 'nieuw'), [g.x, g.y + 2.2, g.z], true, null, false); }
    }
  } else if (MODE === 'mini' && MINI && MINI.mark) { setO(MINI.P); MINI.mark(place, poolEl); setO(null); }
  if (MODE !== 'title') friendMarkers(); popMarks(); for (let i = poolN; i < pool.length; i++) pool[i].hidden = true;
}
function popMarks() { for (const p of POPS) if (p.l < 1) place(poolEl(`<b class="geld">${p.t}</b>`, 'pop1'), [p.p[0], p.p[1] + p.l * 1.4, p.p[2]], true, null, false); }
function bubble(dt) {
  if (sayT <= 0 || sayWho === 'npc' && (!W || !W.npc)) { if (!praat.hidden) praat.hidden = true; return; } sayT -= dt; const me = add(mePos(), [0, PL.car ? CAR.truck ? 5.2 : maatH() + 1.4 : PL.ride && PL.ride.hideMe ? 3.4 : 2.5 * PL.s, 0]), p = sayWho === 'npc' ? [W.npc.x, W.npc.p[1] + (W.def.hostH || 3.1) - .3, W.npc.z] : sayWho === 'at' || sayWho === 'fn' ? (typeof sayAt === 'function' ? sayAt() : sayAt) : me;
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

/* ---------- going somewhere: the picture with the road that rushes by, while the next place is being built ---------- */
const gat = $('#gat'); let gatOn = 0;
async function gateIn(em, big, small) { gat.querySelector('#gatT i').textContent = em; gat.querySelector('#gatT b').textContent = big; gat.querySelector('#gatT span').textContent = small || ''; $('#gatB').style.width = '4%'; gat.hidden = false; void gat.offsetWidth; gat.classList.add('in'); gatOn = 1; await wait(.34); }
function gateOut() { gat.classList.remove('in'); gatOn = 0; setTimeout(() => { if (!gatOn) gat.hidden = true; }, 340); }
const gateP = p => { $('#gatB').style.width = Math.round(4 + p * 96) + '%'; }, brk_ = () => new Promise(r => setTimeout(r, 0));
const TIPS = ['Hold the jump button in the air: a big leaf lets you float down.', 'You can walk all the way around every island!', 'Purple shells with a pearl count for 5!', 'Flying critters can reach golden shells high up in the sky.', 'Three golden shells are hidden on every island.', 'Little heaps of earth? A bunny, a fox or a meerkat can dig there!', 'Take photos of all 48 animals for your book!', 'Climbers walk straight up a steep wall.', 'The body of a critter decides what it can do.', 'Give a critter fairy wings and it can fly!'];
// the next place, ready to look at
async function goTo(id, prog = gateP) { BUSY = 1; askStop(); hideFact(); PT.clear(); POPS.length = 0; praat.hidden = true; sayT = 0; melding.hidden = true; if (MINI) { MINI.quit = 1; endMini(); } RACE = null; PL.ride = null; PL.car = 0; WAGEN.l = 0; WAGEN.v = 0; await buildPlanet(id, brk_, prog); await E.settle(9); prog(.96); const P = W; if (P.id !== 'sea') zooPlan(P); if (P.pad) { PL.x = P.pad.x; PL.z = P.pad.z; PL.y = P.pad.y; } carHome(P); questItems(P); NEAR = true; }
async function shown() { camera(.016); makeLow(1); drawAll(.001); await E.drawn(6); gateP(1); BUSY = 0; last = performance.now(); PF.skip = 2.5; music(); hud(); }
// to the ocean (you start at the island where you were) or to an island
let going = 0;
async function reis(id) {
  if (BUSY || going) return; const w = plaatsVan(id); if (!w) return; going = 1; const from = W && W.id; landB.hidden = true; SND.arrive(); await gateIn(w.em, TRX(w.name), TRX(pick(TIPS))); try { await goTo(id); } catch (e) { console.error(e); } MODE = 'roam'; if (id === 'sea') opZee(from); else aankomst(); going = 0; peekT = 30; $('#kijk').hidden = true; mcK = ''; missionCard(); await shown(); gateOut(); if (id === 'sea') { banner('🌊 ' + TRX('Wacky Ocean'), ''); if (!S.zee1) { S.zee1 = 1; save(); setTimeout(() => { if (onRoad()) hint('Swim up to an island to visit it · ⬆ jump out of the water', 6); }, 1500); setTimeout(() => { if (onRoad()) say('Look, a bottle! There is a riddle inside!', 'me', 4); }, 9000); } } else banner(`${w.em} ${w.name}`, !S.visited[id] && paidOK(w) ? 'New island!' : '');
}
// you are in a place: what happens then
function arrived() {
  const P = W, w = wOf(P.id); if (!w) return; const paid = paidOK(w), first = !S.visited[w.id]; questItems(P); mcK = ''; missionCard(); $('#kijk').hidden = paid; if (!paid) peekT = 30; if (paid) S.at = w.id;
  if (first && paid) { S.visited[w.id] = 1; save(); hud(); setTimeout(() => { starsUp(10, hereP()); }, 700); setTimeout(() => { if (W === P && MODE === 'roam' && sayT <= 0 && mDist(P.npc.x, P.npc.z) < 40) say(w.npc.lines[0], 'npc', 5); }, 2600); } save(); music();
}
// the look counts from the moment you stand in the place, not while the truck still arrives
function peekTick(dt) { if (!W || W.id === 'sea' || paidOK(W.id) || MODE !== 'roam' || $('#kijk').hidden || anyOpen() || PL.ride && PL.ride.hideMe) return; peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`; if (peekT <= 0) { peekT = 30; openSlot(TRX(`Do you want to stay in ${wOf(W.id).name}?`)); } }
// back to a free place, after a look around
function backHome() { reis(S.at && paidOK(S.at) && S.at !== W.id ? S.at : 'coconut'); }
function goPlace(id) { if (W && W.id === id || BUSY) return; if (MINI) { MINI.quit = 1; endMini(); } if (MODE === 'roam' && W && W.pad && !PL.ride && mDist(W.pad.x, W.pad.z) < 12) vertrek(id); else { PL.ride = null; reis(id); } }

/* ---------- main loop ---------- */
let last = performance.now(), musT = 1;
function gameTick(dt) {
  time += dt; shake = Math.max(0, shake - dt); for (const P of ACT) { P.t += dt; for (const m of P.mov) if (m.tick) { const x = m.x, y = m.y, z = m.z, a = m.ry || 0; setO(P); m.tick(m, dt, time); setO(null); m.mx = m.x - x; m.my = (m.y || 0) - (y || 0); m.mz = m.z - z; if (m.ry !== undefined && m.ry !== a) { m.dr = m.ry - a; m.c = Math.cos(m.ry); m.s = Math.sin(m.ry); } else m.dr = 0; } }
  if (!paused) { if (MODE === 'roam') { roamTick(dt); shotTick(dt); } else if (MODE === 'mini') miniTick(dt); if (MODE !== 'title') { for (const P of ACT) if (P.def.tick) { setO(P); P.def.tick(dt, time, P); } setO(null); peekTick(dt); } } netTick(dt);
  for (const p of POPS) p.l += dt * .9; const rb = $('#roepB'), rs = MODE === 'roam' && !PL.car && !PL.ride && CAR.on && !CAR.truck && mDist(CAR.x, CAR.z) > 17; if (rb.hidden === rs) rb.hidden = !rs; { const j = MODE === 'roam' && PL.jp < .98; if (turbo._j !== j) { turbo._j = j; turbo.classList.toggle('jet', j); } if (j) turbo.style.setProperty('--j', PL.jp.toFixed(2)); }
  if (MODE !== 'title' && !paused) maatTick(dt); PT.step(dt); soundTick(dt); if ((musT -= dt) < 0) { musT = 1; music(); missionCard(); }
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
  laadP(.02); await wait(.02); try { await Promise.race([document.fonts.load("800 40px 'Baloo 2'"), wait(2)]); } catch (e) {} const q = /[?&]w=(\w+)/.exec(location.search); if (q && isId(q[1])) S.at = q[1]; if (!paidOK(S.at)) S.at = 'coconut'; MODE = 'title'; await buildPlanet('coconut', brk_, p => laadP(.04 + p * .84)); CAR.on = 0; [camE, camA] = titleCam(); await E.settle(9); laadP(.94); await wait(.01); E.resize(); camCut = 1; camera(.016); makeLow(1); drawAll(.001); await E.drawn(8); laadP(1);
}
const laad = $('#laad'), laadP = p => { $('#laadB').style.width = Math.round(p * 100) + '%'; };
(async () => { await start0(); READY = true; BUSY = 0; last = performance.now(); hud(); laad.classList.add('dicht'); setTimeout(() => { laad.hidden = true; }, 600); await wait(6); if (E.par && E.took > 1.5) E.any = E.any || E.pair(0); /* a slow computer: keep a light version at hand */ })();
requestAnimationFrame(mainFrame);
$('#start').addEventListener('click', async () => {
  if (!READY || BUSY) return; AU.unlock(); SND.go(); const w = wOf(S.at), stay = W && W.id === S.at; if (!stay) { await gateIn(w.em, TRX(w.name), TRX(pick(TIPS))); try { await goTo(S.at); } catch (e) { console.error(e); } } else { zooPlan(W); PL.x = W.pad.x; PL.z = W.pad.z; PL.y = W.pad.y; questItems(); NEAR = true; }
  aankomst(S.intro); $('#titel').hidden = true; $('#balk').hidden = false; PL.frozen = false; mcK = ''; missionCard(); hud(); if (!stay) { await shown(); gateOut(); } else { camCut = 1; PF.skip = 1; music(); }
  if (!S.intro) { S.intro = true; save(); setTimeout(() => { if (MODE === 'roam') say('Wow! Wacky Isle! What a crazy place!', 'me', 3); }, 5200); setTimeout(() => { if (MODE === 'roam') hint('Walk with the stick · ⬆ jump, hold it to float down', 6); }, 8800); setTimeout(() => { if (MODE === 'roam' && !qs('coconut').on) hint(`Follow the orange 💬 to ${wOf('coconut').npc.name}!`, 5); }, 16000); }
  else { const day = dayKey(); if (S.lastDay && S.lastDay !== day) { S.roam = {}; S.graaf = []; setTimeout(() => { starsUp(20, mePos()); SND.win(); banner('🎁 Daily gift!', plusEur(20)); hint('🐚 The sea brought new shells to every island!', 5); }, 4200); } } S.lastDay = dayKey(); save();
});
addEventListener('pointerdown', () => AU.unlock(), { once: false }); document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) reallySave(); }); $('#roepB').addEventListener('click', () => callCar()); addEventListener('keydown', e => { if (e.code === 'KeyQ' && e.target.tagName !== 'INPUT' && !anyOpen()) callCar(); });
window.TC = { S, PL, WAGEN, CAR, step: (a, b) => { input.x = a; input.y = b; }, jump: () => { input.jumpHit = true; }, up(v) { input.hold = !!v; }, down(v) { input.down = !!v; }, tp(x, y, z, yaw) { PL.x = x; PL.z = z; PL.y = Math.max(y ?? -999, floorAt(x, z, y ?? 1e9)); if (yaw !== undefined) PL.yaw = camYaw = yaw; PL.air = false; PL.vel = [0, 0]; PL.vy = 0; camCut = 1; }, goPlace, reis, vertrek, carIn, carOut, startMini, endMini, openMap, openPas, openKast, openSlot, openCard, closeCard, drawSettings, talkNpc, petPhoto, questDone, get MODE() { return MODE; }, get W() { return W; }, get MINI() { return MINI; }, get BUSY() { return BUSY; }, get READY() { return READY; }, get use() { return use; } };
