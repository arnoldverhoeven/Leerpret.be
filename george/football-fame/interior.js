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
const RH = 7; // wall height (high enough that you never see over them)
const RQ = G.quad(1, 1);
const flatQ = (b, x, z, w, d, col, aux = 6, y = .012) => b.add(RQ, T(x, y, z, -Math.PI / 2, 0, 0, w, d, 1), col, aux);
let ROOM = null; // the room George is in: { id, o, w, d, solids, opts, mesh, ... }

/* ---------- shared pieces ---------- */
function shell(b, w, d, wall, panel, floorA, floorB, wood) {
  for (const x of [-w / 3, w / 3]) { box(b, x, 3.1, -d / 2 + .08, .2, .35, .12, '#2a2d35', 6); sphAt(b, x, 3.35, -d / 2 + .25, .2, '#fff1b8', 4); }
  if (wood) for (let k = 0; k < Math.ceil(d / .55); k++) { const z = -d / 2 + .275 + k * .55; flatQ(b, 0, z, w, .53, k % 3 === 0 ? floorA : k % 3 === 1 ? floorB : floorA, 6); b.add(RQ, T(0, .013, z + .27, -Math.PI / 2, 0, 0, w, .03, 1), '#6a4426', 6); }
  else for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) flatQ(b, -w / 2 + .5 + i, -d / 2 + .5 + j, 1, 1, (i + j) % 2 ? floorA : floorB, 6);
  box(b, 0, RH / 2, -d / 2 - .15, w + .6, RH, .3, wall, 6); for (const s of [-1, 1]) box(b, s * (w / 2 + .15), RH / 2, 0, .3, RH, d + .3, wall, 6);
  box(b, 0, .6, -d / 2 + .03, w, 1.2, .06, panel, 6); box(b, 0, 1.24, -d / 2 + .06, w, .08, .08, '#ffffff', 6); box(b, 0, .08, -d / 2 + .06, w, .16, .06, '#ffffff', 6);
  for (const s of [-1, 1]) { box(b, s * (w / 2 - .03), .6, 0, .06, 1.2, d, panel, 6); box(b, s * (w / 2 - .06), 1.24, 0, .08, .08, d, '#ffffff', 6); box(b, s * (w / 2 - .06), .08, 0, .06, .16, d, '#ffffff', 6); }
  // a low front edge with a door gap and a doormat (the camera looks in from the front)
  for (const s of [-1, 1]) { box(b, s * (w / 4 + .6), .25, d / 2 + .15, w / 2 - 1.2, .5, .3, wall, 6); box(b, s * 1.3, 1.3, d / 2 + .15, .3, 2.6, .3, '#ffffff', 6); }
  box(b, 0, .025, d / 2 - .45, 2, .05, .9, '#7a4a2a', 6); box(b, 0, .055, d / 2 - .45, 1.4, .02, .55, '#e3262b', 6);
}
function windowOn(b, x, y, z, w = 2, h = 1.6, curtain = '#e3262b') {
  box(b, x, y, z + .05, w + .3, h + .3, .12, '#ffffff', 6); box(b, x, y, z + .1, w, h, .06, '#aee0ff', 4);
  box(b, x, y, z + .14, .06, h, .04, '#ffffff', 6); box(b, x, y, z + .14, w, .06, .04, '#ffffff', 6);
  for (const s of [-1, 1]) b.add(G.sheet((u, v) => [u * .55 * s, -v * (h + .4), Math.sin(u * 9) * .05], 8, 3, .03), T(x + s * (w / 2 + .05), y + h / 2 + .25, z + .25), curtain, 6);
  box(b, x, y + h / 2 + .3, z + .25, w + 1.4, .06, .06, '#8a5a3a', 5);
}
function plantAt(b, x, z, s = 1) { b.add(G.cyl(.3 * s, .24 * s, .55 * s, 14), T(x, .28 * s, z), '#c4683a', 6); for (let k = 0; k < 6; k++) { const a = k * 1.05; b.add(G.sphere(10, 6), T(x + Math.cos(a) * .2 * s, (.75 + (k % 2) * .25) * s, z + Math.sin(a) * .2 * s, 0, 0, 0, .25 * s, .38 * s, .25 * s), '#3f9a3c', 6); } }
function rugAt(b, x, z, w, d, c1, c2) { box(b, x, .03, z, w, .03, d, c1, 6, 0, .02); box(b, x, .045, z, w - .4, .02, d - .4, c2, 6, 0, .02); box(b, x, .06, z, w - .9, .02, d - .9, c1, 6, 0, .02); }
const posterM = mk(b => box(b, 0, 0, 0, 1, 1, .04, '#ffffff', 6));
const RTEX = {}; const rtex = (k, f) => RTEX[k] || (RTEX[k] = f());

