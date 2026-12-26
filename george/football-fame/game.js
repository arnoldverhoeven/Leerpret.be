'use strict';
/* Football Fame: Educational Game — walk around Hove, kick the ball, play matches with maths in them,
   earn coins, buy a home, rides and pets, and grow from Hove Sport to the World Cup. Everything is in English. */

/* ---------- saved progress ---------- */
const KEY = 'footballfame-v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || {};
S = Object.assign({ coins: 30, stars: 0, club: 0, clubs: [0], name: 'GEORGE', num: 8, huid: 0, haar: 'kuif', hk: 2, kit: 'hove', kits: ['hove', 'away', 'training'],
  home: 'flat', homes: ['flat'], rides: [], ride: null, pets: [], pet: null, saved: 0, unlocked: false, matches: 0, wins: 0, goals: 0, trained: {}, introDone: 0, offerSeen: -1, best: {} }, S);
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (!IN_APP) S.unlocked = true; // on leerpret.be everything is free; in the app the big clubs, villa, castle, fast rides and fun kits are a one-time purchase
const open_ = it => !it || !it.pay || S.unlocked;
const club = () => CLUBS[S.club];
const lvl = () => Math.min(5, S.club);
let trial = null; // { kit, t } trying on a kit from the wardrobe
const myLook = () => ({ huid: S.huid, haar: S.haar, hk: S.hk, g: S.g || 0, acc: S.acc || 'none', kit: trial ? trial.kit : S.kit });

/* ---------- sound (tiny synth, no files) ---------- */
let AC = null, noiseBuf = null;
function tone(f0, f1, dur, type = 'sine', vol = .15, delay = 0, vib = 0) {
  if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, vol = .2, f0 = 900, f1 = 1400, delay = 0, q = .7) {
  if (!AC) return; if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true;
  f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + dur + .05);
}
const SND = {
  kick() { tone(160, 60, .12, 'triangle', .3); noise(.08, .12, 2000, 800); },
  tap() { tone(220, 120, .07, 'triangle', .12); },
  post() { tone(1200, 1150, .5, 'triangle', .14, 0, 8); tone(2400, 2300, .3, 'sine', .06); },
  cheer() { noise(2.4, .22, 700, 1500, 0, .5); noise(2, .1, 2500, 3000, .1, 1); [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .2, 'triangle', .1, .1 + i * .09)); },
  ooh() { noise(1.2, .14, 500, 300, 0, .8); },
  whistle(n = 1) { for (let i = 0; i < n; i++) tone(2800, 2700, n > 1 ? .22 : .5, 'square', .05, i * .32, 30); },
  star() { tone(880, 1320, .12, 'sine', .12); tone(1320, 1760, .15, 'sine', .1, .07); },
  coin() { tone(1046, 1046, .07, 'square', .06); tone(1568, 1568, .16, 'square', .06, .07); },
  good() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .13, i * .08)); },
  bad() { tone(220, 150, .3, 'square', .06); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, .2, 'triangle', .14, i * .1)); },
  jump() { tone(300, 600, .15, 'sine', .1); },
  boing() { tone(180, 620, .35, 'sine', .18, 0, 14); },
  bonk() { tone(320, 70, .25, 'triangle', .25); },
  buy() { tone(523, 1046, .15, 'triangle', .12); tone(784, 1568, .2, 'triangle', .12, .1); },
  burp() { tone(95, 60, .5, 'sawtooth', .14, 0, 22); },
  brr() { tone(300, 280, .7, 'square', .05, 0, 30); },
  bark() { tone(600, 300, .1, 'square', .08); tone(650, 320, .12, 'square', .08, .16); },
  meow() { tone(700, 1100, .2, 'sine', .1, 0, 6); tone(1100, 600, .3, 'sine', .08, .2, 6); },
  squawk() { tone(900, 1300, .12, 'square', .07); tone(1100, 700, .15, 'square', .07, .14); },
  ring() { tone(2000, 2000, .08, 'sine', .1); tone(2000, 2000, .08, 'sine', .1, .14); },
  splash() { noise(.7, .25, 600, 300, 0, .6); tone(400, 900, .1, 'sine', .08, .1); },
  coo() { tone(300, 360, .25, 'sine', .14, 0, 8); },
  quack() { tone(500, 400, .1, 'sawtooth', .07); tone(480, 380, .12, 'sawtooth', .07, .14); },
  flap() { for (let i = 0; i < 6; i++) noise(.05, .1, 1500, 900, i * .06); },
  jingle() { [784, 659, 698, 784, 880, 784, 659].forEach((f, i) => tone(f, f, .16, 'triangle', .07, i * .17)); },
  honk() { tone(330, 330, .25, 'square', .07); tone(392, 392, .3, 'square', .07, .3); },
  engine() { tone(90, 140, .3, 'sawtooth', .05); },
  beep(hi) { tone(hi ? 1320 : 880, hi ? 1320 : 880, hi ? .45 : .18, 'square', .06); },
  slide() { tone(900, 200, 1.6, 'sine', .1, 0, 9); },
  dance() { [392, 523, 659, 523, 784, 659, 523].forEach((f, i) => tone(f, f, .13, 'square', .045, i * .13)); },
  oink() { tone(220, 160, .18, 'sawtooth', .09, 0, 30); tone(240, 170, .2, 'sawtooth', .08, .22, 30); },
  blub() { tone(400, 900, .08, 'sine', .07); tone(500, 1100, .08, 'sine', .06, .12); },
  boom() { noise(.9, .3, 200, 80, 0, .5); tone(120, 40, .6, 'sine', .2); },
  wrong() { tone(300, 200, .2, 'sawtooth', .07); tone(200, 140, .3, 'sawtooth', .07, .2); }
};

