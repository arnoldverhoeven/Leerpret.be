'use strict';
/* Sub Squad: Ocean Math Adventure — game logic: diving, walking on reef worlds, missions.
   Everything the player sees is in English. */

/* ---------- things in the water between the reefs ---------- */
const STARS = [], SHEEP = [], ROCKS = [];
const bez = (a, c, b, u) => mix3(mix3(a, c, u), mix3(c, b, u), u);
PL.slice(1).forEach((q, qi) => {
  const a = PL[0].pos, b = q.pos, mid = mix3(a, b, .5), side = V.norm(V.cross(V.sub(b, a), [0, 1, 0]));
  const c = add(add(mid, mul(side, (qi % 2 ? -1 : 1) * 70)), [0, 40, 0]);
  for (let k = 3; k <= 15; k++) STARS.push({ p: bez(a, c, b, k / 18), got: 0 });
  SHEEP.push({ id: SHEEP.length, p: add(bez(a, c, b, .55), add(mul(side, (rnd() - .5) * 60), [0, (rnd() - .5) * 30, 0])), ph: rnd() * TAU });
});
for (const [p, ph] of [[[90, 60, 140], 1], [[-260, 160, -560], 2], [[420, -40, -620], 3], [[-120, 40, -760], 4], [[300, 200, -1300], 5], [[-500, 0, -2000], 6]]) SHEEP.push({ id: SHEEP.length, p, ph });
for (let k = 0; k < 60; k++) { const a = rnd() * TAU, d = 110 + rnd() * 60;
  ROCKS.push({ p: [Math.cos(a) * d, (rnd() - .5) * 34, Math.sin(a) * d], s: 1.6 + rnd() * 2.4, m: jellyM, c: k % 4, ax: [rnd() * TAU, rnd() * TAU], sp: (rnd() - .5) * .8 }); }
const DUST = Array.from({ length: 110 }, () => [rnd() * 90 - 45, rnd() * 60 - 30, rnd() * 90 - 45]);
const sheepTotal = SHEEP.length;

/* ---------- saved progress ---------- */
const KEY = 'subsquad-v1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || {};
S = Object.assign({ stars: 0, sheep: [], fuel: 100, visited: {}, quest: {}, secrets: [], unlocked: false, hat: null, paint: null, owned: [], best: {}, pilot: 'blip', days: [], pilots: ['blip'] }, S);
{ const d = new Date(), key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!S.days.includes(key)) S.days.push(key); }
S.visited.cheese = 1;
let saveT = 0; const save = () => { saveT = .5; };
const reallySave = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (!IN_APP) S.unlocked = true; // on leerpret.be everything is free; in the app the far planets are a one-time purchase
const open_ = p => p.free || S.unlocked;
const qs = p => (S.quest[p.id] = S.quest[p.id] || { i: 0, got: [] });
const curQ = p => p.quests[qs(p).i] || null;
function syncItems(p) { const st = qs(p), q = curQ(p); if (!q) return; q.items.forEach((it, i) => { it.got = st.got.includes(i); }); }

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

/* ---------- state ---------- */
const RK = { pos: add(PL[0].padPos, [0, 1.5, 0]), yaw: Math.PI, pitch: Math.PI / 2, roll: 0, speed: 0, push: [0, 0, 0], mode: 'title', at: PL[0], t: 0, from: null };
const W = { p: PL[0], n: [0, 1, 0], h: 0, vh: 0, f: [0, 0, 1], cf: [0, 0, 1], vel: [0, 0, 0], ph: 0, mv: 0, air: false, frozen: false };
let time = 0, camE = [14, 60, 30], camA = [0, 44, 0], camU = [0, 1, 0], shake = 0, act = { who: null, t: -1 }, bonkCD = 0, warnCD = 0, boosting = false;
let peekT = 0, lastTile = -1, confetti = [], hotCD = 0, npcAct = {};
const input = { x: 0, y: 0, boost: false, keys: {}, jumpHit: false };
const goal = () => PL.find(p => p.free && !S.visited[p.id]) || null;
const tang = (v, n) => { const t = V.sub(v, mul(n, V.dot(v, n))), l = len(t); return l < 1e-5 ? V.norm(V.cross(n, [1, 0, 0])) : mul(t, 1 / l); };
const blipPos = () => wp(W.p, W.n, W.h);

/* ---------- speech, hints, HUD ---------- */
const praat = $('#praat'), melding = $('#melding'), missie = $('#missie');
let sayT = 0, sayWho = null, sayAt = null, hintT = 0;
function say(txt, who, dur = 3, at = null) { melding.hidden = true; hintT = 0; praat.textContent = txt; praat.hidden = false; praat.classList.remove('pop'); void praat.offsetWidth; praat.classList.add('pop'); sayT = dur; sayWho = who; sayAt = at; }
function hint(txt, dur = 4) { melding.textContent = txt; melding.hidden = false; hintT = dur; }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function banner(big, small) { const b = $('#banner'); b.innerHTML = `${big}${small ? `<small>${small}</small>` : ''}`; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, 2400); }
function hud() {
  $('#tank i').style.width = S.fuel + '%'; $('#tank').classList.toggle('laag', S.fuel < 20);
  $('#qTank i').style.width = S.fuel + '%';
  $('#sterN').textContent = S.stars; $('#schaapN').textContent = S.sheep.length + '/' + sheepTotal; $('#stickerN').textContent = S.secrets.length + '/' + PL.length;
}
const progress = (p, q) => q.type === 'tiles' ? (q.step || 0) : q.type === 'race' ? (RACE ? RACE.got : 0) : qs(p).got.length;
const ready = (p, q) => (q.type === 'collect' || q.type === 'find') && qs(p).got.length >= q.need;
function missionCard() {
  if (RK.mode !== 'walk') { missie.hidden = true; return; }
  const p = W.p; missie.hidden = false;
  if (!open_(p)) { $('#mIk').textContent = '🔒'; $('#mTitel').textContent = 'Just peeking'; $('#mTekst').textContent = `Missions on ${p.name} open with the whole ocean`; return; }
  const q = curQ(p);
  if (!q) { $('#mIk').textContent = '🏆'; $('#mTitel').textContent = 'All missions done!'; $('#mTekst').textContent = S.secrets.includes(p.id) ? 'You found everything here. Fly on!' : 'Can you find the secret golden sticker?'; return; }
  $('#mIk').textContent = q.icon; $('#mTitel').textContent = `Mission ${q.qi + 1}/${p.quests.length} · ${q.title}`;
  $('#mTekst').textContent = ready(p, q) ? `Go back to ${CH[p.who].name.split(' ')[0]}! 💬` : q.text(progress(p, q));
}

/* ---------- controls ---------- */
const stuur = $('#stuur'), knuppel = $('#knuppel'), turbo = $('#turbo'), landB = $('#land');
let stickId = null;
stuur.addEventListener('pointerdown', e => { stickId = e.pointerId; stuur.setPointerCapture(e.pointerId); stick(e); });
stuur.addEventListener('pointermove', e => { if (e.pointerId === stickId) stick(e); });
const stickEnd = e => { if (e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knuppel.style.transform = ''; };
stuur.addEventListener('pointerup', stickEnd); stuur.addEventListener('pointercancel', stickEnd);
function stick(e) { const r = stuur.getBoundingClientRect(), h = r.width / 2; let x = (e.clientX - r.left - h) / h, y = (e.clientY - r.top - h) / h; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; knuppel.style.transform = `translate(${x * h * .62}px,${y * h * .62}px)`; }
turbo.addEventListener('pointerdown', e => { input.boost = true; input.jumpHit = true; turbo.classList.add('aan'); turbo.setPointerCapture(e.pointerId); });
const tEnd = () => { input.boost = false; turbo.classList.remove('aan'); };
turbo.addEventListener('pointerup', tEnd); turbo.addEventListener('pointercancel', tEnd);
addEventListener('keydown', e => { if (!input.keys[e.code] && e.code === 'Space') input.jumpHit = true; input.keys[e.code] = true; if (e.code === 'Space') e.preventDefault();
  if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'KeyL') && !landB.hidden) landB.click(); });
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; tEnd(); });
function stickXY() { const k = input.keys;
  const kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
  return [clamp(input.x + kx, -1, 1), clamp(input.y + ky, -1, 1)]; }
function controls(mode) {
  const flying = mode === 'fly', walking = mode === 'walk';
  stuur.hidden = turbo.hidden = !(flying || walking);
  turbo.textContent = walking ? 'JUMP' : 'BOOST'; turbo.classList.toggle('spring', walking); turbo.setAttribute('aria-label', walking ? 'Jump' : 'Boost');
  if (!flying && !walking) landB.hidden = true;
}

