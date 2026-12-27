'use strict';
/* Inside the buildings: walk in through the front door and the camera moves into a doll's-house view of the room.
   Dream Shop, Piggy Bank, Waffle World and George's own home (a different room for every kind of home). */

const ROOMS = {
  shop: { name: 'Dream Shop', o: [500, 0, 500], w: 16, d: 11, door: [-16, 0, 12] },
  bank: { name: 'Piggy Bank', o: [560, 0, 500], w: 14, d: 10, door: [6, 0, 12] },
  waffle: { name: 'Waffle World', o: [620, 0, 500], w: 13, d: 9, door: [24, 0, 12] },
  home: { name: 'My home', o: [680, 0, 500], w: 11, d: 8, door: null }
};
const HOMEROOM = { flat: [11, 8, '#dff1ff', '#8fc3ef'], house: [13, 9, '#fff0d0', '#d9a85a'], villa: [15, 10, '#ffffff', '#7fd3f7'], castle: [17, 11, '#d8d2c2', '#e3262b'] };
let ROOM = null; // the room George is in: { id, o, w, d, solids, opts, mesh, ... }

const XTICK_ = []; const RTEX = {}; const rtex = (k, f) => RTEX[k] || (RTEX[k] = f());

/* ---------- the Dream Shop ---------- */
function shopRoom() {
  return { solids: [[-7.1, -1.3, -4.3, -3], [6.95, 8, -2.9, .7], { x: 6.9, z: 4.3, r: .42 }, { x: -6.2, z: 3.9, r: .5 }, { x: -7.2, z: -4.7, r: .4 }, [-8, -7.2, -2.5, 3.9], { x: .8, z: -4, r: .75 }, { x: 3.2, z: -4, r: .75 }, { x: 5.6, z: -4, r: .75 }, { x: 4.4, z: 1.6, r: 2.1 }, { x: -5, z: 2, r: .7 }, { x: -3.2, z: 3, r: .7 }, { x: 7.2, z: -4.7, r: .5 }],
    opts: [{ p: [-4.5, -2.5], label: '🛒 Shop with Sunny', go: () => { npcSay('Welcome to the Dream Shop! What will it be?'); openShop('home'); } },
      { p: [-1.6, -2.6], label: '🔔 Ring the bell', r: 1.6, go: () => { SND.ring(); ROOM.bell = 1; npcSay(pick(['Ding ding! Yes, I\'m here! 😄', 'Did someone order a race car?', 'Ding! That bell is older than my grandma!'])); } },
      { p: [3.2, -2.7], label: '🏠 Look at the homes', go: () => openShop('home') },
      { p: [4.4, -.6], label: '🚲 Look at the rides', r: 2.4, go: () => openShop('ride') },
      { p: [6, 4.5], label: '🫧 Bubble gum · 1 coin', r: 1.3, go: gumball },
      { p: [-4.1, .9], label: '🐶 Pet the puppy', go: () => { ROOM.pet = 1.5; SND.bark(); say(pick(['Aww, he licked my nose! 🐶', 'Good boy!', 'Can I take him home?']), 'me', 2); setTimeout(() => SND.meow(), 600); } }],
    npc: { p: [-4.5, -4.6], look: { huid: 3, haar: 'krullen', hk: 0, kit: 'npc_shop' }, name: 'SUNNY' } };
}

/* ---------- the Piggy Bank ---------- */
function bankRoom() {
  return { solids: [[-6.1, 1.1, -3.5, -2.5], { x: -4.3, z: 1.2, r: 1.5 }, [.4, 5.1, 3.05, 3.75], { x: 6.2, z: 4.1, r: .5 }, { x: 6.4, z: -3.9, r: .4 }],
    opts: [{ p: [-2.5, -1.9], label: '🐷 Talk to Mr. Penny', go: () => { npcSay(pick(['Saving is smart! Your coins grow after every match.', 'Welcome! Put coins in the piggy and they grow by 10%.'])); openBank(); } },
      { p: [4, -3.6], label: '🔓 Open the vault', r: 2, go: vaultTap },
      { p: [-4.3, 2.9], label: '🪙 Feed the piggy · 10 coins', r: 2, go: feedPiggy }],
    npc: { p: [-2.5, -4.1], look: { huid: 0, haar: 'kort', hk: 4, kit: 'npc_bank' }, name: 'PENNY' } };
}
function vaultTap() { stick('vault'); ROOM.vault = !ROOM.vault; SND.post(); if (ROOM.vault) { setTimeout(() => { SND.coin(); burst(add(ROOM.o, [4, 1.5, -4]), 40, [1.6, 1.25, .3]); say('WOW! A mountain of gold! (It\'s the bank\'s, not mine… 😅)', 'me', 2.6);
  if ((ROOM.coinBath || 0) < time) { ROOM.coinBath = time + 90; gain(0, 1, mePos()); } }, 700); } else say('Close it tight! 🔒', 'me', 1.4); }
function feedPiggy() { if (S.coins < 10) { SND.bad(); say('I need 10 coins in my pocket…', 'me', 2); return; } S.coins -= 10; S.saved += 10; save(); hud(); stick('piggy'); ROOM.piggy = 1.4; SND.coin(); setTimeout(() => SND.oink(), 250);
  say(`Oink! Saved: ${S.saved} coins. After a match: +${Math.floor(S.saved * .1)}!`, [ROOM.o[0] - 4.3, 3.4, ROOM.o[2] + 1.2], 2.8); ROOM.coinFly = 1; }

