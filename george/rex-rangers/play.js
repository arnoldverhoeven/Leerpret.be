'use strict';
/* Rex Rangers: walking, jumping, swimming, riding, flying the balloon, and everything you touch on the way. */
const npcName = Z => DINO[Z.id].animal;
const isWater = (x, z) => waterAt(x, z) != null;
let stepT = 0, wetT = 0, camBack = 1, padT = 0;

/* ---------- walking, running, swimming, riding ---------- */
function walk(dt) {
  const Z = ZH, R = PLY.mount; if (PLY.ride) { rideStep(Z, dt); walkEnd(dt, Z); return; }
  const [sx, sy] = PLY.frozen ? [0, 0] : stickXY(), cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], cr = [-Math.cos(camYaw), 0, Math.sin(camYaw)]; let mx = cf[0] * -sy + cr[0] * sx, mz = cf[2] * -sy + cr[2] * sx; const m = Math.min(1, Math.hypot(mx, mz));
  if (m > .08) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; PLY.yaw += angDiff(Math.atan2(mx, mz), PLY.yaw) * (1 - Math.exp(-dt * (R ? 5.5 : 10))); }
  // how deep is the water here?
  const w = waterAt(PLY.x, PLY.z), g0 = floorAt(PLY.x, PLY.z, PLY.y + .3), deep = w != null ? w - g0 : 0, float = R ? (R.def.swim ? 1.3 * R.def.s : 1.5) : .92, sw = deep > float && PLY.y < w - float + .5 && !(R && R.fl); if (sw && !PLY.swim) { SND.splash(.7); for (let k = 0; k < 14; k++) PT.add({ p: [PLY.x + rr(-.5, .5), w + .1, PLY.z + rr(-.5, .5)], v: [rr(-2, 2), rr(2, 4.5), rr(-2, 2)], k: 1, c: [.86, .96, 1], a: .8, s0: .1, life: .7, gr: 9 }); } PLY.swim = sw;
  const boost = R && R.boost > 0 ? 1.75 : 1; if (R && R.boost > 0) R.boost -= dt; let spd = (R ? R.def.spd : S.hat === 'propeller' ? 12.5 : 10) * boost; if (sw) spd *= R ? R.def.swim || .55 : .62; else if (deep > .45) spd *= R ? .85 : .72;
  const slip = Z && Z.pond && Math.hypot(PLY.x - Z.pond[0], PLY.z - Z.pond[1]) < Z.pond[2] ? .7 : Z && Z.slippy ? 2.2 : 12, fr = PLY.launch > 0 ? 0 : R && R.fl ? 2.4 : PLY.air ? 3.4 : slip; PLY.launch -= dt;
  if (R && R.boost > 0 && m < .2) { mx = Math.sin(PLY.yaw); mz = Math.cos(PLY.yaw); } const push = R && R.boost > 0 ? 1 : m > .08 ? m : 0; PLY.vel[0] = lerp(PLY.vel[0], mx * spd * push, 1 - Math.exp(-dt * fr)); PLY.vel[1] = lerp(PLY.vel[1], mz * spd * push, 1 - Math.exp(-dt * fr)); const v = Math.hypot(PLY.vel[0], PLY.vel[1]);
  PLY.mv = lerp(PLY.mv, Math.min(1, v / 8), 1 - Math.exp(-dt * 10)); PLY.ph += dt * 11 * PLY.mv; if (R) { R.ph += v * dt / (STRIDE[R.who] * R.def.s) * TAU * .8; R.v = v; }
  const ox = PLY.x, oz = PLY.z, oy = PLY.y; let nx = ox + PLY.vel[0] * dt, nz = oz + PLY.vel[1] * dt; const lim = HALF - 22; nx = clamp(nx, -lim, lim); nz = clamp(nz, -lim, lim);
  // the deep sea: only a swimming dinosaur may go there
  const tooDeep = (x, z) => gh(x, z) < (R && R.def.swim ? -99 : R && R.fl ? -99 : -3.1) && !(PLY.air && PLY.y > 2) && floorAt(x, z, PLY.y + .3) < -3.1;
  if (tooDeep(nx, nz) && !(tooDeep(ox, oz) && gh(nx, nz) > gh(ox, oz) - .03)) { nx = ox; nz = oz; PLY.vel = [PLY.vel[0] * -.3, PLY.vel[1] * -.3]; if (warnCD <= 0) { say(R ? 'That is too deep for my dino!' : 'Too deep for me! Let\'s take the balloon 🎈', 'me', 2.5); if (!R) hint('🎈 Tap "Call balloon" to fly over the sea!', 3); warnCD = 6; } }
  // steep mountains: you slide back
  const hgt = (x, z) => floorAt(x, z, PLY.y + .35); if (!PLY.air && !sw) { const l = Math.hypot(nx - ox, nz - oz); if (l > 1e-4) { const up = q => (hgt(q[0], q[1]) - hgt(ox, oz)) / Math.max(.02, Math.hypot(q[0] - ox, q[1] - oz)), bad = q => gh(q[0], q[1]) > hgt(ox, oz) - .1 && up(q) > 1.25 && gn(q[0], q[1])[1] < .66; if (bad([nx, nz])) { if (!bad([nx, oz])) nz = oz; else if (!bad([ox, nz])) nx = ox; else { nx = ox; nz = oz; PLY.vel = [0, 0]; if (warnCD <= 0) { say(pick(['Too steep for my shoes!', 'I\'m a ranger, not a mountain goat!']), 'me', 2); warnCD = 7; } } } } }
  PLY.x = nx; PLY.z = nz; if (!PLY.ride) solids(dt, Z, R, v);
  // up and down
  if (input.jumpHit && !PLY.frozen) { if (R && R.def.fly) { flap(R); } else if (!PLY.air || sw) { PLY.vy = R ? R.def.jump : sw ? 7.5 : 8.6; PLY.air = true; SND.jump(); if (sw) SND.swim(); } } input.jumpHit = false; if (input.powHit && R && !PLY.frozen) power(R); input.powHit = false;
  windTick(dt, R); const gr = R && R.fl ? 7.5 : PLY.glide > 0 && PLY.vy < 0 ? 4.5 : 22; const surf = sw ? w - float : -1e9; let floor = Math.max(floorAt(PLY.x, PLY.z, PLY.y + .3), surf); if (tooDeep(PLY.x, PLY.z)) floor = Math.max(floor, -2);
  if (PLY.air) { PLY.vy -= gr * dt; if (R && R.fl) { const dive = sy > .45; if (dive) PLY.vy -= 9 * dt; PLY.vy = Math.max(PLY.vy, dive ? -13 : -4.5); } else if (PLY.glide > 0) PLY.vy = Math.max(PLY.vy, -3.4); PLY.y += PLY.vy * dt; if (PLY.y <= floor) landed(floor, R, sw); }
  else if (floor < PLY.y - .75 && !sw) { PLY.air = true; PLY.vy = Math.min(0, PLY.vy); } else { PLY.y = lerp(PLY.y, floor, 1 - Math.exp(-dt * (sw ? 5 : 18))); if (sw) PLY.y += Math.sin(time * 2.4) * .0025; }
  // where the camera looks
  if (m > .08 && mx * cf[0] + mz * cf[2] > -.4) camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 1.6 * m));
  if (R) { R.x = PLY.x; R.z = PLY.z; R.y = PLY.y; R.yaw = PLY.yaw; R.fl = R.def.fly && PLY.air && PLY.y - floor > .4 ? 1 : 0; const tl = clamp(angDiff(Math.atan2(PLY.vel[0], PLY.vel[1]), PLY.yaw), -.6, .6); R.roll = R.fl ? lerp(R.roll || 0, -tl * .6, 1 - Math.exp(-dt * 4)) : R.def.jeep ? 0 : 0; if (R.def.jeep) { const f = 1.6, a = floorAt(PLY.x + Math.sin(PLY.yaw) * f, PLY.z + Math.cos(PLY.yaw) * f, PLY.y + 1), b = floorAt(PLY.x - Math.sin(PLY.yaw) * f, PLY.z - Math.cos(PLY.yaw) * f, PLY.y + 1); R.pitch = lerp(R.pitch || 0, PLY.air ? -.1 : -Math.atan2(a - b, f * 2), 1 - Math.exp(-dt * 7)); } }
  // steps, dust, splashes, wakes
  if (!PLY.air && v > 2) { stepT -= v * dt; if (stepT < 0) { stepT = R ? (R.def.jeep ? 1.2 : STRIDE[R.who] * R.def.s * .5) : 1.7; const k = deep > .1 ? 3 : 0; if (deep > .1 && !sw) { SND.plop(); for (let i = 0; i < 6; i++) PT.add({ p: [PLY.x + rr(-.3, .3), w + .05, PLY.z + rr(-.3, .3)], v: [rr(-1, 1), rr(1, 2.6), rr(-1, 1)], k: 1, c: [.88, .97, 1], a: .7, s0: .07, life: .5, gr: 9 }); } else if (!sw) { if (R && !R.def.jeep && R.def.rad > 1.3) SND.stomp(.35); else SND.step(Z && Z.slippy ? 1 : g0 > gh(PLY.x, PLY.z) + .2 ? 2 : k); const c = landCol(PLY.x, PLY.z, gh(PLY.x, PLY.z), 1), q = c[4] > .4 || R || v > 13; if (q) for (let i = 0; i < (R ? 4 : 2); i++) PT.add({ p: [PLY.x - Math.sin(PLY.yaw) * .4 + rr(-.3, .3), PLY.y + .1, PLY.z - Math.cos(PLY.yaw) * .4 + rr(-.3, .3)], v: [rr(-.6, .6), rr(.3, 1), rr(-.6, .6)], k: 0, c: [c[0] / 255 * .9 + .1, c[1] / 255 * .9 + .1, c[2] / 255 * .9 + .1], a: .45, s0: .2, s1: R ? 1.1 : .6, life: .7 }); } } }
  if (sw && (wetT -= dt) < 0 && v > .5) { wetT = .28; PT.add({ p: [PLY.x, w + .04, PLY.z], k: 8, c: [1, 1, 1], a: .55, s0: .4, s1: R ? 3.6 : 2, life: 1.3, st: .32, rot: 0 }); if (Math.random() < .35) SND.swim(); }
  walkEnd(dt, Z);
}
function landed(floor, R, sw) {
  const hard = PLY.vy; PLY.y = floor; PLY.air = false; PLY.launch = 0; PLY.glide = 0; PLY.vy = 0;
  if (R && R.slam) { R.slam = 0; SND.stomp(1.2); shake = .3; ringFx(mePos()); smashNear(mePos(), 6.5, 'stomp'); for (const Z of ZONES) if (Z === ZH) for (const a of Z.anim) if (a.w && Math.hypot(a.w.x - PLY.x, a.w.z - PLY.z) < 30) a.w.hop = 1; return; }
  if (sw) { SND.splash(.5); return; } if (hard < -7) { SND.land(); shake = Math.max(shake, Math.min(.14, -hard * .008)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; PT.add({ p: [PLY.x + Math.cos(a) * .4, floor + .1, PLY.z + Math.sin(a) * .4], v: [Math.cos(a) * 2.4, .5, Math.sin(a) * 2.4], k: 0, c: [.88, .83, .74], a: .45, s0: .2, s1: .9, life: .6 }); } }
}
function flap(R) { SND.flap(); PLY.air = true; PLY.vy = Math.min(9, Math.max(PLY.vy, 0) + 7); if (PLY.y > 95) PLY.vy = Math.min(PLY.vy, 1); for (let k = 0; k < 5; k++) PT.add({ p: [PLY.x + rr(-1, 1), PLY.y, PLY.z + rr(-1, 1)], v: [rr(-.5, .5), -3, rr(-.5, .5)], k: 0, c: [1, 1, 1], a: .35, s0: .3, s1: 1, life: .5 }); }
// warm air lifts you up; then you float down on a big leaf
function windTick(dt, R) { for (const W of WINDS) { const d = Math.hypot(PLY.x - W.x, PLY.z - W.z); if (d > W.r + (R ? .8 : 0) || PLY.y > W.y + W.h || PLY.y < W.y - 1) continue; if (W.g) { const a = W.a || (W.a = ZONES.flatMap(Z => Z.anim).find(a => a.k === 'geyser' && a.x === W.x)); if (!a || !a.on) continue; if (!PLY.air) { SND.geyser(); say(pick(['WHEEEE!', 'Hot shower!', 'I can fly!']), 'me', 1.6); } } else if (!PLY.air) { SND.whoosh(); if (warnCD <= 0) { warnCD = 5; say(pick(['Up, up and away!', 'The wind lifts me up!', 'I\'m as light as a feather!']), 'me', 2); } } PLY.air = true; PLY.vy = Math.min(PLY.vy + 46 * dt, W.g ? 15 : 13); PLY.glide = 1; } if (PLY.glide > 0 && !PLY.air) PLY.glide = 0; }
function solids(dt, Z, R, v) {
  const q = { x: PLY.x, z: PLY.z }, rad = R ? R.def.rad * .8 : .45, tall = R ? 3 : 1.7; let hit = pushOutOf(q, rad, PLY.y, tall);
  // the friends themselves
  for (const Y of ZONES) { if (Math.hypot(PLY.x - Y.home[0], PLY.z - Y.home[1]) > 9 || RACE && RACE.Z === Y && RACE.run) continue; const r = (CH[Y.who].rad || 1.4) * 1.15 + rad * (R ? 1.7 : 1), dx = q.x - Y.home[0], dz = q.z - Y.home[1], l = Math.hypot(dx, dz); if (l < r && l > .01 && PLY.y < Y.homePos[1] + 4) { q.x = Y.home[0] + dx / l * r; q.z = Y.home[1] + dz / l * r; } }
  for (const o of RIDE) { if (o === R) continue; const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz), r = o.def.rad * .8 + rad; if (l < r && l > .01 && PLY.y < o.y + 2.6) { q.x = o.x + dx / l * r; q.z = o.z + dz / l * r; } }
  if (Z && Z.train) { const c = carPos(Z), r = 2.7 + rad, dx = q.x - c[0], dz = q.z - c[2], l = Math.hypot(dx, dz); if (l < r && PLY.y < 3.6) { q.x = c[0] + dx / l * r; q.z = c[2] + dz / l * r; if (bonkCD <= 0) { bonkCD = 3; SND.whale(); say('Whoa! Climb ON Bruno, don\'t get stepped on!', 'me', 2); } } }
  PLY.x = q.x; PLY.z = q.z; if (!hit) return; const into = -(PLY.vel[0] * hit.nx + PLY.vel[1] * hit.nz) / (v || 1); const n = PLY.vel[0] * hit.nx + PLY.vel[1] * hit.nz; if (n < 0) { PLY.vel[0] -= hit.nx * n; PLY.vel[1] -= hit.nz * n; }
  if (R && R.boost > 0 && smashNear([PLY.x, PLY.y, PLY.z], 2.6 + R.def.rad, 'ram')) return;
  if (!R && v > 7 && into > .6 && bonkCD <= 0 && !PLY.air) { bonkCD = 4; dizzy = 1.8; SND.bonk(); shake = .08; PLY.vel = [hit.nx * 5, hit.nz * 5]; PLY.vy = 4; PLY.air = true; for (let k = 0; k < 6; k++) PT.add({ p: [PLY.x + rr(-.4, .4), PLY.y + 2 + rr(0, .4), PLY.z + rr(-.4, .4)], v: [rr(-1, 1), rr(.4, 1.4), rr(-1, 1)], k: 2, c: [1, .9, .3], s0: .3, s1: .1, life: 1 }); say(pick(['BONK! Ouch, who put that there?', 'Oopsie! I didn\'t see that!', 'Ow ow ow... I see stars! ⭐', 'Sorry, Mr. Tree!', 'Note to self: walls are hard.', 'I meant to do that!']), 'me', 2.2); }
}
function walkEnd(dt, Z) {
  const pos = mePos(); if (Z) placeTouch(Z, pos, dt); worldTouch(pos, 0, false); choose(Z, pos);
  // stand still for a while and the ranger gets bored and does something silly
  idleT = PLY.mv < .05 && !PLY.frozen && !PLY.ride && !PLY.air && !PLY.mount && MODE === 'walk' && !PLY.swim ? idleT + dt : 0;
  if (idleT > 9) { idleT = -5; kidSpin = 1; say(pick(['Is it snack time yet? 🍪', 'I wonder if a T-Rex can do a push-up...', 'La la la... *dances*', 'Hello? Anybody? Let\'s go exploring!', 'I could do this all day! ...actually, no.', 'Psst! There\'s a lot more to discover!', 'Watch my moves! 💃', 'Maybe I\'ll take a tiny nap... NO! Adventure!']), 'me', 2.6); }
  if (dizzy > 0) dizzy -= dt; if (kidSpin > 0) kidSpin -= dt / 3.2;
  const h = PLY.y - floorAt(PLY.x, PLY.z, PLY.y + .3); PLY.anim = PLY.ride ? 'rijd' : PLY.swim ? (PLY.mv > .15 ? 'zwem' : 'drijf') : kidSpin > 0 ? 'dans' : PLY.glide > 0 && PLY.air ? 'val' : PLY.air ? (PLY.vy > -3 ? 'spring' : 'val') : partyT > 0 && PLY.mv < .2 ? 'dans' : PLY.mv > .12 ? 'loop' : use && use.wave && PLY.mv < .2 ? 'zwaai' : 'sta';
}
/* ---------- what happens in a place when you walk there ---------- */
function placeTouch(Z, pos, dt) {
  const R = PLY.mount, can = open_(Z);
  for (const b of Z.bounce) if (!PLY.ride && PLY.vy <= 0 && Math.abs(PLY.y - b.y - (b.kind === 'lily' ? 0 : b.kind === 'drum' ? 1.35 : 1.7)) < (b.kind === 'lily' ? .8 : 1.1) + (PLY.air ? .4 : -.6) || !PLY.ride && b.kind !== 'lily' && Math.abs(PLY.y - b.y) < .5 && !PLY.air) { const d = Math.hypot(PLY.x - b.x, PLY.z - b.z); if (d > b.r || !PLY.ride && PLY.vy > 0) continue; PLY.vy = b.pow * .78; PLY.y = Math.max(PLY.y, b.y + .1); PLY.air = true; b.t = 0; b.kind === 'drum' ? (SND.stomp(.9), SND.boing()) : SND.boing(); if (bonkCD <= 0) { bonkCD = 2.4; say(pick(['Boing!', 'Kangaroo jump!', 'Wheee!', 'Hop hop hop!']), 'me', 1.4); } break; }
  if (!(R && R.def.hot)) for (const hp of Z.hot) if (!PLY.ride && PLY.y - gh(PLY.x, PLY.z) < .4 && Math.hypot(PLY.x - hp.x, PLY.z - hp.z) < hp.r) { PLY.vy = 11.5; PLY.air = true; SND.lava(); shake = .1; for (let k = 0; k < 10; k++) PT.add({ p: [PLY.x, PLY.y + .4, PLY.z], v: [rr(-2, 2), rr(2, 5), rr(-2, 2)], k: 5, c: [1, .5, .15], s0: .4, s1: 0, life: .8, gr: 6 }); if (hotCD <= 0) { hotCD = 2.5; say(pick(['HOT HOT HOT! 🔥', 'Ouch! Lava is not a trampoline!', 'Yikes, my shoes are smoking!']), 'me', 2); } }
  if (Z.id === 'volcano' && !(R && R.def.hot) && gh(PLY.x, PLY.z) > PLY.y - .4 && LAVA.some(([x, z]) => Math.hypot(PLY.x - x, PLY.z - z) < 1.9)) { PLY.vy = 11; PLY.air = true; PLY.vel = [(PLY.x < 352 ? -1 : 1) * 9, 4]; PLY.launch = .4; SND.lava(); if (hotCD <= 0) { hotCD = 2.5; say('HOT HOT HOT! 🔥', 'me', 2); } }
  const q = curQ(Z), chest_ = add(pos, [0, .8, 0]), rr_ = R ? 1.6 : 0;
  if (can && q && (q.type === 'collect' || q.type === 'find' || q.type === 'compass')) q.items.forEach((it, i) => { if (!it.got && V.dist(chest_, add(it.pos, [0, .8, 0])) < 2.5 + rr_) pickUp(Z, q, i); });
  if (can && !S.secrets.includes(Z.id) && V.dist(chest_, atG(Z.secret[0], Z.secret[1], 1.6)) < 2.4 + rr_) { S.secrets.push(Z.id); save(); hud(); checkDivers(); SND.win(); burst(pos, 30); banner('Golden ammonite! 🐚', `${S.secrets.length} of ${ZONES.length} found`); say('A hidden golden ammonite fossil! Shiny!', 'me', 2.5); }
  for (const s of Z.stars) if (s.got <= 0 && V.dist(chest_, s.p) < 2 + rr_) { s.got = 150; SND.star(); starsUp(1, s.p); }
  if (RACE && RACE.Z === Z) raceStep(Z, pos, dt); if (Z.notes) notesStep(Z, dt); if (Z.snack && Z.snack.on) snackStep(Z, pos);
}
/* ---------- the green button: the closest thing you can do ---------- */
function choose(Z, pos) {
  use = null; const L = [], R = PLY.mount, o = (c, r, label, go, wave) => { const d = Math.hypot(pos[0] - c[0], pos[2] - c[2]); if (d < r && Math.abs(pos[1] - c[1]) < 4) L.push({ d: d / r, label, go, wave }); };
  if (R) { if (!PLY.air || PLY.swim) L.push({ d: .98, label: R.def.jeep ? '🧒 Get out' : '🧒 Hop off', go: () => hopOff() }); }
  if (Z) { const q = curQ(Z); if (!(RACE && RACE.Z === Z)) o(Z.homePos, 5.4 + (R ? 1.6 : 0), `💬 Talk to ${nameOf(Z)}`, () => talkResident(Z), 1); o(Z.airPos, 4.4, '🔥 Ranger station', () => openFuel(Z));
    if (Z.train && !PLY.ride && !R && open_(Z)) { const c = carPos(Z); if (Math.hypot(pos[0] - c[0], pos[2] - c[2]) < 5.6) L.push({ d: .1, label: '🦕 Climb on Bruno!', go: () => startRide(Z) }); }
    if (open_(Z) && q && q.type === 'visit') q.items.forEach((it, i) => { if (!it.got) o(it.pos, 3.8 + (R ? 1.4 : 0), `💬 Talk to the ${npcName(Z)}`, () => talkNpc(Z, q, i), 1); });
    if (open_(Z)) { for (const D of Z.digs) if (!S.digs.includes(D.id)) o([D.x, D.y, D.z], 4.3, '⛏️ Dig for fossils', () => openDig(D)); if (Z.nest) o([Z.nest[0], gh(...Z.nest), Z.nest[1]], 5, S.sheep.length > S.babies.length ? '🐣 Hatch an egg' : '🥚 Warm nest', () => openNest()); if (Z.scope) o([Z.scope[0], Z.homePos[1] + Z.scopeY, Z.scope[1]], 2.4, '🔭 Look through the telescope', () => startScope(Z)); if (Z.cannon) o([Z.cannon[0], gh(...Z.cannon), Z.cannon[1]], 4, '🍡 Fire a marshmallow!', () => fireCannon(Z)); if (Z.notes && !(Z.song && Z.song.on)) o([Z.notes[3].x, gh(Z.notes[3].x, Z.notes[3].z), Z.notes[3].z], 6.5, '🎵 Play a song', () => startSong(Z)); if (S.fed[Z.id] !== dayKey() && !(Z.snack && Z.snack.on) && !RACE) o([Z.home[0] - 4.6, Z.homePos[1], Z.home[1] + 2.4], 3, `🍽️ Snack time for ${nameOf(Z)}`, () => startSnack(Z)); } }
  if (!R && !PLY.ride) { const r = nearRide(pos[0], pos[2], pos[1]); if (r && (open_(r.Z) || r.def.jeep)) L.push({ d: .35, label: r.def.jeep ? '🚙 Drive the jeep' : `🦖 Ride ${r.def.name}`, go: () => hopOn(r) }); }
  if (!SUB.call && !R) o([SUB.pos[0], SUB.pos[1] - 1, SUB.pos[2]], 5, '🎈 Hop in the balloon', hopIn);
  for (const x of L) if (!use || x.d < use.d) use = x; if (PLY.ride) use = null;
  if (use && !PLY.frozen) { landB.hidden = false; landB.classList.remove('uit'); if (landB._t !== use.label) { landB._t = use.label; landB.textContent = use.label; } } else landB.hidden = true;
  $('#roepB').hidden = SUB.call || PLY.ride || Math.hypot(pos[0] - SUB.pos[0], pos[2] - SUB.pos[2]) < 25;
}
landB.addEventListener('click', () => { if (MODE === 'sub') return hopOut(); if (MODE === 'scope') return endScope(); if (MODE === 'walk' && use && !PLY.frozen) use.go(); });
$('#roepB').addEventListener('click', callSub);

