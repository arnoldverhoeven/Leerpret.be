'use strict';
/* All the little surprises: confetti, fireworks, the wave in the stands, the train, the windmill, air dancers, things that react when you hit them with the ball. */
const COLS = [[1, .22, .28], [1, .8, .16], [.2, .6, 1], [.25, .85, .4], [1, .45, .75], [1, 1, 1]];
function burst(at_, n = 24, col = null) { const c0 = col && col.map(v => Math.min(1, v / 1.5)); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random(); PT.add({ p: at_, v: [Math.cos(a) * (1.5 + u * 4), 3 + Math.random() * 5, Math.sin(a) * (1.5 + u * 4)], k: col ? 2 : 4, c: c0 || pick(COLS), s0: col ? .34 : .1, s1: col ? 0 : .1, life: 1.1 + Math.random() * .7, gr: 9, dr: .7, w: rr(-9, 9), fl: 1 }); } }
const BIGTXT = { t: 0, tex: null };
function bigScreen(txt, col = '#e3262b', dur = 3.2) { BIGTXT.tex = rtex('big' + txt + col, () => textTex([txt], { bg: col, c: '#ffffff', rim: '#13203d', w: 512, h: 288, fs: 150, r: 4 })); BIGTXT.t = dur; }

/* ---------- fireworks: a rocket goes up and bursts ---------- */
const ROCKETS = [];
function rocket(x, z, h, c = pick(COLS)) { ROCKETS.push({ p: [x, 1, z], v: [rr(-1.5, 1.5), 22 + h * .4, rr(-1.5, 1.5)], h, c }); tone(500, 1500, .7, 'sine', .03); }
function rocketTick(dt) {
  if (fireworks > 0 && !ROOM) { fireworks -= dt; if (Math.random() < dt * 2.8) rocket(-30 + Math.random() * 60, STAND_Z - 14, 18 + S.club * 2 + Math.random() * 8); }
  for (let k = ROCKETS.length; k-- > 0;) { const r = ROCKETS[k]; r.v[1] -= 12 * dt; r.p = V.mad(r.p, r.v, dt); PT.add({ p: r.p, k: 5, c: [1, .8, .4], s0: .35, s1: 0, life: .4 }); if (r.p[1] > r.h || r.v[1] < 1) { ROCKETS.splice(k, 1); SND.boom(); const n = E.q === 2 ? 90 : 45, w = Math.random() < .3; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.4, s = (w ? 5 + (i % 2) * 5 : 9) * rr(.9, 1.1); PT.add({ p: r.p, v: [Math.cos(a) * q * s, y * s, Math.sin(a) * q * s], k: 5, c: i % 5 ? r.c : [1, 1, 1], s0: .55, s1: .05, life: rr(1, 1.7), gr: 3.2, dr: 1.6 }); } E.light(r.p, 60, r.c.map(v => v * 2)); } }
}

/* ---------- the wave: it runs through the stands when you score, or when you start it yourself ---------- */
const OLA = { t: 0 };
function ola() { if (OLA.t > 0) return; OLA.t = 5.2; }
function olaTick(dt) { if (OLA.t <= 0) { E.ola = null; return; } OLA.t -= dt; const u = 1 - OLA.t / 5.2, w = u * 2 % 1; E.ola = [-48 + w * 96, STAND_Z - 4, 9, 1.6 * Math.sin(Math.PI * Math.min(1, u * 1.05))]; }

/* ---------- windmill and train ---------- */
const TRAIN_ = { x: -400, on: 0, t: 14 };
function drawExtras() {
  E.draw(sailM, T(MILL.p[0] - 2.2, MILL.p[1] + 12.6, MILL.p[2] + 2.0, 0, -.82, MILL.a), NOOL);
  if (TRAIN_.on) for (let k = 0; k < 5; k++) { const x = TRAIN_.x - k * 16.3; if (Math.abs(x) < 290) E.draw(k === 0 ? trainM.loco : k === 4 ? trainM.loco : trainM.car, T(x, 4.85, RAIL_Z, 0, k === 4 ? Math.PI : 0, 0), NOOL); }
  for (const f of XDRAW) f();
}
const XDRAW = [], XTICK = [];
function extrasTick(dt) {
  rocketTick(dt); olaTick(dt); MILL.a += dt * .55; TRAIN_.t -= dt; if (!TRAIN_.on && TRAIN_.t <= 0) { TRAIN_.on = 1; TRAIN_.x = -290; if (!ROOM && AC) { tone(740, 740, .3, 'square', .012); tone(622, 622, .5, 'square', .012, .32); } } if (TRAIN_.on) { TRAIN_.x += 34 * dt; if (TRAIN_.x > 380) { TRAIN_.on = 0; TRAIN_.t = 38 + Math.random() * 25; } }
  for (const f of XTICK) f(dt); for (const f of XTICK_) f(dt); if (ROOM) ROOMNET.tick(dt);
}
function startMusic() {}