/* ---------- Waffle World ---------- */
function waffleRoom() {
  return { solids: [[-5.1, 2.1, -3.35, -2.25], [-5.1, 2.1, -4.5, -3.7], ...[[3.8, -1.6], [4.2, 2], [-.4, 2], [-4.4, 1.6]].map(([x, z]) => ({ x, z, r: .85 })), { x: 5.8, z: -3.8, r: .5 }, [5.3, 6.5, -.5, .9], { x: -5.9, z: -.2, r: .45 }, { x: -5.85, z: 3.6, r: .35 }],
    opts: [{ p: [4.7, .3], label: '🎵 Play the jukebox', r: 1.3, go: jukebox }, { p: [-1.5, -1.6], label: '🧇 Order from Chef Luc', go: waffleMenu },
      ...[[3.8, -1.6], [4.2, 2], [-.4, 2], [-4.4, 1.6]].map(([x, z]) => ({ p: [x, z + 1.15], label: '🪑 Sit down', r: 1.3, go: () => sitAt([x, z + .95], Math.PI, 3, pick(['Yum yum! 🧇', 'Best seat in the house!', 'Mmm, smells like vanilla!'])) }))],
    npc: { p: [-1.5, -3.5], look: { huid: 1, haar: 'kort', hk: 1, kit: 'npc_chef' }, name: 'CHEF', hat: 'chef' } };
}
function waffleMenu() {
  ROOM.flip = 1; SND.jump();
  vraag(`<h3>🧇 Chef Luc's menu</h3><p>You have <b>${S.coins}</b> coins.</p>`, [
    ['🧇 Waffle · 3', () => buyTreat(3, 'waffle')], ['🍫 Choco waffle · 4', () => buyTreat(4, 'choco'), 'goud'], ['🥤 Milkshake · 2', () => buyTreat(2, 'shake'), ''], ['No thanks', () => {}, 'licht']]);
}
function buyTreat(price, what) {
  if (S.coins < price) { SND.bad(); say(`I need ${price} coins…`, 'me', 2); return; }
  S.coins -= price; save(); hud(); SND.buy(); if (what !== 'shake') stick('waffle'); npcSay(pick(['Coming right up! 👨‍🍳', 'Fresh from the iron!', 'Bon appétit!']));
  if (what === 'shake') { PLY.freeze = 1.4; SND.brr(); setTimeout(SND.burp, 1500); say('Brrr! Brain freeze… *BURP* 🥤', 'me', 2.4); }
  else { PLY.sugar = what === 'choco' ? 25 : 15; HELD = { m: 'waffle', t: 5 }; setTimeout(SND.burp, 1600); say(what === 'choco' ? 'Chocolate power! ⚡⚡' : 'Sugar power! ⚡', 'me', 2); hint(`⚡ Sugar rush: super fast for ${PLY.sugar} seconds!`, 3); }
}

/* ---------- George's home ---------- */
function homeRoom() {
  const tier = S.home, [w, d] = HOMEROOM[tier], L = -w / 2, B = -d / 2, R = w / 2;
  const solids = [[L, L + 2.45, B, B + 3.4], [L, L + 1, B + 3.4, B + 5.2], [L + 3.2, L + 5.2, B, B + 1.05], [R - 4.2, R - 1.8, B, B + .85], [R - 4.4, R - 1.6, B + 2.75, B + 3.85], [R - 1.15, R, B, B + 1.05], [R - .55, R, B + 1.9, B + 4.5], { x: L + .55, z: d / 2 - .9, r: .45 }];
  if (tier !== 'flat') solids.push([L, L + .7, d / 2 - 3.6, d / 2 - 1.6]);
  if (tier === 'villa' || tier === 'castle') solids.push([-.65, 1.45, B, B + .95], [L, L + 1.1, B + 5.8, B + 6.8]);
  if (tier === 'castle') solids.push({ x: R - .7, z: d / 2 - 4.2, r: .5 }, [-1.25, 1.25, B + 2.7, B + 4.6]);
  const TF = HTAB[tier], PN = HPIANO[tier]; if (TF) solids.push([TF[0] - .95, TF[0] + .95, TF[1] - .56, TF[1] + .56]); if (PN) solids.push({ x: PN[0] - .15, z: PN[1] + .35, r: 1.05 });
  const opts = [
    { p: [L + 2.9, B + 1.8], label: '😴 Take a nap', go: () => napTime([L + 1.3, B + 1.9]) },
    { p: [L + 1.7, B + 4.3], label: '👕 My wardrobe', go: openKast },
    { p: [L + 4.2, B + 1.9], label: '📚 Homework', r: 1.4, go: homework },
    { p: [R - 3, B + 4.5], label: '📺 Watch football', go: () => watchTV([R - 3, B + 3.35]) },
    { p: [R - .6, B + 1.75], label: '🍌 Snack from the fridge', r: 1.4, go: fridgeSnack },
    { p: [R - 1.4, B + 3.2], label: '🏆 My trophies', r: 1.4, go: () => say(S.wins ? `${S.wins} ${S.wins === 1 ? 'trophy' : 'trophies'}! One for every win! 🏆` : 'No trophies yet… let\'s win a match!', 'me', 2.6) }];
  if (tier === 'villa' || tier === 'castle') opts.push({ p: [L + 1.8, B + 6.3], label: '🕹️ Play the arcade', r: 1.4, go: arcade }, { p: [.4, B + 1.7], label: '🐠 Feed the fish', r: 1.4, go: () => { ROOM.fish = 3; SND.blub(); say('Dinner time, fishies! 🐠', 'me', 2); } });
  if (TF) opts.push({ p: [TF[0], TF[1] + 1.15], label: '⚽ Table football', r: 1.5, go: kicker });
  if (PN) opts.push({ p: [PN[0] + .5, PN[1] - 1.6], label: '🎹 Play the piano', r: 1.4, go: piano });
  if (tier === 'castle') opts.push({ p: [0, B + 5.2], label: '👑 Sit on the throne', r: 1.5, go: throne });
  if (tier !== 'flat') opts.push({ p: [L + 1.5, d / 2 - 2.6], label: '🔥 Warm my hands', r: 1.3, go: () => { ROOM.fire = 3; say('Ahh, nice and warm… 🔥', 'me', 2); } });
  return { solids, opts, ball: { p: [R - 2.4, BR, d / 2 - 2.2], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, home: [R - 2.4, BR, d / 2 - 2.2] }, goal: { x: R - .3, z: d / 2 - 2.2 } };
}
let napCD = 0, fridgeCD = 0, hwCD = 0;
function sitAt(p, yaw, dur, txt) { const o = ROOM.o; PLY.x = o[0] + p[0]; PLY.z = o[2] + p[1]; PLY.yaw = yaw; PLY.sit = dur; PLY.frozen = true; if (txt) say(txt, 'me', 2); }
function napTime(p) { stick('nap'); const o = ROOM.o; PLY.x = o[0] + p[0]; PLY.z = o[2] + p[1]; PLY.nap = 4; PLY.frozen = true; SND.slide(); say('Zzz… zzz… I\'m dreaming about the World Cup… 💤', 'me', 3.5);
  setTimeout(() => { if (napCD < time) { napCD = time + 120; PLY.sugar = 10; hint('😃 Fully rested: you run faster for 10 seconds!', 3); } SND.good(); }, 3800); }