/* ---------- flying ---------- */
let near = null;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function fly(dt) {
  const [sx, sy] = stickXY(), k = input.keys;
  const wantBoost = input.boost || k.Space || k.ShiftLeft || k.ShiftRight;
  boosting = wantBoost && S.fuel > 0;
  if (wantBoost && S.fuel <= 0 && warnCD <= 0) { say('Out of turbo air! Dock at a reef and fill up at the air station.', 'blip', 3.5); warnCD = 6; }
  if (boosting) { S.fuel = Math.max(0, S.fuel - dt * 4); save(); }
  RK.yaw -= sx * 1.5 * dt;
  RK.pitch = clamp(RK.pitch - sy * 1.1 * dt, -1.05, 1.05);
  if (Math.abs(sy) < .1) RK.pitch *= 1 - .35 * dt;
  RK.roll = lerp(RK.roll, sx * .65, 1 - Math.exp(-dt * 5));
  RK.speed = lerp(RK.speed, boosting ? 62 : 22, 1 - Math.exp(-dt * (boosting ? 1.6 : 1.2)));
  if (len(RK.pos) > 2700) { const to = V.norm(mul(RK.pos, -1)); RK.yaw += angDiff(Math.atan2(to[0], to[2]), RK.yaw) * (1 - Math.exp(-dt * 1.5)); if (warnCD <= 0) { say('Whoa, that\'s the edge of the ocean! Turning back...', 'blip', 3); warnCD = 8; } }
  const f = fwd(RK.yaw, RK.pitch);
  RK.pos = add(RK.pos, mul(add(mul(f, RK.speed), RK.push), dt));
  RK.push = mul(RK.push, Math.exp(-dt * 2.5));
  near = null; let nd = 1e9;
  for (const p of PL) { const d = dist(RK.pos, p.pos);
    if (d < p.r + 2.5) { const n = V.norm(V.sub(RK.pos, p.pos)); RK.pos = add(p.pos, mul(n, p.r + 2.5)); RK.push = mul(n, 12); RK.speed *= .3; bonk(); }
    if (d - p.r < 55 && d - p.r < nd) { nd = d - p.r; near = p; } }
  for (const r of ROCKS) { const d = dist(RK.pos, r.p), m = r.s * 1.1 + 1.2; if (d < m) { const n = V.norm(V.sub(RK.pos, r.p)); RK.pos = add(r.p, mul(n, m)); RK.push = mul(n, 14); RK.speed *= .4; bonk(); } }
  for (const s of STARS) if (!s.got && dist(RK.pos, s.p) < 4) { s.got = 30; S.stars++; save(); SND.star(); pop($('#sterren')); hud(); }
  for (const s of SHEEP) if (!S.sheep.includes(s.id) && !s.beam && dist(RK.pos, s.p) < 6) { s.beam = .001; SND.baa(); }
  if (near) { landB.hidden = false; landB.textContent = open_(near) ? `⚓ Dock at ${near.name}` : `👀 Peek at ${near.name}`;
    if (!near.hi) { near.hi = 1; say(open_(near) ? `Ooh, ${near.name}! Press DOCK!` : `${near.name}! Let's take a peek!`, 'blip', 2.5); } }
  else landB.hidden = true;
  for (const p of PL) if (p !== near && dist(RK.pos, p.pos) - p.r > 90) p.hi = 0;
}
function bonk() { shake = .4; if (bonkCD > 0) return; bonkCD = 1.2; SND.bonk(); say(pick(['Bonk! My nose!', 'Oopsie!', 'Blub! Who put that there?!', 'Squishy! Sorry, jellyfish!']), 'blip', 1.6); }

/* ---------- landing and take-off ---------- */
const landedPos = p => add(p.padPos, [0, 1.5, 0]);
function startLanding(p) {
  RK.mode = 'landing'; RK.t = 0; RK.at = p; RK.from = { pos: [...RK.pos], pitch: RK.pitch, yaw: RK.yaw, roll: RK.roll };
  landB.hidden = true; melding.hidden = true; hintT = 0; controls('landing'); tEnd(); SND.land();
}
function landed() {
  const p = RK.at; RK.speed = 0; RK.push = [0, 0, 0]; RK.pos = landedPos(p); RK.pitch = Math.PI / 2;
  W.ride = null; RACE = null; $('#kijk .ik').textContent = '👀';
  W.p = p; W.n = START_N; W.h = 2; W.vh = 6; W.air = true; W.vel = [0, 0, 0]; W.frozen = false;
  W.f = tang(V.sub(p.charPos, wp(p, START_N)), START_N); W.cf = W.f;
  RK.mode = 'walk'; controls('walk'); syncItems(p); tilesSetup(p);
  if (!S.visited[p.id]) { S.visited[p.id] = 1; save(); checkPilots(); }
  const ch = CH[p.who];
  if (open_(p)) {
    const q = curQ(p);
    say(q ? pick(ch.greet) : 'Hello again, superstar!', p.who, 4);
    setTimeout(() => { if (RK.mode === 'walk' && W.p === p && curQ(p)) say(curQ(p).intro, p.who, 5); }, 4200);
    hint('Walk with the stick · JUMP with the button · walk up to things to use them', 5);
  } else {
    peekT = 45; $('#kijk').hidden = false;
    say(`${pick(ch.greet)} You can look around for a little while!`, p.who, 4.5);
    hint(`👀 You can explore ${p.name} for 45 seconds`, 4);
  }
  missionCard();
}
function takeOff() {
  W.ride = null; RACE = null;
  closePanels(); praat.hidden = true; sayT = 0; melding.hidden = true; hintT = 0; $('#kijk').hidden = true; peekT = 0;
  const p = RK.at, g = goal(), tgt = g && g !== p ? g.pos : (p === PL[0] ? PL[1].pos : PL[0].pos), d = V.sub(tgt, p.pos);
  RK.mode = 'takeoff'; RK.t = 0; RK.from = { yaw: RK.yaw, toYaw: Math.atan2(d[0], d[2]) }; act = { who: null, t: -1 }; p.hi = 1;
  controls('takeoff'); missionCard(); SND.lift();
}
landB.addEventListener('click', () => {
  if (RK.mode === 'fly' && near) return startLanding(near);
  if (RK.mode === 'walk' && use) use.go();
});
$('#slotTerug').addEventListener('click', () => { $('#slot').hidden = true; takeOff(); });
/* ---------- buying the whole ocean (app only) ---------- */
const PRODUCT = 'be.agvit.subsquad.ocean'; let priceTxt = '€2.99', NP = null;
if (IN_APP) { try { NP = window.Capacitor.registerPlugin('NativePurchases'); } catch (e) {} }
const owns = l => (l || []).some(p => p && p.productIdentifier === PRODUCT && (p.purchaseState == null || p.purchaseState === '1' || p.purchaseState === 'PURCHASED' || p.purchaseState === 1));
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) unlockAll(); } catch (e) {}
  try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; $('#slotKoop').textContent = `🌊 Unlock the whole ocean · ${priceTxt}`; } } catch (e) {} }
function bought() { unlockAll(); $('#slot').hidden = true; SND.win(); banner('The whole ocean is yours! 🌊', 'All reefs unlocked'); peekT = 0; $('#kijk').hidden = true; W.frozen = false; missionCard(); markers(); }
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
function closePanels() { $('#quiz').hidden = $('#slot').hidden = true; QZ = null; W.frozen = false; }
$('#opstijgen').addEventListener('click', () => { closePanels(); });
function openFuel(p) { QZ = { kind: 'fuel', p }; W.frozen = true; $('#quiz').hidden = false; $('#opstijgen').textContent = '✔ Done'; nextFuelQ(); hud(); }
function nextFuelQ() {
  if (!QZ) return; const full = S.fuel >= 100;
  $('#opstijgen').className = full ? 'knop groot' : 'knop licht';
  $('#qTitel').textContent = full ? 'Tank full! Bonus stars:' : '🫧 Air station';
  $('#qTeller').textContent = full ? '+1 ⭐ each' : '+20 🫧 each';
  showQ(makeQ(QZ.p), ok => { if (ok) { S.fuel = Math.min(100, S.fuel + 20); S.stars++; save(); hud(); pop($('#sterren')); SND.good(); setTimeout(nextFuelQ, 900); } });
}
function openMission(p, q, onWin, who) {
  QZ = { kind: 'mission', p }; W.frozen = true; $('#quiz').hidden = false;
  $('#qTitel').textContent = `${q.icon} ${q.title}`; $('#qTeller').textContent = '';
  $('#opstijgen').textContent = '✖ Later'; $('#opstijgen').className = 'knop licht'; $('#qTank').hidden = true;
  const Qd = q.ask(), fmt = Qd.fmt || String;
  showQ({ q: Qd.q, c: choices(Qd.a, Qd.step || 1, fmt, 0) }, ok => { if (ok) { SND.good(); setTimeout(() => { closePanels(); onWin(); }, 800); } else say(pick(CH[p.who].bad), who || p.who, 2.2); });
}
function showQ(q, cb) {
  if (QZ && QZ.kind === 'fuel') $('#qTank').hidden = false;
  const v = $('#vraag'), box = $('#antw'); v.textContent = q.q; v.classList.toggle('lang', q.q.length > 34); box.innerHTML = ''; let busy = false;
  for (const c of q.c) { const b = document.createElement('button'); b.textContent = c.t; if (c.t.length > 6) b.className = 'klein';
    b.onclick = () => { if (busy || !QZ) return; if (c.ok) { busy = true; b.classList.add('goed'); const ch = CH[QZ.p.who]; act = { who: QZ.p.who, t: 0 }; say(pick(ch.good), QZ.p.who, 2); setTimeout(() => SND[ch.snd](), 250); blipHop = 0; cb(true); }
      else { b.classList.add('fout'); b.disabled = true; SND.bad(); cb(false); } };
    box.append(b); }
}
const r10 = v => Math.max(10, Math.round(v / 10) * 10);
function choices(ans, step, fmt = v => String(v), min = 0) {
  const s = new Set([ans]); let n = 0;
  while (s.size < 4 && n++ < 80) { const v = ans + (R_(1, 3) * step) * (Math.random() < .5 ? -1 : 1); if (v >= min) s.add(v); }
  return [...s].sort(() => Math.random() - .5).map(v => ({ t: fmt(v), ok: v === ans }));
}
function makeQ(p) {
  const r = Math.random();
  if (r < .15) { const o = pick(PL.filter(q => q !== p)), d = r10(dist(p.pos, o.pos) - p.r - o.r), flown = r10(d * (.2 + Math.random() * .6)) % d || 10;
    return { q: `${o.name} is ${d} metres away. You already swam ${flown} metres. How many metres are left?`, c: choices(d - flown, 10, v => v + ' m', 10) }; }
  if (r < .27) { const s = R_(1, 9), d = R_(1, 3), h = v => ((v - 1 + 12) % 12) + 1;
    return { q: `You dive off at ${s} o'clock. The trip takes ${d} hour${d > 1 ? 's' : ''}. When do you arrive?`, c: choices(s + d, 1, v => h(v) + ' o\'clock', 1) }; }
  const tab = (t, a) => ({ q: `${a} × ${t} = ?`, c: choices(a * t, t, String, 1) });
  switch (p.id) {
    case 'cheese': { const a = R_(2, 12), b = R_(1, 9); return { q: `${a} + ${b} = ?`, c: choices(a + b, 1) }; }
    case 'jelly': return tab(pick([2, 5, 10]), R_(1, 10));
    case 'fizz': { const a = R_(11, 30), b = R_(2, 9); return { q: `${a} − ${b} = ?`, c: choices(a - b, 1) }; }
    case 'disco': return tab(pick([3, 4]), R_(2, 10));
    case 'icecream': { const a = R_(20, 60), b = R_(10, 30); return { q: `${a} + ${b} = ?`, c: choices(a + b, 1) }; }
    default: return tab(R_(6, 9), R_(2, 10));
  }
}

