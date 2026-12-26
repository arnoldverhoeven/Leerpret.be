'use strict';
/* Rex Rangers: Educational Game — explore Dino Islands as a junior dino ranger: dig up fossils, rescue eggs, ride a long-neck,
   race raptors and learn about dinosaurs, maths and the compass. Everything the player sees is in English. */

/* ---------- saved progress ---------- */
const KEY = 'rexrangers-v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || {};
S = Object.assign({ stars: 0, sheep: [], fuel: 100, visited: {}, quest: {}, secrets: [], unlocked: false, hat: null, paint: null, owned: [], best: {}, diver: 'george', shirt: null, divers: ['george'], days: [], chests: [], photos: [] }, S);
{ const d = new Date(), key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!S.days.includes(key)) S.days.push(key); }
S.visited.camp = 1;
if (!DIVERS.some(d => d.id === S.diver)) S.diver = 'george';
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (!IN_APP && !/[?&]app=1/.test(location.search)) S.unlocked = true; // on leerpret.be everything is free; in the app the wildest places are a one-time purchase (?app=1 shows the app version)
const open_ = Z => Z.free || S.unlocked;
const qs = Z => (S.quest[Z.id] = S.quest[Z.id] || { i: 0, got: [] });
const curQ = Z => Z.quests[qs(Z).i] || null;
function syncItems(Z) { const st = qs(Z), q = curQ(Z); if (!q) return; q.items.forEach((it, i) => { it.got = st.got.includes(i); }); }
ZONES.forEach(syncItems);
const sheepTotal = SHEEP.length;
const AIR_SEC = 240; // a full balloon flies for 4 minutes
S.fuel = Math.max(S.fuel, 40);
let airWarn = 100, hudT = 0;
const myLook = () => diverLook(S.diver, S.shirt);

/* ---------- sound (tiny synth, no files) ---------- */
let AC = null;
function tone(f0, f1, dur, type = 'sine', vol = .15, delay = 0, vib = 0) {
  if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .05);
}
const SND = {
  star() { tone(880, 1320, .12, 'sine', .12); tone(1320, 1760, .15, 'sine', .1, .07); },
  pick() { tone(660, 990, .1, 'triangle', .14); tone(990, 1480, .14, 'sine', .1, .06); },
  bonk() { tone(320, 70, .25, 'triangle', .25); },
  baa() { tone(600, 1100, .12, 'sine', .1); tone(800, 1500, .14, 'sine', .08, .1); },
  good() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .13, i * .08)); },
  bad() { tone(200, 150, .25, 'square', .06); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, .2, 'triangle', .14, i * .1)); },
  moo() { tone(150, 105, .9, 'sawtooth', .08, 0, 5); },
  boing() { tone(180, 620, .35, 'sine', .18, 0, 14); },
  disco() { [392, 523, 659, 523, 784].forEach((f, i) => tone(f, f, .12, 'square', .05, i * .1)); },
  burp() { tone(95, 60, .5, 'sawtooth', .14, 0, 22); },
  hic() { tone(500, 900, .09, 'square', .07); tone(140, 60, .35, 'sawtooth', .06, .08); },
  brr() { tone(300, 280, .6, 'square', .05, 0, 30); },
  roar() { tone(160, 420, .5, 'sawtooth', .1, 0, 18); },
  squeak() { tone(1400, 1900, .08, 'sine', .1); tone(1700, 2200, .08, 'sine', .08, .1); },
  jump() { tone(300, 600, .15, 'sine', .1); },
  hot() { tone(900, 400, .3, 'sawtooth', .06, 0, 20); },
  note(i) { const f = [523, 587, 659, 698, 784, 880, 988, 1046][i % 8]; tone(f, f, .25, 'triangle', .14); },
  land() { tone(300, 120, .6, 'triangle', .12); },
  squawk() { tone(900, 1300, .12, 'square', .07); tone(1100, 700, .15, 'square', .07, .14); tone(900, 1300, .12, 'square', .06, .4); },
  wind() { for (let i = 0; i < 6; i++) tone(2000, 1800, .03, 'square', .05, i * .07); tone(300, 900, .3, 'sine', .1, .45, 12); },
  whale() { tone(220, 330, .9, 'sine', .15, 0, 3); tone(330, 180, .8, 'sine', .1, .5); },
  toot() { tone(392, 392, .25, 'square', .07); tone(523, 523, .4, 'square', .07, .28); },
  buy() { tone(523, 1046, .15, 'triangle', .12); tone(784, 1568, .2, 'triangle', .12, .1); },
  lift() { tone(80, 260, 1.2, 'sawtooth', .06); for (let i = 0; i < 6; i++) tone(500 + i * 120, 900 + i * 150, .08, 'sine', .05, .2 + i * .09); },
  puff() { tone(200, 700, .45, 'sine', .16, 0, 6); tone(900, 300, .15, 'triangle', .08, .45); },
  snip() { tone(1800, 1400, .05, 'square', .07); tone(1800, 1400, .05, 'square', .07, .12); },
  achoo() { tone(500, 900, .25, 'triangle', .07); tone(1200, 200, .35, 'sawtooth', .07, .3); for (let i = 0; i < 4; i++) tone(600 + i * 200, 1100 + i * 200, .07, 'sine', .06, .45 + i * .06); },
  gulp() { tone(320, 160, .18, 'sine', .14); tone(260, 120, .2, 'sine', .1, .2); },
  blub() { tone(400, 900, .08, 'sine', .07); }
};
SND.honk = () => { tone(220, 260, .5, 'sawtooth', .09, 0, 5); tone(330, 300, .6, 'square', .05, .45, 4); };
SND.hoot = () => { tone(420, 380, .3, 'sine', .14); tone(400, 340, .45, 'sine', .12, .35); };
SND.stomp = () => { tone(90, 40, .35, 'triangle', .3); };
SND.lava = () => { tone(700, 200, .4, 'sawtooth', .07, 0, 18); };
let hum = null;
function startHum() { if (!AC || hum) return; const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 48; f.type = 'lowpass'; f.frequency.value = 200; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(AC.destination); o.start(); hum = { o, f, g }; }

SND.coo = () => { tone(300, 360, .25, 'sine', .14, 0, 8); tone(320, 260, .35, 'sine', .12, .28, 8); };
SND.crow = () => { tone(500, 900, .15, 'sawtooth', .07); tone(900, 1300, .2, 'sawtooth', .07, .16); tone(1200, 700, .5, 'sawtooth', .07, .38, 9); };
SND.trumpet = () => { tone(300, 520, .5, 'sawtooth', .1, 0, 6); tone(520, 470, .4, 'sawtooth', .08, .45, 6); };
SND.whoosh = () => { for (let i = 0; i < 5; i++) tone(180 + i * 40, 90, .2, 'sawtooth', .04, i * .05); };
SND.photo = () => { tone(2400, 1800, .05, 'square', .06); tone(900, 600, .12, 'triangle', .08, .06); [784, 988, 1318].forEach((f, i) => tone(f, f, .14, 'triangle', .09, .2 + i * .08)); };
SND.chest = () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.01, .18, 'triangle', .12, i * .07)); tone(200, 90, .3, 'sine', .15); };
SND.ring = () => { tone(500, 1500, .25, 'sine', .1); tone(800, 2000, .2, 'sine', .06, .08); };
SND.swim = () => { tone(300, 650, .12, 'sine', .05); };
SND.hop = () => { tone(260, 520, .15, 'triangle', .1); tone(520, 300, .2, 'sine', .08, .12); };
SND.call = () => { [392, 523, 392, 659].forEach((f, i) => tone(f, f, .14, 'square', .05, i * .12)); };

/* ---------- state ---------- */
const PLY = { x: 0, z: 0, h: 0, vh: 0, yaw: 0, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, ride: null, launch: 0, anim: 'sta' };
const SUB = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, speed: 0, vy: 0, push: [0, 0, 0], call: false };
let MODE = 'title', TR = null; // TR: hop in / hop out animation
let dizzy = 0, idleT = 0, kidSpin = 0;
let time = 0, camE = [14, 60, 30], camA = [0, 4, 0], camU = [0, 1, 0], camYaw = Math.PI, shake = 0, act = { who: null, t: -1 }, bonkCD = 0, warnCD = 0, boosting = false;
let peekT = 0, lastTile = -1, confetti = [], hotCD = 0, npcAct = {}, ZH = null, lastZ = null, swimCD = 0, bubT = 0;
const input = { x: 0, y: 0, boost: false, keys: {}, jumpHit: false };
const goal = () => ZONES.find(Z => Z.free && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && curQ(Z)) || null;
const mePos = () => at(PLY.x, PLY.z, PLY.h);
const subM = () => T(...SUB.pos, 0, SUB.yaw, SUB.roll);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

/* ---------- speech, hints, HUD ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
let sayT = 0, sayWho = null, sayAt = null, hintT = 0;
function say(txt, who, dur = 3, at_ = null) { melding.hidden = true; hintT = 0; praat.textContent = txt; praat.hidden = false; praat.classList.remove('pop'); void praat.offsetWidth; praat.classList.add('pop'); sayT = dur; sayWho = who; sayAt = at_; }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = dur; }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function hud() {
  $('#tank i').style.width = S.fuel + '%'; $('#tank').classList.toggle('laag', S.fuel < 20); $('#brandstof').classList.toggle('laag', S.fuel < 12 && MODE === 'sub');
  const sec = Math.ceil(S.fuel * AIR_SEC / 100); $('#luchtT').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  $('#qTank i').style.width = S.fuel + '%';
  $('#sterN').textContent = S.stars; $('#schaapN').textContent = S.sheep.length + '/' + sheepTotal; $('#stickerN').textContent = S.secrets.length + '/' + ZONES.length;
  $('#kistN').textContent = S.chests.length + '/' + CHESTS.length; $('#paspoortN').textContent = Object.keys(S.visited).length + '/' + ZONES.length;
}
const progress = (Z, q) => q.type === 'tiles' ? (q.step || 0) : q.type === 'race' ? (RACE ? RACE.got : 0) : qs(Z).got.length;
const ready = (Z, q) => (q.type === 'collect' || q.type === 'find' || q.type === 'compass') && qs(Z).got.length >= q.need;
function missionCard() {
  if (MODE === 'title') { missie.hidden = true; return; }
  const Z = ZH; missie.hidden = false;
  if (!Z) { const g = goal(), here = MODE === 'sub' ? SUB.pos : mePos();
    $('#mIk').textContent = '🧭'; $('#mTitel').textContent = 'Explore Dino Islands';
    if (g) { const k = dir8(bearing(here, at(g.c[0], g.c[1]))); $('#mTekst').textContent = `Next stop: ${ZEM[g.id]} ${g.name} · go ${DIR8[k]} ${DIRARROW[k]} · ${Math.round(d2(here, at(g.c[0], g.c[1])))} m`; }
    else $('#mTekst').textContent = 'Rescue lost eggs, open fossil crates and fly through golden rings!'; return; }
  if (!open_(Z)) { $('#mIk').textContent = '🔒'; $('#mTitel').textContent = 'Just peeking'; $('#mTekst').textContent = `Missions in ${Z.name} open with the full game`; return; }
  const q = curQ(Z);
  if (!q) { $('#mIk').textContent = '🏆'; $('#mTitel').textContent = `${Z.name}: all done!`; $('#mTekst').textContent = S.secrets.includes(Z.id) ? 'You found everything here. Off to a new place!' : 'Can you find the hidden golden ammonite?'; return; }
  $('#mIk').textContent = q.icon; $("#mTitel").textContent = `Mission ${q.qi + 1}/${Z.quests.length} · ${q.title}`;
  $('#mTekst').textContent = ready(Z, q) ? `Go back to ${CH[Z.who].name.split(' ')[0]}! 💬` : q.text(progress(Z, q));
}
/* ---------- controls ---------- */
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), landB = $('#land');
let stickId = null, stickOK = false, sox = 0, soy = 0;
const cvsJ = document.querySelector('canvas');
// the joystick appears wherever you touch the game (like in Wacky Isle and Planet Hop)
cvsJ.addEventListener('pointerdown', e => { if (!stickOK || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY;
  stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cvsJ.setPointerCapture(e.pointerId); } catch (er) {} });
cvsJ.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
cvsJ.addEventListener('pointerup', stickEnd); cvsJ.addEventListener('pointercancel', stickEnd);
function stick(e) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { input.boost = true; input.jumpHit = true; turbo.classList.add('aan'); turbo.setPointerCapture(e.pointerId); });
const tEnd = () => { input.boost = false; turbo.classList.remove('aan'); };
turbo.addEventListener('pointerup', tEnd); turbo.addEventListener('pointercancel', tEnd);
addEventListener('keydown', e => { if (!input.keys[e.code] && e.code === 'Space') input.jumpHit = true; input.keys[e.code] = true; if (e.code === 'Space') e.preventDefault();
  if ((e.code === 'KeyE' || e.code === 'Enter') && !landB.hidden) landB.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; tEnd(); });
