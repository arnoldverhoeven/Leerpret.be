'use strict';
/* Compass Kids: walking, jumping, talking, taking photos and everything you touch on your way through a country. */
let stepT = 0, bonkCD = 0, warnCD = 0, SHOT = null;
const REACH = .42;
function walk(dt) {
  if (PL.ride) { rideTick(dt); walkEnd(dt); return; }
  const fz = PL.frozen || PL.dizzy > .9 || !!QZ || !!SHOT, [sx, sy] = fz ? [0, 0] : stickXY(), cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], cr = [-Math.cos(camYaw), 0, Math.sin(camYaw)]; let mx = cf[0] * -sy + cr[0] * sx, mz = cf[2] * -sy + cr[2] * sx; const m = Math.min(1, Math.hypot(mx, mz)), D = W.def;
  if (m > .08) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; PL.yaw += angDiff(Math.atan2(mx, mz), PL.yaw) * (1 - Math.exp(-dt * 11)); }
  const slip = D.slip ? D.slip(PL.x, PL.z) : 0, wade = D.water !== undefined && gh(PL.x, PL.z) < D.water - .25 && PL.y < D.water ? 1 : 0, spd = (S.hat === 'propeller' ? 10.6 : 9) * (PL.boost > 0 ? 1.6 : 1) * (wade ? .62 : 1), fr = PL.launch > 0 ? 0 : PL.air ? 3.2 : slip ? lerp(12, 1.6, slip) : 12; PL.launch = Math.max(0, (PL.launch || 0) - dt); PL.boost = Math.max(0, (PL.boost || 0) - dt); PL.wade = wade;
  const push = m > .08 ? m : 0; PL.vel[0] = lerp(PL.vel[0], mx * spd * push, 1 - Math.exp(-dt * fr)); PL.vel[1] = lerp(PL.vel[1], mz * spd * push, 1 - Math.exp(-dt * fr)); const v = Math.hypot(PL.vel[0], PL.vel[1]); PL.mv = lerp(PL.mv, Math.min(1, v / 8), 1 - Math.exp(-dt * 10)); PL.ph += dt * 12 * PL.mv;
  const ox = PL.x, oz = PL.z; let nx = ox + PL.vel[0] * dt, nz = oz + PL.vel[1] * dt, carry = 0;
  // what you stand on may carry you along
  floorAt(ox, oz, PL.y + .3); const on = !PL.air && FLR; if (on) { if (on.vx || on.vz) { nx += on.vx * dt; nz += on.vz * dt; carry = 1; } if (on.mx || on.mz) { nx += on.mx; nz += on.mz; } if (on.dr) { const c = Math.cos(on.dr), q = Math.sin(on.dr), dx = nx - on.x, dz = nz - on.z; nx = on.x + dx * c + dz * q; nz = on.z - dx * q + dz * c; PL.yaw += on.dr; camYaw += on.dr; } }
  // the end of this country
  { const r = Math.hypot(nx, nz), L = D.lim ? D.lim(nx, nz) : D.R; if (r > L) { nx *= L / r; nz *= L / r; if (warnCD <= 0 && m > .5) { warnCD = 8; say(pick(['That is the end of my map!', 'Let\'s take the balloon to go further!', 'My map ends here. Back to the adventure!']), 'me', 2); } } }
  // too steep, or the water is too deep? then you cannot go there
  const hgt = (x, z) => floorAt(x, z, PL.y + .35), deep = (x, z) => D.water !== undefined && hgt(x, z) < D.water - (D.deep ?? 1.0); if (!PL.air) { const l = Math.hypot(nx - ox, nz - oz); if (l > 1e-4) { const h0 = hgt(ox, oz), bad = (x, z) => deep(x, z) && hgt(x, z) < h0 || gh(x, z) > h0 - .1 && (hgt(x, z) - h0) / Math.max(.02, Math.hypot(x - ox, z - oz)) > 1.35 && gn(x, z)[1] < .64; if (bad(nx, nz)) { if (!bad(nx, oz)) nz = oz; else if (!bad(ox, nz)) nx = ox; else { nx = ox; nz = oz; PL.vel = [0, 0]; } } } }
  PL.x = nx; PL.z = nz; solids(dt, v);
  // up and down
  if (input.jumpHit && !fz) { if (!PL.air || PL.coy > 0) { PL.vy = 9.2; PL.air = true; PL.coy = 0; PL.jt = 0; SND.jump(); if (on && on.boost) PL.vy *= on.boost; } } input.jumpHit = false; PL.coy = Math.max(0, (PL.coy || 0) - dt); PL.jt = (PL.jt || 0) + dt;
  for (const w of W.winds) if (Math.hypot(PL.x - w.x, PL.z - w.z) < w.r && PL.y > w.y - 1 && PL.y < w.y + w.h) { if (!PL.air) SND.whoosh(); PL.air = true; PL.vy = Math.min(PL.vy + 48 * dt, w.v || 12); PL.glide = 1; }
  const slow = PL.glide && PL.vy < 0; let floor = floorAt(PL.x, PL.z, PL.y + .3); const fl = FLR, wl = D.water !== undefined && floor < D.water - (D.deep ?? 1.0) ? D.water - (D.deep ?? 1.0) : null; if (wl !== null) floor = wl;
  if (PL.air) { PL.vy -= 24 * (slow ? .3 : 1) * (W.grav || 1) * dt; if (slow) PL.vy = Math.max(PL.vy, -2.9); PL.vy = Math.max(PL.vy, -26); PL.y += PL.vy * dt; if (PL.y <= floor && PL.vy <= 0) landed(floor, fl); } else if (floor < PL.y - .72) { PL.air = true; PL.vy = 0; PL.coy = .12; PL.jt = 0; } else PL.y = lerp(PL.y, floor, 1 - Math.exp(-dt * (fl && fl.my !== undefined ? 40 : 18)));
  if (m > .08 && mx * cf[0] + mz * cf[2] > -.4) camYaw += angDiff(PL.yaw, camYaw) * (1 - Math.exp(-dt * 1.6 * m)); else if (carry && m < .1) camYaw += angDiff(Math.atan2(on.vx, on.vz), camYaw) * (1 - Math.exp(-dt * .5));
  if (!PL.air && v > 2) { stepT -= v * dt; if (stepT < 0) { stepT = 1.7; SND.step(wade ? 'water' : D.step || 0); if (wade) splash([PL.x, D.water, PL.z], 3, .5); else if (v > 7) puff([PL.x - Math.sin(PL.yaw) * .3, PL.y, PL.z - Math.cos(PL.yaw) * .3], 2, D.dust || [.86, .8, .7], .6); } }
  worldTouch(dt); walkEnd(dt);
}
const splash = (p, n = 10, s = 1) => { for (let k = 0; k < n; k++) { const a = Math.random() * TAU; PT.add({ p: [p[0] + Math.cos(a) * .3 * s, p[1] + .05, p[2] + Math.sin(a) * .3 * s], v: [Math.cos(a) * 1.8 * s, rr(2, 4.4) * s, Math.sin(a) * 1.8 * s], k: 1, c: [.86, .95, 1], a: .8, s0: .09 * s, s1: .03, life: .6, gr: 9 }); } PT.add({ p: [p[0], p[1] + .04, p[2]], k: 8, c: [1, 1, 1], a: .5, s0: .2 * s, s1: 1.2 * s, life: .7 }); };
function landed(floor, fl) {
  const hard = PL.vy; PL.y = floor; PL.air = false; PL.vy = 0; PL.launch = 0; PL.glide = 0; if (fl && fl.land) fl.land(fl, hard); if (hard < -7) { if (W.def.water !== undefined && floor < W.def.water - .2) { SND.splash(); splash([PL.x, W.def.water, PL.z], 16, 1); } else { SND.land(); shake = Math.max(shake, Math.min(.12, -hard * .007)); puff([PL.x, floor, PL.z], 7, W.def.dust || [.9, .86, .78], .9); } }
}
function solids(dt, v) {
  const q = { x: PL.x, z: PL.z }; let hit = pushOutOf(q, REACH, PL.y, 1.7); { const N = W.npc, dx = q.x - N.x, dz = q.z - N.z, l = Math.hypot(dx, dz), r = W.def.npcR || 1.25; if (l < r && l > .01 && PL.y < N.p[1] + 2.4) { q.x = N.x + dx / l * r; q.z = N.z + dz / l * r; } }
  PL.x = q.x; PL.z = q.z; if (!hit) return; if (hit.s.hit && hit.s.hit(hit, v)) return; const n = PL.vel[0] * hit.nx + PL.vel[1] * hit.nz, into = -n / (v || 1); if (n < 0) { PL.vel[0] -= hit.nx * n; PL.vel[1] -= hit.nz * n; }
  if (v > 7.6 && into > .8 && bonkCD <= 0 && !PL.air) { bonkCD = 9; PL.dizzy = 1.3; SND.bonk(); shake = .07; PL.vel = [hit.nx * 4, hit.nz * 4]; for (let k = 0; k < 6; k++) PT.add({ p: [PL.x + rr(-.4, .4), PL.y + 2 + rr(0, .4), PL.z + rr(-.4, .4)], v: [rr(-1, 1), rr(.4, 1.4), rr(-1, 1)], k: 2, c: [1, .9, .3], s0: .3, s1: .1, life: 1 }); say(pick(['BONK! Ouch!', 'Oopsie! Who put that there?', 'I see stars… ⭐', 'I meant to do that!']), 'me', 2); }
}
// hop pads, stars, the stamp, the chest, things to find
function worldTouch(dt) {
  const p = mePos();
  for (const b of W.bounce) if (PL.vy <= 0 && Math.hypot(PL.x - b.x, PL.z - b.z) < b.r + .05 && Math.abs(PL.y - (b.y + (b.kind === 'spring' ? .95 : 0))) < (PL.air ? .75 : .5) || b.kind === 'spring' && !PL.air && Math.hypot(PL.x - b.x, PL.z - b.z) < b.r && PL.y < b.y + .6 && PL.y > b.y - 1.2) { PL.vy = b.pow; PL.y = Math.max(PL.y, b.y + .1); PL.air = true; PL.jt = 0; b.t = 0; SND.boing(); PL.happy = .7; puff([b.x, b.y + .6, b.z], 6, [1, 1, 1], .8); if (b.ev) questEv(b.ev); if (b.go) b.go(b); if (Math.random() < .2 && sayT <= 0) say(pick(['Boing!', 'Wheee!', 'Up we go!']), 'me', 1.4); break; }
  const got = S.roam[W.id] = S.roam[W.id] || []; for (const n of W.stars) if (!got.includes(n.i) && Math.hypot(PL.x - n.x, PL.z - n.z) < 1.15 && Math.abs(PL.y + .8 - n.y) < 1.7) takeStar(n);
  if (W.stamp && !S.secrets.includes(W.id) && paidOK(W.id) && V.dist([PL.x, PL.y + .8, PL.z], W.stamp) < 1.9) { S.secrets.push(W.id); starsUp(8, p); hud(); pop($('#stempels')); SND.win(); burst(p, 34); banner('Golden stamp! 🏅', `${S.secrets.length} of ${WORLDS.length} found`); say('A hidden golden stamp!', 'me', 2.4); PL.happy = 2; checkDivers(); missionCard(); }
  if (W.chest && !S.chests.includes(W.id) && paidOK(W.id) && Math.hypot(PL.x - W.chest.x, PL.z - W.chest.z) < 1.7 && Math.abs(PL.y - W.chest.y) < 2) { S.chests.push(W.id); if (!S.souv.includes(W.id)) S.souv.push(W.id); W.chest.show = 5; starsUp(5, p); SND.chest(); burst([W.chest.x, W.chest.y + 1, W.chest.z], 34); banner('Souvenir! 🎁', `${SOUV[W.id][1]} · +5 ⭐`); say(pick(['A souvenir!!', 'Ooh, treasure from far away!', 'What a find!']), 'me', 2.2); PL.happy = 2; checkDivers(); }
  if (W.qi) for (const it of W.qi) if (!it.got && Math.hypot(PL.x - it.x, PL.z - it.z) < 1.35 && Math.abs(PL.y - it.y) < 2.4) { it.got = 1; const st = qs(W.id), q = curQ(); st.got.push(it.i); st.n = st.got.length; SND.pick(); burst([it.x, it.y + .8, it.z], 10, [1, .9, .5]); save(); missionCard(); pop(missie); if (q && st.n >= q.need) questReady(q); }
  if (RACE) for (const s of RACE.L) if (!s.got && Math.hypot(PL.x - s.x, PL.z - s.z) < 1.7) { s.got = 1; RACE.n++; SND.nut(); burst([s.x, s.y + 1, s.z], 8, [1, .85, .3]); missionCard(); if (RACE.n >= RACE.need) raceEnd(1); }
}
let starRow = 0; function takeStar(n) { S.roam[W.id].push(n.i); starsUp(1, [n.x, n.y, n.z]); SND.nut(); if (++starRow % 7 === 0) PL.happy = .8; if (S.roam[W.id].length >= W.stars.length) { banner('All stars! ⭐', `${wOf(W.id).name} · +10 ⭐`); starsUp(10, mePos()); SND.win(); PL.happy = 2; } }