/* ---------- state ---------- */
const PLY = { x: SPOT.spawn[0], z: SPOT.spawn[2], h: 0, vh: 0, yaw: Math.PI, vel: [0, 0], air: false, mv: 0, ph: 0, frozen: false, anim: 'sta', kick: 0, dance: 0, danceK: 1, flip: 0, inPool: false, slide: -1, freeze: 0, spd: 1, sugar: 0, k: 0, sit: 0, nap: 0, wet: 0 };
let HELD = null, camSnap = false; // HELD: an ice cream, waffle or banana in George's hand
let MODE = 'title';
let time = 0, camE = [0, 8, 20], camA = [0, 1, -10], camYaw = Math.PI, shake = 0, bonkCD = 0, idleT = 0, dizzy = 0, goalCD = 0, starCD = {}, confetti = [];
const input = { x: 0, y: 0, keys: {}, kickHit: false };
const mePos = () => [PLY.x, PLY.h, PLY.z];
const fwdY = y => [Math.sin(y), 0, Math.cos(y)];

/* ---------- speech, hints, HUD ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
missie.addEventListener('click', () => { if (MODE === 'walk' && !ROOM && !MG && PLY.z > 40) openBoard(); });
let sayT = 0, sayAt = null, hintT = 0;
function say(txt, at_ = 'me', dur = 3) { praat.textContent = txt; praat.hidden = false; praat.classList.remove('pop'); void praat.offsetWidth; praat.classList.add('pop'); sayT = dur; sayAt = at_; }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = dur; }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function banner(big, small, dur = 2600) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => { b.hidden = true; }, dur); }
function flash() { const f = document.createElement('div'); f.id = 'flits'; document.body.append(f); setTimeout(() => f.remove(), 520); }
function hud() {
  $('#muntN').textContent = S.coins; $('#sterN').textContent = S.stars;
  $('#clubN').textContent = club().name; $('#clubKl').style.background = club().col;
  const own = RIDES.filter(r => S.rides.includes(r.id)); $('#rideB').hidden = !own.length || MODE !== 'walk';
  const R = RIDES.find(r => r.id === S.ride); $('#rideIk').textContent = R ? R.em : '🚶'; $('#rideN').textContent = R ? 'Get off' : 'Ride';
}
function gain(coins, stars, at_) {
  if (coins) { S.coins += coins; pop($('#munten')); SND.coin(); }
  if (stars) { S.stars += stars; pop($('#sterren')); setTimeout(SND.star, 120); }
  save(); hud(); missionCard();
  if (at_) burst(at_, 14, stars ? [1.5, 1.3, .3] : null);
}
function nextClub() { return CLUBS[S.club + 1] || null; }
function missionCard() {
  if (MODE !== 'walk' || ROOM) { missie.hidden = true; return; }
  missie.hidden = false; const n = nextClub();
  if (PLY.z > 40 && S.matches > 0 && S.q && S.q.list && S.q.list.length) { const q = S.q.list.find(x => x.got > 0) || S.q.list[0], D = QDEF[q.t]; $('#mIk').textContent = D.em; $('#mTitel').textContent = `${D.title} · ${q.got}/${q.n}`; $('#mTekst').textContent = D.d(q.n) + ' · tap for all missions'; return; }
  if (S.matches === 0) { $('#mIk').textContent = '📣'; $('#mTitel').textContent = 'Match day!'; $('#mTekst').textContent = 'Talk to Coach Bart at the clubhouse to play your first match'; return; }
  if (n && S.stars >= n.need) { $('#mIk').textContent = '📨'; $('#mTitel').textContent = 'Transfer offer!'; $('#mTekst').textContent = `${n.name} want you! Tap your club at the top`; return; }
  if (n) { $('#mIk').textContent = '⭐'; $('#mTitel').textContent = `Next club: ${n.name}`; $('#mTekst').textContent = `${S.stars} / ${n.need} ⭐ · play matches and train on the pitch`; return; }
  $('#mIk').textContent = '🏆'; $('#mTitel').textContent = 'World Star!'; $('#mTekst').textContent = 'You made it to the top. Keep scoring and buy your dream home!';
}

/* ---------- controls: the stick appears wherever you touch, KICK bottom right ---------- */
const stuur = $('#stuur'), knuppel = $('#knuppel'), kickB = $('#kick'), landB = $('#land'), dansB = $('#dansB');
let stickId = null, stickOK = false, sox = 0, soy = 0, paused = false;
cv.addEventListener('pointerdown', e => { if (!stickOK || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY;
  stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
cv.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickMove(e); });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
cv.addEventListener('pointerup', stickEnd); cv.addEventListener('pointercancel', stickEnd);
function stickMove(e) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
kickB.addEventListener('pointerdown', e => { input.kickHit = true; kickB.classList.add('aan'); try { kickB.setPointerCapture(e.pointerId); } catch (er) {} });
const kEnd = () => kickB.classList.remove('aan'); kickB.addEventListener('pointerup', kEnd); kickB.addEventListener('pointercancel', kEnd);
addEventListener('keydown', e => { if (e.repeat) return; input.keys[e.code] = true; if (e.code === 'Space') { input.kickHit = true; e.preventDefault(); }
  if ((e.code === 'KeyE' || e.code === 'Enter') && !landB.hidden) landB.click(); if (e.code === 'KeyQ' && !dansB.hidden) dansB.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; kEnd(); });
function stickXY() { const k = input.keys;
  const kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
  return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
function controls(mode) { // 'walk' | 'dribble' | 'none'
  stickOK = mode === 'walk' || mode === 'dribble'; kickB.hidden = !stickOK; dansB.hidden = mode !== 'walk'; if (!stickOK && stickId !== null) stickEnd();
  if (mode !== 'walk') landB.hidden = true; hud();
}
landB.addEventListener('click', () => { if (!use || paused) return; const u = use; use = null; landB.hidden = true; u.go(); });
const DANCES = [['dans1', 'Groovy!'], ['dans2', 'Airplane! ✈️'], ['dans3', 'Spinning top!'], ['dans4', 'Chicken dance! 🐔']];
dansB.addEventListener('click', () => { if (PLY.dance > 0 || PLY.slide >= 0) return; PLY.danceK = (PLY.danceK + 1) % 4; PLY.dance = 2.4; SND.dance(); say(DANCES[PLY.danceK][1], 'me', 1.6);
  if (NETS) NETS.kamer.stuur({ t: 'dance', id: ME.id, k: PLY.danceK }); if (dist(mePos(), FOX.p) < 7) foxCopy(); });

/* ---------- moving around ---------- */
function pushOut(x, z, r, h) { // keep a circle (x,z,r) out of all solids lower than h
  for (const s of ALLSOL) { if (h > (s.h ?? 9)) continue;
    if (s.r != null) { const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz); if (l < s.r + r && l > 1e-4) { x = s.x + dx / l * (s.r + r); z = s.z + dz / l * (s.r + r); } }
    else { const cx = clamp(x, s.x0, s.x1), cz = clamp(z, s.z0, s.z1), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz);
      if (l < r) { if (l > 1e-4) { x = cx + dx / l * r; z = cz + dz / l * r; } else { const m = [x - s.x0, s.x1 - x, z - s.z0, s.z1 - z], i = m.indexOf(Math.min(...m)); if (i === 0) x = s.x0 - r; else if (i === 1) x = s.x1 + r; else if (i === 2) z = s.z0 - r; else z = s.z1 + r; } } } }
  return [clamp(x, BOUND.x0, BOUND.x1), clamp(z, BOUND.z0, BOUND.z1)];
}
function homeSolids() { return (homeSolid[S.home] || []); }
const inPool = (x, z) => (S.home === 'villa' || S.home === 'castle') && Math.abs(x - (HX - 2)) < 4.1 && Math.abs(z - (HZ - 4.5)) < 1.9;
let use = null;
function walk(dt) {
  const R = RIDES.find(r => r.id === S.ride);
  if (PLY.slide >= 0) { slideStep(dt); return; }
  const [sx, sy] = PLY.frozen || PLY.freeze > 0 ? [0, 0] : stickXY();
  const cf = [Math.sin(camYaw), 0, Math.cos(camYaw)], cr = [-Math.cos(camYaw), 0, Math.sin(camYaw)];
  let mx = cf[0] * -sy + cr[0] * sx, mz = cf[2] * -sy + cr[2] * sx; const m = Math.min(1, Math.hypot(mx, mz));
  if (m > .08) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; PLY.yaw += angDiff(Math.atan2(mx, mz), PLY.yaw) * (1 - Math.exp(-dt * (R ? 6 : 12))); }
  const pool = inPool(PLY.x, PLY.z) && PLY.h < .3;
  let spd = R ? R.spd : 9; if (PLY.sugar > 0) spd *= 1.5; if (pool) spd = 4; if (MG && MG.kind === 'dribble') spd = 7.5;
  const fr = PLY.air ? 3 : 11, mvx = R ? Math.sin(PLY.yaw) : mx, mvz = R ? Math.cos(PLY.yaw) : mz;
  PLY.vel[0] = lerp(PLY.vel[0], m > .08 ? mvx * spd * m : 0, 1 - Math.exp(-dt * fr)); PLY.vel[1] = lerp(PLY.vel[1], m > .08 ? mvz * spd * m : 0, 1 - Math.exp(-dt * fr));
  PLY.mv = lerp(PLY.mv, Math.min(1, Math.hypot(PLY.vel[0], PLY.vel[1]) / 8), 1 - Math.exp(-dt * 10)); PLY.ph += dt * 11 * Math.min(1, PLY.mv * 1.2);
  let nx = PLY.x + PLY.vel[0] * dt, nz = PLY.z + PLY.vel[1] * dt;
  const flying = R && R.fly;
  const sp = Math.hypot(PLY.vel[0], PLY.vel[1]);
  if (ROOM) [nx, nz] = roomCollide(nx, nz);
  else if (!flying) { const before = [nx, nz]; for (const s of homeSolids()) { const cx = clamp(nx, s[0], s[1]), cz = clamp(nz, s[2], s[3]), dx = nx - cx, dz = nz - cz, l = Math.hypot(dx, dz); if (l < .45) { if (l > 1e-4) { nx = cx + dx / l * .45; nz = cz + dz / l * .45; } else nz = s[2] - .45; } }
    [nx, nz] = pushOut(nx, nz, R ? .7 : .42, PLY.h);
    const hit = Math.hypot(nx - before[0], nz - before[1]);
    if (hit > .05 && sp > 8.4 && bonkCD <= 0 && !MG && Math.random() < .5) { bonkCD = 8; dizzy = 1.6; SND.bonk(); shake = .08; PLY.vh = 4; PLY.air = true; PLY.vel = mul([PLY.vel[0], 0, PLY.vel[1]], -.5).filter((_, i) => i !== 1);
      say(pick(['BONK! Who put that there?', 'Oopsie! I didn\'t see that!', 'Ow ow ow... I see stars! ⭐', 'I meant to do that!', 'Note to self: walls are hard.']), 'me', 2); } }
  else [nx, nz] = [clamp(nx, BOUND.x0, BOUND.x1), clamp(nz, BOUND.z0, BOUND.z1)];
  if (MG && MG.area) { nx = clamp(nx, MG.area[0], MG.area[1]); nz = clamp(nz, MG.area[2], MG.area[3]); }
  PLY.x = nx; PLY.z = nz;
  if (m > .08 && mx * cf[0] + mz * cf[2] > -.4) camYaw += angDiff(PLY.yaw, camYaw) * (1 - Math.exp(-dt * 1.6 * m));
  // the KICK button: kick a ball when one is close, otherwise jump
  if (input.kickHit && !PLY.frozen) { const b = nearBall(1.7); if (b && !R) kickBall(b); else if (!PLY.air && !flying) { PLY.vh = R ? 6 : 8; PLY.air = true; SND.jump(); } }
  input.kickHit = false;
  if (flying) { PLY.h = lerp(PLY.h, 7 + Math.sin(time * 1.3) * .3, 1 - Math.exp(-dt * 2)); PLY.air = true; PLY.vh = 0; }
  else { PLY.vh -= 22 * dt; PLY.h += PLY.vh * dt; const floor = pool ? -.55 : 0;
    if (PLY.h <= floor) { if (PLY.air && PLY.vh < -9) shake = .08; if (PLY.air && pool) { SND.splash(); burst([PLY.x, 0, PLY.z], 16, [.6, 1, 1.5]); } PLY.h = floor; PLY.vh = 0; PLY.air = false; } }
  // the trampoline in the park
  if (!ROOM && !R && !PLY.frozen && Math.hypot(PLY.x - SPOT.tramp[0], PLY.z - SPOT.tramp[2]) < 1.4 && PLY.h < .7 && PLY.vh <= 0) { PLY.vh = 14; PLY.air = true; PLY.flip = 1; SND.boing(); tramp = 1; stick('tramp');
    if (bonkCD <= 0) { bonkCD = 1.2; say(pick(['Wheeee!', 'Backflip!', 'I can see the stadium!', 'Higher! HIGHER!']), 'me', 1.4); } }
  if (PLY.flip > 0) PLY.flip -= dt / 1.05;
  // touch things
  touchWorld(dt);
  // what can I do here?
  use = null;
  if (!MG && !PLY.frozen) { let bd = 1e9; for (const o of useOpts()) { const d = Math.hypot(PLY.x - o.p[0], PLY.z - o.p[2]); if (d < (o.r || 2.6) && d < bd) { bd = d; use = o; } } }
  if (use) { landB.hidden = false; landB.textContent = use.label; } else landB.hidden = true;
  kickB.classList.toggle('jump', !nearBall(1.7) || !!R); $('#kickT').textContent = nearBall(1.7) && !R ? 'KICK' : flying ? 'FLY' : 'JUMP'; kickB.querySelector('b').textContent = nearBall(1.7) && !R ? '⚽' : R ? R.em : '⤴';
  // stand still for a while and George does something silly
  idleT = PLY.mv < .05 && !PLY.frozen && !PLY.air && !MG ? idleT + dt : 0;
  if (idleT > 10) { idleT = -4; PLY.dance = 2.4; PLY.danceK = R_(0, 3); SND.dance();
    say(pick(['Is it match day yet? ⚽', 'Keepy-uppy time!', 'Psst! Coach Bart has a match for us!', 'La la la... *dances*', 'One day I\'ll play in the World Cup!', 'Can we buy a puppy? 🐶']), 'me', 2.6); }
  if (dizzy > 0) dizzy -= dt; if (PLY.dance > 0) PLY.dance -= dt; if (PLY.kick > 0) PLY.kick -= dt / .38; if (PLY.freeze > 0) PLY.freeze -= dt; if (PLY.sugar > 0) PLY.sugar -= dt;
  PLY.anim = PLY.sit > 0 ? 'zit' : R ? 'zit' : PLY.kick > 0 ? 'kick' : PLY.freeze > 0 ? 'think' : PLY.dance > 0 ? DANCES[PLY.danceK][0] : PLY.air && PLY.h > .9 ? 'juich' : PLY.mv > .12 ? (PLY.mv > .9 && PLY.sugar > 0 ? 'sprint' : 'loop') : 'sta';
}
let tramp = 0;