/* ---------- the Dream Shop ---------- */
const shopRoomM = mk(b => {
  const w = 16, d = 11; shell(b, w, d, '#ffe9b8', '#ff9a3c', '#fff1d6', '#ffd9a8');
  // counter with a till
  box(b, -4.5, .55, -3.6, 5, 1.1, 1.1, '#ff7a1a', 6, 0, .1); box(b, -4.5, 1.14, -3.6, 5.2, .08, 1.3, '#ffffff', 5);
  box(b, -6, 1.35, -3.6, .7, .35, .6, '#2a2d35', 6); box(b, -6, 1.7, -3.75, .6, .35, .06, '#3fe08a', 4);
  for (let i = 0; i < 5; i++) box(b, -4.6 + i * .4, 1.25, -3.3, .25, .12, .25, ['#e3262b', '#2f80e0', '#ffcc1f', '#3fa34d', '#7a4fd0'][i], 6);
  // shelves full of football things on the left wall
  for (const z of [-1, 2.4]) { box(b, -7.6, 1.5, z, .6, 3, 2.8, '#c9884a', 6); for (let r = 0; r < 4; r++) { box(b, -7.35, .35 + r * .75, z, .5, .06, 2.7, '#ffffff', 6);
    for (let i = 0; i < 5; i++) { const c = ['#e3262b', '#ffffff', '#2f80e0', '#ffcc1f', '#3fa34d'][(i + r) % 5]; if ((i + r) % 3 === 0) sphAt(b, -7.3, .55 + r * .75, z - 1.1 + i * .55, .17, c, 5); else box(b, -7.3, .58 + r * .75, z - 1.1 + i * .55, .32, .42, .4, c, 6); } } }
  // pedestals for the little house models, the ride turntable and the pet baskets
  for (const x of [.8, 3.2, 5.6]) { b.add(G.cyl(.62, .7, .9, 20), T(x, .45, -4), '#ffffff', 5); b.add(G.cyl(.66, .66, .06, 20), T(x, .92, -4), '#ff7a1a', 5); }
  b.add(G.cyl(2, 2.05, .25, 32), T(4.4, .12, 1.6), '#2a3550', 5);
  for (const [x, z] of [[-5, 2], [-3.2, 3]]) { b.add(G.torus(.55, .16, 0, TAU, 20, 8), T(x, .25, z, Math.PI / 2), '#c9884a', 6); b.add(G.cyl(.55, .55, .12, 18), T(x, .14, z), '#ffd0e0', 6); }
  rugAt(b, -1, .5, 5, 3.4, '#ff7a1a', '#ffe0b0');
  windowOn(b, 3.2, 3.2, -5.5, 2.4, 1.5, '#ff7a1a'); windowOn(b, -1.6, 3.2, -5.5, 2.4, 1.5, '#ff7a1a');
  plantAt(b, 7.2, -4.7); plantAt(b, -7.2, 4.6, .9);
});
function shopRoom() {
  return { solids: [[-7.1, -1.9, -4.3, -3], [-8, -7.2, -2.5, 3.9], { x: .8, z: -4, r: .75 }, { x: 3.2, z: -4, r: .75 }, { x: 5.6, z: -4, r: .75 }, { x: 4.4, z: 1.6, r: 2.1 }, { x: -5, z: 2, r: .7 }, { x: -3.2, z: 3, r: .7 }, { x: 7.2, z: -4.7, r: .5 }],
    opts: [{ p: [-4.5, -2.5], label: '🛒 Shop with Sunny', go: () => { npcSay('Welcome to the Dream Shop! What will it be?'); openShop('home'); } },
      { p: [-1.6, -2.6], label: '🔔 Ring the bell', r: 1.6, go: () => { SND.ring(); ROOM.bell = 1; npcSay(pick(['Ding ding! Yes, I\'m here! 😄', 'Did someone order a race car?', 'Ding! That bell is older than my grandma!'])); } },
      { p: [3.2, -2.7], label: '🏠 Look at the homes', go: () => openShop('home') },
      { p: [4.4, -.6], label: '🚲 Look at the rides', r: 2.4, go: () => openShop('ride') },
      { p: [-4.1, .9], label: '🐶 Pet the puppy', go: () => { ROOM.pet = 1.5; SND.bark(); say(pick(['Aww, he licked my nose! 🐶', 'Good boy!', 'Can I take him home?']), 'me', 2); setTimeout(() => SND.meow(), 600); } }],
    npc: { p: [-4.5, -4.6], look: { huid: 3, haar: 'krullen', hk: 0, kit: 'npc_shop' }, name: 'SUNNY' } };
}