/* ---------- missions ---------- */
function missionDone(p, q) {
  const before = rankOf(doneCount()); const st = qs(p); st.i++; st.got = []; S.stars += 5;
  const after = rankOf(doneCount()); if (after !== before) setTimeout(() => { banner(`New rank! 🎖️`, after[1]); SND.win(); }, 2600); S.fuel = 100; save(); hud(); syncItems(p); tilesSetup(p);
  SND.win(); banner('Mission complete!', '+5 ⭐ and a full tank'); burst(blipPos(), W.n); act = { who: p.who, t: 0 };
  const nq = curQ(p);
  say(nq ? `Thank you!! ${CH[p.who].good[0]} I have another job for you...` : 'You did ALL my missions! You\'re a superstar!', p.who, 3.5);
  if (nq) setTimeout(() => { if (RK.mode === 'walk' && W.p === p) { say(nq.intro, p.who, 5); missionCard(); } }, 3600);
  missionCard(); pop(missie); checkPilots(); if (NETS) NETS.kamer.stuur({ t: 'done', id: ME.id, title: q.title });
}
function talkResident(p) {
  const ch = CH[p.who]; act = { who: p.who, t: 0 }; SND[ch.snd]();
  if (!open_(p)) return say(`${pick(ch.greet)} Unlock the whole ocean and I'll have missions for you!`, p.who, 4);
  const q = curQ(p);
  const rq = p.quests.find(x => x.type === 'race');
  if (q && q.type === 'race' && !RACE) { say('Ready? Go go GO!', p.who, 2); return startRace(p, q); }
  if (!q && rq && !RACE) { say(`Race again? Your record is ${S.best[p.id]} seconds!`, p.who, 2.5); return startRace(p, rq); }
  if (!q) return say(pick(ch.good) + ' Have you found my secret golden sticker yet?', p.who, 3.5);
  if (ready(p, q)) return openMission(p, q, () => missionDone(p, q));
  if (q.type === 'visit') return say(`${q.intro} You've helped ${qs(p).got.length} so far.`, p.who, 4);
  say(q.intro, p.who, 4.5);
}
function pickUp(p, q, i) {
  const st = qs(p); if (st.got.includes(i)) return; st.got.push(i); q.items[i].got = true; save();
  SND.pick(); burst(wp(p, q.items[i].n, q.items[i].h + 1), q.items[i].n, 10);
  const who = CH[p.who].name.split(' ')[0];
  if (q.type === 'find') { say(pick(['Found it!', 'Yay, there it is!', 'Got it!']) + ` Let's bring it to ${who}!`, 'blip', 3); banner('Found it! 🎉'); }
  else if (st.got.length >= q.need) { say(`That's all of them! Back to ${who}!`, 'blip', 3); banner(`${q.need}/${q.need}! 🎉`); }
  missionCard(); pop(missie);
}
function talkNpc(p, q, i) {
  npcAct[i] = 0;
  ({ mouse: SND.squeak, chick: SND.brr, babydragon: SND.hic, parrot: SND.squawk, soldier: SND.wind, bug: () => SND.note(4) })[q.mesh]();
  openMission(p, q, () => { const st = qs(p); st.got.push(i); q.items[i].got = true; save(); npcAct[i] = 0; burst(wp(p, q.items[i].n, 1), q.items[i].n, 12);
    say(pick(['Thank you!', 'Yummy! Thanks!', 'Hooray!', 'You\'re the best!']), 'npc', 2, wp(p, q.items[i].n, 2.6));
    if (st.got.length >= q.need) setTimeout(() => missionDone(p, q), 900); else { missionCard(); pop(missie); } }, 'npc');
}
// dance floor tiles (Disco Planet)
function tilesSetup(p) {
  if (!p.tiles.length) return; const q = curQ(p);
  if (!q || q.type !== 'tiles') { p.tiles.forEach(t => { t.v = 0; t.lit = 0; }); return; }
  const vals = [...q.seq, ...q.decoy].sort(() => Math.random() - .5);
  p.tiles.forEach((t, i) => { t.v = vals[i]; t.lit = 0; }); q.step = 0;
}
function stepTiles(p, pos) {
  const q = curQ(p); if (!q || q.type !== 'tiles' || !open_(p) || W.h > .4) { lastTile = -1; return; }
  let i = -1, bd = 1.7; p.tiles.forEach((t, k) => { const d = dist(t.c, pos); if (d < bd) { bd = d; i = k; } });
  if (i === lastTile) return; lastTile = i; if (i < 0) return;
  const t = p.tiles[i]; if (t.lit) return;
  if (t.v === q.seq[q.step]) { t.lit = 1; SND.note(q.step); q.step++; act = { who: p.who, t: 0 }; missionCard();
    if (q.step >= q.seq.length) { say('GROOVY! You can count AND dance!', p.who, 3); setTimeout(() => missionDone(p, q), 600); } }
  else { SND.bad(); p.tiles.forEach(x => x.lit = 0); q.step = 0; say(`Whoops, wrong step! Start again at ${q.seq[0]}.`, p.who, 2.6); missionCard(); }
}

/* ---------- walking on a planet ---------- */
let use = null, blipHop = -1, RACE = null;
const NPCNAME = { clown: 'little clownfish', chick: 'seal pup', babydragon: 'baby turtle', parrot: 'little parrot', soldier: 'seahorse guard', bug: 'lanternfish' };
function walk(dt) {
  const p = W.p;
  if (W.ride) rideStep(p, dt); else {
  const [sx, sy] = W.frozen ? [0, 0] : stickXY();
  W.cf = tang(W.cf, W.n);
  const cr = V.norm(V.cross(W.cf, W.n));
  let mv = add(mul(W.cf, -sy), mul(cr, sx)); const m = Math.min(1, len(mv));
  if (m > .08) { mv = V.norm(mv); W.f = tang(mix3(W.f, mv, 1 - Math.exp(-dt * 12)), W.n); }
  const target = mul(m > .08 ? mv : [0, 0, 0], 9 * m);
  W.vel = mix3(W.vel, W.air && len(W.vel) > 9.5 ? add(W.vel, mul(target, .2)) : target, 1 - Math.exp(-dt * (W.air ? 2.2 : p.slippy ? 1.3 : 12)));
  W.mv = lerp(W.mv, Math.min(1, len(W.vel) / 8), 1 - Math.exp(-dt * 10)); W.ph += dt * 11 * W.mv;
  const R = p.r + W.h;
  W.n = V.norm(add(W.n, mul(W.vel, dt / R)));
  W.f = tang(W.f, W.n); W.cf = tang(W.cf, W.n); W.vel = mul(tang(W.vel, W.n), len(W.vel));
  if (m > .08 && V.dot(mv, W.cf) > -.4) W.cf = tang(mix3(W.cf, W.f, 1 - Math.exp(-dt * 1.8 * m)), W.n);
  // jump & gravity
  const g = 24 * p.grav;
  if (input.jumpHit && !W.air && !W.frozen && !W.ride) { W.vh = S.hat === 'propeller' ? 12.5 : 9.5; W.air = true; SND.jump(); }
  input.jumpHit = false;
  W.vh -= g * dt; W.h += W.vh * dt;
  if (W.h <= 0) { W.h = 0; if (W.vh < -2 && W.air) shake = Math.min(.15, -W.vh * .008); W.vh = 0; W.air = false; }
  }
  // bouncy things
  for (const b of p.bounce) if (!W.ride && W.h < .9 && W.vh <= 0 && dist(wp(p, b.n), wp(p, W.n)) < b.r) { W.vh = b.pow; W.air = true; b.t = 0; if (b.kind === 'cannon') { W.vel = mul(b.dir, 17); W.f = b.dir; W.cf = b.dir; SND.bonk(); shake = .5; } SND.boing();
    if (bonkCD <= 0) { bonkCD = 1.5; say(pick(b.kind === 'geyser' ? ['Wheeee!', 'Bubble ride!'] : b.kind === 'lava' ? ['WHOOSH!', 'Warm water ride!'] : b.kind === 'bass' ? ['Clam jump!', 'Boogie bounce!'] : b.kind === 'cannon' ? ['KA-BOOOM!', 'I\'m a cannonball!'] : b.kind === 'cloud' ? ['So squishy!', 'Sponge jump!'] : ['Boing!', 'Boing boing!', 'Wheee!']), 'blip', 1.4); } }
  // solid things push you away
  const solids = [...p.solids, { c: p.padPos, r: 1.4 }, { c: p.charPos, r: 1.1 }];
  if (p.train && !W.ride) for (let k = 0; k < 4; k++) { const c = wp(p, carDir(k)), d = V.sub(wp(p, W.n), c), l = len(d); if (l < 2.3) { W.n = V.norm(V.sub(add(c, mul(d, 2.3 / Math.max(l, .01))), p.pos)); if (bonkCD <= 0) { bonkCD = 2; SND.toot(); say('Toot toot! Hop ON the tram, not in front of it!', 'blip', 2); } } }
  if (!W.ride) for (const s of solids) { const d = V.sub(wp(p, W.n), s.c), l = len(d); if (l < s.r + .5 && l > 1e-4) { const np = add(s.c, mul(d, (s.r + .5) / l)); W.n = V.norm(V.sub(np, p.pos)); } }
  for (const h of p.hot) if (W.h < .2 && dist(wp(p, W.n), h.c) < h.r && hotCD <= 0) { hotCD = 1; W.vh = 11; W.air = true; SND.hot(); shake = .2; say(pick(['Hot hot HOT!', 'Ouchie, hot vent!', 'Toasty toes!']), 'blip', 1.4); }
  const pos = blipPos();
  stepTiles(p, wp(p, W.n));
  // pick things up
  const q = curQ(p), canPlay = open_(p);
  if (canPlay && q && (q.type === 'collect' || q.type === 'find')) q.items.forEach((it, i) => { if (!it.got && dist(pos, wp(p, it.n, it.h + .6)) < (it.h > 3 ? 3.4 : 2.4)) pickUp(p, q, i); });
  if (canPlay && !S.secrets.includes(p.id) && dist(pos, wp(p, p.secret, 1.2)) < 2.4) { S.secrets.push(p.id); save(); hud(); checkPilots(); pop($('#stickers')); SND.win(); burst(pos, W.n, 30); banner('Secret sticker! 🏅', `${S.secrets.length} of ${PL.length} found`); say('A golden sticker! Shiny!', 'blip', 2.5); }
  if (RACE && RACE.p === p) raceStep(p, pos, dt);
  // what can I use here?
  use = null; let bd = 3.6; const opts = [];
  opts.push({ c: p.charPos, label: `💬 Talk to ${CH[p.who].name.split(' ')[0]}`, go: () => talkResident(p) });
  opts.push({ c: p.pumpPos, label: '🫧 Air station', go: () => openFuel(p) });
  opts.push({ c: p.padPos, label: '🌊 Set off', go: takeOff, r: 4 });
  if (p.train && !W.ride) { let bk = 0, bdd = 1e9; for (let k = 1; k < 4; k++) { const d = dist(wp(p, W.n), wp(p, carDir(k))); if (d < bdd) { bdd = d; bk = k; } } if (bdd < 4.2) opts.push({ c: wp(p, carDir(bk)), label: '🚂 Hop on the train!', go: () => startRide(p), r: 4.2 }); }
  if (canPlay && q && q.type === 'visit') q.items.forEach((it, i) => { if (!it.got) opts.push({ c: wp(p, it.n), label: `💬 Talk to the ${NPCNAME[q.mesh]}`, go: () => talkNpc(p, q, i) }); });
  for (const o of opts) { const d = dist(wp(p, W.n), o.c); if (d < (o.r || bd)) { bd = d; use = o; } }
  if (use && !W.frozen) { landB.hidden = false; landB.textContent = use.label; } else landB.hidden = true;
  if (!canPlay && peekT > 0) { peekT -= dt; $('#kijkN').textContent = `0:${String(Math.max(0, Math.ceil(peekT))).padStart(2, '0')}`;
    if (peekT <= 0) { W.frozen = true; landB.hidden = true; const ch = CH[p.who]; $('#slotTitel').textContent = `Want to stay at ${p.name}?`; $('#slotTekst').textContent = `${ch.name} has 3 missions, a secret sticker and lots more to discover here. Unlock the whole ocean to play on all ${PL.length} reefs!`; $('#slot').hidden = false; act = { who: p.who, t: 0 }; } }
  // light the spot where Blip stands so it's always daytime there
  ENV.sun = V.norm(add(add(W.n, mul(SUN, .45)), mul(W.cf, -.35))); ENV.up = W.n;
}
const randDirM = () => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
function burst(at, n, count = 24) { for (let i = 0; i < count; i++) { const d = V.norm(add(randDirM(), mul(n, 1.2))); confetti.push({ p: [...at], v: mul(d, 5 + Math.random() * 6), t: 0, c: pick([[1, .85, .2], [1, .4, .7], [.3, .85, 1], [.4, 1, .5]]), n }); } }

