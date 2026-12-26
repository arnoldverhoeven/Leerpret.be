'use strict';
/* Robo Wobble: Educational Game — walk around 10 robot worlds with Bolt and code him through puzzles.
   Everything the player sees is in English. */
const $ = s => document.querySelector(s);

/* ---------- saved progress ---------- */
const KEY = 'robowobble-v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
S = Object.assign({ nuts: 0, lv: {}, roam: {}, paint: 'orange', head: 'toaster', owned: ['orange', 'toaster'], unlocked: false, dog: false, sound: true, world: 'junk', intro: false, best: {} }, S);
let saveT = 0; const save = () => { saveT = .4; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('lp-save', () => reallySave()); // another language was chosen: save, the page starts again
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (!IN_APP) S.unlocked = true; // on leerpret.be everything is free; in the app worlds 4–10 are a one-time purchase
const stars = (w, i) => ((S.lv[w] || [])[i] || 0);
const solved = w => (S.lv[w] || []).filter(v => v > 0).length;
const totalStars = () => Object.values(S.lv).reduce((a, r) => a + r.reduce((b, v) => b + (v || 0), 0), 0);
const paidOK = W => W.free || S.unlocked;
const worldIdx = id => WORLDS.findIndex(w => w.id === id);
const worldOpen = i => i === 0 || solved(WORLDS[i - 1].id) >= 3;

/* ---------- sound (tiny synth, no files) ---------- */
let AC = null;
function tone(f0, f1, dur, type = 'sine', vol = .15, delay = 0, vib = 0) {
  if (!AC || !S.sound) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .05);
}
const SND = {
  step() { tone(520, 640, .06, 'square', .04); },
  beep() { tone(880, 1320, .08, 'square', .05); tone(660, 990, .08, 'square', .04, .09); },
  turn() { tone(400, 700, .12, 'triangle', .07); },
  nut() { tone(988, 1480, .08, 'triangle', .12); tone(1480, 1976, .12, 'sine', .09, .06); },
  jump() { tone(300, 760, .2, 'sine', .12); },
  boing() { tone(180, 620, .35, 'sine', .18, 0, 14); },
  bonk() { tone(320, 70, .3, 'triangle', .25); tone(2200, 1800, .2, 'square', .03, .05); },
  splash() { for (let i = 0; i < 6; i++) tone(1800 - i * 200, 400, .12, 'sawtooth', .025, i * .03); tone(200, 80, .4, 'sine', .15); },
  slide() { tone(1200, 1000, .25, 'sine', .05, 0, 30); },
  belt() { tone(140, 150, .25, 'square', .04, 0, 18); },
  tele() { tone(300, 1600, .3, 'sine', .1, 0, 25); tone(1600, 300, .3, 'sine', .08, .3, 25); },
  tick() { tone(1500, 1500, .03, 'square', .05); },
  tock() { tone(1000, 1000, .03, 'square', .05); },
  key() { [784, 988, 1318].forEach((f, i) => tone(f, f, .12, 'triangle', .1, i * .06)); },
  door() { tone(150, 90, .5, 'sawtooth', .07, 0, 6); },
  magnet() { tone(200, 900, .35, 'sawtooth', .05, 0, 40); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, .2, 'triangle', .14, i * .1)); },
  star(i) { const f = [880, 1108, 1318][i] || 880; tone(f, f * 1.5, .25, 'triangle', .13); },
  bad() { tone(220, 140, .35, 'square', .06); },
  pop() { tone(500, 1200, .1, 'sine', .1); },
  toast() { tone(600, 1300, .15, 'square', .06); tone(1300, 900, .2, 'triangle', .08, .12); },
  buy() { tone(523, 1046, .15, 'triangle', .12); tone(784, 1568, .2, 'triangle', .12, .1); },
  robo() { const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const f = 400 + Math.random() * 900; tone(f, f * (Math.random() < .5 ? 1.3 : .7), .07, 'square', .045, i * .08); } },
  squeak() { tone(1400, 1900, .08, 'sine', .08); tone(1700, 2200, .08, 'sine', .06, .1); }
};
function audioOn() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); }
addEventListener('pointerdown', audioOn);

/* ---------- engine ---------- */
const cvs = $('#c');
if (!E.init(cvs)) document.body.innerHTML = '<p style="color:#fff;font:800 22px sans-serif;padding:30px">This game needs WebGL 2. Please try another browser.</p>';
E.scale = .9; E.resize(); addEventListener('resize', () => E.resize());
initBolt(); buildProps(); buildProps2();
const NPCM = {}, GROUND = {};
const groundOf = W => GROUND[W.id] || (GROUND[W.id] = mk(b => { const D = DECO[W.id]; b.add(cylG(WR + 30, WR + 30, .4, 72), ph(0, -.2, 0), W.ground, W.gAux); b.add(tor(WR, .35, 72, 8), ph(0, .05, 0, Math.PI / 2), W.path, 6);
  if (D.track) { b.add(cylG(WR - 3.2, WR - 3.2, .06, 72), ph(0, .02, 0), '#555d70', 6); b.add(cylG(WR - 6.2, WR - 6.2, .08, 72), ph(0, .03, 0), W.ground, W.gAux); for (let k = 0; k < 48; k++) { const a = k / 48 * TAU; b.add(BOX(.9, .05, .25, .02), ph(Math.cos(a) * (WR - 4.7), .07, Math.sin(a) * (WR - 4.7), 0, -a, 0), '#ffffff', 6); } }
  for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + Math.sin(k * 3.1) * .08, s = 4 + Math.abs(Math.sin(k * 2.7)) * 5, d = WR + 11 + s * 1.4 + Math.abs(Math.sin(k * 7.3)) * 6; b.add(SPH, ph(Math.cos(a) * d, 0, Math.sin(a) * d, 0, 0, 0, s * 1.4, s * (.5 + Math.abs(Math.sin(k * 1.9)) * .6), s), mixc(D.rim, k % 3 ? D.rim : D.dots[k % D.dots.length], .35), 3); } }));
const npcOf = W => NPCM[W.id] || (NPCM[W.id] = npcMesh(W.npc.kind, W.npc.c));
// puzzle pieces (white, tinted per world)
const PZM = {
  tile: mk(b => b.add(BOX(1, .5, 1, .1), ph(0, .25, 0), '#ffffff', 6)),
  wall: mk(b => { b.add(BOX(1, 1.35, 1, .12), ph(0, .67, 0), '#ffffff', 6); b.add(BOX(.8, .1, .8, .04), ph(0, 1.37, 0), '#ffffff', 5); }),
  crate: mk(b => { b.add(BOX(.8, .7, .8, .06), ph(0, .85, 0), '#c98a4a', 6); for (const s of [-1, 1]) b.add(BOX(.84, .08, .1, .02), ph(0, .85, s * .37, 0, 0, s * .7), '#8a5a2c', 6); b.add(BOX(.84, .08, .84, .02), ph(0, 1.2, 0), '#8a5a2c', 6); }),
  water: mk(b => b.add(BOX(1, .1, 1, .02), ph(0, .02, 0), '#3d8fd8', 5)),
  ice: mk(b => { b.add(BOX(1, .5, 1, .1), ph(0, .25, 0), '#bfeaff', 5); for (let k = 0; k < 3; k++) b.add(BOX(.06, .02, .4, .01), ph(-.2 + k * .2, .51, (k - 1) * .15, 0, .6, 0), '#ffffff', 4); }),
  belt: mk(b => { b.add(BOX(1, .5, 1, .08), ph(0, .25, 0), '#3a4256', 5); for (const s of [-1, 1]) b.add(BOX(.08, .56, 1, .03), ph(s * .45, .28, 0), '#ffcc1f', 6); }),
  chev: mk(b => { for (const s of [-1, 1]) b.add(BOX(.32, .04, .09, .02), ph(s * .12, 0, s * 0, 0, s * .75, 0), '#ffcc1f', 4); }),
  bumper: mk(b => { b.add(cylG(.38, .38, .4), ph(0, .7, 0), '#ff3fb4', 5); b.add(tor(.38, .07, 24, 8), ph(0, .62, 0, Math.PI / 2), '#ffe14d', 4); b.add(cylG(.4, .4, .06), ph(0, .92, 0), '#fffdf5', 4); }),
  tele: mk(b => { b.add(tor(.36, .07, 28, 8), ph(0, .53, 0, Math.PI / 2), '#ffffff', 4); b.add(cylG(.3, .3, .03), ph(0, .52, 0), '#ffffff', 4); }),
  flag: mk(b => { b.add(BOX(1, .52, 1, .1), ph(0, .26, 0), '#ffffff', 6); for (let x = 0; x < 2; x++) for (let z = 0; z < 2; z++) if ((x + z) % 2) b.add(BOX(.5, .02, .5, .01), ph(-.25 + x * .5, .52, -.25 + z * .5), '#151826', 6); b.add(CY, ph(.3, 1.3, -.3, 0, 0, 0, .04, 1.6, .04), '#2a2f40', 5); b.add(BOX(.6, .4, .04, .02), ph(.62, 1.85, -.3), '#3fa34d', 6); b.add(SPHs, ph(.3, 2.12, -.3, 0, 0, 0, .08), '#ffd34d', 5); }),
  key: mk(b => { b.add(tor(.14, .05, 20, 8), ph(0, 0, 0), '#ffd34d', 5); b.add(BOX(.07, .38, .07, .02), ph(0, -.3, 0), '#ffd34d', 5); for (const y of [-.36, -.46]) b.add(BOX(.12, .05, .06, .02), ph(.08, y, 0), '#ffd34d', 5); }),
  door: mk(b => { b.add(BOX(.86, 1.3, .25, .08), ph(0, .65, 0), '#a8662f', 6); for (const y of [.35, .95]) b.add(BOX(.88, .07, .27, .02), ph(0, y, 0), '#6b3f1a', 6); b.add(SPHs, ph(.28, .65, .14, 0, 0, 0, .06), '#ffd34d', 5); b.add(BOX(.16, .22, .05, .03), ph(0, .7, .14), '#ffd34d', 5); }),
  post: mk(b => { b.add(BOX(.16, 1.3, .16, .04), ph(0, .65, 0), '#2a2f40', 5); b.add(SPHs, ph(0, 1.38, 0, 0, 0, 0, .1), '#ffffff', 4); }),
  bars: mk(b => { for (let k = 0; k < 3; k++) b.add(BOX(.62, .08, .08, .02), ph(0, .35 + k * .3, 0), '#ffffff', 5); }),
  blob: mk(b => { b.add(BOX(.95, .45, .95, .2), ph(0, .22, 0), '#ffffff', 5); b.add(SPHm, ph(0, .5, 0, 0, 0, 0, .3, .12, .3), '#ffffff', 4); }),
  base: mk(b => b.add(BOX(1, .35, 1, .05), ph(0, -.18, 0), '#ffffff', 6)),
  ring: mk(b => b.add(tor(1, .04, 32, 6), ph(0, 0, 0, Math.PI / 2), '#ffffff', 4)),
  beam: mk(b => b.add(CY, ph(0, .5, 0), '#ffffff', 4)),
  arrow: mk(b => { b.add(CONE, ph(0, 0, 0, Math.PI, 0, 0, .45, .7, .45), '#ffcc1f', 4); b.add(CY, ph(0, .6, 0, 0, 0, 0, .18, .6, .18), '#ffcc1f', 4); })
};
const tint = hex => lin(hex);

