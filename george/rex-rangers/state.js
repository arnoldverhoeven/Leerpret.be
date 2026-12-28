'use strict';
/* Rex Rangers: saved progress, the little texts on the screen, and the controls. */

/* ---------- saved progress ---------- */
const KEY = 'rexrangers-v1';
const S = Object.assign({ stars: 0, sheep: [], fuel: 100, visited: {}, quest: {}, secrets: [], unlocked: false, hat: null, paint: null, owned: [], best: {}, diver: 'george', shirt: null, divers: ['george'], days: [], chests: [], photos: [],
  digs: [], babies: [], baby: null, fed: {}, rides: {}, done: {}, music: true, sound: true, wx: 'auto' }, SAVED); // new since 1.2: the last line
{ const P = new Set(ZONES.flatMap(Z => Z.photos.map(p => p.id))); S.photos = [...new Set(S.photos)].filter(i => P.has(i)); S.sheep = S.sheep.filter(i => i < 14); S.chests = S.chests.filter(i => i < 12); S.secrets = S.secrets.filter(i => P.has(i + ':0')); } // progress of an older version
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
if (!S.days.includes(dayKey())) S.days.push(dayKey());
S.visited.camp = 1; if (!DIVERS.some(d => d.id === S.diver)) S.diver = 'george'; if (S.hat && !HATS.includes(S.hat)) S.hat = null;
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); addEventListener('pagehide', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const APPV = IN_APP || /[?&]app=1/.test(location.search); if (!APPV) S.unlocked = true; // on leerpret.be everything is free; in the app the wildest places are a one-time purchase (?app=1 shows the app version)
const open_ = Z => Z.free || S.unlocked, TRX = t => window.TR ? window.TR(t) : t;
const qs = Z => (S.quest[Z.id] = S.quest[Z.id] || { i: 0, got: [] }), curQ = Z => Z.quests[qs(Z).i] || null;
function syncItems(Z) { const st = qs(Z), q = curQ(Z); if (!q) return; q.items.forEach((it, i) => { it.got = st.got.includes(i); }); }
ZONES.forEach(syncItems);
const sheepTotal = 14, AIR_SEC = 240; S.fuel = Math.max(S.fuel, 40); // a full balloon flies for 4 minutes
const myLook = () => diverLook(S.diver, S.shirt), myHat = () => S.hat;

/* ---------- state ---------- */
let time = 0, MODE = 'title', ZH = null, lastZ = null, shake = 0, paused = false, RACE = null, TR_ = null, peekT = 0;
const PLY = { x: 0, z: 0, y: 0, vy: 0, yaw: 0, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, ride: null, mount: null, launch: 0, anim: 'sta', swim: false, glide: 0 };
const SUB = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, speed: 0, vy: 0, push: [0, 0, 0], call: false };
let act = { who: null, t: -1 }, camYaw = Math.PI, bonkCD = 0, warnCD = 0, hotCD = 0, boosting = false, dizzy = 0, idleT = 0, kidSpin = 0, use = null, airWarn = 100, hudT = 0;
const mePos = () => [PLY.x, PLY.y, PLY.z], mePosAny = () => MODE === 'sub' || MODE === 'enter' ? SUB.pos : mePos();
const goal = () => ZH && open_(ZH) && curQ(ZH) ? ZH : ZONES.find(Z => Z.free && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && curQ(Z)) || null;
const doneCount = () => ZONES.reduce((a, Z) => a + Math.min((S.quest[Z.id] || { i: 0 }).i, Z.quests.length), 0), TOTAL_M = ZONES.reduce((a, Z) => a + Z.quests.length, 0);
const nameOf = Z => Z.id === 'camp' ? 'Professor Pip' : CH[Z.who].name.split(' ')[0], anA = t => (/^[AEIOU]/i.test(t) ? 'an ' : 'a ') + t;