/* ---------- toy train ---------- */
const TRAIN_SPD = 15;
const trainLon = () => (time * TRAIN_SPD) % 360;
const carDir = k => dirAt(90, trainLon() - k * 3.4);
const carTan = lon => [-Math.sin(lon * D2R), 0, Math.cos(lon * D2R)];
function startRide(p) { W.ride = { acc: 0 }; W.vel = [0, 0, 0]; SND.toot(); say('All aboard! Toot toot!', 'blip', 2); hint('Hold on tight! Press JUMP to hop off.', 3); }
function rideStep(p, dt) {
  const L = trainLon() - 3.4; W.n = dirAt(90, L); W.h = .95; W.vh = 0; W.air = false; W.mv = 0; W.f = carTan(L);
  W.cf = tang(mix3(W.cf, W.f, 1 - Math.exp(-dt * 3)), W.n); W.ride.acc += dt * TRAIN_SPD;
  if (input.jumpHit) { input.jumpHit = false; W.ride = null; W.n = dirAt(87, L); W.vh = 8; W.air = true; return; }
  if (W.ride.acc >= 360) { W.ride = null; W.n = dirAt(86.5, L); W.h = .3; W.vh = 6; W.air = true; banner('Round the world! 🌍'); SND.win();
    const q = curQ(p); if (open_(p) && q && q.type === 'ride') setTimeout(() => openMission(p, q, () => missionDone(p, q)), 900); else say('What a ride! Again? Toot toot!', 'blip', 2.5); }
}
/* ---------- the Grand Rainbow Race ---------- */
function startRace(p, q) {
  const items = []; for (let i = 0; i < q.need; i++) items.push({ n: dirAt(14 + Math.random() * 62, Math.random() * 360), got: false });
  RACE = { p, q, t: q.time, t0: q.time, items, got: 0 }; $('#kijk').hidden = false; $('#kijk .ik').textContent = '⏱';
  banner('Ready, set, GO! 🏁'); SND.win(); missionCard();
}
function raceStep(p, pos, dt) {
  RACE.t -= dt; $('#kijkN').textContent = `${Math.floor(Math.max(0, RACE.t) / 60)}:${String(Math.ceil(Math.max(0, RACE.t)) % 60).padStart(2, '0')}`;
  RACE.items.forEach(it => { if (!it.got && dist(pos, wp(p, it.n, 1.6)) < 2.8) { it.got = true; RACE.got++; S.stars++; save(); hud(); SND.star(); burst(wp(p, it.n, 1.6), it.n, 10); missionCard(); } });
  if (RACE.got >= RACE.q.need) {
    const used = Math.round(RACE.t0 - RACE.t), best = S.best[p.id], rec = !best || used < best; if (rec) S.best[p.id] = used; save();
    const q = RACE.q; RACE = null; $('#kijk').hidden = true;
    banner(rec ? 'NEW RECORD! 🏆' : 'You made it! 🏁', `${used} seconds${rec || !best ? '' : ` · record: ${best} s`}`); SND.win(); burst(pos, W.n, 40);
    if (curQ(p) === q) setTimeout(() => missionDone(p, q), 1500); else say(rec ? 'WOW! A new record! Splash-tastic!' : `Great race! Can you beat ${best} seconds?`, p.who, 3);
    missionCard();
  } else if (RACE.t <= 0) { const n = RACE.got; RACE = null; $('#kijk').hidden = true; SND.bad(); banner('Time\'s up! ⏱', `You got ${n} of 10`); say('So close! Talk to me to try again!', p.who, 3); missionCard(); }
}
/* ---------- wardrobe, submarine paint and pilot rank ---------- */
const SHOP = {
  pilot: Object.entries(PILOTS).map(([id, p]) => ({ id, em: p.em, name: p.name, price: 0, need: p.need })),
  hat: [{ id: null, em: '🙂', name: 'No hat', price: 0 }, { id: 'party', em: '🥳', name: 'Party hat', price: 10 }, { id: 'cowboy', em: '🤠', name: 'Cowboy hat', price: 15 }, { id: 'chef', em: '👨‍🍳', name: 'Chef\'s hat', price: 15 },
    { id: 'pirate', em: '🏴‍☠️', name: 'Pirate hat', price: 20 }, { id: 'propeller', em: '🚁', name: 'Propeller cap', price: 30, note: 'Jump higher!' }, { id: 'wizard', em: '🧙', name: 'Wizard hat', price: 35 },
    { id: 'helmet', em: '🤿', name: 'Diving helmet', price: 40 }, { id: 'crown', em: '👑', name: 'Golden crown', price: 60 }],
  paint: [{ id: null, em: '🟡', name: 'Classic', price: 0 }, { id: 'mint', em: '🟢', name: 'Mint', price: 15, tint: [.65, 1.2, .9] }, { id: 'pink', em: '🩷', name: 'Bubblegum', price: 15, tint: [1.3, .65, 1.0] },
    { id: 'gold', em: '🟡', name: 'Gold', price: 25, tint: [1.25, 1.0, .45] }, { id: 'galaxy', em: '🟣', name: 'Deep purple', price: 30, tint: [.75, .6, 1.35] }, { id: 'ninja', em: '⚫', name: 'Ninja', price: 40, tint: [.42, .42, .52] }]
};
const RANKS = [[0, 'Cadet Diver'], [3, 'Bubble Rookie'], [6, 'Sub Pilot'], [10, 'Reef Explorer'], [15, 'Wave Rider'], [21, 'Ocean Hero'], [28, 'Captain of the Seas'], [36, 'Legend of the Deep']];
const TOTAL_M = PL.reduce((a, p) => a + p.quests.length, 0);
const doneCount = () => PL.reduce((a, p) => a + Math.min((S.quest[p.id] || { i: 0 }).i, p.quests.length), 0);
const rankOf = n => RANKS.reduce((r, x) => n >= x[0] ? x : r, RANKS[0]);
let kastTab = 'pilot', paused = false;
const NEEDTXT = { visits: 'Visit {n} reefs', missions: 'Finish {n} missions', sheep: 'Rescue {n} baby turtles', stickers: 'Find {n} golden stickers', days: 'Play on {n} different days' };
function needHave(k) { return k === 'visits' ? Object.keys(S.visited).length : k === 'missions' ? doneCount() : k === 'sheep' ? S.sheep.length : k === 'stickers' ? S.secrets.length : S.days.length; }
function pilotOpen(id) { const nd = PILOTS[id].need; if (!nd) return true; const [k, n] = Object.entries(nd)[0]; return needHave(k) >= n; }
function checkPilots() { for (const id in PILOTS) if (!S.pilots.includes(id) && pilotOpen(id)) { S.pilots.push(id); save(); setTimeout(() => { banner('New pilot unlocked! 🎉', `${PILOTS[id].em} ${PILOTS[id].name} — pick them in the wardrobe`); SND.win(); }, 3200); } }
function openKast() {
  paused = true; W.frozen = true; $('#kast').hidden = false; drawKast();
}
function drawKast() {
  const n = doneCount(), rk = rankOf(n), nx = RANKS.find(x => x[0] > n);
  $('#kastSter').textContent = `⭐ ${S.stars}`;
  $('#rang').innerHTML = `Pilot rank<b>🎖️ ${rk[1]}</b>${n} of ${TOTAL_M} missions done${nx ? ` · ${nx[0] - n} more to become <u>${nx[1]}</u>` : ' · you are a legend!'}<i style="--w:${Math.round(n / TOTAL_M * 100)}%"></i>`;
  document.querySelectorAll('#kast .tab').forEach(b => b.classList.toggle('aan', b.dataset.t === kastTab));
  const grid = $('#kastGrid'); grid.innerHTML = '';
  if (!S.unlocked) { const u = document.createElement('button'); u.className = 'knop groot'; u.style.cssText = 'grid-column:1/-1;font-size:20px'; u.textContent = '🌊 Unlock all reefs';
    u.onclick = () => { $('#kast').hidden = true; $('#slotTitel').textContent = 'Unlock the whole ocean'; $('#slotTekst').textContent = `7 more reefs with 31 missions, golden stickers, the Bubble Express, a sunken pirate cove, a rainbow race and lots more. One purchase, no ads, no subscriptions.`; $('#slot').hidden = false; }; grid.append(u); }
  for (const it of SHOP[kastTab]) {
    if (kastTab === 'pilot') { const open = S.pilots.includes(it.id) || pilotOpen(it.id), on = S.pilot === it.id, el = document.createElement('div');
      let need = ''; if (!open) { const [k, n] = Object.entries(it.need)[0]; need = `<small>🔒 ${NEEDTXT[k].replace('{n}', n)} (${Math.min(needHave(k), n)}/${n})</small>`; }
      el.className = 'ding2' + (on ? ' op' : '') + (!open ? ' duur' : '');
      el.innerHTML = `<span class="em">${open ? it.em : '❔'}</span><span>${open ? it.name : '???'}</span>${need}<button class="kn">${on ? '✔ Flying' : open ? 'Pick' : '🔒 Locked'}</button>`;
      el.querySelector('button').onclick = () => { if (!open) { SND.bad(); return; } if (!S.pilots.includes(it.id)) S.pilots.push(it.id); S.pilot = it.id; save(); SND.pick(); drawKast(); if (NETS) NETS.kamer.track(); };
      grid.append(el); continue; }
    const own = it.price === 0 || S.owned.includes(kastTab + ':' + it.id), on = S[kastTab] === it.id, el = document.createElement('div');
    el.className = 'ding2' + (on ? ' op' : '') + (!own && S.stars < it.price ? ' duur' : '');
    el.innerHTML = `<span class="em">${it.em}</span><span>${it.name}</span>${it.note ? `<small>${it.note}</small>` : ''}<button class="kn">${on ? '✔ Wearing' : own ? 'Wear' : `⭐ ${it.price}`}</button>`;
    el.querySelector('button').onclick = () => {
      if (!own) { if (S.stars < it.price) { hint(`You need ${it.price - S.stars} more ⭐ — do missions and catch stars!`, 3); SND.bad(); return; }
        S.stars -= it.price; S.owned.push(kastTab + ':' + it.id); SND.buy(); hud(); }
      S[kastTab] = it.id; save(); SND.pick(); drawKast(); if (NETS) NETS.kamer.track(); };
    grid.append(el);
  }
}
document.querySelectorAll('#kast .tab').forEach(b => b.onclick = () => { kastTab = b.dataset.t; drawKast(); });
$('#kastB').addEventListener('click', openKast);
$('#kastDicht').addEventListener('click', () => { $('#kast').hidden = true; paused = false; W.frozen = !!QZ; });