/* ---------- state ---------- */
let MODE = 'title', W = WORLDS[Math.max(0, worldIdx(S.world))], LAY = null, time = 0, paused = false, peekT = 0;
const PL = { x: 0, z: 4, y: 0, vy: 0, vx: 0, vz: 0, yaw: Math.PI, air: false, ph: 0, anim: 'idle', toast: null, happyT: 0, dizzyT: 0 };
const DOG = { x: 1.5, z: 5.5, yaw: 0, target: null, walk: false };
const input = { x: 0, y: 0, keys: {}, jumpHit: false };
let camYaw = Math.PI, camE = [0, 6, 12], camA = [0, 1, 0];
let portalArmed = false, PZ = null, RUN = null, FX = [], TOAST = null, talk = null, roamNutStreak = 0;
const loads = {};
function loadWorld(id) {
  if (PZ) closePuzzle(); W = WORLDS[worldIdx(id)]; S.world = id; save(); LAY = loads[id] || (loads[id] = layoutWorld(W));
  PL.x = 0; PL.z = 0; PL.y = 0; PL.vx = PL.vz = PL.vy = 0; PL.yaw = Math.PI; camYaw = 0; camE = [0, 6.4, 9.5]; camA = [0, 1.3, 0]; portalArmed = false; DOG.x = 1.6; DOG.z = -2.4; TOAST = null;
  $('#wNaam').textContent = `${W.emo} ${W.name}`;
  peekT = 0; $('#kijk').hidden = true;
  if (!paidOK(W)) { peekT = 45; $('#kijk').hidden = false; setTimeout(() => hint(`👀 Have a look around ${W.name}! The puzzles open when you unlock all worlds.`, 5), 600); }
  else setTimeout(() => hint(`${W.emo} ${W.name}! Walk to the glowing pad to start a puzzle.`, 4), 600);
  banner(`${W.emo} ${W.name}`, `World ${worldIdx(id) + 1} of 10`);
  hud(); missionCard();
}

/* ---------- small ui helpers ---------- */
let hintT = 0; const melding = $('#melding');
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = dur; }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function hud() { $('#nutN').textContent = S.nuts; $('#sterN').textContent = totalStars(); barH(); }
// the top bar can need two lines (long world names): the mission card moves down with it
function barH() { const h = $('#balk').offsetHeight; if (h) document.documentElement.style.setProperty('--balk', h + 'px'); }
addEventListener('resize', barH);
const nextPad = () => { for (let i = 0; i < 5; i++) if (!stars(W.id, i)) return i; return -1; };
const padOpen = i => paidOK(W) && (i === 0 || stars(W.id, i - 1) > 0);
function missionCard() {
  const m = $('#missie'); if (MODE !== 'roam') { m.hidden = true; return; } m.hidden = false;
  if (!paidOK(W)) { m.innerHTML = `🔒 ${W.name}<small>Unlock all worlds to play these puzzles</small>`; return; }
  const n = nextPad();
  if (n < 0) { m.innerHTML = `🏆 ${W.name} complete!<small>Get 3 stars everywhere, or jump into the 🌀 portal</small>`; return; }
  m.innerHTML = `🧩 Puzzle ${n + 1}/5 · ${LEVELS[W.id][n].name}<small>Walk to the glowing pad ${n + 1}</small>`;
}

/* ---------- controls ---------- */
const stuur = $('#stuur'), knuppel = $('#knuppel'), springB = $('#spring'), actie = $('#actie');
let stickId = null, sox = 0, soy = 0;
cvs.addEventListener('pointerdown', e => { if (MODE !== 'roam' || paused || stickId !== null) return; stickId = e.pointerId; sox = e.clientX; soy = e.clientY;
  stuur.style.left = sox + 'px'; stuur.style.top = soy + 'px'; stuur.hidden = false; knuppel.style.transform = ''; input.x = input.y = 0; try { cvs.setPointerCapture(e.pointerId); } catch (er) {} });