/* ---------- things out in the open ---------- */
function worldTouch(pos, rad, inSub) {
  const up = rad ? 3 : 0, p = [pos[0], pos[1] + up, pos[2]];
  for (const s of STARS) if (!s.got && V.dist(p, s.p) < rad + 2.2) { s.got = 40; SND.star(); starsUp(1, s.p); }
  for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && V.dist(p, s.p) < rad + 3.2) { s.beam = .001; SND.pick(); }
  for (const r of RINGS) if (r.t <= 0 && V.dist(p, r.p) < rad + 2.8) { r.t = 25; starsUp(2, r.p); SND.ring(); burst(r.p, 14); say(pick(['Whoosh! +2 ⭐', 'Ring dash! +2 ⭐', 'Swoosh! +2 ⭐']), 'me', 1.3); }
  for (const c of CHESTS) if (!S.chests.includes(c.id) && Math.hypot(pos[0] - c.x, pos[2] - c.z) < rad + 2.6 && pos[1] - c.p[1] < 5) { if (inSub) { if (warnCD <= 0) { hint('🦴 A fossil crate! Land and hop out to open it.', 3); warnCD = 5; } } else openChest(c); }
}
function openChest(c) { S.chests.push(c.id); c.o = .001; starsUp(5, add(c.p, [0, 1.4, 0])); checkDivers(); SND.chest(); burst(add(c.p, [0, 1, 0]), 34); shake = .15; banner('Fossil crate! 🦴', `+5 ⭐ · ${S.chests.length} of ${CHESTS.length} crates`); say(pick(['A real fossil!!', 'Ooh, a dino tooth!', 'What a find! To the museum!', 'A fossil fern! Millions of years old!']), 'me', 2.2); }