function stickXY() { const k = input.keys;
  const kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
  return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
const holding = () => input.boost || input.keys.Space || input.keys.ShiftLeft || input.keys.ShiftRight;
function controls(mode) {
  const sub = mode === 'sub', walk = mode === 'walk';
  stickOK = sub || walk; turbo.hidden = !stickOK; if (!stickOK && stickId !== null) stickEnd();
  turbo.textContent = walk ? 'JUMP' : '🔥 UP'; turbo.classList.toggle('spring', walk); turbo.setAttribute('aria-label', walk ? 'Jump' : 'Heat the balloon to go up');
  if (!sub && !walk) landB.hidden = true;
}

/* ---------- swimming around as a diver ---------- */
let use = null, RACE = null, kidHop = -1;
const npcName = Z => DINO[Z.id].animal;
function walk(dt) {
  const Z = ZH;
  if (PLY.ride) rideStep(Z, dt); else {
    const [sx, sy] = PLY.frozen ? [0, 0] : stickXY();
    const cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], cr = [-Math.cos(camYaw), 0, Math.sin(camYaw)];
    let mx = cf[0] * -sy + cr[0] * sx, mz = cf[2] * -sy + cr[2] * sx; const m = Math.min(1, Math.hypot(mx, mz));
    if (m > .08) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; PLY.yaw += angDiff(Math.atan2(mx, mz), PLY.yaw) * (1 - Math.exp(-dt * 10)); }
    const spd = S.hat === 'propeller' ? 12 : 10;
    const fr = PLY.launch > 0 ? 0 : PLY.air ? 3 : Z && Z.slippy ? 1.3 : 12;
    PLY.vel[0] = lerp(PLY.vel[0], m > .08 ? mx * spd * m : 0, 1 - Math.exp(-dt * fr)); PLY.vel[1] = lerp(PLY.vel[1], m > .08 ? mz * spd * m : 0, 1 - Math.exp(-dt * fr));
    PLY.launch -= dt;
    PLY.mv = lerp(PLY.mv, Math.min(1, Math.hypot(PLY.vel[0], PLY.vel[1]) / 8), 1 - Math.exp(-dt * 10)); PLY.ph += dt * 11 * PLY.mv;
    const g0 = gh(PLY.x, PLY.z), ox = PLY.x, oz = PLY.z; PLY.x += PLY.vel[0] * dt; PLY.z += PLY.vel[1] * dt;
    // the sea: too deep to walk, so you stop at the beach
    if (gh(PLY.x, PLY.z) < .35) { PLY.x = ox; PLY.z = oz; PLY.vel = [0, 0]; if (warnCD <= 0) { say('Too deep for me! Let\'s take the balloon 🎈', 'me', 2.5); hint('🎈 Tap "Call balloon" to fly over the sea!', 3); warnCD = 6; } }
    const g1 = gh(PLY.x, PLY.z); if (PLY.air) PLY.h += g0 - g1;
    if (m > .08 && mx * cf[0] + mz * cf[2] > -.4) camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 1.6 * m));
    if (input.jumpHit && !PLY.frozen && !PLY.air) { PLY.vh = 8; PLY.air = true; SND.jump(); }
    input.jumpHit = false;
    PLY.vh -= 22 * dt; PLY.h += PLY.vh * dt;
    if (PLY.h <= 0) { PLY.h = 0; if (PLY.vh < -6 && PLY.air) shake = Math.min(.12, -PLY.vh * .01); PLY.vh = 0; PLY.air = false; PLY.launch = 0; }
  }
  const pos = mePos();
  if (Z) {
    for (const b of Z.bounce) if (!PLY.ride && PLY.h < .9 && PLY.vh <= 0 && Math.hypot(PLY.x - b.x, PLY.z - b.z) < b.r) { PLY.vh = b.pow * .72; PLY.air = true; b.t = 0; SND.boing();
      if (bonkCD <= 0) { bonkCD = 1.5; say(pick(['Boing!', 'Kangaroo jump!', 'Wheee!', 'Hop hop hop!']), 'me', 1.4); } }
    if (PLY.h < 3.5 && !PLY.ride) { const solids = [...Z.solids, { c: Z.homePos, r: (CH[Z.who].rad || 1.4) * 1.1 }];
      if (Z.train) for (let k = 0; k < (Z.cars || 4); k++) { const c = carPos(Z, k), rr = Z.cars === 1 ? 3.2 : 2.3; if (d2(pos, c) < rr) { const a = Math.atan2(PLY.z - c[2], PLY.x - c[0]); PLY.x = c[0] + Math.cos(a) * rr; PLY.z = c[2] + Math.sin(a) * rr; if (bonkCD <= 0) { bonkCD = 2; SND.whale(); say('Whoa! Climb ON Bruno, don\'t get stepped on!', 'me', 2); } } }
      for (const s of solids) { const dx = PLY.x - s.c[0], dz = PLY.z - s.c[2], l = Math.hypot(dx, dz); if (l < s.r + .5 && l > 1e-4) { PLY.x = s.c[0] + dx / l * (s.r + .5); PLY.z = s.c[2] + dz / l * (s.r + .5);
        // running full speed into a tree or a building: BONK! (you can keep walking, you're just a bit dizzy)
        const sp = Math.hypot(PLY.vel[0], PLY.vel[1]), into = -(PLY.vel[0] * dx + PLY.vel[1] * dz) / (l * (sp || 1));
        if (sp > 6.5 && into > .5 && bonkCD <= 0 && s.c !== Z.homePos) { bonkCD = 3; dizzy = 1.8; SND.boing(); shake = .08; PLY.vel = [dx / l * 6, dz / l * 6]; PLY.vh = 4; PLY.air = true;
          say(pick(['BONK! Ouch, who put that there?', 'Oopsie! I didn\'t see that!', 'Ow ow ow... I see stars! ⭐', 'Sorry, Mr. Tree!', 'Note to self: walls are hard.', 'I meant to do that!']), 'me', 2.2); } } } }
    for (const hp of Z.hot) if (!PLY.ride && PLY.h < .3 && Math.hypot(PLY.x - hp.x, PLY.z - hp.z) < hp.r) { PLY.vh = 11; PLY.air = true; SND.lava(); shake = .1; if (hotCD <= 0) { hotCD = 2.5; say(pick(['HOT HOT HOT! 🔥', 'Ouch! Lava is not a trampoline!', 'Yikes, my shoes are smoking!']), 'me', 2); } }
    const q = curQ(Z), canPlay = open_(Z);
    if (canPlay && q && (q.type === 'collect' || q.type === 'find' || q.type === 'compass')) q.items.forEach((it, i) => { if (!it.got && dist(add(pos, [0, .8, 0]), add(it.pos, [0, .8, 0])) < 2.6) pickUp(Z, q, i); });
    if (canPlay && !S.secrets.includes(Z.id) && dist(add(pos, [0, .8, 0]), atG(Z.secret[0], Z.secret[1], 1.6)) < 2.4) { S.secrets.push(Z.id); save(); hud(); checkDivers(); pop($('#stickers')); SND.win(); burst(pos, [0, 1, 0], 30); banner('Golden ammonite! 🐚', `${S.secrets.length} of ${ZONES.length} found`); say('A hidden golden ammonite fossil! Shiny!', 'me', 2.5); }
    if (RACE && RACE.Z === Z) raceStep(Z, pos, dt);
  }
  worldTouch(pos, 0, false);
  use = null; let bd = 3.6; const opts = [];
  if (Z) { opts.push({ c: Z.homePos, label: `💬 Talk to ${CH[Z.who].name.split(' ')[0]}`, go: () => talkResident(Z) });
    opts.push({ c: Z.airPos, label: '🔥 Ranger station', go: () => openFuel(Z) });
    if (Z.train && !PLY.ride && open_(Z)) { const d = d2(pos, carPos(Z, seatK(Z))); if (d < 5.2) opts.push({ c: carPos(Z, seatK(Z)), label: '🦕 Climb on Bruno!', go: () => startRide(Z), r: 5.2 }); }
    const q = curQ(Z); if (open_(Z) && q && q.type === 'visit') q.items.forEach((it, i) => { if (!it.got) opts.push({ c: it.pos, label: `💬 Talk to the ${npcName(Z)}`, go: () => talkNpc(Z, q, i) }); }); }
  if (!SUB.call) opts.push({ c: SUB.pos, label: '🎈 Hop in the balloon', go: hopIn, r: 4.8 });
  for (const o of opts) { const d = dist(pos, o.c); if (d < (o.r || bd)) { bd = d; use = o; } }
  if (use && !PLY.frozen) { landB.hidden = false; landB.textContent = use.label; } else landB.hidden = true;
  $('#roepB').hidden = SUB.call || dist(pos, SUB.pos) < 25 || PLY.ride;
  // stand still for a while and George gets bored and does something silly
  idleT = PLY.mv < .05 && !PLY.frozen && !PLY.ride && !PLY.air && MODE === 'walk' ? idleT + dt : 0;
  if (idleT > 9) { idleT = -3; kidSpin = 1; SND.jump();
    say(pick(['Is it snack time yet? 🍪', 'I wonder if a T-Rex can do a push-up...', 'La la la... *dances*', 'Hello? Anybody? Let\'s go exploring!', 'I could do this all day! ...actually, no.', 'Psst! There\'s a lot more to discover!', 'Watch my moves! 💃', 'Maybe I\'ll take a tiny nap... NO! Adventure!']), 'me', 2.6); }
  if (dizzy > 0) dizzy -= dt; if (kidSpin > 0) kidSpin -= dt / 1.2;
  PLY.anim = PLY.ride ? 'zit' : kidSpin > 0 ? 'juich' : PLY.air && PLY.h > 1 ? 'juich' : PLY.mv > .12 ? 'loop' : use && PLY.mv < .2 ? 'zwaai' : 'sta';
}
function airTick(dt, burn = 1) {
  S.fuel = Math.max(0, S.fuel - dt * 100 / AIR_SEC * burn); save();
  if ((hudT -= dt) <= 0) { hudT = .5; hud(); }
  if (S.fuel < 25 && airWarn >= 25) { SND.bad(); say('The burner is getting low! Let\'s land and fill up 🔥', 'me', 3.5); hint('🔥 Land somewhere and visit a ranger station!', 4.5); }
  if (S.fuel < 8 && airWarn >= 8) { SND.bad(); SND.bad(); say('Hurry! Almost out of hot air!', 'me', 3); }
  airWarn = S.fuel;
}
function rescue() { // out of hot air over the sea: a friendly flock of little pterosaurs tows the balloon to the nearest place
  const Z = ZONES.reduce((m, Y) => d2(SUB.pos, at(Y.c[0], Y.c[1])) < d2(SUB.pos, at(m.c[0], m.c[1])) ? Y : m, ZONES[0]);
  SUB.pos = add(Z.dockPos, [0, 1.2, 0]); SUB.speed = 0; SUB.vy = 0; S.fuel = 30; airWarn = 30; save(); hud(); SND.call();
  banner('Out of hot air! 🔥', `Friendly pterosaurs pulled you to ${Z.name}`); setTimeout(() => say('Phew! Thank you, little pterosaurs! Let\'s fill up the balloon.', 'me', 3.5), 1500);
}
const nearAir = p => { let best = null, bd = 1e9; for (const Z of ZONES) { const d = dist(p, Z.airPos); if (d < bd) { bd = d; best = { pos: Z.airPos, Z }; } } for (const a of AIRS) { const d = dist(p, a.pos); if (d < bd) { bd = d; best = a; } } return best; };
const randDirM = () => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
function burst(at_, n, count = 24) { for (let i = 0; i < count; i++) { const d = V.norm(add(randDirM(), mul(n, 1.2))); confetti.push({ p: [...at_], v: mul(d, 5 + Math.random() * 6), t: 0, c: pick([[1, .85, .2], [1, .4, .7], [.3, .85, 1], [.4, 1, .5]]), n }); } }