function watchTV(p) { stick('tv'); sitAt(p, Math.PI, 5, 'Match on TV! Come on, come on…'); ROOM.tv = 5; setTimeout(() => { if (ROOM && ROOM.tv) { SND.cheer(); say('GOOOAL! Did you see that?! 📺', 'me', 2); PLY.dance = 1.5; } }, 3200); }
function fridgeSnack() { SND.post(); if (fridgeCD > time) { say('The fridge is empty… let\'s buy groceries later! 😅', 'me', 2); return; } fridgeCD = time + 60; HELD = { m: 'banana', t: 5 }; PLY.sugar = 8; say(pick(['A banana: football fuel! 🍌', 'Healthy snack = fast legs!']), 'me', 2); }
function homework() { if (hwCD > time) { say('Homework is done for now! ✏️', 'me', 2); return; } const Q = mathQ(lvl());
  vraagQ('<h3>📚 Homework</h3><p>Get it right for 2 coins.</p>', Q, ok => { closeCard('#vraagK'); hwCD = time + 30; if (ok) { stick('homework'); gain(2, 0, mePos()); say('Homework done! Smart cookie! 🍪', 'me', 2); } }); }
function arcade() { const Q = Math.random() < .5 ? patternQ(lvl()) : mathQ(lvl()); SND.dance();
  vraagQ('<h3>🕹️ Arcade: Number Blaster</h3><p>Blast the right number!</p>', Q, ok => { closeCard('#vraagK'); if (ok) { SND.win(); gain(1, 0, mePos()); say('HIGH SCORE! 🕹️', 'me', 2); } }); }
function npcSay(t) { if (ROOM && ROOM.npc) say(t, add(ROOM.o, [ROOM.npc.p[0], 2.9, ROOM.npc.p[1]]), 2.8); }