cvs.addEventListener('pointermove', e => { if (e.pointerId === stickId) { const h = stuur.offsetWidth / 2 || 70; let x = (e.clientX - sox) / h, y = (e.clientY - soy) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .6}px,${y * h * .6}px)`; } });
const stickEnd = e => { if (e && e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; stuur.hidden = true; };
cvs.addEventListener('pointerup', stickEnd); cvs.addEventListener('pointercancel', stickEnd);
springB.addEventListener('pointerdown', e => { e.preventDefault(); input.jumpHit = true; });
addEventListener('keydown', e => { input.keys[e.code] = true; if (e.code === 'Space') { input.jumpHit = true; e.preventDefault(); } if ((e.code === 'Enter' || e.code === 'KeyE') && !actie.hidden) actie.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; stickEnd(); });
function stickXY() { const k = input.keys; let x = input.x, y = input.y;
  if (k.ArrowLeft || k.KeyA) x = -1; if (k.ArrowRight || k.KeyD) x = 1; if (k.ArrowUp || k.KeyW) y = -1; if (k.ArrowDown || k.KeyS) y = 1; return [x, y]; }

/* ---------- roaming ---------- */
const colliders = () => LAY.items.filter(i => i.solid);
function roamUpdate(dt) {
  const [sx, sy] = stickXY(), mag = Math.min(1, Math.hypot(sx, sy)), frozen = paused || PL.dizzyT > 0;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  let wx = (fx * -sy + rx * sx), wz = (fz * -sy + rz * sx); const wl = Math.hypot(wx, wz); if (wl > 1) { wx /= wl; wz /= wl; }
  const speed = 6.8, grip = W.ice && !PL.air ? 1.6 : PL.air ? 4 : 12;
  const tx = frozen ? 0 : wx * speed, tz = frozen ? 0 : wz * speed;
  PL.vx += (tx - PL.vx) * Math.min(1, grip * dt); PL.vz += (tz - PL.vz) * Math.min(1, grip * dt);
  PL.x += PL.vx * dt; PL.z += PL.vz * dt;
  const sp = Math.hypot(PL.vx, PL.vz);
  if (mag > .1 && !frozen) { const ty = Math.atan2(wx, wz); let d = ty - PL.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); PL.yaw += d * Math.min(1, 10 * dt); }
  // jumping
  if (input.jumpHit && !PL.air && !frozen) { PL.vy = 8.6; PL.air = true; SND.jump(); PL.happyT = .3; }
  input.jumpHit = false;
  // hills: walls when too high, floor otherwise
  for (const H of LAY.hills) { const dx = PL.x - H.x, dz = PL.z - H.z, d = Math.hypot(dx, dz); if (d > H.R + .6 || d < .001) continue;
    for (const l of H.lv) { if (l.h <= PL.y + .62) continue; const m = l.r + .45; if (d < m) { PL.x = H.x + dx / d * m; PL.z = H.z + dz / d * m; } } }
  const fl = floorAt(LAY, PL.x, PL.z);
  if (!PL.air && PL.y > fl + .05) { PL.air = true; PL.vy = 0; }
  if (!PL.air && PL.y < fl) PL.y = fl;
  if (PL.air) { PL.vy -= 22 * dt; PL.y += PL.vy * dt; if (PL.y <= fl && PL.vy <= 0) { PL.y = fl; PL.vy = 0; PL.air = false; puff(PL.x, PL.z, 4); } }
  // world edge and props
  const r = Math.hypot(PL.x, PL.z); if (r > WR - 1) { PL.x *= (WR - 1) / r; PL.z *= (WR - 1) / r; }
  for (const it of colliders()) { const dx = PL.x - it.x, dz = PL.z - it.z, d = Math.hypot(dx, dz), m = it.r + .55;
    if (d < m && d > .001) {
      const ry0 = PL.y - (it.y || 0); if (ry0 < -.3) continue;
      if (it.kind === 'spring' && ry0 < 1.2) { PL.vy = 15; PL.air = true; SND.boing(); it.pop = 1; PL.happyT = 1.2; continue; }
      if (it.kind === 'bumper' && ry0 < 1.5) { PL.vx = dx / d * 16; PL.vz = dz / d * 16; PL.vy = 5; PL.air = true; SND.boing(); it.pop = 1; PL.happyT = .8; bumpScore(it); continue; }
      if (ry0 > (it.h || 1.2)) continue;
      PL.x = it.x + dx / d * m; PL.z = it.z + dz / d * m; } }
  // springs are not solid: check separately
  for (const it of LAY.items) if (it.kind === 'spring') { const d = Math.hypot(PL.x - it.x, PL.z - it.z); if (d < it.r && PL.y - (it.y || 0) < .3 && PL.vy <= 0) { PL.vy = 15; PL.air = true; SND.boing(); it.pop = 1; PL.happyT = 1.2; } }
  PL.ph += sp * dt * 1.7;
  PL.anim = PL.dizzyT > 0 ? 'dizzy' : PL.air ? 'jump' : PL.happyT > 0 ? 'happy' : sp > 4.5 ? 'run' : sp > .6 ? 'walk' : 'idle';
  PL.happyT -= dt; PL.dizzyT -= dt;
  if (sp > .6 && !PL.air && Math.floor(PL.ph * 1.6) !== Math.floor((PL.ph - sp * dt * 1.7) * 1.6)) tone(300 + Math.random() * 80, 260, .05, 'sine', .03);
  // nuts
  const got = S.roam[W.id] = S.roam[W.id] || [];
  LAY.nuts.forEach((n, i) => { if (got.includes(i)) return; if (Math.hypot(PL.x - n[0], PL.z - n[1]) < 1.1 && Math.abs(PL.y + .8 - n[2]) < 1.6) collectRoamNut(i, n); });
  // the toast gimmick
  if (TOAST) { TOAST.vy -= 14 * dt; TOAST.x += TOAST.vx * dt; TOAST.z += TOAST.vz * dt; TOAST.y += TOAST.vy * dt; TOAST.rot += dt * 8;
    if (TOAST.y < 2.6 && TOAST.vy < 0 && Math.hypot(PL.x - TOAST.x, PL.z - TOAST.z) < 1.5 && !TOAST.caught) { TOAST.caught = true; S.nuts += 3; save(); hud(); SND.toast(); banner('Toast-tastic! 🍞', '+3 🔩'); PL.happyT = 1.2; TOAST = null; }
    else if (TOAST.y < 0) { puff(TOAST.x, TOAST.z, 6); TOAST = null; hint('Oops, the toast fell! Catch it next time 🍞', 2.5); } }
  // dog
  if (S.dog) dogUpdate(dt, got);
  // camera follows from behind
  if (mag > .1 && !frozen) { let d = PL.yaw + Math.PI - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw += d * Math.min(1, 1.4 * dt * mag); }
  // things nearby: pad, npc, portal
  near(dt);
  if (peekT > 0) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`; if (peekT <= 0) openSlot(`Want to stay in ${W.name}?`); }
}
function collectRoamNut(i, n) { const got = S.roam[W.id]; got.push(i); S.nuts += 1; save(); hud(); SND.nut(); spark(n[0], n[2], n[1], '#ffd34d', 10);
  if (++roamNutStreak % 5 === 0 && !TOAST) { const a = Math.random() * TAU; TOAST = { x: PL.x, z: PL.z, y: 3, vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 2.4, vy: 11, rot: 0 }; SND.toast(); PL.happyT = .8; hint('🍞 TOAST! Catch it before it lands!', 2.5); }
  if (got.length === LAY.nuts.length) { banner('All golden nuts! 🔩', `in ${W.name}`); SND.win(); } }
let bumpN = 0; function bumpScore(it) { bumpN += 100; spark(it.x, 1.5, it.z, '#ff3fb4', 12); if (bumpN % 1000 === 0) banner(`${bumpN} points! 🎰`); }
function dogUpdate(dt, got) {
  let tx = PL.x - Math.sin(PL.yaw) * 2.2 + Math.cos(PL.yaw) * 1.2, tz = PL.z - Math.cos(PL.yaw) * 2.2 - Math.sin(PL.yaw) * 1.2;
  if (DOG.target == null) { const i = LAY.nuts.findIndex((n, k) => !got.includes(k) && n[2] < 1.5 && Math.hypot(n[0] - DOG.x, n[1] - DOG.z) < 6 && Math.hypot(n[0] - PL.x, n[1] - PL.z) < 9); if (i >= 0 && Math.random() < dt * .6) { DOG.target = i; SND.squeak(); } }
  if (DOG.target != null) { const n = LAY.nuts[DOG.target]; if (got.includes(DOG.target)) DOG.target = null; else { tx = n[0]; tz = n[1]; if (Math.hypot(n[0] - DOG.x, n[1] - DOG.z) < .8) { collectRoamNut(DOG.target, n); hint('Dusty slurped up a nut! 🐶', 1.8); DOG.target = null; } } }
  const dx = tx - DOG.x, dz = tz - DOG.z, d = Math.hypot(dx, dz), sp = DOG.target != null ? 9 : Math.min(8, d * 2.5);
  DOG.walk = d > .4; if (DOG.walk) { DOG.x += dx / d * Math.min(d, sp * dt); DOG.z += dz / d * Math.min(d, sp * dt); DOG.yaw = Math.atan2(dx, dz); }
}
let nearWhat = null;
function near(dt) {
  let what = null; const pd = PADS.map((p, i) => [Math.hypot(PL.x - p[0], PL.z - p[1]), i]).sort((a, b) => a[0] - b[0])[0];
  if (pd[0] < 2.2) what = { t: 'pad', i: pd[1] };
  else if (Math.hypot(PL.x, PL.z) < 2.4 && portalArmed) what = { t: 'portal' };
  if (Math.hypot(PL.x, PL.z) > 3.5) portalArmed = true;
  else if (LAY.npc && Math.hypot(PL.x - LAY.npc[0], PL.z - LAY.npc[1]) < 3.4) what = { t: 'npc' };
  const key = what ? what.t + (what.i ?? '') : null;
  if (key !== nearWhat) { nearWhat = key;
    if (!what) actie.hidden = true;
    else { actie.hidden = false;
      if (what.t === 'pad') { const L = LEVELS[W.id][what.i]; actie.textContent = padOpen(what.i) ? `🧩 Puzzle ${what.i + 1}: ${L.name}` : !paidOK(W) ? '🔒 Unlock all worlds' : `🔒 Solve puzzle ${what.i} first`; actie.onclick = () => padOpen(what.i) ? openPuzzle(what.i) : !paidOK(W) ? openSlot(`Puzzles in ${W.name}`) : (SND.bad(), hint(`Solve puzzle ${what.i} first – it is the glowing pad!`)); }
      else if (what.t === 'portal') { actie.textContent = '🌀 Worlds'; actie.onclick = openMap; }
      else { actie.textContent = `💬 Hi ${W.npc.name}!`; actie.onclick = () => npcTalk(); } } }
  if (what && what.t === 'npc' && !talk) npcTalk();
}
function npcTalk() { const l = W.npc.lines[(talk ? talk.n + 1 : Math.floor(Math.random() * 4)) % W.npc.lines.length]; talk = { txt: l, t: 4.5, n: W.npc.lines.indexOf(l) }; SND.robo(); }