/* ---------- things out in the open water ---------- */
function worldTouch(pos, rad, inSub) {
  for (const s of STARS) if (!s.got && dist(pos, s.p) < rad + 2) { s.got = 40; S.stars++; save(); SND.star(); pop($('#sterren')); hud(); }
  for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && dist(pos, s.p) < rad + 3) { s.beam = .001; s.to = inSub; SND.pick(); }
  for (const r of RINGS) if (r.t <= 0 && dist(pos, r.p) < rad + 2.4) { r.t = 25; S.stars += 2; save(); hud(); SND.ring(); burst(r.p, [0, 1, 0], 14); pop($('#sterren')); say(pick(['Whoosh! +2 ⭐', 'Ring dash! +2 ⭐', 'Swoosh! +2 ⭐']), 'me', 1.3); }
  for (const c of CHESTS) if (!S.chests.includes(c.id) && d2(pos, c.p) < rad + 2.4 && pos[1] - c.p[1] < 4) { if (inSub) { if (warnCD <= 0) { hint('🦴 A fossil crate! Land and hop out to open it.', 3); warnCD = 5; } } else openChest(c); }
}
function openChest(c) {
  S.chests.push(c.id); S.stars += 5; save(); hud(); checkDivers(); SND.chest(); burst(add(c.p, [0, 1, 0]), [0, 1, 0], 34); shake = .2;
  banner('Fossil crate! 🦴', `+5 ⭐ · ${S.chests.length} of ${CHESTS.length} crates`); say(pick(['A real fossil!!', 'Ooh, a dino tooth!', 'What a find! To the museum!', 'A fossil fern! Millions of years old!']), 'me', 2.2);
}
function schoolsTick(dt) { for (const g of GULLS) g.ph += dt; for (const c of CLOUDS) c.ph += dt; }
/* ---------- the submarine ---------- */
function drive(dt) { // the hot-air balloon: stick left/right turns, up/down climbs and sinks, the burner button goes up fast
  const [sx, sy] = stickXY(), burner = holding() && S.fuel > 0;
  boosting = burner;
  if (holding() && S.fuel <= 0 && warnCD <= 0) { say('No hot air left! Land and fill up at a 🔥 station.', 'me', 3.5); warnCD = 6; }
  SUB.yaw -= sx * 1.4 * dt; SUB.roll = lerp(SUB.roll, sx * .18, 1 - Math.exp(-dt * 3));
  const want = S.fuel <= 0 ? -3 : burner ? 9 : -sy * 7;
  SUB.vy = lerp(SUB.vy || 0, want, 1 - Math.exp(-dt * 1.8));
  SUB.speed = lerp(SUB.speed, (1 - Math.max(0, sy) * .6) * 20, 1 - Math.exp(-dt * 1.2));
  airTick(dt, burner ? 2.2 : 1);
  const f = fwd(SUB.yaw, 0);
  SUB.pos = add(SUB.pos, mul(add(add(mul(f, SUB.speed), [0, SUB.vy, 0]), SUB.push), dt)); SUB.push = mul(SUB.push, Math.exp(-dt * 2.5));
  const g = Math.max(0, gh(SUB.pos[0], SUB.pos[2])) + 1.2; if (SUB.pos[1] < g) { SUB.pos[1] = g; SUB.vy = Math.max(0, SUB.vy); SUB.speed *= Math.exp(-dt * 3); }
  if (SUB.pos[1] > SURF) { SUB.pos[1] = SURF; SUB.vy = Math.min(0, SUB.vy); if (warnCD <= 0) { say('That\'s as high as we go! The air is too thin up here.', 'me', 2.5); warnCD = 8; } }
  const lim = HALF - 50; for (const k of [0, 2]) if (Math.abs(SUB.pos[k]) > lim) { SUB.pos[k] = Math.sign(SUB.pos[k]) * lim; SUB.yaw += angDiff(Math.atan2(-SUB.pos[0], -SUB.pos[2]), SUB.yaw) * (1 - Math.exp(-dt * 2)); if (warnCD <= 0) { say('That\'s the edge of the map! Turning back...', 'me', 3); warnCD = 8; } }
  for (const Z of ZONES) { if (d2(SUB.pos, at(Z.c[0], Z.c[1])) > Z.r * 1.4) continue;
    for (const s of Z.solids) { const c = add(s.c, [0, 1, 0]), d = d2(SUB.pos, c), m = s.r + 2.2; if (d < m && SUB.pos[1] < s.c[1] + 10) { const n = V.norm([SUB.pos[0] - c[0], 0, SUB.pos[2] - c[2]]); SUB.pos = [c[0] + n[0] * m, SUB.pos[1], c[2] + n[2] * m]; SUB.push = mul(n, 8); SUB.speed *= .4; bonk(); } } }
  worldTouch(add(SUB.pos, [0, 3, 0]), 2.5, true);
  if (S.fuel <= 0 && SUB.pos[1] <= g + .1 && gh(SUB.pos[0], SUB.pos[2]) < .35) rescue();
  const low = SUB.pos[1] - g < 14, landOk = isLand(SUB.pos[0], SUB.pos[2]);
  landB.hidden = false; landB.textContent = !landOk ? '🌊 Fly to land to hop out' : low ? (ZH && open_(ZH) ? `🧒 Land in ${ZH.name}` : '🧒 Land here') : '⬇️ Go lower to land';
  landB.classList.toggle('uit', !(landOk && low));
}
function bonk() { shake = .4; if (bonkCD > 0) return; bonkCD = 1.2; SND.bonk(); say(pick(['Bonk! Sorry!', 'Oopsie!', 'Whoa, who put that there?!', 'Careful with the dino balloon!']), 'me', 1.6); }
function hopIn() {
  if (MODE !== 'walk' || PLY.frozen) return; RACE = null; $('#kijk').hidden = peekT <= 0;
  TR = { k: 'in', t: 0, from: mePos() }; MODE = 'enter'; controls('none'); landB.hidden = true; $('#roepB').hidden = true; SND.hop();
  SUB.yaw = PLY.yaw; SUB.vy = 0; SUB.speed = 0;
}
function hopOut() {
  if (MODE !== 'sub') return; const g = Math.max(0, gh(SUB.pos[0], SUB.pos[2])) + 1.2;
  if (!isLand(SUB.pos[0], SUB.pos[2]) || SUB.pos[1] - g > 14) { SND.bad(); hint(isLand(SUB.pos[0], SUB.pos[2]) ? '⬇️ Fly lower first: let go of 🔥 and pull the stick down.' : '🌊 You can\'t hop out over the sea! Fly to land.', 3); return; }
  SUB.speed = 0; SUB.push = [0, 0, 0]; SUB.vy = 0; SUB.roll = 0; boosting = false; SUB.pos[1] = g; landB.classList.remove('uit');
  const side = [Math.cos(SUB.yaw), 0, -Math.sin(SUB.yaw)];
  PLY.x = SUB.pos[0] + side[0] * 2.6; PLY.z = SUB.pos[2] + side[2] * 2.6; if (!isLand(PLY.x, PLY.z)) { PLY.x = SUB.pos[0]; PLY.z = SUB.pos[2]; SUB.pos[0] += side[0] * 2.6; }
  PLY.h = .5; PLY.vh = 4; PLY.air = true; PLY.vel = [0, 0]; PLY.yaw = SUB.yaw; camYaw = SUB.yaw;
  MODE = 'walk'; controls('walk'); SND.hop(); kidHop = 0; missionCard();
  if (ZH && open_(ZH) && curQ(ZH)) setTimeout(() => { if (MODE === 'walk' && ZH) say(`Let's find ${CH[ZH.who].name.split(' ')[0]}!`, 'me', 2.2); }, 600);
}
function callSub() { if (MODE !== 'walk' || SUB.call) return; SUB.call = true; SND.call(); hint('📣 Your balloon is on its way!', 2.5); $('#roepB').hidden = true; }
function subTick(dt) {
  if (SUB.call) { const me = mePos(), side = [Math.cos(PLY.yaw), 0, -Math.sin(PLY.yaw)]; let tgt = add(me, mul(side, 3.2)); if (!isLand(tgt[0], tgt[2])) tgt = add(me, mul(side, -3.2)); tgt = [tgt[0], Math.max(0, gh(tgt[0], tgt[2])) + 1.2, tgt[2]];
    const d = V.sub(tgt, SUB.pos), l = len(d), up = l > 30 ? 30 : 0;
    if (l < 1.2) { SUB.call = false; SND.toot(); }
    else { const sp = Math.min(l * 3, 60), dd = add(d, [0, up, 0]); SUB.pos = add(SUB.pos, mul(V.norm(dd), Math.min(sp * dt, l))); SUB.yaw += angDiff(Math.atan2(d[0], d[2]), SUB.yaw) * (1 - Math.exp(-dt * 5));
      SUB.pos[1] = Math.max(SUB.pos[1], Math.max(0, gh(SUB.pos[0], SUB.pos[2])) + 1.2); } }
}
/* ---------- arriving at a place ---------- */
function zoneTick(dt) {
  const p = MODE === 'sub' ? SUB.pos : mePos(), Z = zoneAt(p[0], p[2], ZH ? 1.3 : 1.15);
  if (Z !== lastZ) {
    lastZ = ZH = Z; tEndRace(); peekT = 0; $("#kijk").hidden = true;
    if (Z) { syncItems(Z); tilesSetup(Z); const first = !S.visited[Z.id];
      if (first) { S.visited[Z.id] = 1; save(); checkDivers(); hud(); pop($('#paspoort')); setTimeout(() => { SND.chest(); banner('New dino card! 🃏', `${ZEM[Z.id]} ${DINO[Z.id].dino} · ${Object.keys(S.visited).length} of ${ZONES.length}`); }, 2600); }
      banner(`${ZEM[Z.id]} ${Z.name}`, open_(Z) ? `${Z.cont}${DINO[Z.id].call ? ' · ' + DINO[Z.id].call : ''}` : '🔒 You can take a peek!');
      if (!open_(Z)) { peekT = 30; $('#kijk').hidden = false; $('#kijk .ik').textContent = '👀'; hint(`👀 You can explore ${Z.name} for 30 seconds`, 4); }
      else if (MODE === 'sub') setTimeout(() => { if (MODE === 'sub' && ZH === Z) hint(`Fly low over the land and hop out to explore ${Z.name}!`, 3.5); }, 2500);
    } else { peekT = 0; $('#kijk').hidden = true; }
    missionCard();
  }
  if (Z && !open_(Z) && peekT > 0) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`;
    if (peekT <= 0) { PLY.frozen = true; landB.hidden = true; const ch = CH[Z.who]; $('#slotTitel').textContent = `Want to stay at ${Z.name}?`;
      $('#slotTekst').textContent = `${ch.name} has 3 missions, a hidden golden ammonite and lots more to discover here. Unlock the full game to play in all ${ZONES.length} places: ride Bruno the Brachiosaurus, race the raptors and explore Mammoth Glacier!`; $('#slot').hidden = false; act = { who: Z.who, t: 0 }; } }
  // greet the resident when you come close
  if (Z && MODE === 'walk' && !Z.hi && dist(mePos(), Z.homePos) < 9) { Z.hi = 1; const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd]();
    if (!open_(Z)) say(`${pick(ch.greet)} Unlock the full game and I'll have missions for you!`, Z.who, 4.5);
    else { const q = curQ(Z); say(q ? pick(ch.greet) : 'Hello again, superstar! Talk to me, I know a good joke!', Z.who, 4); if (q) setTimeout(() => { if (MODE === 'walk' && ZH === Z && curQ(Z) === q) say(q.intro, Z.who, 5); }, 4200); } }
  for (const Y of ZONES) if (Y !== Z && Y.hi) Y.hi = 0;
  if (Z && MODE === 'walk' && !PLY.frozen) photoTick(Z);
}
// 📸 photo spots: walk up to a famous place to take a picture and learn a fun fact
let PHM = null; // kept for old debug helpers; photo moments no longer take over the camera
function feit(ph) { const f = $('#feit'); f.querySelector('b').textContent = '📸 ' + ph.name; f.querySelector('p').textContent = ph.fact;
  f.hidden = false; f.classList.remove('weg'); void f.offsetWidth; f.classList.add('in'); clearTimeout(feit.t); feit.t = setTimeout(() => { f.classList.add('weg'); setTimeout(() => f.hidden = true, 400); }, 8000); }
const PHOTO_TOTAL = ZONES.reduce((n, Z) => n + Z.photos.length, 0);
function photoTick(Z) {
  const me = mePos();
  for (const ph of Z.photos) { if (S.photos.includes(ph.id) || Math.hypot(me[0] - ph.x, me[2] - ph.z) > ph.rad + 4.5) continue;
    S.photos.push(ph.id); S.stars++; save(); hud(); pop($('#sterren'));
    const f = $('#flits'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => f.hidden = true, 700);
    SND.photo(); // no freeze: you keep walking while the postcard with the fun fact pops up
    feit(ph);
    banner(`📸 ${ph.name}`, `+1 ⭐ · photo ${S.photos.length} of ${PHOTO_TOTAL}`);
    if (S.photos.length === 1) setTimeout(() => hint('📸 Walk up to famous places to snap a photo and learn something cool!', 5), 7500);
    break; }
}
function pushOut(Z) { const p = MODE === 'sub' ? SUB.pos : mePos(), a = Math.atan2(p[2] - Z.c[1], p[0] - Z.c[0]), x = Z.c[0] + Math.cos(a) * Z.r * 1.4, z = Z.c[1] + Math.sin(a) * Z.r * 1.4;
  if (MODE === 'sub') SUB.pos = at(x, z, 20); else { PLY.x = x; PLY.z = z; PLY.h = 0; PLY.vel = [0, 0]; PLY.yaw = a; camYaw = a; } }
$('#slotTerug').addEventListener('click', () => { $('#slot').hidden = true; PLY.frozen = false; if (ZH && !open_(ZH)) pushOut(ZH); QZ = null; });
landB.addEventListener('click', () => { if (MODE === 'sub') return hopOut(); if (MODE === 'walk' && use) use.go(); });
$('#roepB').addEventListener('click', callSub);

/* ---------- buying the whole ocean (app only) ---------- */
const PRODUCT = 'be.agvit.rexrangers.full'; let priceTxt = '€2.99', NP = null;
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } }; // the native bridge exposes plugins as Capacitor.Plugins (no @capacitor/core bundled)
if (IN_APP) { try { NP = capPlugin('NativePurchases'); } catch (e) {} }
const owns = l => (l || []).some(p => p && p.productIdentifier === PRODUCT && (p.purchaseState == null || p.purchaseState === '1' || p.purchaseState === 'PURCHASED' || p.purchaseState === 1));
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) unlockAll(); } catch (e) {}
  try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; $('#slotKoop').textContent = `🦖 Unlock all of Dino Islands · ${priceTxt}`; } } catch (e) {} }
function bought() { unlockAll(); $('#slot').hidden = true; SND.win(); banner('Dino Islands is all yours! 🦖', 'All places unlocked'); peekT = 0; $('#kijk').hidden = true; PLY.frozen = false; if (ZH) { syncItems(ZH); tilesSetup(ZH); } missionCard(); }
$('#slotKoop').addEventListener('click', async () => {
  const m = $('#slotMsg'); if (!NP) { m.textContent = 'Buying works in the app.'; return; }
  m.textContent = 'One moment…'; $('#slotKoop').disabled = true;
  try { await NP.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); m.textContent = ''; bought(); }
  catch (e) { const t = String(e && (e.message || e.code) || ''); m.textContent = /cancel|1$/i.test(t) ? '' : 'That didn\'t work. Please try again.'; }
  $('#slotKoop').disabled = false; });
$('#slotHerstel').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) return; m.textContent = 'Checking…'; try { await NP.restorePurchases(); } catch (e) {} await checkBuy(); if (S.unlocked) { m.textContent = ''; bought(); } else m.textContent = 'No purchase found.'; });
$('#slotCodeB').addEventListener('click', () => { $('#slotCode').hidden = false; setTimeout(() => $('#slotIn').focus(), 50); });
$('#slotOk').addEventListener('click', () => { if (parseInt($('#slotIn').value, 10) === 61937284) { bought(); } else { SND.bad(); $('#slotMsg').textContent = 'That code is not right.'; $('#slotIn').value = ''; } });
checkBuy();