/* ---------- the balloon: stick left and right turns, up and down climbs and sinks, the burner goes up fast ---------- */
function drive(dt) {
  const [sx, sy] = stickXY(), burner = holding() && S.fuel > 0; if (burner && !boosting) SND.burner(); if (burner && Math.random() < dt * 4) SND.burner(.6); boosting = burner;
  if (holding() && S.fuel <= 0 && warnCD <= 0) { say('No hot air left! Land and fill up at a 🔥 station.', 'me', 3.5); warnCD = 6; }
  SUB.yaw -= sx * 1.35 * dt; SUB.roll = lerp(SUB.roll, sx * .16, 1 - Math.exp(-dt * 3)); const want = S.fuel <= 0 ? -3 : burner ? 9.5 : -sy * 7; SUB.vy = lerp(SUB.vy || 0, want, 1 - Math.exp(-dt * 1.8)); SUB.speed = lerp(SUB.speed, (1 - Math.max(0, sy) * .6) * 21, 1 - Math.exp(-dt * 1.2)); airTick(dt, burner ? 2.2 : 1);
  const f = fwd(SUB.yaw, 0); SUB.pos = add(SUB.pos, mul(add(add(mul(f, SUB.speed), [0, SUB.vy, 0]), SUB.push), dt)); SUB.push = mul(SUB.push, Math.exp(-dt * 2.5));
  const g = Math.max(0, floorAt(SUB.pos[0], SUB.pos[2], SUB.pos[1] + 1), waterAt(SUB.pos[0], SUB.pos[2]) || 0) + .5, ahead = Math.max(0, gh(SUB.pos[0] + f[0] * 12, SUB.pos[2] + f[2] * 12)) + 2; if (SUB.pos[1] < ahead && ahead - SUB.pos[1] > 1.5 && SUB.speed > 4) SUB.vy = Math.max(SUB.vy, 9); if (SUB.pos[1] < g) { SUB.pos[1] = g; SUB.vy = Math.max(0, SUB.vy); SUB.speed *= Math.exp(-dt * 3); }
  if (SUB.pos[1] > SURF) { SUB.pos[1] = SURF; SUB.vy = Math.min(0, SUB.vy); if (warnCD <= 0) { say('That\'s as high as we go! The air is too thin up here.', 'me', 2.5); warnCD = 8; } }
  const lim = HALF - 50; for (const k of [0, 2]) if (Math.abs(SUB.pos[k]) > lim) { SUB.pos[k] = Math.sign(SUB.pos[k]) * lim; SUB.yaw += angDiff(Math.atan2(-SUB.pos[0], -SUB.pos[2]), SUB.yaw) * (1 - Math.exp(-dt * 2)); if (warnCD <= 0) { say('That\'s the edge of the map! Turning back...', 'me', 3); warnCD = 8; } }
  const q = { x: SUB.pos[0], z: SUB.pos[2] }, hit = pushOutOf(q, 1.6, SUB.pos[1] + .4, 9); if (hit) { SUB.pos[0] = q.x; SUB.pos[2] = q.z; if (SUB.speed > 9) { SUB.push = [hit.nx * 7, 0, hit.nz * 7]; SUB.speed *= .4; bonk(); } }
  worldTouch(SUB.pos, 2.5, true); if (S.fuel <= 0 && SUB.pos[1] <= g + .1 && gh(SUB.pos[0], SUB.pos[2]) < .35) rescue();
  const low = SUB.pos[1] - g < 14, landOk = isLand(SUB.pos[0], SUB.pos[2]), L = !landOk ? '🌊 Fly to land to hop out' : low ? (ZH && open_(ZH) ? `🧒 Land in ${ZH.name}` : '🧒 Land here') : '⬇️ Go lower to land'; landB.hidden = false; if (landB._t !== L) { landB._t = L; landB.textContent = L; } landB.classList.toggle('uit', !(landOk && low));
}
function airTick(dt, burn = 1) {
  S.fuel = Math.max(0, S.fuel - dt * 100 / AIR_SEC * burn); save(); if ((hudT -= dt) <= 0) { hudT = .5; hud(); }
  if (S.fuel < 25 && airWarn >= 25) { SND.bad(); say('The burner is getting low! Let\'s land and fill up 🔥', 'me', 3.5); hint('🔥 Land somewhere and visit a ranger station!', 4.5); } if (S.fuel < 8 && airWarn >= 8) { SND.bad(); say('Hurry! Almost out of hot air!', 'me', 3); } airWarn = S.fuel;
}
function rescue() { const Z = ZONES.reduce((m, Y) => d2(SUB.pos, at(Y.c[0], Y.c[1])) < d2(SUB.pos, at(m.c[0], m.c[1])) ? Y : m, ZONES[0]); SUB.pos = add(Z.dockPos, [0, .3, 0]); SUB.speed = 0; SUB.vy = 0; S.fuel = 30; airWarn = 30; save(); hud(); SND.call(); camCut = 1; banner('Out of hot air! 🔥', `Friendly pterosaurs pulled you to ${Z.name}`); setTimeout(() => say('Phew! Thank you, little pterosaurs! Let\'s fill up the balloon.', 'me', 3.5), 1500); }
function bonk() { shake = .4; if (bonkCD > 0) return; bonkCD = 1.2; SND.bonk(); say(pick(['Bonk! Sorry!', 'Oopsie!', 'Whoa, who put that there?!', 'Careful with the dino balloon!']), 'me', 1.6); }
function hopIn() { if (MODE !== 'walk' || PLY.frozen) return; tEndRace(); stopSnack(); TR_ = { k: 'in', t: 0, from: mePos() }; MODE = 'enter'; controls('none'); landB.hidden = true; $('#roepB').hidden = true; SND.hop(); SUB.vy = 0; SUB.speed = 0; hud(); }
function hopOut() {
  if (MODE !== 'sub') return; const g = Math.max(0, floorAt(SUB.pos[0], SUB.pos[2], SUB.pos[1] + 1)) + .3; if (!isLand(SUB.pos[0], SUB.pos[2]) || SUB.pos[1] - g > 14) { SND.bad(); hint(isLand(SUB.pos[0], SUB.pos[2]) ? '⬇️ Fly lower first: let go of 🔥 and pull the stick down.' : '🌊 You can\'t hop out over the sea! Fly to land.', 3); return; }
  SUB.speed = 0; SUB.push = [0, 0, 0]; SUB.vy = 0; SUB.roll = 0; boosting = false; SUB.pos[1] = g; landB.classList.remove('uit'); const side = [Math.cos(SUB.yaw), 0, -Math.sin(SUB.yaw)]; let x = SUB.pos[0] + side[0] * 2.8, z = SUB.pos[2] + side[2] * 2.8; if (!isLand(x, z)) { x = SUB.pos[0] - side[0] * 2.8; z = SUB.pos[2] - side[2] * 2.8; if (!isLand(x, z)) { x = SUB.pos[0]; z = SUB.pos[2]; } }
  const q = { x, z }; pushOutOf(q, .5, g); PLY.x = q.x; PLY.z = q.z; PLY.y = floorAt(q.x, q.z, g + 1) + .5; PLY.vy = 4; PLY.air = true; PLY.vel = [0, 0]; PLY.yaw = SUB.yaw; camYaw = SUB.yaw; MODE = 'walk'; controls('walk'); SND.hop(); hud(); missionCard(); if (ZH && open_(ZH) && curQ(ZH)) setTimeout(() => { if (MODE === 'walk' && ZH) say(`Let's find ${nameOf(ZH)}!`, 'me', 2.2); }, 600);
}
function callSub() { if (MODE !== 'walk' || SUB.call) return; SUB.call = true; SND.call(); hint('📣 Your balloon is on its way!', 2.5); $('#roepB').hidden = true; }
function subTick(dt) {
  if (!SUB.call) return; const me = mePos(); let tgt = null; for (let k = 0; k < 10 && !tgt; k++) { const a = PLY.yaw + Math.PI / 2 + k * .63, x = me[0] + Math.sin(a) * 5, z = me[2] + Math.cos(a) * 5; if (gh(x, z) > .3 && okSpot(x, z, 1.4, .3)) tgt = [x, floorAt(x, z, me[1] + 2) + .3, z]; } if (!tgt) tgt = [me[0], Math.max(0, gh(me[0], me[2])) + .3, me[2] + 5];
  const d = V.sub(tgt, SUB.pos), l = len(d); if (l < 1.2) { SUB.call = false; SUB.pos = tgt; SND.toot(); return; } if (l > 150) { SUB.pos = add(tgt, [-90, 46, 60]); return; } const sp = clamp(l * 2.2, 5, 46), dd = add(d, [0, l > 24 ? 26 : 0, 0]); SUB.pos = add(SUB.pos, mul(V.norm(dd), Math.min(sp * dt, l))); SUB.yaw += angDiff(Math.atan2(d[0], d[2]), SUB.yaw) * (1 - Math.exp(-dt * 5)); SUB.pos[1] = Math.max(SUB.pos[1], Math.max(0, gh(SUB.pos[0], SUB.pos[2])) + .3);
}