/* ---------- puzzles ---------- */
const TS = 1.25, TOP = .5;
const YAW = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
function gpos(x, y) { return [PZ.cx + (x - (PZ.P.w - 1) / 2) * TS, PZ.cz + (y - (PZ.P.h - 1) / 2) * TS]; }
function openPuzzle(i) {
  const L = LEVELS[W.id][i], P = parseLevel(L), pad = PADS[i];
  PZ = { i, L, P, cx: pad[0], cz: pad[1], prog: [], fails: 0, sol: null, hintN: 0, bx: P.sx, by: P.sy, yaw: YAW[P.dir], tau: 0, got: [], key: false, open: [], anim: 'idle', y: 0, bolt: 0, fallY: 0 };
  MODE = 'puzzle'; RUN = null; stickEnd(); melding.hidden = true; hintT = 0; actie.hidden = true; springB.hidden = true; $('#missie').hidden = true; nearWhat = null;
  if (L.bug) { const sol = solveLevel(L) || [], tools = L.tools.replace('X', '').split('');
    for (let t = 0; t < 40 && sol.length; t++) { const p = sol.map(q => ({ ...q })), k = 1 + Math.floor(Math.random() * (p.length - 1)); if (p[k].c === 'X') continue; const alt = tools.filter(c => c !== p[k].c); p[k].c = alt[Math.floor(Math.random() * alt.length)];
      const st = newState(P); for (const e of expand(p)) { step(P, st, e.c); if (st.done || st.fail) break; } if (!st.done) { PZ.prog = p; break; } } }
  $('#code').hidden = false; $('#cTitel').innerHTML = `${i + 1}. ${L.bug ? '🐞 Bug hunt: ' : ''}${L.name}<small>${L.bug ? 'Bolt wrote this code himself… but it has a bug! Press GO, find the wrong tile and fix it.' : L.hint}</small>`; drawCode(); SND.beep();
  if (!S.intro && W.id === 'junk' && i === 0) { S.intro = true; save(); }
}
function closePuzzle() { if (!PZ) return; RUN = null; $('#dim').hidden = $('#uitslag').hidden = true; MODE = 'roam'; const pad = PADS[PZ.i]; PL.x = pad[0] + 2.6; PL.z = pad[1] + 2.6; PL.y = 0; PZ = null; $('#code').hidden = true; springB.hidden = false; missionCard(); }
$('#codeX').onclick = closePuzzle;
function tilesUsed(prog) { return prog.length; }
function drawCode() {
  const L = PZ.L, prog = PZ.prog, rowP = $('#prog'), rowT = $('#tray'); rowP.innerHTML = '';
  if (PZ.cur != null && PZ.cur >= prog.length) PZ.cur = null;
  const cursor = () => { const d = document.createElement('div'); d.className = 'slot'; d.style.borderColor = '#ffcc1f'; d.style.background = '#fff6d0'; d.style.width = '22px'; return d; };
  prog.forEach((p, k) => { if (PZ.cur === k) rowP.append(cursor()); const b = document.createElement('button'); b.className = 'tile ' + CMD[p.c].cls; b.innerHTML = CMD[p.c].ic + (p.c === 'X' ? `<small>×${p.n}</small>` : ''); b.dataset.k = k;
    b.onclick = () => { if (RUN) return; if (p.c === 'X' && PZ.lastTap !== k) { p.n = p.n >= 4 ? 2 : p.n + 1; SND.turn(); PZ.lastTap = k; hint('Tap 🔁 again to change the number – or tap it twice fast to remove it.', 2.5); clearTimeout(PZ.tapT); PZ.tapT = setTimeout(() => { if (PZ) PZ.lastTap = null; }, 600); }
      else { prog.splice(k, 1); PZ.cur = k < prog.length ? k : null; PZ.lastTap = null; SND.pop(); } drawCode(); }; rowP.append(b); });
  for (let k = prog.length; k < L.max; k++) { const d = document.createElement('div'); d.className = 'slot'; rowP.append(d); }
  const go = document.createElement('button'); go.className = 'knop geel'; go.id = 'go'; go.textContent = '▶ GO!'; go.disabled = !!RUN; go.onclick = runProgram; rowP.append(go);
  rowT.innerHTML = '';
  for (const c of L.tools.split('')) { const b = document.createElement('button'); b.className = 'tile ' + CMD[c].cls; b.innerHTML = CMD[c].ic; b.title = CMD[c].name; b.dataset.c = c;
    b.onclick = () => { if (RUN) return; if (prog.length >= L.max) { SND.bad(); hint(`Only ${L.max} tiles fit! Tap a tile in the program to remove it.`, 3); return; }
      const t = c === 'X' ? { c, n: 2 } : { c }; if (PZ.cur != null) { prog.splice(PZ.cur, 0, t); PZ.cur++; } else prog.push(t); SND.beep(); drawCode(); }; rowT.append(b); }
  const clr = document.createElement('button'); clr.className = 'tile'; clr.style.background = '#9aa0b8'; clr.textContent = '🗑'; clr.title = 'Clear'; clr.onclick = () => { if (RUN) return; prog.length = 0; PZ.cur = null; drawCode(); }; rowT.append(clr);
  const best = stars(W.id, PZ.i), nn = PZ.P.nuts.length;
  $('#doel').innerHTML = `<span class="${best >= 1 ? 'ok' : ''}">⭐ Reach the flag</span>${nn ? `<span>⭐ Grab all ${nn} 🔩</span>` : '<span>⭐ No nuts here!</span>'}<span>⭐ Use ${L.par} tiles or less</span>`;
  if (PZ.hintTile != null) { const t = rowT.querySelector(`[data-c="${PZ.hintTile}"]`); if (t) t.classList.add('hint'); }
}
$('#hintB').onclick = () => { if (RUN || !PZ) return;
  if (!PZ.sol) PZ.sol = solveLevel(PZ.L) || [];
  const prog = PZ.prog, sol = PZ.sol; let k = 0; while (k < prog.length && k < sol.length && prog[k].c === sol[k].c && (prog[k].c !== 'X' || prog[k].n === sol[k].n)) k++;
  if (k < prog.length) { prog.length = k; hint('💡 I removed the tiles after the mistake. Try again from here!', 3.5); drawCode(); return; }
  if (k >= sol.length) { hint('💡 Your program looks right – press GO!', 3); return; }
  const nx = sol[k]; PZ.hintTile = nx.c; hint(`💡 Next tile: ${CMD[nx.c].ic} ${CMD[nx.c].name}${nx.c === 'X' ? ` ×${nx.n}` : ''}`, 3.5); SND.beep(); drawCode(); PZ.hintTile = null; };
