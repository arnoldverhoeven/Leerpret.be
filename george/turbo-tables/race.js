'use strict';
/* The race: driving, gates with sums, turbo, powers, computer drivers, cameras. Everything runs in metres along the circuit. */
const LANEC = ['#38b6ff', '#ffcf1f', '#ff5fa8'], LANEV = LANEC.map(c => hx(c).map(v => v / 255));
const SPEED = [{ v: 25, ai: .9, ok: .5 }, { v: 30, ai: .965, ok: .68 }, { v: 35, ai: 1.0, ok: .84 }];
const FLAME = [[1, .85, .25], [1, .55, .12], [.3, .62, 1], [.72, .36, 1], [1, .35, .75]];
const rainbow = t => { const f = n => { const k = (n + t * 6) % 6; return clamp(Math.min(k, 4 - k), 0, 1); }; return [f(5), f(3), f(1)].map(v => .25 + .75 * v); };
const POWERS = {
  rocket: { em: '🚀', name: 'Rocket!' }, mega: { em: '🐘', name: 'MEGA kart!' }, chicken: { em: '🐔', name: 'Chicken spell!' }, disco: { em: '🪩', name: 'Disco!' },
  magnet: { em: '🧲', name: 'Star magnet!' }, cream: { em: '🥧', name: 'Cream pie!' }, bubble: { em: '🫧', name: 'Bubble ride!' }, snail: { em: '🐌', name: 'Snail time!' }
};
const AIS = [['rexy', 'toilet'], ['bolt', 'bed'], ['blip', 'cheese'], ['moo', 'bath'], ['sock', 'piano'], ['hovey', 'sneaker'], ['pieter', 'fries'], ['scimmi', 'snail']];