/* ---------- going in and out ---------- */
const ROOM_DEF = { shop: shopRoom, bank: bankRoom, waffle: waffleRoom, home: homeRoom };
function enterRoom(id) {
  const R = ROOMS[id], def = ROOM_DEF[id]();
  if (id === 'home') { R.w = HOMEROOM[S.home][0]; R.d = HOMEROOM[S.home][1]; }
  if (S.ride) S.ride = null;
  ROOM = { id, o: R.o, w: R.w, d: R.d, name: R.name, ...def, door: id === 'home' ? HOMEDOOR[S.home] : R.door, t: 0 };
  flash(); SND.ring(); PLY.x = R.o[0]; PLY.z = R.o[2] + R.d / 2 - 1.7; PLY.h = 0; PLY.vh = 0; PLY.yaw = Math.PI; PLY.vel = [0, 0]; camYaw = Math.PI;
  PET.x = PLY.x - 1; PET.z = PLY.z + .5; hud(); missionCard(); camSnap = true;
  setTimeout(() => { if (ROOM && ROOM.npc) npcSay(pick(['Hello George! Welcome! 👋', 'Hi there, football star!', `Welcome to ${R.name}!`])); else if (ROOM) say(pick(['Home sweet home! 🏠', 'My own room! ⚽']), 'me', 2); }, 500);
}
function exitRoom() {
  const D = ROOM.door; ROOM = null; flash(); SND.ring();
  PLY.x = D[0]; PLY.z = D[2] - 1.6; PLY.yaw = Math.PI; camYaw = Math.PI; PLY.vel = [0, 0]; PET.x = PLY.x + 1; PET.z = PLY.z - .5; PLY.sit = 0; PLY.nap = 0; PLY.frozen = false; hud(); missionCard(); camSnap = true;
}
function roomCollide(nx, nz) {
  const o = ROOM.o, hw = ROOM.w / 2 - .4, hd = ROOM.d / 2; let x = nx - o[0], z = nz - o[2];
  const atDoor = Math.abs(x) < 1.05; x = clamp(x, -hw, hw); z = clamp(z, -hd + .4, atDoor ? hd + .1 : hd - .45);
  for (const s of ROOM.solids) {
    if (s.r != null) { const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz); if (l < s.r + .4 && l > 1e-4) { x = s.x + dx / l * (s.r + .4); z = s.z + dz / l * (s.r + .4); } }
    else { const cx = clamp(x, s[0], s[1]), cz = clamp(z, s[2], s[3]), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz); if (l < .4) { if (l > 1e-4) { x = cx + dx / l * .4; z = cz + dz / l * .4; } else z = s[3] + .4; } } }
  return [o[0] + x, o[2] + z];
}
function roomTick(dt) {
  const R = ROOM; R.t += dt; ['bell', 'pet', 'piggy', 'flip', 'coinFly', 'fish', 'fire', 'tv', 'juke', 'crown'].forEach(k => { if (R[k] > 0) R[k] = Math.max(0, R[k] - dt); });
  if (PLY.sit > 0 && (PLY.sit -= dt) <= 0) { PLY.frozen = false; PLY.hs = 0; }
  if (PLY.nap > 0 && (PLY.nap -= dt) <= 0) { PLY.frozen = false; say('Good morning! ☀️ Ready for football!', 'me', 2); }
  if (PLY.z - R.o[2] > R.d / 2 - .05 && !PLY.frozen) exitRoom();
  if (R && R.ball) roomBall(dt);
}
function roomBall(dt) {
  const b = ROOM.ball, o = ROOM.o, hw = ROOM.w / 2 - BR, hd = ROOM.d / 2 - BR;
  b.v[1] -= 20 * dt; b.p = add(b.p, mul(b.v, dt)); if (b.p[1] < BR) { b.p[1] = BR; b.v[1] = b.v[1] < -2 ? -b.v[1] * .5 : 0; }
  const fr = Math.exp(-dt * (b.p[1] <= BR + .01 ? 1 : .1)); b.v[0] *= fr; b.v[2] *= fr; b.rx += b.v[2] * dt / BR; b.rz -= b.v[0] * dt / BR;
  if (Math.abs(b.p[0]) > hw) { b.p[0] = Math.sign(b.p[0]) * hw; b.v[0] *= -.6; if (Math.abs(b.v[0]) > 3) SND.tap(); }
  if (Math.abs(b.p[2]) > hd) { b.p[2] = Math.sign(b.p[2]) * hd; b.v[2] *= -.6; if (Math.abs(b.v[2]) > 3) SND.tap(); }
  b.p[1] = Math.min(b.p[1], 3);
  for (const s of ROOM.solids) { if (s.r != null) { const dx = b.p[0] - s.x, dz = b.p[2] - s.z, l = Math.hypot(dx, dz); if (l < s.r + BR) { b.p[0] = s.x + dx / l * (s.r + BR); b.p[2] = s.z + dz / l * (s.r + BR); b.v[0] *= -.5; b.v[2] *= -.5; } }
    else if (b.p[0] > s[0] - BR && b.p[0] < s[1] + BR && b.p[2] > s[2] - BR && b.p[2] < s[3] + BR && b.p[1] < 1.3) { b.p[0] -= b.v[0] * dt * 1.5; b.p[2] -= b.v[2] * dt * 1.5; b.v[0] *= -.5; b.v[2] *= -.5; } }
  // the ball in world space for kicking and dribbling
  const lx = PLY.x - o[0], lz = PLY.z - o[2], d = Math.hypot(b.p[0] - lx, b.p[2] - lz);
  if (d < .75 && b.p[1] < .6) { const fw = fwdY(PLY.yaw), sp = Math.hypot(PLY.vel[0], PLY.vel[1]); if (sp > .5) { b.v[0] = fw[0] * sp * 1.25; b.v[2] = fw[2] * sp * 1.25; b.v[1] = .5; } }
  const g = ROOM.goal; if (g && b.p[0] > g.x - .5 && Math.abs(b.p[2] - g.z) < .85 && b.p[1] < .9 && !ROOM.scored) { ROOM.scored = 1; ROOMNET.hit(b.p[1], b.p[2] - g.z, .55); SND.net(); SND.cheer(); burst(add(o, [g.x, 1, g.z]), 24); banner('Living-room GOAL! ⚽', 'Careful with the TV! 😅');
    setTimeout(() => { if (ROOM) { ROOM.scored = 0; b.p = b.home.slice(); b.v = [0, 0, 0]; } }, 1800); }
}
// the room ball is stored in room coordinates; these wrap it for kickBall()
const roomBallProxy = { get p() { return add(ROOM.ball.p, ROOM.o); }, set p(v) {}, get v() { return ROOM.ball.v; }, set v(x) { ROOM.ball.v = x; }, hold: 0, set lastKick(t) {}, set byMe(t) {} };