function runProgram() {
  if (RUN || !PZ) return; const prog = PZ.prog; if (!prog.length) { SND.bad(); hint('Add some tiles first! Tap ⬆ below.', 3); return; }
  const P = PZ.P, st = newState(P), ex = expand(prog), steps = [];
  for (const e of ex) { const evs = step(P, st, e.c); steps.push({ k: e.from, rep: e.rep, evs, tau: st.tau, c: e.c }); if (st.done || st.fail) break; }
  if (!st.done && !st.fail) steps.push({ k: -1, evs: [{ t: 'lost', x: st.x, y: st.y }], tau: st.tau });
  // replay from the start position
  Object.assign(PZ, { bx: P.sx, by: P.sy, yaw: YAW[P.dir], tau: 0, got: [], key: false, open: [], anim: 'idle', y: 0, fallY: 0 });
  RUN = { steps, si: 0, ei: -1, ev: null, t: 0, dur: 0, st, tiles: tilesUsed(prog) }; drawCode(); nextEvent();
}
function nextEvent() {
  const R = RUN; R.ei++; let s = R.steps[R.si];
  while (s && R.ei >= s.evs.length) { // step done
    PZ.tau = s.tau; if (s.tau > 0 && (PZ.P.g.flat().some(c => 'cClL'.includes(c)))) (s.tau % 2 ? SND.tock : SND.tick)();
    R.si++; R.ei = 0; s = R.steps[R.si]; }
  document.querySelectorAll('#prog .tile').forEach(b => b.classList.toggle('run', s && (+b.dataset.k === s.k || +b.dataset.k === s.rep)));
  if (!s) { R.ev = null; return finishRun(); }
  const e = s.evs[R.ei], from = [PZ.bx, PZ.by]; R.ev = e; R.t = 0; R.from = from; R.fromYaw = PZ.yaw; R.cmd = s.c;
  const D = { move: .36, jump: .5, slide: .16, belt: .3, bounce: .42, tele: .55, turn: .24, wait: .45, magnet: .6, nut: 0, key: .25, door: .35, bonk: 1.1, fall: 1.1, win: 1.7, lost: 1.3, boing: .3 };
  R.dur = D[e.t] ?? .3;
  if (e.t === 'move') SND.step(); else if (e.t === 'jump') SND.jump(); else if (e.t === 'slide') SND.slide(); else if (e.t === 'belt') SND.belt(); else if (e.t === 'bounce' || e.t === 'boing') SND.boing(); else if (e.t === 'tele') SND.tele(); else if (e.t === 'turn') SND.turn(); else if (e.t === 'magnet') SND.magnet(); else if (e.t === 'key') SND.key(); else if (e.t === 'door') SND.door(); else if (e.t === 'bonk') SND.bonk(); else if (e.t === 'fall') SND.splash(); else if (e.t === 'win') SND.win(); else if (e.t === 'lost') SND.bad();
  if (e.t === 'nut') { PZ.got.push(e.x + ',' + e.y); SND.nut(); const p = gpos(e.x, e.y); spark(p[0], TOP + .8, p[1], '#ffd34d', 10); return nextEvent(); }
  if (e.t === 'key') { PZ.key = true; }
  if (e.t === 'door') { PZ.open.push(e.x + ',' + e.y); }
  if (e.t === 'magnet' && e.what === 'nut') PZ.got.push(e.x + ',' + e.y);
  if (e.t === 'magnet' && e.what === 'key') PZ.key = true;
  if (e.t === 'turn') R.toYaw = YAW[e.d];
}
function runUpdate(dt) {
  const R = RUN; if (!R || !R.ev) return; const e = R.ev; R.t += dt; const u = Math.min(1, R.t / R.dur);
  const lerp = (a, b) => a + (b - a) * u, f = R.from;
  PZ.anim = 'walk';
  if (['move', 'slide', 'belt'].includes(e.t)) { PZ.bx = lerp(f[0], e.x); PZ.by = lerp(f[1], e.y); PZ.y = 0; PZ.anim = e.t === 'move' ? 'walk' : e.t === 'belt' ? 'idle' : 'push'; if (e.d != null && e.t !== 'belt') PZ.yaw = YAW[e.d]; }
  else if (e.t === 'jump' || e.t === 'bounce') { PZ.bx = lerp(f[0], e.x); PZ.by = lerp(f[1], e.y); PZ.y = Math.sin(u * Math.PI) * (e.t === 'bounce' ? 2.2 : 1.3); PZ.anim = 'jump'; }
  else if (e.t === 'turn') { let d = R.toYaw - R.fromYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); PZ.yaw = R.fromYaw + d * u; PZ.anim = 'idle'; }
  else if (e.t === 'tele') { PZ.y = u < .5 ? u * 3 : (1 - u) * 3; PZ.shrink = u < .5 ? 1 - u * 2 : (u - .5) * 2; if (u >= .5) { PZ.bx = e.x; PZ.by = e.y; } PZ.anim = 'happy'; }
  else if (e.t === 'wait') PZ.anim = 'think';
  else if (e.t === 'magnet') PZ.anim = 'push';
  else if (e.t === 'bonk') { PZ.anim = 'dizzy'; if (u < .2) { const d = DIRS[PZ.P.dir]; } }
  else if (e.t === 'fall') { PZ.anim = 'fall'; PZ.fallY = -u * u * 2.2; }
  else if (e.t === 'win') PZ.anim = 'happy';
  else if (e.t === 'lost') PZ.anim = 'think';
  else PZ.anim = 'idle';
  if (e.t === 'boing') { PZ.anim = 'jump'; PZ.y = Math.sin(u * Math.PI) * .6; }
  if (u >= 1) { if (e.t === 'tele') PZ.shrink = 1; if (e.t === 'fall' && R.t < R.dur + .01) { const p = gpos(PZ.bx, PZ.by); spark(p[0], .2, p[1], '#8fd3f4', 16); }
    if (e.t === 'win') { const p = gpos(PZ.bx, PZ.by); confetti(p[0], 2, p[1]); }
    nextEvent(); }
}
function finishRun() {
  const R = RUN, st = R.st, P = PZ.P, L = PZ.L;
  if (st.done) {
    const s2 = st.got.length === P.nuts.length, s3 = R.tiles <= L.par, n = 1 + (s2 ? 1 : 0) + (s3 ? 1 : 0), w = W.id, i = PZ.i;
    const old = stars(w, i); S.lv[w] = S.lv[w] || []; const first = !old; if (n > old) { S.nuts += (n - old) * 3 + (first ? 5 : 0); S.lv[w][i] = n; } save(); hud();
    PZ.anim = 'happy'; showResult(n, s2, s3, first);
  } else {
    PZ.fails++; const msg = st.fail === 'fall' ? ['Splash! Bolt is not waterproof… 💦', 'Blub blub! Too far!', 'Oops – that was a hole!'] : st.fail === 'bonk' ? ['BONK! 💫 Something was in the way.', 'Ouch! My toaster!', 'Clang! A wall!'] : ['Hmm… where is the flag? 🤔', 'My program ended, but I am not at the flag!', 'I need more steps!'];
    hint(msg[Math.floor(Math.random() * msg.length)] + (PZ.fails >= 2 ? '  Tap 💡 for help!' : ''), 3.2);
    if (PZ.fails >= 2) $('#hintB').classList.add('hint');
    setTimeout(() => { if (!PZ || RUN !== R) return; Object.assign(PZ, { bx: P.sx, by: P.sy, yaw: YAW[P.dir], tau: 0, got: [], key: false, open: [], anim: 'idle', y: 0, fallY: 0, shrink: 1 }); RUN = null; drawCode(); }, 600);
    return;
  }
}
function showResult(n, s2, s3, first) {
  $('#dim').hidden = false; const u = $('#uitslag'); u.hidden = false; const L = PZ.L;
  $('#uTitel').textContent = ['', 'You did it!', 'Great coding!', 'PERFECT! 🤩'][n];
  const it = [...$('#uSter').children]; it.forEach(s => s.classList.remove('aan'));
  [true, s2, s3].forEach((on, k) => { if (on) setTimeout(() => { it[k].classList.add('aan'); SND.star(k); }, 350 + k * 380); });
  const tips = []; if (!s2) tips.push(`grab all the 🔩 nuts`); if (!s3) tips.push(`use only ${L.par} tiles (you used ${RUN.tiles})`);
  $('#uTekst').textContent = n === 3 ? `Bolt is SO proud of you! ${first ? '+14' : ''} 🔩` : `Next time, try to ${tips.join(' and ')} for more stars!`;
  const last = PZ.i >= 4; $('#uVerder').textContent = last ? '🏆 Done!' : '▶ Next puzzle';
}
$('#uOpnieuw').onclick = () => { $('#dim').hidden = $('#uitslag').hidden = true; const P = PZ.P; Object.assign(PZ, { bx: P.sx, by: P.sy, yaw: YAW[P.dir], tau: 0, got: [], key: false, open: [], anim: 'idle', y: 0, fallY: 0 }); RUN = null; drawCode(); };
$('#uVerder').onclick = () => { $('#dim').hidden = $('#uitslag').hidden = true; RUN = null; const i = PZ.i;
  if (i < 4) { openPuzzle(i + 1); return; }
  closePuzzle(); worldDone(); };
function worldDone() {
  banner(`🏆 ${W.name} complete!`, 'The next world is open!'); SND.win(); confetti(PL.x, 3, PL.z);
  if (!S.dog) { S.dog = true; save(); setTimeout(() => { banner('🐶 Dusty joined you!', 'Your vacuum dog finds golden nuts'); SND.squeak(); }, 2600); }
  const ni = worldIdx(W.id) + 1; if (ni < WORLDS.length && !paidOK(WORLDS[ni])) setTimeout(() => hint(`✨ ${WORLDS[ni].emo} ${WORLDS[ni].name} is glowing behind the 🌀 portal… take a peek!`, 5), 5200);
}

/* ---------- effects ---------- */
function spark(x, y, z, c, n = 8) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, s = 2 + Math.random() * 3; FX.push({ m: PR.light, x, y, z, vx: Math.cos(a) * s, vy: 3 + Math.random() * 4, vz: Math.sin(a) * s, life: .7, t: 0, c: tint(c), s: .22 }); } }
function puff(x, z, n = 6) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU; FX.push({ m: PR.puff, x: x + Math.cos(a) * .4, y: .2, z: z + Math.sin(a) * .4, vx: Math.cos(a) * 1.5, vy: 1, vz: Math.sin(a) * 1.5, life: .6, t: 0, s: .35, a: .8 }); } }
function confetti(x, y, z) { const C = ['#e5392f', '#ffcc1f', '#3fa34d', '#2f9be0', '#e85a9b', '#7a4fd0']; for (let k = 0; k < 50; k++) { const a = Math.random() * TAU, s = 2 + Math.random() * 4; FX.push({ m: PR.confetti, x, y, z, vx: Math.cos(a) * s, vy: 5 + Math.random() * 6, vz: Math.sin(a) * s, life: 2.2, t: 0, c: tint(C[k % 6]), s: 1, spin: Math.random() * 10 }); } }
function fxUpdate(dt) { for (const f of FX) { f.t += dt; f.vy -= (f.m === PR.confetti ? 6 : 12) * dt; if (f.m === PR.confetti) { f.vx *= .98; f.vz *= .98; } f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; } FX = FX.filter(f => f.t < f.life); }
function fxDraw() { for (const f of FX) { const k = 1 - f.t / f.life; E.draw(f.m, ph(f.x, f.y, f.z, f.t * (f.spin || 0), f.t * (f.spin || 0) * .7, 0, f.s * (f.m === PR.confetti ? 1 : .5 + k * .5)), { tint: f.c, noShadow: true, alpha: f.a ? f.a * k : undefined }); } }