/* ---------- balls ---------- */
const BR = .22;
const BALLS = [
  { p: [0, BR, PC[1]], home: [0, BR, PC[1]], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lastKick: -99 },
  { p: [-46, BR, 30], home: [-46, BR, 30], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lastKick: -99 },
  { p: [40, BR, 15], home: [40, BR, 15], v: [0, 0, 0], rx: 0, rz: 0, hold: 0, lastKick: -99 }
];
const activeBalls = () => ROOM ? (ROOM.ball ? [roomBallProxy] : []) : MG && MG.ball ? [MG.ball] : BALLS;
function nearBall(r) { let best = null, bd = r; for (const b of activeBalls()) { if (b.hold > 0 || b.lock) continue; const d = Math.hypot(b.p[0] - PLY.x, b.p[2] - PLY.z); if (d < bd && b.p[1] < PLY.h + 1.4) { bd = d; best = b; } } return best; }
function kickBall(b) {
  let yaw = PLY.yaw;
  // a little help aiming at a goal you are facing
  for (const g of GOALS) { const gx = g.dir === 2 ? g.x : g.x, gz = g.dir === 2 ? g.z : g.z, dx = gx - b.p[0], dz = gz - b.p[2], d = Math.hypot(dx, dz);
    if (d < 26 && d > 2) { const a = Math.atan2(dx, dz); if (Math.abs(angDiff(a, yaw)) < .55) { yaw += angDiff(a, yaw) * .7; break; } } }
  const pw = (19 + Math.min(4, PLY.mv * 4)) * (PLY.power > 0 ? 1.4 : 1); if (PLY.power > 0) burst(b.p, 12, [1.6, .7, .2]); b.v = [Math.sin(yaw) * pw, 4.6 + Math.random() * 1.6, Math.cos(yaw) * pw]; b.lastKick = time; b.byMe = true;
  PLY.kick = 1; SND.kick(); shake = .03;
}
function ballStep(b, dt) {
  if (b.hold > 0) return;
  b.v[1] -= 20 * dt; const o = b.p.slice();
  b.p = add(b.p, mul(b.v, dt));
  if (b.p[1] < BR) { b.p[1] = BR; if (b.v[1] < -2) { b.v[1] *= -.52; if (Math.abs(b.v[1]) > 2.5) SND.tap(); } else b.v[1] = 0; }
  const onG = b.p[1] <= BR + .01, fr = Math.exp(-dt * (onG ? .75 : .06)); b.v[0] *= fr; b.v[2] *= fr;
  b.rx += b.v[2] * dt / BR; b.rz -= b.v[0] * dt / BR;
  // walls, posts, buildings
  const [x, z] = pushOut(b.p[0], b.p[2], BR, b.p[1]); if (x !== b.p[0] || z !== b.p[2]) { const nx = x - b.p[0], nz = z - b.p[2], l = Math.hypot(nx, nz) || 1, n0 = nx / l, n1 = nz / l, vn = b.v[0] * n0 + b.v[2] * n1;
    if (vn < 0) { b.v[0] -= 1.6 * vn * n0; b.v[2] -= 1.6 * vn * n1; if (vn < -6) SND.post(); } b.p[0] = x; b.p[2] = z; }
  if (Math.abs(b.p[0] - TRUCK.x) < 2.75 && Math.abs(b.p[2] - TRUCK.z) < 1.3 && b.p[1] < 3.2) { b.p = o; b.v[0] *= -.6; b.v[2] *= -.6; if (TRUCK.honk <= 0 && Math.hypot(b.v[0], b.v[2]) > 2) { TRUCK.honk = 4; SND.honk(); say(pick(['Hey! Mind my ice cream! 🍦', 'Honk honk! Not the truck!', 'Nice shot… wrong goal! 😄']), [TRUCK.x, 3.4, TRUCK.z], 2); } }
  for (const s of homeSolids()) { if (b.p[0] > s[0] - BR && b.p[0] < s[1] + BR && b.p[2] > s[2] - BR && b.p[2] < s[3] + BR) { b.p = o; b.v[0] *= -.5; b.v[2] *= -.5; } }
  // goals: crossbar, net, scoring
  for (const g of GOALS) {
    const park = g.dir === 2, ax = park ? 2 : 0, lat = park ? 0 : 2, sgn = park ? 1 : g.dir, line = park ? g.z : g.x, mid = park ? g.x : g.z;
    const was = sgn * (o[ax] - line), now_ = sgn * (b.p[ax] - line), side = b.p[lat] - mid;
    if (Math.abs(side) < g.w + .3 && now_ > -0.3 && now_ < 1.8) {
      if (Math.abs(b.p[1] - g.h) < BR + .08 && was < .1 && Math.abs(side) < g.w) { b.v[1] = -Math.abs(b.v[1]) * .5; b.v[ax] *= -.4; SND.post(); if (!MG && b.byMe && time - b.lastKick < 3) crossbar(); }
      if (was <= 0 && now_ > 0 && Math.abs(side) < g.w - BR && b.p[1] < g.h) { b.inNet = g; goalScored(g, b); }
    }
    if (b.inNet === g) { const deep = park ? 1 : 1.6; if (now_ > deep) { b.p[ax] = line + sgn * deep; b.v[ax] *= -.2; } if (Math.abs(side) > g.w - BR) { b.p[lat] = mid + Math.sign(side) * (g.w - BR); b.v[lat] *= -.3; } if (b.p[1] > g.h - BR) { b.p[1] = g.h - BR; b.v[1] = -1; } b.v[0] *= .96; b.v[2] *= .96; }
  }
  // headers: a ball falling on George's head bounces up again
  if (!MG && b.v[1] < 0 && Math.abs(b.p[1] - (PLY.h + 1.75)) < .3 && Math.hypot(b.p[0] - PLY.x, b.p[2] - PLY.z) < .55 && !S.ride) { b.v[1] = 7.5; b.v[0] = Math.sin(PLY.yaw) * 3; b.v[2] = Math.cos(PLY.yaw) * 3; SND.tap(); if (bonkCD <= 0) { bonkCD = 1.5; say(pick(['Header! 💥', 'Boink!', 'Use your head!']), 'me', 1.2); } }
  // dribbling: run into the ball and it rolls ahead of you
  const d = Math.hypot(b.p[0] - PLY.x, b.p[2] - PLY.z);
  if (d < .78 && b.p[1] < PLY.h + .6 && !S.ride && PLY.slide < 0) { const fw = fwdY(PLY.yaw), sp = Math.hypot(PLY.vel[0], PLY.vel[1]);
    if (sp > .5) { b.v[0] = fw[0] * sp * 1.3 + PLY.vel[0] * .2; b.v[2] = fw[2] * sp * 1.3 + PLY.vel[1] * .2; b.v[1] = Math.max(b.v[1], .6); b.p[0] = PLY.x + fw[0] * .8; b.p[2] = PLY.z + fw[2] * .8; }
    else { const nx = (b.p[0] - PLY.x) / (d || 1), nz = (b.p[2] - PLY.z) / (d || 1); b.p[0] = PLY.x + nx * .78; b.p[2] = PLY.z + nz * .78; } }
  else if (S.ride && d < 1.2 && b.p[1] < 1) { const fw = fwdY(PLY.yaw), sp = Math.hypot(PLY.vel[0], PLY.vel[1]); if (sp > 1) { b.v = [fw[0] * sp * 1.4, 3, fw[2] * sp * 1.4]; SND.kick(); } }
  // friends can push the ball too
  for (const id in friends) { const f = friends[id]; if (f.mode !== 'walk' || !f.cur) continue; const q = f.cur.pos, dd = Math.hypot(b.p[0] - q[0], b.p[2] - q[2]); if (dd < .8 && b.p[1] < q[1] + .6) { const nx = (b.p[0] - q[0]) / (dd || 1), nz = (b.p[2] - q[2]) / (dd || 1); b.v[0] = nx * 7; b.v[2] = nz * 7; b.v[1] = 2; } }
}
let barCD = 0;
function crossbar() { if (barCD > time) return; barCD = time + 20; stick('crossbar'); SND.ring(); banner('DING! 🔔', 'Crossbar challenge!'); crowdJump = 1.5; setTimeout(() => gain(0, 1, null), 400); }
function goalScored(g, b) {
  if (g.hood) { hoodGoal(g, b); return; }
  if (MG && MG.onGoal) { MG.onGoal(g, b); return; }
  const mine = time - b.lastKick < 4 && b.byMe;
  SND.cheer(); crowdJump = 2.5; FOX.party = 3; burst([g.x, 1.5, g.z], 40);
  if (g.name === 'east' && KEEPER.dive > 0) KEEPER.sad = 2;
  if (mine) { S.goals++; stick('goal1'); if (S.goals >= 10) stick('goal10'); banner('GOAAAL! ⚽', g.name === 'park' ? 'What a street-football goal!' : `${S.name} scores!`); PLY.dance = 2.4; PLY.danceK = R_(0, 3);
    if (goalCD <= 0) { goalCD = 18; gain(2, 1, null); } else save(); petCheer(); }
  setTimeout(() => { b.inNet = null; b.p = b.home.slice(); b.v = [0, 0, 0]; }, 2200);
}