/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Cosmic', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Panda', 'Koala', 'Mango', 'Kiwi', 'Banana', 'Turtle', 'Gecko', 'Lemur', 'Otter', 'Parrot', 'Dolphin', 'Squid', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '🎉'];
let ME = (() => { try { const m = JSON.parse(localStorage.getItem('subsquad-player')) || JSON.parse(localStorage.getItem('planethop-player')) || JSON.parse(localStorage.getItem('wacky-speler')); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const pickA = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newOffer = () => { offer = [pickA(ADJ), pickA(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { paused = true; W.frozen = true; if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen(); $('#samen').hidden = false;
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('subsquad-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { $('#samen').hidden = true; paused = false; W.frozen = !!QZ; }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your diver name</h3><p>This is the name your friends will see.</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Dive together in the same ocean — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">🌊 Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const names = [ME.naam + ' (you)', ...Object.values(friends).map(f => `${PILOTS[f.pilot] ? PILOTS[f.pilot].em : '👽'} ${f.name}`)];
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
const myInfo = () => ({ name: ME.naam, pilot: S.pilot, hat: S.hat, paint: S.paint, t: NETS ? NETS.t0 : 0 });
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
  const L = Object.entries(st).map(([id, a]) => { const x = a && a[0] || {}; return { id, name: typeof x.name === 'string' ? x.name.slice(0, 40) : '?', pilot: PILOTS[x.pilot] ? x.pilot : 'blip', hat: HAT[x.hat] ? x.hat : null, paint: SHOP.paint.some(p => p.id === x.paint) ? x.paint : null, t: +x.t || 0 }; }).sort((a, b) => a.t - b.t);
  if (L.length > 4 && L.findIndex(x => x.id === ME.id) >= 4) { leaveRoom(); spErr = 'That game is full (4 players).'; spView = 'code'; drawSamen(); return; }
  const nw = {};
  for (const p of L.slice(0, 4)) { if (p.id === ME.id) continue; const old = friends[p.id]; nw[p.id] = Object.assign(old || { mode: 'none', a: null, cur: null, emo: null, ph: 0 }, p); if (!old && RK.mode !== 'title') hint(`🤝 ${p.name} joined the game!`, 3); }
  for (const id in friends) if (!nw[id]) hint(`👋 ${friends[id].name} left the game`, 3);
  friends = nw; samenPill(); if (!$('#samen').hidden && spView === 'lobby') drawSamen();
}
const num = v => typeof v === 'number' && Number.isFinite(v);
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num)) {
    if (p.m === 1 && Number.isInteger(p.pl) && PL[p.pl] && p.a.length === 9) { const n = V.norm(p.a.slice(0, 3)); if (len(n) < .5) return; f.mode = 'walk'; f.pl = p.pl; f.tgt = { n, h: clamp(p.a[3], 0, 40), f: V.norm(p.a.slice(4, 7)), mv: clamp(p.a[7], 0, 1), air: p.a[8] === 1 }; if (!f.cur || f.cur.pl !== p.pl) f.cur = { ...f.tgt, pl: p.pl }; }
    else if (p.m === 0 && p.a.length === 7) { f.mode = 'fly'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -4000, 4000)), yaw: p.a[3], pitch: clamp(p.a[4], -1.6, 1.6), roll: clamp(p.a[5], -1, 1), boost: p.a[6] === 1 }; if (!f.cur || f.cur.pos == null) f.cur = { ...f.tgt }; }
    else f.mode = 'none';
  } else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'done' && typeof p.title === 'string') hint(`🎉 ${f.name} finished “${p.title.slice(0, 40)}”!`, 3.5);
}
function friendPos(f) { return f.mode === 'walk' && f.cur && PL[f.cur.pl] ? wp(PL[f.cur.pl], f.cur.n, f.cur.h) : f.mode === 'fly' && f.cur ? f.cur.pos : null; }
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f), mp = RK.mode === 'walk' ? blipPos() : RK.pos; if (!fp || dist(fp, mp) > 6) return;
  fiveCD[id] = time + 10; S.stars += 2; save(); hud(); SND.win(); banner('High five! ✋', `with ${f.name} · +2 ⭐`); burst(mp, RK.mode === 'walk' ? W.n : [0, 1, 0], 20);
}
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
let myEmo = null;
function samenPill() { const n = Object.keys(friends).length; $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 1000) / 1000;
    if (RK.mode === 'walk') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 1, pl: PL.indexOf(W.p), a: [...W.n.map(r), r(W.h), ...W.f.map(r), r(W.mv), W.air ? 1 : 0] });
    else if (RK.mode === 'fly' || RK.mode === 'takeoff' || RK.mode === 'landing') NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 0, a: [...RK.pos.map(v => Math.round(v * 10) / 10), r(RK.yaw), r(RK.pitch), r(RK.roll), boosting ? 1 : 0] });
    else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 2, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue;
    if (f.mode === 'walk' && f.cur.n) { f.cur.n = V.norm(mix3(f.cur.n, f.tgt.n, k)); f.cur.h = lerp(f.cur.h, f.tgt.h, k); f.cur.f = V.norm(mix3(f.cur.f, f.tgt.f, k)); f.cur.mv = f.tgt.mv; f.cur.air = f.tgt.air; f.cur.pl = f.tgt.pl || f.cur.pl; f.ph += dt * 11 * f.cur.mv; }
    else if (f.mode === 'fly' && f.cur.pos) { f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k; f.cur.pitch = lerp(f.cur.pitch, f.tgt.pitch, k); f.cur.roll = lerp(f.cur.roll, f.tgt.roll, k); f.cur.boost = f.tgt.boost; } }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null;
}
function drawFriends() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], c = f.cur; if (!c) continue; const hat = f.hat ? HAT[f.hat] : null;
    if (f.mode === 'walk' && c.n && PL[c.pl]) { const p = PL[c.pl]; if (dist(camE, p.pos) - p.r > 300) continue;
      const BW = basis(wp(p, c.n, c.h + .88), c.n, c.f, .95); drawBlip(BW, time + id.length, { body: true, pilot: f.pilot, walk: f.ph, mv: c.air ? 0 : c.mv, air: c.air, hat, wave: f.emo && f.emo.e === '👋' });
      if (hat && hat.glass) E.draw(helmetGlass, BW, { alpha: .28, noShadow: true }); }
    else if (f.mode === 'fly' && c.pos) { if (dist(c.pos, RK.pos) > 900) continue; const RM = X(T(...c.pos, -c.pitch, c.yaw, c.roll), T(0, 0, 0, Math.PI / 2)), pt = SHOP.paint.find(x => x.id === f.paint);
      E.draw(rocketM, RM, pt && pt.tint ? { ...OL, tint: pt.tint } : OL); E.draw(glassM, RM, { alpha: .3, noShadow: true }); drawBlip(X(RM, X(T(0, .3, -.47, -Math.PI / 2, 0, 0, .36), T(0, 0, 0, 0, Math.PI, 0))), time, { pilot: f.pilot, hat: hat && !hat.glass ? hat : null });
      E.draw(flameM, X(RM, T(0, -1.9, 0, 0, time * (c.boost ? 40 : 18), 0)), OL); for (let k = 0; k < 4; k++) { const ph = (time * 1.2 + k / 4) % 1; E.draw(bubbleM, X(RM, T(Math.sin(k * 2.1 + time) * .3, -2.2 - ph * 3, Math.cos(k * 1.7) * .3, 0, 0, 0, .12 + ph * .1)), { alpha: .45 * (1 - ph), noShadow: true }); } } }
}
function friendMarkers() {
  if (!NETS) return;
  for (const id in friends) { const f = friends[id], fp = friendPos(f); if (!fp) continue;
    const same = RK.mode === 'walk' ? f.mode === 'walk' && f.cur && PL[f.cur.pl] === W.p : RK.mode === 'fly';
    const up = f.mode === 'walk' ? f.cur.n : [0, 1, 0], d = dist(fp, RK.mode === 'walk' ? blipPos() : RK.pos);
    place(poolEl(`${f.emo ? `<span class="e">${f.emo.e}</span>` : ''}<b>${PILOTS[f.pilot].em} ${esc(f.name)}</b>${RK.mode === 'fly' ? '<small></small>' : ''}`, 'vriend'), add(fp, mul(up, 2.8)), same || d < 400, RK.mode === 'fly' ? r10(d) + ' km' : null); }
  if (myEmo && RK.mode === 'walk') place(poolEl(`<span class="e">${myEmo.e}</span>`, 'vriend'), add(blipPos(), mul(W.n, 3)), true);
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);