class Race {
  /* o: { world: World, laps, cls: 0..2, humans: [{ look, hat, kart, gold, sums: {tables, div, facts}, name }], ai: n, mode: 'solo' | 'split' | 'net' | 'demo', ev(name, data) } */
  constructor(o) {
    this.o = o; this.W = o.world; this.tr = o.world.tr; this.L = this.tr.L; this.laps = o.laps || 3; this.cls = SPEED[o.cls ?? 1]; this.t = 0; this.time = 0; this.go = false; this.ev = o.ev || (() => {}); this.R = []; this.fx = []; this.done = 0; this.slow = 1; this.G = this.W.gates.length; this.starT = this.W.stars.map(() => 0); this.disco = 0;
    const H = o.humans, order = AIS.slice().sort(() => Math.random() - .5).filter(a => !H.some(h => h.kart === a[1] && 0)), n = o.ai ?? 5; const list = []; for (let i = 0; i < n; i++) list.push({ kind: 'ai', who: { id: order[i][0] }, kart: order[i][1], skill: 1 - i * .035 + Math.random() * .02, ox: (Math.random() - .5) * 1.4 });
    H.forEach((h, i) => { const r = { kind: h.net ? 'net' : 'me', pi: i, who: { look: h.look, hat: h.hat }, kart: h.kart, gold: h.gold, sums: h.sums, name: h.name, uid: h.uid }; const at = h.slot !== undefined ? h.slot : H.length > 1 ? i * 2 + 1 : Math.min(3, n); list.splice(at, 0, r); });
    list.forEach((r, i) => { this.R.push(Object.assign(r, { i, d: -5.5 - i * 3.3, x: (i % 2 ? 1 : -1) * 2.5, y: 0, v: 0, vx: 0, vy: 0, steer: 0, in: 0, boost: 0, bp: 0, hit: 0, slowT: 0, roll: 0, yaw: 0, lean: 0, pitch: 0, sq: 1, sqv: 0, bob: 0, combo: 0, streak: 0, best: 0, ok: 0, bad: 0, wrong: [], stars: 0, power: null, eff: {}, drift: 0, gi: 0, fin: 0, tl: [], tR: [], sz: 1, tx: 0, wob: Math.random() * 9, lane: 1, sumT: 0 })); });
    this.me = this.R.filter(r => r.kind === 'me'); this.hum = this.R.filter(r => r.kind !== 'ai'); for (const r of this.me) this.newSum(r); for (const r of this.R) if (r.kind === 'ai') this.aiPlan(r);
    this.cams = this.me.map((r, i) => ({ r, id: i + 1, s: r.d, x: r.x, y: 0, fov: 1.12, sh: 0, roll: 0, up: [0, 1, 0] })); this.rank();
  }
  // ---------- sums ----------
  newSum(r) { r.sum = SUM.make(r.sums); r.sumT = this.time; r.ans = null; this.ev('sum', r); }
  gateD(gi) { return Math.floor(gi / this.G) * this.L + this.W.gates[gi % this.G].s; }
  laneX(r, l, w) { return (l - 1) * w * .64; }
  pass(r) {
    const a = this.tr.at(r.d), lane = r.x < -a.w * .32 ? 0 : r.x > a.w * .32 ? 2 : 1, gi = r.gi++; if (r.kind === 'net') return; if (r.kind === 'ai') { if (r.okN) { r.boost = Math.max(r.boost, 1.15); r.bp = 9; r.combo++; } else { r.slowT = .8; r.combo = 0; r.hit = .5; } if (r.combo >= 3 && Math.random() < .4) { r.combo = 0; if (Math.random() < .5) { r.boost = 1.9; r.bp = 13; } } this.aiPlan(r); return; }
    const q = r.sum, ok = lane === q.right, sec = this.time - r.sumT, p = this.pt(r, 1.6); r.lastGate = { gi, lane, ok, t: this.t }; const lv = SUM.mark(r.sums, q, ok, sec);
    if (ok) { r.ok++; r.combo++; r.streak++; r.best = Math.max(r.best, r.combo); const c = Math.min(5, r.combo); r.boost = Math.max(r.boost, 1.35 + c * .17); r.bp = Math.max(r.boost > 1.2 ? r.bp : 0, 11 + c * 1.1); r.stars += 2; r.sqv = -3; this.cam(r).sh = .25; burst(p, 26, { sp: 9, k: 4, cs: CONF, s0: .2, life: 1.1, gr: 9, dr: 1.2, w: 5, vz: 0 }); burst(p, 10, { sp: 6, k: 2, c: LANEV[lane], s0: .7, s1: 0, life: .5 }); if (r.streak % 3 === 0 && !r.power) this.gift(r); }
    else { r.bad++; r.combo = 0; r.streak = 0; r.slowT = 1.15; r.hit = 1.25; r.boost = 0; r.wrong.push(q); this.cam(r).sh = .5; burst(p, 22, { sp: 6, k: 3, c: [.75, .92, 1], s0: .3, s1: .5, life: 1.3, gr: -1.2, dr: 2 }); }
    this.ev(ok ? 'right' : 'wrong', { r, q, lane, lv }); this.newSum(r);
  }
  gift(r, k) { const L = this.hum.length > 1 ? ['rocket', 'mega', 'chicken', 'disco', 'cream', 'bubble', 'magnet', 'snail'] : ['rocket', 'mega', 'chicken', 'disco', 'magnet', 'bubble', 'snail']; let p = k || pick(L.filter(x => x !== r.lastP)); if (!k && r.place === 1 && p === 'chicken') p = 'mega'; r.power = p; r.lastP = p; this.ev('gift', r); }
  use(r) { const p = r.power; if (!p || r.fin || !this.go) return; r.power = null; this.fire(r, p); this.ev('power', { r, p }); }
  fire(r, p) {
    const O = this.R.filter(q => q !== r && !q.fin && !q.eff.bubble), c = this.pt(r, 1);
    if (p === 'rocket') { r.eff.rocket = 2.9; r.boost = 2.9; r.bp = 21; }
    if (p === 'mega') { r.eff.mega = 7; }
    if (p === 'bubble') { r.eff.bubble = 6; r.boost = Math.max(r.boost, 2); r.bp = Math.max(r.bp, 9); }
    if (p === 'magnet') { r.eff.magnet = 8; for (let k = 0; k < 14; k++) this.fx.push({ k: 'star', d: r.d + 16 + k * 5, x: Math.sin(k * .9) * 3.4, y: 1 + Math.abs(Math.sin(k * 1.3)) * 1.2, t: 0, life: 9 }); }
    if (p === 'disco') { this.disco = 4.6; this.discoBy = r; for (const q of O) if (Math.abs(q.d - r.d) < 140) q.eff.dance = 3.6; }
    if (p === 'snail') { for (const q of O) q.eff.snail = 4; }
    if (p === 'chicken') { const f = O.filter(q => q.d > r.d).sort((a, b) => a.d - b.d)[0] || O.sort((a, b) => b.d - a.d)[0]; if (f) this.fx.push({ k: 'spell', from: r, to: f, t: 0, life: .75 }); }
    if (p === 'cream') { for (const q of O) if (q.kind !== 'ai' || Math.abs(q.d - r.d) < 70) this.fx.push({ k: 'pie', from: r, to: q, t: 0, life: .8 }); }
    burst(c, 24, { sp: 8, k: 2, cs: CONF, s0: .8, s1: 0, life: .7 });
  }
  hitBy(q, k, by) { const p = this.pt(q, 1.2); if (q.kind === 'net') return; if (k === 'spell') { q.eff.chicken = 4.2; burst(p, 30, { sp: 5, k: 0, c: [1, 1, 1], s0: .5, s1: 1.3, life: .8 }); burst(p, 14, { sp: 6, k: 9, c: [1, 1, .95], s0: .25, life: 1.6, gr: 3, dr: 2, w: 4 }); } if (k === 'pie') { q.eff.cream = 2.6; q.slowT = Math.max(q.slowT, .7); burst(p, 26, { sp: 6, k: 1, c: [1, .98, .92], s0: .22, s1: .1, life: .9, gr: 10 }); } this.ev('hit', { r: q, k, by }); }
  // ---------- helpers ----------
  cam(r) { return this.cams[r.pi] || this.cams.find(c => c.r === r) || {}; }
  pt(r, h = 0, back = 0) { return this.tr.at(r.d - back, r.x, r.y + h).p; }
  rank() { const L = this.R.slice().sort((a, b) => (a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.d - a.d)); L.forEach((r, i) => { r.place = i + 1; }); return L; }
  aiPlan(r) { const skill = this.cls.ok * (r.skill || 1); r.okN = Math.random() < skill; r.tl0 = Math.floor(Math.random() * 3); r.lane = r.tl0; }
  // ---------- one step ----------
  step(dt) {
    this.t += dt; if (this.go) this.time += dt; const lead = this.hum.reduce((m, r) => Math.max(m, r.d), -1e9); this.disco = Math.max(0, this.disco - dt);
    for (const r of this.R) { if (r.kind === 'net') this.stepNet(r, dt); else this.stepOne(r, dt, lead); } this.bump(dt); this.stepFx(dt); this.rank(); for (const c of this.cams) this.stepCam(c, dt);
  }
  stepOne(r, dt, lead) {
    const tr = this.tr, a = tr.at(r.d), w = a.w - .95, e = r.eff, s = tr.wrap(r.d); for (const k in e) if (e[k] > 0) { e[k] -= dt; if (e[k] <= 0) { e[k] = 0; this.ev('effend', { r, k }); } }
    r.boost = Math.max(0, r.boost - dt); r.slowT = Math.max(0, r.slowT - dt); r.hit = Math.max(0, r.hit - dt); r.bf = damp(r.bf || 0, r.boost > 0 ? 1 : 0, 9, dt); r.sz = damp(r.sz, e.mega > 0 ? 1.95 : 1, 6, dt);
    let vt = 0; if (this.go || r.fin) { let base = this.cls.v; if (r.kind === 'ai') { const gap = lead - r.d; base *= this.cls.ai * (.985 + r.skill * .015) * (1 + clamp(gap / 170, -.13, .17)) * (1 + Math.sin(this.t * .23 + r.wob) * .012); if (r.d < 40) base *= 1; } vt = base + (r.boost > 0 ? r.bp : 0) - (r.slowT > 0 ? base * .52 : 0); if (e.dance > 0) vt *= .5; if (e.chicken > 0) vt *= .66; if (e.snail > 0) vt *= .5; if (e.mega > 0) vt += 3; if (r.fin) vt = 17; vt -= a.sl * 5; }
    r.v += (vt - r.v) * (1 - Math.exp(-(vt > r.v ? (r.boost > 0 ? 4.2 : 1.55) : 2.1) * dt));
    // steering
    let st = r.in; if (r.kind === 'ai' || r.fin || this.auto) st = this.aiSteer(r, a, w, dt); if (e.dance > 0) st = Math.sin(this.t * 6) * .5; r.steer = damp(r.steer, st, 11, dt); const vl = r.steer * (7.5 + r.v * .16) * (r.y > .3 ? .75 : 1); r.vx = damp(r.vx, vl, r.y > .3 ? 4 : 8, dt); r.x += (r.vx - a.k * r.v * r.v * .042) * dt;
    if (Math.abs(r.x) > w) { const q = Math.sign(r.x); r.x = q * w; if (r.vx * q > 0) { if (r.kind === 'me' && Math.abs(r.vx) > 4 && !r.fin && this.t - (r.wt || 0) > .35) { r.wt = this.t; r.sqv = -2; this.ev('wall', r); burst(tr.at(r.d, r.x + q * .9, .4 + r.y).p, 9, { sp: 5, k: 2, c: [1, .85, .4], s0: .45, s1: 0, life: .35 }); } r.vx *= -.35; r.v *= 1 - .9 * dt; } }
    // drift: steer well into a bend and you get sparks, then a little turbo
    const into = a.k * r.steer > .004 && Math.abs(r.steer) > .45 && r.y < .1 && !r.fin; if (into) { r.drift += dt; } else { if (r.drift > .95 && r.kind === 'me' && this.go) { r.boost = Math.max(r.boost, .75); r.bp = Math.max(r.bp, 9); this.ev('drift', r); } r.drift = 0; }
    // up and down
    let ground = 0, slope = 0; for (const q of this.W.ramps) { let u = s - q.s; if (u < -this.L / 2) u += this.L; if (u >= 0 && u <= q.l && Math.abs(r.x - q.x * a.w) < a.w * q.w + .3) { const t = u / q.l; ground = q.h * Math.pow(t, 1.35); slope = 1.35 * q.h * Math.pow(Math.max(t, .02), .35) / q.l; if (r.y <= ground + .06) r.onR = q; r.v = Math.max(r.v, this.cls.v * .98); } }
    if (ground > 0 && r.y <= ground + .06) { r.y = ground; r.vy = 0; }
    else if (r.onR && ground === 0) { r.vy = Math.min(13, r.v * r.onR.h * 1.35 / r.onR.l * .62 * (r.onR.pow || 1) + 1.4); r.onR = null; r.air = 1; r.jump = this.t; r.y += r.vy * dt; this.ev('jump', r); }
    else if (r.y > 0 || r.vy > 0) { r.vy -= 25 * dt; r.y += r.vy * dt; if (r.y <= ground) { r.y = ground; if (r.air && r.vy < -5) { r.sqv = -5.5; this.land(r); } r.vy = 0; r.air = 0; } }
    if (r.hop) { r.hop = 0; if (r.y <= ground + .03 && !r.fin && this.go) { r.vy = 7.4; r.y = ground + .05; r.air = r.air || 2; r.sqv = 4; this.ev('hop', r); } else if (r.air === 1 && !r.trick && r.y > .7) { r.trick = 1; r.spin = 0; this.ev('trick', r); } }
    if (r.trick) { r.spin = (r.spin || 0) + dt * 13; if (r.spin >= TAU) { r.spin = 0; if (r.y < .7 || r.trick > 1) r.trick = 0; else r.trick = 2; } if (r.y <= .01) { r.trick = 0; r.spin = 0; } }
    if (this.W.w.gapAt && r.y <= 0) { const g = this.W.w.gapAt(s); if (g) { r.y = .4; r.vy = 6; } }
    r.pitch = damp(r.pitch, slope ? -Math.atan(slope) : r.y > .15 ? clamp(-r.vy * .035, -.4, .35) : 0, 9, dt);
    // squash like rubber
    r.sqv += (-(r.sq - 1) * 210 - r.sqv * 15) * dt; r.sq = clamp(r.sq + r.sqv * dt, .62, 1.35); r.roll += r.v * dt / .36; r.bob = r.y < .05 ? Math.sin(r.roll * .9) * .012 : 0; r.yaw = damp(r.yaw, -Math.atan2(r.vx, Math.max(9, r.v)) * 1.25 - (into ? r.steer * .16 : 0), 10, dt); r.lean = damp(r.lean, r.steer * .07, 8, dt);
    const d0 = r.d; r.d += r.v * dt; if (!r.fin && this.go) { while (r.gi < this.G * this.laps && r.d >= this.gateD(r.gi)) this.pass(r); this.takes(r, d0); const lp = Math.floor(r.d / this.L); if (lp > (r.lap || 0) && r.d > 0) { r.lap = lp; if (lp >= this.laps) this.finish(r); else this.ev('lap', r); } }
    this.particles(r, dt, a);
  }
  land(r) { const p = this.pt(r, .15); burst(p, 14, { sp: 5, k: 0, c: [.95, .92, .85], s0: .35, s1: 1.1, life: .55, a: .7, up: .4 }); if (r.kind === 'me') { this.cam(r).sh = .45; if (r.air === 1) { r.boost = Math.max(r.boost, r.didTrick ? 1.1 : .5); r.bp = Math.max(r.bp, r.didTrick ? 13 : 8); } this.ev('land', r); } r.didTrick = 0; r.air = 0; }
  // stars, boost arrows and things on the road
  takes(r, d0) {
    const s1 = this.tr.wrap(r.d), W = this.W; const near = (s, l) => { let u = s1 - s; if (u > this.L / 2) u -= this.L; if (u < -this.L / 2) u += this.L; return Math.abs(u) < l ? u : null; };
    for (const p of W.pads) if (r.padT !== p && near(p.s, p.l / 2) !== null && r.y < .5 && Math.abs(r.x - p.x * (this.tr.at(p.s).w - p.w * .62)) < p.w / 2 + .7) { r.padT = p; r.boost = Math.max(r.boost, 1.0); r.bp = Math.max(r.bp, 11); if (r.kind === 'me') { this.ev('pad', r); this.cam(r).sh = .2; } } if (r.padT && near(r.padT.s, 30) === null) r.padT = null;
    if (r.kind === 'me') { const mg = r.eff.magnet > 0 ? 5.5 : 1.55; W.stars.forEach((q, i) => { if (this.starT[i] > this.t) return; const u = near(q.s, mg + r.v * .02); if (u === null || Math.abs(r.x - q.x * (this.tr.at(q.s).w - 1.1)) > mg || Math.abs(r.y + .8 - q.y) > mg + .5) return; this.starT[i] = this.t + 9; this.star(r, this.starP(q)); }); for (const f of this.fx) if (f.k === 'star' && Math.abs(f.d - r.d) < mg && Math.abs(f.x - r.x) < mg) { f.t = f.life; this.star(r, this.tr.at(f.d, f.x, f.y).p); } }
    for (const h of W.haz) { const u = near(h.s, 1.9); if (u === null || (h.cd || 0) > this.t || Math.abs(r.x - h.x) > (h.w || 1.1) + .6 || r.y > (h.h || 1.2)) continue; h.hit(this, r, h); }
  }
  star(r, p) { r.stars++; r.pitchS = this.t - (r.starL || 0) < .7 ? Math.min(12, (r.pitchS || 0) + 1) : 0; r.starL = this.t; burst(p, 6, { sp: 3.5, k: 2, c: [1, .9, .35], s0: .5, s1: 0, life: .4 }); this.ev('star', r); }
  starP(q) { return this.tr.at(q.s, q.x * (this.tr.at(q.s).w - 1.1), q.y).p; }
  finish(r) { r.fin = this.time + 1e-4 * r.i; r.ft = this.time; this.done++; r.place = this.R.filter(q => q.fin && q.fin <= r.fin).length; r.boost = 0; this.ev('finish', r); }
  // computer drivers (and your kart after the finish) find their own way
  aiSteer(r, a, w, dt) {
    const g = r.fin ? null : this.gateD(r.gi), dg = g === null ? 1e9 : g - r.d; let x = clamp(this.tr.at(r.d + 16).k * 34, -.62, .62) * w; if (dg < 60 && dg > 0) { const lane = r.sum ? (this.auto === 2 ? (r.sum.right + 1) % 3 : r.sum.right) : r.lane; x = lerp((lane - 1) * w * .72, x, sst(28, 60, dg)); } else x += (r.ox || 0);
    for (const q of this.R) { if (q === r) continue; const u = q.d - r.d; if (u > 0 && u < 7.5 && Math.abs(q.x - r.x) < 1.75 * q.sz && q.v < r.v + 3 && dg > 18) x = q.x + (q.x > 0 ? -1 : 1) * 2.5; } x = clamp(x, -w + .5, w - .5); return clamp((x - r.x) * .42 - r.vx * .045 + a.k * r.v * r.v * .042 / (7.5 + r.v * .16), -1, 1);
  }
  // karts push each other aside
  bump(dt) { const L = this.R; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], du = b.d - a.d, z = (a.sz + b.sz) / 2; if (Math.abs(du) > 2.0 * z || Math.abs(a.y - b.y) > 1.2 * z || a.eff.bubble > 0 || b.eff.bubble > 0) continue; const dx = b.x - a.x, m = 1.62 * z; if (Math.abs(dx) >= m) continue; const q = dx === 0 ? (i % 2 ? 1 : -1) : Math.sign(dx), o = (m - Math.abs(dx)), A = a.sz > b.sz + .3 ? 0 : b.sz > a.sz + .3 ? 1 : .5; if (a.kind !== 'net') a.x -= q * o * A; if (b.kind !== 'net') b.x += q * o * (1 - A); a.vx -= q * 3.2 * A * 2; b.vx += q * 3.2 * (1 - A) * 2; if (A !== .5) { const s = A ? a : b; if (!(s.flat > this.t)) { s.flat = this.t + 1.2; s.vy = 7; s.y = Math.max(s.y, .05); s.hit = .9; s.sqv = -7; this.ev('squash', { r: A ? b : a, q: s }); } } if ((a.kind === 'me' || b.kind === 'me') && this.t - (this.bt || 0) > .3) { this.bt = this.t; a.sqv -= 2; b.sqv -= 2; this.ev('bump', a.kind === 'me' ? a : b); const p = V.mix(this.pt(a, .7), this.pt(b, .7), .5); burst(p, 8, { sp: 5, k: 2, c: [1, 1, .8], s0: .5, s1: 0, life: .3 }); } } }
  stepFx(dt) { this.fx = this.fx.filter(f => { f.t += dt; if (f.t >= f.life) { if (f.k === 'spell' || f.k === 'pie') this.hitBy(f.to, f.k, f.from); return false; } if (f.k === 'spell') PT.add({ p: this.fxP(f), v: [rr(-1, 1), rr(-1, 1), rr(-1, 1)], k: 2, c: rainbow(this.t * 1.3), s0: .6, s1: 0, life: .4 }); if (f.k === 'pie') PT.add({ p: this.fxP(f), k: 1, c: [1, .98, .92], s0: .14, s1: .05, life: .35, gr: 4 }); return true; }); }
  fxP(f) { const u = f.t / f.life, a = this.pt(f.from, 1.4), b = this.pt(f.to, 1), p = V.mix(a, b, u); p[1] += Math.sin(Math.PI * u) * Math.min(7, 1.5 + V.dist(a, b) * .12); return p; }
  // ---------- flames, dust and sparks ----------
  particles(r, dt, a) {
    const c = this.cams[0], far = c && Math.abs(r.d - c.r.d) > 70; if (far) return; const back = V.mul(a.f, -1), n = r.kind === 'me' ? 1 : .5; r.pa = (r.pa || 0) + dt * 60 * n;
    while (r.pa > 1) { r.pa--; const k = KARTS[r.kart], M = r.M || (r.M = this.mat(r));
      if (r.boost > 0 && k) { const q = r.eff.rocket > 0 ? null : FLAME[clamp(r.combo - 1, 0, 4)]; for (const e of k.ex) { const p = M4.pt(M, e), col = r.combo >= 5 || r.eff.rocket > 0 ? rainbow(this.t * 1.7 + e[0]) : q; PT.add({ p, v: V.add(V.mul(back, rr(1, 4) - r.v * .1), [rr(-.5, .5), rr(0, .8), rr(-.5, .5)]), k: 5, c: col, s0: rr(.42, .62) * r.sz, s1: .05, life: rr(.16, .3), a: .95 }); if (Math.random() < .22) PT.add({ p, v: V.add(V.mul(back, rr(2, 7)), [rr(-2, 2), rr(0, 3), rr(-2, 2)]), k: 2, c: col, s0: .5, s1: 0, life: .45 }); } }
      else if (this.go && r.y < .05 && Math.random() < .3 && r.v > 8) PT.add({ p: this.tr.at(r.d - 1, r.x + pick([-.6, .6]), .15).p, v: [rr(-.4, .4), rr(.4, 1), rr(-.4, .4)], k: 0, c: this.W.w.dust || [.86, .82, .76], s0: .14, s1: .55, life: .6, a: .38 });
      if (r.drift > .25) { const h = r.drift > .95 ? [.35, .75, 1] : [1, .8, .3]; for (const e of [-.75, .75]) PT.add({ p: this.tr.at(r.d - .9, r.x + e, .12).p, v: V.add(V.mul(back, rr(0, 5)), [rr(-1.5, 1.5), rr(.8, 3.4), rr(-1.5, 1.5)]), k: 2, c: h, s0: .42, s1: 0, life: .32, gr: 8 }); if (Math.random() < .6) PT.add({ p: this.tr.at(r.d - 1, r.x + pick([-.75, .75]), .2).p, v: [rr(-.5, .5), rr(.3, 1), rr(-.5, .5)], k: 0, c: [.95, .95, .97], s0: .25, s1: .95, life: .6, a: .5 }); }
      if (r.eff.magnet > 0 && Math.random() < .3) PT.add({ p: this.pt(r, 1.2), v: [rr(-3, 3), rr(0, 3), rr(-3, 3)], k: 2, c: [1, .9, .3], s0: .5, s1: 0, life: .5 }); if (r.eff.chicken > 0 && Math.random() < .12) PT.add({ p: this.pt(r, 1.6), v: [rr(-1.5, 1.5), rr(1, 3), rr(-1.5, 1.5)], k: 9, c: [1, 1, .96], s0: .2, life: 1.6, gr: 2.5, dr: 2, w: 4 }); }
    // light ribbons behind the wheels
    const T0 = r.tl; if (r.boost > 0) { const q = r.combo >= 5 || r.eff.rocket > 0 ? rainbow(this.t) : FLAME[clamp(r.combo - 1, 0, 4)], z = this.tr.at(r.d - 1.0, 0, 0); T0.push({ d: r.d - 1, x: r.x, y: r.y, c: q, t: this.t }); } while (T0.length && (this.t - T0[0].t > .42 || T0.length > 34)) T0.shift();
  }
  mat(r) { const k = KARTS[r.kart], yaw = r.yaw + (r.trick ? r.spin : 0) + (r.hit > .35 && r.slowT > 0 ? Math.sin((1.25 - r.hit) * 9) * .5 : 0) + (r.eff.dance > 0 ? Math.sin(this.t * 7) * .7 : 0), M = this.tr.mat(r.d, r.x, r.y + (r.eff.bubble > 0 ? .9 + Math.sin(this.t * 3) * .12 : 0) + (r.eff.dance > 0 ? Math.abs(Math.sin(this.t * 7)) * .4 : 0), yaw, r.sz); return r.pitch ? X(M, T(0, 0, 0, r.pitch, 0, 0)) : M; }
  // ---------- camera ----------
  stepCam(c, dt) {
    const r = c.r, tr = this.tr, bo = r.bf || 0; c.x = damp(c.x, r.x * .84, 9, dt); c.y = damp(c.y, r.y * .75, 7, dt); c.sh = Math.max(0, c.sh - dt * 1.6); c.bk = damp(c.bk || 6.1, 6.1 + bo * .9 + (r.sz - 1) * 3.6, 4, dt); c.fov = damp(c.fov, 1.1 + bo * .24 + (r.eff.rocket > 0 ? .1 : 0), 5, dt); c.t = (c.t || 0) + dt;
    const f = r.fin ? Math.min(1, (this.time - r.ft) * .7) : 0; if (f > 0) { c.orb = (c.orb || 0) + dt * .55; const a = tr.at(r.d, r.x, r.y), y = Math.atan2(a.f[0], a.f[2]) + Math.PI + c.orb * 1 + .2, R = lerp(6.4, 5.4, f); const e = [a.p[0] + Math.sin(y) * R, a.p[1] + 2 + f * .4, a.p[2] + Math.cos(y) * R]; c.eye = c.eye ? V.mix(c.eye, e, 1 - Math.exp(-5 * dt)) : e; c.at = c.at ? V.mix(c.at, V.add(a.p, [0, 1.05, 0]), 1 - Math.exp(-9 * dt)) : a.p; c.up = [0, 1, 0]; c.foc = a.p; return; }
    const e = tr.at(r.d - c.bk, c.x, 2.55 + c.y + (r.sz - 1) * 1.5), l = tr.at(r.d + 6.5, c.x * .72 + r.x * .1, 1.05 + c.y * .8), s = c.sh * c.sh, q = () => Math.sin(c.t * 47 + Math.random() * 2) * s * .55; c.eye = V.add(e.p, [q(), q(), q()]); c.at = l.p; c.up = V.norm(V.mix(e.u, V.mix(e.u, [0, 1, 0], .45), 1)); c.foc = tr.at(r.d + 13).p;
  }
  view(c, rect) { return { eye: c.eye, at: c.at, up: c.up, fov: c.fov, near: .25, far: 620, focus: c.foc, size: 32, rect, id: c.id, fade: g => { const r = this.R[g - 1]; if (!r || r === c.r || c.r.fin) return 1; const u = r.d - c.r.d; const a = u < -2 && u > -12 ? (u + 3.2) / 1.1 : 1; return a >= 1 ? 1 : a < .35 ? 0 : a; } }; }
  // ---------- drawing ----------
  draw(t) {
    const W = this.W, c0 = this.cams[0]; W.camP = c0 && c0.eye; for (const r of this.R) { E.grp = r.i + 1; r.M = this.mat(r); const e = r.eff, st = { steer: r.steer, roll: r.roll, boost: r.boost > 0 ? 1 : 0, hit: r.hit, air: r.y > .5 && !r.fin, cheer: r.fin || e.dance > 0, sq: r.sq, lean: r.lean, bob: r.bob }; const who = e.chicken > 0 ? { id: 'kip' } : r.who; drawKart(r.kart, r.M, t + r.wob, st, who, { gold: r.gold }); if (e.rocket > 0) this.drawRocket(r, t); if (e.bubble > 0) { const p = this.pt(r, 2.0); E.draw(BUB(), T(p[0], p[1], p[2], t * .7, t * .5, 0, 2.05 + Math.sin(t * 5) * .06, 2.05 - Math.sin(t * 5) * .06, 2.05), { alpha: .3, noSh: true, z: -1 }); } if (e.cream > 0) E.draw(cream(1), X(r.M, T(0, 2.0, -.15, 0, t, 0, .42)), OLt);
      const L = r.tl; if (L.length > 2) for (const q of [-.78, .78]) E.strip(L.map((z, i) => { const a = this.tr.at(z.d, z.x + q, z.y + .12); return [a.p, a.r, .16 * (i / L.length), [...z.c, .75 * i / L.length]]; })); }
    E.grp = 0; W.stars.forEach((q, i) => { if (this.starT[i] > this.t || (c0 && this.away(q.s) > 130)) return; const p = this.starP(q); E.draw(PP.star(), T(p[0], p[1] + Math.sin(t * 2.4 + i) * .1, p[2], 0, t * 3 + i * .5, 0, .85), { ol: .02, noSh: true, em: .15 }); });
    for (const f of this.fx) { if (f.k === 'star') { const p = this.tr.at(f.d, f.x, f.y).p; E.draw(PP.star(), T(p[0], p[1], p[2], 0, t * 3 + f.d, 0, .85), { ol: .02, noSh: true, em: .2 }); } if (f.k === 'pie') { const p = this.fxP(f); E.draw(PIE(), T(...p, t * 8, t * 5, 0), OLt); } }
    this.drawGates(t); if (this.disco > 0) this.drawDisco(t);
  }
  away(s) { let u = Math.abs(s - this.tr.wrap(this.cams[0].r.d)); u = Math.min(u, this.L - u); return this.cams[1] ? Math.min(u, (() => { const v = Math.abs(s - this.tr.wrap(this.cams[1].r.d)); return Math.min(v, this.L - v); })()) : u; }
  drawRocket(r, t) { for (const e of [-1, 1]) E.draw(ROCK(), X(r.M, T(e * .92, .95, -.2, 0, 0, 0)), OLt); const M = r.M; for (const e of [-1, 1]) { const p = M4.pt(M, [e * .92, .95, -1.0]); PT.add({ p, v: [rr(-1, 1), rr(-1, 1), rr(-1, 1)], k: 5, c: rainbow(t * 2 + e), s0: .8, s1: .1, life: .28 }); } }
  drawDisco(t) { const r = this.discoBy, p = this.tr.at(r.d + 13, 0, 6.6).p; E.draw(BALL(), T(p[0], p[1], p[2], 0, t * 2, 0, 1.5), { ol: .03, noSh: true, em: .1 }); for (let k = 0; k < 2; k++) PT.add({ p: this.tr.at(r.d + rr(-6, 34), rr(-6, 6), rr(.2, 5)).p, k: 5, c: rainbow(Math.random()), s0: rr(.4, 1.3), s1: 0, life: .5 }); }
  drawGates(t) {
    const G = this.G, tr = this.tr, S = this.W.w.gate || 'balloon'; const seen = new Set(); for (const c of this.cams) { const r = c.r; if (r.fin) continue; for (const o of [0, -1]) { const gi = r.gi + o; if (gi < 0 || gi >= G * this.laps) continue; const D = this.gateD(gi), dd = D - r.d; if (dd > 210 || dd < -14) continue; const a = tr.at(D), q = o ? null : r.sum, key = gi % G; if (!seen.has(key)) { seen.add(key); E.draw(PP.gate(a.w), tr.mat(D), OLt); for (let k = 0; k < 9; k++) { const u = k / 8 * 2 - 1, on = Math.floor(t * 6 + k) % 3 === 0; const b = tr.at(D, u * (a.w + .6), 7.55 - u * u * .5, 0); E.draw(on ? PP.bulb('#ffe14d') : PP.bulb('#ff7a2f'), T(...b.p, 0, 0, 0, .42), { noSh: true }); } }
      if (!q) continue; const near = clamp(dd / 60, 0, 1), sc = 1.0 + .55 * near; { const b = tr.mat(D, 0, 6.15); const tx = txt(SUM.text(q), { w: 512, h: 160, size: 132, col: '#ffffff', st: '#14204a', rim: .2 }); E.draw(QM(), X(b, T(0, 0, -.46, 0, Math.PI, 0, 5.6, 1.75, 1)), { tex: tx, alpha: .9999, noSh: true, only: c.id }); }
      for (let l = 0; l < 3; l++) { const x = this.laneX(r, l, a.w), y = 1.95 + Math.sin(t * 2.2 + l * 2) * .16, p = tr.at(D, x, y); GATE[S](p.p, tr, D, x, y, l, t, c.id); const n = String(q.opts[l]), tx = txt(n, { w: 256, h: 256, size: n.length > 2 ? 128 : 176, st: '#14204a', rim: .26 }); sprite(tx, V.mad(tr.at(D, x, y + .06).p, V.norm(V.sub(c.eye, p.p)), 1.55), 2.25 * sc, c, { only: c.id, z: -2 }); } } }
  }
}
/* ---------- things that only the race needs ---------- */
const QM = () => once('qm', b => b.add(G.quad(1, 1), T(), '#ffffff', MT.glow));
const BUB = () => once('bub', b => b.add(G.sphere(26, 16), T(), '#bfeaff', MT.ice)), PIE = () => once('pie', b => { b.add(G.lathe([[0, 0], [.32, 0], [.45, .16], [0, .16]], 18), T(), '#d8923e', MT.soft); for (let k = 0; k < 7; k++) { const a = k * 2.4, r = .1 * Math.sqrt(k); b.add(SPHl, T(Math.cos(a) * r, .22, Math.sin(a) * r, 0, 0, 0, .17), '#fffaf0', MT.candy); } EL(b, 0, .42, 0, .09, .09, .09, '#ff2f45', MT.gloss); });
const ROCK = () => once('rocketp', b => { b.add(G.lathe([[0, -.95], [.12, -.9], [.24, -.75], [.27, .3], [.18, .75], [0, 1.15]], 20), T(0, 0, 0, Math.PI / 2), '#f4f7ff', MT.metal); b.add(G.lathe([[.2, .68], [.12, .92], [0, 1.18]], 20), T(0, 0, 0, Math.PI / 2, 0, 0, 1.03), '#e5392f', MT.gloss); b.add(G.torus(.265, .03, 0, TAU, 20, 6), T(0, 0, .1), '#e5392f', MT.gloss); for (let k = 0; k < 3; k++) b.add(G.slab([[0, -.2], [.3, -.42], [.3, -.1], [0, .35]], .05, .015, [.12, -.1]), X(T(0, 0, -.55, Math.PI / 2, 0, 0), T(0, 0, 0, 0, k / 3 * TAU + .5, 0)), '#ffb01f', MT.gloss); });
const BALL = () => once('discob', b => { EL(b, 0, 0, 0, 1, 1, 1, '#cfd8ea', MT.metal); for (let k = 0; k < 150; k++) { const y = 1 - 2 * (k + .5) / 150, r = Math.sqrt(1 - y * y), a = k * 2.39996, n = [Math.cos(a) * r, y, Math.sin(a) * r]; b.add(G.box(.15, .03, .15), basis(V.mul(n, 1.0), n, [0, 1, 0]), ['#ffffff', '#9fe6ff', '#ffb3e6', '#fff3a0'][k % 4], MT.metal); } TUBE(b, [0, .95, 0], [0, 6, 0], .03, .03, '#c9d2e8', MT.metal, 6); });
// the three answers: every world has its own kind of thing to drive through
const GATE = {
  balloon(p, tr, D, x, y, l, t, id) { E.draw(once('gbal' + l, b => { b.add(G.lathe([[0, -1.5], [.12, -1.46], [.7, -1.02], [1.24, -.3], [1.34, .3], [1.06, .95], [.5, 1.32], [0, 1.4]], 28), T(), LANEC[l], MT.candy); b.add(G.torus(.12, .06, 0, TAU, 12, 6), T(0, -1.5, 0, Math.PI / 2), LANEC[l], MT.candy); PIPE(b, [[0, -1.52, 0], [.05, -1.75, 0], [-.04, -1.95, 0]], .02, '#ffffff', MT.matte, 4); }), X(tr.mat(D, x, y), T(0, 0, 0, 0, 0, Math.sin(t * 1.7 + l) * .06)), { ol: .05, only: id, hi: 1 }); },
  bubble(p, tr, D, x, y, l, t, id) { const M = X(tr.mat(D, x, y + .1), T(0, 0, 0, t * .3, t * .5, 0, 1.55 + Math.sin(t * 3 + l) * .05, 1.55 - Math.sin(t * 3 + l) * .05, 1.55)); E.draw(once('gbubi' + l, b => b.add(G.sphere(26, 16), T(0, 0, 0, 0, 0, 0, .8), LANEC[l], MT.candy)), M, { only: id, hi: 1, alpha: .82, noSh: true, z: 1 }); E.draw(once('gbub', b => b.add(G.sphere(30, 18), T(), '#d9f4ff', MT.ice)), M, { only: id, hi: 1, alpha: .36, noSh: true }); },
  block(p, tr, D, x, y, l, t, id) { E.draw(once('gblk' + l, b => { b.add(G.rbox(2.5, 2.5, 2.5, .2, 3), T(), LANEC[l], MT.gloss); for (let k = 0; k < 4; k++) { b.add(G.rbox(2.05, 2.05, .1, .05, 1), X(T(0, 0, 0, 0, k * Math.PI / 2, 0), T(0, 0, 1.23)), '#fff6e0', MT.paint); } b.add(G.rbox(2.05, .1, 2.05, .05, 1), T(0, 1.23, 0), '#fff6e0', MT.paint); }), X(tr.mat(D, x, y), T(0, 0, 0, Math.sin(t * 1.3 + l) * .12, Math.sin(t * .9 + l * 2) * .3, Math.cos(t * 1.1 + l) * .1)), { ol: .05, only: id, hi: 1 }); },
  lolly(p, tr, D, x, y, l, t, id) { const M = X(tr.mat(D, x, y), T(0, 0, 0, 0, 0, Math.sin(t * 1.4 + l) * .08)); E.draw(once('glol' + l, b => { const C = [LANEC[l], '#ffffff'], n = 12; for (let i = 0; i < n; i++) b.add(G.sheet((u, v) => { const a = (i + v) / n * TAU + u * 2.1, r = u * 1.4; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }, 8, 3, .5), T(), i % 2 ? shade(LANEC[l], .55) : C[0], MT.candy); b.add(G.torus(1.42, .24, 0, TAU, 40, 10), T(), C[0], MT.candy); }), X(M, T(0, 0, 0, 0, 0, t * .5)), { ol: .05, only: id, hi: 1 }); E.draw(once('glols', b => TUBE(b, [0, -1.5, 0], [0, -3.4, 0], .13, .13, '#ffffff', MT.gloss, 10)), M, { ol: .04, only: id }); },
  egg(p, tr, D, x, y, l, t, id) { E.draw(once('gegg' + l, b => { b.add(G.lathe([[0, -1.5], [.7, -1.32], [1.16, -.7], [1.22, -.1], [1.0, .75], [.5, 1.42], [0, 1.62]], 30), T(), LANEC[l], MT.gloss); for (let j = 0; j < 12; j++) { const a = j * 2.4, y = -.8 + j * .15, w = Math.sqrt(Math.max(0, 1 - y * y * .7)) * 1.18; if (Math.sin(a) > .35 && Math.abs(y) < .7) continue; b.add(SPHs, T(Math.cos(a) * w, y, Math.sin(a) * w, 0, 0, 0, .24, .24, .1), shade(LANEC[l], .5), MT.gloss); } }), X(tr.mat(D, x, y), T(0, 0, 0, 0, 0, Math.sin(t * 5 + l) * .1)), { ol: .05, only: id, hi: 1 }); },
  ice(p, tr, D, x, y, l, t, id) { const M = X(tr.mat(D, x, y), T(0, 0, 0, Math.sin(t * 1.3 + l) * .1, Math.sin(t * .8 + l * 2) * .3, 0)); E.draw(once('gice' + l, b => { b.add(G.rbox(2.6, 2.5, 2.3, .3, 3), T(), shade(LANEC[l], .15), MT.ice); b.add(G.rbox(2.7, .5, 2.4, .24, 3), T(0, 1.2, 0), '#ffffff', MT.snow); for (let k = 0; k < 5; k++) b.add(G.lathe([[.14, 0], [0, -.5 - k % 3 * .16]], 6), T(-1 + k * .5, -1.2, .9), '#dff4ff', MT.ice); }), M, { ol: .05, only: id, hi: 1 }); }
};