/* ---------- the free-play keeper on the east goal ---------- */
const KEEPER = { z: PC[1], x: HL - .7, dive: 0, side: 0, hold: 0, sad: 0, ball: null };
function keeperTick(dt) {
  if (MG) return; const b = BALLS[0]; KEEPER.sad -= dt;
  if (KEEPER.hold > 0) { KEEPER.hold -= dt; b.p = [KEEPER.x - .4, 1.1, KEEPER.z]; b.v = [0, 0, 0]; if (KEEPER.hold <= 0) { b.v = [-14, 6, (Math.random() - .5) * 6]; SND.kick(); say(pick(['Nice try! 🧤', 'Saved! Try again!', 'Haha, not today!', 'My gloves are magic!']), [KEEPER.x, 2.2, KEEPER.z], 1.8); } return; }
  const coming = b.v[0] > 4 && b.p[0] > 6 && !b.inNet;
  const tz = coming ? clamp(b.p[2] + b.v[2] * ((KEEPER.x - b.p[0]) / Math.max(b.v[0], 1)), PC[1] - 2.6, PC[1] + 2.6) : clamp(b.p[0] > 0 ? b.p[2] : PC[1], PC[1] - 1.5, PC[1] + 1.5);
  const sp = coming ? 2.9 : 2; KEEPER.z += clamp(tz - KEEPER.z, -sp * dt, sp * dt);
  KEEPER.dive = coming && Math.abs(tz - KEEPER.z) > .6 && KEEPER.x - b.p[0] < 6 ? Math.sign(tz - KEEPER.z) : KEEPER.dive * Math.exp(-dt * 3);
  if (!b.inNet && Math.abs(b.p[0] - KEEPER.x) < .6 && Math.abs(b.p[2] - KEEPER.z) < .8 + Math.abs(KEEPER.dive) * .35 && b.p[1] < 1.8) { KEEPER.hold = 1.2; SND.tap(); SND.ooh(); }
}