/* ---------- drawing a room ---------- */
const OUTFIT = { npc_shop: '#ff7a1a', npc_bank: '#1f3363', npc_chef: '#ffffff' };
KITS.push({ id: 'npc_shop', hide: 1, name: 'Sunny', shirt: '#ff7a1a', sleeve: '#ffcc1f', shorts: '#2a3550', socks: '#ffffff', boots: '#6a3b22', text: '#ffffff', trim: '#ffcc1f' });
KITS.push({ id: 'npc_bank', hide: 1, name: 'Penny', shirt: '#1f3363', sleeve: '#1f3363', shorts: '#1f3363', socks: '#1d1f2a', boots: '#1d1f2a', text: '#f2b51b', trim: '#f2b51b' });
KITS.push({ id: 'npc_chef', hide: 1, name: 'Chef', shirt: '#ffffff', sleeve: '#ffffff', shorts: '#2a2d35', socks: '#2a2d35', boots: '#1d1f2a', text: '#e3262b', trim: '#e3262b' });
KITS.push({ id: 'npc_ice', hide: 1, name: 'Ice', shirt: '#ffc4e0', sleeve: '#ffffff', shorts: '#2a3550', socks: '#ffffff', boots: '#1d1f2a', text: '#e3262b', trim: '#ff5fa8' });
const waffleM = mk(b => waffleR(b, 0, -.03, 0, 0, .8, 1));
const bananaM = mk(b => { b.add(G.torus(.14, .036, 0, Math.PI * .9, 14, 8), T(0, 0, 0, 0, 0, -.3), '#ffd21f', MT.soft); b.add(SPHt, T(.135, .045, 0, 0, 0, 0, .022), '#6a4a22', MT.matte); });
const goldPileM = mk(b => { for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90) * 1.35; b.add(G.puck(.15, .05, .012, 14), T(Math.cos(a) * r, .06 + (1.35 - r) * .55 + (i % 3) * .02, Math.sin(a) * r * .55, Math.sin(i) * .5, 0, Math.cos(i) * .5), i % 7 ? '#ffc51f' : '#ffe08a', MT.metal); } cupR(b, -.3, .62, .1, 1.1); for (const [x, z, c] of [[.4, .3, '#e3262b'], [-.7, .35, '#2f80e0'], [.15, .5, '#3fe08a']]) b.add(G.lathe([[0, 0], [.09, .07], [.06, .1], [0, .1]], 6), T(x, .42, z, .4, 0, .3), c, MT.candy); });
const vaultDoorM = mk(b => { const M = (g, m, c, mt = MT.metal) => b.add(g, X(T(1.55, 0, 0), m), c, mt); M(G.puck(1.56, .34, .06, 56), T(0, 0, 0, Math.PI / 2), '#aab3c2'); M(G.torus(1.42, .05, 0, TAU, 56, 7), T(0, 0, .18), '#ffc51f'); M(G.puck(1.12, .08, .03, 44), T(0, 0, .19, Math.PI / 2), '#cfd6e2'); M(G.torus(.8, .035, 0, TAU, 44, 6), T(0, 0, .24), '#8d95a6'); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; M(G.puck(.075, .08, .02, 6), T(Math.cos(a) * 1.27, Math.sin(a) * 1.27, .2, Math.PI / 2), '#ffc51f'); } for (let k = 0; k < 8; k++) M(G.box(.03, .14, .02), X(T(0, 0, .24, 0, 0, k / 8 * TAU), T(0, .95, 0)), '#5a5e70'); });
const vaultWheelM = mk(b => { b.add(G.torus(.5, .06, 0, TAU, 32, 8), T(), '#dfe5ee', MT.metal); for (let k = 0; k < 5; k++) { b.add(G.capsule(.04, .52, 8, 3), X(T(0, 0, 0, 0, 0, k / 5 * TAU), T(0, .28, 0)), '#dfe5ee', MT.metal); b.add(SPHs, X(T(0, 0, 0, 0, 0, k / 5 * TAU), T(0, .62, 0, 0, 0, 0, .085)), '#e3262b', MT.gloss); } b.add(G.puck(.17, .14, .04, 20), T(0, 0, .02, Math.PI / 2), '#ffc51f', MT.metal); });
const roomGoalM = goalFrame(.9, .92, .14, .34, .036), ROOMNET = new Net(.9, .92, .14, .34, .1), gumM = mk(b => b.add(SPH, T(), '#ff7ab8', MT.candy));
const fire = (p, s = 1) => { for (let k = 0; k < 2; k++) if (Math.random() < .75) PT.add({ p: [p[0] + rr(-.2, .2) * s, p[1], p[2] + rr(-.24, .24) * s], v: [rr(-.1, .1), rr(.7, 1.5) * s, rr(-.1, .1)], k: 5, c: Math.random() < .5 ? [1, .42, .08] : [1, .75, .2], s0: .34 * s, s1: .04, a: .85, life: rr(.35, .7) }); if (Math.random() < .08) PT.add({ p: [p[0], p[1] + .4, p[2]], v: [rr(-.3, .3), rr(1, 2), rr(-.3, .3)], k: 5, c: [1, .7, .2], s0: .04, s1: .02, life: 1, fl: 1.5 }); };
function drawRoom() {
  const R = ROOM, o = R.o, L = (x, y, z, ...a) => T(o[0] + x, y, o[2] + z, ...a), sign = (k, f, M) => E.draw(QUADM, M, { tex: rtex(k, f), noSh: true });
  roomLights();
  if (R.npc) { const n = R.npc, M = L(n.p[0], 0, n.p[1], 0, Math.atan2(PLY.x - o[0] - n.p[0], PLY.z - o[2] - n.p[1]) * .6, 0, 1.4), near = Math.hypot(PLY.x - o[0] - n.p[0], PLY.z - o[2] - n.p[1]) < 4;
    const root = drawKid(n.look, { M, t: time + 1, anim: R.bell > 0 || R.flip > 0 ? 'juich' : near ? 'zwaai' : 'sta', name: n.name, num: '' });
    if (n.hat === 'chef') E.draw(chefHatM, X(root, T(0, 1.58, 0, -.08)), OL); }
  if (R.id === 'shop') {
    HOMES.forEach((h, i) => { if (i === 0) return; const x = [.8, 3.2, 5.6][i - 1]; E.draw(homeMini(h.id), X(L(x, .95, -4), X(T(0, 0, 0, 0, time * .4 + i, 0, h.id === 'castle' ? .052 : .062), T(-HX, 0, -HZ - 3))), NOOL);
      sign('pt' + h.id + (h.pay && !S.unlocked ? 1 : 0), () => textTex([h.name, `${h.price} coins${h.pay && !S.unlocked ? ' 🔒' : ''}`], { bg: '#ffffff', c: '#13203d', c2: '#e3262b', w: 512, h: 192, fs: 62, r: 30 }), L(x, .48, -3.28, -.16, 0, 0, 1.2, .45, 1)); });
    const TT = L(4.4, .24, 1.6), a = time * .5; E.draw(rideM.bike, X(TT, T(Math.cos(a) * .95, 0, Math.sin(a) * .95, 0, -a, 0)), OL); E.draw(rideM.scooter, X(TT, T(-Math.cos(a) * .95, 0, -Math.sin(a) * .95, 0, -a + Math.PI, 0)), OL);
    const ph = R.pet > 0 ? Math.abs(Math.sin(time * 14)) * .35 : Math.abs(Math.sin(time * 3)) * .03, DM = L(-5, .16 + ph, 2, 0, .3, 0, 1.1);
    E.draw(petM.dog, DM, OL); E.draw(tailM, X(DM, T(0, .45, -.32, -.8, 0, Math.sin(time * 18) * .6)), OL); E.draw(petM.cat, L(-3.2, .16, 3, 0, .6 + Math.sin(time) * .2, 0, 1.1), OL); if (R.pet > 0 && Math.random() < .2) PT.add({ p: [o[0] - 5 + rr(-.3, .3), 1.1, o[2] + 2], v: [0, .9, 0], k: 6, c: [1, .3, .45], s0: .2, life: 1 });
    sign('sale', () => textTex(['BIG SALE!', 'homes · rides · pets'], { bg: '#e3262b', c: '#ffffff', c2: '#ffe08a', w: 640, h: 216, fs: 92, r: 30 }), L(-4.5, 2.95, -5.46, 0, 0, 0, 2.7, .92, 1));
    E.draw(BELL, L(-1.6, 1.17 + (R.bell > 0 ? Math.abs(Math.sin(time * 30)) * .05 : 0), -3.35, 0, 0, R.bell > 0 ? Math.sin(time * 40) * .3 : 0, 1.15), OL);
  }
  if (R.id === 'bank') {
    const open = R.vault ? 1 : 0; R.va = lerp(R.va || 0, open, .06); R.vw = (R.vw || 0) + (open - (R.vw || 0)) * .04;
    if (R.va > .05) { E.draw(goldPileM, L(4, .05, -4.35, 0, 0, 0, .55 + .45 * R.va), OL); if (Math.random() < .3 * R.va) PT.add({ p: [o[0] + 4 + rr(-1, 1), rr(.3, 1.4), o[2] - 4 + rr(-.3, .5)], k: 2, c: [1, .9, .4], s0: .3, s1: 0, life: .7 }); }
    const DM = X(L(4 - 1.55, 2.1, -4.72), T(0, 0, 0, 0, -R.va * 1.9, 0)); E.draw(vaultDoorM, DM, OL); E.draw(vaultWheelM, X(DM, T(1.55, 0, .34, 0, 0, R.vw * 7)), OL);
    const wig = R.piggy > 0; if (wig && Math.random() < .5) PT.add({ p: [o[0] - 4.3 + rr(-1, 1), rr(2, 3.4), o[2] + 1.2 + rr(-1, 1)], v: [0, .7, 0], k: Math.random() < .5 ? 6 : 2, c: Math.random() < .5 ? [1, .45, .7] : [1, .85, .3], s0: .3, s1: 0, life: .9 });
    if (R.coinFly > 0) { const u = 1 - R.coinFly; E.draw(coinM, L(lerp(PLY.x - o[0], -4.3, u), 1.6 + Math.sin(u * Math.PI) * 1.4 + u * 1.3, lerp(PLY.z - o[2], 1.15, u), 0, time * 10, 0, .6), OL); }
    sign('sv' + S.saved, () => textTex(['YOUR SAVINGS', `${S.saved} coins`, S.saved >= 10 ? `+${Math.floor(S.saved * .1)} after your next match` : 'put in 10 to start'], { bg: '#1f3363', c: '#f2b51b', c2: '#ffffff', w: 640, h: 320, fs: 72, sub: .7, r: 26 }), L(-6.95, 2.45, .35, 0, Math.PI / 2, 0, 3.2, 1.6, 1));
    sign('b10', () => textTex(['10% INTEREST', 'save 100 → get 10 more'], { bg: '#7a2a5a', c: '#ffcc1f', c2: '#ffffff', w: 640, h: 216, fs: 84, r: 30 }), L(-2.2, 2.95, -4.96, 0, 0, 0, 3, 1.0, 1));
  }
  if (R.id === 'waffle') {
    for (const x of [-2.6, -.4]) if (Math.random() < .3) PT.add({ p: [o[0] + x + rr(-.25, .25), 1.5, o[2] - 4.1], v: [rr(-.1, .1), rr(.5, .9), .05], k: 0, c: [1, 1, 1], a: .3, s0: .12, s1: .45, life: 1.8 });
    if (R.flip > 0) { const u = 1 - R.flip; E.draw(waffleM, L(-1.5, 1.6 + Math.sin(u * Math.PI) * 2.2, -3.1, u * TAU * 2, 0, 0, 1.6), OL); }
    sign('menu', () => textTex(['MENU', 'Waffle · 3   Choco · 4', 'Milkshake · 2'], { bg: '#23283a', c: '#ffcc1f', c2: '#ffffff', w: 640, h: 288, fs: 92, sub: .6, r: 26 }), L(-1.45, 2.72, -4.42, 0, 0, 0, 3.5, 1.58, 1));
    if (R.juke > 0 && Math.random() < .25) PT.add({ p: [o[0] + 5.3, rr(1.2, 1.9), o[2] + .2 + rr(-.4, .4)], v: [-.6, .9, rr(-.4, .4)], k: Math.random() < .5 ? 2 : 6, c: pick(COLS), s0: .25, life: 1.2 });
  }
  if (R.id === 'home') {
    const [w, d] = HOMEROOM[S.home], Lx = -w / 2, B = -d / 2, Rx = w / 2, tvOn = R.tv > 0;
    sign(tvOn && (time % 1) < .5 ? 'tvG' : 'tv', () => tvOn && (time % 1) < .5 ? textTex(['GOAL!'], { bg: '#3fa34d', c: '#ffcc1f', w: 512, h: 288, fs: 170, r: 4 }) : textTex(['⚽ FOOTBALL TV', 'live 24/7'], { bg: '#1f6f3a', c: '#ffffff', c2: '#ffcc1f', w: 512, h: 288, fs: 62, r: 4 }), L(Rx - 3, 1.45, B + .296, 0, 0, 0, 2.04, 1.18, 1));
    if (CLUBTEX) E.draw(QUADM, L(Rx - 3, 3.05 + .42, B + .06, 0, 0, 0, 1.3, .26, 1), { tex: CLUBTEX, noSh: true });
    E.draw(QUADM, L(Rx - 3, 3.05, B + .025, 0, 0, 0, 1.46, 1.16, 1), { tint: lin(club().col).map(v => v * .8 + .1), noSh: true });
    E.draw(BACK, X(L(Rx - 3, 2.36, B - .28), T(0, 0, 0, 0, Math.PI, 0, 2.3, 2.3, 1.6)), { tex: shirtTex(S.name, S.num, '#ffffff'), noSh: true, alpha: .9999 });
    const n = Math.min(12, S.wins); for (let i = 0; i < n; i++) { const r = Math.floor(i / 4), k = i % 4; E.draw(TROPHY, L(Rx - .3, 1.24 + r * .7, B + 2.3 + k * .6, 0, time * .3 + i, 0, .8), OL); }
    if (S.home !== 'flat') fire([o[0] + Lx + .52, .28, o[2] + d / 2 - 2.6], R.fire > 0 ? 1.25 : .9);
    if (S.home === 'castle') for (const x of [Lx + 6.6, Rx - 6.6]) fire([o[0] + x, 2.6, o[2] + B + .32], .42);
    if (S.home === 'villa' || S.home === 'castle') { for (let k = 0; k < 6; k++) { const a = time * (.5 + k * .11) * (R.fish > 0 ? 2.6 : 1) + k * 1.6, dx = Math.cos(a); E.draw(FISHES[k % 3], L(.4 + Math.sin(a) * .78, 1.25 + (k % 4) * .17 + Math.sin(time * 1.3 + k) * .03, B + .55 + Math.cos(a * 2 + k) * .16, 0, dx > 0 ? 0 : Math.PI, Math.sin(time * 5 + k) * .06, .9), { noSh: true }); } if (Math.random() < .12) PT.add({ p: [o[0] + rr(-.4, 1.2), 1.15, o[2] + B + .7], v: [0, .35, 0], k: 3, c: [.8, .95, 1], a: .8, s0: .035, s1: .05, life: 2.2 }); }
    const g = R.goal, GM = L(g.x - .02, 0, g.z); E.draw(roomGoalM, GM, OL); ROOMNET.draw(GM); const b = R.ball; E.draw(ballM, X(L(b.p[0], b.p[1], b.p[2]), T(0, 0, 0, b.rx, 0, b.rz, BR)), OL);
  }
  if (R.crown > 0 && KIDHEAD) E.draw(crownM, X(KIDHEAD, T(0, .78, -.03, -.08)), OL);
  if (GUM.t > 0 && KIDHEAD) { const u = 1 - GUM.t / GUM.n, s = .03 + .24 * Math.min(1, u * 1.15); E.draw(gumM, X(KIDHEAD, T(0, .2, .36 + s, 0, 0, 0, s)), OL); }
}
// a gum bubble that grows… and pops
const GUM = { t: 0, n: 2.4 };
function gumball() { if (S.coins < 1) { SND.bad(); say('I need 1 coin…', 'me', 2); return; } if (GUM.t > 0) return; S.coins--; save(); hud(); SND.coin(); GUM.t = GUM.n; setTimeout(() => SND.blub(), 500); }
XTICK_.push(dt => { if (GUM.t > 0 && (GUM.t -= dt) <= 0) { SND.pop(); const p = KIDHEAD ? [KIDHEAD[12], KIDHEAD[13] + .3, KIDHEAD[14] + .3] : mePos(); for (let k = 0; k < 16; k++) PT.add({ p, v: [rr(-2, 2), rr(-.5, 2.4), rr(-2, 2)], k: 1, c: [1, .45, .7], s0: .05, life: .6, gr: 6 }); say(pick(['POP! 🫧', 'Oops… it\'s in my hair! 😅', 'World record bubble!']), 'me', 2); } });
function kicker() { const Q = mathQ(lvl()); SND.tap(); let n = 0; const t = setInterval(() => { SND.tap(); if (++n > 5) clearInterval(t); }, 170);
  vraagQ('<h3>⚽ Table football</h3><p>Answer fast and score!</p>', Q, ok => { closeCard('#vraagK'); if (ok) { SND.cheer(); gain(1, 0, mePos()); burst(mePos(), 24); PLY.dance = 2; say(pick(['Tock… GOAL! ⚽', 'Unbeatable at the table!', 'Did you see that spin?!']), 'me', 2); } }); }
