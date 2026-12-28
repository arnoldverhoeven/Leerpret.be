'use strict';
/* Planet Hop: saved progress, the little texts on the screen, and the controls. */

/* ---------- saved progress (the same place as the old game, so nobody loses anything) ---------- */
const KEY = 'planethop-v2';
const S = Object.assign({ stars: 0, sheep: [], fuel: 60, visited: {}, quest: {}, secrets: [], unlocked: false, hat: null, paint: null, owned: [], best: {}, pilot: 'blip', pilots: ['blip'], days: [],
  chests: [], photos: [], fish: [], roam: {}, score: {}, play: {}, sound: true, music: true, at: 'cheese', intro: false, seen: [], sky: [], suit: null }, SAVED); // new since 1.2: the second line
const isId = id => WORLDS.some(w => w.id === id); if (typeof S.visited !== 'object' || !S.visited) S.visited = {}; S.visited.cheese = 1; if (!isId(S.at)) S.at = 'cheese'; if (typeof S.fuel !== 'number') S.fuel = 60; S.fuel = clamp(S.fuel, 0, 100); for (const k of ['score', 'play', 'roam', 'best', 'quest']) if (typeof S[k] !== 'object' || !S[k] || Array.isArray(S[k])) S[k] = {}; for (const k of ['sheep', 'secrets', 'owned', 'pilots', 'days', 'chests', 'photos', 'fish', 'seen', 'sky']) if (!Array.isArray(S[k])) S[k] = []; for (const id of ['blip', 'george']) if (!S.pilots.includes(id)) S.pilots.push(id); if (!PILOTS.some(d => d.id === S.pilot)) S.pilot = 'blip'; S.sheep = S.sheep.filter(k => k < 15); S.chests = S.chests.filter(k => k < 10);
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }; if (!S.days.includes(dayKey())) S.days.push(dayKey());
let saveT = 0; const save = () => { saveT = .4; }, reallySave = () => { saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); addEventListener('pagehide', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const APPV = IN_APP || /[?&]app=1/.test(location.search); if (!APPV) S.unlocked = true; // in the app seven planets are a one-time purchase (?app=1 shows the app version)
const TRX = t => window.TR ? window.TR(t) : t, wOf = id => WORLDS.find(w => w.id === id), paidOK = w => { const o = typeof w === 'string' ? wOf(w) : w; return !o || o.free || S.unlocked; };
// missions: which ones are done (d), the one you are doing (on), how far you are (n) and what you already picked up (got)
const qs = id => { let q = S.quest[id]; if (!q || typeof q !== 'object') q = S.quest[id] = {}; if (!Array.isArray(q.d)) { q.d = Array.from({ length: clamp(q.i | 0, 0, 5) }, (_, k) => 'o' + k); q.on = 0; q.n = 0; q.got = []; } if (!Array.isArray(q.got)) q.got = []; return q; };
for (const w of WORLDS) qs(w.id);
const curQ = (id = W && W.id) => { const w = id && wOf(id); return w && w.quests.find(q => !qs(id).d.includes(q.k)) || null; }, doneIn = id => { const w = wOf(id), d = qs(id).d; return w.quests.filter(q => d.includes(q.k)).length; }, doneCount = () => WORLDS.reduce((a, w) => a + doneIn(w.id), 0);
const visitedN = () => WORLDS.filter(w => S.visited[w.id]).length, rankOf = n => RANKS.reduce((r, x) => n >= x[0] ? x : r, RANKS[0]), pilotOf = id => PILOTS.find(d => d.id === id) || PILOTS[0], myLook = () => pilotLook(S.pilot, S.suit);

/* ---------- state ---------- */
let QBUSY = 0, RACE = null, time = 0, MODE = 'title', shake = 0, paused = false, peekT = 0, MINI = null, camYaw = Math.PI, bakeNow = 1, camE = [0, 6, 12], camA = [0, 1, 0], use = null;
const PL = { x: 0, z: 0, y: 0, vy: 0, yaw: 0, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, anim: 'sta', ride: null, dizzy: 0, happy: 0, idle: 0, s: 1, pit: 0, jp: 1, jet: 0, car: 0 }, KIDS_ = 1.2; // jp: how much is left in the jetpack, car: are you in the buggy?
const SHIP = { p: [0, 0, 0], yaw: 0, pit: 0, roll: 0, v: 0, vy: 0, auto: null, fire: 0, on: 1 }, CAR = { x: 0, y: 0, z: 0, yaw: 0, v: 0, pit: 0, roll: 0, st: 0, wet: 0, vy: 0, air: 0 };
const mePos = () => [PL.x, PL.y, PL.z];

/* ---------- speech, tips, counters ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
let sayT = 0, sayWho = null, sayAt = null, hintT = 0, npcT = 0;
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
// who: 'me', 'npc' (the friend who lives here) or a place [x, y, z]
function say(txt, who = 'me', dur = 3) { melding.hidden = true; hintT = 0; praat.textContent = txt; praat.hidden = false; pop(praat); sayT = Math.max(dur, Math.min(8, String(TRX(txt)).length * .06)); sayWho = Array.isArray(who) ? 'at' : who; sayAt = Array.isArray(who) ? who : null; if (who === 'npc') { npcT = Math.min(sayT, 3.4); if (wOf(W.id)) SND.voice(wOf(W.id).npc.snd); } }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = Math.max(dur, Math.min(7, String(TRX(txt)).length * .05)); }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function burst(p, n = 22, col = null) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random(); PT.add({ p, v: [Math.cos(a) * (1.4 + u * 3.6), 3 + Math.random() * 4.6, Math.sin(a) * (1.4 + u * 3.6)], k: col ? 2 : 4, c: col || pick(CONF), s0: col ? .34 : .1, s1: col ? 0 : .1, life: 1.1 + Math.random() * .7, gr: 9, dr: .7, w: rr(-9, 9), fl: 1 }); } }
const puff = (p, n = 8, c = [.92, .9, .86], s = 1) => { for (let k = 0; k < n; k++) { const a = Math.random() * TAU; PT.add({ p: [p[0] + Math.cos(a) * .3 * s, p[1] + .1, p[2] + Math.sin(a) * .3 * s], v: [Math.cos(a) * 1.8 * s, rr(.3, 1), Math.sin(a) * 1.8 * s], k: 0, c, a: .5, s0: .18 * s, s1: .75 * s, life: .65 }); } };
function starsUp(n, p) { S.stars += n; save(); hud(); pop($('#sterren')); if (p) for (let k = 0; k < Math.min(9, n + 2); k++) PT.add({ p: [p[0] + rr(-.5, .5), p[1] + rr(0, .8), p[2] + rr(-.5, .5)], v: [rr(-.6, .6), rr(1.4, 3), rr(-.6, .6)], k: 2, c: [1, .85, .3], s0: .34, s1: .05, life: 1.1, w: 3 }); }
function hud() { $('#sterN').textContent = S.stars; $('#stempelN').textContent = S.secrets.length + '/' + WORLDS.length; $('#kofferN').textContent = S.sheep.length + '/15'; $('#paspoortN').textContent = S.fish.length + '/' + ALB.length; }
let mcK = '';
// where should you go next? First the free planets, then the rest
const goalZ = () => WORLDS.find(w => paidOK(w) && !S.visited[w.id]) || WORLDS.find(w => paidOK(w) && curQ(w.id)) || null, hereP = () => MODE === 'ship' ? SHIP.p : mePos(), farTo = w => Math.round(Math.max(0, V.dist(w.sp, SHIP.p) - w.sr) * 10); // in space every metre counts for ten
function missionCard() {
  if (MODE !== 'roam' && MODE !== 'ship') { missie.hidden = true; return; } missie.hidden = false; let ik, t, x;
  if (MODE === 'ship') { const g = goalZ(); ik = '🧭'; t = g ? `${g.em} ${TRX(g.name)}` : 'Space'; x = g ? `Next stop · ${farTo(g)} km` : `Find the lost space sheep! (${S.sheep.length}/15)`; if (SHIP.auto && SHIP.auto.to) { const w = wOf(SHIP.auto.to); t = `${w.em} ${TRX(w.name)}`; x = `Autopilot · ${farTo(w)} km`; } }
  else { const w = wOf(W.id), q = curQ(), st = qs(W.id); if (!paidOK(w)) { ik = '👀'; t = w.name; x = 'Have a look around! The missions open with the whole galaxy.'; }
    else if (RACE) { ik = '🏁'; t = 'The Grand Rainbow Race'; x = `${RACE.n}/${RACE.need} ⭐ · ⏱ ${Math.ceil(RACE.t)}`; }
    else if (q) { ik = st.on ? q.icon : '💬'; t = st.on ? q.title : w.npc.name; x = st.on ? q.text(Math.min(st.n, q.need)) : `${w.npc.name} has a mission for you!`; }
    else { ik = '🏆'; t = `${w.name}: all done!`; x = !S.secrets.includes(W.id) ? 'Can you find the secret golden sticker?' : 'You found everything here. Time to fly on!'; } }
  const k = ik + t + x; if (k === mcK) return; mcK = k; $('#mIk').textContent = ik; $('#mTitel').textContent = t; $('#mTekst').textContent = x;
}
/* ---------- missions of the friends ---------- */
function questEv(e, n = 1) { if (!W) return; const q = curQ(), st = qs(W.id); if (!q || !st.on || q.ev !== e) return; st.n = q.big ? Math.max(st.n, n) : st.n + n; save(); missionCard(); pop(missie); if (st.n >= q.need) questReady(q); }
// everything found or done: first one little question, then the reward
function questReady(q) { const st = qs(W.id), id = W.id; if (QBUSY) return; QBUSY = 1; const go = () => { if (!W || W.id !== id) { QBUSY = 0; return; } if (MODE !== 'roam' || PL.ride || anyOpen() || QZ) { setTimeout(go, 500); return; } if (q.ask) ask(q.ask(), () => questDone(q, id), { who: 'npc' }); else questDone(q, id); }; setTimeout(go, q.ask ? 1200 : 900); }
function questDone(q, id) { const st = qs(id), w = wOf(id); QBUSY = 0; if (!st.d.includes(q.k)) st.d.push(q.k); st.i = st.d.length; st.n = 0; st.on = 0; st.got = []; const n = doneIn(id), plus = 5 + n; save(); SND.win(); banner('Mission complete!', `+${plus} ⭐`); starsUp(plus, mePos()); burst(add(mePos(), [0, 1.4, 0]), 34); PL.happy = 2.4; checkPilots(); if (NETS) NETS.kamer.stuur({ t: 'done', id: ME.id, title: q.title }); hud();
  if (W && W.id === id) { questItems(); setTimeout(() => { if (W && W.id === id && MODE === 'roam') say(curQ() ? pick(['Thank you!! I have another mission for you...', 'You are the best pilot ever! Come and talk to me again!']) : 'You did ALL my missions! You\'re a superstar!', 'npc', 4); }, 1900); } missionCard(); }

/* ---------- a question with big buttons. o: { who, title, done(right) } ---------- */
let QZ = null; const quizEl = $('#quiz');
function ask(Q, done, o = {}) {
  const box = $('#antw'), num = Q.a !== undefined, st = Q.step || 1; let L; if (num) { const s = new Set([Q.a]); let k = 0; while (s.size < 4 && k++ < 60) { const v = Q.a + pick([-3, -2, -1, 1, 2, 3]) * st; if (v >= 0) s.add(v); } for (let j = 1; s.size < 4; j++) s.add(Q.a + j * st); L = [...s].sort((a, b) => a - b).map(v => [String(v), v === Q.a]); } else L = shuffleA([[Q.right, true], ...Q.wrong.map(w => [w, false])]); if (num && Q.fmt) L = L.map(([v, ok]) => [Q.fmt(+v), ok]);
  QZ = { t: 0, tries: 0 }; PL.vel = [0, 0]; stickEnd(); $('#qTitel').textContent = o.title || (o.who === 'npc' && W && wOf(W.id) ? wOf(W.id).npc.name : 'Question'); $('#qTeller').innerHTML = ''; const v = $('#vraag'); v.textContent = Q.q; v.classList.toggle('lang', String(TRX(Q.q)).length > 60); box.innerHTML = '';
  for (const [t, ok] of L) { const b = document.createElement('button'); b.textContent = t; { const n = String(TRX(t)).length; if (n > 22) b.className = 'mini'; else if (n > 11) b.className = 'klein'; }
    b.onclick = () => { if (!QZ || QZ.ok) return; if (!ok) { QZ.tries++; b.classList.add('fout'); b.disabled = true; SND.bad(); return; } QZ.ok = 1; b.classList.add('goed'); SND.good(); const tr = QZ.tries; setTimeout(() => { quizEl.hidden = true; QZ = null; done(tr === 0, tr); }, 750); }; box.append(b); }
  quizEl.hidden = false; landB.hidden = true; SND.pop(); return QZ;
}
const askStop = () => { quizEl.hidden = true; QZ = null; };

/* ---------- new pilots ---------- */
const NEEDTXT = { visits: 'Visit {n} planets', missions: 'Finish {n} missions', sheep: 'Rescue {n} space sheep', stickers: 'Find {n} golden stickers', days: 'Play on {n} different days' };
const needHave = k => k === 'visits' ? visitedN() : k === 'missions' ? doneCount() : k === 'sheep' ? S.sheep.length : k === 'stickers' ? S.secrets.length : S.days.length, pilotOpen = d => !d.need || S.pilots.includes(d.id) || Object.entries(d.need).every(([k, n]) => needHave(k) >= n);
function checkPilots() { for (const d of PILOTS) if (!S.pilots.includes(d.id) && pilotOpen(d)) { S.pilots.push(d.id); save(); setTimeout(() => { banner('New pilot unlocked! 🎉', `${d.name} — pick them in the wardrobe`); SND.win(); }, 3200); } }

/* ---------- controls: the joystick appears wherever you touch the game ---------- */
const input = { x: 0, y: 0, hold: false, down: false, keys: {}, jumpHit: false };
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), duikB = $('#duik'), landB = $('#land');
let stickId = null, stickOK = false, sox = 0, soy = 0;
cv.addEventListener('pointerdown', e => { if (!stickOK || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY; stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
cv.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, stickEnd);
function stick(e) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { e.preventDefault(); input.hold = true; input.jumpHit = true; turbo.classList.add('aan'); try { turbo.setPointerCapture(e.pointerId); } catch (er) {} }); const tEnd = () => { input.hold = false; turbo.classList.remove('aan'); }; for (const n of ['pointerup', 'pointercancel']) turbo.addEventListener(n, tEnd);
duikB.addEventListener('pointerdown', e => { e.preventDefault(); input.down = true; duikB.classList.add('aan'); try { duikB.setPointerCapture(e.pointerId); } catch (er) {} }); const dEnd = () => { input.down = false; duikB.classList.remove('aan'); }; for (const n of ['pointerup', 'pointercancel']) duikB.addEventListener(n, dEnd);
addEventListener('keydown', e => { if (!input.keys[e.code]) { if (e.code === 'Space') input.jumpHit = true; } input.keys[e.code] = true; if (/^(Space|Arrow)/.test(e.code) && e.target === document.body) e.preventDefault(); if ((e.code === 'KeyE' || e.code === 'Enter') && !landB.hidden && !anyOpen() && e.target.tagName !== 'INPUT') { e.preventDefault(); landB.click(); } });
addEventListener('keyup', e => { input.keys[e.code] = false; }); addEventListener('blur', () => { input.keys = {}; tEnd(); dEnd(); });
// in the rocket the arrow down of the keyboard goes down, just like the button with the arrow. On a planet it walks back; S always goes back
const diveKey = () => !!input.keys.ArrowDown && !duikB.hidden && MODE !== 'roam';
function stickXY() { const k = input.keys, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown && !diveKey() || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
const holding = () => input.hold || !!input.keys.Space, diving = () => input.down || !!input.keys.ShiftLeft || !!input.keys.ShiftRight || !!input.keys.KeyC || diveKey();
// which buttons are there? A mini game chooses its own (o: { stick, jump: label, down })
function controls(o = {}) { stickOK = !!o.stick; if (!stickOK && stickId !== null) stickEnd(); turbo.hidden = !o.jump; if (o.jump) { turbo.textContent = o.jump; turbo.setAttribute('aria-label', o.jump); } turbo.classList.toggle('pijl', o.jump === '⬆'); duikB.hidden = !o.down; if (!o.down) dEnd(); landB.hidden = true; input.jumpHit = false; }
const roamControls = () => controls({ stick: 1, jump: '⬆', down: MODE === 'ship' });