/* ---------- start ---------- */
$('#start').addEventListener('click', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); startHum(); } catch (e) {}
  $('#titel').hidden = true; $('#balk').hidden = false; hud();
  RK.at = PL[0]; landed();
  if (!S.introDone) { S.introDone = 1; save(); setTimeout(() => { if (RK.mode === 'walk') hint('Tip: walk to your 🟡 submarine and press SET OFF to swim to other reefs!', 5); }, 12000); }
});

/* ---------- markers ---------- */
const merkDiv = $('#merkers');
for (const p of PL) { p.el = document.createElement('div'); p.el.className = 'merk'; merkDiv.append(p.el); }
for (const s of SHEEP) { s.el = document.createElement('div'); s.el.className = 'merk'; s.el.innerHTML = '<b>🐢</b>'; merkDiv.append(s.el); }
const pool = []; let poolN = 0;
function poolEl(html, cls) { let e = pool[poolN]; if (!e) { e = document.createElement('div'); merkDiv.append(e); pool.push(e); } poolN++; if (e._h !== html) { e.innerHTML = html; e._h = html; } e.className = 'merk ' + cls; return e; }
function place(el, wp_, show, label) {
  if (!show) { el.style.opacity = 0; return; }
  const r = M4.pt(E.VP, wp_); let x = r[0] / r[3], y = r[1] / r[3]; const behind = r[3] < 0; if (behind) { x = -x; y = -y; }
  const on = !behind && Math.abs(x) < .92 && Math.abs(y) < .86;
  if (!on) { const k = Math.max(Math.abs(x) / .86, Math.abs(y) / .74) || 1; x /= k; y /= k; }
  el.classList.toggle('rand', !on); el.style.opacity = 1;
  if (label != null) { const sm = el.querySelector('small'); if (sm) sm.textContent = label; }
  const hw = el.offsetWidth / 2 + 6, hh = el.offsetHeight / 2 + 6;
  el.style.left = clamp((x * .5 + .5) * innerWidth, hw, innerWidth - hw) + 'px'; el.style.top = clamp((.5 - y * .5) * innerHeight, hh + (on ? el.offsetHeight / 2 : 70), innerHeight - hh) + 'px';
}
function markers() {
  const flying = RK.mode === 'fly', g = goal();
  for (const p of PL) { const d = dist(RK.pos, p.pos) - p.r, html = `<b>${p.name}${open_(p) ? '' : ' 🔒'}</b><small></small><span class="pijl"></span>`; if (p.el._h !== html) { p.el.innerHTML = html; p.el._h = html; }
    p.el.classList.toggle('doel', p === g); place(p.el, add(p.pos, [0, p.r + 3, 0]), flying && d > 60, r10(d) + ' km'); }
  for (const s of SHEEP) place(s.el, add(s.p, [0, 2.2, 0]), flying && !S.sheep.includes(s.id) && !s.beam && dist(RK.pos, s.p) < 220, null);
  poolN = 0;
  if (RK.mode === 'walk') {
    const p = W.p, q = curQ(p), me = blipPos(), canPlay = open_(p);
    if (canPlay && q) {
      if (ready(p, q)) place(poolEl('<b>💬</b><span class="pijl"></span>', 'ding doel'), add(p.charPos, mul(RES_N, 4.6)), true);
      else if (q.type !== 'tiles') { let off = 0; q.items.map(it => ({ it, d: dist(me, wp(p, it.n, it.h)) })).filter(o => !o.it.got).sort((x, y) => x.d - y.d).forEach(({ it }) => {
        const w = wp(p, it.n, it.h + (q.type === 'visit' ? 2.6 : 2)), r = M4.pt(E.VP, w), onScr = r[3] > 0 && Math.abs(r[0] / r[3]) < .92 && Math.abs(r[1] / r[3]) < .86;
        if (onScr || off++ < 1) place(poolEl(`<b>${q.icon}</b>`, 'ding'), w, true); }); }
    }
    if (canPlay && q && q.type === 'tiles') p.tiles.forEach(t => place(poolEl(`<b>${t.v}</b>`, 'tegel' + (t.lit ? ' aan' : '')), wp(p, t.n, 1.2), dist(me, t.c) < 30));
    if (RACE && RACE.p === p) RACE.items.forEach(it => { if (!it.got) place(poolEl('<b>⭐</b>', 'ding'), wp(p, it.n, 3), true); });
    if (S.fuel < 30) place(poolEl('<b>🫧</b>', 'ding'), wp(p, PUMP_N, 4), dist(me, p.pumpPos) > 4);
    if (!q || !canPlay) place(poolEl('<b>⚓</b>', 'ding'), add(p.padPos, [0, 5, 0]), dist(me, p.padPos) > 6);
  }
  friendMarkers();
  for (let i = poolN; i < pool.length; i++) pool[i].style.opacity = 0;
}

