'use strict';
/* Taco Team: playing together with up to three friends in a live room with a code. No chat, only little emotes. */
/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Cosmic', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Panda', 'Tiger', 'Koala', 'Penguin', 'Llama', 'Toucan', 'Camel', 'Turtle', 'Otter', 'Parrot', 'Comet', 'Balloon', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('tacoteam-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('rexrangers-player')) || JSON.parse(localStorage.getItem('compasskids-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const newOffer = () => { offer = [pick(ADJ), pick(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { openCard('#samen'); if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen();
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('tacoteam-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { closeCard('#samen'); }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your chef name</h3><p>This is the name your friends will see.</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Drive around the world together — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">🌮 Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const go = f => f.mode !== 'none' && f.at && plaatsVan(f.at) && MODE !== 'title' && !(W && W.id === f.at), names = [`<div>${esc(ME.naam + ' (you)')}</div>`, ...Object.entries(friends).map(([id, f]) => `<div class="vr"><span>${esc(`🧑‍🍳 ${f.name}`)} ${f.mode === 'none' ? '' : f.at && plaatsVan(f.at) ? plaatsVan(f.at).em : ''}</span>${go(f) ? `<button class="kn" data-vl="${esc(id)}">🚚 Drive there!</button>` : ''}</div>`)];
    h = `<h3>Your game code</h3><div class="code">${esc(NETS.code)}</div><p>Tell your friends this code. They tap <b>Join a friend</b> and type it in.</p><div class="lijst">${names.join('')}</div>${err}<div class="rij"><button class="knop groot" id="sPlay">▶ Let's play!</button><button class="knop licht" id="sLeave">👋 Leave game</button></div>`; }
  $('#samenIn').innerHTML = h;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on('sOther', () => { newOffer(); spErr = ''; drawSamen(); }); on('sTake', takeName); on('sClose', closeSamen);
  on('sNew', () => { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; startRoom(c); });
  on('sJoin', () => { spView = 'code'; spErr = ''; drawSamen(); setTimeout(() => { const i = $('#sIn'); i && i.focus(); }, 50); });
  on('sBack', () => { spView = 'menu'; drawSamen(); }); on('sGo', doJoin); on('sStop', () => { leaveRoom(); spView = 'menu'; drawSamen(); });
  on('sLeave', () => { leaveRoom(); spView = 'menu'; drawSamen(); }); on('sPlay', () => { closeSamen(); if (!$('#titel').hidden) $('#start').click(); });
  for (const b of $('#samenIn').querySelectorAll('[data-vl]')) b.onclick = () => { const f = friends[b.dataset.vl]; closeSamen(); if (f && plaatsVan(f.at)) { SND.tap(); goPlace(f.at); } }; // straight to your friend
  const i = $('#sIn'); if (i) { i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }; i.onkeydown = e => { if (e.key === 'Enter') doJoin(); }; }
}
async function takeName() { if (busyNet) return; busyNet = true; spErr = '';
  try { for (let k = 0; k < 6; k++) { const r = await NET.claim(offer[0], offer[1], offer[2]); if (r && r.id) { ME = { id: r.id, naam: r.naam, geheim: r.geheim }; localStorage.setItem('tacoteam-player', JSON.stringify(ME)); SND.good(); spView = 'menu'; break; } offer[2] = 10 + Math.floor(Math.random() * 90); }
    if (!ME) spErr = 'That name is taken — try another one!'; } catch { spErr = 'No internet connection right now.'; }
  busyNet = false; drawSamen(); }
function doJoin() { const c = ($('#sIn') || {}).value || ''; if (!/^[A-Z]{4}$/.test(c)) { spErr = 'A code has 4 letters.'; drawSamen(); return; } startRoom(c); }
function leaveRoom() { if (NETS) { try { NETS.kamer.weg(); } catch {} NETS = null; } friends = {}; $('#emo').hidden = true; samenPill(); }
const myInfo = () => { const l = myLook(); return { name: ME.naam, look: [l.huid, Object.keys(HAARNAAM).indexOf(l.haar), l.hk, l.trui], hat: S.hat, wagen: S.wagen, auto: S.auto, t: NETS ? NETS.t0 : 0 }; }, netLook = a => { const h = Object.keys(HAARNAAM), o = Array.isArray(a) ? a : []; return { huid: HUID[o[0]] ? o[0] : 0, haar: h[o[1]] || 'kort', hk: HAARKLEUR[o[2]] ? o[2] : 2, trui: TRUI[o[3]] ? o[3] : 5 }; };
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
  const L = Object.entries(st).map(([id, a]) => { const x = a && a[0] || {}; return { id, name: typeof x.name === 'string' ? x.name.slice(0, 40) : '?', look: netLook(x.look), hat: HATS.includes(x.hat) ? x.hat : null, wagen: WAGENS[x.wagen] ? x.wagen : 'oranje', auto: TCAR[x.auto] ? x.auto : 'mais', t: +x.t || 0 }; }).sort((a, b) => a.t - b.t);
  if (L.length > 4 && L.findIndex(x => x.id === ME.id) >= 4) { leaveRoom(); spErr = 'That game is full (4 players).'; spView = 'code'; drawSamen(); return; }
  const nw = {};
  for (const p of L.slice(0, 4)) { if (p.id === ME.id) continue; const old = friends[p.id]; nw[p.id] = Object.assign(old || { mode: 'none', cur: null, emo: null, ph: 0 }, p); if (!old && MODE !== 'title') hint(`🤝 ${p.name} joined the game!`, 3); }
  for (const id in friends) if (!nw[id]) hint(`👋 ${friends[id].name} left the game`, 3);
  friends = nw; samenPill(); if (!$('#samen').hidden && spView === 'lobby') drawSamen();
}
const num = v => typeof v === 'number' && Number.isFinite(v);
const ANIMS = ['sta', 'loop', 'wading', 'zwaai', 'juich', 'zit', 'dans', 'spring', 'val', 'rijd', 'kijk', 'zweef', 'kok', 'stuur', 'eet', 'geef'], PLN = ['road', ...WORLDS.map(w => w.id)];
// where a friend is: on foot (m = 1), in the taco car (m = 3) or in the truck (m = 2), and in which place (w)
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num) && [1, 2, 3].includes(p.m) && p.a.length === 6 && PLN[p.w]) { const m = ['', 'walk', 'truck', 'car'][p.m], at = PLN[p.w], nw = f.mode !== m || f.at !== at; f.mode = m; f.at = at; f.tgt = { pos: p.a.slice(0, 3).map((v, i) => clamp(v, -6000, 6000)), yaw: p.a[3], mv: clamp(p.a[4], 0, 1), anim: ANIMS[p.a[5]] || 'sta', pit: clamp(p.b || 0, -1.6, 1.6), jet: p.j ? 1 : 0 }; if (nw || !f.cur) f.cur = { ...f.tgt, pos: [...f.tgt.pos] }; }
  else if (p.t === 'pos') f.mode = 'none';
  else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'sc' && typeof p.g === 'string' && num(p.v)) { const G_ = GAMES.find(g => g[0] === p.g); if (G_) hint(`🏆 ${f.name}: ${TRX(G_[2])} · ${Math.round(p.v * 10) / 10}`, 4); }
  else if (p.t === 'done' && typeof p.title === 'string') hint(`🎉 ${f.name} finished “${p.title.slice(0, 40)}”!`, 3.5);
}
const hereId = () => MODE === 'title' || !W ? '' : W.id, friendPos = f => !f.cur || f.mode === 'none' || MODE === 'title' || f.at !== hereId() ? null : HP ? E.wr(f.cur.pos) : f.cur.pos;
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f), mp = hereP(); if (!fp || dist(fp, mp) > 7) return;
  fiveCD[id] = time + 10; starsUp(5, mp); SND.win(); banner('High five! ✋', TRX(`with ${f.name}`) + ' · ' + plusEur(5)); burst(add(mp, [0, 1.5, 0]), 24);
}
let myEmo = null;
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
function samenPill() { const n = Object.keys(friends).length; $('#samenB').classList.toggle('in', !!NETS); $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 100) / 100, p = PL.car ? [CAR.x, CAR.y, CAR.z] : mePos(); if ((MODE === 'roam' || MODE === 'mini') && !BUSY && W) NETS.kamer.stuur({ t: 'pos', id: ME.id, m: PL.car ? CAR.truck ? 2 : 3 : 1, w: PLN.indexOf(W.id), j: PL.jet > .3 ? 1 : 0, a: [...p.map(r), r(PL.car ? CAR.yaw : PL.yaw), r(PL.mv), Math.max(0, ANIMS.indexOf(PL.anim))], b: r(PL.pit || 0) }); else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 0, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue; if (V.dist(f.cur.pos, f.tgt.pos) > 40) f.cur.pos = [...f.tgt.pos]; f.cur.jet = f.tgt.jet; f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k; f.cur.pit = lerp(f.cur.pit || 0, f.tgt.pit, k); f.cur.mv = f.tgt.mv; f.cur.anim = f.tgt.anim; f.ph += dt * 11 * f.cur.mv; }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null;
}
function drawFriends() {
  if (!NETS) return; for (const id in friends) { const f = friends[id], c = f.cur, p = friendPos(f); if (!p || V.dist(p, camE) > 260) continue; const look = f.look, wave = f.emo && f.emo.e === '👋'; if (f.mode === 'truck') { drawTruck(T(...p, c.pit, c.yaw, 0), { paint: f.wagen, look, hat: f.hat, a: f.ph * 2, anim: wave ? 'zwaai' : 'stuur' }); continue; }
    if (f.mode === 'car') { drawTacoCar({ x: p[0], y: p[1], z: p[2], yaw: c.yaw, v: c.mv * 14, wa: f.ph, wet: W && W.def.water !== undefined && p[1] < W.def.water + .1 }, { look, hat: f.hat, paint: f.auto }); continue; } drawKid(look, { M: X(T(p[0], p[1] + .84 * KIDS_, p[2], c.pit || 0, c.yaw, 0, KIDS_), T(0, -.84, 0)), t: time + id.length, anim: wave ? 'zwaai' : c.anim, ph: f.ph, hat: f.hat, jet: c.jet ? 1 : 0, pack: 1 }); }
}
// your score in a mini game: your friends see it too
function uitslag(g, v) { if (NETS && ME) NETS.kamer.stuur({ t: 'sc', id: ME.id, g, v }); }
function friendMarkers() {
  if (!NETS) return; const me = hereP(); for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; const d = dist(fp, me); place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>🧑‍🍳 ${esc(f.name)}</b><small></small>`, 'vriend'), add(fp, [0, f.mode === 'walk' ? 2.7 : f.mode === 'truck' ? 5.4 : 3.2, 0]), true, d > 30 ? Math.round(d) + ' m' : '', true); }
  if (myEmo) place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(me, [0, 2.9, 0]), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

