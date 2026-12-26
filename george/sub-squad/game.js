'use strict';
/* Sub Squad: Ocean Math Adventure — game logic: swimming and diving across one big sea floor, missions with the locals.
   Everything the player sees is in English. */

/* ---------- saved progress ---------- */
const KEY = 'subsquad-v2';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || {};
S = Object.assign({ stars: 0, sheep: [], fuel: 100, visited: {}, quest: {}, secrets: [], unlocked: false, hat: null, paint: null, owned: [], best: {}, diver: 'george', shirt: null, divers: ['george'], days: [], chests: [] }, S);
{ const d = new Date(), key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!S.days.includes(key)) S.days.push(key); }
S.visited.cheese = 1;
if (!DIVERS.some(d => d.id === S.diver)) S.diver = 'george';
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (!IN_APP) S.unlocked = true; // on leerpret.be everything is free; in the app the far places are a one-time purchase
const open_ = Z => Z.free || S.unlocked;
const qs = Z => (S.quest[Z.id] = S.quest[Z.id] || { i: 0, got: [] });
const curQ = Z => Z.quests[qs(Z).i] || null;
function syncItems(Z) { const st = qs(Z), q = curQ(Z); if (!q) return; q.items.forEach((it, i) => { it.got = st.got.includes(i); }); }
ZONES.forEach(syncItems);
const sheepTotal = SHEEP.length;
const AIR_SEC = 300; // a full bottle lasts 5 minutes outside the sub
S.fuel = 100; // every new dive starts with a full bottle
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
let hum = null;
function startHum() { if (!AC || hum) return; const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 48; f.type = 'lowpass'; f.frequency.value = 200; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(AC.destination); o.start(); hum = { o, f, g }; }

SND.chest = () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.01, .18, 'triangle', .12, i * .07)); tone(200, 90, .3, 'sine', .15); };
SND.ring = () => { tone(500, 1500, .25, 'sine', .1); tone(800, 2000, .2, 'sine', .06, .08); };
SND.swim = () => { tone(300, 650, .12, 'sine', .05); };
SND.hop = () => { tone(260, 520, .15, 'triangle', .1); tone(520, 300, .2, 'sine', .08, .12); };
SND.call = () => { [392, 523, 392, 659].forEach((f, i) => tone(f, f, .14, 'square', .05, i * .12)); };

/* ---------- state ---------- */
const PLY = { x: 0, z: 0, h: 0, vh: 0, yaw: 0, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, ride: null, launch: 0, anim: 'sta' };
const SUB = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, speed: 0, push: [0, 0, 0], call: false };
let MODE = 'title', TR = null; // TR: hop in / hop out animation
let time = 0, camE = [14, 60, 30], camA = [0, 4, 0], camU = [0, 1, 0], camYaw = Math.PI, shake = 0, act = { who: null, t: -1 }, bonkCD = 0, warnCD = 0, boosting = false;
let peekT = 0, lastTile = -1, confetti = [], hotCD = 0, npcAct = {}, ZH = null, lastZ = null, swimCD = 0, bubT = 0;
const input = { x: 0, y: 0, boost: false, keys: {}, jumpHit: false };
const goal = () => ZONES.find(Z => Z.free && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && !S.visited[Z.id]) || ZONES.find(Z => open_(Z) && curQ(Z)) || null;
const mePos = () => at(PLY.x, PLY.z, PLY.h);
const subM = () => X(T(...SUB.pos, -SUB.pitch, SUB.yaw, SUB.roll), T(0, 0, 0, Math.PI / 2));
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
  $('#tank i').style.width = S.fuel + '%'; $('#tank').classList.toggle('laag', S.fuel < 20); $('#brandstof').classList.toggle('laag', S.fuel < 12 && MODE === 'walk');
  const sec = Math.ceil(S.fuel * AIR_SEC / 100); $('#luchtT').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  $('#qTank i').style.width = S.fuel + '%';
  $('#sterN').textContent = S.stars; $('#schaapN').textContent = S.sheep.length + '/' + sheepTotal; $('#stickerN').textContent = S.secrets.length + '/' + ZONES.length;
  $('#kistN').textContent = S.chests.length + '/' + CHESTS.length;
}
const progress = (Z, q) => q.type === 'tiles' ? (q.step || 0) : q.type === 'race' ? (RACE ? RACE.got : 0) : qs(Z).got.length;
const ready = (Z, q) => (q.type === 'collect' || q.type === 'find') && qs(Z).got.length >= q.need;
const ZEM = { cheese: '🐡', jelly: '🐙', fizz: '🦀', disco: '🪼', volcano: '🐢', icecream: '❄️', dino: '🦈', pirate: '🏴‍☠️', toy: '🏛️', rainbow: '🌈' };
function missionCard() {
  if (MODE === 'title') { missie.hidden = true; return; }
  const Z = ZH; missie.hidden = false;
  if (!Z) { const g = goal(), here = MODE === 'sub' ? SUB.pos : mePos();
    $('#mIk').textContent = '🧭'; $('#mTitel').textContent = 'Explore the ocean';
    $('#mTekst').textContent = g ? `Next stop: ${ZEM[g.id]} ${g.name} · ${Math.round(d2(here, at(g.c[0], g.c[1])))} m` : 'Find chests, rings and baby turtles!'; return; }
  if (!open_(Z)) { $('#mIk').textContent = '🔒'; $('#mTitel').textContent = 'Just peeking'; $('#mTekst').textContent = `Missions at ${Z.name} open with the whole ocean`; return; }
  const q = curQ(Z);
  if (!q) { $('#mIk').textContent = '🏆'; $('#mTitel').textContent = `${Z.name}: all done!`; $('#mTekst').textContent = S.secrets.includes(Z.id) ? 'You found everything here. Swim on!' : 'Can you find the secret golden sticker?'; return; }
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
  turbo.textContent = walk ? 'SWIM' : 'TURBO'; turbo.classList.toggle('spring', walk); turbo.setAttribute('aria-label', walk ? 'Jump and swim up' : 'Turbo');
  if (!sub && !walk) landB.hidden = true;
}