/* ---------- quiz panel: air station and mission questions ---------- */
let QZ = null;
function closePanels() { $('#quiz').hidden = $('#slot').hidden = true; QZ = null; PLY.frozen = false; }
$('#opstijgen').addEventListener('click', () => { closePanels(); });
function openFuel(Z) { QZ = { kind: 'fuel', Z }; PLY.frozen = true; $('#quiz').hidden = false; $('#opstijgen').textContent = '✔ Done'; nextFuelQ(); hud(); }
function nextFuelQ() {
  if (!QZ) return; const full = S.fuel >= 100;
  $('#opstijgen').className = full ? 'knop groot' : 'knop licht';
  $('#qTitel').textContent = full ? 'Balloon full! Bonus stars:' : '🔥 Ranger station';
  $('#qTeller').textContent = full ? '+1 ⭐ each' : '+20 🔥 each';
  showQ(makeQ(QZ.Z), ok => { if (ok) { S.fuel = Math.min(100, S.fuel + 20); S.stars++; save(); hud(); pop($('#sterren')); SND.good(); setTimeout(nextFuelQ, 900); } });
}
function openMission(Z, q, onWin, who) {
  QZ = { kind: 'mission', Z }; PLY.frozen = true; $('#quiz').hidden = false;
  $('#qTitel').textContent = `${q.icon} ${q.title}`; $('#qTeller').textContent = '';
  $('#opstijgen').textContent = '✖ Later'; $('#opstijgen').className = 'knop licht'; $('#qTank').hidden = true;
  showQ(toQ(q.ask()), ok => { if (ok) { SND.good(); setTimeout(() => { closePanels(); onWin(); }, 800); } else say(pick(CH[Z.who].bad), who || Z.who, 2.2); });
}
// a question is either a sum ({q, a, step}) or multiple choice ({q, opts: [right, ...wrong]})
function toQ(Qd) { if (Qd.opts) { const right = Qd.opts[0]; return { q: Qd.q, c: shuffleA(Qd.opts).map(t => ({ t, ok: t === right })) }; } return { q: Qd.q, c: choices(Qd.a, Qd.step || 1, Qd.fmt || String, 0) }; }
const shown = t => String(window.TR ? window.TR(t) : t).length; // how long the text is in the chosen language
function showQ(q, cb) {
  if (QZ && QZ.kind === 'fuel') $('#qTank').hidden = false;
  const v = $('#vraag'), box = $('#antw'); v.textContent = q.q; v.classList.toggle('lang', shown(q.q) > 34); box.innerHTML = ''; let busy = false;
  for (const c of q.c) { const b = document.createElement('button'), len = shown(c.t); b.textContent = c.t; if (/^\p{Regional_Indicator}{2}$/u.test(c.t)) b.className = 'vlag'; else if (len > 6) b.className = len > 14 ? 'klein mini' : 'klein';
    b.onclick = () => { if (busy || !QZ) return; if (c.ok) { busy = true; b.classList.add('goed'); const ch = CH[QZ.Z.who]; act = { who: QZ.Z.who, t: 0 }; say(pick(ch.good), QZ.Z.who, 2); setTimeout(() => SND[ch.snd](), 250); kidHop = 0; cb(true); }
      else { b.classList.add('fout'); b.disabled = true; SND.bad(); cb(false); } };
    box.append(b); }
}
const r10 = v => Math.max(10, Math.round(v / 10) * 10);
function choices(ans, step, fmt = v => String(v), min = 0) {
  const s = new Set([ans]); let n = 0;
  while (s.size < 4 && n++ < 80) { const v = ans + (R_(1, 3) * step) * (Math.random() < .5 ? -1 : 1); if (v >= min) s.add(v); }
  return [...s].sort(() => Math.random() - .5).map(v => ({ t: fmt(v), ok: v === ans }));
}
function makeQ(Z) {
  const r = Math.random();
  if (r < .5) { // dinosaur facts from this place, or from anywhere you have been
    const pool = Object.keys(S.visited), id = Math.random() < .6 || !pool.length ? Z.id : pick(pool);
    return toQ(dinoQ(id)); }
  if (r < .6) { const o = pick(ZONES.filter(q => q !== Z)), d = r10(Math.hypot(Z.c[0] - o.c[0], Z.c[1] - o.c[1])), done = r10(d * (.2 + Math.random() * .6)) % d || 10;
    return { q: `${o.name} is ${d} km away. You already flew ${done} km. How far is it still?`, c: choices(d - done, 10, v => v + ' km', 10) }; }
  if (r < .7) { const id = pick(DINOZ).id, d = DINO[id]; if (d.len >= 2 && d.len <= 22) return toQ(lenQ(id)); }
  if (r < .78) { const s = R_(1, 9), d = R_(1, 3), h = v => ((v - 1 + 12) % 12) + 1;
    return { q: `Your balloon takes off at ${s} o'clock. ${d > 1 ? `The trip takes ${d} hours.` : 'The trip takes 1 hour.'} When do you land?`, c: choices(s + d, 1, v => h(v) + ' o\'clock', 1) }; }
  const tab = (t, a) => ({ q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) });
  if (Z.free) { const a = R_(2, 15), b = R_(1, 9); return Math.random() < .5 ? { q: `${a} + ${b} = ?`, c: choices(a + b, 1) } : tab(pick([2, 5, 10]), R_(1, 10)); }
  return Math.random() < .5 ? tab(R_(3, 9), R_(2, 10)) : (() => { const a = R_(20, 60), b = R_(5, 19); return { q: `${a} − ${b} = ?`, c: choices(a - b, 1) }; })();
}
/* ---------- missions ---------- */
function missionDone(Z, q) {
  const before = rankOf(doneCount()); const st = qs(Z); st.i++; st.got = []; S.stars += 5;
  const after = rankOf(doneCount()); if (after !== before) setTimeout(() => { banner(`New rank! 🎖️`, after[1]); SND.win(); }, 2600); S.fuel = 100; save(); hud(); syncItems(Z); tilesSetup(Z);
  SND.win(); banner('Mission complete!', '+5 ⭐ and a full balloon 🔥'); burst(mePos(), [0, 1, 0]); act = { who: Z.who, t: 0 }; kidHop = 0;
  const nq = curQ(Z);
  say(nq ? `Thank you!! ${CH[Z.who].good[0]} I have another job for you...` : 'You did ALL my missions! You\'re a superstar!', Z.who, 3.5);
  if (nq) setTimeout(() => { if (MODE === 'walk' && ZH === Z) { say(nq.intro, Z.who, 5); missionCard(); } }, 3600);
  missionCard(); pop(missie); checkDivers(); if (NETS) NETS.kamer.stuur({ t: 'done', id: ME.id, title: q.title });
}

/* ---------- every animal friend has a few jokes (told when their missions are done) ---------- */
const JOKES = {
  camp: [['What do you call a dinosaur that is sleeping?', 'A dino-SNORE! Hoo-hoo!'], ['Why can\'t you hear a pterodactyl go to the bathroom?', 'Because the P is silent! Hoo!']],
  fern: [['What do you call a Stegosaurus with a cold?', 'A Steg-o-SNEEZE-us! ACHOO!'], ['Why did the Stegosaurus eat so many ferns?', 'Because she was a leaf-y eater!']],
  desert: [['What do you call a dinosaur that runs really fast?', 'A Dino-ZOOM! Zoom zoom!'], ['Why don\'t dinosaurs ever get lost in the desert?', 'They always follow their TRACKS!']],
  eggbeach: [['What did the baby dinosaur say when it hatched?', 'I\'m EGG-cited to meet you!'], ['Why did the egg go to school?', 'To get EGG-ucated!']],
  volcano: [['Why can\'t a T-Rex clap?', 'Because they\'re all extinct! ...and my arms are too short. ROAR!'], ['What does a T-Rex eat for breakfast?', 'Anything it wants! ...But I prefer cookies.']],
  canyon: [['What do you call a raptor that does cartwheels?', 'A show-off! That\'s me! Skree!'], ['Why are raptors good at parties?', 'They bring the FEATHER boas!']],
  lake: [['Why do long-necks have such long necks?', 'Because their feet smell! Mmmwoooo!'], ['How do you know a Brachiosaurus is under your bed?', 'Your nose is touching the ceiling!']],
  plains: [['What do you call a Triceratops that is sitting on you?', 'Squashed! Hrrumph, sorry!'], ['Why did Trixie go to the hairdresser?', 'To fix her FRILL-do!']],
  swamp: [['What does a Spinosaurus eat with fish?', 'Chips, of course! Splish splash!'], ['Why don\'t fish play tennis?', 'They\'re afraid of the NET!']],
  cliffs: [['Why did Petra take an umbrella to the cliffs?', 'Because of the RAIN-odons! Kraa!'], ['What do you call a pterosaur that loves maths?', 'A PTER-a-SUM!']],
  bay: [['What do turtles wear to a party?', 'Shell-suits! Bloop!'], ['Why was the turtle so slow at the race?', 'She stopped for a nap! Zzz...']],
  rocks: [['What music do dinosaurs like best?', 'ROCK music! BONK BONK!'], ['Why did Tank sit on a rock?', 'To be a little boulder!']],
  honk: [['What do you call a dinosaur with a trumpet?', 'A HONK-osaurus! HOOONK!'], ['Why did the music note need a ladder?', 'To reach the HIGH notes!']],
  ice: [['What do mammoths use to keep their ears warm?', 'Ear-MAMMOTH-s! Pfrrrooo!'], ['Why do mammoths have fur coats?', 'Because they\'d look silly in jackets!']]
};
function talkResident(Z) {
  const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd]();
  if (!open_(Z)) return say(`${pick(ch.greet)} Unlock the full game and I'll have missions for you!`, Z.who, 4);
  const q = curQ(Z), rq = Z.quests.find(x => x.type === 'race');
  if (q && q.type === 'race' && !RACE) { say('Ready? Go go GO!', Z.who, 2); return startRace(Z, q); }
  if (!q && rq && !RACE) { say(`Race again? Your record is ${S.best[Z.id]} seconds!`, Z.who, 2.5); return startRace(Z, rq); }
  if (!q) { const jk = JOKES[Z.id]; if (jk && Math.random() < .75) { const [a, b] = pick(jk); say(a, Z.who, 3.6); return setTimeout(() => { if (ZH === Z) { say(b + ' 😂', Z.who, 3.6); SND[ch.snd](); act = { who: Z.who, t: 0 }; } }, 3700); }
    return say(pick(ch.good) + ' Have you found the hidden golden ammonite yet?', Z.who, 3.5); }
  if (ready(Z, q)) return openMission(Z, q, () => missionDone(Z, q));
  if (q.type === 'visit') return say(`${q.intro} You've helped ${qs(Z).got.length} so far.`, Z.who, 4);
  say(q.intro, Z.who, 4.5);
}
function pickUp(Z, q, i) {
  const st = qs(Z); if (st.got.includes(i)) return; st.got.push(i); q.items[i].got = true; save();
  SND.pick(); burst(add(q.items[i].pos, [0, 1, 0]), [0, 1, 0], 10);
  const who = CH[Z.who].name.split(' ')[0];
  if (q.type === 'find' || q.type === 'compass') { say(pick(['Found it!', 'Yay, there it is!', 'Got it!']) + ` Let's bring it to ${who}!`, 'me', 3); banner('Found it! 🎉'); }
  else if (st.got.length >= q.need) { say(`That's all of them! Back to ${who}!`, 'me', 3); banner(`${q.need}/${q.need}! 🎉`); }
  missionCard(); pop(missie);
}
function talkNpc(Z, q, i) {
  npcAct[i] = 0;
  SND[CH[Z.who].snd]();
  openMission(Z, q, () => { const st = qs(Z); st.got.push(i); q.items[i].got = true; save(); npcAct[i] = 0; burst(add(q.items[i].pos, [0, 1, 0]), [0, 1, 0], 12);
    say(pick(['Thank you!', 'Yay! Thanks!', 'Hooray!', 'You\'re the best!']), 'npc', 2, add(q.items[i].pos, [0, 2.6, 0]));
    if (st.got.length >= q.need) setTimeout(() => missionDone(Z, q), 900); else { missionCard(); pop(missie); } }, 'npc');
}
// glowing dance tiles (Jelly Lagoon)
function tilesSetup(Z) {
  if (!Z.tiles.length) return; const q = curQ(Z);
  if (!q || q.type !== 'tiles') { Z.tiles.forEach(t => { t.v = 0; t.lit = 0; }); return; }
  const vals = [...q.seq, ...q.decoy].sort(() => Math.random() - .5);
  Z.tiles.forEach((t, i) => { t.v = vals[i]; t.lit = 0; }); q.step = 0;
}
function stepTiles(Z, pos) {
  const q = curQ(Z); if (!q || q.type !== 'tiles' || !open_(Z) || PLY.h > .4) { lastTile = -1; return; }
  let i = -1, bd = 1.7; Z.tiles.forEach((t, k) => { const d = d2(t.c, pos); if (d < bd) { bd = d; i = k; } });
  if (i === lastTile) return; lastTile = i; if (i < 0) return;
  const t = Z.tiles[i]; if (t.lit) return;
  if (t.v === q.seq[q.step]) { t.lit = 1; SND.note(q.step); q.step++; act = { who: Z.who, t: 0 }; missionCard();
    if (q.step >= q.seq.length) { say('WIGGLE-TASTIC! You can count AND dance!', Z.who, 3); setTimeout(() => missionDone(Z, q), 600); } }
  else { SND.bad(); Z.tiles.forEach(x => x.lit = 0); q.step = 0; say(`Whoops, wrong step! Start again at ${q.seq[0]}.`, Z.who, 2.6); missionCard(); }
}