/* ---------- riding Bruno the Brachiosaurus around the lake ---------- */
const TRAIN_SPD = .15, trainA = () => time * TRAIN_SPD, BRUNO = 1.05, carPos = Z => { const a = trainA(), c = Z.trainC, x = c[0] + Math.cos(a) * Z.trainR, z = c[1] + Math.sin(a) * Z.trainR; return [x, gh(x, z), z]; }, carDir = () => { const a = trainA(); return [-Math.sin(a), 0, Math.cos(a)]; };
let brunoSeat = null;
function drawBruno(Z) { const p = carPos(Z), d = carDir(), ph = trainA() * Z.trainR / (STRIDE.lake * BRUNO) * TAU, M = T(...p, 0, Math.atan2(d[0], d[2]), 0, BRUNO); CH.lake.draw(M, time * .9 + 30, -1, { mv: ph }); const B = BODYM; E.draw(saddleM('lake'), B, OL); const s = seatOf('lake'); brunoSeat = M4.pt(B, [0, s[1] + .12, s[2]]).slice(0, 3); }
function startRide(Z) { PLY.ride = { acc: 0 }; PLY.vel = [0, 0]; SND.whale(); act = { who: Z.who, t: 0 }; say('Up we go! Hold on tight, Bruno is SO tall!', 'me', 2.5); hint('Enjoy the view! Press JUMP to hop off.', 3); }
function rideStep(Z, dt) {
  if (!Z || !Z.train) { PLY.ride = null; return; } const s = brunoSeat || carPos(Z), d = carDir(); PLY.x = s[0]; PLY.z = s[2]; PLY.y = s[1] - .4; PLY.vy = 0; PLY.air = false; PLY.mv = 0; PLY.yaw = Math.atan2(d[0], d[2]); camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 3)); PLY.ride.acc += dt * TRAIN_SPD;
  const off = () => { const a = trainA(), c = Z.trainC; PLY.x = c[0] + Math.cos(a) * (Z.trainR + 4.5); PLY.z = c[1] + Math.sin(a) * (Z.trainR + 4.5); PLY.ride = null; PLY.air = true; };
  if (input.jumpHit) { input.jumpHit = false; off(); PLY.vy = 5; return; } if (PLY.ride.acc >= TAU) { off(); PLY.vy = 5; banner('All the way round! 🦕'); SND.win(); const q = curQ(Z); if (open_(Z) && q && q.type === 'ride') setTimeout(() => openMission(Z, q, () => missionDone(Z, q)), 900); else say('What a ride! Again? Mmmwooo!', Z.who, 2.5); }
}