/* ---------- town life: the fox mascot, the ice-cream truck, pigeons, ducks, the crowd ---------- */
const FOX = { p: SPOT.mascot.slice(), yaw: 0, party: 0, copy: 0, k: 0, cd: 0 };
function foxCopy() { stick('fox'); if (FOX.cd > 0) return; FOX.cd = 25; FOX.copy = 2.6; FOX.k = PLY.danceK; setTimeout(() => { say('Hovey copies your dance! 🦊', [FOX.p[0], 3.2, FOX.p[2]], 2); gain(0, 1, add(FOX.p, [0, 2, 0])); }, 400); }
const TRUCK = { x: -60, z: -1.8, dir: 1, stop: 0, cd: 0, honk: 0 };
let crowdJump = 0;
function townTick(dt) {
  FOX.cd -= dt; FOX.party -= dt; FOX.copy -= dt;
  FOX.yaw += angDiff(Math.atan2(PLY.x - FOX.p[0], PLY.z - FOX.p[2]), FOX.yaw) * (1 - Math.exp(-dt * 2));
  // ice-cream truck drives up and down the road and stops for George
  const near = Math.abs(PLY.x - TRUCK.x) < 6 && Math.abs(PLY.z - TRUCK.z) < 4.5 && PLY.h < 2;
  if (near && TRUCK.stop <= 0 && TRUCK.cd <= 0 && !ROOM) { TRUCK.stop = 6; SND.jingle(); TRUCK.cd = 12; say(pick(['Ice cream! Get your ice cream! 🍦', 'Hello football star! Fancy a cone?', 'Strawberry, chocolate or vanilla?']), [TRUCK.x, 3.4, TRUCK.z], 2.5); }
  TRUCK.stop -= dt; TRUCK.cd -= dt; TRUCK.honk -= dt; if (HELD && (HELD.t -= dt) <= 0) HELD = null; if (PLY.wet > 0) PLY.wet -= dt; sprinklerTick(dt);
  if (ROOM) roomTick(dt); hoodTick(dt);
  if (TRUCK.stop <= 0) { TRUCK.x += TRUCK.dir * 5 * dt; if (TRUCK.x > 72) { TRUCK.dir = -1; TRUCK.z = 1.8; } if (TRUCK.x < -72) { TRUCK.dir = 1; TRUCK.z = -1.8; } }
  if (Math.abs(PLY.x - TRUCK.x) < 1.6 && Math.abs(PLY.z - TRUCK.z) < 2.6 && PLY.h < 2.5) { const s = Math.sign(PLY.z - TRUCK.z) || 1; PLY.z = TRUCK.z + s * 2.6; }
  // pigeons fly up when George runs at them
  for (const p of PIGEONS) { const d = Math.hypot(PLY.x - p.x, PLY.z - p.z);
    if (p.fly <= 0 && d < 3 && PLY.mv > .4) { p.fly = 4; p.vx = (p.x - PLY.x) / (d || 1) * 5 + (Math.random() - .5) * 3; p.vz = (p.z - PLY.z) / (d || 1) * 5 + (Math.random() - .5) * 3; SND.flap(); }
    if (p.fly > 0) { p.fly -= dt; p.y = Math.min(6, p.y + dt * 4); p.x += p.vx * dt; p.z += p.vz * dt; p.yaw = Math.atan2(p.vx, p.vz); if (p.fly <= 0) { p.x = p.hx + (Math.random() - .5) * 4; p.z = p.hz; p.y = 0; } }
    else { p.ph += dt * 3; if (Math.random() < dt * .3) p.yaw += (Math.random() - .5) * 2; } }
  for (const d of DUCKS) d.a += d.sp * dt;
  crowdJump -= dt;
  for (const b of BALLS) ballStep(b, dt);
  keeperTick(dt); petTick(dt);
}
function touchWorld(dt) {
  if (ROOM) return;
  sprinklerTouch(dt);
  if (inPool(PLY.x, PLY.z) && PLY.h < 0 && PLY.mv > .3 && Math.random() < dt * 6) burst([PLY.x, 0, PLY.z], 3, [.6, 1, 1.5]);
}
function petCheer() { const P = PETS.find(p => p.id === S.pet); if (!P) return; if (P.id === 'dog') SND.bark(); else if (P.id === 'cat') SND.meow(); else { SND.squawk(); say('GOAL! GOAL! Squawk!', [PET.x, 2.6, PET.z], 1.5); } PET.hop = 1; }
const PET = { x: PLY.x - 2, z: PLY.z + 1, yaw: 0, ph: 0, hop: 0 };
function petTick(dt) {
  if (!S.pet) return; PET.hop = Math.max(0, PET.hop - dt * 1.5);
  if (S.pet === 'parrot') return;
  const tx = PLY.x - Math.sin(PLY.yaw) * 1.6 + Math.cos(PLY.yaw) * .9, tz = PLY.z - Math.cos(PLY.yaw) * 1.6 - Math.sin(PLY.yaw) * .9, d = Math.hypot(tx - PET.x, tz - PET.z);
  if (d > 30) { PET.x = tx; PET.z = tz; }
  const sp = d > .4 ? Math.min(d * 3, 13) : 0; if (sp) { PET.x += (tx - PET.x) / d * sp * dt; PET.z += (tz - PET.z) / d * sp * dt; PET.yaw += angDiff(Math.atan2(tx - PET.x, tz - PET.z), PET.yaw) * Math.min(1, dt * 8); PET.ph += dt * sp * 2.2; }
  [PET.x, PET.z] = ROOM ? roomCollide(PET.x, PET.z) : pushOut(PET.x, PET.z, .3, 0);
}