/* ---------- riding Bella the Brachiosaurus around the lake ---------- */
const TRAIN_SPD = .2;
const trainA = () => time * TRAIN_SPD;
const carAng = k => trainA() - k * .058;
const seatK = Z => Z.cars === 1 ? 0 : 1;
const carPos = (Z, k, off = .3) => { const a = carAng(k), c = Z.trainC || Z.c; return at(c[0] + Math.cos(a) * Z.trainR, c[1] + Math.sin(a) * Z.trainR, off); };
const carDir = k => { const a = carAng(k); return [-Math.sin(a), 0, Math.cos(a)]; };
function startRide(Z) { PLY.ride = { acc: 0 }; PLY.vel = [0, 0]; SND.whale(); act = { who: Z.who, t: 0 }; say('Up we go! Hold on tight, Bruno is SO tall!', 'me', 2.5); hint('Enjoy the view! Press JUMP to hop off.', 3); }
function rideStep(Z, dt) {
  const k = seatK(Z), p = carPos(Z, k), c = Z.trainC || Z.c; PLY.x = p[0]; PLY.z = p[2]; PLY.h = Z.seatH || .95; PLY.vh = 0; PLY.air = false; PLY.mv = 0; const d = carDir(k); PLY.yaw = Math.atan2(d[0], d[2]);
  camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 3)); PLY.ride.acc += dt * TRAIN_SPD;
  const off = () => { const a = carAng(k); PLY.x = c[0] + Math.cos(a) * (Z.trainR + 4); PLY.z = c[1] + Math.sin(a) * (Z.trainR + 4); };
  if (input.jumpHit) { input.jumpHit = false; PLY.ride = null; off(); PLY.vh = 7; PLY.air = true; return; }
  if (PLY.ride.acc >= TAU) { PLY.ride = null; off(); PLY.h = .3; PLY.vh = 6; PLY.air = true; banner('All the way round! 🦕'); SND.win();
    const q = curQ(Z); if (open_(Z) && q && q.type === 'ride') setTimeout(() => openMission(Z, q, () => missionDone(Z, q)), 900); else say('What a ride! Again? Mmmwooo!', Z.who, 2.5); }
}
/* ---------- the Grand Reef Race ---------- */
function startRace(Z, q) {
  const items = []; for (let i = 0; i < q.need; i++) { const a = Math.random() * TAU, d = Z.r * (.2 + Math.random() * .8), x = Z.c[0] + Math.cos(a) * d, z = Z.c[1] + Math.sin(a) * d; items.push({ x, z, pos: at(x, z, 1.6), got: false }); }
  RACE = { Z, q, t: q.time, t0: q.time, items, got: 0 }; $('#kijk').hidden = false; $('#kijk .ik').textContent = '⏱';
  banner('Ready, set, GO! 🏁'); SND.win(); missionCard();
}
function tEndRace() { if (RACE) { RACE = null; $('#kijk').hidden = true; } }
function raceStep(Z, pos, dt) {
  RACE.t -= dt; $('#kijkN').textContent = `${Math.floor(Math.max(0, RACE.t) / 60)}:${String(Math.ceil(Math.max(0, RACE.t)) % 60).padStart(2, '0')}`;
  RACE.items.forEach(it => { if (!it.got && dist(add(pos, [0, .8, 0]), it.pos) < 2.8) { it.got = true; RACE.got++; S.stars++; save(); hud(); SND.star(); burst(it.pos, [0, 1, 0], 10); missionCard(); } });
  if (RACE.got >= RACE.q.need) {
    const used = Math.round(RACE.t0 - RACE.t), best = S.best[Z.id], rec = !best || used < best; if (rec) S.best[Z.id] = used; save();
    const q = RACE.q; RACE = null; $('#kijk').hidden = true;
    banner(rec ? 'NEW RECORD! 🏆' : 'You made it! 🏁', `${used} seconds${rec || !best ? '' : ` · record: ${best} s`}`); SND.win(); burst(pos, [0, 1, 0], 40);
    if (curQ(Z) === q) setTimeout(() => missionDone(Z, q), 1500); else say(rec ? 'WOW! A new record!' : `Great race! Can you beat ${best} seconds?`, Z.who, 3);
    missionCard();
  } else if (RACE.t <= 0) { const n = RACE.got; RACE = null; $('#kijk').hidden = true; SND.bad(); banner('Time\'s up! ⏱', `You got ${n} of 10`); say('So close! Talk to me to try again!', Z.who, 3); missionCard(); }
}

/* ---------- wardrobe: divers, shirts, hats, sub paint ---------- */
const SQ = ['🟥', '🟧', '🟨', '🟩', '🩵', '🟦', '🟪', '🩷'];
HAT.ranger = { m: mk(b => { b.add(G.cyl(.64, .64, .05, 24), T(0, .08, 0), '#7a8a3a', 6); sph(b, 0, .2, 0, .44, '#7a8a3a', 6, .3, .44); b.add(G.cyl(.45, .45, .1, 20), T(0, .15, 0), '#4a3a2a', 6); b.add(starGeo(.08, .035, .02), T(0, .2, .45), '#ffd21f', 5); }) };
HAT.dino = { m: mk(b => { sph(b, 0, .12, 0, .42, '#4fc84a', 3, .32, .44); for (let k = 0; k < 5; k++) b.add(G.cyl(.12, 0, .22, 4), T(0, .42 - Math.abs(k - 2) * .04, .3 - k * .16, 0, Math.PI / 4, 0, .5, 1, 1), '#ffb02e', 5); for (const s of [-1, 1]) sph(b, s * .16, .32, .3, .08, '#ffffff', 5); }) };
HAT.bone = { m: mk(b => { b.add(G.cyl(.06, .06, .7, 8), T(0, .38, 0, 0, 0, Math.PI / 2), '#f6eed8', 5); for (const s of [-1, 1]) for (const t of [-1, 1]) sph(b, s * .36, .38 + t * .07, 0, .1, '#f6eed8', 5); }) };
const SHOP = {
  diver: DIVERS.map(d => ({ id: d.id, name: d.name, price: 0, need: d.need })),
  shirt: [{ id: null, em: '👕', name: 'Own colour', price: 0 }, ...TRUI.map((c, i) => ({ id: i, em: SQ[i], name: `${TRUINAAM[i]} shirt`, price: 8 }))],
  hat: [{ id: null, em: '🙂', name: 'No hat', price: 0 }, { id: 'ranger', em: '🤠', name: 'Ranger hat', price: 5 }, { id: 'dino', em: '🦖', name: 'Dino hood', price: 25 }, { id: 'bone', em: '🦴', name: 'Bone headband', price: 12 }, { id: 'party', em: '🥳', name: 'Party hat', price: 10 }, { id: 'cowboy', em: '🤠', name: 'Cowboy hat', price: 15 }, { id: 'chef', em: '👨‍🍳', name: 'Chef\'s hat', price: 15 },
    { id: 'pirate', em: '🏴‍☠️', name: 'Pirate hat', price: 20 }, { id: 'propeller', em: '🚁', name: 'Propeller cap', price: 30, note: 'Walk faster!' }, { id: 'wizard', em: '🧙', name: 'Wizard hat', price: 35 }, { id: 'crown', em: '👑', name: 'Golden crown', price: 60 }],
  paint: [{ id: null, em: '🦕', name: 'Dino green', price: 0 }, { id: 'mint', em: '🟢', name: 'Mint', price: 15, tint: [.65, 1.2, .9] }, { id: 'pink', em: '🩷', name: 'Bubblegum', price: 15, tint: [1.3, .65, 1.0] },
    { id: 'gold', em: '🟠', name: 'Gold', price: 25, tint: [1.25, 1.0, .45] }, { id: 'galaxy', em: '🟣', name: 'Deep purple', price: 30, tint: [.75, .6, 1.35] }, { id: 'ninja', em: '⚫', name: 'Ninja', price: 40, tint: [.42, .42, .52] }]
};
const RANKS = [[0, 'Junior Ranger'], [3, 'Fossil Finder'], [6, 'Track Reader'], [10, 'Egg Saver'], [15, 'Dino Buddy'], [22, 'Dino Expert'], [30, 'Head Ranger'], [40, 'Rex Legend']];
const TOTAL_M = ZONES.reduce((a, Z) => a + Z.quests.length, 0);
const doneCount = () => ZONES.reduce((a, Z) => a + Math.min((S.quest[Z.id] || { i: 0 }).i, Z.quests.length), 0);
const rankOf = n => RANKS.reduce((r, x) => n >= x[0] ? x : r, RANKS[0]);
let kastTab = 'diver', paused = false;
const NEEDTXT = { visits: 'Visit {n} places', missions: 'Finish {n} missions', sheep: 'Rescue {n} lost eggs', stickers: 'Find {n} golden ammonites', days: 'Play on {n} different days', chests: 'Open {n} fossil crates' };
function needHave(k) { return k === 'visits' ? Object.keys(S.visited).length : k === 'missions' ? doneCount() : k === 'sheep' ? S.sheep.length : k === 'stickers' ? S.secrets.length : k === 'chests' ? S.chests.length : S.days.length; }
function diverOpen(d) { if (!d.need) return true; const [k, n] = Object.entries(d.need)[0]; return needHave(k) >= n; }
function checkDivers() { for (const d of DIVERS) if (!S.divers.includes(d.id) && diverOpen(d)) { S.divers.push(d.id); save(); setTimeout(() => { banner('New ranger unlocked! 🎉', `${d.name} — pick them in the wardrobe`); SND.win(); }, 3200); } }
const PORTRAIT = {};
function portrait(look) { const k = lookKey(look); if (PORTRAIT[k]) return PORTRAIT[k];
  try { PORTRAIT[k] = E.icon(() => drawKid(look, { M: T(0, 0, 0, 0, .35, 0), t: 1, anim: 'sta', mood: 'lach' }), { eye: [0, 1.3, 3.1], at: [0, 1.02, 0], fov: .62, near: .1, far: 20 }, { ...ENV, ocean: false, fogD: 0 }, 128); } catch (e) { PORTRAIT[k] = ''; }
  return PORTRAIT[k]; }
function openKast() { paused = true; PLY.frozen = true; $('#kast').hidden = false; drawKast(); }
function drawKast() {
  const n = doneCount(), rk = rankOf(n), nx = RANKS.find(x => x[0] > n);
  $('#kastSter').textContent = `⭐ ${S.stars}`;
  $('#rang').innerHTML = `Explorer rank<b>🎖️ ${rk[1]}</b>${n} of ${TOTAL_M} missions done${nx ? ` · ${nx[0] - n} more to become <u>${nx[1]}</u>` : ' · you are a legend!'}<i style="--w:${Math.round(n / TOTAL_M * 100)}%"></i>`;
  document.querySelectorAll('#kast .tab').forEach(b => b.classList.toggle('aan', b.dataset.t === kastTab));
  const grid = $('#kastGrid'); grid.innerHTML = '';
  if (!S.unlocked) { const u = document.createElement('button'); u.className = 'knop groot'; u.style.cssText = 'grid-column:1/-1;font-size:20px'; u.textContent = '🦖 Unlock all places';
    u.onclick = () => { $('#kast').hidden = true; paused = false; $('#slotTitel').textContent = 'Unlock all of Dino Islands'; $('#slotTekst').textContent = `10 more wild places with 30 missions: T-Rex Volcano, the raptor race, a ride on Bruno the Brachiosaurus, Spino Swamp, Pterosaur Peaks, Mammoth Glacier and lots more. One purchase, no ads, no subscriptions.`; $('#slot').hidden = false; }; grid.append(u); }
  for (const it of SHOP[kastTab]) {
    if (kastTab === 'diver') { const d = DIVERS.find(x => x.id === it.id), open = S.divers.includes(it.id) || diverOpen(d), on = S.diver === it.id, el = document.createElement('div');
      let need = ''; if (!open) { const [k, n] = Object.entries(it.need)[0]; need = `<small>🔒 ${NEEDTXT[k].replace('{n}', n)} (${Math.min(needHave(k), n)}/${n})</small>`; }
      el.className = 'ding2' + (on ? ' op' : '') + (!open ? ' duur' : '');
      const img = portrait(diverLook(it.id, on ? S.shirt : null));
      el.innerHTML = `<span class="em">${img ? `<img src="${img}" alt="" style="width:64px;height:64px;${open ? '' : 'filter:brightness(0) opacity(.35)'}">` : '🧒'}</span><span>${open ? esc(it.name) : '???'}</span>${need}<button class="kn">${on ? '✔ Playing' : open ? 'Pick' : '🔒 Locked'}</button>`;
      el.querySelector('button').onclick = () => { if (!open) { SND.bad(); return; } if (!S.divers.includes(it.id)) S.divers.push(it.id); S.diver = it.id; save(); SND.pick(); drawKast(); if (NETS) NETS.kamer.track(); };
      grid.append(el); continue; }
    const own = it.price === 0 || S.owned.includes(kastTab + ':' + it.id), on = S[kastTab] === it.id, el = document.createElement('div');
    el.className = 'ding2' + (on ? ' op' : '') + (!own && S.stars < it.price ? ' duur' : '');
    el.innerHTML = `<span class="em">${it.em}</span><span>${it.name}</span>${it.note ? `<small>${it.note}</small>` : ''}<button class="kn">${on ? '✔ Using' : own ? (kastTab === 'paint' ? 'Use' : 'Wear') : `⭐ ${it.price}`}</button>`;
    el.querySelector('button').onclick = () => {
      if (!own) { if (S.stars < it.price) { hint(`You need ${it.price - S.stars} more ⭐ — do missions, open chests and fly through rings!`, 3); SND.bad(); return; }
        S.stars -= it.price; S.owned.push(kastTab + ':' + it.id); SND.buy(); hud(); }
      S[kastTab] = it.id; save(); SND.pick(); drawKast(); if (NETS) NETS.kamer.track(); };
    grid.append(el);
  }
}
document.querySelectorAll('#kast .tab').forEach(b => b.onclick = () => { kastTab = b.dataset.t; drawKast(); });
$('#kastB').addEventListener('click', openKast);
$('#kastDicht').addEventListener('click', () => { $('#kast').hidden = true; paused = false; PLY.frozen = !!QZ; });