/* ---------- swimming around as a diver ---------- */
let use = null, RACE = null, kidHop = -1;
const NPCNAME = { clown: 'little clownfish', chick: 'seal pup', babydragon: 'baby turtle', parrot: 'little parrot', soldier: 'seahorse guard', bug: 'lanternfish' };
function walk(dt) {
  const Z = ZH;
  if (PLY.ride) rideStep(Z, dt); else {
    const [sx, sy] = PLY.frozen ? [0, 0] : stickXY();
    const cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], cr = [-Math.cos(camYaw), 0, Math.sin(camYaw)];
    let mx = cf[0] * -sy + cr[0] * sx, mz = cf[2] * -sy + cr[2] * sx; const m = Math.min(1, Math.hypot(mx, mz));
    if (m > .08) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; PLY.yaw += angDiff(Math.atan2(mx, mz), PLY.yaw) * (1 - Math.exp(-dt * 10)); }
    const swim = PLY.h > 1.2, spd = swim ? (S.hat === 'propeller' ? 11 : 9) : 10;
    const fr = PLY.launch > 0 ? 0 : swim ? 2.6 : Z && Z.slippy ? 1.3 : 12;
    PLY.vel[0] = lerp(PLY.vel[0], m > .08 ? mx * spd * m : 0, 1 - Math.exp(-dt * fr)); PLY.vel[1] = lerp(PLY.vel[1], m > .08 ? mz * spd * m : 0, 1 - Math.exp(-dt * fr));
    PLY.launch -= dt;
    PLY.mv = lerp(PLY.mv, Math.min(1, Math.hypot(PLY.vel[0], PLY.vel[1]) / 8), 1 - Math.exp(-dt * 10)); PLY.ph += dt * 11 * PLY.mv;
    const g0 = gh(PLY.x, PLY.z); PLY.x += PLY.vel[0] * dt; PLY.z += PLY.vel[1] * dt;
    const dd = Math.hypot(PLY.x, PLY.z); if (dd > WORLD_R - 48) { PLY.x *= (WORLD_R - 48) / dd; PLY.z *= (WORLD_R - 48) / dd; if (warnCD <= 0) { say('That\'s the edge of the ocean! Let\'s turn around.', 'me', 2.5); warnCD = 6; } }
    const g1 = gh(PLY.x, PLY.z); if (PLY.air) PLY.h += g0 - g1;
    if (m > .08 && mx * cf[0] + mz * cf[2] > -.4) camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 1.6 * m));
    // jump, then swim: tap to kick upwards, hold to keep swimming up
    if (input.jumpHit && !PLY.frozen) { if (!PLY.air) { PLY.vh = 7.5; PLY.air = true; SND.jump(); } else if (swimCD <= 0) { PLY.vh = Math.max(PLY.vh, 0) + 4.5; swimCD = .35; SND.swim(); } }
    input.jumpHit = false; swimCD -= dt;
    if (holding() && PLY.air && !PLY.frozen && PLY.launch <= 0) PLY.vh = Math.min(PLY.vh + 16 * dt, S.hat === 'propeller' ? 7.5 : 5.5);
    PLY.vh -= 10 * dt; if (PLY.air && PLY.launch <= 0) PLY.vh = Math.max(PLY.vh, -6);
    PLY.h += PLY.vh * dt;
    const top = Math.min(26, SURF - 2 - g1); if (PLY.h > top) { PLY.h = top; PLY.vh = Math.min(PLY.vh, 0); if (warnCD <= 0) { say('Too high for me! The sub can go further up.', 'me', 2.4); warnCD = 6; } }
    if (PLY.h <= 0) { PLY.h = 0; if (PLY.vh < -2 && PLY.air) shake = Math.min(.12, -PLY.vh * .01); PLY.vh = 0; PLY.air = false; PLY.launch = 0; }
  }
  if (!PLY.frozen && !paused && !PLY.ride) { airTick(dt); if (MODE !== 'walk') return; }
  const pos = mePos();
  if (Z) {
    for (const b of Z.bounce) if (!PLY.ride && PLY.h < .9 && PLY.vh <= 0 && Math.hypot(PLY.x - b.x, PLY.z - b.z) < b.r) { PLY.vh = b.pow * .62; PLY.air = true; b.t = 0;
      if (b.kind === 'cannon') { PLY.vel = [b.dir[0] * 11, b.dir[2] * 11]; PLY.yaw = Math.atan2(b.dir[0], b.dir[2]); PLY.launch = 3.2; SND.bonk(); shake = .5; } SND.boing();
      if (bonkCD <= 0) { bonkCD = 1.5; say(pick(b.kind === 'geyser' ? ['Wheeee!', 'Bubble ride!'] : b.kind === 'lava' ? ['WHOOSH!', 'Warm water ride!'] : b.kind === 'bass' ? ['Clam jump!', 'Boogie bounce!'] : b.kind === 'cannon' ? ['KA-BOOOM!', 'I\'m a cannonball!'] : b.kind === 'cloud' ? ['So squishy!', 'Sponge jump!'] : ['Boing!', 'Boing boing!', 'Wheee!']), 'me', 1.4); } }
    if (PLY.h < 3.5 && !PLY.ride) { const solids = [...Z.solids, { c: Z.homePos, r: 1.2 }];
      if (Z.train) for (let k = 0; k < 4; k++) { const c = carPos(Z, k); if (d2(pos, c) < 2.3) { const a = Math.atan2(PLY.z - c[2], PLY.x - c[0]); PLY.x = c[0] + Math.cos(a) * 2.3; PLY.z = c[2] + Math.sin(a) * 2.3; if (bonkCD <= 0) { bonkCD = 2; SND.toot(); say('Toot toot! Hop ON the tram, not in front of it!', 'me', 2); } } }
      for (const s of solids) { const dx = PLY.x - s.c[0], dz = PLY.z - s.c[2], l = Math.hypot(dx, dz); if (l < s.r + .5 && l > 1e-4) { PLY.x = s.c[0] + dx / l * (s.r + .5); PLY.z = s.c[2] + dz / l * (s.r + .5); } } }
    for (const h of Z.hot) if (PLY.h < .2 && d2(pos, h.c) < h.r && hotCD <= 0) { hotCD = 1; PLY.vh = 9; PLY.air = true; SND.hot(); shake = .2; say(pick(['Hot hot HOT!', 'Ouchie, hot vent!', 'Toasty toes!']), 'me', 1.4); }
    stepTiles(Z, pos);
    const q = curQ(Z), canPlay = open_(Z);
    if (canPlay && q && (q.type === 'collect' || q.type === 'find')) q.items.forEach((it, i) => { if (!it.got && dist(add(pos, [0, .8, 0]), it.pos) < (it.h > 3 ? 3.4 : 2.4)) pickUp(Z, q, i); });
    if (canPlay && !S.secrets.includes(Z.id) && dist(add(pos, [0, .8, 0]), at(Z.secret[0], Z.secret[1], 1.6)) < 2.4) { S.secrets.push(Z.id); save(); hud(); checkDivers(); pop($('#stickers')); SND.win(); burst(pos, [0, 1, 0], 30); banner('Secret sticker! 🏅', `${S.secrets.length} of ${ZONES.length} found`); say('A golden sticker! Shiny!', 'me', 2.5); }
    if (RACE && RACE.Z === Z) raceStep(Z, pos, dt);
  }
  // jellyfish are bouncy
  for (const r of ROCKS) { const d = dist(add(pos, [0, .9, 0]), r.p), m = r.s * 1.05 + .7; if (d < m) { if (pos[1] + .9 > r.p[1] + r.s * .3 && PLY.vh <= 1) { PLY.vh = 11; PLY.air = true; SND.boing(); r.boing = 0; if (bonkCD <= 0) { bonkCD = 1.2; say(pick(['Jelly bounce!', 'Boing!', 'Wobbly!']), 'me', 1.2); } }
    else { const a = Math.atan2(PLY.z - r.p[2], PLY.x - r.p[0]); PLY.x = r.p[0] + Math.cos(a) * m; PLY.z = r.p[2] + Math.sin(a) * m; } } }
  worldTouch(pos, 0, false);
  // what can I use here?
  use = null; let bd = 3.6; const opts = [];
  if (Z) { opts.push({ c: Z.homePos, label: `💬 Talk to ${CH[Z.who].name.split(' ')[0]}`, go: () => talkResident(Z) });
    opts.push({ c: Z.airPos, label: '🫧 Air station', go: () => openFuel(Z) });
    if (Z.train && !PLY.ride) { let bk = 0, bdd = 1e9; for (let k = 1; k < 4; k++) { const d = d2(pos, carPos(Z, k)); if (d < bdd) { bdd = d; bk = k; } } if (bdd < 4.2) opts.push({ c: carPos(Z, bk), label: '🚋 Hop on the tram!', go: () => startRide(Z), r: 4.2 }); }
    const q = curQ(Z); if (open_(Z) && q && q.type === 'visit') q.items.forEach((it, i) => { if (!it.got) opts.push({ c: it.pos, label: `💬 Talk to the ${NPCNAME[q.mesh]}`, go: () => talkNpc(Z, q, i) }); }); }
  for (const a of AIRS) if (d2(pos, a.pos) < 20) { opts.push({ c: a.pos, label: '🫧 Air station', go: () => openFuel(a.Z) });
    const dx = PLY.x - a.x, dz = PLY.z - a.z, l = Math.hypot(dx, dz); if (l < 1.8 && l > 1e-4 && PLY.h < 3) { PLY.x = a.x + dx / l * 1.8; PLY.z = a.z + dz / l * 1.8; } }
  if (!SUB.call) opts.push({ c: SUB.pos, label: '🟡 Hop in the sub', go: hopIn, r: 4.6 });
  for (const o of opts) { const d = dist(pos, o.c); if (d < (o.r || bd)) { bd = d; use = o; } }
  if (use && !PLY.frozen) { landB.hidden = false; landB.textContent = use.label; } else landB.hidden = true;
  $('#roepB').hidden = SUB.call || dist(pos, SUB.pos) < 25 || PLY.ride;
  PLY.anim = PLY.ride ? 'zit' : PLY.air && PLY.h > 1 ? (PLY.mv > .25 || PLY.vh > 1 ? 'zwem' : 'drijf') : PLY.mv > .12 ? 'loop' : use && PLY.mv < .2 ? 'zwaai' : 'sta';
}
function airTick(dt) {
  S.fuel = Math.max(0, S.fuel - dt * 100 / AIR_SEC); save();
  if ((hudT -= dt) <= 0) { hudT = .5; hud(); }
  if (S.fuel < 30 && airWarn >= 30) { SND.bad(); say('My air bottle is getting low! Let\'s find an air station 🫧', 'me', 3.5); hint('🫧 Air for 1½ minutes — follow the 🫧 to the nearest air station!', 4.5); }
  if (S.fuel < 10 && airWarn >= 10) { SND.bad(); SND.bad(); say('Hurry! Almost out of air!', 'me', 3); }
  airWarn = S.fuel;
  if (S.fuel <= 0) rescue();
}
function rescue() {
  const me = mePos(), side = [Math.cos(PLY.yaw), 0, -Math.sin(PLY.yaw)]; SUB.call = false; SUB.pos = add(add(me, mul(side, 2.5)), [0, 1.6, 0]); SUB.yaw = PLY.yaw;
  burst(SUB.pos, [0, 1, 0], 30); SND.call(); S.fuel = 30; airWarn = 30; save(); hud();
  banner('Out of air! 🫧', 'Your sub came to the rescue'); PLY.frozen = false; hopIn();
  setTimeout(() => say('Phew! That was close. Let\'s fill up at an air station!', 'me', 3.5), 1500);
}
const nearAir = p => { let best = null, bd = 1e9; for (const Z of ZONES) { const d = dist(p, Z.airPos); if (d < bd) { bd = d; best = { pos: Z.airPos, Z }; } } for (const a of AIRS) { const d = dist(p, a.pos); if (d < bd) { bd = d; best = a; } } return best; };
const randDirM = () => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
function burst(at_, n, count = 24) { for (let i = 0; i < count; i++) { const d = V.norm(add(randDirM(), mul(n, 1.2))); confetti.push({ p: [...at_], v: mul(d, 5 + Math.random() * 6), t: 0, c: pick([[1, .85, .2], [1, .4, .7], [.3, .85, 1], [.4, 1, .5]]), n }); } }

/* ---------- things out in the open water ---------- */
function worldTouch(pos, rad, inSub) {
  for (const s of STARS) if (!s.got && dist(pos, s.p) < rad + 1.6) { s.got = 40; S.stars++; save(); SND.star(); pop($('#sterren')); hud(); }
  for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && dist(pos, s.p) < rad + 2.4) { s.beam = .001; s.to = inSub; SND.baa(); }
  for (const r of RINGS) if (r.t <= 0 && dist(pos, r.p) < rad + 1.7) { r.t = 25; S.stars += 2; save(); hud(); SND.ring(); burst(r.p, [0, 1, 0], 14); pop($('#sterren')); say(pick(['Whoosh! +2 ⭐', 'Ring dash! +2 ⭐', 'Swoosh! +2 ⭐']), 'me', 1.3); }
  for (const c of CHESTS) if (!S.chests.includes(c.id) && d2(pos, c.p) < rad + 2.4 && pos[1] - c.p[1] < 3.5) { if (inSub) { if (warnCD <= 0) { hint('🧰 A treasure chest! Hop out of the sub to open it.', 3); warnCD = 5; } } else openChest(c); }
}
function openChest(c) {
  S.chests.push(c.id); S.stars += 5; save(); hud(); checkDivers(); SND.chest(); burst(add(c.p, [0, 1, 0]), [0, 1, 0], 34); shake = .2;
  banner('Treasure! 🧰', `+5 ⭐ · ${S.chests.length} of ${CHESTS.length} chests`); say(pick(['Treasure!!', 'Shiny pearls!', 'Look at all that gold!']), 'me', 2.2);
}
function schoolsTick(dt) {
  const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const sc of SCHOOLS) { sc.ph += dt;
    const t = at(sc.home[0] + Math.sin(sc.ph * .13) * 22, sc.home[1] + Math.cos(sc.ph * .11) * 22, 5 + Math.sin(sc.ph * .3) * 2);
    let want = mul(V.norm(V.sub(t, sc.c)), 3); const d = dist(me, sc.c);
    if (d < 10) want = add(want, mul(V.norm(V.sub(sc.c, me)), 14 * (1 - d / 10) + 4));
    sc.v = mix3(sc.v, want, 1 - Math.exp(-dt * 2)); sc.c = add(sc.c, mul(sc.v, dt)); sc.c[1] = Math.max(sc.c[1], gh(sc.c[0], sc.c[2]) + 1.5); }
}