/* ---------- main loop ---------- */
const ENV = { ocean: true, sun: SUN, sunC: [1.35, 1.4, 1.3], sky: [.3, .45, .55], gnd: [.12, .16, .2], fog: [.05, .25, .38], fogD: .0042, top: [.3, .75, .9], deep: [.01, .07, .18], up: [0, 1, 0], cau: .9, lit: 1 };
// how deep are we? the deeper the reef nearby, the darker and bluer the water
let depthNow = 0;
function oceanTick(dt) {
  let w = 0, d = 0; const c = camE; for (const p of PL) { const x = Math.max(8, dist(c, p.pos) - p.r), k = 1 / (x * x); w += k; d += k * p.deep; }
  const tgt = clamp(d / w + (120 - c[1]) / 900, 0, 1); depthNow = lerp(depthNow, tgt, 1 - Math.exp(-dt * 1.5)); const u = depthNow;
  ENV.top = mix3([.35, .82, .95], [.05, .2, .42], u); ENV.deep = mix3([.02, .14, .3], [0, .015, .06], u);
  ENV.fog = mix3([.07, .36, .5], [.01, .07, .17], u); ENV.sky = mix3([.42, .62, .7], [.12, .2, .34], u); ENV.gnd = mix3([.2, .25, .26], [.04, .06, .12], u);
  ENV.sunC = mix3([1.45, 1.45, 1.3], [.75, .9, 1.15], u); ENV.cau = 1.1 * (1 - u * .8); ENV.lit = 1 - u * .75; ENV.fogD = lerp(.0038, .0062, u);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  bonkCD -= dt; warnCD -= dt; hotCD -= dt; shake = Math.max(0, shake - dt);
  if (saveT > 0 && (saveT -= dt) <= 0) reallySave();
  if (act.who) { act.t += dt / 1.6; if (act.t >= 1) act = { who: null, t: -1 }; }
  for (const k in npcAct) { npcAct[k] += dt / 1.2; if (npcAct[k] > 1) delete npcAct[k]; }
  if (blipHop >= 0) { blipHop += dt / .7; if (blipHop >= 1) blipHop = -1; }
  for (const s of STARS) if (s.got > 0) s.got = Math.max(0, s.got - dt);
  for (const b of PL) for (const x of b.bounce) x.t += dt;
  for (const s of SHEEP) if (s.beam) { s.beam += dt / .7; if (s.beam >= 1) { s.beam = 0; S.sheep.push(s.id); save(); hud(); checkPilots(); pop($('#schapen'));
    say(S.sheep.length >= sheepTotal ? 'ALL the baby turtles are safe! You\'re a shell-ebrity!' : pick(['Gotcha, little one!', 'Turtle-y safe!', 'Welcome aboard, little turtle!', 'Shell-tastic!']), 'blip', 2.2); } }
  confetti = confetti.filter(c => (c.t += dt) < 1.6); for (const c of confetti) { c.v = add(c.v, mul(c.n, -12 * dt)); c.p = add(c.p, mul(c.v, dt)); }

  let eye, at, up = [0, 1, 0], fov = 1.0, k = 2.5;
  const p = RK.at;
  if (RK.mode !== 'walk') { ENV.sun = SUN; ENV.up = [0, 1, 0]; }
  if (RK.mode === 'fly') {
    if (!paused) fly(dt); const f = fwd(RK.yaw, RK.pitch);
    eye = add(add(RK.pos, mul(f, -11)), [0, 4.6, 0]); at = add(add(RK.pos, mul(f, 12)), [0, 1.2, 0]); fov = 1.0 + (RK.speed - 24) / 46 * .22; k = 5;
  } else if (RK.mode === 'landing') {
    RK.t += dt / 2.6; const u = ease(Math.min(1, RK.t)), lp = landedPos(p), c = add(lp, [0, 18, 0]);
    RK.pos = bez(RK.from.pos, c, lp, u); RK.pitch = lerp(RK.from.pitch, Math.PI / 2, ease(Math.min(1, RK.t * 1.6)));
    RK.yaw = RK.from.yaw + angDiff(Math.PI, RK.from.yaw) * u; RK.roll = RK.from.roll * (1 - u);
    eye = add(p.padPos, [0, 9, 18]); at = add(p.padPos, [0, 2, 0]); if (RK.t >= 1) landed();
  } else if (RK.mode === 'takeoff') {
    RK.t += dt / 2.2; const u = Math.min(1, RK.t), lp = landedPos(p);
    RK.pos = add(lp, [0, 34 * u * u, 0]); RK.yaw = RK.from.yaw + angDiff(RK.from.toYaw, RK.from.yaw) * ease(u);
    RK.pitch = lerp(Math.PI / 2, .15, ease(clamp((u - .45) / .55, 0, 1)));
    eye = add(lp, [0, 6 + 20 * u * u, 20]); at = RK.pos;
    if (RK.t >= 1) { RK.mode = 'fly'; RK.speed = 26; controls('fly'); }
  } else if (RK.mode === 'walk') {
    if (!paused) walk(dt); const pos = blipPos(), portrait = innerWidth < innerHeight, back = portrait ? 10.5 : 8.5;
    eye = add(add(pos, mul(W.n, portrait ? 5.6 : 4.8)), mul(W.cf, -back)); at = add(add(pos, mul(W.n, 1.2)), mul(W.cf, 6)); up = W.n; k = 6;
  } else { // title
    const a = time * .12; eye = add(p.padPos, [Math.sin(a) * 16, 6 + Math.sin(time * .2) * 2, Math.cos(a) * 16]); at = add(p.padPos, [0, 2.4, 0]);
  }
  if (window.CAMX) { const c = window.CAMX(); eye = c[0]; at = c[1]; up = c[2] || up; k = 60; }
  const s = 1 - Math.exp(-dt * k);
  if (RK.mode === 'title') { camE = eye; camA = at; camU = up; }
  else { camE = mix3(camE, eye, s); camA = mix3(camA, at, Math.min(1, s * 1.4)); camU = V.norm(mix3(camU, up, s)); }
  const sh = shake > 0 ? mul([Math.sin(time * 70), Math.cos(time * 63), Math.sin(time * 51)], shake * .5) : [0, 0, 0];
  if (hum) { const tgt = RK.mode === 'fly' ? (boosting ? .045 : .02) : RK.mode === 'takeoff' ? .05 : 0; hum.g.gain.value = lerp(hum.g.gain.value, tgt, .1); hum.o.frequency.value = lerp(hum.o.frequency.value, boosting ? 58 : 38, .05); }

  netTick(dt); oceanTick(dt);
  trailTick(dt, RK.mode === 'fly' ? (boosting ? 1.6 : .75) : RK.mode === 'takeoff' ? 1.8 : RK.mode === 'landing' ? .4 : 0);
  draw(); drawFriends();
  E.resize();
  E.render({ eye: add(camE, sh), at: camA, up: camU, fov, far: 5200, near: .3, focus: RK.mode === 'walk' ? blipPos() : RK.mode === 'fly' ? RK.pos : add(p.padPos, [0, 2, 0]), size: 24 }, ENV, time);
  markers(); bubble();
  if (hintT > 0 && (hintT -= dt) <= 0) melding.hidden = true;
  requestAnimationFrame(frame);
}
function bubble() {
  if (sayT <= 0) { praat.hidden = true; return; }
  sayT -= 1 / 60;
  let wp_;
  if (sayAt) wp_ = sayAt;
  else if (sayWho === 'blip') wp_ = RK.mode === 'fly' ? add(RK.pos, [0, 2.6, 0]) : RK.mode === 'walk' ? add(blipPos(), mul(W.n, 2.8)) : add(RK.pos, [0, 3, 0]);
  else { const pl = PL.find(q => q.who === sayWho); if (!pl) { praat.hidden = true; return; } wp_ = add(pl.charPos, mul(RES_N, 4.2)); }
  let q = E.project(wp_); praat.hidden = false;
  if (!q.ok || q.x < 0 || q.x > innerWidth || q.y < 60 || q.y > innerHeight - 40) q = { x: innerWidth / 2, y: (innerWidth < 640 ? 200 : 150) + praat.offsetHeight + 16 };
  const w = praat.offsetWidth / 2;
  praat.style.left = clamp(q.x, w + 8, innerWidth - w - 8) + 'px'; praat.style.top = clamp(q.y, praat.offsetHeight + 175, innerHeight) + "px";
}