/* ---------- the Piggy Bank ---------- */
const bankRoomM = mk(b => {
  const w = 14, d = 10; shell(b, w, d, '#ffe3ef', '#e85a9b', '#f6f6f6', '#dcdfe6');
  box(b, -2.5, .6, -3, 7, 1.2, .9, '#e85a9b', 6, 0, .08); box(b, -2.5, 1.24, -3, 7.2, .08, 1.1, '#ffffff', 5);
  for (let i = 0; i < 4; i++) box(b, -5.5 + i * 2, 1.65, -3.2, 1.8, .7, .04, '#d6f2ff', 5);
  for (let i = 0; i <= 4; i++) box(b, -6.4 + i * 2, 1.65, -3.2, .08, .8, .08, '#f2b51b', 5);
  // the vault door frame (the door itself turns)
  b.add(G.torus(1.75, .2, 0, TAU, 40, 10), T(4, 2.1, -4.92), '#9aa3ad', 5); b.add(G.cyl(1.6, 1.6, .05, 40), T(4, 2.1, -4.97, Math.PI / 2, 0, 0), '#1d1f2a', 4);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; sphAt(b, 4 + Math.cos(a) * .9, 2.1 + Math.sin(a) * .9, -5.0, .32, '#f2b51b', 5); }
  sphAt(b, 4, 2.1, -5.05, .8, '#f2b51b', 5, .8, .8, .4);
  // the giant piggy statue on a pedestal
  b.add(G.cyl(1.2, 1.3, .6, 28), T(-4.3, .3, 1.2), '#ffffff', 5);
  sphAt(b, -4.3, 1.75, 1.2, 1.1, '#ff9fc4', 5, .95, .9); sphAt(b, -4.3, 1.7, 2.18, .38, '#ff8ab6', 5, .34, .24);
  for (const s of [-1, 1]) { sphAt(b, -4.3 + s * .13, 1.7, 2.4, .07, '#c2507f', 5); sphAt(b, -4.3 + s * .42, 2.1, 2.0, .12, '#1d1512', 5); b.add(G.cyl(.24, .02, .45, 8), T(-4.3 + s * .55, 2.65, 1.6, -.3, 0, s * .4), '#ff8ab6', 5);
    for (const z of [.7, 1.7]) b.add(G.cyl(.18, .2, .55, 10), T(-4.3 + s * .55, .85, z), '#ff9fc4', 5); }
  box(b, -4.3, 2.68, 1.1, .7, .06, .14, '#c2507f', 5);
  windowOn(b, -3, 3.3, -5, 2.2, 1.5, '#e85a9b'); plantAt(b, 6.3, 4.2); plantAt(b, -6.3, -4.2, .9);
  for (const x of [1.5, 4]) { box(b, x, .45, 3.4, 2, .1, .6, '#8a5a2b', 6); for (const s of [-.8, .8]) box(b, x + s, .22, 3.4, .1, .44, .5, '#2a2d35', 6); }
 
});
function bankRoom() {
  return { solids: [[-6.1, 1.1, -3.5, -2.5], { x: -4.3, z: 1.2, r: 1.35 }, [.4, 5.1, 3.05, 3.75], { x: 6.3, z: 4.2, r: .5 }],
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
const waffleRoomM = mk(b => {
  const w = 13, d = 9; shell(b, w, d, '#fff3dc', '#8a5a2b', '#c9884a', '#b9783c', true);
  box(b, -1.5, .55, -2.8, 7, 1.1, 1, '#8a5a2b', 6, 0, .08); box(b, -1.5, 1.14, -2.8, 7.2, .08, 1.2, '#fff8ec', 5);
  box(b, -3, 1.45, -2.8, 2.6, .55, .8, '#d6f2ff', 5); for (let i = 0; i < 4; i++) { box(b, -3.9 + i * .6, 1.3, -2.8, .45, .1, .35, '#e0a24a', 6, .2); sphAt(b, -3.9 + i * .6, 1.4, -2.8, .1, ['#fff8f0', '#5a2d14', '#e3262b', '#fff8f0'][i], 6, .05); }
  box(b, -1.5, .5, -4.1, 7, 1, .7, '#d9d9df', 5); for (const x of [-2.6, -.4]) { box(b, x, 1.15, -4.1, .9, .3, .6, '#2a2d35', 5); box(b, x, 1.38, -4.25, .9, .1, .5, '#4a4d55', 5); }
  for (const x of [1.4, 2.2]) { b.add(G.cyl(.14, .14, .5, 12), T(x, 1.4, -4.1), '#ffffff', 5); }
  // tables with chequered cloths, plates and milkshakes
  for (const [x, z] of [[3.8, -1.6], [4.2, 2], [-.4, 2], [-4.4, 1.6]]) { b.add(G.cyl(.08, .1, 1, 8), T(x, .5, z), '#2a2d35', 5); b.add(G.cyl(.75, .75, .06, 20), T(x, 1.02, z), '#ffffff', 6);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) flatQ(b, x - .45 + i * .3, z - .45 + j * .3, .3, .3, '#e3262b', 6, 1.06);
    b.add(G.cyl(.22, .22, .02, 14), T(x - .2, 1.08, z), '#ffffff', 6); box(b, x - .2, 1.12, z, .3, .06, .22, '#e0a24a', 6, .4);
    b.add(G.cyl(.08, .06, .3, 10), T(x + .3, 1.22, z - .1), '#ffc4e0', 6); b.add(G.cyl(.012, .012, .3, 4), T(x + .33, 1.42, z - .1, 0, 0, .2), '#e3262b', 5);
    for (const s of [-1, 1]) { b.add(G.cyl(.25, .25, .08, 14), T(x + s * 1.05, .62, z), '#e3262b', 6); b.add(G.cyl(.04, .04, .6, 6), T(x + s * 1.05, .3, z), '#2a2d35', 5); } }
  windowOn(b, 3.6, 3.2, -4.5, 2.4, 1.5, '#e3262b'); plantAt(b, 5.8, -3.8); plantAt(b, -5.8, 3.6, .9);
});
function waffleRoom() {
  return { solids: [[-5.1, 2.1, -3.35, -2.25], [-5.1, 2.1, -4.5, -3.7], ...[[3.8, -1.6], [4.2, 2], [-.4, 2], [-4.4, 1.6]].map(([x, z]) => ({ x, z, r: .85 })), { x: 5.8, z: -3.8, r: .5 }],
    opts: [{ p: [-1.5, -1.6], label: '🧇 Order from Chef Luc', go: waffleMenu },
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
const HOMEROOM_M = {};
function homeRoomMesh(tier) {
  if (HOMEROOM_M[tier]) return HOMEROOM_M[tier];
  const [w, d, wall, panel] = HOMEROOM[tier], L = -w / 2, B = -d / 2, R = w / 2;
  return HOMEROOM_M[tier] = mk(b => {
    shell(b, w, d, wall, panel, '#d9a05a', '#c98f4c', true);
    if (tier === 'castle') for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) box(b, L + 1 + i * 3 + (j % 2) * 1.5, 1.6 + j * 1.1, B + .02, 2.9, 1, .04, '#cfc8b5', 8);
    // bed with a football duvet
    box(b, L + 1.3, .3, B + 1.75, 2.2, .45, 3.2, '#8a5a3a', 6, 0, .1); box(b, L + 1.3, .62, B + 1.75, 2, .25, 3, '#ffffff', 6, 0, .1);
    box(b, L + 1.3, .8, B + 2.2, 2.1, .14, 2.1, '#e3262b', 6, 0, .06); for (let i = 0; i < 3; i++) box(b, L + .6 + i * .7, .88, B + 2.2, .3, .02, 2.1, '#ffffff', 6);
    box(b, L + 1.3, .86, B + .6, 1.6, .26, .6, '#ffffff', 6, 0, .12); box(b, L + 1.3, 1.1, B + .1, 2.2, 1.2, .16, '#8a5a3a', 6, 0, .06);
    sphAt(b, L + .7, .95, B + .75, .22, '#ffffff', 5); sphAt(b, L + .7, .95, B + .75, .1, '#1d1f2a', 5, .1, .23, .1);
    // wardrobe
    box(b, L + .5, 1.3, B + 4.3, .9, 2.6, 1.7, '#c9884a', 6, 0, .05); box(b, L + .96, 1.3, B + 4.3, .04, 2.4, .04, '#6a4426', 6);
    for (const s of [-1, 1]) sphAt(b, L + 1, 1.3, B + 4.3 + s * .15, .05, '#f2c84b', 5);
    // desk for homework, with books, a lamp and a globe
    box(b, L + 4.2, .75, B + .55, 1.9, .08, .9, '#c9884a', 6); for (const s of [-1, 1]) box(b, L + 4.2 + s * .85, .37, B + .55, .08, .75, .8, '#8a5a3a', 6);
    box(b, L + 4.2, .42, B + 1.35, .55, .08, .55, '#2f80e0', 6); box(b, L + 4.2, .75, B + 1.6, .55, .6, .08, '#2f80e0', 6);
    for (let i = 0; i < 4; i++) box(b, L + 3.5 + i * .14, .95, B + .3, .12, .35 + (i % 2) * .08, .5, ['#e3262b', '#3fa34d', '#ffcc1f', '#7a4fd0'][i], 6);
    sphAt(b, L + 4.9, 1.05, B + .45, .22, '#2f80e0', 5); sphAt(b, L + 4.97, 1.1, B + .5, .1, '#3fa34d', 6);
    windowOn(b, L + 4.2, 3, B, 2, 1.4, panel);
    // TV corner and couch
    box(b, R - 3, .3, B + .45, 2.4, .6, .7, '#2a2d35', 6, 0, .05); box(b, R - 3, 1.45, B + .25, 2.1, 1.25, .1, '#1d1f2a', 6);
    box(b, R - 3, 1.45, B + .21, .3, .9, .08, '#2a2d35', 6);
    box(b, R - 3, .4, B + 3.3, 2.7, .55, 1, '#2f80e0', 6, 0, .15); box(b, R - 3, .85, B + 3.75, 2.7, .9, .3, '#2f80e0', 6, 0, .12);
    for (const s of [-1, 1]) box(b, R - 3 + s * 1.3, .65, B + 3.3, .3, .7, 1, '#2f80e0', 6, 0, .12);
    for (const s of [-.6, .6]) box(b, R - 3 + s, .75, B + 3.15, .9, .2, .7, '#7fd3f7', 6, 0, .08);
    rugAt(b, R - 3, B + 2.1, 3.2, 2, '#e3262b', '#ffffff');
    // fridge
    box(b, R - .6, 1.05, B + .55, 1, 2.1, .9, '#f2f2f2', 5, 0, .1); box(b, R - .6, 1.4, B + 1.01, .96, .02, .02, '#c9ccd2', 5);
    for (const y of [.9, 1.7]) box(b, R - .25, y, B + 1.02, .05, .4, .05, '#c9ccd2', 5);
    // trophy shelf on the right wall
    for (let r = 0; r < 3; r++) box(b, R - .25, 1.2 + r * .7, B + 3.2, .5, .06, 2.4, '#8a5a3a', 6);
    // mini goal against the right wall at the front
    for (const s of [-1, 1]) b.add(G.cyl(.05, .05, .9, 8), T(R - .3, .45, d / 2 - 2.2 + s * .9), '#ffffff', 5);
    b.add(G.cyl(.05, .05, 1.8, 8), T(R - .3, .9, d / 2 - 2.2, Math.PI / 2, 0, 0), '#ffffff', 5);
    for (let k = -3; k <= 3; k++) b.add(G.cyl(.01, .01, 1.0, 3), T(R - .15, .45, d / 2 - 2.2 + k * .28, 0, 0, .3), netCol, 4);
    plantAt(b, L + .55, d / 2 - .9, .8);
    if (tier !== 'flat') { // fireplace
      box(b, L + .35, .9, d / 2 - 2.6, .6, 1.8, 1.9, '#b5523f', 7); box(b, L + .66, .55, d / 2 - 2.6, .05, .8, 1.1, '#1d1f2a', 4); box(b, L + .5, 1.85, d / 2 - 2.6, .9, .12, 2.1, '#ffffff', 6);
      for (const s of [-.4, .4]) b.add(G.cyl(.08, .08, .7, 8), T(L + .62, .2, d / 2 - 2.6 + s * .3, 0, s, Math.PI / 2), '#6a4426', 6); }
    if (tier === 'villa' || tier === 'castle') { // aquarium and an arcade machine
      box(b, .4, .5, B + .55, 2, 1, .8, '#2a2d35', 6); box(b, .4, 1.55, B + .55, 2, 1.1, .7, '#7fd3f7', 4); for (let i = 0; i < 5; i++) b.add(G.cone ? G.cone : G.cyl(.05, .01, .35, 6), T(-.4 + i * .4, 1.15, B + .6), '#3fa34d', 6);
      box(b, L + .6, 1, B + 6.3, .9, 2, .9, '#7a4fd0', 6, 0, .08); box(b, L + 1.06, 1.45, B + 6.3, .04, .6, .7, '#1d1f2a', 4); box(b, L + 1.1, .95, B + 6.3, .3, .1, .7, '#e3262b', 6); }
    if (tier === 'castle') { // a suit of armour in your club colours and a chandelier
      box(b, R - .7, .1, d / 2 - 4.2, .8, .2, .8, '#9aa3ad', 5); sphAt(b, R - .7, 1.0, d / 2 - 4.2, .35, '#c9ccd2', 5, .35, .55); sphAt(b, R - .7, 1.75, d / 2 - 4.2, .28, '#c9ccd2', 5); box(b, R - .7, 1.75, d / 2 - 3.95, .3, .06, .05, '#1d1f2a', 6);
      b.add(G.torus(1, .06, 0, TAU, 24, 6), T(0, 4.2, 0, Math.PI / 2), '#f2b51b', 5); for (let k = 0; k < 8; k++) sphAt(b, Math.cos(k * .785), 4.35, Math.sin(k * .785), .1, '#fff6d0', 4); }
  });
}
function homeRoom() {
  const tier = S.home, [w, d] = HOMEROOM[tier], L = -w / 2, B = -d / 2, R = w / 2;
  const solids = [[L, L + 2.45, B, B + 3.4], [L, L + 1, B + 3.4, B + 5.2], [L + 3.2, L + 5.2, B, B + 1.05], [R - 4.2, R - 1.8, B, B + .85], [R - 4.4, R - 1.6, B + 2.75, B + 3.85], [R - 1.15, R, B, B + 1.05], [R - .55, R, B + 1.9, B + 4.5], { x: L + .55, z: d / 2 - .9, r: .45 }];
  if (tier !== 'flat') solids.push([L, L + .7, d / 2 - 3.6, d / 2 - 1.6]);
  if (tier === 'villa' || tier === 'castle') solids.push([-.65, 1.45, B, B + .95], [L, L + 1.1, B + 5.8, B + 6.8]);
  if (tier === 'castle') solids.push({ x: R - .7, z: d / 2 - 4.2, r: .5 });
  const opts = [
    { p: [L + 2.9, B + 1.8], label: '😴 Take a nap', go: () => napTime([L + 1.3, B + 1.9]) },
    { p: [L + 1.7, B + 4.3], label: '👕 My wardrobe', go: openKast },
    { p: [L + 4.2, B + 1.9], label: '📚 Homework', r: 1.4, go: homework },
    { p: [R - 3, B + 4.5], label: '📺 Watch football', go: () => watchTV([R - 3, B + 3.35]) },
    { p: [R - .6, B + 1.75], label: '🍌 Snack from the fridge', r: 1.4, go: fridgeSnack },
    { p: [R - 1.4, B + 3.2], label: '🏆 My trophies', r: 1.4, go: () => say(S.wins ? `${S.wins} ${S.wins === 1 ? 'trophy' : 'trophies'}! One for every win! 🏆` : 'No trophies yet… let\'s win a match!', 'me', 2.6) }];
  if (tier === 'villa' || tier === 'castle') opts.push({ p: [L + 1.8, B + 6.3], label: '🕹️ Play the arcade', r: 1.4, go: arcade }, { p: [.4, B + 1.7], label: '🐠 Feed the fish', r: 1.4, go: () => { ROOM.fish = 3; SND.blub(); say('Dinner time, fishies! 🐠', 'me', 2); } });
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
const ROOM_MESH = { shop: () => shopRoomM, bank: () => bankRoomM, waffle: () => waffleRoomM, home: () => homeRoomMesh(S.home) };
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
  const R = ROOM; R.t += dt; ['bell', 'pet', 'piggy', 'flip', 'coinFly', 'fish', 'fire', 'tv'].forEach(k => { if (R[k] > 0) R[k] = Math.max(0, R[k] - dt); });
  if (PLY.sit > 0 && (PLY.sit -= dt) <= 0) PLY.frozen = false;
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
  const g = ROOM.goal; if (g && b.p[0] > g.x - .5 && Math.abs(b.p[2] - g.z) < .85 && b.p[1] < .9 && !ROOM.scored) { ROOM.scored = 1; SND.cheer(); burst(add(o, [g.x, 1, g.z]), 24); banner('Living-room GOAL! ⚽', 'Careful with the TV! 😅');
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
const waffleM = mk(b => { box(b, 0, 0, 0, .34, .06, .26, '#e0a24a', 6); for (let i = 0; i < 3; i++) box(b, -.11 + i * .11, .035, 0, .05, .02, .24, '#c4842e', 6); sphAt(b, 0, .06, 0, .07, '#fff8f0', 6, .04); });
const bananaM = mk(b => b.add(G.torus(.14, .035, 0, Math.PI * .9, 12, 6), T(0, 0, 0, 0, 0, -.3), '#ffd21f', 6));
const goldPileM = mk(b => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 1.2; b.add(G.cyl(.18, .18, .06, 12), T(Math.cos(a) * r, .05 + (1.2 - r) * .5, Math.sin(a) * r * .6, Math.sin(i) * .4, 0, Math.cos(i) * .4), '#f2b51b', 5); } });
const vaultDoorM = mk(b => { b.add(G.cyl(1.55, 1.55, .35, 40), T(1.55, 0, 0, Math.PI / 2, 0, 0), '#c9ccd2', 5); b.add(G.torus(1.2, .06, 0, TAU, 32, 6), T(1.55, 0, .2), '#9aa3ad', 5);
  for (let k = 0; k < 3; k++) b.add(G.cyl(.06, .06, 1.6, 8), T(1.55, 0, .32, 0, 0, k * Math.PI / 3), '#5a5e68', 5); sphAt(b, 1.55, 0, .32, .2, '#f2b51b', 5); });
function drawRoom() {
  const R = ROOM, o = R.o, O = T(o[0], 0, o[2]);
  E.draw(ROOM_MESH[R.id](), O, OL); E.draw(ROOM_BASE, O, { noShadow: true });
  const L = (x, y, z) => T(o[0] + x, y, o[2] + z);
  if (R.npc) { const n = R.npc, M = T(o[0] + n.p[0], 0, o[2] + n.p[1], 0, Math.atan2(PLY.x - o[0] - n.p[0], PLY.z - o[2] - n.p[1]) * .6, 0, 1.4), near = Math.hypot(PLY.x - o[0] - n.p[0], PLY.z - o[2] - n.p[1]) < 4;
    const root = drawKid(n.look, { M, t: time + 1, anim: R.bell > 0 || R.flip > 0 ? 'juich' : near ? 'zwaai' : 'sta', name: n.name, num: '' });
    if (n.hat === 'chef') E.draw(chefHatM, X(root, T(0, 1.58, 0, -.08)), OL); }
  if (R.id === 'shop') {
    HOMES.forEach((h, i) => { if (i === 0) return; const x = [.8, 3.2, 5.6][i - 1]; E.draw(homeM[h.id], X(L(x, .95, -4), X(T(0, 0, 0, 0, time * .4 + i, 0, .07), T(-HX, 0, -HZ - 3))), OL);
      E.draw(QUADM, L(x, 2.35 + Math.sin(time * 2 + i) * .05, -3.4), { tex: rtex('pt' + h.id, () => textTex([h.name, `${h.price} coins${h.pay && !S.unlocked ? ' 🔒' : ''}`], { bg: '#ffffff', c: '#13203d', c2: '#e3262b', w: 512, h: 192, fs: 54 })), noShadow: true, ...{} });
    });
    const TT = L(4.4, .26, 1.6), a = time * .5; E.draw(rideM.bike, X(TT, T(Math.cos(a) * .9, 0, Math.sin(a) * .9, 0, -a, 0)), OL); E.draw(rideM.scooter, X(TT, T(-Math.cos(a) * .9, 0, -Math.sin(a) * .9, 0, -a + Math.PI, 0)), OL);
    const ph = R.pet > 0 ? Math.abs(Math.sin(time * 14)) * .35 : Math.abs(Math.sin(time * 3)) * .03;
    E.draw(petM.dog, L(-5, .2 + ph, 2, 0, .3, 0, 1.1), OL); E.draw(tailM, X(L(-5, .2 + ph, 2, 0, .3, 0, 1.1), T(0, .45, -.32, -.8, 0, Math.sin(time * 18) * .6)), OL); E.draw(petM.cat, L(-3.2, .2, 3, 0, .6 + Math.sin(time) * .2, 0, 1.1), OL);
    E.draw(QUADM, L(-4.2, 2.4, -5.48), { tex: rtex('sale', () => textTex(['BIG SALE!', 'homes · rides · pets'], { bg: '#e3262b', c: '#ffffff', c2: '#ffe08a', w: 512, h: 192 })), noShadow: true });
    E.draw(BELL, L(-1.6, 1.18 + (R.bell > 0 ? Math.abs(Math.sin(time * 30)) * .05 : 0), -3.3, 0, 0, R.bell > 0 ? Math.sin(time * 40) * .3 : 0), OL);
  }
  if (R.id === 'bank') {
    const open = R.vault ? 1 : 0; R.va = lerp(R.va || 0, open, .06);
    if (R.va > .05) E.draw(goldPileM, L(4, .1, -3.9, 0, 0, 0, R.va), OL);
    E.draw(vaultDoorM, X(L(4 - 1.55, 2.1, -4.75), T(0, 0, 0, 0, -R.va * 1.9, 0)), OL);
    const wig = R.piggy > 0 ? Math.sin(time * 30) * .08 : 0; if (wig) E.draw(starM, L(-4.3 + Math.sin(time * 8), 3.2, 1.2, 0, time * 4, 0, .2), { tint: [1.6, 1.3, .3], noShadow: true });
    if (R.coinFly > 0) { const u = 1 - R.coinFly; E.draw(coinM, L(lerp(PLY.x - o[0], -4.3, u), 1.6 + Math.sin(u * Math.PI) * 1.4 + u * 1.1, lerp(PLY.z - o[2], 1.1, u), 0, time * 10, 0, .6), OL); }
    E.draw(QUADM, L(-6.94, 2.8, -.2, 0, Math.PI / 2, 0, 3.4, 1.7, 1), { tex: rtex('sv' + S.saved, () => textTex(['YOUR SAVINGS', `${S.saved} coins`, S.saved >= 10 ? `+${Math.floor(S.saved * .1)} after your next match` : 'put in 10 to start'], { bg: '#1f3363', c: '#f2b51b', c2: '#ffffff', w: 512, h: 256, fs: 56, sub: .7 })), noShadow: true });
    E.draw(QUADM, L(-2.5, 2.7, -4.98), { tex: rtex('b10', () => textTex(['10% INTEREST', 'save 100 → get 10 more'], { bg: '#e85a9b', c: '#ffffff', c2: '#ffe9f2', w: 512, h: 192 })), noShadow: true, ...{} });
  }
  if (R.id === 'waffle') {
    for (const x of [-2.6, -.4]) for (let k = 0; k < 2; k++) { const u = (time * .6 + k * .5 + x) % 1; E.draw(SPH_STEAM, L(x + Math.sin(u * 6) * .1, 1.5 + u * 1.4, -4.1, 0, 0, 0, .12 + u * .25), { alpha: .5 * (1 - u), noShadow: true }); }
    if (R.flip > 0) { const u = 1 - R.flip; E.draw(waffleM, L(-1.5, 1.6 + Math.sin(u * Math.PI) * 2.2, -3.1, u * TAU * 2, 0, 0, 1.6), OL); }
    E.draw(QUADM, L(-1.5, 3, -4.48, 0, 0, 0, 4, 2, 1), { tex: rtex('menu', () => textTex(['MENU', 'Waffle · 3   Choco · 4', 'Milkshake · 2'], { bg: '#2a2d35', c: '#ffcc1f', c2: '#ffffff', w: 512, h: 256, fs: 70, sub: .6 })), noShadow: true });
  }
  if (R.id === 'home') {
    const [w, d] = HOMEROOM[S.home], Lx = -w / 2, B = -d / 2, Rx = w / 2;
    // TV picture, the club poster, the framed shirt and the trophies
    const tvOn = R.tv > 0; E.draw(QUADM, L(Rx - 3, 1.45, B + .31, 0, 0, 0, 1.95, 1.1, 1), { tex: rtex(tvOn && (time % 1) < .5 ? 'tvG' : 'tv' + (S.matches > 0 ? 'm' : ''), () => tvOn && (time % 1) < .5 ? textTex(['GOAL!'], { bg: '#3fa34d', c: '#ffcc1f', w: 256, h: 160, fs: 90 }) : textTex(['⚽ FOOTBALL TV', 'live 24/7'], { bg: '#1f6f3a', c: '#ffffff', c2: '#ffcc1f', w: 256, h: 160, fs: 34 })), noShadow: true });
    if (CLUBTEX) E.draw(QUADM, L(Lx + 4.2 + 2.3, 2.9, B + .04, 0, 0, 0, 2, .38, 1), { tex: CLUBTEX, noShadow: true });
    E.draw(posterM, L(Rx - 3, 3.1, B + .03, 0, 0, 0, 1.5, 1.2, 1), { ...OL, tint: lin(club().col).map(v => v * 1.4 + .1) });
    E.draw(BACK, X(L(Rx - 3, 2.65, B + .25), T(0, 0, 0, 0, Math.PI, 0, 2.8, 2.8, 1)), { tex: shirtTex(S.name, S.num, '#ffffff'), noShadow: true });
    const n = Math.min(12, S.wins); for (let i = 0; i < n; i++) { const r = Math.floor(i / 4), k = i % 4; E.draw(TROPHY, L(Rx - .3, 1.24 + r * .7, B + 2.3 + k * .6, 0, time * .3 + i, 0, .55), OL); }
    if (S.home !== 'flat') { const f = .8 + Math.sin(time * 13) * .12 + (R.fire > 0 ? .4 : 0); for (let k = 0; k < 3; k++) E.draw(FLAME, L(Lx + .6, .3, d / 2 - 2.6 + (k - 1) * .25, 0, time * 3 + k, 0, .35 * f * (1 - Math.abs(k - 1) * .3)), { noShadow: true }); }
    if (S.home === 'villa' || S.home === 'castle') for (let k = 0; k < 4; k++) { const a = time * (.6 + k * .15) * (R.fish > 0 ? 3 : 1) + k * 1.6; E.draw(FISH, L(.4 + Math.sin(a) * .8, 1.3 + k * .18, B + .55 + Math.cos(a * 2) * .15, 0, Math.cos(a) > 0 ? 0 : Math.PI, 0, .9), OL); }
    const b = R.ball; E.draw(ballM, X(L(b.p[0], b.p[1], b.p[2]), T(0, 0, 0, b.rx, 0, b.rz, BR)), OL);
  }
}
const BELL = mk(b => { b.add(G.lathe([[0, 0], [.16, 0], [.16, .02], [.1, .1], [.04, .14], [0, .15]], 16), T(), '#f2b51b', 5); sphAt(b, 0, .17, 0, .03, '#f2b51b', 5); });
const ROOM_BASE = mk(b => { b.add(G.quad(1, 1), T(0, -.02, 8, -Math.PI / 2, 0, 0, 90, 70, 1), '#63ad4b', 1); b.add(G.quad(1, 1), T(0, -.01, 9.5, -Math.PI / 2, 0, 0, 2.4, 9, 1), '#d8cfbd', 6); });
const SPH_STEAM = mk(b => b.add(G.sphere(10, 6), T(), '#ffffff', 4));
const TROPHY = mk(b => { b.add(G.lathe([[0, 0], [.22, 0], [.22, .06], [.08, .1], [.06, .3], [.2, .38], [.25, .6], [0, .55]], 16), T(), '#f2b51b', 5); for (const s of [-1, 1]) b.add(G.torus(.09, .025, 0, TAU, 10, 4), T(s * .25, .48, 0), '#f2b51b', 5); });
const FLAME = mk(b => { b.add(G.sphere(10, 8), T(0, .4, 0, 0, 0, 0, .5, 1, .5), '#ff7a1a', 4); b.add(G.sphere(10, 8), T(0, .3, 0, 0, 0, 0, .3, .6, .3), '#ffd21f', 4); });
const FISH = mk(b => { b.add(G.sphere(10, 6), T(0, 0, 0, 0, 0, 0, .14, .1, .05), '#ff7a1a', 5); b.add(G.cyl(.08, .01, .1, 6), T(-.17, 0, 0, 0, 0, Math.PI / 2), '#ff7a1a', 5); sphAt(b, .08, .03, .04, .02, '#1d1512', 5); });
function roomCam(tall) {
  const o = ROOM.o, lx = PLY.x - o[0], lz = PLY.z - o[2], d = ROOM.d;
  if (tall) return [[o[0] + lx * .85, 16.5, o[2] + d / 2 + 8.5], [o[0] + lx * .85, 0, o[2] + lz * .3 + 2.6]];
  return [[o[0] + lx * .4, 8.6, o[2] + d / 2 + 3.2], [o[0] + lx * .5, 0, o[2] + lz * .3 - 1.4]];
}