/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Splashy', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Raptor', 'Rex', 'Stego', 'Dino', 'Fossil', 'Turtle', 'Gecko', 'Mammoth', 'Otter', 'Parrot', 'Comet', 'Volcano', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('rexrangers-player')) || JSON.parse(localStorage.getItem('compasskids-player')) || JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const pickA = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newOffer = () => { offer = [pickA(ADJ), pickA(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { paused = true; PLY.frozen = true; if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen(); $('#samen').hidden = false;
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('rexrangers-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { $('#samen').hidden = true; paused = false; PLY.frozen = !!QZ; }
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
  const L = Object.entries(st).map(([id, a]) => { const x = a && a[0] || {}; return { id, name: typeof x.name === 'string' ? x.name.slice(0, 40) : '?', diver: DIVERS.some(d => d.id === x.diver) ? x.diver : 'george', shirt: Number.isInteger(x.shirt) && TRUI[x.shirt] ? x.shirt : null, hat: HAT[x.hat] && x.hat !== 'helmet' ? x.hat : null, paint: SHOP.paint.some(p => p.id === x.paint) ? x.paint : null, t: +x.t || 0 }; }).sort((a, b) => a.t - b.t);
  if (L.length > 4 && L.findIndex(x => x.id === ME.id) >= 4) { leaveRoom(); spErr = 'That game is full (4 players).'; spView = 'code'; drawSamen(); return; }
  const nw = {};
  for (const p of L.slice(0, 4)) { if (p.id === ME.id) continue; const old = friends[p.id]; nw[p.id] = Object.assign(old || { mode: 'none', cur: null, emo: null, ph: 0 }, p); if (!old && MODE !== 'title') hint(`🤝 ${p.name} joined the game!`, 3); }
  for (const id in friends) if (!nw[id]) hint(`👋 ${friends[id].name} left the game`, 3);
  friends = nw; samenPill(); if (!$('#samen').hidden && spView === 'lobby') drawSamen();
}
const num = v => typeof v === 'number' && Number.isFinite(v);
const ANIMS = ['sta', 'loop', 'zwem', 'drijf', 'zwaai', 'zit'];
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num)) {
    if (p.m === 1 && p.a.length === 6) { f.mode = 'walk'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -900, 900)), yaw: p.a[3], mv: clamp(p.a[4], 0, 1), anim: ANIMS[p.a[5]] || 'sta' }; if (!f.cur || !f.cur.walk) f.cur = { ...f.tgt, walk: 1 }; }
    else if (p.m === 0 && p.a.length === 7) { f.mode = 'sub'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -900, 900)), yaw: p.a[3], pitch: clamp(p.a[4], -1.6, 1.6), roll: clamp(p.a[5], -1, 1), boost: p.a[6] === 1 }; if (!f.cur || f.cur.walk) f.cur = { ...f.tgt }; }
    else f.mode = 'none';
  } else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'done' && typeof p.title === 'string') hint(`🎉 ${f.name} finished “${p.title.slice(0, 40)}”!`, 3.5);
}
const friendPos = f => f.mode !== 'none' && f.cur ? f.cur.pos : null;
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f), mp = MODE === 'sub' ? SUB.pos : mePos(); if (!fp || dist(fp, mp) > 6) return;
  fiveCD[id] = time + 10; S.stars += 2; save(); hud(); SND.win(); banner('High five! ✋', `with ${f.name} · +2 ⭐`); burst(mp, [0, 1, 0], 20);
}
let myEmo = null;
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
function samenPill() { const n = Object.keys(friends).length; $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 100) / 100;
    if (MODE === 'walk') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 1, a: [...mePos().map(r), r(PLY.yaw), r(PLY.mv), Math.max(0, ANIMS.indexOf(PLY.anim))] });
    else if (MODE === 'sub') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 0, a: [...SUB.pos.map(r), r(SUB.yaw), r(SUB.pitch), r(SUB.roll), boosting ? 1 : 0] });
    else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 2, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue;
    f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k;
    if (f.mode === 'walk') { f.cur.mv = f.tgt.mv; f.cur.anim = f.tgt.anim; f.ph += dt * 11 * f.cur.mv; }
    else if (f.mode === 'sub') { f.cur.pitch = lerp(f.cur.pitch || 0, f.tgt.pitch, k); f.cur.roll = lerp(f.cur.roll || 0, f.tgt.roll, k); f.cur.boost = f.tgt.boost; } }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null;
}
function drawSub(RM, paint, kidLook, hat, flame) {
  E.draw(basketM, RM, OL);
  E.draw(envelopeM, RM, paint && paint.tint ? { ...OL, tint: paint.tint } : OL);
  if (kidLook) drawKid(kidLook, { M: X(RM, T(0, .2, 0, 0, Math.PI, 0, .85)), t: time, anim: flame > 1 ? 'juich' : 'zwaai', hat });
  if (flame > 0) E.draw(burnerM, X(RM, T(0, 2.75, 0, 0, time * 9, 0, .8 + flame * .5 + Math.sin(time * 40) * .1)), { noShadow: true });
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c || f.mode === 'none') continue; if (dist(c.pos, camE) > 300) continue; const hat = f.hat ? HAT[f.hat] : null, look = diverLook(f.diver, f.shirt);
    if (f.mode === 'walk') drawKid(look, { M: T(...c.pos, 0, c.yaw, 0, 1.15), t: time + id.length, anim: f.emo && f.emo.e === '👋' ? 'zwaai' : c.anim, ph: f.ph, hat });
    else { const RM = T(...c.pos, 0, c.yaw, c.roll); drawSub(RM, SHOP.paint.find(x => x.id === f.paint), look, hat, c.boost ? 1.4 : .4); } }
}
function friendMarkers() {
  if (!NETS) return; const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; const d = dist(fp, me);
    place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>🦖 ${esc(f.name)}</b><small></small>`, 'vriend'), add(fp, [0, 3, 0]), true, d > 30 ? Math.round(d) + ' m' : '', true); }
  if (myEmo && MODE === 'walk') place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, 3, 0]), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

/* ---------- start ---------- */
function placeStart() { const Z = ZONES[0], s = V.norm([Z.c[0] - Z.dock[0], 0, Z.c[1] - Z.dock[1]]);
  SUB.pos = add(Z.dockPos, [0, .9, 0]); SUB.yaw = Math.atan2(s[0], s[2]);
  PLY.x = Z.dock[0] + s[0] * 13 + s[2] * 2; PLY.z = Z.dock[1] + s[2] * 13 - s[0] * 2; PLY.yaw = Math.atan2(s[0], s[2]); camYaw = PLY.yaw; }
placeStart();
$('#start').addEventListener('click', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); startHum(); } catch (e) {}
  $('#titel').hidden = true; $('#balk').hidden = false; $('#kompas').hidden = false; MODE = 'walk'; controls('walk'); hud(); checkDivers(); missionCard();
  if (!S.introDone) { S.introDone = 1; save(); setTimeout(() => hint('Welcome to Ranger Camp! 🏕️ Walk with the stick · tap JUMP to jump', 5), 1200);
    setTimeout(() => { if (MODE === 'walk') hint('🧭 Your compass (top right) shows NORTH, EAST, SOUTH and WEST!', 5.5); }, 8000);
    setTimeout(() => { if (MODE === 'walk') hint('Hop in your 🎈 dino balloon to fly to the other islands!', 5); }, 16000); }
});

/* ---------- the compass ---------- */
const kompasRoos = $('#roos'), kompasPijl = $('#kpijl'), kompasTxt = $('#ktekst');
function compassTick() {
  if (MODE === 'title') return;
  const yaw = MODE === 'sub' ? SUB.yaw : camYaw, view = (Math.atan2(Math.sin(yaw), -Math.cos(yaw)) + TAU) % TAU; // map angle we are looking at (0 = north)
  kompasRoos.style.transform = `rotate(${-view}rad)`;
  const here = MODE === 'sub' ? SUB.pos : mePos(); let tgt = null, label = '';
  const Z = ZH, q = Z && open_(Z) ? curQ(Z) : null;
  if (q && q.type === 'compass' && !ready(Z, q)) { const a = q.dir * TAU / 8; tgt = a; label = DIRA[q.dir]; }
  else if (!Z) { const g = goal(); if (g) { tgt = bearing(here, at(g.c[0], g.c[1])); label = DIRA[dir8(tgt)]; } }
  kompasPijl.hidden = tgt == null; if (tgt != null) kompasPijl.style.transform = `rotate(${tgt - view}rad)`;
  const facing = dir8(view); kompasTxt.textContent = label ? `go ${label}` : DIRA[facing];
}

/* ---------- markers ---------- */
const merkDiv = $('#merkers');
for (const Z of ZONES) { Z.el = document.createElement('div'); Z.el.className = 'merk plek'; merkDiv.append(Z.el); }
for (const s of SHEEP) { s.el = document.createElement('div'); s.el.className = 'merk'; s.el.innerHTML = '<b>🥚</b>'; merkDiv.append(s.el); }
const subEl = document.createElement('div'); subEl.className = 'merk'; subEl.innerHTML = '<b>🎈</b><small></small>'; merkDiv.append(subEl);
const pool = []; let poolN = 0;
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } e.className = 'merk ' + cls; return e; }
function place(el, wp_, show, label, edge = true) {
  if (!show) { el.style.opacity = 0; return; }
  const r = M4.pt(E.VP, wp_); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; }
  const on = !behind && Math.abs(x) < .92 && Math.abs(y) < .86;
  if (!on && !edge) { el.style.opacity = 0; return; }
  if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .74) || 1; x /= k; y /= k; }
  el.classList.toggle('rand', !on); el.style.opacity = 1;
  if (label != null) { const sm = el.querySelector('small'); if (sm) sm.textContent = label; }
  const hw = el.offsetWidth / 2 + 6, hh = el.offsetHeight / 2 + 6;
  el.style.left = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw) + 'px'; el.style.top = clamp((.5 - y * .5) * innerHeight, hh + (on ? el.offsetHeight / 2 : 70), innerHeight - hh) + 'px';
}
function markers() {
  const playing = MODE !== 'title', me = MODE === 'sub' ? SUB.pos : mePos(), g = goal();
  for (const Z of ZONES) { const d = d2(me, at(Z.c[0], Z.c[1])), h = `<b>${open_(Z) ? '' : '🔒 '}${ZEM[Z.id]} ${Z.name}</b><small></small>`; if (Z.el._h !== h) { Z.el.innerHTML = h; Z.el._h = h; }
    Z.el.classList.toggle('doel', Z === g); place(Z.el, at(Z.c[0], Z.c[1], 22), playing && Z !== ZH && (d < 330 || Z === g), Math.round(d) + ' km', Z === g); }
  for (const s of SHEEP) place(s.el, add(s.p, [0, 3, 0]), playing && !S.sheep.includes(s.id) && !s.beam && dist(me, s.p) < 140, null, false);
  place(subEl, add(SUB.pos, [0, 10, 0]), MODE === 'walk' && dist(me, SUB.pos) > 14, Math.round(dist(me, SUB.pos)) + ' m', true);
  poolN = 0;
  if (MODE === 'walk' && ZH) {
    const Z = ZH, q = curQ(Z), canPlay = open_(Z);
    if (canPlay && q) {
      if (ready(Z, q)) place(poolEl('<b>💬</b><span class="pijl"></span>', 'ding doel'), add(Z.homePos, [0, 5.2, 0]), true);
      else if (q.type === 'compass') q.items.forEach(it => { if (!it.got && dist(me, it.pos) < 22) place(poolEl(`<b>${q.icon}</b>`, 'ding'), add(it.pos, [0, 2.4, 0]), true); }); // no arrow: use the compass!
      else if (q.type !== 'race' && q.type !== 'ride') { let off = 0; q.items.map(it => ({ it, d: dist(me, it.pos) })).filter(o => !o.it.got).sort((x, y) => x.d - y.d).forEach(({ it }) => {
        const w = add(it.pos, [0, q.type === 'visit' ? 2.8 : 2.2, 0]), r = M4.pt(E.VP, w), onScr = r[3] > 0 && Math.abs(r[0] / r[3]) < .92 && Math.abs(r[1] / r[3]) < .86;
        if (onScr || off++ < 1) place(poolEl(`<b>${q.icon}</b>`, 'ding'), w, true); }); }
    }
    if (RACE && RACE.Z === Z) RACE.items.forEach(it => { if (!it.got) place(poolEl('<b>⭐</b>', 'ding'), add(it.pos, [0, 1.4, 0]), true); });
    for (const ph of Z.photos) { const p = atG(ph.x, ph.z, ph.up), d = Math.hypot(me[0] - ph.x, me[2] - ph.z), got = S.photos.includes(ph.id);
      if (d < 55) place(poolEl(`<b>${got ? '' : '📸 '}${ph.name}</b>`, 'bord' + (got ? '' : ' nieuw')), p, true, null, false); }
    if (dist(me, Z.airPos) < 40) place(poolEl('<b>🔥</b>', 'ding'), add(Z.airPos, [0, 4.4, 0]), true, null, false);
  }
  friendMarkers();
  for (let i = poolN; i < pool.length; i++) pool[i].style.opacity = 0;
}

/* ---------- sky ---------- */
const ENV = { sun: SUN, sunC: [1.72, 1.62, 1.45], sky: [.46, .58, .82], gnd: [.3, .29, .24], fog: [.74, .86, .98], fogD: .0011, top: [.28, .58, .95], up: [0, 1, 0], lit: 1, wet: 0 };

/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  bonkCD -= dt; warnCD -= dt; hotCD -= dt; shake = Math.max(0, shake - dt);
  if (saveT > 0 && (saveT -= dt) <= 0) reallySave();
  if (act.who) { act.t += dt / 1.6; if (act.t >= 1) act = { who: null, t: -1 }; }
  for (const k in npcAct) { npcAct[k] += dt / 1.2; if (npcAct[k] > 1) delete npcAct[k]; }
  if (kidHop >= 0) { kidHop += dt / .7; if (kidHop >= 1) kidHop = -1; }
  for (const s of STARS) if (s.got > 0) s.got = Math.max(0, s.got - dt);
  for (const r of RINGS) if (r.t > 0) r.t -= dt;
  for (const Z of ZONES) for (const b of Z.bounce) b.t += dt;
  for (const s of SHEEP) if (s.beam) { s.beam += dt / .8; if (s.beam >= 1) { s.beam = 0; S.sheep.push(s.id); S.stars += 2; save(); hud(); checkDivers(); pop($('#schapen'));
    say(S.sheep.length >= sheepTotal ? 'ALL the lost eggs are rescued! What a hero!' : pick(['A lost dino egg! +2 ⭐', 'Got it! A mama dino will be so happy!', 'Egg rescued! +2 ⭐']), 'me', 2.2); } }
  confetti = confetti.filter(c => (c.t += dt) < 1.6); for (const c of confetti) { c.v = add(c.v, mul(c.n, -12 * dt)); c.p = add(c.p, mul(c.v, dt)); }

  if (!paused) { if (MODE === 'walk') walk(dt); else if (MODE === 'sub') drive(dt); else if (MODE === 'enter') { TR.t += dt / .6; if (TR.t >= 1) { MODE = 'sub'; TR = null; controls('sub'); SUB.speed = 2; SUB.vy = 5; hint('Steer with the stick · hold 🔥 UP to climb · stick down to sink · land to hop out', 5); } }
    subTick(dt); if (MODE !== 'title') zoneTick(dt); schoolsTick(dt); }

  let eye, at_, fov = 1.0, k = 4;
  if (MODE === 'sub') { const f = fwd(SUB.yaw, 0); eye = add(add(SUB.pos, mul(f, -16)), [0, 9, 0]); at_ = add(add(SUB.pos, mul(f, 10)), [0, 3, 0]); k = 4; }
  else if (MODE === 'walk' || MODE === 'enter') { const p = MODE === 'enter' ? mix3(TR.from, SUB.pos, ease(Math.min(1, TR.t))) : mePos(), portrait = innerWidth < innerHeight, back = portrait ? 9.5 : 7.8, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)];
    eye = add(add(p, mul(cf, -back)), [0, portrait ? 4.8 : 4, 0]); at_ = add(add(p, [0, 1.4, 0]), mul(cf, 4)); k = 6; }
  else { const a = time * .08, c = mePos(); eye = add(c, [Math.sin(a) * 15, 6 + Math.sin(time * .2) * 1.5, Math.cos(a) * 15]); at_ = add(c, [0, 3, 0]); }
  eye[1] = Math.max(eye[1], Math.max(0, gh(eye[0], eye[2])) + 1.4);
  if (window.CAMX) { const c = window.CAMX(); eye = c[0]; at_ = c[1]; k = 60; }
  const s = 1 - Math.exp(-dt * k);
  if (MODE === 'title') { camE = eye; camA = at_; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.4)); }
  camE[1] = Math.max(camE[1], Math.max(0, gh(camE[0], camE[2])) + 1.2);
  const sh = shake > 0 ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0];
  if (hum) { const tgt = MODE === 'sub' && boosting ? .05 : 0; hum.g.gain.value = lerp(hum.g.gain.value, tgt, .1); hum.o.frequency.value = lerp(hum.o.frequency.value, boosting ? 70 : 40, .05); }
  netTick(dt);
  draw(); drawFriends();
  E.resize();
  E.render({ eye: add(camE, sh), at: camA, up: camU, fov, far: 1400, near: .3, focus: MODE === 'sub' ? SUB.pos : mePos(), size: MODE === 'sub' ? 40 : 24 }, ENV, time);
  markers(); bubble(); compassTick();
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  requestAnimationFrame(frame);
}
function bubble() {
  if (sayT <= 0) { praat.hidden = true; return; }
  sayT -= 1 / 60;
  let wp_;
  if (sayAt) wp_ = sayAt;
  else if (sayWho === 'me') wp_ = MODE === 'sub' ? add(SUB.pos, [0, 3.2, 0]) : add(mePos(), [0, 2.9, 0]);
  else { const Z = ZONES.find(q => q.who === sayWho); if (!Z) { praat.hidden = true; return; } wp_ = add(Z.homePos, [0, 4.6, 0]); }
  let q = E.project(wp_); praat.hidden = false;
  if (!q.ok || q.x < 0 || q.x > innerWidth || q.y < 60 || q.y > innerHeight - 40) q = { x: innerWidth / 2, y: (innerWidth < 640 ? 200 : 150) + praat.offsetHeight + 16 };
  const w = praat.offsetWidth / 2;
  praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 175, innerHeight) + "px";
}

/* ---------- drawing ---------- */
const ITEM = { bone: boneItM, map: mapItM, fern: fernLeafM, plate: plateM, track: trackItemM, egg: eggItM, shell: shellM, cookie: cookieM, feather: featherM, claw: clawM, leaf: bigLeafM, flower: flowerM,
  ring: ringItemM, fish: fishItemM, rod: rodM, hat: hatItemM, bottle: bottleM, crystal: crystalItemM, drum: drumM, note: noteItemM, snowball: snowballM, earmuffs: earmuffsM, star: starItemM };
const RAINBOW = [[1.4, .3, .3], [1.4, .75, .25], [1.4, 1.25, .3], [.35, 1.3, .45], [.3, .8, 1.5], [.45, .45, 1.5], [1.0, .45, 1.5]];
const BLOCKC = [[1.4, .35, .35], [1.4, 1.2, .3], [.4, 1.3, .5], [.35, .8, 1.5], [1.1, .5, 1.5], [1.4, .7, .25]];
const UP = [0, 1, 0], I4 = T();
const faceCam = p => [camE[0] - p[0], 0, camE[2] - p[2]];
function drawZone(Z, here) {
  E.draw(Z.mesh, I4);
  for (const pr of Z.props) E.draw(pr.mesh, pr.m, pr.o ? { ...OL, ...pr.o } : OL);
  for (let k = 0; k < 3; k++) { const ph = (time * .3 + k / 3) % 1; E.draw(cloudM2, T(Z.airPos[0] + .9, Z.airPos[1] + 3.2 + ph * 5, Z.airPos[2], 0, 0, 0, .15 + ph * .3), { alpha: .6 * (1 - ph), noShadow: true }); }
  for (const b of Z.bounce) { E.draw(trampM, X(G0(b.x, b.z), T(0, 0, 0, 0, 0, 0, .7, b.t < .4 ? .7 - Math.sin(b.t / .4 * Math.PI) * .3 : .7, .7)), OL); }
  for (const a of Z.anim) {
    if (a.k === 'herd') { const w = time * .12 + a.ph, x = a.x + Math.sin(w) * 9, z = a.z + Math.cos(w * .8) * 9, y = Math.atan2(Math.cos(w), -Math.sin(w * .8) * .8);
      if (dist([x, 0, z], camE) < 160) CH[a.who].draw(X(G0(x, z, 0, y), T(0, Math.abs(Math.sin(time * 4 + a.ph)) * .08, 0, 0, 0, 0, a.s)), time + a.ph, -1); continue; }
    if (a.k === 'fire') { for (let k = 0; k < 3; k++) { const u = (time * 1.6 + k / 3) % 1; E.draw(campFlameM, X(G0(a.x, a.z, .1), T(Math.sin(k * 2 + time * 3) * .15, u * .5, 0, 0, time * 2 + k, 0, 1 - u * .6)), { noShadow: true, alpha: 1 - u * .5 }); }
      for (let k = 0; k < 4; k++) { const u = (time * .4 + k / 4) % 1; E.draw(smokeM, X(G0(a.x, a.z, 1.5 + u * 5), T(Math.sin(u * 5 + k) * .5, 0, 0, 0, 0, 0, .3 + u * .6)), { noShadow: true, alpha: .35 * (1 - u) }); } continue; }
    if (a.k === 'smoke') { const y0 = gh(a.x, a.z) + a.y; for (let k = 0; k < 7; k++) { const u = (time * .12 + k / 7) % 1; E.draw(smokeM, T(a.x + Math.sin(u * 4 + k) * 2 + u * 6, y0 + u * 22, a.z - u * 3, 0, 0, 0, 2 + u * 6), { noShadow: true, alpha: .55 * (1 - u) }); } continue; }
    if (a.k === 'stomp') { const w = time * .1 + a.ph, x = a.x + Math.sin(w) * 14, z = a.z + Math.cos(w) * 8, y = Math.atan2(Math.cos(w) * 14, -Math.sin(w) * 8), step = Math.sin(time * 3.2);
      CH.volcano.draw(X(G0(x, z, 0, y), T(0, Math.abs(step) * .15, 0, 0, 0, 0, 1.7)), time * 1.5, -1);
      if (Math.abs(step) < .08 && (a.cd || 0) < time) { a.cd = time + .4; const d = dist([x, gh(x, z), z], mePos()); if (d < 30 && MODE === 'walk') { shake = Math.max(shake, .12 * (1 - d / 30)); SND.stomp(); } } continue; }
    if (a.k === 'fishjump') { for (let k = 0; k < 3; k++) { const u = (time * .5 + k / 3) % 1, t0 = .2 + k * .25, [x, z] = riverAt(a.river, t0), y = Math.sin(u * Math.PI) * 2.2 - .8; if (y > -.6) E.draw(fishItemM, T(x + (u - .5) * 3, y, z, 0, Math.PI / 2, (u - .5) * 2.5, 1.4), OL); } continue; }
    if (a.k === 'ptero') { const w = time * .4 + a.ph, x = a.x + Math.cos(w) * a.rad, z = a.z + Math.sin(w) * a.rad; E.draw(seagullM, T(x, gh(a.x, a.z) + a.y + Math.sin(time + a.ph) * 2, z, 0, -w, Math.sin(time * 5 + a.ph) * .3, 3.2), OL); continue; }
    if (a.k === 'mosa') { const u = (time * .18) % 1; if (u < .35) { const v = u / .35, x = a.x + (v - .5) * 22, y = Math.sin(v * Math.PI) * 9 - 3;
      E.draw(mosaM, T(x, y, a.z, 0, Math.PI / 2, -(v - .5) * 2.4, 1), OL); if (v > .02 && v < .98 && y < 0) E.draw(smokeM, T(x, .2, a.z, 0, 0, 0, 1.5, .4, 1.5), { tint: [1.4, 1.5, 1.6], alpha: .5, noShadow: true }); } continue; }
  }
  const q = curQ(Z);
  CH[Z.who].draw(basis(Z.homePos, UP, faceCam(Z.homePos), 1.3), time + Z.r, act.who === Z.who && act.t >= 0 ? act.t : -1);
  if (q && open_(Z)) {
    q.items.forEach((it, i) => {
      if (it.got && q.type !== 'visit') return;
      const base = it.pos, face = faceCam(base);
      if (q.type === 'visit') { const a = npcAct[i] != null ? npcAct[i] : -1; CH[Z.who].draw(basis(base, UP, face, .55), time + i * 1.7, a); return; }
      const bob = Math.sin(time * 2.5 + i) * .25, spin = time * 1.5 + i, mesh = ITEM[q.mesh] || starItemM;
      const sc = { map: 1.5, plate: 1.5, claw: 1.8, ring: 1.6, bottle: 1.6, earmuffs: 1.6, rod: 1.4, drum: 1.4, feather: 1.6, track: 1.6 }[q.mesh] || 1.3;
      E.draw(mesh, X(T(...base), T(0, .6 + bob, 0, 0, spin, 0, sc)), q.type === 'compass' ? { ...OL, tint: [1.15, 1.1, .9] } : OL);
    });
  }
  if (RACE && RACE.Z === Z) RACE.items.forEach(it => { if (!it.got) E.draw(starM, T(...add(it.pos, [0, Math.sin(time * 3) * .2, 0]), 0, time * 3, 0, 1.1), { ...OL, tint: [1.3, 1.15, .4] }); });
  if (Z.train) { const k = seatK(Z), p = carPos(Z, k, 0); CH[Z.who].draw(basis(p, UP, carDir(k), 1.05), time * 1.4, -1); E.draw(saddleM, X(basis(p, UP, carDir(k), 1.05), T(0, 4.35, .3)), OL); }
  if (open_(Z) && !S.secrets.includes(Z.id)) E.draw(stampM, T(...atG(Z.secret[0], Z.secret[1], 1.6 + Math.sin(time * 2) * .3), 0, time * 2, 0, 1.1), { ...OL, tint: [1.2, 1.1, .7] });
}
function draw() {
  E.draw(terrainM, I4, { noShadow: true }); E.draw(seaM, I4, { noShadow: true, alpha: .72 });
  for (const w of WILD) { const d = d2(camE, w.c); if (d < 560) E.draw(w.mesh, I4, d < 170 ? undefined : { noShadow: true }); }
  E.draw(riverM, I4, { noShadow: true, alpha: .9 });
  for (const R of MRIV) { if (d2(camE, [R.src[0], 0, R.src[1]]) > 360) continue; const P = R.pts, n = P.length;
    for (let k = 0; k < 14; k++) { const u = (((time * 6 / n + k / 14) % 1) + 1) % 1, f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), q = f - i, x = lerp(P[i][0], P[i + 1][0], q), z = lerp(P[i][1], P[i + 1][1], q), a = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      E.draw(fleckM, T(x + Math.sin(k * 3.1) * R.w * .5, R.sAt(u) - .12, z + Math.cos(k * 2.3) * R.w * .5, 0, a, 0, .22), { noShadow: true, alpha: .7 }); }
    for (const [i, j] of R.falls) { const top = P[i], bot = P[j], ht = R.S[i], hb = R.S[j];
      for (let k = 0; k < 16; k++) { const u = (((time * 1.3 + k / 10) % 1) + 1) % 1, e = u * u; E.draw(fleckM, T(lerp(top[0], bot[0], e) + Math.sin(k * 2.7) * R.w * .6, lerp(ht, hb, e) + .05, lerp(top[1], bot[1], e) + Math.cos(k * 1.9) * R.w * .6, Math.PI / 2, 0, 0, .13, .13, .3 + u * .3), { noShadow: true, alpha: .85 }); }
      for (let k = 0; k < 7; k++) { const u = (((time * .7 + k / 7) % 1) + 1) % 1; E.draw(foamM, T(bot[0] + Math.sin(k * 2.2 + time) * R.w * .7, hb - .1 + u * 1.4, bot[1] + Math.cos(k * 1.7) * R.w * .7, 0, 0, 0, .3 + u * .55), { noShadow: true, alpha: .45 * (1 - u) }); } } }
  const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const Z of ZONES) if (d2(camE, at(Z.c[0], Z.c[1])) - Z.r < 380) drawZone(Z, Z === ZH);
  for (const s of STARS) { if (s.got > 0 || dist(s.p, camE) > 300) continue; E.draw(starM, T(...s.p, 0, time * 2 + s.p[0], 0, 1.3), { noShadow: true }); }
  for (const s of SHEEP) { if (S.sheep.includes(s.id) || dist(s.p, camE) > 360) continue;
    let pp = add(s.p, [0, Math.sin(time * 1.3 + s.ph) * .8, 0]), sc = 1.6;
    if (s.beam) { pp = mix3(pp, s.to ? add(SUB.pos, [0, 1, 0]) : add(me, [0, 1, 0]), ease(s.beam)); sc = 1.6 * (1 - s.beam * .9); }
    E.draw(suitcaseM, T(...pp, 0, time * .5 + s.ph, Math.sin(time * 2 + s.ph) * .15, sc), OL);
    if (!s.beam) E.draw(cloudM2, T(pp[0], pp[1] - 1.2, pp[2], 0, s.ph, 0, .5), { noShadow: true }); }
  for (const r of RINGS) { if (dist(r.p, camE) > 320) continue; const a = r.t > 0 ? Math.max(0, 1 - r.t * 3) : 1; if (a <= 0) continue;
    E.draw(ringM, T(...r.p, Math.sin(time + r.yaw) * .1, r.yaw + time * .3, 0, 3 * (r.t > 0 ? 1 + (1 - a) : 1)), { tint: [1.4, 1.15, .4], alpha: a < 1 ? a : 1, noShadow: true }); }
  for (const c of CHESTS) { if (dist(c.p, camE) > 260) continue; const open = S.chests.includes(c.id);
    E.draw(chestM, T(...c.p, 0, c.yaw, 0, 1.6), open ? { ...OL, tint: [.6, .55, .5] } : OL);
    if (!open) E.draw(starM, T(...add(c.p, [0, 2.6 + Math.sin(time * 2 + c.id) * .3, 0]), 0, time * 2, 0, .5), { tint: [1.4, 1.2, .5], noShadow: true }); }
  for (const c of CLOUDS) { if (dist(c.p, camE) > 600) continue; E.draw(cloudM2, T(c.p[0] + Math.sin(c.ph * .05) * 10, c.p[1], c.p[2], 0, c.ph * .01, 0, c.s * 2.2), { noShadow: true }); }
  for (const g of GULLS) { if (dist(g.c, camE) > 260) continue; const a = g.ph * .5; E.draw(seagullM, T(g.c[0] + Math.cos(a) * g.r, g.c[1] + Math.sin(g.ph) * .6, g.c[2] + Math.sin(a) * g.r, 0, -a, Math.sin(g.ph * 6) * .2, 1.4), OL); }
  // the balloon
  const parked = MODE !== 'sub' && !SUB.call, RM = parked ? T(...add(SUB.pos, [0, Math.sin(time * 1.2) * .1, 0]), 0, SUB.yaw + Math.sin(time * .5) * .05, 0) : subM();
  const hat = S.hat ? HAT[S.hat] : null;
  drawSub(RM, SHOP.paint.find(x => x.id === S.paint), MODE === 'sub' ? myLook() : null, hat, MODE === 'sub' ? (boosting ? 1.4 : .35) : SUB.call ? 1 : 0);
  // the explorer
  if (MODE === 'walk' || MODE === 'title' || MODE === 'enter') {
    let p = mePos(), sc = 1.15, yaw = PLY.yaw, anim = MODE === 'title' ? 'zwaai' : PLY.anim;
    if (MODE === 'enter') { const u = ease(Math.min(1, TR.t)); p = mix3(TR.from, add(SUB.pos, [0, .5, 0]), u); p[1] += Math.sin(u * Math.PI) * 2; sc = 1.15 * (1 - u * .25); anim = 'juich'; }
    if (MODE === 'title') yaw = Math.atan2(camE[0] - p[0], camE[2] - p[2]);
    const hop = kidHop >= 0 ? Math.sin(Math.PI * kidHop) * .8 : 0;
    const spin = kidSpin > 0 ? TAU * 2 * ease(1 - kidSpin) : 0, hop2 = kidSpin > 0 ? Math.abs(Math.sin((1 - kidSpin) * Math.PI * 3)) * .35 : 0;
    drawKid(myLook(), { M: T(p[0], p[1] + hop + hop2, p[2], 0, yaw + spin, dizzy > 0 ? Math.sin(time * 9) * .12 : 0, sc), t: time, anim: kidHop >= 0 || kidSpin > 0 ? 'juich' : anim, ph: PLY.ph, hat, mood: dizzy > 0 ? 'oh' : kidHop >= 0 || kidSpin > 0 ? 'lach' : PLY.air && PLY.vh > 3 ? 'oh' : 'blij' });
    if (dizzy > 0) for (let k = 0; k < 4; k++) { const a = time * 5 + k * TAU / 4; E.draw(starM, T(p[0] + Math.cos(a) * .6, p[1] + hop + 2.35 * sc / 1.15 + Math.sin(time * 7 + k) * .05, p[2] + Math.sin(a) * .6, 0, a * 2, 0, .16), { ...OL, noShadow: true }); }
  }
  for (const c of confetti) E.draw(starM, X(T(...c.p), T(0, 0, 0, c.t * 6, c.t * 9, 0, .22 * (1 - c.t / 1.6))), { tint: c.c, noShadow: true });
}

hud(); missionCard();
requestAnimationFrame(frame);
window.SUB_ = window.CK = { setPeek: v => { peekT = v; }, PLY, SUB, S, ZONES, PL, CH, SHEEP, CHESTS, RINGS, act: w => { act = { who: w, t: 0 }; }, say, get mode() { return MODE; }, hopIn, hopOut, callSub,
  goTo(id, f = .25) { const Z = ZONES.find(q => q.id === id), a = Math.atan2(Z.home[1] - Z.c[1], Z.home[0] - Z.c[0]) + .6; if (MODE === "sub") hopOut(); PLY.ride = null; PLY.x = Z.home[0] + Math.cos(a) * Z.r * f; PLY.z = Z.home[1] + Math.sin(a) * Z.r * f; PLY.h = 0; PLY.vh = 0; PLY.air = false; PLY.yaw = Math.atan2(Z.home[0] - PLY.x, Z.home[1] - PLY.z); camYaw = PLY.yaw; SUB.pos = atG(PLY.x + 4, PLY.z + 4, 1.2); },
  unlock() { S.unlocked = true; save(); }, fuel: id => openFuel(ZONES.find(q => q.id === id)), map: () => openKaart(), cards: () => openPas(), wardrobe: () => openKast(), step: (a, b) => { input.x = a; input.y = b; } };

/* ---------- the world map ---------- */
const mapBg = (() => { const c = document.createElement('canvas'), W = 640; c.width = c.height = W; const g = c.getContext('2d'), img = g.createImageData(W, W), sc = (HALF * 2) / W;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = -HALF + i * sc, z = -HALF + j * sc, h = gh(x, z), o = (j * W + i) * 4;
    const col = h < -.2 ? [56, 150, 205] : h < 1.1 ? [240, 220, 160] : z < COLD_Z ? [244, 248, 255] : h > 12 ? [150, 140, 128] : [122, 182, 90];
    img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255; }
  g.putImageData(img, 0, 0); return c; })();
function openKaart() { paused = true; PLY.frozen = true; $('#kaart').hidden = false; drawKaart(); }
function drawKaart() {
  const c = $('#kaartC'), g = c.getContext('2d'), W = c.width, sc = W / (HALF * 2), P = (x, z) => [(x + HALF) * sc, (z + HALF) * sc], gl = goal();
  g.clearRect(0, 0, W, W); g.drawImage(mapBg, 0, 0, W, W);
  for (const Z of ZONES) { const [x, y] = P(Z.c[0], Z.c[1]), r = Z.r * sc * 1.05, done = !curQ(Z);
    g.fillStyle = Z.ground; g.globalAlpha = open_(Z) ? .9 : .5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.lineWidth = Z === gl ? 5 : 2; g.strokeStyle = Z === gl ? '#ff7a2f' : '#ffffffcc'; g.stroke();
    g.font = `${Math.round(r * 1.1)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(open_(Z) ? ZEM[Z.id] : '🔒', x, y - 2);
    g.font = '800 16px "Baloo 2",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#0b2a4a'; const lbl = Z.name + (done ? ' ✓' : S.visited[Z.id] ? '' : ' ?');
    g.strokeText(lbl, x, y + r + 11); g.fillStyle = '#fff'; g.fillText(lbl, x, y + r + 11); }
  // compass rose
  g.save(); g.translate(W - 54, 54); g.fillStyle = '#fffaf0ee'; g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fill(); g.strokeStyle = '#0b2a4a'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e8332a'; g.beginPath(); g.moveTo(0, -34); g.lineTo(8, 0); g.lineTo(-8, 0); g.fill(); g.fillStyle = '#0b2a4a'; g.beginPath(); g.moveTo(0, 34); g.lineTo(8, 0); g.lineTo(-8, 0); g.fill();
  g.font = '800 15px "Baloo 2",sans-serif'; g.fillStyle = '#0b2a4a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, -24 - 12 + 4); g.fillText('S', 0, 36); g.fillText('E', 34, 0); g.fillText('W', -34, 0); g.restore();
  const [sx, sy] = P(SUB.pos[0], SUB.pos[2]); g.font = '22px sans-serif'; g.fillText('🎈', sx, sy);
  const me = MODE === 'sub' ? SUB.pos : mePos(), yaw = MODE === 'sub' ? SUB.yaw : PLY.yaw, [mx, my] = P(me[0], me[2]);
  g.save(); g.translate(mx, my); g.rotate(-yaw + Math.PI); g.fillStyle = '#ff7a2f'; g.strokeStyle = '#0b2a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 14); g.lineTo(10, -9); g.lineTo(-10, -9); g.closePath(); g.fill(); g.stroke(); g.restore();
  $('#kaartSter').textContent = `⭐ ${S.stars}`;
  $('#kaartInfo').innerHTML = `<span>🃏 ${Object.keys(S.visited).length}/${ZONES.length} dino cards</span><span>🐚 ${S.secrets.length}/${ZONES.length} golden ammonites</span><span>📸 ${S.photos.length}/${PHOTO_TOTAL} photos</span><span>🦴 ${S.chests.length}/${CHESTS.length} fossil crates</span><span>🥚 ${S.sheep.length}/${sheepTotal} lost eggs</span><span>🎖️ ${doneCount()}/${TOTAL_M} missions</span>`;
}
$('#kaartB').addEventListener('click', openKaart);
$('#kaartDicht').addEventListener('click', () => { $('#kaart').hidden = true; paused = false; PLY.frozen = !!QZ; });