/* ---------- arriving at a place ---------- */
function zoneTick(dt) {
  const p = mePosAny(), Z = zoneAt(p[0], p[2], ZH ? 1.3 : 1.15);
  if (Z !== lastZ) { lastZ = ZH = Z; tEndRace(); stopSnack(); peekT = 0; $('#kijk').hidden = true; music();
    if (Z) { syncItems(Z); const first = !S.visited[Z.id]; if (first) { S.visited[Z.id] = 1; save(); checkDivers(); hud(); pop($('#paspoort')); setTimeout(() => { SND.chest(); banner('New dino card! 🃏', `${DINO[Z.id].dino} · ${Object.keys(S.visited).length} of ${ZONES.length}`); }, 2600); }
      banner(`${ZEM[Z.id]} ${Z.name}`, open_(Z) ? `${Z.cont}${DINO[Z.id].call ? ' · ' + DINO[Z.id].call : ''}` : '🔒 You can take a peek!');
      if (!open_(Z)) { peekT = 30; $('#kijk').hidden = false; $('#kijk .ik').textContent = '👀'; hint(`👀 You can explore ${Z.name} for 30 seconds`, 4); } else if (MODE === 'sub') setTimeout(() => { if (MODE === 'sub' && ZH === Z) hint(`Fly low over the land and hop out to explore ${Z.name}!`, 3.5); }, 2500); } missionCard(); }
  if (Z && !open_(Z) && peekT > 0 && !PLY.frozen) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`;
    if (peekT <= 0) { const ch = CH[Z.who]; if (PLY.mount) hopOff(0); act = { who: Z.who, t: 0 }; openSlot(`Want to stay at ${Z.name}?`, `${ch.name} has 3 missions, a hidden golden ammonite and lots more to discover here. Unlock the full game to play in all ${ZONES.length} places: ride Bruno the Brachiosaurus, race the raptors and explore Mammoth Glacier!`); } }
  // the friend says hello when you come close
  if (Z && MODE === 'walk' && !Z.hi && V.dist(mePos(), Z.homePos) < 10) { Z.hi = 1; const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd](); if (!open_(Z)) say(`${pick(ch.greet)} Unlock the full game and I'll have missions for you!`, Z.who, 4.5); else { const q = curQ(Z); say(q ? pick(ch.greet) : 'Hello again, superstar! Talk to me, I know a good joke!', Z.who, 4); if (q) setTimeout(() => { if (MODE === 'walk' && ZH === Z && curQ(Z) === q && !PLY.frozen) say(q.intro, Z.who, 5); }, 4400); } }
  for (const Y of ZONES) if (Y !== Z && Y.hi) Y.hi = 0; if (Z && MODE === 'walk' && !PLY.frozen) photoTick(Z);
}
// the right music for the place
function music() { const id = MODE === 'title' ? 'title' : MODE === 'sub' && !ZH ? 'fly' : RACE ? 'lava' : !ZH ? (MODE === 'sub' ? 'fly' : 'explore') : { volcano: 'lava', canyon: 'lava', ice: 'ice', honk: 'honk', eggbeach: 'beach', bay: 'beach', swamp: 'beach' }[ZH.id] || (inMuseum() ? 'room' : 'explore'); if (AU.id !== id) AU.music(id); }
const inMuseum = () => MODE === 'walk' && Math.abs(PLY.x) < 15 && PLY.z > .5 && PLY.z < 19;
/* ---------- 📸 photo spots: walk up to a famous place to take a picture and learn a fun fact ---------- */
const PHOTO_TOTAL = ZONES.reduce((n, Z) => n + Z.photos.length, 0);
function feit(ph) { const f = $('#feit'); f.querySelector('b').textContent = '📸 ' + ph.name; f.querySelector('p').textContent = ph.fact; f.hidden = false; f.classList.remove('weg'); void f.offsetWidth; f.classList.add('in'); clearTimeout(feit.t); feit.t = setTimeout(() => { f.classList.add('weg'); setTimeout(() => { f.hidden = true; f.classList.remove('in'); }, 400); }, 8500); }
const flash = () => { const f = $('#flits'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => f.hidden = true, 700); };
function photoTick(Z) { for (const ph of Z.photos) { if (S.photos.includes(ph.id) || Math.hypot(PLY.x - ph.x, PLY.z - ph.z) > ph.rad + 3.5) continue; S.photos.push(ph.id); starsUp(1, mePos()); flash(); SND.photo(); feit(ph); banner(`📸 ${ph.name}`, `+1 ⭐ · photo ${S.photos.length} of ${PHOTO_TOTAL}`); if (S.photos.length === 1) setTimeout(() => hint('📸 Walk up to famous places to snap a photo and learn something cool!', 5), 7500); break; } }
function pushOut(Z) { const p = mePosAny(), a = Math.atan2(p[2] - Z.c[1], p[0] - Z.c[0]); if (MODE === 'sub') { SUB.pos = at(Z.c[0] + Math.cos(a) * Z.r * 1.45, Z.c[1] + Math.sin(a) * Z.r * 1.45, 24); SUB.yaw = Math.atan2(Math.cos(a), Math.sin(a)); camCut = 1; return; } if (PLY.mount) hopOff(0); PLY.ride = null; SUB.pos = at(Z.c[0] + Math.cos(a) * Z.r * 1.45, Z.c[1] + Math.sin(a) * Z.r * 1.45, 26); SUB.yaw = Math.atan2(Math.cos(a), Math.sin(a)); SUB.speed = 4; SUB.vy = 0; S.fuel = Math.max(S.fuel, 40); MODE = 'sub'; controls('sub'); camCut = 1; hud(); }