/* ---------- the friend, his missions and his little ones ---------- */
function questItems() {
  W.qi = []; W.little = []; const q = curQ(), st = qs(W.id); if (!q || !st.on) return;
  if (q.type === 'collect') for (let i = 0; i < q.need; i++) { const [x, z] = W.qspots[i % W.qspots.length]; W.qi.push({ i, x, z, y: floorAt(x, z), got: st.got.includes(i), mesh: q.mesh }); }
  if (q.type === 'compass' || q.type === 'find') { let p = W.def.qat && W.def.qat[q.k]; if (!p) { const a = q.dir * Math.PI / 4, N = W.npc; let r = W.def.R - 9; for (; r > 12; r -= 2) { const x = N.x + Math.sin(a) * r, z = N.z - Math.cos(a) * r; if (Math.hypot(x, z) < W.def.R - 4 && flatAt(x, z) && !(W.def.wet && W.def.wet(x, z)) && gh(x, z) > (W.def.dry ?? -9)) { const o = { x, z }; pushOutOf(o, 1.2, gh(x, z), 2); p = [o.x, o.z]; break; } } p = p || W.qspots[11 % W.qspots.length]; } W.qi.push({ i: 0, x: p[0], z: p[1], y: p[2] ?? floorAt(p[0], p[1]), got: 0, mesh: q.mesh, far: q.type === 'compass' ? 1 : 2, t: 0 }); }
  if (q.type === 'visit') for (let i = 0; i < q.need; i++) { const [x, z] = W.littleAt[i % W.littleAt.length]; W.little.push({ i, x, z, y: floorAt(x, z), got: st.got.includes(i), ry: Math.random() * 6, t: Math.random() * 9 }); }
}
function talkNpc() {
  const w = wOf(W.id), q = curQ(), st = qs(W.id), N = w.npc; PL.vel = [0, 0]; PL.yaw = Math.atan2(W.npc.x - PL.x, W.npc.z - PL.z); if (!paidOK(w)) { say(pick(N.lines), 'npc', 4); return; }
  if (q && !st.on) { st.on = 1; st.n = 0; st.got = []; save(); say(q.say, 'npc', 5.5); missionCard(); pop(missie); banner(`${q.icon} ${q.title}`, 'New mission!'); SND.good(); if (q.type === 'race') setTimeout(raceStart, 2600, q); else questItems(); return; }
  if (q && q.type === 'race' && !RACE) { say('Ready? Go, go, go!', 'npc', 2); raceStart(q); return; } if (q && Math.random() < .5) return say(q.say, 'npc', 5);
  // a joke in two parts, or a greeting
  const n = W.npc.n = (W.npc.n ?? Math.floor(Math.random() * 4)) + 1; if (n % 2) { const [a, b] = N.jokes[(n >> 1) % N.jokes.length]; say(a, 'npc', 3.4); setTimeout(() => { if (W && W.id === w.id && MODE === 'roam') { say(b, 'npc', 4); SND.haha(); PL.happy = 1.4; } }, 3700); } else say(N.lines[(n >> 1) % N.lines.length], 'npc', 4.5);
}
function talkLittle(L) { const q = curQ(), st = qs(W.id); if (!q || !q.ask) return; PL.yaw = Math.atan2(L.x - PL.x, L.z - PL.z); SND.animal(wOf(W.id).npc.snd, 1); ask(q.ask(), first => { if (!W || L.got) return; L.got = 1; L.happy = 3; st.got.push(L.i); st.n = st.got.length; save(); starsUp(first ? 2 : 1, [L.x, L.y + 1, L.z]); burst([L.x, L.y + 1, L.z], 16); missionCard(); pop(missie); if (W.def.littleDone) W.def.littleDone(L); if (st.n >= q.need) { QBUSY = 1; setTimeout(() => questDone(q, W.id), 1100); } }, { title: `Little ${wOf(W.id).npc.name}` }); }
/* the race over the savanna: ten stars, one after the other */
function raceStart(q) { if (!W || RACE) return; const L = []; let a = Math.atan2(PL.x, PL.z); for (let k = 0; k < q.need; k++) { a += .62; const r = 17 + (k * 7 % 12), o = { x: Math.sin(a) * r, z: Math.cos(a) * r }; pushOutOf(o, 1.4, gh(o.x, o.z), 2); L.push({ x: o.x, z: o.z, y: gh(o.x, o.z), got: 0 }); } RACE = { q, L, n: 0, need: q.need, t: q.time, t0: q.time }; $('#kijk').hidden = true; banner('GO! 🏁', `${q.need} ⭐`); SND.whoosh(); missionCard(); }
function raceEnd(won) { const R = RACE; RACE = null; if (won) { const used = Math.round((R.t0 - R.t) * 10) / 10, best = S.best[W.id]; if (!best || used < best) S.best[W.id] = used; save(); const st = qs(W.id); if (curQ() === R.q) { st.n = R.need; questReady(R.q); } else { banner('🏁', `${used} s`); starsUp(5, mePos()); } SND.win(); } else { SND.bad(); banner('Time\'s up! ⏱', `You got ${R.n} of ${R.need}`); say('So close! Talk to me to try again!', 'npc', 3); } missionCard(); }