/* ---------- drawing ---------- */
function drawWorld() {
  E.draw(groundOf(W), ph(0, 0, 0), { noShadow: true });
  const t = time;
  for (const p of LAY.patches) E.draw(PR.patch, ph(p.x, p.y, p.z, 0, 0, 0, p.r, 1, p.r), { noShadow: true, tint: p.c });
  const pc = tint(W.path); for (const p of LAY.trail) E.draw(PR.stone, ph(p.x, 0, p.z, 0, p.x, 0), { noShadow: true, tint: pc });
  for (const H of LAY.hills) for (const l of H.lv) { E.draw(PR.platSide, ph(H.x, 0, H.z, 0, 0, 0, l.r, l.h - .06, l.r), { ...OL, tint: H.side }); E.draw(PR.platTop, ph(H.x, l.h - .06, H.z, 0, 0, 0, l.r, 1, l.r), { tint: H.top }); }
  for (const f of LAY.flowers) E.draw(PR.flower, ph(f.x, 0, f.z, 0, f.yaw, Math.sin(t * 1.5 + f.x) * .08, f.s), { tint: f.c });
  for (const a of LAY.air) { const b = Math.sin(t * .8 + a.ph);
    if (a.k === 'balloon') E.draw(PR.balloon, ph(a.x, a.y + b * .6, a.z, 0, 0, b * .08), { ...OL, tint: a.c });
    else if (a.k === 'cloud') E.draw(PR.cloud, ph(a.x + Math.sin(t * .05 + a.ph) * 3, a.y, a.z, 0, a.ph, 0, a.s), { noShadow: true });
    else if (a.k === 'planet') E.draw(PR.planet, ph(a.x, a.y + b, a.z, .3, t * .2 + a.ph, 0, a.s), { ...OL, tint: a.c, noShadow: true });
    else E.draw(PR.light, ph(a.x, a.y + b * .8, a.z, 0, 0, 0, .7 + .3 * Math.sin(t * 3 + a.ph)), { noShadow: true, tint: a.c }); }
  for (const it of LAY.items) { let y = 0, ry = it.yaw, s = it.s, ex = 0;
    if (it.pop) { it.pop = Math.max(0, it.pop - .04); }
    if (it.kind === 'gear') { E.draw(PR.gear, ph(it.x, 1.4 * s, it.z, 0, ry, t * .8, s), OL); continue; }
    if (it.kind === 'crane') { E.draw(PR.crane, ph(it.x, 0, it.z, 0, ry, 0, s), OL); const a = ry + Math.sin(t * .5) * .6; E.draw(PR.magnet, ph(it.x + Math.cos(a) * 5 * s, 5.6 * s + Math.sin(t) * .3, it.z - Math.sin(a) * 5 * s, 0, a, 0, s), OL); continue; }
    if (it.kind === 'donut' || it.kind === 'top') ry += t * (it.kind === 'top' ? 3 : .6);
    if (it.kind === 'lolly') ex = Math.sin(t * 2 + it.x) * .05;
    if (it.kind === 'spring') { const p = it.pop || 0; E.draw(PR.spring, ph(it.x, 0, it.z, 0, 0, 0, s, s * (1 + p * .5), s), OL); continue; }
    if (it.kind === 'bumper') { const p = it.pop || 0; E.draw(PR.bumper, ph(it.x, 0, it.z, 0, 0, 0, s * (1 + p * .25)), { ...OL, tint: p > 0 ? [1.3, 1.3, 1.3] : undefined }); continue; }
    if (it.kind === 'neon') { E.draw(PR.neon, ph(it.x, 3 + Math.sin(t + it.x) * .4, it.z, .3, t * .5 + it.x, 0, s), { noShadow: true, tint: [Math.sin(t * 2 + it.x) * .3 + .8, .7, 1] }); continue; }
    if (it.kind === 'block') { const C = ['#e5392f', '#ffcc1f', '#3fa34d', '#2f9be0', '#7a4fd0']; const n = 1 + Math.floor(Math.abs(Math.sin(it.x * 3)) * 3); for (let k = 0; k < n; k++) E.draw(PR.block, ph(it.x, (it.y || 0) + k * s, it.z, 0, ry + k * .4, 0, s), { ...OL, tint: tint(C[(k + Math.floor(Math.abs(it.z))) % 5]) }); it.h = n * s; continue; }
    if (it.kind === 'train') { const a = t * .25, R = WR - 3; E.draw(PR.train, ph(Math.cos(a) * R, 0, Math.sin(a) * R, 0, -a, 0, 1.2), OL); continue; }
    if (it.kind === 'lamp') { E.draw(PR.lamp, ph(it.x, 0, it.z, 0, ry, 0, s), { ...OL, alpha: .85 }); for (let k = 0; k < 3; k++) { const u = (t * .12 + k / 3 + it.x) % 1; E.draw(PR.blob, ph(it.x, (1.4 + Math.sin(u * Math.PI) * 2.2) * s, it.z, 0, 0, 0, s * (.6 + .3 * Math.sin(k + t))), { noShadow: true }); } continue; }
    if (it.kind === 'rocket') { const cyc = (t + it.x * 3) % 14, up = cyc > 10 ? (cyc - 10) ** 2 * 3 : 0; E.draw(PR.rocket, ph(it.x, up, it.z, 0, ry, 0, s), OL); if (up > 0) for (let k = 0; k < 3; k++) E.draw(PR.puff, ph(it.x + Math.sin(k * 7 + t * 20) * .3, up - .3 - k * .5, it.z, 0, 0, 0, .5 + k * .2), { noShadow: true, alpha: .7, tint: [1, .8 - k * .2, .4] }); continue; }
    if (it.kind === 'discoBall') { E.draw(PR.discoBall, ph(it.x, 0, it.z, 0, t * .8, 0, s), OL); continue; }
    if (it.kind === 'pillar') { E.draw(PR.pillar, ph(it.x, it.y || 0, it.z, 0, ry, 0, s), { ...OL, tint: (it.tn || [1, 1, 1]).map(v => v * (1 + .5 * Math.sin(t * 4 + it.x))) }); continue; }
    if (it.kind === 'beachball') ry += t * .3;
    E.draw(PR[it.kind], ph(it.x, y + (it.y || 0), it.z, 0, ry, ex, s), it.tn ? { ...OL, tint: it.tn } : OL);
  }
  if (W.disco) { const C = [[1, .3, .6], [.3, .8, 1], [1, .9, .3], [.5, 1, .5], [.8, .4, 1]]; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * 2, z = j * 2 + 0, k = Math.floor(t * 2.5 + i * 3 + j * 5) % 5, under = Math.hypot(PL.x - x, PL.z - z) < 1.4; if (Math.hypot(x, z) < 2.6) continue; E.draw(PR.tile, ph(x, 0, z), { noShadow: true, tint: C[(k + 5) % 5].map(v => v * (under ? 1.6 : .9)) }); } }
  // roam nuts
  const got = S.roam[W.id] || [];
  LAY.nuts.forEach((n, i) => { if (!got.includes(i)) E.draw(PR.bigNut, ph(n[0], n[2] + Math.sin(t * 3 + i) * .12, n[1], 0, t * 2 + i, 0), OL); });
  // pads
  const np = nextPad();
  PADS.forEach((p, i) => { if (MODE === 'puzzle' && PZ && PZ.i === i) return; const st = stars(W.id, i), open = padOpen(i), glow = !open ? [.35, .38, .45] : st === 3 ? [1, .85, .2] : st ? [.4, 1, .5] : [.3 + .2 * Math.sin(t * 4), .9, 1];
    E.draw(PR.pad, ph(p[0], 0, p[1], 0, 0, 0, 1), { ...OL, tint: undefined }); E.draw(PZM.tile, ph(p[0], .02, p[1], 0, 0, 0, 1.8, .6, 1.8), { tint: glow, noShadow: true });
    if (i === np && open && MODE === 'roam') E.draw(PZM.arrow, ph(p[0], 3.4 + Math.abs(Math.sin(t * 3)) * .7, p[1], 0, t * 2, 0), { noShadow: true }); });
  // portal
  E.draw(PR.portal, ph(0, 0, 0, 0, 0, 0), OL);
  E.draw(PR.portalGlow, ph(0, .32, 0, 0, t, 0), { noShadow: true, tint: [.7 + .3 * Math.sin(t * 3), .55, 1] });
  if (Math.hypot(PL.x, PL.z) > 3 || MODE !== 'roam') for (let k = 0; k < 5; k++) { const u = (t * .5 + k / 5) % 1; E.draw(PZM.ring, ph(0, .4 + u * 3.4, 0, 0, 0, 0, 1.9 * (1 - u * .4)), { noShadow: true, alpha: 1 - u, tint: [.75, .55, 1] }); }
  // npc
  if (LAY.npc) { const [x, z] = LAY.npc, a = Math.atan2(PL.x - x, PL.z - z); E.draw(npcOf(W), ph(x, Math.abs(Math.sin(t * 2.4)) * .15, z, 0, a, Math.sin(t * 2.4) * .06), OL); }
  if (TOAST) { E.draw(PR.toastBig, ph(TOAST.x, TOAST.y, TOAST.z, TOAST.rot, TOAST.rot * .6, 0), OL); E.draw(PZM.ring, ph(TOAST.x, .06, TOAST.z, 0, 0, 0, .6 + TOAST.y * .08), { noShadow: true, tint: [1, .5, .2] }); }
}
function drawPuzzle() {
  const P = PZ.P, t = time, F = W.floor.map(tint), WALL = tint(W.wall);
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    const c = P.g[y][x], [X, Z] = gpos(x, y), k = x + ',' + y, M = ph(X, 0, Z, 0, 0, 0, TS * .98, 1, TS * .98), M1 = ph(X, 0, Z, 0, 0, 0, TS, 1, TS);
    E.draw(PZM.base, ph(X, 0, Z, 0, 0, 0, TS, 1, TS), { noShadow: true, tint: [.25, .27, .35] });
    if (c === '_') { E.draw(PZM.water, M1, { noShadow: true, tint: [.8 + Math.sin(t * 2 + x) * .05, .95, 1.1] }); continue; }
    if (c === 'l' || c === 'L') { const up = (c === 'l') === (PZ.tau % 2 === 0); E.draw(PZM.water, M1, { noShadow: true, tint: [1.2, .6, .9] }); const yy = up ? 0 : -1.1; PZ['pl' + k] = (PZ['pl' + k] ?? yy) + (yy - (PZ['pl' + k] ?? yy)) * .2;
      if (PZ['pl' + k] > -1) E.draw(PZM.blob, ph(X, PZ['pl' + k], Z, 0, 0, 0, TS * .9, 1, TS * .9), { ...(up ? OL : {}), tint: c === 'l' ? [1, .75, .2] : [1, .4, .75] }); continue; }
    if (c === 'i') E.draw(PZM.ice, M, OL);
    else if ('<>^v'.includes(c)) { E.draw(PZM.belt, ph(X, 0, Z, 0, -YAW[{ '^': 0, '>': 1, 'v': 2, '<': 3 }[c]], 0, TS * .98, 1, TS * .98), OL); const d = DIRS[{ '^': 0, '>': 1, 'v': 2, '<': 3 }[c]]; for (let q = 0; q < 2; q++) { const u = ((t * 1.1 + q / 2) % 1) - .5; E.draw(PZM.chev, ph(X + d[0] * u * TS * .9, .52, Z + d[1] * u * TS * .9, 0, Math.atan2(d[0], d[1]), 0, 1.3), { noShadow: true }); } }
    else if (c === 'G') { E.draw(PZM.flag, ph(X, 0, Z, 0, Math.sin(t * 2) * .1, 0, TS * .98, 1, TS * .98), OL); }
    else E.draw(PZM.tile, M, { ...OL, tint: F[(x + y) % 2] });
    if (c === '#') E.draw(PZM.wall, ph(X, .5, Z, 0, 0, 0, TS * .9, 1, TS * .9), { ...OL, tint: WALL });
    else if (c === 'x') E.draw(PZM.crate, ph(X, -.35, Z, 0, 0, 0, TS), OL);
    else if (c === 'n' && !PZ.got.includes(k)) E.draw(PR.bigNut, ph(X, 1.05 + Math.sin(t * 3 + x) * .1, Z, 0, t * 2 + y, 0, .9), OL);
    else if (c === 'o') { const hit = RUN && RUN.ev && (RUN.ev.t === 'bounce' || RUN.ev.t === 'boing') && RUN.t < .2; E.draw(PZM.bumper, ph(X, 0, Z, 0, 0, 0, hit ? 1.25 : 1), OL); }
    else if (c === 'T' || c === 'U') { const col = c === 'T' ? [.75, .4, 1] : [.2, 1, .9]; E.draw(PZM.tele, ph(X, 0, Z, 0, t * 2, 0, 1 + Math.sin(t * 4) * .05), { tint: col, noShadow: true }); E.draw(PZM.beam, ph(X, .5, Z, 0, 0, 0, .35, 1.2 + Math.sin(t * 3) * .2, .35), { tint: col, alpha: .25, noShadow: true }); }
    else if (c === 'k' && !PZ.key) E.draw(PZM.key, ph(X, 1.2 + Math.sin(t * 3) * .1, Z, 0, t * 2, 0, 1.2), OL);
    else if (c === 'D') { const op = PZ.open.includes(k), dy = op ? Math.max(-1.3, (PZ['d' + k] ?? 0) - .05) : 0; PZ['d' + k] = dy; E.draw(PZM.door, ph(X, .5 + dy, Z, 0, 0, 0, TS * .95), OL); }
    else if (c === 'c' || c === 'C') { const open = (c === 'c') === (PZ.tau % 2 === 0), col = c === 'c' ? [.3, .85, 1] : [1, .6, .2];
      for (const s of [-1, 1]) E.draw(PZM.post, ph(X + s * TS * .42, .5, Z), { ...OL, tint: undefined }); for (const s of [-1, 1]) E.draw(PR.light, ph(X + s * TS * .42, 1.9, Z, 0, 0, 0, .12), { noShadow: true, tint: open ? [.4, 1.4, .5] : [1.4, .3, .3] });
      const yy = open ? -.9 : 0; PZ['g' + k] = (PZ['g' + k] ?? yy) + (yy - (PZ['g' + k] ?? yy)) * .25; E.draw(PZM.bars, ph(X, .5 + PZ['g' + k], Z, 0, 0, 0, TS * 1.1, 1, 1), { ...OL, tint: col }); }
  }
  // Bolt on the board
  const [X, Z] = gpos(PZ.bx, PZ.by), sh = PZ.shrink ?? 1;
  drawBolt({ pos: [X, TOP + PZ.y + PZ.fallY, Z], yaw: PZ.yaw, t, anim: PZ.anim, ph: t * 11, paint: S.paint, head: S.head, scale: .62 * sh });
  if (RUN && RUN.ev && RUN.ev.t === 'magnet') { const e = RUN.ev, [mx, mz] = gpos(e.x, e.y), u = Math.min(1, RUN.t / RUN.dur); for (let k = 0; k < 5; k++) { const v = (k / 5 + u) % 1; E.draw(PZM.ring, ph(X + (mx - X) * v, TOP + .9, Z + (mz - Z) * v, 0, Math.atan2(mx - X, mz - Z), Math.PI / 2, .25), { noShadow: true, tint: [1, .3, .6], alpha: 1 - v }); }
    if (e.what) E.draw(e.what === 'nut' ? PR.bigNut : PZM.key, ph(mx + (X - mx) * u, TOP + 1, mz + (Z - mz) * u, 0, t * 6, 0), OL); }
}
function drawTitle() {
  const t = time; E.draw(groundOf(WORLDS[0]), ph(0, 0, 0), { noShadow: true });
  drawBolt({ pos: [0, 0, 0], yaw: Math.sin(t * .6) * .25, t, anim: 'wave', paint: S.paint, head: S.head, scale: 1.4 });
  E.draw(PR.gear, ph(-3.4, 2.6, -3, 0, .4, t), OL); E.draw(PR.gear, ph(3.4, 1.6, -2.6, 0, -.3, -t, .7), OL);
  E.draw(PR.screwTree, ph(-6, 0, -8), OL); E.draw(PR.washer, ph(6, 0, -9, 0, -.5, 0), OL); E.draw(PR.tires, ph(4.2, 0, -3.5), OL);
  if (S.dog) drawDog({ pos: [2.1, 0, 1.2], yaw: -.4, t, anim: 'idle' });
}

