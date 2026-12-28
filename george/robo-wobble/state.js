'use strict';
/* Robo Wobble: saved progress, the little texts on the screen, and the controls. */

/* ---------- saved progress ---------- */
const KEY = 'robowobble-v1';
const S = Object.assign({ nuts: 0, lv: {}, roam: {}, paint: 'orange', head: 'toaster', owned: ['orange', 'toaster'], unlocked: false, dog: false, sound: true, world: 'junk', intro: false, best: {},
  feet: 'sponge', back: 'none', pet: 'dusty', trail: 'none', gears: [], infos: [], q: {}, seen: [], score: {}, music: true, days: [], maker: [], speed: 1 }, SAVED); // new since 1.2: the second line
for (const [k, L] of [['paint', PAINTS], ['head', HEADS], ['feet', FEET], ['back', BACKS], ['pet', PETS], ['trail', TRAILS]]) if (!L.some(x => x.id === S[k])) S[k] = k === 'pet' ? 'dusty' : L[0].id;
if (!WORLDS.some(w => w.id === S.world)) S.world = 'junk';
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }; if (!S.days.includes(dayKey())) S.days.push(dayKey());
let saveT = 0; const save = () => { saveT = .4; }, reallySave = () => { saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); addEventListener('pagehide', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const APPV = IN_APP || /[?&]app=1/.test(location.search); if (!APPV) S.unlocked = true; // on leerpret.be everything is free; in the app worlds 4 to 10 are a one-time purchase (?app=1 shows the app version)
const TRX = t => window.TR ? window.TR(t) : t, wOf = id => WORLDS.find(w => w.id === id), worldIdx = id => WORLDS.findIndex(w => w.id === id);
const stars = (w, i) => i > 8 ? (S.mk && S.mk.L[i - 9] || {}).st || 0 : ((S.lv[w] || [])[i] || 0), solved = w => (S.lv[w] || []).filter(v => v > 0).length, totalStars = () => Object.values(S.lv).reduce((a, r) => a + r.reduce((b, v) => b + (v || 0), 0), 0), worldStars = w => (S.lv[w] || []).reduce((a, v) => a + (v || 0), 0);
const paidOK = w => (typeof w === 'string' ? wOf(w) : w).free || S.unlocked, worldOpen = i => i === 0 || solved(WORLDS[i - 1].id) >= 3;
const padOpen = Q => Q.own || paidOK(W.id) && (Q.i === 0 || stars(W.id, Q.i - 1) > 0), nextPad = () => W.pads.find(Q => !stars(W.id, Q.i)) || null;
const qs = id => (S.q[id] = S.q[id] || { i: 0, n: 0, on: 0, got: [] }), curQ = () => W ? wOf(W.id).quests[qs(W.id).i] || null : null, questsDone = () => WORLDS.reduce((a, w) => a + Math.min((S.q[w.id] || { i: 0 }).i, 3), 0);
const myLook = () => ({ paint: S.paint, head: S.head, feet: S.feet, back: S.back }), rankOf = n => RANKS.reduce((r, x) => n >= x[0] ? x : r, RANKS[0]);

/* ---------- state ---------- */
let time = 0, MODE = 'title', shake = 0, paused = false, peekT = 0, PZ = null, RUN = null, MINI = null, camYaw = Math.PI, camE = [0, 6, 12], camA = [0, 1, 0], use = null;
const WOB = new Wobble();
const PL = { x: 0, z: 0, y: 0, vy: 0, yaw: 0, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, anim: 'idle', toast: 0, ride: null, fuel: 1, dizzy: 0, happy: 0, spin: 0, bub: 0, idle: 0, s: 1 };
const mePos = () => [PL.x, PL.y, PL.z];

/* ---------- speech, tips, counters ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
let sayT = 0, sayWho = null, sayAt = null, hintT = 0, npcT = 0;
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
// who: 'me', 'npc' (the friend of this world) or a place [x, y, z]
function say(txt, who = 'me', dur = 3) { melding.hidden = true; hintT = 0; praat.textContent = txt; praat.hidden = false; pop(praat); sayT = Math.max(dur, Math.min(7, String(TRX(txt)).length * .055)); sayWho = Array.isArray(who) ? 'at' : who; sayAt = Array.isArray(who) ? who : null; if (who === 'npc') { npcT = Math.min(sayT, 3); SND.robo(1); } else if (who === 'me') SND.robo(); }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = Math.max(dur, Math.min(7, String(TRX(txt)).length * .05)); }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function burst(p, n = 22, col = null) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random(); PT.add({ p, v: [Math.cos(a) * (1.4 + u * 3.6), 3 + Math.random() * 4.6, Math.sin(a) * (1.4 + u * 3.6)], k: col ? 2 : 4, c: col || pick(CONF), s0: col ? .34 : .1, s1: col ? 0 : .1, life: 1.1 + Math.random() * .7, gr: 9, dr: .7, w: rr(-9, 9), fl: 1 }); } }
const puff = (p, n = 8, c = [.92, .9, .86], s = 1) => { for (let k = 0; k < n; k++) { const a = Math.random() * TAU; PT.add({ p: [p[0] + Math.cos(a) * .3 * s, p[1] + .1, p[2] + Math.sin(a) * .3 * s], v: [Math.cos(a) * 1.8 * s, rr(.3, 1), Math.sin(a) * 1.8 * s], k: 0, c, a: .5, s0: .18 * s, s1: .75 * s, life: .65 }); } };
function nutsUp(n, p) { S.nuts += n; save(); hud(); pop($('#moeren')); if (p) for (let k = 0; k < Math.min(9, n + 2); k++) PT.add({ p: [p[0] + rr(-.5, .5), p[1] + rr(0, .8), p[2] + rr(-.5, .5)], v: [rr(-.6, .6), rr(1.4, 3), rr(-.6, .6)], k: 2, c: [1, .85, .3], s0: .34, s1: .05, life: 1.1, w: 3 }); }
function hud() { $('#nutN').textContent = S.nuts; $('#sterN').textContent = totalStars(); $('#gearN').textContent = S.gears.length + '/10'; $('#boekN').textContent = S.infos.length; }
let mcK = '';
function missionCard() {
  if (MODE !== 'roam') { missie.hidden = true; return; } missie.hidden = false; const w = wOf(W.id), Q = nextPad(), q = curQ(), st = qs(W.id); let ik = '🧩', t, x;
  if (!paidOK(w)) { ik = '👀'; t = w.name; x = 'Have a look around! The puzzles open with the full game.'; }
  else if (Q) { t = `Puzzle ${Q.i + 1}/5 · ${LEVELS[W.id][Q.i].name}`; x = q ? st.on ? `${q.icon} ${q.title}: ${Math.min(st.n, q.need)}/${q.need}` : `💬 ${w.npc.name} has a job for you!` : 'Walk to the board with the yellow arrow'; }
  else { ik = '🏆'; t = `${w.name} complete!`; x = q ? st.on ? `${q.icon} ${q.title}: ${Math.min(st.n, q.need)}/${q.need}` : `💬 ${w.npc.name} has a job for you!` : worldStars(W.id) < 15 ? 'Get 3 stars everywhere, or jump into the 🌀 portal' : 'Jump into the 🌀 portal to the next world!'; }
  const k = ik + t + x; if (k === mcK) return; mcK = k; $('#mIk').textContent = ik; $('#mTitel').textContent = t; $('#mTekst').textContent = x;
}
/* ---------- jobs of the friends ---------- */
function questEv(ev, n = 1) { if (!W) return; const q = curQ(), st = qs(W.id); if (!q || !st.on || q.ev !== ev) return; st.n = q.big ? Math.max(st.n, n) : st.n + n; save(); missionCard(); pop(missie); if (st.n >= q.need) questDone(q); }
function questDone(q) { const st = qs(W.id), id = W.id, w = wOf(id); if (st.busy) return; st.busy = 1; setTimeout(() => { st.busy = 0; st.i++; st.n = 0; st.on = 0; st.got = []; save(); SND.win(); banner('Job done! 🎉', `+${10 + st.i * 5} 🔩`); nutsUp(10 + st.i * 5, mePos()); burst(add(mePos(), [0, 1, 0]), 30); PL.happy = 2.2; if (W && W.id === id) { questItems(); setTimeout(() => { if (W && W.id === id && MODE === 'roam') say(curQ() ? pick(['Thank you!! I have another job for you…', 'You are the best robot ever! Come and talk to me again!']) : 'You did ALL my jobs! You are a superstar!', 'npc', 4); }, 1800); } missionCard(); }, 900); }

/* ---------- controls: the joystick appears wherever you touch the game ---------- */
const input = { x: 0, y: 0, hold: false, keys: {}, jumpHit: false };
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), landB = $('#land');
let stickId = null, stickOK = false, sox = 0, soy = 0;
cv.addEventListener('pointerdown', e => { if (!stickOK || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY; stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
cv.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, stickEnd);
function stick(e) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { input.hold = true; input.jumpHit = true; turbo.classList.add('aan'); try { turbo.setPointerCapture(e.pointerId); } catch (er) {} }); const tEnd = () => { input.hold = false; turbo.classList.remove('aan'); }; for (const n of ['pointerup', 'pointercancel']) turbo.addEventListener(n, tEnd);
addEventListener('keydown', e => { if (!input.keys[e.code]) { if (e.code === 'Space') input.jumpHit = true; } input.keys[e.code] = true; if (/^(Space|Arrow)/.test(e.code) && e.target === document.body) e.preventDefault(); if ((e.code === 'KeyE' || e.code === 'Enter') && !landB.hidden && !anyOpen() && e.target.tagName !== 'INPUT') { e.preventDefault(); landB.click(); } });
addEventListener('keyup', e => { input.keys[e.code] = false; }); addEventListener('blur', () => { input.keys = {}; tEnd(); });
function stickXY() { const k = input.keys, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
const holding = () => input.hold || !!input.keys.Space;
// which buttons are there? roam: stick and jump. A mini game chooses its own (o: { stick, jump: label })
function controls(o = {}) { stickOK = !!o.stick; if (!stickOK && stickId !== null) stickEnd(); turbo.hidden = !o.jump; if (o.jump) { turbo.textContent = o.jump; turbo.setAttribute('aria-label', o.jump); } landB.hidden = true; input.jumpHit = false; }
const roamControls = () => controls({ stick: 1, jump: S.back === 'jet' ? 'JUMP 🔥' : 'JUMP' });