/* ---------- the green button: the closest thing you can do ---------- */
function choose() {
  use = null; if (MODE !== 'roam' || PL.ride || QZ || SHOT) { landB.hidden = true; return; } const L = [], w = wOf(W.id), paid = paidOK(w), o = (x, z, r, label, go, y) => { const d = Math.hypot(PL.x - x, PL.z - z); if (d < r && (y === undefined || Math.abs(PL.y - y) < 3)) L.push({ d: d / r, label, go }); };
  const [lx, ly, lz] = W.land; o(lx, lz, 3.2, '🎈 Fly on', flyOff); if (W.mailAt) o(W.mailAt[0], W.mailAt[1], 1.9, S.post ? '📮 Take other post' : '📮 Take the post', takePost); o(W.npc.x, W.npc.z, W.def.npcTalk || 3.4, `💬 Talk to ${w.npc.name}`, talkNpc, W.npc.p[1]);
  for (const I of W.infos) { const p = I.post || [I.x, I.z]; o(p[0], p[1], 2.3, '📸 Take a photo', () => takePhoto(I), I.y); } for (const q of W.little || []) if (!q.got) o(q.x, q.z, 2.4, '💬 Help the little one', () => talkLittle(q), q.y);
  for (const u of W.use) if (!u.off || !u.off()) { const p = u.pos ? u.pos() : [u.x, u.z]; o(p[0], p[1], u.r, typeof u.label === 'function' ? u.label() : u.label, () => paid || u.free ? u.go(u) : openSlot(w.name), u.y); }
  for (const x of L) if (!use || x.d < use.d) use = x; if (use && !PL.frozen) { landB.hidden = false; if (landB._t !== use.label) { landB._t = use.label; landB.textContent = use.label; } } else landB.hidden = true;
}
landB.addEventListener('click', () => { if (MODE === 'roam' && use && !PL.frozen) { const g = use.go; landB.hidden = true; g(); } else if (MODE === 'fly' && use) { const g = use.go; landB.hidden = true; g(); } else if (MODE === 'mini' && MINI && MINI.act) MINI.act(); });
function walkEnd(dt) {
  choose(); if (!paidOK(W.id) && MODE === 'roam' && !anyOpen()) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`; if (peekT <= 0) { peekT = 30; openSlot(`Do you want to stay in ${wOf(W.id).name}?`); } }
  if (RACE && !paused) { RACE.t -= dt; if (Math.ceil(RACE.t) !== RACE.s) { RACE.s = Math.ceil(RACE.t); missionCard(); if (RACE.s < 10) SND.beep(); } if (RACE.t <= 0) raceEnd(0); }
  PL.idle = PL.mv < .05 && !PL.frozen && !PL.ride && !PL.air && !QZ ? PL.idle + dt : 0; if (PL.idle > 13) { PL.idle = -8; PL.happy = 0; PL.dance = 3; say(pick(['La la la…', 'Which way is NORTH? The red needle knows!', 'Are we going or what?', 'Watch my moves! 💃', 'I wonder what is behind that hill…', 'I could eat a whole pizza. Or a taco. Or both!']), 'me', 2.6); } if (PL.dance > 0) PL.dance -= dt; if (PL.dizzy > 0) PL.dizzy -= dt; if (PL.happy > 0) PL.happy -= dt; bonkCD -= dt; warnCD -= dt;
  if (!PL.ride) PL.anim = SHOT ? SHOT.anim : PL.dizzy > 0 ? 'val' : PL.air ? PL.vy > -5 ? 'spring' : 'val' : PL.mv > .1 ? PL.wade ? 'wading' : 'loop' : PL.happy > 0 ? 'juich' : PL.dance > 0 ? 'dans' : use && /Talk/.test(use.label) ? 'zwaai' : 'sta';
}

/* ---------- photos: the camera flies to the right spot, you pose, flash! ---------- */
const FOTOS = {}, fotoKey = id => 'compasskids-foto-' + id; const fotoOf = id => { if (FOTOS[id] === undefined) { try { FOTOS[id] = localStorage.getItem(fotoKey(id)) || ''; } catch (e) { FOTOS[id] = ''; } } return FOTOS[id]; };
function takePhoto(I) { if (SHOT) return; const at = I.at, p = I.me || [I.x, I.z], y = I.y ?? floorAt(p[0], p[1]); let e = I.eye; if (!e) { const dx = p[0] - at[0], dz = p[1] - at[2], l = Math.hypot(dx, dz) || 1; e = [p[0] + dx / l * 4.4, y + 1.9, p[1] + dz / l * 4.4]; } PL.x = p[0]; PL.z = p[1]; PL.y = y; PL.vel = [0, 0]; PL.mv = 0; PL.air = false; PL.yaw = Math.atan2(e[0] - p[0], e[2] - p[1]); SHOT = { I, t: 0, eye: [e[0], Math.max(e[1], gh(e[0], e[2]) + .7), e[2]], at, fov: I.fov || .9, anim: pick(['zwaai', 'juich', 'zwaai']) }; landB.hidden = true; praat.hidden = true; sayT = 0; SND.beep(); }
function shotTick(dt) {
  const s = SHOT; if (!s) return; s.t += dt; if (s.t > 1.15 && !s.snap) { s.snap = 1; SHOT.want = 1; } // drawAll makes the picture
  if (s.done && !s.told) { s.told = 1; const I = s.I, first = !S.photos.includes(I.id); if (first) { S.photos.push(I.id); starsUp(2, mePos()); if (S.photos.length === 1) setTimeout(() => hint('📸 Your photo is in your passport now!', 4), 3600); } save(); flash(); SND.camera(); showFact(I); }
  if (s.t > 2.5) { SHOT = null; camCut = 0; }
}
function flash() { const f = $('#flits'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => { f.hidden = true; }, 620); }
function shotGrab() { if (!SHOT || !SHOT.want) return; SHOT.want = 0; SHOT.done = 1; const c = document.createElement('canvas'); c.width = 330; c.height = 220; const g = c.getContext('2d'), k = Math.max(330 / cv.width, 220 / cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(cv, (330 - cv.width * k) / 2, (220 - cv.height * k) / 2, cv.width * k, cv.height * k); let u = ''; try { u = c.toDataURL('image/jpeg', .74); } catch (e) {} if (u.length > 2000) { FOTOS[SHOT.I.id] = u; try { localStorage.setItem(fotoKey(SHOT.I.id), u); } catch (e) {} } }

/* ---------- riding along: over a path of points. o: { pts [[x, y, z]], sp, anim, k (camera), end, tick, face } ---------- */
function rideStart(o) { const L = [0]; for (let k = 1; k < o.pts.length; k++) L.push(L[k - 1] + V.dist(o.pts[k], o.pts[k - 1])); PL.ride = { ...o, L, s: 0, v: o.v0 ?? o.sp }; PL.vel = [0, 0]; PL.air = false; PL.vy = 0; PL.mv = 0; landB.hidden = true; turbo.hidden = !o.jump; if (o.jump) turbo.textContent = o.jump; PL.anim = o.anim || 'zit'; }
const ridePos = (R, s) => { const L = R.L; s = clamp(s, 0, L[L.length - 1] - .001); let k = R.k0 || 0; if (L[k] > s) k = 0; while (L[k + 1] < s) k++; R.k0 = k; const u = (s - L[k]) / Math.max(.001, L[k + 1] - L[k]); return [V.mix(R.pts[k], R.pts[k + 1], u), V.sub(R.pts[k + 1], R.pts[k])]; };
function rideOff() { PL.ride = null; roamControls(); }
function rideTick(dt) { const R = PL.ride; if (R.free) { R.tick(dt, R); return; } const [p, d] = ridePos(R, R.s), l = Math.hypot(...d) || 1; if (R.grav) R.v = clamp(R.v - d[1] / l * R.grav * dt - R.v * (R.drag ?? .12) * dt, R.min ?? 3, R.max ?? 26); R.s += R.v * dt; const [q] = ridePos(R, R.s); PL.x = q[0]; PL.y = q[1]; PL.z = q[2]; if (R.face !== 0) PL.yaw += angDiff(Math.atan2(d[0], d[2]) + (R.back ? Math.PI : 0), PL.yaw) * (1 - Math.exp(-dt * 9)); camYaw += angDiff(PL.yaw + (R.back ? Math.PI : 0), camYaw) * (1 - Math.exp(-dt * 2.4)); if (R.tick) R.tick(dt, R); worldTouch(dt); if (PL.ride === R && R.s >= R.L[R.L.length - 1]) { PL.ride = null; roamControls(); PL.vel = [d[0] / l * Math.min(R.v, 9), d[2] / l * Math.min(R.v, 9)]; PL.air = true; PL.vy = R.hop || 0; if (R.end) R.end(R); } }