/* ---------- things to do around town ---------- */
function useOpts() {
  if (ROOM) { const o = ROOM.o; return [...ROOM.opts.map(q => ({ p: [o[0] + q.p[0], 0, o[2] + q.p[1]], label: q.label, go: q.go, r: q.r || 1.8 })), { p: [o[0], 0, o[2] + ROOM.d / 2 - .4], label: '🚪 Go outside', go: exitRoom, r: 1.1 }]; }
  const L = [];
  L.push({ p: SPOT.coach, label: S.matches ? '⚽ Play a match!' : '⚽ Talk to Coach Bart', go: () => coachTalk(), r: 3.4 });
  L.push({ p: SPOT.penalty, label: '🎯 Penalty training', go: () => startTraining('penalty') });
  L.push({ p: SPOT.freekick, label: '🧱 Free-kick training', go: () => startTraining('freekick') });
  L.push({ p: SPOT.header, label: '💥 Header training', go: () => startTraining('header') });
  L.push({ p: SPOT.dribble, label: '🔢 Number dribble', go: () => startTraining('dribble') });
  L.push({ p: SPOT.sprint, label: '🏃 Sprint race', go: () => startTraining('sprint') });
  L.push({ p: SPOT.shop, label: '🚪 Go into the Dream Shop', go: () => enterRoom('shop'), r: 2.6 });
  L.push({ p: SPOT.bank, label: '🚪 Go into the Piggy Bank', go: () => enterRoom('bank'), r: 2.6 });
  L.push({ p: SPOT.waffle, label: '🚪 Go into Waffle World', go: () => enterRoom('waffle'), r: 2.6 });
  L.push({ p: [TRUCK.x, 0, TRUCK.z + (PLY.z > TRUCK.z ? 1.8 : -1.8)], label: '🍦 Ice cream!', go: iceCream, r: 2.6 });
  L.push({ p: SPOT.mascot, label: '🦊 High five Hovey', go: foxFive, r: 2.6 });
  if (S.home === 'villa' || S.home === 'castle') L.push({ p: [HX + 7, 0, HZ + 1.8], label: '🛝 Slide into the pool!', go: startSlide, r: 2.6 });
  L.push({ p: add(HOMEDOOR[S.home], [0, 0, -1.1]), label: `🚪 Go into my ${HOMES.find(h => h.id === S.home).name.toLowerCase()}`, go: () => enterRoom('home'), r: 2 });
  hoodOpts(L);
  return L;
}
function coachTalk() { if (S.matches === 0 && !S.introDone) { S.introDone = 1; save(); say('Welcome to Hove Sport, George! Ready for your first match? ⚽', SPOT.coach.map((v, i) => i === 1 ? 2.8 : v), 3); setTimeout(startMatch, 2200); return; } startMatch(); }
function eatWaffle() { if (S.coins < 3) { SND.bad(); say('I need 3 coins for a waffle...', 'me', 2); return; } S.coins -= 3; hud(); SND.buy(); PLY.sugar = 15; PLY.dance = 1.2; setTimeout(SND.burp, 900);
  say(pick(['Yum! Sugar power! ⚡', 'Best waffle in Belgium! 🧇', 'Mmm... *burp* Sorry!']), 'me', 2.4); hint('⚡ Sugar rush: you run super fast for 15 seconds!', 3); save(); }
