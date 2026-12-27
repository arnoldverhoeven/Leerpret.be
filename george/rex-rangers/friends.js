'use strict';
/* Rex Rangers: playing together with up to three friends in a live room with a code. No chat, only little emotes. */
/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Splashy', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Raptor', 'Rex', 'Stego', 'Dino', 'Fossil', 'Turtle', 'Gecko', 'Mammoth', 'Otter', 'Parrot', 'Comet', 'Volcano', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('rexrangers-player')) || JSON.parse(localStorage.getItem('compasskids-player')) || JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const newOffer = () => { offer = [pick(ADJ), pick(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { openCard('#samen'); if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen();
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('rexrangers-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { closeCard('#samen'); }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your ranger name</h3><p>This is the name your friends will see.</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Explore Dino Islands together — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">🦖 Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const names = [ME.naam + ' (you)', ...Object.values(friends).map(f => `🦖 ${f.name}`)];
    h = `<h3>Your game code</h3><div class="code">${esc(NETS.code)}</div><p>Tell your friends this code. They tap <b>Join a friend</b> and type it in.</p><div class="lijst">${names.map(n => `<div>${esc(n)}</div>`).join('')}</div>${err}<div class="rij"><button class="knop groot" id="sPlay">▶ Let's play!</button><button class="knop licht" id="sLeave">👋 Leave game</button></div>`; }
  $('#samenIn').innerHTML = h;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on('sOther', () => { newOffer(); spErr = ''; drawSamen(); }); on('sTake', takeName); on('sClose', closeSamen);
  on('sNew', () => { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; startRoom(c); });
  on('sJoin', () => { spView = 'code'; spErr = ''; drawSamen(); setTimeout(() => { const i = $('#sIn'); i && i.focus(); }, 50); });
  on('sBack', () => { spView = 'menu'; drawSamen(); }); on('sGo', doJoin); on('sStop', () => { leaveRoom(); spView = 'menu'; drawSamen(); });
  on('sLeave', () => { leaveRoom(); spView = 'menu'; drawSamen(); }); on('sPlay', () => { closeSamen(); if (!$('#titel').hidden) $('#start').click(); });
  const i = $('#sIn'); if (i) { i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }; i.onkeydown = e => { if (e.key === 'Enter') doJoin(); }; }
}
async function takeName() { if (busyNet) return; busyNet = true; spErr = '';
  try { for (let k = 0; k < 6; k++) { const r = await NET.claim(offer[0], offer[1], offer[2]); if (r && r.id) { ME = { id: r.id, naam: r.naam, geheim: r.geheim }; localStorage.setItem('rexrangers-player', JSON.stringify(ME)); SND.good(); spView = 'menu'; break; } offer[2] = 10 + Math.floor(Math.random() * 90); }
    if (!ME) spErr = 'That name is taken — try another one!'; } catch { spErr = 'No internet connection right now.'; }
  busyNet = false; drawSamen(); }
function doJoin() { const c = ($('#sIn') || {}).value || ''; if (!/^[A-Z]{4}$/.test(c)) { spErr = 'A code has 4 letters.'; drawSamen(); return; } startRoom(c); }
function leaveRoom() { if (NETS) { try { NETS.kamer.weg(); } catch {} NETS = null; } friends = {}; $('#emo').hidden = true; samenPill(); }
const myInfo = () => ({ name: ME.naam, diver: S.diver, shirt: S.shirt, hat: S.hat, paint: S.paint, t: NETS ? NETS.t0 : 0 });
async function startRoom(code) {
  leaveRoom(); spView = 'wait'; spErr = ''; drawSamen();
  try { await NET.load(); } catch { spErr = 'No internet connection right now.'; spView = 'menu'; drawSamen(); return; }
  const d = NETS = { code, t0: Date.now(), posT: 0 };
  d.kamer = NET.room(code, ME.id, {
    ready: () => { if (NETS !== d) return; spView = 'lobby'; drawSamen(); renderEmo(); samenPill(); },
    fail: () => { if (NETS !== d) return; leaveRoom(); spErr = 'Could not connect. Try again!'; spView = 'menu'; drawSamen(); },
    members: st => { if (NETS === d) members(st); },
    msg: p => { if (NETS === d) receive(p); }
  }, myInfo);
}
function members(st) {
  const L = Object.entries(st).map(([id, a]) => { const x = a && a[0] || {}; return { id, name: typeof x.name === 'string' ? x.name.slice(0, 40) : '?', diver: DIVERS.some(d => d.id === x.diver) ? x.diver : 'george', shirt: Number.isInteger(x.shirt) && TRUI[x.shirt] ? x.shirt : null, hat: HATS.includes(x.hat) ? x.hat : null, paint: SHOP.paint.some(p => p.id === x.paint) ? x.paint : null, t: +x.t || 0 }; }).sort((a, b) => a.t - b.t);
  if (L.length > 4 && L.findIndex(x => x.id === ME.id) >= 4) { leaveRoom(); spErr = 'That game is full (4 players).'; spView = 'code'; drawSamen(); return; }
  const nw = {};
  for (const p of L.slice(0, 4)) { if (p.id === ME.id) continue; const old = friends[p.id]; nw[p.id] = Object.assign(old || { mode: 'none', cur: null, emo: null, ph: 0 }, p); if (!old && MODE !== 'title') hint(`🤝 ${p.name} joined the game!`, 3); }
  for (const id in friends) if (!nw[id]) hint(`👋 ${friends[id].name} left the game`, 3);
  friends = nw; samenPill(); if (!$('#samen').hidden && spView === 'lobby') drawSamen();
}
const num = v => typeof v === 'number' && Number.isFinite(v);
const ANIMS = ['sta', 'loop', 'zwem', 'drijf', 'zwaai', 'zit', 'dans', 'spring', 'val', 'rijd'], SPEC_IDS = ZONES.map(Z => Z.id);
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num)) {
    if (p.m === 1 && p.a.length === 6) { f.mode = 'walk'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -900, 900)), yaw: p.a[3], mv: clamp(p.a[4], 0, 1), anim: ANIMS[p.a[5]] || 'sta' }; if (!f.cur || !f.cur.walk) f.cur = { ...f.tgt, walk: 1 }; }
    else if (p.m === 0 && p.a.length === 7) { f.mode = 'sub'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -900, 900)), yaw: p.a[3], pitch: clamp(p.a[4], -1.6, 1.6), roll: clamp(p.a[5], -1, 1), boost: p.a[6] === 1 }; if (!f.cur || f.cur.walk) f.cur = { ...f.tgt }; }
    else f.mode = 'none';
  } else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'ride') { f.ride = Number.isInteger(p.r) && SPEC_IDS[p.r] ? SPEC_IDS[p.r] : null; f.baby = Number.isInteger(p.b) && SPEC_IDS[p.b] ? SPEC_IDS[p.b] : null; }
  else if (p.t === 'done' && typeof p.title === 'string') hint(`🎉 ${f.name} finished “${p.title.slice(0, 40)}”!`, 3.5);
}
const friendPos = f => f.mode !== 'none' && f.cur ? f.cur.pos : null;
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f), mp = MODE === 'sub' ? SUB.pos : mePos(); if (!fp || dist(fp, mp) > 6) return;
  fiveCD[id] = time + 10; S.stars += 2; save(); hud(); SND.win(); banner('High five! ✋', `with ${f.name} · +2 ⭐`); burst(add(mp, [0, 1.5, 0]), 24);
}
let myEmo = null;
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
function samenPill() { const n = Object.keys(friends).length; $('#samenB').classList.toggle('in', !!NETS); $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 100) / 100;
    if (MODE === 'walk' || MODE === 'scope') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 1, a: [...mePos().map(r), r(PLY.yaw), r(PLY.mv), Math.max(0, ANIMS.indexOf(PLY.anim))] });
    else if (MODE === 'sub') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 0, a: [...SUB.pos.map(r), r(SUB.yaw), r(SUB.pitch), r(SUB.roll), boosting ? 1 : 0] });
    else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 2, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue;
    if (V.dist(f.cur.pos, f.tgt.pos) > 60) f.cur.pos = [...f.tgt.pos]; const q0 = f.cur.pos; f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.v = lerp(f.v || 0, Math.hypot(f.cur.pos[0] - q0[0], f.cur.pos[2] - q0[2]) / Math.max(dt, .001), .15); f.rp = (f.rp || 0) + f.v * dt / 3 * TAU * .8; f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k;
    if (f.mode === 'walk') { f.cur.mv = f.tgt.mv; f.cur.anim = f.tgt.anim; f.ph += dt * 11 * f.cur.mv; }
    else if (f.mode === 'sub') { f.cur.pitch = lerp(f.cur.pitch || 0, f.tgt.pitch, k); f.cur.roll = lerp(f.cur.roll || 0, f.tgt.roll, k); f.cur.boost = f.tgt.boost; } }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null; if (NETS && (NETS.rT = (NETS.rT || 0) - dt) < 0) { NETS.rT = 1.2; NETS.kamer.stuur({ t: 'ride', id: ME.id, r: MODE === 'walk' && PLY.mount ? SPEC_IDS.indexOf(PLY.mount.who) : -1, b: SPEC_IDS.indexOf(S.baby) }); }
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c || f.mode === 'none' || V.dist(c.pos, camE) > 260) continue; const look = diverLook(f.diver, f.shirt);
    if (f.mode === 'walk') { if (f.ride) drawRide({ who: f.ride, def: MOUNTS[f.ride], Z: zoneOf(f.ride), x: c.pos[0], y: c.pos[1], z: c.pos[2], yaw: c.yaw, ph: f.rp, v: f.v, act: -1, fl: MOUNTS[f.ride].fly && c.anim === 'spring' ? 1 : 0 }, look, f.hat); else drawKid(look, { M: T(...c.pos, 0, c.yaw, 0, KIDS_), t: time + id.length, anim: f.emo && f.emo.e === '👋' ? 'zwaai' : c.anim, ph: f.ph, hat: f.hat }); if (f.baby) { const b = [c.pos[0] - Math.sin(c.yaw) * 2 + Math.cos(c.yaw) * 1.2, 0, c.pos[2] - Math.cos(c.yaw) * 2 - Math.sin(c.yaw) * 1.2]; CH[f.baby].draw(T(b[0], Math.max(0, floorAt(b[0], b[2], c.pos[1] + 1)), b[2], 0, c.yaw, 0, BABYS[f.baby]), time, -1, { baby: 1, mv: f.v > .4 ? f.rp * 2 : undefined }); } }
    else drawSub(T(...c.pos, 0, c.yaw, c.roll), SHOP.paint.find(x => x.id === f.paint), look, f.hat, c.boost ? 1.4 : .4); }
}
function friendMarkers() {
  if (!NETS) return; const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; const d = dist(fp, me);
    place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>🦖 ${esc(f.name)}</b><small></small>`, 'vriend'), add(fp, [0, f.ride ? 5 : 3, 0]), true, d > 30 ? Math.round(d) + ' m' : '', true); }
  if (myEmo && MODE === 'walk') place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, 3, 0]), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