const TUNES = [[659, 587, 523, 587, 659, 659, 659], [523, 523, 784, 784, 880, 880, 784], [659, 659, 698, 784, 784, 698, 659, 587, 523]];
function piano() { const N = TUNES[(ROOM.tune = ((ROOM.tune ?? -1) + 1) % TUNES.length)]; PLY.yaw = -.5; PLY.anim = 'sta'; N.forEach((f, k) => setTimeout(() => { if (!ROOM) return; tone(f, f, .5, 'triangle', .16); tone(f * 2, f * 2, .3, 'sine', .05); PT.add({ p: [PLY.x + rr(-.5, .5), 1.7, PLY.z + .6], v: [rr(-.4, .4), 1.1, 0], k: 2, c: pick(COLS), s0: .28, s1: 0, life: 1 }); }, k * 330)); setTimeout(() => say(pick(['Bravo! 🎹', 'I should join a band!', 'Encore! Encore!']), 'me', 2), N.length * 330 + 200); }
function throne() { sitAt([0, -ROOM.d / 2 + 3.62], 0, 5, pick(['I am the king of football! 👑', 'Bring me… waffles! 👑', 'All hail King George!'])); ROOM.crown = 5; PLY.hs = .36; SND.win(); burst(add(mePos(), [0, 2.4, 0]), 30); }
function jukebox() { SND.dance(); ROOM.juke = 6; PLY.danceK = (PLY.danceK + 1) % 4; PLY.dance = 5; for (let k = 1; k < 5; k++) setTimeout(() => { if (ROOM && ROOM.juke > 0) SND.dance(); }, k * 950); say(pick(['My favourite song! 🎵', 'Everybody dance! 🕺', 'Turn it up! 🔊']), 'me', 2); }
const crownM = mk(b => { b.add(G.lathe([[.25, 0], [.27, .02], [.29, .16], [.27, .16], [.23, .02]], 26, 0, TAU, true), T(), '#ffc51f', MT.metal); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(G.cyl(.075, .004, .2, 6), T(Math.cos(a) * .285, .24, Math.sin(a) * .285, 0, 0, 0, 1, 1, 1), '#ffc51f', MT.metal); b.add(SPHt, T(Math.cos(a) * .285, .36, Math.sin(a) * .285, 0, 0, 0, .035), k % 2 ? '#e3262b' : '#38b6ff', MT.candy); } });
const BELL = mk(b => { b.add(G.lathe([[0, 0], [.17, 0], [.17, .025], [0, .03]], 20), T(), '#13203d', MT.gloss); b.add(G.lathe([[.15, .03], [.13, .1], [.07, .15], [0, .165]], 20), T(), '#ffc51f', MT.metal); b.add(SPHs, T(0, .185, 0, 0, 0, 0, .03), '#ffc51f', MT.metal); });
const TROPHY = mk(b => { cupR(b, 0, .1, 0, 1); b.add(G.rbox(.3, .1, .3, .02, 1), T(0, .05, 0), '#5a3a24', MT.wood); b.add(G.star(5, .07, .03, .03), T(0, .53, .19), '#fff0a0', MT.gloss); });
const FISHES = ['#ff7a1a', '#38b6ff', '#ffd21f'].map((c, k) => mk(b => { b.add(SPHm, T(0, 0, 0, 0, 0, 0, .13, .095, .05), c, MT.gloss, { top: shade(c, .2) }); b.add(G.sheet((u, v) => [-.11 - u * .11, (v - .5) * (.05 + u * .19), 0], 3, 3, .012), T(), shade(c, .2), MT.soft); b.add(G.sheet((u, v) => [-.03 + v * .1 - u * .05, .08 + u * .07, 0], 2, 3, .01), T(), shade(c, .2), MT.soft); if (k < 2) for (const x of [-.03, .05]) b.add(SPHs, T(x, 0, 0, 0, 0, 0, .014, .09, .054), WHT, MT.gloss); for (const s of [-1, 1]) { b.add(SPHt, T(.085, .025, s * .035, 0, 0, 0, .024), '#ffffff', MT.gloss); b.add(SPHt, T(.095, .025, s * .047, 0, 0, 0, .013), '#15101a', MT.gloss); } }));
function roomCam(tall) {
  const o = ROOM.o, lx = PLY.x - o[0], lz = PLY.z - o[2], d = ROOM.d;
  if (tall) return [[o[0] + lx * .85, 13.2, o[2] + d / 2 + 6.4], [o[0] + lx * .85, 0, o[2] + lz * .3 + 1.7]];
  return [[o[0] + lx * .5, 7.2, o[2] + d / 2 + 3.4 + lz * .2], [o[0] + lx * .57, .5, o[2] + lz * .36 - 1.6]];
}