let iceCD = 0;
function iceCream() { stick('icecream'); TRUCK.stop = Math.max(TRUCK.stop, 5); SND.jingle(); TRUCK.serve = 1.2; HELD = { m: 'cone', t: 7 }; PLY.freeze = 1.6; SND.brr(); shake = .06; say(pick(['BRAIN FREEZE! 🥶', 'Ice cream for breakfast? YES!', 'Strawberry is the best! 🍓', 'Brrr... worth it!']), 'me', 2.2);
  if (iceCD <= time) { iceCD = time + 90; setTimeout(() => gain(0, 1, mePos()), 900); } }
function foxFive() { FOX.party = 2; SND.good(); say(pick(['Hovey: High five! 🦊✋', 'Hovey: Go Hove, go!', 'Hovey: Score one for me!', 'Hovey: Dance with me! Tap 🕺']), [FOX.p[0], 3.2, FOX.p[2]], 2.2); PLY.dance = 1.4; PLY.danceK = 0; }
function homeTalk() { const H = HOMES.find(h => h.id === S.home); PLY.dance = 1.6; PLY.danceK = 0;
  say(pick(H.id === 'flat' ? ['Home sweet home! One day I\'ll buy a real house.', 'My tiny flat with my big poster! 🏢'] : H.id === 'house' ? ['My own garden! 🏡', 'I love my house!'] : ['Welcome to my villa! Try the slide! 🛝', 'Pool party! 🏊']), 'me', 2.6); hint('🏠 Buy a bigger home in the Dream Shop', 3); }