/* ---------- the submarine ---------- */
function drive(dt) {
  const [sx, sy] = stickXY(), want = holding();
  boosting = want && S.fuel > 0;
  if (want && S.fuel <= 0 && warnCD <= 0) { say('No air left for turbo! Fill up at an air station.', 'me', 3.5); warnCD = 6; }
  if (boosting) { S.fuel = Math.max(0, S.fuel - dt * 5); save(); hud(); }
  SUB.yaw -= sx * 1.6 * dt;
  SUB.pitch = clamp(SUB.pitch - sy * 1.0 * dt, -.8, .8); if (Math.abs(sy) < .1) SUB.pitch *= 1 - .9 * dt;
  SUB.roll = lerp(SUB.roll, sx * .5, 1 - Math.exp(-dt * 5));
  SUB.speed = lerp(SUB.speed, boosting ? 40 : 17, 1 - Math.exp(-dt * (boosting ? 1.6 : 1.1)));
  const f = fwd(SUB.yaw, SUB.pitch);
  SUB.pos = add(SUB.pos, mul(add(mul(f, SUB.speed), SUB.push), dt)); SUB.push = mul(SUB.push, Math.exp(-dt * 2.5));
  const g = gh(SUB.pos[0], SUB.pos[2]); if (SUB.pos[1] < g + 1.8) { SUB.pos[1] = g + 1.8; if (SUB.pitch < .1) SUB.pitch = lerp(SUB.pitch, .2, 1 - Math.exp(-dt * 4)); }
  if (SUB.pos[1] > SURF) { SUB.pos[1] = SURF; SUB.pitch = Math.min(SUB.pitch, 0); if (warnCD <= 0) { say('That\'s the surface! Back down we go.', 'me', 2.5); warnCD = 8; } }
  const dd = Math.hypot(SUB.pos[0], SUB.pos[2]); if (dd > WORLD_R - 45) { SUB.pos[0] *= (WORLD_R - 45) / dd; SUB.pos[2] *= (WORLD_R - 45) / dd; SUB.yaw += angDiff(Math.atan2(-SUB.pos[0], -SUB.pos[2]), SUB.yaw) * (1 - Math.exp(-dt * 2)); if (warnCD <= 0) { say('That\'s the edge of the ocean! Turning back...', 'me', 3); warnCD = 8; } }
  for (const Z of ZONES) { if (d2(SUB.pos, at(Z.c[0], Z.c[1])) > Z.r * 1.4) continue;
    for (const s of Z.solids) { const c = add(s.c, [0, 1, 0]), d = dist(SUB.pos, c), m = s.r + 1.6; if (d < m) { const n = V.norm(V.sub(SUB.pos, c)); SUB.pos = add(c, mul(n, m)); SUB.push = mul(n, 10); SUB.speed *= .4; bonk(); } } }
  for (const r of ROCKS) { const d = dist(SUB.pos, r.p), m = r.s * 1.1 + 1.4; if (d < m) { const n = V.norm(V.sub(SUB.pos, r.p)); SUB.pos = add(r.p, mul(n, m)); SUB.push = mul(n, 12); SUB.speed *= .4; r.boing = 0; bonk(); } }
  worldTouch(SUB.pos, 1.5, true);
  landB.hidden = false; landB.textContent = ZH && open_(ZH) ? `🧒 Hop out at ${ZH.name}` : '🧒 Hop out';
}
function bonk() { shake = .4; if (bonkCD > 0) return; bonkCD = 1.2; SND.bonk(); say(pick(['Bonk! Sorry!', 'Oopsie!', 'Blub! Who put that there?!', 'Squishy! Sorry, jellyfish!']), 'me', 1.6); }
function hopIn() {
  if (MODE !== 'walk' || PLY.frozen) return; RACE = null; $('#kijk').hidden = peekT <= 0;
  TR = { k: 'in', t: 0, from: mePos() }; MODE = 'enter'; controls('none'); landB.hidden = true; $('#roepB').hidden = true; SND.hop();
  SUB.yaw = PLY.yaw; SUB.pitch = 0; SUB.speed = 0;
}
function hopOut() {
  if (MODE !== 'sub') return; SUB.speed = 0; SUB.push = [0, 0, 0]; SUB.pitch = 0; SUB.roll = 0; boosting = false;
  const side = [Math.cos(SUB.yaw), 0, -Math.sin(SUB.yaw)];
  PLY.x = SUB.pos[0] + side[0] * 2.6; PLY.z = SUB.pos[2] + side[2] * 2.6; PLY.h = Math.max(0, SUB.pos[1] - 1 - gh(PLY.x, PLY.z)); PLY.vh = 3; PLY.air = PLY.h > 0; PLY.vel = [0, 0]; PLY.yaw = SUB.yaw; camYaw = SUB.yaw;
  MODE = 'walk'; controls('walk'); SND.hop(); kidHop = 0; missionCard();
  if (ZH && open_(ZH) && curQ(ZH)) setTimeout(() => { if (MODE === 'walk' && ZH) say(`Let's find ${CH[ZH.who].name.split(' ')[0]}!`, 'me', 2.2); }, 600);
}
function callSub() { if (MODE !== 'walk' || SUB.call) return; SUB.call = true; SND.call(); hint('📣 Your sub is on its way!', 2.5); $('#roepB').hidden = true; }
function subTick(dt) {
  if (SUB.call) { const me = mePos(), side = [Math.cos(PLY.yaw), 0, -Math.sin(PLY.yaw)], tgt = add(add(me, mul(side, 3)), [0, 1.8, 0]); tgt[1] = Math.max(tgt[1], gh(tgt[0], tgt[2]) + 1.8);
    const d = V.sub(tgt, SUB.pos), l = len(d);
    if (l < 1.2) { SUB.call = false; SUB.pitch = 0; SND.toot(); }
    else { const sp = Math.min(l * 3, 48); SUB.pos = add(SUB.pos, mul(d, sp * dt / l)); SUB.yaw += angDiff(Math.atan2(d[0], d[2]), SUB.yaw) * (1 - Math.exp(-dt * 5)); SUB.pitch = lerp(SUB.pitch, clamp(Math.asin(d[1] / l), -.6, .6), 1 - Math.exp(-dt * 3));
      SUB.pos[1] = Math.max(SUB.pos[1], gh(SUB.pos[0], SUB.pos[2]) + 1.8); } }
}

/* ---------- arriving at a place ---------- */
function zoneTick(dt) {
  const p = MODE === 'sub' ? SUB.pos : mePos(), Z = zoneAt(p[0], p[2], ZH ? 1.3 : 1.15);
  if (Z !== lastZ) {
    lastZ = ZH = Z; tEndRace();
    if (Z) { syncItems(Z); tilesSetup(Z); const first = !S.visited[Z.id];
      if (first) { S.visited[Z.id] = 1; save(); checkDivers(); }
      banner(`${ZEM[Z.id]} ${Z.name}`, open_(Z) ? `home of ${CH[Z.who].name}` : '🔒 You can take a peek!');
      if (!open_(Z) && IN_APP) { peekT = 45; $('#kijk').hidden = false; $('#kijk .ik').textContent = '👀'; hint(`👀 You can explore ${Z.name} for 45 seconds`, 4); }
      else if (MODE === 'sub') setTimeout(() => { if (MODE === 'sub' && ZH === Z) hint(`Hop out of the sub to explore ${Z.name}!`, 3.5); }, 2500);
    } else { peekT = 0; $('#kijk').hidden = true; }
    missionCard();
  }
  if (Z && !open_(Z) && peekT > 0) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`;
    if (peekT <= 0) { PLY.frozen = true; landB.hidden = true; const ch = CH[Z.who]; $('#slotTitel').textContent = `Want to stay at ${Z.name}?`;
      $('#slotTekst').textContent = `${ch.name} has missions, a secret sticker and lots more to discover here. Unlock the whole ocean to play in all ${ZONES.length} places!`; $('#slot').hidden = false; act = { who: Z.who, t: 0 }; } }
  // greet the resident when you come close
  if (Z && MODE === 'walk' && !Z.hi && dist(mePos(), Z.homePos) < 9) { Z.hi = 1; const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd]();
    if (!open_(Z)) say(`${pick(ch.greet)} Unlock the whole ocean and I'll have missions for you!`, Z.who, 4.5);
    else { const q = curQ(Z); say(q ? pick(ch.greet) : 'Hello again, superstar!', Z.who, 4); if (q) setTimeout(() => { if (MODE === 'walk' && ZH === Z && curQ(Z) === q) say(q.intro, Z.who, 5); }, 4200); } }
  for (const Y of ZONES) if (Y !== Z && Y.hi) Y.hi = 0;
}
function pushOut(Z) { const p = MODE === 'sub' ? SUB.pos : mePos(), a = Math.atan2(p[2] - Z.c[1], p[0] - Z.c[0]), x = Z.c[0] + Math.cos(a) * Z.r * 1.4, z = Z.c[1] + Math.sin(a) * Z.r * 1.4;
  if (MODE === 'sub') SUB.pos = at(x, z, 4); else { PLY.x = x; PLY.z = z; PLY.h = 0; PLY.vel = [0, 0]; PLY.yaw = a; camYaw = a; } }
$('#slotTerug').addEventListener('click', () => { $('#slot').hidden = true; PLY.frozen = false; if (ZH && !open_(ZH)) pushOut(ZH); QZ = null; });
landB.addEventListener('click', () => { if (MODE === 'sub') return hopOut(); if (MODE === 'walk' && use) use.go(); });
$('#roepB').addEventListener('click', callSub);

/* ---------- buying the whole ocean (app only) ---------- */
const PRODUCT = 'be.agvit.subsquad.ocean'; let priceTxt = '€2.99', NP = null;
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } }; // the native bridge exposes plugins as Capacitor.Plugins (no @capacitor/core bundled)
if (IN_APP) { try { NP = capPlugin('NativePurchases'); } catch (e) {} }
const owns = l => (l || []).some(p => p && p.productIdentifier === PRODUCT && (p.purchaseState == null || p.purchaseState === '1' || p.purchaseState === 'PURCHASED' || p.purchaseState === 1));
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) unlockAll(); } catch (e) {}
  try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; $('#slotKoop').textContent = `🌊 Unlock the whole ocean · ${priceTxt}`; } } catch (e) {} }
function bought() { unlockAll(); $('#slot').hidden = true; SND.win(); banner('The whole ocean is yours! 🌊', 'All places unlocked'); peekT = 0; $('#kijk').hidden = true; PLY.frozen = false; if (ZH) { syncItems(ZH); tilesSetup(ZH); } missionCard(); }
$('#slotKoop').addEventListener('click', async () => {
  const m = $('#slotMsg'); if (!NP) { m.textContent = 'Buying works in the app.'; return; }
  m.textContent = 'One moment…'; $('#slotKoop').disabled = true;
  try { await NP.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); m.textContent = ''; bought(); }
  catch (e) { const t = String(e && (e.message || e.code) || ''); m.textContent = /cancel|1$/i.test(t) ? '' : 'That didn\'t work. Please try again.'; }
  $('#slotKoop').disabled = false; });