/* ---------- labels above things ---------- */
const labelsEl = $('#labels'); const LBL = [];
function label(i, x, y, z, txt, cls) { let el = LBL[i]; if (!el) { el = LBL[i] = document.createElement('div'); labelsEl.append(el); }
  const p = E.project([x, y, z]); el.hidden = !p.ok || p.x < -50 || p.x > innerWidth + 50; el.className = 'lab ' + (cls || ''); if (el.textContent !== txt) el.textContent = txt; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; }
function labels() {
  let n = 0; if (MODE === 'roam') {
    const np = nextPad();
    PADS.forEach((p, i) => { const st = stars(W.id, i), op = padOpen(i); label(n++, p[0], 2.3, p[1], !op ? `🔒 ${i + 1}` : st ? `${i + 1} ${'⭐'.repeat(st)}` : `${i + 1} 🧩`, !op ? 'lock' : st ? 'done' : i === np ? 'next' : ''); });
    label(n++, 0, 4.8, 0, '🌀 Worlds', ''); if (LAY.npc) label(n++, LAY.npc[0], 3.4, LAY.npc[1], W.npc.name, '');
  }
  for (let k = n; k < LBL.length; k++) LBL[k].hidden = true;
  const pr = $('#praat'); if (talk && MODE === 'roam' && LAY.npc) { const p = E.project([LAY.npc[0], 3.9, LAY.npc[1]]); pr.hidden = !p.ok; pr.textContent = talk.txt; pr.style.left = p.x + 'px'; pr.style.top = p.y + 'px'; } else pr.hidden = true;
}

/* ---------- world map ---------- */
function openMap() { paused = true; stickEnd(); actie.hidden = true; nearWhat = null; const g = $('#kGrid'); g.innerHTML = '';
  WORLDS.forEach((w, i) => { const open = worldOpen(i), paid = !w.free && !S.unlocked, st = (S.lv[w.id] || []).reduce((a, v) => a + (v || 0), 0), d = document.createElement('div');
    d.className = 'wk' + (open ? '' : ' dicht') + (paid ? ' betaal' : '') + (w.id === W.id ? ' hier' : '');
    d.innerHTML = `<div class="em">${w.emo}</div><b>${i + 1}. ${w.name}</b><small>${!open ? `🔒 Solve 3 puzzles in ${WORLDS[i - 1].name}` : paid ? '👀 Peek inside · 🔓 Unlock' : `⭐ ${st} / 15`}</small>${paid ? '<span class="slotje">💎</span>' : ''}`;
    d.onclick = () => { if (!open) { SND.bad(); hint(`First solve 3 puzzles in ${WORLDS[i - 1].name}!`, 3); return; } $('#kaart').hidden = true; paused = false; loadWorld(w.id); SND.tele(); };
    g.append(d); });
  $('#kaartKoop').hidden = !!S.unlocked; $('#kaart').hidden = false; }
$('#kaartKoop').onclick = () => { $('#kaart').hidden = true; openSlot(); };
$('#kaartB').onclick = () => { if (MODE === 'roam') openMap(); };
$('#kaartDicht').onclick = () => { $('#kaart').hidden = true; paused = false; };