// the roof slide at the villa and the castle
const slideP = u => add(slideAt(u), [0, -.1, 0]);
function startSlide() { stick('slide'); if (S.ride) S.ride = null; PLY.slide = 0; PLY.frozen = true; SND.slide(); say('WHEEEEE! 🛝', 'me', 2); }
function slideStep(dt) {
  PLY.slide += dt / (PLY.slide < .15 ? 1.4 : 2.2);
  if (PLY.slide < .15) { const u = PLY.slide / .15; PLY.x = HX + 6.4; PLY.z = HZ + 2.2; PLY.h = u * 7.6; PLY.yaw = Math.PI; PLY.anim = 'loop'; PLY.ph += dt * 8; return; }
  const u = Math.min(1, (PLY.slide - .15) / .85), p = slideP(u), q = slideP(Math.min(1, u + .02));
  PLY.x = p[0]; PLY.h = p[1] - .3; PLY.z = p[2]; PLY.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); PLY.anim = 'zit';
  if (u >= 1) { PLY.slide = -1; PLY.frozen = false; PLY.x = HX + .5; PLY.z = HZ - 4.5; PLY.vh = 5; PLY.air = true; SND.splash(); burst([PLY.x, 0, PLY.z], 30, [.6, 1, 1.5]); say('SPLASH! Again! Again!', 'me', 2); }
}

/* ---------- sprinklers on the pitch: every now and then they pop up and spray water ---------- */
const SPRINK = [[-12, PC[1] - 7], [-12, PC[1] + 7], [12, PC[1] - 7], [12, PC[1] + 7]];
let sprinkT = 30, sprinkOn = 0, sprinkWet = false;
function sprinklerTick(dt) { if (MG || MATCH) { sprinkOn = 0; return; } sprinkT -= dt; if (sprinkT <= 0) { sprinkT = 50; sprinkOn = 9; sprinkWet = false; if (Math.abs(PLY.x) < 30 && PLY.z < -5) { SND.splash(); hint('💦 The sprinklers are on! Run through the water!', 3); } } if (sprinkOn > 0) sprinkOn -= dt; }
function sprinklerTouch(dt) { if (sprinkOn <= 0) return; for (const [x, z] of SPRINK) { if (Math.hypot(PLY.x - x, PLY.z - z) < 3.2) { PLY.wet = 2; if (!sprinkWet) { sprinkWet = true; stick('sprinkler'); SND.splash(); say(pick(['SPLASH! So refreshing! 💦', 'I\'m soaked! Haha!', 'Free shower! 🚿']), 'me', 2); gain(0, 1, mePos()); } } } }
let fireworks = 0;

/* ---------- confetti and stars ---------- */
function burst(at_, n = 24, col = null) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random(); confetti.push({ p: at_.slice(), v: [Math.cos(a) * (2 + u * 4), 4 + Math.random() * 5, Math.sin(a) * (2 + u * 4)], t: 0, c: col || [[1.5, .3, .3], [1.5, 1.4, .4], [.4, .8, 1.6], [.5, 1.5, .6], [1.5, 1.5, 1.5]][i % 5], r: Math.random() * 6 }); } }