$('#slotHerstel').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) return; m.textContent = 'Checking…'; try { await NP.restorePurchases(); } catch (e) {} await checkBuy(); if (S.unlocked) { m.textContent = ''; bought(); } else m.textContent = 'No purchase found.'; });
$('#slotCodeB').addEventListener('click', () => { $('#slotCode').hidden = false; setTimeout(() => $('#slotIn').focus(), 50); });
$('#slotOk').addEventListener('click', () => { if (parseInt($('#slotIn').value, 10) === 58204617) { bought(); } else { SND.bad(); $('#slotMsg').textContent = 'That code is not right.'; $('#slotIn').value = ''; } });
checkBuy();

/* ---------- quiz panel: air station and mission questions ---------- */
let QZ = null;
function closePanels() { $('#quiz').hidden = $('#slot').hidden = true; QZ = null; PLY.frozen = false; }
$('#opstijgen').addEventListener('click', () => { closePanels(); });
function openFuel(Z) { QZ = { kind: 'fuel', Z }; PLY.frozen = true; $('#quiz').hidden = false; $('#opstijgen').textContent = '✔ Done'; nextFuelQ(); hud(); }
function nextFuelQ() {
  if (!QZ) return; const full = S.fuel >= 100;
  $('#opstijgen').className = full ? 'knop groot' : 'knop licht';
  $('#qTitel').textContent = full ? 'Tank full! Bonus stars:' : '🫧 Air station';
  $('#qTeller').textContent = full ? '+1 ⭐ each' : '+20 🫧 each';
  showQ(makeQ(QZ.Z), ok => { if (ok) { S.fuel = Math.min(100, S.fuel + 20); S.stars++; save(); hud(); pop($('#sterren')); SND.good(); setTimeout(nextFuelQ, 900); } });
}
function openMission(Z, q, onWin, who) {
  QZ = { kind: 'mission', Z }; PLY.frozen = true; $('#quiz').hidden = false;
  $('#qTitel').textContent = `${q.icon} ${q.title}`; $('#qTeller').textContent = '';
  $('#opstijgen').textContent = '✖ Later'; $('#opstijgen').className = 'knop licht'; $('#qTank').hidden = true;
  const Qd = q.ask(), fmt = Qd.fmt || String;
  showQ({ q: Qd.q, c: choices(Qd.a, Qd.step || 1, fmt, 0) }, ok => { if (ok) { SND.good(); setTimeout(() => { closePanels(); onWin(); }, 800); } else say(pick(CH[Z.who].bad), who || Z.who, 2.2); });
}
const shown = t => String(window.TR ? window.TR(t) : t).length; // how long the text is in the chosen language
function showQ(q, cb) {
  if (QZ && QZ.kind === 'fuel') $('#qTank').hidden = false;
  const v = $('#vraag'), box = $('#antw'); v.textContent = q.q; v.classList.toggle('lang', shown(q.q) > 34); box.innerHTML = ''; let busy = false;
  for (const c of q.c) { const b = document.createElement('button'), len = shown(c.t); b.textContent = c.t; if (len > 6) b.className = len > 14 ? 'klein mini' : 'klein';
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
  if (r < .15) { const o = pick(ZONES.filter(q => q !== Z)), d = r10(Math.hypot(Z.c[0] - o.c[0], Z.c[1] - o.c[1])), done = r10(d * (.2 + Math.random() * .6)) % d || 10;
    return { q: `${o.name} is ${d} metres away. You already swam ${done} metres. How many metres are left?`, c: choices(d - done, 10, v => v + ' m', 10) }; }
  if (r < .27) { const s = R_(1, 9), d = R_(1, 3), h = v => ((v - 1 + 12) % 12) + 1;
    return { q: `You dive off at ${s} o'clock. ${d > 1 ? `The trip takes ${d} hours.` : 'The trip takes 1 hour.'} When do you arrive?`, c: choices(s + d, 1, v => h(v) + ' o\'clock', 1) }; }
  if (r < .37) { const a = R_(2, 9) * 10, b = R_(1, 4) * 5; return { q: `The sub is ${a} metres deep. It dives ${b} metres deeper. How deep is it now?`, c: choices(a + b, 5, v => v + ' m', 5) }; }
  const tab = (t, a) => ({ q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) });
  switch (Z.id) {
    case 'cheese': { const a = R_(2, 12), b = R_(1, 9); return { q: `${a} + ${b} = ?`, c: choices(a + b, 1) }; }
    case 'jelly': return tab(pick([2, 5, 10]), R_(1, 10));
    case 'fizz': { const a = R_(11, 30), b = R_(2, 9); return { q: `${a} − ${b} = ?`, c: choices(a - b, 1) }; }
    case 'disco': return tab(pick([3, 4]), R_(2, 10));
    case 'icecream': { const a = R_(20, 60), b = R_(10, 30); return { q: `${a} + ${b} = ?`, c: choices(a + b, 1) }; }
    default: return tab(R_(6, 9), R_(2, 10));
  }
}

/* ---------- missions ---------- */
function missionDone(Z, q) {
  const before = rankOf(doneCount()); const st = qs(Z); st.i++; st.got = []; S.stars += 5;
  const after = rankOf(doneCount()); if (after !== before) setTimeout(() => { banner(`New rank! 🎖️`, after[1]); SND.win(); }, 2600); S.fuel = 100; save(); hud(); syncItems(Z); tilesSetup(Z);
  SND.win(); banner('Mission complete!', '+5 ⭐ and a full air tank'); burst(mePos(), [0, 1, 0]); act = { who: Z.who, t: 0 }; kidHop = 0;
  const nq = curQ(Z);
  say(nq ? `Thank you!! ${CH[Z.who].good[0]} I have another job for you...` : 'You did ALL my missions! You\'re a superstar!', Z.who, 3.5);
  if (nq) setTimeout(() => { if (MODE === 'walk' && ZH === Z) { say(nq.intro, Z.who, 5); missionCard(); } }, 3600);
  missionCard(); pop(missie); checkDivers(); if (NETS) NETS.kamer.stuur({ t: 'done', id: ME.id, title: q.title });
}
function talkResident(Z) {
  const ch = CH[Z.who]; act = { who: Z.who, t: 0 }; SND[ch.snd]();
  if (!open_(Z)) return say(`${pick(ch.greet)} Unlock the whole ocean and I'll have missions for you!`, Z.who, 4);
  const q = curQ(Z), rq = Z.quests.find(x => x.type === 'race');
  if (q && q.type === 'race' && !RACE) { say('Ready? Go go GO!', Z.who, 2); return startRace(Z, q); }
  if (!q && rq && !RACE) { say(`Race again? Your record is ${S.best[Z.id]} seconds!`, Z.who, 2.5); return startRace(Z, rq); }
  if (!q) return say(pick(ch.good) + ' Have you found my secret golden sticker yet?', Z.who, 3.5);
  if (ready(Z, q)) return openMission(Z, q, () => missionDone(Z, q));
  if (q.type === 'visit') return say(`${q.intro} You've helped ${qs(Z).got.length} so far.`, Z.who, 4);
  say(q.intro, Z.who, 4.5);
}
function pickUp(Z, q, i) {
  const st = qs(Z); if (st.got.includes(i)) return; st.got.push(i); q.items[i].got = true; save();
  SND.pick(); burst(add(q.items[i].pos, [0, 1, 0]), [0, 1, 0], 10);
  const who = CH[Z.who].name.split(' ')[0];
  if (q.type === 'find') { say(pick(['Found it!', 'Yay, there it is!', 'Got it!']) + ` Let's bring it to ${who}!`, 'me', 3); banner('Found it! 🎉'); }
  else if (st.got.length >= q.need) { say(`That's all of them! Back to ${who}!`, 'me', 3); banner(`${q.need}/${q.need}! 🎉`); }
  missionCard(); pop(missie);
}
function talkNpc(Z, q, i) {
  npcAct[i] = 0;
  ({ clown: SND.blub, chick: SND.brr, babydragon: SND.achoo, parrot: SND.squawk, soldier: SND.toot, bug: () => SND.note(4) })[q.mesh]();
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

/* ---------- the Bubble Express (Lost City) ---------- */
const TRAIN_SPD = .26;
const trainA = () => time * TRAIN_SPD;
const carAng = k => trainA() - k * .058;
const carPos = (Z, k, off = .3) => { const a = carAng(k); return at(Z.c[0] + Math.cos(a) * Z.trainR, Z.c[1] + Math.sin(a) * Z.trainR, off); };
const carDir = k => { const a = carAng(k); return [-Math.sin(a), 0, Math.cos(a)]; };
function startRide(Z) { PLY.ride = { acc: 0 }; PLY.vel = [0, 0]; SND.toot(); say('All aboard! Toot toot!', 'me', 2); hint('Hold on tight! Press SWIM to hop off.', 3); }
function rideStep(Z, dt) {
  const p = carPos(Z, 1); PLY.x = p[0]; PLY.z = p[2]; PLY.h = .95; PLY.vh = 0; PLY.air = false; PLY.mv = 0; const d = carDir(1); PLY.yaw = Math.atan2(d[0], d[2]);
  camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 3)); PLY.ride.acc += dt * TRAIN_SPD;
  if (input.jumpHit) { input.jumpHit = false; PLY.ride = null; PLY.x -= Math.cos(carAng(1)) * 2.2; PLY.z -= Math.sin(carAng(1)) * 2.2; PLY.vh = 7; PLY.air = true; return; }
  if (PLY.ride.acc >= TAU) { PLY.ride = null; PLY.x -= Math.cos(carAng(1)) * 2.4; PLY.z -= Math.sin(carAng(1)) * 2.4; PLY.h = .3; PLY.vh = 6; PLY.air = true; banner('Round the city! 🏛️'); SND.win();
    const q = curQ(Z); if (open_(Z) && q && q.type === 'ride') setTimeout(() => openMission(Z, q, () => missionDone(Z, q)), 900); else say('What a ride! Again? Toot toot!', 'me', 2.5); }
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
    if (curQ(Z) === q) setTimeout(() => missionDone(Z, q), 1500); else say(rec ? 'WOW! A new record! Splash-tastic!' : `Great race! Can you beat ${best} seconds?`, Z.who, 3);
    missionCard();
  } else if (RACE.t <= 0) { const n = RACE.got; RACE = null; $('#kijk').hidden = true; SND.bad(); banner('Time\'s up! ⏱', `You got ${n} of 10`); say('So close! Talk to me to try again!', Z.who, 3); missionCard(); }
}

