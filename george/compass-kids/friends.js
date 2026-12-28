'use strict';
/* Compass Kids: playing together with up to three friends in a live room with a code. No chat, only little emotes. */
/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Splashy', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Panda', 'Tiger', 'Koala', 'Penguin', 'Llama', 'Toucan', 'Camel', 'Turtle', 'Otter', 'Parrot', 'Comet', 'Balloon', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('compasskids-player')) || JSON.parse(localStorage.getItem('rexrangers-player')) || JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const newOffer = () => { offer = [pick(ADJ), pick(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { openCard('#samen'); if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen();
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('compasskids-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { closeCard('#samen'); }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your explorer name</h3><p>This is the name your friends will see.</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Explore the world together — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">🎈 Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const far = f => f.mode === 'walk' && f.at && MODE !== 'title' && (GLOBE || !W || W.id !== f.at), names = [`<div>${esc(ME.naam + ' (you)')}</div>`, ...Object.entries(friends).map(([id, f]) => `<div class="vr"><span>${esc(`🎈 ${f.name}`)}</span>${f.mode === 'walk' && f.at ? flagImg(f.at) : ''}${far(f) ? `<button class="kn" data-vl="${esc(id)}">🎈 Fly there!</button>` : ''}</div>`)];
    h = `<h3>Your game code</h3><div class="code">${esc(NETS.code)}</div><p>Tell your friends this code. They tap <b>Join a friend</b> and type it in.</p><div class="lijst">${names.join('')}</div>${err}<div class="rij"><button class="knop groot" id="sPlay">▶ Let's play!</button><button class="knop licht" id="sLeave">👋 Leave game</button></div>`; }
  $('#samenIn').innerHTML = h;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on('sOther', () => { newOffer(); spErr = ''; drawSamen(); }); on('sTake', takeName); on('sClose', closeSamen);
  on('sNew', () => { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; startRoom(c); });
  on('sJoin', () => { spView = 'code'; spErr = ''; drawSamen(); setTimeout(() => { const i = $('#sIn'); i && i.focus(); }, 50); });
  on('sBack', () => { spView = 'menu'; drawSamen(); }); on('sGo', doJoin); on('sStop', () => { leaveRoom(); spView = 'menu'; drawSamen(); });
  on('sLeave', () => { leaveRoom(); spView = 'menu'; drawSamen(); }); on('sPlay', () => { closeSamen(); if (!$('#titel').hidden) $('#start').click(); });
  for (const b of $('#samenIn').querySelectorAll('[data-vl]')) b.onclick = () => { const f = friends[b.dataset.vl]; closeSamen(); if (f && f.at && wOf(f.at)) { SND.tap(); flyOff(f.at); } }; // straight to your friend
  const i = $('#sIn'); if (i) { i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }; i.onkeydown = e => { if (e.key === 'Enter') doJoin(); }; }
}
async function takeName() { if (busyNet) return; busyNet = true; spErr = '';
  try { for (let k = 0; k < 6; k++) { const r = await NET.claim(offer[0], offer[1], offer[2]); if (r && r.id) { ME = { id: r.id, naam: r.naam, geheim: r.geheim }; localStorage.setItem('compasskids-player', JSON.stringify(ME)); SND.good(); spView = 'menu'; break; } offer[2] = 10 + Math.floor(Math.random() * 90); }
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
const ANIMS = ['sta', 'loop', 'wading', 'zwaai', 'juich', 'zit', 'dans', 'spring', 'val', 'rijd', 'kijk'];
// where a friend is: walking in a country (w = which one), or up in the air (latitude, longitude, height, direction)
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num)) {
    if (p.m === 1 && p.a.length === 6 && WORLDS[p.w]) { const at = WORLDS[p.w].id, nw = f.mode !== 'walk' || f.at !== at; f.mode = 'walk'; f.at = at; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -200, 200)), yaw: p.a[3], mv: clamp(p.a[4], 0, 1), anim: ANIMS[p.a[5]] || 'sta' }; if (nw || !f.cur) f.cur = { ...f.tgt }; }
    else if (p.m === 0 && p.a.length === 5) { const nw = f.mode !== 'fly'; f.mode = 'fly'; f.at = 'globe'; f.tgt = { v: geoV(clamp(p.a[0], -90, 90), clamp(p.a[1], -180, 180)), h: clamp(p.a[2], 0, 40), b: p.a[3], boost: p.a[4] === 1, pos: [0, 0, 0], yaw: 0 }; if (nw || !f.cur || !f.cur.v) f.cur = { ...f.tgt }; }
    else f.mode = 'none';
  } else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'done' && typeof p.title === 'string') hint(`🎉 ${f.name} finished “${p.title.slice(0, 40)}”!`, 3.5);
}
// the place of a friend in the picture you see now, or nothing when he is somewhere else
const friendPos = f => { if (!f.cur || f.mode === 'none') return null; if (f.mode === 'fly') { if (!GLOBE) return null; const w = toW(f.cur.v); return w[1] < .86 ? null : V.add(V.mul(w, RG + f.cur.h), [0, -RG, 0]); } return !GLOBE && W && W.id === f.at ? f.cur.pos : null; };
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f), mp = mePos(); if (!fp || dist(fp, mp) > 6) return;
  fiveCD[id] = time + 10; starsUp(2, mp); SND.win(); banner('High five! ✋', `with ${f.name} · +2 ⭐`); burst(add(mp, [0, 1.5, 0]), 24);
}
let myEmo = null;
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
function samenPill() { const n = Object.keys(friends).length; $('#samenB').classList.toggle('in', !!NETS); $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 1e4) / 1e4;
    if (GLOBE && MODE === 'fly') { const h = here(); NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 0, a: [r4(h.lat), r4(h.lon), r(FL.y), r(northYaw() - FL.yaw), FL.v > 15 ? 1 : 0] }); }
    else if ((MODE === 'roam' || MODE === 'mini') && !BUSY) NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 1, w: WORLDS.findIndex(w => w.id === W.id), a: [...mePos().map(r), r(PL.yaw), r(PL.mv), Math.max(0, ANIMS.indexOf(PL.anim))] });
    else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 2, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue;
    if (f.mode === 'fly') { f.cur.v = V.norm(V.mix(f.cur.v, f.tgt.v, k)); f.cur.h = lerp(f.cur.h, f.tgt.h, k); f.cur.b += angDiff(f.tgt.b, f.cur.b) * k; f.cur.boost = f.tgt.boost; continue; }
    if (V.dist(f.cur.pos, f.tgt.pos) > 30) f.cur.pos = [...f.tgt.pos]; f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k; f.cur.mv = f.tgt.mv; f.cur.anim = f.tgt.anim; f.ph += dt * 12 * f.cur.mv; }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null;
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur, p = friendPos(f); if (!p || V.dist(p, camE) > 160) continue; const look = diverLook(f.diver, f.shirt), wave = f.emo && f.emo.e === '👋';
    if (f.mode === 'walk') drawKid(look, { M: T(...p, 0, c.yaw, 0, KIDS_), t: time + id.length, anim: wave ? 'zwaai' : c.anim, ph: f.ph, hat: f.hat }); else { const w = toW(c.v), M = X(basis(p, w, [0, 0, 1]), T(0, 0, 0, 0, northYaw() - c.b, 0, .5)); drawBalloon(M, { paint: f.paint, fire: c.boost ? 1 : 0 }); drawKid(look, { M: X(M, T(0, .1, .06, 0, 0, 0, .98)), t: time + id.length, anim: wave ? 'zwaai' : 'kijk', hat: f.hat }); } }
}
function friendMarkers() {
  if (!NETS) return; const me = mePos();
  for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; const d = dist(fp, me);
    place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>🎈 ${esc(f.name)}</b><small></small>`, 'vriend'), add(fp, [0, f.mode === 'fly' ? 4.4 : 2.7, 0]), true, d > 30 ? Math.round(d) + ' m' : '', true); }
  if (myEmo && MODE !== 'title') place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, GLOBE ? 4.6 : 2.8, 0]), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