/* ---------- questions ---------- */
let QZ = null;
function closeQuiz() { $('#quiz').hidden = true; QZ = null; PLY.frozen = anyOpen(); }
$('#opstijgen').addEventListener('click', () => { const f = QZ && QZ.later; closeQuiz(); if (f) f(); });
function openQuiz(o) { QZ = o; PLY.frozen = true; landB.hidden = true; $('#quiz').hidden = false; }
function openFuel(Z) { openQuiz({ kind: 'fuel', Z }); $('#opstijgen').textContent = '✔ Done'; nextFuelQ(); hud(); }
function nextFuelQ() { if (!QZ) return; const full = S.fuel >= 100; $('#opstijgen').className = full ? 'knop' : 'knop licht'; $('#qTitel').textContent = full ? 'Balloon full! Bonus stars:' : '🔥 Ranger station'; $('#qTeller').textContent = full ? '+1 ⭐ each' : '+20 🔥 each'; showQ(makeQ(QZ.Z), ok => { if (ok) { S.fuel = Math.min(100, S.fuel + 20); starsUp(1); SND.good(); setTimeout(nextFuelQ, 900); } }); }
function openMission(Z, q, onWin, who) {
  openQuiz({ kind: 'mission', Z }); $('#qTitel').textContent = `${q.icon} ${q.title}`; $('#qTeller').textContent = ''; $('#opstijgen').textContent = '✖ Later'; $('#opstijgen').className = 'knop licht'; $('#qTank').hidden = true;
  showQ(toQ(q.ask()), ok => { if (ok) { SND.good(); setTimeout(() => { closeQuiz(); onWin(); }, 800); } else say(pick(CH[Z.who].bad), who || Z.who, 2.2, who === 'npc' ? sayAt : null); });
}
// a question is a sum ({ q, a, step }) or multiple choice ({ q, opts: [right, ...wrong] })
function toQ(Q) { if (Q.opts) { const right = Q.opts[0]; return { q: Q.q, c: shuffleA(Q.opts).map(t => ({ t, ok: t === right })) }; } return { q: Q.q, c: choices(Q.a, Q.step || 1, Q.fmt || String, 0) }; }
const shown = t => String(TRX(t)).length; // how long the text is in the chosen language
function showQ(q, cb) {
  $('#qTank').hidden = !(QZ && QZ.kind === 'fuel'); const v = $('#vraag'), box = $('#antw'); v.textContent = q.q; v.classList.toggle('lang', shown(q.q) > 46); box.innerHTML = ''; let busy = false;
  for (const c of q.c) { const b = document.createElement('button'), n = shown(c.t); b.textContent = c.t; if (n > 6) b.className = n > 15 ? 'klein mini' : 'klein'; b.onclick = () => { if (busy || !QZ) return; if (c.ok) { busy = true; b.classList.add('goed'); const Z = QZ.Z, ch = CH[Z.who]; act = { who: Z.who, t: 0 }; if (QZ.kind !== 'nest') { say(pick(ch.good), Z.who, 2); setTimeout(() => SND[ch.snd](), 250); } cb(true); } else { b.classList.add('fout'); b.disabled = true; SND.bad(); cb(false); } }; box.append(b); }
}
const r10 = v => Math.max(10, Math.round(v / 10) * 10);
function choices(ans, step, fmt = String, min = 0) { const s = new Set([ans]); let n = 0; while (s.size < 4 && n++ < 80) { const v = ans + R_(1, 3) * step * (Math.random() < .5 ? -1 : 1); if (v >= min) s.add(v); } return shuffleA([...s]).map(v => ({ t: fmt(v), ok: v === ans })); }
function makeQ(Z) {
  const r = Math.random(); if (r < .5) { const pool = Object.keys(S.visited); return toQ(dinoQ(Math.random() < .6 || !pool.length ? Z.id : pick(pool))); }
  if (r < .6) { const o = pick(ZONES.filter(q => q !== Z)), d = r10(Math.hypot(Z.c[0] - o.c[0], Z.c[1] - o.c[1])), done = r10(d * (.2 + Math.random() * .6)) % d || 10; return { q: `${o.name} is ${d} km away. You already flew ${done} km. How far is it still?`, c: choices(d - done, 10, v => v + ' km', 10) }; }
  if (r < .7) { const id = pick(DINOZ).id, d = DINO[id]; if (d.len >= 2 && d.len <= 22) return toQ(lenQ(id)); }
  if (r < .78) { const s = R_(1, 9), d = R_(1, 3), h = v => (v - 1 + 12) % 12 + 1; return { q: `Your balloon takes off at ${s} o'clock. ${d > 1 ? `The trip takes ${d} hours.` : 'The trip takes 1 hour.'} When do you land?`, c: choices(s + d, 1, v => h(v) + ' o\'clock', 1) }; }
  const tab = (t, a) => ({ q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) }); if (Z.free) { const a = R_(2, 15), b = R_(1, 9); return Math.random() < .5 ? { q: `${a} + ${b} = ?`, c: choices(a + b, 1) } : tab(pick([2, 5, 10]), R_(1, 10)); }
  if (Math.random() < .5) return tab(R_(3, 9), R_(2, 10)); const a = R_(20, 60), b = R_(5, 19); return { q: `${a} − ${b} = ?`, c: choices(a - b, 1) };
}