/* ---------- wardrobe: divers, shirts, hats, sub paint ---------- */
const SQ = ['🟥', '🟧', '🟨', '🟩', '🩵', '🟦', '🟪', '🩷'];
const SHOP = {
  diver: DIVERS.map(d => ({ id: d.id, name: d.name, price: 0, need: d.need })),
  shirt: [{ id: null, em: '👕', name: 'Own colour', price: 0 }, ...TRUI.map((c, i) => ({ id: i, em: SQ[i], name: `${TRUINAAM[i]} shirt`, price: 8 }))],
  hat: [{ id: null, em: '🙂', name: 'No hat', price: 0 }, { id: 'party', em: '🥳', name: 'Party hat', price: 10 }, { id: 'cowboy', em: '🤠', name: 'Cowboy hat', price: 15 }, { id: 'chef', em: '👨‍🍳', name: 'Chef\'s hat', price: 15 },
    { id: 'pirate', em: '🏴‍☠️', name: 'Pirate hat', price: 20 }, { id: 'propeller', em: '🚁', name: 'Propeller cap', price: 30, note: 'Swim faster!' }, { id: 'wizard', em: '🧙', name: 'Wizard hat', price: 35 }, { id: 'crown', em: '👑', name: 'Golden crown', price: 60 }],
  paint: [{ id: null, em: '🟡', name: 'Classic', price: 0 }, { id: 'mint', em: '🟢', name: 'Mint', price: 15, tint: [.65, 1.2, .9] }, { id: 'pink', em: '🩷', name: 'Bubblegum', price: 15, tint: [1.3, .65, 1.0] },
    { id: 'gold', em: '🟠', name: 'Gold', price: 25, tint: [1.25, 1.0, .45] }, { id: 'galaxy', em: '🟣', name: 'Deep purple', price: 30, tint: [.75, .6, 1.35] }, { id: 'ninja', em: '⚫', name: 'Ninja', price: 40, tint: [.42, .42, .52] }]
};
const RANKS = [[0, 'Cadet Diver'], [3, 'Bubble Rookie'], [6, 'Sub Pilot'], [10, 'Reef Explorer'], [15, 'Wave Rider'], [21, 'Ocean Hero'], [28, 'Captain of the Seas'], [36, 'Legend of the Deep']];
const TOTAL_M = ZONES.reduce((a, Z) => a + Z.quests.length, 0);
const doneCount = () => ZONES.reduce((a, Z) => a + Math.min((S.quest[Z.id] || { i: 0 }).i, Z.quests.length), 0);
const rankOf = n => RANKS.reduce((r, x) => n >= x[0] ? x : r, RANKS[0]);
let kastTab = 'diver', paused = false;
const NEEDTXT = { visits: 'Visit {n} places', missions: 'Finish {n} missions', sheep: 'Rescue {n} baby turtles', stickers: 'Find {n} golden stickers', days: 'Play on {n} different days', chests: 'Open {n} treasure chests' };
function needHave(k) { return k === 'visits' ? Object.keys(S.visited).length : k === 'missions' ? doneCount() : k === 'sheep' ? S.sheep.length : k === 'stickers' ? S.secrets.length : k === 'chests' ? S.chests.length : S.days.length; }
function diverOpen(d) { if (!d.need) return true; const [k, n] = Object.entries(d.need)[0]; return needHave(k) >= n; }
function checkDivers() { for (const d of DIVERS) if (!S.divers.includes(d.id) && diverOpen(d)) { S.divers.push(d.id); save(); setTimeout(() => { banner('New diver unlocked! 🎉', `${d.name} — pick them in the wardrobe`); SND.win(); }, 3200); } }
const PORTRAIT = {};
function portrait(look) { const k = lookKey(look); if (PORTRAIT[k]) return PORTRAIT[k];
  try { PORTRAIT[k] = E.icon(() => drawKid(look, { M: T(0, 0, 0, 0, .35, 0), t: 1, anim: 'sta', mood: 'lach' }), { eye: [0, 1.3, 3.1], at: [0, 1.02, 0], fov: .62, near: .1, far: 20 }, { ...ENV, ocean: false, fogD: 0 }, 128); } catch (e) { PORTRAIT[k] = ''; }
  return PORTRAIT[k]; }