/* ---------- workshop ---------- */
const ICON = {}; let shopTab = 'head';
const iconEnv = { sun: V.norm([.4, .8, .6]), sunC: [1.5, 1.45, 1.4], sky: [.75, .75, .82], gnd: [.45, .42, .4], fog: [1, 1, 1], fogD: 0, top: [1, 1, 1] };
function boltIcon(head, paint) { const k = head + paint; if (!ICON[k]) ICON[k] = E.icon(() => drawBolt({ pos: [0, 0, 0], yaw: .35, t: 1.2, anim: 'idle', head, paint }), { eye: [1.2, 2.2, 4.4], at: [0, 1.3, 0], fov: .62, size: 4 }, iconEnv, 200); return ICON[k]; }
function openShop() { paused = true; stickEnd(); drawShop(); $('#shop').hidden = false; }
function drawShop() { $('#shopN').textContent = S.nuts; document.querySelectorAll('#shop .tabs .knop').forEach(b => b.classList.toggle('aan', b.dataset.tab === shopTab));
  const g = $('#sGrid'); g.innerHTML = ''; const list = shopTab === 'head' ? HEADS : PAINTS;
  for (const it of list) { const own = S.owned.includes(it.id), on = shopTab === 'head' ? S.head === it.id : S.paint === it.id, d = document.createElement('div'); d.className = 'it' + (on ? ' aan' : '');
    d.innerHTML = `<img src="${shopTab === 'head' ? boltIcon(it.id, S.paint) : boltIcon(S.head, it.id)}" alt=""><b>${it.name}</b><small>${on ? '✔ Wearing' : own ? 'Tap to wear' : `🔩 ${it.cost}`}</small>`;
    d.onclick = () => { if (!own) { if (S.nuts < it.cost) { SND.bad(); hint(`You need ${it.cost - S.nuts} more 🔩. Collect nuts and solve puzzles!`, 3); return; } S.nuts -= it.cost; S.owned.push(it.id); SND.buy(); banner(`New ${shopTab === 'head' ? 'head' : 'paint'}! ✨`); }
      if (shopTab === 'head') S.head = it.id; else S.paint = it.id; SND.robo(); save(); hud(); drawShop(); }; g.append(d); } }
document.querySelectorAll('#shop .tabs .knop').forEach(b => b.onclick = () => { shopTab = b.dataset.tab; drawShop(); });
$('#shopB').onclick = () => { if (MODE === 'roam') openShop(); };
$('#shopDicht').onclick = () => { $('#shop').hidden = true; paused = false; PL.happyT = 1.5; };
$('#geluidB').onclick = () => { S.sound = !S.sound; save(); $('#geluidB').textContent = S.sound ? '🔊' : '🔇'; };
$('#geluidB').textContent = S.sound ? '🔊' : '🔇';

/* ---------- in-app purchase (one-time, non-consumable) ---------- */
const PRODUCT = 'be.agvit.robowobble.allworlds'; let priceTxt = '€2.99', NP = null;
const owns = list => (list || []).some(p => (p.productIdentifier || p.productId) === PRODUCT && (p.purchaseState == null || p.purchaseState === 'PURCHASED' || p.purchaseState === '1' || p.purchaseState === 1 || p.isActive !== false));
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } };
if (IN_APP) { try { NP = capPlugin('NativePurchases'); } catch (e) {} }
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) unlockAll(); } catch (e) {}
  try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; } } catch (e) {} }
function openSlot(title) { paused = true; stickEnd(); actie.hidden = true; nearWhat = null;
  $('#slotTitel').textContent = title || 'Unlock all robot worlds';
  $('#slotTekst').textContent = '7 more worlds with 35 puzzles: Pinball Palace, Robot Disco, Toy Shop Tower, Clock Tower, Lava-Lamp Lagoon, Rocket Garage and the big Robo Rally. One purchase, no ads, no subscriptions.';
  $('#slotKoop').textContent = `🤖 Unlock all worlds · ${priceTxt}`; $('#slotMsg').textContent = ''; $('#slotCode').hidden = true; $('#slot').hidden = false; }
function bought() { unlockAll(); $('#slot').hidden = true; paused = false; peekT = 0; $('#kijk').hidden = true; SND.win(); banner('All worlds unlocked! 🤖', 'Have fun, coder!'); confetti(PL.x, 3, PL.z); nearWhat = null; missionCard(); }
$('#slotKoop').addEventListener('click', async () => { const m = $('#slotMsg');
  if (!NP) { bought(); return; }
  m.textContent = 'One moment…'; $('#slotKoop').disabled = true;
  try { await NP.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); m.textContent = ''; bought(); }
  catch (e) { const t = String(e && (e.message || e.code) || ''); m.textContent = /cancel|1$/i.test(t) ? '' : 'That didn\'t work. Please try again.'; }
  $('#slotKoop').disabled = false; });
$('#slotHerstel').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) return; m.textContent = 'Checking…'; try { await NP.restorePurchases(); } catch (e) {} await checkBuy(); if (S.unlocked) { m.textContent = ''; bought(); } else m.textContent = 'No purchase found.'; });
$('#slotCodeB').addEventListener('click', () => { $('#slotCode').hidden = false; setTimeout(() => $('#slotIn').focus(), 50); });
$('#slotOk').addEventListener('click', () => { if (parseInt($('#slotIn').value, 10) === 58204617) bought(); else { SND.bad(); $('#slotMsg').textContent = 'That code is not right.'; $('#slotIn').value = ''; } });
$('#slotTerug').addEventListener('click', () => { $('#slot').hidden = true; paused = false; if (!paidOK(W) && peekT <= 0) { loadWorld(WORLDS[2].id); } });
if (IN_APP) checkBuy();

/* ---------- start ---------- */
$('#start').onclick = () => { audioOn(); $('#titel').hidden = true; MODE = 'roam'; $('#balk').hidden = false; springB.hidden = false; SND.robo();
  loadWorld(worldOpen(worldIdx(S.world)) ? S.world : 'junk');
  if (!S.introDone) { S.introDone = true; save(); setTimeout(() => hint('👆 Touch the screen and slide to walk · tap JUMP to jump', 5), 2800); } };

/* ---------- main loop ---------- */
let last = 0;
function frame(ms) {
  const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; time += dt;
  if (saveT > 0 && (saveT -= dt) <= 0) reallySave();
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  if (talk && (talk.t -= dt) <= 0) talk = null;
  fxUpdate(dt);
  let cam;
  if (MODE === 'title') { drawTitle(); cam = { eye: [0, 3, 10.5], at: [0, 2.2, 0], fov: .6, far: 300, size: 10 }; }
  else {
    if (MODE === 'roam' && !paused) roamUpdate(dt);
    if (MODE === 'puzzle') runUpdate(dt);
    drawWorld();
    if (MODE === 'roam') { drawBolt({ pos: [PL.x, PL.y, PL.z], yaw: PL.yaw, t: time, anim: PL.anim, ph: PL.ph * 3.2, paint: S.paint, head: S.head }); if (S.dog) drawDog({ pos: [DOG.x, floorAt(LAY, DOG.x, DOG.z), DOG.z], yaw: DOG.yaw, t: time, anim: DOG.walk ? 'walk' : 'idle' }); }
    else if (MODE === 'puzzle') { drawPuzzle(); if (S.dog) drawDog({ pos: [PZ.cx + 4.6, 0, PZ.cz + 2.5], yaw: -.8, t: time, anim: 'idle' }); }
    if (MODE === 'roam') { const ce = [PL.x + Math.sin(camYaw) * 9.5, PL.y * .5 + 6.4, PL.z + Math.cos(camYaw) * 9.5], ca = [PL.x, PL.y * .6 + 1.3, PL.z]; for (let k = 0; k < 3; k++) { camE[k] += (ce[k] - camE[k]) * Math.min(1, 6 * dt); camA[k] += (ca[k] - camA[k]) * Math.min(1, 8 * dt); } cam = { eye: camE.slice(), at: camA.slice(), fov: .95, far: 300, focus: [PL.x, 0, PL.z], size: 18 }; }
    else { const h = PZ.P.h, w = PZ.P.w, sz = Math.max(h, w * 1.25) * TS, portrait = innerHeight > innerWidth;
      const ce = [PZ.cx, 2.6 + sz * (portrait ? 1.08 : .9), PZ.cz + 1.6 + sz * (portrait ? .8 : .66)], ca = [PZ.cx, 0, PZ.cz + (portrait ? 1.7 : 1.0)];
      for (let k = 0; k < 3; k++) { camE[k] += (ce[k] - camE[k]) * Math.min(1, 4 * dt); camA[k] += (ca[k] - camA[k]) * Math.min(1, 4 * dt); } cam = { eye: camE.slice(), at: camA.slice(), fov: .9, far: 300, focus: [PZ.cx, 0, PZ.cz], size: 12 }; }
  }
  fxDraw();
  if (window.RW && RW.camO && MODE === 'roam') cam = RW.camO;
  E.render(cam, MODE === 'title' ? WORLDS[0].env : W.env, time);
  labels();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.RW = { S, PL, get LAY() { return LAY; }, get PZ() { return PZ; }, get mode() { return MODE; }, openPuzzle, loadWorld, LEVELS, WORLDS, PADS, get RUN() { return RUN; }, runProgram, drawCode, openMap, openShop, openSlot, step: (a, b) => { input.x = a; input.y = b; } };