/* ---------- missions ---------- */
function missionDone(Z, q) {
  const before = rankOf(doneCount()), st = qs(Z); st.i++; st.got = []; const after = rankOf(doneCount()); if (after !== before) setTimeout(() => { banner('New rank! 🎖️', after[1]); SND.win(); }, 2600); S.fuel = 100; starsUp(5, mePos()); syncItems(Z);
  SND.win(); banner('Mission complete!', '+5 ⭐ and a full balloon 🔥'); burst(mePos(), 30); act = { who: Z.who, t: 0 }; partyT = 1.6; const nq = curQ(Z); say(nq ? `Thank you!! ${CH[Z.who].good[0]} I have another job for you...` : 'You did ALL my missions! You\'re a superstar!', Z.who, 3.5);
  if (nq) setTimeout(() => { if (MODE === 'walk' && ZH === Z && !PLY.frozen) { say(nq.intro, Z.who, 5); missionCard(); } }, 3900); missionCard(); pop(missie); checkDivers(); if (NETS) NETS.kamer.stuur({ t: 'done', id: ME.id, title: q.title });
}
function talkResident(Z) {
  const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd](); if (!open_(Z)) return say(`${pick(ch.greet)} Unlock the full game and I'll have missions for you!`, Z.who, 4);
  const q = curQ(Z), rq = Z.quests.find(x => x.type === 'race'); if (q && q.type === 'race' && !RACE) { say('Ready? Go go GO!', Z.who, 2); return startRace(Z, q); } if (!q && rq && !RACE && Math.random() < .6) { say(S.best[Z.id] ? `Race again? Your record is ${S.best[Z.id]} seconds!` : 'Ready? Go go GO!', Z.who, 2.5); return startRace(Z, rq); }
  if (!q) { const jk = JOKES[Z.id]; if (jk && Math.random() < .8) { const [a, b] = pick(jk); say(a, Z.who, 3.6); return setTimeout(() => { if (ZH === Z) { say(b + ' 😂', Z.who, 3.6); SND.laugh(); act = { who: Z.who, t: 0 }; } }, 3900); } return say(S.secrets.includes(Z.id) ? pick(ch.good) : pick(ch.good) + ' Have you found the hidden golden ammonite yet?', Z.who, 3.5); }
  if (ready(Z, q)) return openMission(Z, q, () => missionDone(Z, q)); if (q.type === 'visit') return say(`${q.intro} You've helped ${qs(Z).got.length} so far.`, Z.who, 4); say(q.intro, Z.who, 4.5);
}
function pickUp(Z, q, i) {
  const st = qs(Z); if (st.got.includes(i)) return; st.got.push(i); q.items[i].got = true; save(); SND.pick(); burst(add(q.items[i].pos, [0, 1, 0]), 10); const who = nameOf(Z);
  if (q.type === 'find' || q.type === 'compass') { say(pick(['Found it!', 'Yay, there it is!', 'Got it!']) + ` Let's bring it to ${who}!`, 'me', 3); banner('Found it! 🎉'); } else if (st.got.length >= q.need) { say(`That's all of them! Back to ${who}!`, 'me', 3); banner(`${q.need}/${q.need}! 🎉`); } missionCard(); pop(missie);
}
const npcAct = {};
function talkNpc(Z, q, i) {
  npcAct[i] = 0; SND.peep(); const at_ = add(q.items[i].pos, [0, 2.6, 0]); sayAt = at_;
  openMission(Z, q, () => { const st = qs(Z); st.got.push(i); q.items[i].got = true; save(); npcAct[i] = 0; burst(add(q.items[i].pos, [0, 1, 0]), 12); PT.add({ p: at_, v: [0, 1.2, 0], k: 6, c: [1, .4, .55], s0: .4, s1: .6, life: 1.4 }); say(pick(['Thank you!', 'Yay! Thanks!', 'Hooray!', 'You\'re the best!']), 'npc', 2, at_); if (st.got.length >= q.need) setTimeout(() => missionDone(Z, q), 900); else { missionCard(); pop(missie); } }, 'npc');
}
/* ---------- races: grab ten stars; the friend runs with you ---------- */
function startRace(Z, q) {
  const items = [], ok = (x, z) => gh(x, z) > .4 && flatAt(x, z, .84) && okSpot(x, z, 1) && floorAt(x, z) < gh(x, z) + .3 && Math.abs(gh(x, z) - Z.homePos[1]) < 8 && ![...WINDS, ...Z.bounce, ...Z.hot].some(W => Math.hypot(W.x - x, W.z - z) < W.r + 2.4); let a = Math.random() * TAU; for (let i = 0; i < q.need; i++) { let p = null; for (let t = 0; t < 60 && !p; t++) { a += .5 + Math.random() * .9; const d = Z.r * (.25 + Math.random() * .62), x = Z.c[0] + Math.cos(a) * d, z = Z.c[1] + Math.sin(a) * d; if (ok(x, z)) p = [x, z]; } if (!p) p = [Z.home[0] + 5, Z.home[1] + 5]; items.push({ x: p[0], z: p[1], pos: atG(p[0], p[1], 1.4), got: false }); }
  RACE = { Z, q, t: q.time, t0: q.time, items, got: 0, wait: 3, run: { x: Z.home[0], z: Z.home[1], yaw: 0, ph: 0, i: 0 } }; $('#kijk').hidden = false; $('#kijk .ik').textContent = '⏱'; PLY.vel = [0, 0]; missionCard(); music(); banner('3'); SND.beep(); setTimeout(() => { if (RACE) { banner('2'); SND.beep(); } }, 1000); setTimeout(() => { if (RACE) { banner('1'); SND.beep(); } }, 2000); setTimeout(() => { if (RACE) { banner('Ready, set, GO! 🏁'); SND.beep(1); } }, 3000);
}
function tEndRace() { if (RACE) { const Z = RACE.Z; RACE = null; $('#kijk').hidden = true; music(); missionCard(); } }
function raceStep(Z, pos, dt) {
  const Q = RACE; if (Q.wait > 0) { Q.wait -= dt; return; } Q.t -= dt; $('#kijkN').textContent = `${Math.floor(Math.max(0, Q.t) / 60)}:${String(Math.ceil(Math.max(0, Q.t)) % 60).padStart(2, '0')}`;
  const r = Q.run, it = Q.items[r.i % Q.items.length], dx = it.x - r.x, dz = it.z - r.z, l = Math.hypot(dx, dz), sp = 7.4; r.yaw += angDiff(Math.atan2(dx, dz), r.yaw) * (1 - Math.exp(-dt * 6)); if (l < 1.5) r.i++; else { const n = { x: r.x + dx / l * sp * dt, z: r.z + dz / l * sp * dt }; pushOutOf(n, .9, gh(r.x, r.z)); r.x = n.x; r.z = n.z; r.ph += sp * dt / STRIDE[Z.who] * TAU * .8; }
  Q.items.forEach(s => { if (!s.got && V.dist(add(pos, [0, .8, 0]), s.pos) < 2.7 + (PLY.mount ? 1.4 : 0)) { s.got = true; Q.got++; SND.star(); starsUp(1, s.pos); burst(s.pos, 10); missionCard(); } });
  if (Q.got >= Q.q.need) { const used = Math.max(1, Math.round(Q.t0 - Q.t)), best = S.best[Z.id], rec = !best || used < best; if (rec) S.best[Z.id] = used; save(); const q = Q.q; tEndRace(); banner(rec ? 'NEW RECORD! 🏆' : 'You made it! 🏁', `${used} seconds${rec || !best ? '' : ` · record: ${best} s`}`); SND.win(); burst(pos, 40); if (curQ(Z) === q) setTimeout(() => missionDone(Z, q), 1500); else say(rec ? 'WOW! A new record!' : `Great race! Can you beat ${best} seconds?`, Z.who, 3); }
  else if (Q.t <= 0) { const n = Q.got; tEndRace(); SND.bad(); banner('Time\'s up! ⏱', `You got ${n} of 10`); say('So close! Talk to me to try again!', Z.who, 3); }
}
let camCut = 1;