function openKast() { paused = true; PLY.frozen = true; $('#kast').hidden = false; drawKast(); }
function drawKast() {
  const n = doneCount(), rk = rankOf(n), nx = RANKS.find(x => x[0] > n);
  $('#kastSter').textContent = `⭐ ${S.stars}`;
  $('#rang').innerHTML = `Diver rank<b>🎖️ ${rk[1]}</b>${n} of ${TOTAL_M} missions done${nx ? ` · ${nx[0] - n} more to become <u>${nx[1]}</u>` : ' · you are a legend!'}<i style="--w:${Math.round(n / TOTAL_M * 100)}%"></i>`;
  document.querySelectorAll('#kast .tab').forEach(b => b.classList.toggle('aan', b.dataset.t === kastTab));
  const grid = $('#kastGrid'); grid.innerHTML = '';
  if (!S.unlocked) { const u = document.createElement('button'); u.className = 'knop groot'; u.style.cssText = 'grid-column:1/-1;font-size:20px'; u.textContent = '🌊 Unlock all places';
    u.onclick = () => { $('#kast').hidden = true; paused = false; $('#slotTitel').textContent = 'Unlock the whole ocean'; $('#slotTekst').textContent = `7 more places with 27 missions, golden stickers, the Bubble Express, a sunken pirate cove, a rainbow race and lots more. One purchase, no ads, no subscriptions.`; $('#slot').hidden = false; }; grid.append(u); }
  for (const it of SHOP[kastTab]) {
    if (kastTab === 'diver') { const d = DIVERS.find(x => x.id === it.id), open = S.divers.includes(it.id) || diverOpen(d), on = S.diver === it.id, el = document.createElement('div');
      let need = ''; if (!open) { const [k, n] = Object.entries(it.need)[0]; need = `<small>🔒 ${NEEDTXT[k].replace('{n}', n)} (${Math.min(needHave(k), n)}/${n})</small>`; }
      el.className = 'ding2' + (on ? ' op' : '') + (!open ? ' duur' : '');
      const img = portrait(diverLook(it.id, on ? S.shirt : null));
      el.innerHTML = `<span class="em">${img ? `<img src="${img}" alt="" style="width:64px;height:64px;${open ? '' : 'filter:brightness(0) opacity(.35)'}">` : '🧒'}</span><span>${open ? esc(it.name) : '???'}</span>${need}<button class="kn">${on ? '✔ Diving' : open ? 'Pick' : '🔒 Locked'}</button>`;
      el.querySelector('button').onclick = () => { if (!open) { SND.bad(); return; } if (!S.divers.includes(it.id)) S.divers.push(it.id); S.diver = it.id; save(); SND.pick(); drawKast(); if (NETS) NETS.kamer.track(); };
      grid.append(el); continue; }
    const own = it.price === 0 || S.owned.includes(kastTab + ':' + it.id), on = S[kastTab] === it.id, el = document.createElement('div');
    el.className = 'ding2' + (on ? ' op' : '') + (!own && S.stars < it.price ? ' duur' : '');
    el.innerHTML = `<span class="em">${it.em}</span><span>${it.name}</span>${it.note ? `<small>${it.note}</small>` : ''}<button class="kn">${on ? '✔ Wearing' : own ? (kastTab === 'paint' ? 'Paint' : 'Wear') : `⭐ ${it.price}`}</button>`;
    el.querySelector('button').onclick = () => {
      if (!own) { if (S.stars < it.price) { hint(`You need ${it.price - S.stars} more ⭐ — do missions, open chests and swim through rings!`, 3); SND.bad(); return; }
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
const WORD = ['Panda', 'Koala', 'Mango', 'Kiwi', 'Banana', 'Turtle', 'Gecko', 'Lemur', 'Otter', 'Parrot', 'Dolphin', 'Squid', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const pickA = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newOffer = () => { offer = [pickA(ADJ), pickA(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { paused = true; PLY.frozen = true; if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen(); $('#samen').hidden = false;
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('subsquad-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { $('#samen').hidden = true; paused = false; PLY.frozen = !!QZ; }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your diver name</h3><p>This is the name your friends will see.</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Dive together in the same ocean — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">🌊 Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const names = [ME.naam + ' (you)', ...Object.values(friends).map(f => `🤿 ${f.name}`)];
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
  try { for (let k = 0; k < 6; k++) { const r = await NET.claim(offer[0], offer[1], offer[2]); if (r && r.id) { ME = { id: r.id, naam: r.naam, geheim: r.geheim }; localStorage.setItem('subsquad-player', JSON.stringify(ME)); SND.good(); spView = 'menu'; break; } offer[2] = 10 + Math.floor(Math.random() * 90); }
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
function drawSub(RM, paint, kidLook, hat, spin) {
  E.draw(rocketM, RM, paint && paint.tint ? { ...OL, tint: paint.tint } : OL);
  if (kidLook) drawKid(kidLook, { M: X(RM, basis([0, .12, -.6], [0, 0, -1], [0, 1, 0], .42)), t: time, anim: 'zit', hat, noGlass: true });
  E.draw(glassM, RM, { alpha: .3, noShadow: true });
  E.draw(flameM, X(RM, T(0, -1.9, 0, 0, spin, 0)), OL);
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c || f.mode === 'none') continue; if (dist(c.pos, camE) > 300) continue; const hat = f.hat ? HAT[f.hat] : null, look = diverLook(f.diver, f.shirt);
    if (f.mode === 'walk') drawKid(look, { M: T(...c.pos, 0, c.yaw, 0, 1.15), t: time + id.length, anim: f.emo && f.emo.e === '👋' ? 'zwaai' : c.anim, ph: f.ph, hat });
    else { const RM = X(T(...c.pos, -c.pitch, c.yaw, c.roll), T(0, 0, 0, Math.PI / 2)); drawSub(RM, SHOP.paint.find(x => x.id === f.paint), look, hat, time * (c.boost ? 40 : 18)); } }
}
function friendMarkers() {
  if (!NETS) return; const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue; const d = dist(fp, me);
    place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>🤿 ${esc(f.name)}</b><small></small>`, 'vriend'), add(fp, [0, 3, 0]), true, d > 30 ? Math.round(d) + ' m' : '', true); }
  if (myEmo && MODE === 'walk') place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(mePos(), [0, 3, 0]), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

/* ---------- start ---------- */
function placeStart() { const Z = ZONES[0], s = V.norm([Z.c[0] - Z.dock[0], 0, Z.c[1] - Z.dock[1]]);
  SUB.pos = add(Z.dockPos, [0, 1.6, 0]); SUB.yaw = Math.atan2(s[0], s[2]);
  PLY.x = Z.dock[0] + s[0] * 5 + s[2] * 2; PLY.z = Z.dock[1] + s[2] * 5 - s[0] * 2; PLY.yaw = Math.atan2(s[0], s[2]); camYaw = PLY.yaw; }
placeStart();
$('#start').addEventListener('click', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); startHum(); } catch (e) {}
  $('#titel').hidden = true; $('#balk').hidden = false; MODE = 'walk'; controls('walk'); hud(); checkDivers(); missionCard();
  if (!S.introDone) { S.introDone = 1; save(); setTimeout(() => hint('Walk with the stick · tap SWIM to jump and swim · hold it to swim up!', 5), 1200);
    setTimeout(() => { if (MODE === 'walk') hint('Your 🫧 air bottle lasts 5 minutes. Fill it up at an air station with sums!', 5.5); }, 9000);
    setTimeout(() => { if (MODE === 'walk') hint('Walk anywhere you like, or hop in your 🟡 sub to go fast!', 5); }, 18000); }
});

/* ---------- markers ---------- */
const merkDiv = $('#merkers');
for (const Z of ZONES) { Z.el = document.createElement('div'); Z.el.className = 'merk plek'; merkDiv.append(Z.el); }
for (const s of SHEEP) { s.el = document.createElement('div'); s.el.className = 'merk'; s.el.innerHTML = '<b>🐢</b>'; merkDiv.append(s.el); }
const subEl = document.createElement('div'); subEl.className = 'merk'; subEl.innerHTML = '<b>🟡</b><small></small>'; merkDiv.append(subEl);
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
    Z.el.classList.toggle('doel', Z === g); place(Z.el, at(Z.c[0], Z.c[1], 16), playing && Z !== ZH && d < 470, Math.round(d) + ' m', Z === g); }
  for (const s of SHEEP) place(s.el, add(s.p, [0, 2.2, 0]), playing && !S.sheep.includes(s.id) && !s.beam && dist(me, s.p) < 120, null, false);
  place(subEl, add(SUB.pos, [0, 2.6, 0]), MODE === 'walk' && dist(me, SUB.pos) > 14, Math.round(dist(me, SUB.pos)) + ' m', true);
  poolN = 0;
  if (MODE === 'walk' && ZH) {
    const Z = ZH, q = curQ(Z), canPlay = open_(Z);
    if (canPlay && q) {
      if (ready(Z, q)) place(poolEl('<b>💬</b><span class="pijl"></span>', 'ding doel'), add(Z.homePos, [0, 4.8, 0]), true);
      else if (q.type !== 'tiles' && q.type !== 'race') { let off = 0; q.items.map(it => ({ it, d: dist(me, it.pos) })).filter(o => !o.it.got).sort((x, y) => x.d - y.d).forEach(({ it }) => {
        const w = add(it.pos, [0, q.type === 'visit' ? 2.6 : 2, 0]), r = M4.pt(E.VP, w), onScr = r[3] > 0 && Math.abs(r[0] / r[3]) < .92 && Math.abs(r[1] / r[3]) < .86;
        if (onScr || off++ < 1) place(poolEl(`<b>${q.icon}</b>`, 'ding'), w, true); }); }
    }
    if (canPlay && q && q.type === 'tiles') Z.tiles.forEach(t => place(poolEl(`<b>${t.v}</b>`, 'tegel' + (t.lit ? ' aan' : '')), add(t.c, [0, 1.2, 0]), d2(me, t.c) < 30));
    if (RACE && RACE.Z === Z) RACE.items.forEach(it => { if (!it.got) place(poolEl('<b>⭐</b>', 'ding'), add(it.pos, [0, 1.4, 0]), true); });
  }
  if (MODE === 'walk' && S.fuel < 35) { const a = nearAir(me); if (a && dist(me, a.pos) > 4) place(poolEl('<b>🫧</b><small></small>', 'ding doel'), add(a.pos, [0, 4.4, 0]), true, Math.round(dist(me, a.pos)) + ' m'); }
  friendMarkers();
  for (let i = poolN; i < pool.length; i++) pool[i].style.opacity = 0;
}

/* ---------- under water ---------- */
const ENV = { ocean: true, sun: SUN, sunC: [1.35, 1.4, 1.3], sky: [.3, .45, .55], gnd: [.12, .16, .2], fog: [.05, .25, .38], fogD: .0042, top: [.3, .75, .9], deep: [.01, .07, .18], up: [0, 1, 0], cau: .9, lit: 1 };
let depthNow = 0;
function oceanTick(dt) {
  const tgt = clamp((10 - camE[1]) / 60, 0, 1); depthNow = lerp(depthNow, tgt, 1 - Math.exp(-dt * 1.5)); const u = depthNow;
  ENV.top = mix3([.35, .82, .95], [.05, .2, .42], u); ENV.deep = mix3([.02, .14, .3], [0, .015, .06], u);
  ENV.fog = mix3([.07, .36, .5], [.01, .07, .17], u); ENV.sky = mix3([.42, .62, .7], [.14, .22, .36], u); ENV.gnd = mix3([.2, .25, .26], [.05, .07, .13], u);
  ENV.sunC = mix3([1.45, 1.45, 1.3], [.8, .95, 1.2], u); ENV.cau = .8 * (1 - u * .7); ENV.lit = 1 - u * .75; ENV.fogD = lerp(.0055, .0085, u);
}
let propA = 0; const TRAIL = [];
function trailTick(dt, fl) {
  for (const b of TRAIL) { b.t += dt / 1.8; b.p = add(b.p, [Math.sin(b.t * 9 + b.s * 40) * dt * .8, dt * 3, 0]); }
  while (TRAIL.length && TRAIL[0].t >= 1) TRAIL.shift();
  if (fl > 0 && TRAIL.length < 160) { const RM = subM(); for (let k = 0; k < (fl > 1.2 ? 3 : 1); k++) TRAIL.push({ p: M4.pt(RM, [(rnd() - .5) * .8, -2.1 - rnd() * .4, (rnd() - .5) * .8]), t: 0, s: .08 + rnd() * .12 }); }
}
const DUST = Array.from({ length: 90 }, () => [rnd() * 60 - 30, rnd() * 30 - 15, rnd() * 60 - 30, rnd() * 9]);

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
  for (const r of ROCKS) if (r.boing != null) { r.boing += dt * 2; if (r.boing > 1) r.boing = null; }
  for (const Z of ZONES) for (const b of Z.bounce) b.t += dt;
  for (const s of SHEEP) if (s.beam) { s.beam += dt / .8; if (s.beam >= 1) { s.beam = 0; S.sheep.push(s.id); save(); hud(); checkDivers(); pop($('#schapen'));
    say(S.sheep.length >= sheepTotal ? 'ALL the baby turtles are safe! You\'re a shell-ebrity!' : pick(['Gotcha, little one!', 'Turtle-y safe!', 'Welcome aboard, little turtle!', 'Shell-tastic!']), 'me', 2.2); } }
  confetti = confetti.filter(c => (c.t += dt) < 1.6); for (const c of confetti) { c.v = add(c.v, mul(c.n, -12 * dt)); c.p = add(c.p, mul(c.v, dt)); }

  if (!paused) { if (MODE === 'walk') walk(dt); else if (MODE === 'sub') drive(dt); else if (MODE === 'enter') { TR.t += dt / .6; if (TR.t >= 1) { MODE = 'sub'; TR = null; controls('sub'); SUB.speed = 6; hint('Steer with the stick · hold TURBO to go fast · 🧒 Hop out to explore', 4); } }
    subTick(dt); if (MODE !== 'title') zoneTick(dt); schoolsTick(dt); }

  let eye, at_, fov = 1.0, k = 4;
  if (MODE === 'sub') { const f = fwd(SUB.yaw, SUB.pitch * .5); eye = add(add(SUB.pos, mul(f, -11)), [0, 4.2, 0]); at_ = add(add(SUB.pos, mul(f, 10)), [0, 1, 0]); fov = 1.0 + (SUB.speed - 17) / 23 * .18; k = 5; }
  else if (MODE === 'walk' || MODE === 'enter') { const p = MODE === 'enter' ? mix3(TR.from, SUB.pos, ease(Math.min(1, TR.t))) : mePos(), portrait = innerWidth < innerHeight, back = portrait ? 9.5 : 7.8, cf = [Math.sin(camYaw), 0, Math.cos(camYaw)];
    eye = add(add(p, mul(cf, -back)), [0, portrait ? 4.8 : 4, 0]); at_ = add(add(p, [0, 1.4, 0]), mul(cf, 4)); k = 6; }
  else { const a = time * .1, c = mePos(); eye = add(c, [Math.sin(a) * 13, 5 + Math.sin(time * .2) * 1.5, Math.cos(a) * 13]); at_ = add(c, [0, 2, 0]); }
  eye[1] = Math.max(eye[1], gh(eye[0], eye[2]) + 1.4);
  if (window.CAMX) { const c = window.CAMX(); eye = c[0]; at_ = c[1]; k = 60; }
  const s = 1 - Math.exp(-dt * k);
  if (MODE === 'title') { camE = eye; camA = at_; } else { camE = mix3(camE, eye, s); camA = mix3(camA, at_, Math.min(1, s * 1.4)); }
  camE[1] = Math.max(camE[1], gh(camE[0], camE[2]) + 1.2);
  const sh = shake > 0 ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0];
  if (hum) { const tgt = MODE === 'sub' ? (boosting ? .045 : .02) : 0; hum.g.gain.value = lerp(hum.g.gain.value, tgt, .1); hum.o.frequency.value = lerp(hum.o.frequency.value, boosting ? 58 : 38, .05); }
  oceanTick(dt); netTick(dt);
  trailTick(dt, MODE === 'sub' ? (boosting ? 1.6 : SUB.speed > 3 ? .75 : 0) : SUB.call ? 1 : 0);
  draw(); drawFriends();
  E.resize();
  E.render({ eye: add(camE, sh), at: camA, up: camU, fov, far: 900, near: .3, focus: MODE === 'sub' ? SUB.pos : mePos(), size: 22 }, ENV, time);
  markers(); bubble();
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  requestAnimationFrame(frame);
}
function bubble() {
  if (sayT <= 0) { praat.hidden = true; return; }
  sayT -= 1 / 60;
  let wp_;
  if (sayAt) wp_ = sayAt;
  else if (sayWho === 'me') wp_ = MODE === 'sub' ? add(SUB.pos, [0, 2.6, 0]) : add(mePos(), [0, 2.9, 0]);
  else { const Z = ZONES.find(q => q.who === sayWho); if (!Z) { praat.hidden = true; return; } wp_ = add(Z.homePos, [0, 4.2, 0]); }
  let q = E.project(wp_); praat.hidden = false;
  if (!q.ok || q.x < 0 || q.x > innerWidth || q.y < 60 || q.y > innerHeight - 40) q = { x: innerWidth / 2, y: (innerWidth < 640 ? 200 : 150) + praat.offsetHeight + 16 };
  const w = praat.offsetWidth / 2;
  praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 175, innerHeight) + "px";
}

/* ---------- drawing ---------- */
const ITEM = { shell: shellM, sock: sockM, yarn: yarnM, jstar: starfishM, bubble: bubbleM, crown: crownM, goldshell: shellM, conch: conchM, egg: eggM, fire: pearlM, gem: gemM, scoop: iceM, cherry: pearlM, bone: toothM, leaf: kelpLeafM, purse: purseM, coin: coinM, chest: chestM, map: mapM, block: blockM, duck: duckM, balloon: bubbleM, ring: ringM };
const JELLYC = [[1, .8, 1.3], [1.3, .75, 1.1], [.7, 1.1, 1.4], [1.2, 1.1, .7]];
const FISHC = [[1.4, .6, .25], [.4, .9, 1.4], [1.4, 1.2, .3], [1.3, .5, 1.1]];
const RAINBOW = [[1.4, .3, .3], [1.4, .75, .25], [1.4, 1.25, .3], [.35, 1.3, .45], [.3, .8, 1.5], [.45, .45, 1.5], [1.0, .45, 1.5]];
const BLOCKC = [[1.4, .35, .35], [1.4, 1.2, .3], [.4, 1.3, .5], [.35, .8, 1.5], [1.1, .5, 1.5], [1.4, .7, .25]];
const UP = [0, 1, 0], I4 = T();
const faceCam = p => [camE[0] - p[0], 0, camE[2] - p[2]];
function drawZone(Z, here) {
  E.draw(Z.mesh, I4);
  for (let k = 0; k < 5; k++) { const ph = (time * .35 + k / 5) % 1; E.draw(bubbleM, T(Z.airPos[0] + Math.sin(k * 2 + time) * .4, Z.airPos[1] + 3.6 + ph * 9, Z.airPos[2], 0, 0, 0, .25 + ph * .35), { alpha: .45 * (1 - ph), noShadow: true }); }
  for (const pr of Z.props) E.draw(pr.mesh, pr.m, pr.o ? { ...OL, ...pr.o } : OL);
  for (const b of Z.bounce) if (b.t < .5) { const sq = Math.sin(b.t / .5 * Math.PI) * .25; E.draw(bubbleM, T(...at(b.x, b.z, .5), 0, 0, 0, b.r * (1 + sq), .4, b.r * (1 + sq)), { alpha: .25 * (1 - b.t * 2), noShadow: true }); }
  for (const a of Z.anim) {
    if (a.k === 'bub') { const ph = (time * .12 + a.ph) % 1; E.draw(bubbleM, T(...at(a.x, a.z, ph * 12), 0, 0, 0, .4 + 1.2 * (1 - ph)), { alpha: .35 * (1 - ph * .6), noShadow: true }); }
    else if (a.k === 'smoke') for (let i = 0; i < 3; i++) { const ph = (time * .25 + a.ph + i / 3) % 1; E.draw(fireM, T(...at(a.x, a.z, 6 + ph * 9), 0, 0, 0, .9 + ph * 2.2), { alpha: .5 * (1 - ph), tint: [.3, .28, .32], noShadow: true }); }
    else if (a.k === 'spk') { const beat = Math.max(0, Math.sin(time * 8)); E.draw(dotM, T(...at(a.x, a.z, 2.2), 0, 0, 0, .3 + beat * .25), { tint: [1, .3 + .7 * ((time * .5) % 1), 1], noShadow: true }); }
    else if (a.k === 'float') { const pu = Math.sin(time * 2.4 + a.ph) * .12; E.draw(jellyM, T(...at(a.x, a.z, 14 + Math.sin(time * .5 + a.ph) * 2), 0, time * .1 + a.ph, 0, 1.3 - pu, 1.3 + pu, 1.3 - pu), { tint: RAINBOW[a.c].map(v => .6 + v * .35), noShadow: true }); }
    else if (a.k === 'top') E.draw(topM, T(...at(a.x, a.z), Math.sin(time * 2 + a.ph) * .12, time * 9 + a.ph, Math.cos(time * 2 + a.ph) * .12, 1.2), { ...OL, tint: BLOCKC[Math.floor(a.ph * 6) % 6] });
  }
  const q = curQ(Z);
  for (const t of Z.tiles) { const on = q && q.type === 'tiles' && open_(Z), blink = on && !t.lit ? .5 + .5 * Math.sin(time * 4 + t.x) : 1;
    E.draw(tileM, G0(t.x, t.z), { tint: t.lit ? [.4, 1.4, .5] : on ? [1.2 * blink + .3, .6, 1.4] : [.6, .55, .9] }); }
  CH[Z.who].draw(basis(Z.homePos, UP, faceCam(Z.homePos), 1.45), time + Z.r, act.who === Z.who && act.t >= 0 ? act.t : -1);
  const st = S.quest[Z.id];
  if (Z.id === 'cheese' && st && st.i > 2) { const p = at(Z.home[0] + 3, Z.home[1] + 2); CH.moo.draw(basis(p, UP, faceCam(p), .7), time * 1.3, -1); }
  if (q) {
    q.items.forEach((it, i) => {
      if (it.got && q.type !== 'visit') return;
      const base = it.pos, face = faceCam(base);
      if (q.type === 'visit') { const a = npcAct[i] != null ? npcAct[i] : -1, B = basis(base, UP, face, .55);
        const hop = Math.abs(Math.sin(time * 6 + i)) * .1 + (a >= 0 ? Math.sin(a * Math.PI) * .8 : 0), spinA = a >= 0 ? a * TAU : Math.sin(time * 2 + i) * .4, swim = Math.sin(time * 2 + i) * .5;
        if (q.mesh === 'clown') E.draw(clownM, X(B, T(0, .6 + Math.sin(time * 3 + i) * .25 + (a >= 0 ? Math.sin(a * Math.PI) * .8 : 0), 0, 0, spinA + swim, Math.sin(time * 8 + i) * .1, 1.8)), OL);
        else if (q.mesh === 'chick') E.draw(sealM, X(B, T(0, hop, 0, 0, spinA, Math.sin(time * 3 + i) * .1, 1.9)), OL);
        else if (q.mesh === 'bug') E.draw(lanternM, X(B, T(0, 1.2 + Math.sin(time * 3 + i) * .3 + (a >= 0 ? Math.sin(a * Math.PI) : 0), 0, 0, swim + (a >= 0 ? a * TAU : 0), 0, 2.4)), { ...OL, tint: it.got ? [1.7, 1.5, .7] : [.75, .75, .85] });
        else (q.mesh === 'soldier' ? CH.teddy : q.mesh === 'parrot' ? CH.squawk : CH.harry).draw(B, time + i, a);
        return; }
      if (q.mesh === 'calf') { CH.moo.draw(basis(base, UP, face, .7), time * 1.3, -1); return; }
      if (q.mesh === 'babywhale') { CH.bubbles.draw(basis(base, UP, face, .4), time * 1.4, -1); return; }
      const bob = Math.sin(time * 2.5 + i) * .25, spin = time * 1.5 + i, mesh = ITEM[q.mesh];
      const sc = { egg: q.type === 'find' ? 2.4 : 1.2, bubble: .8, jstar: 1.1, fire: 1.1, gem: 1.3, ring: 2.2, chest: 1.3, balloon: 1.5, block: 1, cherry: 2.6, crown: 1.5, purse: 1.6, conch: 1.1, sock: 1.3, shell: 1.4, goldshell: 1.6 }[q.mesh] || 1.2;
      const tint = q.mesh === 'fire' ? [1.5, .85, .5] : q.mesh === 'goldshell' ? [1.5, 1.2, .35] : q.mesh === 'sock' ? BLOCKC[i % 6] : q.mesh === 'gem' ? (it.col != null ? RAINBOW[it.col] : [1.4, .25, .35]) : q.mesh === 'ring' ? [1.3, 1.05, .4] : q.mesh === 'block' ? BLOCKC[i % 6] : null;
      const o = q.mesh === 'bubble' || q.mesh === 'balloon' ? { alpha: .45, noShadow: true } : tint ? { ...OL, tint } : OL;
      const still = q.mesh === 'chest' || q.mesh === 'map';
      E.draw(mesh, X(T(...base), T(0, still ? (q.mesh === 'chest' ? -.15 : .05) : .6 + bob, 0, 0, still ? i : q.mesh === 'ring' ? time * .6 + i : spin, 0, sc)), o);
    });
  }
  if (RACE && RACE.Z === Z) RACE.items.forEach(it => { if (!it.got) E.draw(starM, T(...add(it.pos, [0, Math.sin(time * 3) * .2, 0]), 0, time * 3, 0, 1.1), { ...OL, tint: [1.3, 1.15, .4] }); });
  if (Z.train) for (let k = 0; k < 4; k++) E.draw(k ? wagonM : locoM, basis(carPos(Z, k), UP, carDir(k)), k ? { ...OL, tint: BLOCKC[k] } : OL);
  if (open_(Z) && !S.secrets.includes(Z.id)) E.draw(stickerM, T(...at(Z.secret[0], Z.secret[1], 1.6 + Math.sin(time * 2) * .3), 0, time * 2, 0, .8), { ...OL, tint: [1.3, 1.1, .5] });
}
function draw() {
  E.draw(terrainM, I4, { noShadow: true }); E.draw(edgeM, I4, { noShadow: true });
  const me = MODE === 'sub' ? SUB.pos : mePos();
  for (const Z of ZONES) if (d2(camE, at(Z.c[0], Z.c[1])) - Z.r < 330) drawZone(Z, Z === ZH);
  for (const s of STARS) { if (s.got > 0 || dist(s.p, camE) > 260) continue; E.draw(starM, T(...s.p, 0, time * 2 + s.p[0], 0, 1.1), { noShadow: true }); }
  for (const s of SHEEP) { if (S.sheep.includes(s.id) || dist(s.p, camE) > 300) continue;
    let pp = add(s.p, [0, Math.sin(time * 1.3 + s.ph) * .8, 0]), sc = 1.7;
    if (s.beam) { pp = mix3(pp, s.to ? SUB.pos : add(me, [0, 1, 0]), ease(s.beam)); sc = 1.7 * (1 - s.beam * .9); }
    E.draw(turtleM, T(...pp, Math.sin(time * 1.5 + s.ph) * .15, time * .3 + s.ph, Math.sin(time * 2 + s.ph) * .2, sc), { ...OL, noShadow: true }); }
  for (const r of ROCKS) { if (dist(r.p, camE) > 280) continue; const bo = r.boing != null ? Math.sin(r.boing * Math.PI * 3) * .25 * (1 - r.boing) : 0, pu = Math.sin(time * 2 + r.ax[0]) * .1 + bo, y = Math.sin(time * .5 + r.ax[1]) * 1.2;
    E.draw(r.m, T(r.p[0], r.p[1] + y, r.p[2], Math.sin(time * .4 + r.ax[0]) * .15, r.ax[1] + time * r.sp * .3, 0, r.s * (1 - pu), r.s * (1 + pu), r.s * (1 - pu)), { noShadow: true, tint: JELLYC[r.c] }); }
  for (const r of RINGS) { if (dist(r.p, camE) > 260) continue; const a = r.t > 0 ? Math.max(0, 1 - r.t * 3) : 1; if (a <= 0) continue;
    E.draw(ringM, T(...r.p, Math.sin(time + r.yaw) * .1, r.yaw + time * .3, 0, 2.2 * (r.t > 0 ? 1 + (1 - a) : 1)), { tint: [1.4, 1.15, .4], alpha: a < 1 ? a : 1, noShadow: true });
    if (dist(r.p, camE) < 120) for (let k = 0; k < 4; k++) { const an = time * 1.5 + k / 4 * TAU, rr = r.yaw + time * .3; E.draw(bubbleM, T(r.p[0] + Math.cos(an) * 2.2 * Math.cos(rr), r.p[1] + Math.sin(an) * 2.2, r.p[2] - Math.cos(an) * 2.2 * Math.sin(rr), 0, 0, 0, .18), { alpha: .5 * a, noShadow: true }); } }
  for (const a of AIRS) { if (dist(a.pos, camE) > 300) continue; E.draw(airM, a.m, OL);
    for (let k = 0; k < 5; k++) { const ph = (time * .35 + k / 5) % 1; E.draw(bubbleM, T(a.x + Math.sin(k * 2 + time) * .4, a.pos[1] + 3.6 + ph * 9, a.z, 0, 0, 0, .25 + ph * .35), { alpha: .45 * (1 - ph), noShadow: true }); } }
  for (const c of CHESTS) { if (dist(c.p, camE) > 220) continue; const open = S.chests.includes(c.id);
    E.draw(chestM, T(...c.p, 0, c.yaw, 0, 1.6), open ? { ...OL, tint: [.6, .55, .5] } : OL);
    if (!open) E.draw(starM, T(...add(c.p, [0, 2.6 + Math.sin(time * 2 + c.id) * .3, 0]), 0, time * 2, 0, .5), { tint: [1.4, 1.2, .5], noShadow: true }); }
  for (const sc of SCHOOLS) { if (dist(sc.c, camE) > 160) continue; const y = Math.atan2(sc.v[0], sc.v[2]);
    for (const f of sc.fish) { const o = f.o, w = Math.sin(time * 2 + f.ph) * .6, p = [sc.c[0] + o[0] + w, sc.c[1] + o[1] + Math.sin(time * 1.3 + f.ph) * .3, sc.c[2] + o[2]];
      E.draw(fishM, T(...p, 0, y + Math.sin(time * 9 + f.ph) * .2, 0, .9), { ...OL, tint: FISHC[sc.col] }); } }
  // the submarine
  const parked = MODE !== 'sub' && !SUB.call, RM = parked ? X(T(...add(SUB.pos, [0, Math.sin(time * 1.2) * .12, 0]), -SUB.pitch, SUB.yaw, Math.sin(time * .9) * .04), T(0, 0, 0, Math.PI / 2)) : subM();
  propA += (MODE === 'sub' ? 6 + SUB.speed * .8 : SUB.call ? 30 : 1) * (1 / 60);
  const hat = S.hat ? HAT[S.hat] : null;
  drawSub(RM, SHOP.paint.find(x => x.id === S.paint), MODE === 'sub' ? myLook() : null, hat, propA * 3);
  for (const b of TRAIL) E.draw(bubbleM, T(...b.p, 0, 0, 0, b.s * (1 + b.t)), { alpha: .5 * (1 - b.t), noShadow: true });
  // the diver
  if (MODE === 'walk' || MODE === 'title' || MODE === 'enter') {
    let p = mePos(), sc = 1.15, yaw = PLY.yaw, anim = MODE === 'title' ? 'zwaai' : PLY.anim;
    if (MODE === 'enter') { const u = ease(Math.min(1, TR.t)); p = mix3(TR.from, add(SUB.pos, [0, 1.2, 0]), u); p[1] += Math.sin(u * Math.PI) * 2; sc = 1.15 * (1 - u * .7); anim = 'juich'; }
    if (MODE === 'title') yaw = Math.atan2(camE[0] - p[0], camE[2] - p[2]);
    const hop = kidHop >= 0 ? Math.sin(Math.PI * kidHop) * .8 : 0;
    const hm = drawKid(myLook(), { M: T(p[0], p[1] + hop, p[2], 0, yaw, 0, sc), t: time, anim: kidHop >= 0 ? 'juich' : anim, ph: PLY.ph, hat, mood: kidHop >= 0 ? 'lach' : PLY.air && PLY.vh > 3 ? 'oh' : 'blij' });
    if ((bubT -= 1 / 60) <= 0) { bubT = 1.4 + Math.random() * 1.2; const b = M4.pt(hm, [0, .3, .55]); for (let k = 0; k < 3; k++) TRAIL.push({ p: [b[0] + (Math.random() - .5) * .2, b[1] + k * .25, b[2]], t: k * .05, s: .05 + Math.random() * .06 }); }
  }
  for (const c of confetti) E.draw(starM, X(T(...c.p), T(0, 0, 0, c.t * 6, c.t * 9, 0, .22 * (1 - c.t / 1.6))), { tint: c.c, noShadow: true });
  // floating plankton all around you
  for (const d of DUST) { const q = d.slice(0, 3).map((c, i) => { const w = i === 1 ? 30 : 60; return camE[i] + ((((c + (i === 1 ? time * .3 : Math.sin(time * .2 + d[3]) * 2) - camE[i]) % w) + w * 1.5) % w - w / 2); });
    if (q[1] < gh(q[0], q[2])) continue; E.draw(dotM, T(...q, 0, 0, 0, .06), { noShadow: true, tint: [.8, .95, 1], alpha: .5 }); }
}

hud(); missionCard();
requestAnimationFrame(frame);
window.SUB_ = window.PH = { PLY, SUB, S, ZONES, PL, CH, SHEEP, CHESTS, RINGS, act: w => { act = { who: w, t: 0 }; }, say, get mode() { return MODE; }, hopIn, hopOut, callSub,
  goTo(id, f = .25) { const Z = ZONES.find(q => q.id === id), a = Math.atan2(Z.home[1] - Z.c[1], Z.home[0] - Z.c[0]); if (MODE === "sub") hopOut(); PLY.ride = null; PLY.x = Z.home[0] + Math.cos(a) * Z.r * f; PLY.z = Z.home[1] + Math.sin(a) * Z.r * f; PLY.h = 0; PLY.vh = 0; PLY.air = false; PLY.yaw = Math.atan2(Z.home[0] - PLY.x, Z.home[1] - PLY.z); camYaw = PLY.yaw; SUB.pos = at(PLY.x + 4, PLY.z + 4, 1.8); },
  unlock() { S.unlocked = true; save(); }, step: (a, b) => { input.x = a; input.y = b; } };

/* ---------- the ocean map ---------- */
function openKaart() { paused = true; PLY.frozen = true; $('#kaart').hidden = false; drawKaart(); }
function drawKaart() {
  const c = $('#kaartC'), g = c.getContext('2d'), W = c.width, sc = W / 2 / (WORLD_R - 10), P = (x, z) => [W / 2 + x * sc, W / 2 + z * sc], gl = goal();
  g.clearRect(0, 0, W, W);
  const bg = g.createRadialGradient(W / 2, W / 2, 10, W / 2, W / 2, W / 2); bg.addColorStop(0, '#2b7fb0'); bg.addColorStop(1, '#0b2a4a'); g.fillStyle = bg; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, TAU); g.fill();
  g.strokeStyle = '#ffffff33'; g.setLineDash([6, 8]); g.lineWidth = 3;
  for (const Z of ZONES.slice(1)) { const a = P(0, 0), b = P(Z.c[0], Z.c[1]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.setLineDash([]);
  for (const Z of ZONES) { const [x, y] = P(Z.c[0], Z.c[1]), r = Z.r * sc * 1.15, done = !curQ(Z);
    g.fillStyle = Z.ground; g.globalAlpha = open_(Z) ? 1 : .55; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.lineWidth = Z === gl ? 6 : 3; g.strokeStyle = Z === gl ? '#ff7a2f' : '#ffffffaa'; g.stroke();
    g.font = `${Math.round(r * .9)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(open_(Z) ? ZEM[Z.id] : '🔒', x, y - 4);
    g.font = '800 20px "Baloo 2",sans-serif'; g.lineWidth = 5; g.strokeStyle = '#0b2a4a'; const lbl = Z.name + (done ? ' ✓' : S.visited[Z.id] ? '' : ' ?');
    g.strokeText(lbl, x, y + r + 14); g.fillStyle = '#fff'; g.fillText(lbl, x, y + r + 14); }
  g.font = '20px sans-serif'; for (const a of AIRS) { const [x, y] = P(a.x, a.z); g.fillText('🫧', x, y); } for (const Z of ZONES) { const [x, y] = P(Z.air[0], Z.air[1]); g.fillText('🫧', x, y); }
  g.font = '22px sans-serif'; for (const ch of CHESTS) if (S.chests.includes(ch.id)) { const [x, y] = P(ch.x, ch.z); g.fillText('🧰', x, y); }
  const [sx, sy] = P(SUB.pos[0], SUB.pos[2]); g.fillStyle = '#ffd21f'; g.strokeStyle = '#0b2a4a'; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, 10, 0, TAU); g.fill(); g.stroke();
  const me = MODE === 'sub' ? SUB.pos : mePos(), yaw = MODE === 'sub' ? SUB.yaw : PLY.yaw, [mx, my] = P(me[0], me[2]);
  g.save(); g.translate(mx, my); g.rotate(-yaw + Math.PI); g.fillStyle = '#ff7a2f'; g.beginPath(); g.moveTo(0, 16); g.lineTo(11, -10); g.lineTo(-11, -10); g.closePath(); g.fill(); g.stroke(); g.restore();
  $('#kaartSter').textContent = `⭐ ${S.stars}`;
  $('#kaartInfo').innerHTML = `<span>🏅 ${S.secrets.length}/${ZONES.length} stickers</span><span>🧰 ${S.chests.length}/${CHESTS.length} chests</span><span>🐢 ${S.sheep.length}/${sheepTotal} turtles</span><span>🎖️ ${doneCount()}/${TOTAL_M} missions</span>`;
}
$('#kaartB').addEventListener('click', openKaart);
$('#kaartDicht').addEventListener('click', () => { $('#kaart').hidden = true; paused = false; PLY.frozen = !!QZ; });