/* ---------- drawing ---------- */
const ITEM = { shell: shellM, sock: sockM, yarn: yarnM, jstar: starfishM, bubble: bubbleM, crown: crownM, goldshell: shellM, conch: conchM, egg: eggM, fire: pearlM, gem: gemM, scoop: iceM, cherry: pearlM, bone: toothM, leaf: kelpLeafM, purse: purseM, coin: coinM, chest: chestM, map: mapM, block: blockM, duck: duckM, balloon: bubbleM, ring: ringM };
let propA = 0; const TRAIL = [];
function trailTick(dt, fl) {
  for (const b of TRAIL) { b.t += dt / 1.6; b.p = add(b.p, [Math.sin(b.t * 9 + b.s * 40) * dt * .8, dt * 3, 0]); }
  while (TRAIL.length && TRAIL[0].t >= 1) TRAIL.shift();
  if (fl > 0 && TRAIL.length < 160) { const RM = X(T(...RK.pos, -RK.pitch, RK.yaw, RK.roll), T(0, 0, 0, Math.PI / 2)); for (let k = 0; k < (fl > 1.2 ? 3 : 1); k++) TRAIL.push({ p: M4.pt(RM, [(rnd() - .5) * .8, -2.1 - rnd() * .4, (rnd() - .5) * .8]), t: 0, s: .08 + rnd() * .12 }); }
}
const JELLYC = [[1, .8, 1.3], [1.3, .75, 1.1], [.7, 1.1, 1.4], [1.2, 1.1, .7]];
const RAINBOW = [[1.4, .3, .3], [1.4, .75, .25], [1.4, 1.25, .3], [.35, 1.3, .45], [.3, .8, 1.5], [.45, .45, 1.5], [1.0, .45, 1.5]];
const BLOCKC = [[1.4, .35, .35], [1.4, 1.2, .3], [.4, 1.3, .5], [.35, .8, 1.5], [1.1, .5, 1.5], [1.4, .7, .25]];
function drawPlanet(p, here) {
  let M = T(...p.pos);
  if (p.id === 'jelly' && !here) { const w = Math.sin(time * 2.2) * .012; M = T(...p.pos, 0, 0, 0, 1 + w, 1 - w, 1 + w); }
  E.draw(p.mesh, M);
  if (p.ring) E.draw(p.ring, X(T(...p.pos), T(0, 0, 0, .35, time * .2, .2)), { noShadow: true });
  const cd = dist(camE, p.pos) - p.r;
  if (cd > 260) return;
  for (const pr of p.props) E.draw(pr.mesh, pr.m, pr.o ? { ...OL, ...pr.o } : OL);
  for (const b of p.bounce) if (b.t < .5) { const sq = Math.sin(b.t / .5 * Math.PI) * .25; E.draw(bubbleM, X(basis(wp(p, b.n, .5), b.n, [0, 0, 1]), T(0, 0, 0, 0, 0, 0, b.r * (1 + sq), .4, b.r * (1 + sq))), { alpha: .25 * (1 - b.t * 2), noShadow: true }); }
  for (const a of p.anim) {
    if (a.k === 'bub') { const ph = (time * .12 + a.ph) % 1; E.draw(bubbleM, X(T(...p.pos), T(...mul(a.n, p.r + ph * 12), 0, 0, 0, .4 + 1.2 * (1 - ph))), { alpha: .35 * (1 - ph * .6), noShadow: true }); }
    else if (a.k === 'smoke') for (let i = 0; i < 3; i++) { const ph = (time * .25 + a.ph + i / 3) % 1; E.draw(fireM, X(T(...p.pos), T(...mul(a.n, p.r + 6 + ph * 9), 0, 0, 0, .9 + ph * 2.2)), { alpha: .5 * (1 - ph), tint: [.45, .42, .45], noShadow: true }); }
    else if (a.k === 'spk') { const beat = Math.max(0, Math.sin(time * 8)); E.draw(dotM, X(basis(wp(p, a.n, 3.4), a.n, [0, 0, 1]), T(0, 0, 0, 0, 0, 0, .3 + beat * .25)), { tint: [1, .3 + .7 * ((time * .5) % 1), 1], noShadow: true }); }
  }
  const q = curQ(p);
  for (const t of p.tiles) { const on = q && q.type === 'tiles' && open_(p), blink = on && !t.lit ? .5 + .5 * Math.sin(time * 4 + t.n[0] * 20) : 1;
    E.draw(tileM, X(T(...p.pos), onS(t.n, p.r, 0)), { tint: t.lit ? [.4, 1.4, .5] : on ? [1.2 * blink + .3, .6, 1.4] : [.6, .55, .9] }); }
  // resident and little ones
  CH[p.who].draw(basis(p.charPos, RES_N, V.sub(camE, p.charPos), 1.45), time + p.r, act.who === p.who && act.t >= 0 ? act.t : -1);
  const st = S.quest[p.id];
  if (p.id === 'cheese' && st && st.i > 2) { const n = dirAt(12, 222); CH.moo.draw(basis(wp(p, n), n, V.sub(camE, wp(p, n)), .7), time * 1.3, -1); }
  if (q && (here || cd < 120)) {
    q.items.forEach((it, i) => {
      if (it.got && q.type !== 'visit') return;
      const base = wp(p, it.n, it.h), face = V.sub(camE, base);
      if (q.type === 'visit') { const a = npcAct[i] != null ? npcAct[i] : -1, B = basis(base, it.n, face, .55);
        const hop = Math.abs(Math.sin(time * 6 + i)) * .1 + (a >= 0 ? Math.sin(a * Math.PI) * .8 : 0), spinA = a >= 0 ? a * TAU : Math.sin(time * 2 + i) * .4;
        const swim = Math.sin(time * 2 + i) * .5;
        if (q.mesh === 'clown') E.draw(clownM, X(B, T(0, .6 + Math.sin(time * 3 + i) * .25 + (a >= 0 ? Math.sin(a * Math.PI) * .8 : 0), 0, 0, spinA + swim, Math.sin(time * 8 + i) * .1, 1.8)), OL);
        else if (q.mesh === 'chick') E.draw(sealM, X(B, T(0, hop, 0, 0, spinA, Math.sin(time * 3 + i) * .1, 1.9)), OL);
        else if (q.mesh === 'bug') E.draw(lanternM, X(B, T(0, 1.2 + Math.sin(time * 3 + i) * .3 + (a >= 0 ? Math.sin(a * Math.PI) : 0), 0, 0, swim + (a >= 0 ? a * TAU : 0), 0, 2.4)), { ...OL, tint: it.got ? [1.7, 1.5, .7] : [.75, .75, .85] });
        else (q.mesh === 'soldier' ? CH.teddy : q.mesh === 'parrot' ? CH.squawk : CH.harry).draw(B, time + i, a);
        return; }
      if (q.mesh === 'calf') { CH.moo.draw(basis(base, it.n, face, .7), time * 1.3, -1); return; }
      if (q.mesh === 'babywhale') { CH.bubbles.draw(basis(base, it.n, face, .4), time * 1.4, -1); return; }
      const bob = Math.sin(time * 2.5 + i) * .25, spin = time * 1.5 + i, mesh = ITEM[q.mesh];
      const sc = { egg: q.type === 'find' ? 2.4 : 1.2, bubble: .8, jstar: 1.1, fire: 1.1, gem: 1.3, ring: 2.2, chest: 1.3, balloon: 1.5, block: 1, cherry: 2.6, crown: 1.5, purse: 1.6, conch: 1.1, sock: 1.3, shell: 1.4, goldshell: 1.6 }[q.mesh] || 1.2;
      const tint = q.mesh === 'fire' ? [1.5, .85, .5] : q.mesh === 'goldshell' ? [1.5, 1.2, .35] : q.mesh === 'sock' ? BLOCKC[i % 6] : q.mesh === 'gem' ? (it.col != null ? RAINBOW[it.col] : [1.4, .25, .35]) : q.mesh === 'ring' ? [1.3, 1.05, .4] : q.mesh === 'block' ? BLOCKC[i % 6] : null;
      const o = q.mesh === 'bubble' || q.mesh === 'balloon' ? { alpha: .45, noShadow: true } : tint ? { ...OL, tint } : OL;
      const still = q.mesh === 'chest' || q.mesh === 'map';
      E.draw(mesh, X(basis(base, it.n, [0, 0, 1]), T(0, still ? (q.mesh === 'chest' ? -.15 : .05) : .6 + bob, 0, 0, still ? i : q.mesh === 'ring' ? time * .6 + i : spin, 0, sc)), o);
    });
  }
  if (RACE && RACE.p === p) RACE.items.forEach(it => { if (!it.got) E.draw(starM, X(basis(wp(p, it.n, 1.6 + Math.sin(time * 3) * .2), it.n, [0, 0, 1]), T(0, 0, 0, 0, time * 3, 0, 1.1)), { ...OL, tint: [1.3, 1.15, .4] }); });
  if (p.train) for (let k = 0; k < 4; k++) { const L = trainLon() - k * 3.4, n = dirAt(90, L); E.draw(k ? wagonM : locoM, basis(wp(p, n, .3), n, carTan(L)), k ? { ...OL, tint: BLOCKC[k] } : OL); }
  for (const a of p.anim) if (a.k === 'float') { const pu = Math.sin(time * 2.4 + a.ph) * .12; E.draw(jellyM, X(basis(wp(p, a.n, 14 + Math.sin(time * .5 + a.ph) * 2), a.n, [0, 0, 1]), T(0, 0, 0, 0, time * .1 + a.ph, 0, 1.3 - pu, 1.3 + pu, 1.3 - pu)), { tint: RAINBOW[a.c].map(v => .6 + v * .35), noShadow: true }); }
  for (const a of p.anim) if (a.k === 'top') E.draw(topM, X(basis(wp(p, a.n), a.n, [0, 0, 1]), T(0, 0, 0, Math.sin(time * 2 + a.ph) * .12, time * 9 + a.ph, Math.cos(time * 2 + a.ph) * .12, 1.2)), { ...OL, tint: BLOCKC[Math.floor(a.ph * 6) % 6] });
  if (open_(p) && !S.secrets.includes(p.id) && (here || cd < 120)) E.draw(stickerM, X(basis(wp(p, p.secret, 1.6 + Math.sin(time * 2) * .3), p.secret, [0, 0, 1]), T(0, 0, 0, 0, time * 2, 0, .8)), { ...OL, tint: [1.3, 1.1, .5] });
}
function draw() {
  const here = RK.mode === 'walk' ? W.p : null;
  for (const p of PL) drawPlanet(p, p === here);
  // rocket
  const RM = X(T(...RK.pos, -RK.pitch, RK.yaw, RK.roll), T(0, 0, 0, Math.PI / 2));
  const paint = SHOP.paint.find(x => x.id === S.paint); E.draw(rocketM, RM, paint && paint.tint ? { ...OL, tint: paint.tint } : OL);
  const hat = S.hat ? HAT[S.hat] : null;
  const inside = RK.mode === 'fly' || RK.mode === 'takeoff' || RK.mode === 'landing';
  if (inside) drawBlip(X(RM, X(T(0, .3, -.47, -Math.PI / 2, 0, 0, .36), T(0, 0, 0, 0, Math.PI, 0))), time, { pilot: S.pilot, wob: boosting ? .5 : 0, hat: hat && !hat.glass ? hat : null });
  E.draw(glassM, RM, { alpha: .3, noShadow: true });
  const fl = RK.mode === 'fly' ? (boosting ? 1.6 : .75) : RK.mode === 'takeoff' ? 1.8 : RK.mode === 'landing' ? .6 * (1 - RK.t) + .3 : 0;
  propA += (fl > 0 ? 6 + fl * 14 : 1) * (1 / 60); E.draw(flameM, X(RM, T(0, -1.9, 0, 0, propA * 3, 0)), OL);
  for (const b of TRAIL) E.draw(bubbleM, T(...b.p, 0, 0, 0, b.s * (1 + b.t)), { alpha: .5 * (1 - b.t), noShadow: true });
  if (RK.mode === 'walk') {
    const hop = blipHop >= 0 ? Math.sin(Math.PI * blipHop) * .8 : 0;
    const BW = basis(wp(W.p, W.n, W.h + .88 + hop), W.n, W.f, .95);
    drawBlip(BW, time, { body: true, walk: W.ph, mv: W.air || W.ride ? 0 : W.mv, air: W.air, wave: !!use && W.mv < .2 && !W.air, hat, pilot: S.pilot });
    if (hat && hat.glass) E.draw(helmetGlass, BW, { alpha: .28, noShadow: true });
  } else if (RK.mode === 'title') {
    const p = RK.at, n = START_N; drawBlip(basis(wp(p, n, .88), n, V.sub(camE, wp(p, n)), .95), time, { body: true, wave: true, hat, pilot: S.pilot });
  }
  for (const c of confetti) E.draw(starM, X(T(...c.p), T(0, 0, 0, c.t * 6, c.t * 9, 0, .22 * (1 - c.t / 1.6))), { tint: c.c, noShadow: true });
  // space stuff
  for (const s of STARS) { if (s.got > 0 || dist(s.p, RK.pos) > 500) continue; E.draw(starM, T(...s.p, 0, time * 2 + s.p[0], 0, 1.3), { noShadow: true }); }
  for (const s of SHEEP) { if (S.sheep.includes(s.id) || dist(s.p, RK.pos) > 520) continue;
    let pp = add(s.p, [0, Math.sin(time * 1.3 + s.ph) * .8, 0]), sc = 1.7;
    if (s.beam) { pp = mix3(pp, RK.pos, ease(s.beam)); sc = 1.7 * (1 - s.beam * .9); }
    const M = T(...pp, Math.sin(time * 1.5 + s.ph) * .15, time * .3 + s.ph, Math.sin(time * 2 + s.ph) * .2, sc * 1.3);
    E.draw(turtleM, M, { ...OL, noShadow: true }); }
  if (RK.mode !== 'walk') for (const r of ROCKS) { if (dist(r.p, RK.pos) > 600) continue; const pu = Math.sin(time * 2 + r.ax[0]) * .1, y = Math.sin(time * .5 + r.ax[1]) * 1.5; E.draw(r.m, T(r.p[0], r.p[1] + y, r.p[2], Math.sin(time * .4 + r.ax[0]) * .2, r.ax[1] + time * r.sp * .3, 0, r.s * (1 - pu), r.s * (1 + pu), r.s * (1 - pu)), { noShadow: true, tint: JELLYC[r.c] }); }
  if (RK.mode === 'fly' || RK.mode === 'takeoff') {
    const v = mul(fwd(RK.yaw, RK.pitch), RK.speed + .01), sl = .12 + RK.speed * .025;
    for (const d of DUST) { const q = d.map((c, i) => { const w = i === 1 ? 60 : 90; return RK.pos[i] + ((((c - RK.pos[i]) % w) + w * 1.5) % w - w / 2); });
      E.draw(dotM, X(basis(q, v, [0, 1, 0]), T(0, 0, 0, 0, 0, 0, .07, sl, .07)), { noShadow: true, tint: [.75, .95, 1], alpha: .55 }); }
  }
}

hud(); missionCard();
requestAnimationFrame(frame);
window.SUB = window.PH = { RK, S, W, PL, CH, SHEEP, act: w => { act = { who: w, t: 0 }; }, land: id => startLanding(PL.find(q => q.id === id)), takeOff, say, get mode() { return RK.mode; },
  goTo(id, lat = 6, lon = 95) { const p = PL.find(q => q.id === id); RK.at = p; landed(); W.n = dirAt(lat, lon); W.h = 0; W.vh = 0; W.air = false; },
  unlock() { S.unlocked = true; save(); }, step: (a, b) => { input.x = a; input.y = b; } };