/* ---------- the dino card album: one card per place, golden ammonites and the photo album ---------- */
function openPas() { paused = true; PLY.frozen = true; drawPas(); $('#pas').hidden = false; }
const kg = t => t >= 1 ? `${t} tonnes` : `${Math.round(t * 1000)} kg`;
function drawPas() {
  const n = Object.keys(S.visited).length; $('#pasN').textContent = `${n}/${ZONES.length}`;
  $('#pasGrid').innerHTML = ZONES.map(Z => { const been = S.visited[Z.id], f = DINO[Z.id], gold = S.secrets.includes(Z.id);
    const info = Z.id === 'camp' ? 'Rex Rangers HQ<br>Home of Professor Pip' : `${f.era}${f.mya >= 1 ? ` · ${f.mya} million years ago` : ''}<br>Eats: ${f.eats}<br>${f.len} m long · ${kg(f.wt)}`;
    return `<div class="stempel ${been ? 'ja' : 'nee'}${gold ? ' goud' : ''}"><b>${been ? ZEM[Z.id] : open_(Z) ? '❔' : '🔒'}</b><i>${been ? (Z.id === 'camp' ? 'Ranger Camp' : f.dino) : Z.name}</i>
      <small>${been ? info : `${Z.name}<br>${open_(Z) ? 'Fly here for this card!' : 'Unlock the full game'}`}</small></div>`; }).join('');
  $('#fotoN').textContent = `${S.photos.length}/${PHOTO_TOTAL}`;
  $('#pasFoto').innerHTML = ZONES.flatMap(Z => Z.photos.map(ph => S.photos.includes(ph.id) ? `<span>${ZEM[Z.id]} ${ph.name}</span>` : `<span class="nee">${S.visited[Z.id] ? ZEM[Z.id] : '❔'} ???</span>`)).join('');
}
$('#paspoort').addEventListener('click', openPas);
$('#pasDicht').addEventListener('click', () => { $('#pas').hidden = true; paused = false; PLY.frozen = !!QZ; });