/* ---------- speech, tips, counters ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
let sayT = 0, sayWho = null, sayAt = null, hintT = 0;
// who: 'me', the id of a friend, or 'npc' (then at_ is the place of the bubble)
function say(txt, who, dur = 3, at_ = null) { melding.hidden = true; hintT = 0; praat.textContent = txt; praat.hidden = false; pop(praat); sayT = Math.max(dur, Math.min(7, String(TRX(txt)).length * .055)); sayWho = who; sayAt = at_; if (who && who !== 'me' && who !== 'npc') chat(who, Math.min(sayT, 2.6)); }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = Math.max(dur, Math.min(7, String(TRX(txt)).length * .05)); }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function burst(p, n = 22, col = null) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random(); PT.add({ p, v: [Math.cos(a) * (1.4 + u * 3.6), 3 + Math.random() * 4.6, Math.sin(a) * (1.4 + u * 3.6)], k: col ? 2 : 4, c: col || pick(CONF), s0: col ? .34 : .1, s1: col ? 0 : .1, life: 1.1 + Math.random() * .7, gr: 9, dr: .7, w: rr(-9, 9), fl: 1 }); } }
function starsUp(n, p) { S.stars += n; save(); hud(); pop($('#sterren')); if (p) for (let k = 0; k < Math.min(9, n + 2); k++) PT.add({ p: [p[0] + rr(-.5, .5), p[1] + rr(0, .8), p[2] + rr(-.5, .5)], v: [rr(-.6, .6), rr(1.4, 3), rr(-.6, .6)], k: 2, c: [1, .85, .3], s0: .34, s1: .05, life: 1.1, w: 3 }); }
function hud() {
  if (MODE !== 'walk') $('#roepB').hidden = true;
  document.body.classList.toggle('sub', MODE === 'sub'); $('#brandstof').hidden = MODE !== 'sub'; $('#tank i').style.width = S.fuel + '%'; $('#brandstof').classList.toggle('laag', S.fuel < 12 && MODE === 'sub'); const sec = Math.ceil(S.fuel * AIR_SEC / 100); $('#luchtT').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; $('#qTank i').style.width = S.fuel + '%';
  $('#sterN').textContent = S.stars; $('#schaapN').textContent = S.sheep.length + '/' + sheepTotal; $('#botN').textContent = S.digs.length + '/' + DIGS.length; $('#paspoortN').textContent = Object.keys(S.visited).length + '/' + ZONES.length;
}
const progress = (Z, q) => q.type === 'race' ? (RACE ? RACE.got : 0) : qs(Z).got.length, ready = (Z, q) => (q.type === 'collect' || q.type === 'find' || q.type === 'compass') && qs(Z).got.length >= q.need;
let mcK = '';
function missionCard() {
  if (MODE === 'title' || MODE === 'scope') { missie.hidden = true; return; } const Z = ZH; missie.hidden = false; const set = (ik, t, x) => { const k = ik + t + x; if (k === mcK) return; mcK = k; $('#mIk').textContent = ik; $('#mTitel').textContent = t; $('#mTekst').textContent = x; };
  if (!Z) { const g = goal(), here = mePosAny(); if (g) { const k = dir8(bearing(here, at(g.c[0], g.c[1]))); set('🧭', 'Explore Dino Islands', `Next stop: ${ZEM[g.id]} ${g.name} · go ${DIR8[k]} ${DIRARROW[k]} · ${Math.round(d2(here, at(g.c[0], g.c[1])) / 10) * 10} m`); } else set('🧭', 'Explore Dino Islands', 'Rescue lost eggs, open fossil crates and fly through golden rings!'); return; }
  if (!open_(Z)) return set('🔒', 'Just peeking', `Missions in ${Z.name} open with the full game`);
  const q = curQ(Z); if (!q) return set('🏆', `${Z.name}: all done!`, S.secrets.includes(Z.id) ? 'You found everything here. Off to a new place!' : 'Can you find the hidden golden ammonite?');
  set(q.icon, `Mission ${q.qi + 1}/${Z.quests.length} · ${q.title}`, ready(Z, q) ? `Go back to ${nameOf(Z)}! 💬` : q.text(progress(Z, q)));
}

/* ---------- controls: the joystick appears wherever you touch the game ---------- */
const input = { x: 0, y: 0, boost: false, keys: {}, jumpHit: false, powHit: false };
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), kracht = $('#kracht'), landB = $('#land');
let stickId = null, stickOK = false, sox = 0, soy = 0;
cv.addEventListener('pointerdown', e => { if (!stickOK || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY; stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
cv.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, stickEnd);
function stick(e) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { input.boost = true; input.jumpHit = true; turbo.classList.add('aan'); try { turbo.setPointerCapture(e.pointerId); } catch (er) {} }); const tEnd = () => { input.boost = false; turbo.classList.remove('aan'); }; for (const n of ['pointerup', 'pointercancel']) turbo.addEventListener(n, tEnd);
kracht.addEventListener('pointerdown', () => { input.powHit = true; });
addEventListener('keydown', e => { if (!input.keys[e.code]) { if (e.code === 'Space') input.jumpHit = true; if (e.code === 'KeyF' || e.code === 'KeyQ') input.powHit = true; } input.keys[e.code] = true; if (/^(Space|Arrow)/.test(e.code) && e.target === document.body) e.preventDefault(); if ((e.code === 'KeyE' || e.code === 'Enter') && !landB.hidden && !anyOpen() && $('#quiz').hidden && e.target.tagName !== 'INPUT') landB.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; }); addEventListener('blur', () => { input.keys = {}; tEnd(); });
function stickXY() { const k = input.keys, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
const holding = () => input.boost || input.keys.Space || input.keys.ShiftLeft || input.keys.ShiftRight;
function controls(mode) { const sub = mode === 'sub', walk = mode === 'walk', sc = mode === 'scope'; stickOK = sub || walk || sc; turbo.hidden = !(sub || walk); if (!stickOK && stickId !== null) stickEnd(); turbo.textContent = walk ? (PLY.mount && PLY.mount.def.fly ? 'FLAP' : 'JUMP') : '🔥 UP'; turbo.classList.toggle('spring', walk); turbo.setAttribute('aria-label', walk ? 'Jump' : 'Heat the balloon to go up'); if (!sub && !walk && !sc) landB.hidden = true; kracht.hidden = !(walk && PLY.mount && PLY.mount.def.pow); input.jumpHit = input.powHit = false; }
