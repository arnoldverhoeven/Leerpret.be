'use strict';
/* Wacky Isle: the animals that live on the islands, and your own critters at the camp. They walk, hop, swim, fly, sleep and eat; you can take their photo and feed them. */
const FLIVE = [], wildK = d => .8 + Math.log10(DIER[d].kg + 1) * .24, HARTM = once('hartm', b => b.add(G.heart(.34, .16), T(), '#ff4a6e', MT.gloss));
// D.dier: { kroko: [[x, z, how far it walks, { h: how high it flies, act, y }], ...] }
function dierPlan(K, P, D) {
  P.fish = []; for (const d in D.dier || {}) for (const [x, z, r = 7, o = {}] of D.dier[d]) P.fish.push(maakF({ id: d, w: { id: P.fish.length + 1, ...puur(d) }, x: x + P.c[0], z: z + P.c[1], r, o, k: wildK(d) * (o.k || 1), P }));
}
// your critters: the ones that belong on this island first
function zooPlan(P) { P.fish = P.fish.filter(F => !F.zoo); const C = P.kamp; if (!C) return; const i = WORLDS.findIndex(w => w.id === P.id), me = maatW(), L = S.zoo.filter(w => w !== me).sort((a, b) => (DIER[b.a].e === i) - (DIER[a.a].e === i) || b.id - a.id).slice(0, E.q ? 9 : 6); L.forEach((w, k) => { const a = k / L.length * TAU, r = 1.4 + (k % 3) * 1.6; P.fish.push(maakF({ id: w.a, w, zoo: 1, x: C.wx + Math.sin(a) * r, z: C.wz + Math.cos(a) * r, r: 5, o: {}, k: .98, P })); }); }
const maakF = F => Object.assign(F, { hx: F.x, hz: F.z, p: [F.x, 0, F.z], yaw: Math.random() * 6, ph: Math.random() * 6, wt: rr(0, 3), to: null, mv: 0, t: 0, act: F.o.act || null, at: Math.random() * 5, vl: 0, zw: 0, s: F.k });
const natF = F => LIJF[F.w.a].mv === 'swim' || F.o.zee, vlF = F => F.o.h > 0;
function petTick(dt, t) {
  FLIVE.length = 0; for (const P of ACT) for (const F of P.fish) {
    const A = LIJF[F.w.a], D = DIER[F.w.a], wy = P.def.water ?? -99, far = cDist(F.p[0], F.p[2]), nat = natF(F), vl = vlF(F); if (far > 62) { F.live = 0; if (!F.p[1]) F.p[1] = nat ? wy - .7 : floorAt(F.p[0], F.p[2]) + (F.o.h || 0); continue; } F.live = 1; F.t = t + F.ph; F.at += dt; FLIVE.push(F); if (F.blij > 0) F.blij -= dt; if (F.hold) { F.mv = lerp(F.mv, 0, Math.min(1, dt * 8)); continue; }
    const vast = F.o.vast || F.act === 'slaap', v = nat ? 2.4 : vl ? 4.4 : clamp(1 + Math.pow(D.kmh, .5) * .3, .5, 3.4); if (vast) F.mv = 0; else if (!F.to) { F.mv = lerp(F.mv, 0, Math.min(1, dt * 6)); if (F.act && F.at > (F.dur || 4)) { F.act = null; F.wt = rr(.4, 2); } if (!F.act && (F.wt -= dt) < 0) { const q = Math.random(); if (!vl && !nat && q < .34) { F.act = pick(['eet', 'eet', 'knik', 'tol', 'zwaai', 'dans']); F.at = 0; F.dur = F.act === 'eet' ? rr(3, 6) : F.act === 'tol' ? 1.1 : 2.4; } else { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * F.r, x = F.hx + Math.cos(a) * r, z = F.hz + Math.sin(a) * r, g = gh(x, z); if (nat ? g < wy - 1.5 : vl || flatAt(x, z, .75) && g > wy + .1 && !pushOutOf({ x, z }, .7, g, 1) && !(P.def.low !== undefined && g < P.def.low)) F.to = [x, z]; else F.wt = .2; } } }
    else { const dx = F.to[0] - F.p[0], dz = F.to[1] - F.p[2], d = Math.hypot(dx, dz); if (d < .4) { F.to = null; F.wt = vl || nat ? rr(0, 1) : rr(.8, 4); } else { F.yaw += clamp(angDiff(Math.atan2(dx, dz), F.yaw), -dt * 3.4, dt * 3.4); F.mv = lerp(F.mv, 1, Math.min(1, dt * 4)); const k = v * F.mv * Math.max(.15, Math.cos(angDiff(Math.atan2(dx, dz), F.yaw))) * dt; F.p[0] += Math.sin(F.yaw) * k; F.p[2] += Math.cos(F.yaw) * k; if (++F.lang > 900) { F.to = null; F.lang = 0; } } }
    // look at you when you are close
    if (!vast && !vl && mDist(F.p[0], F.p[2]) < 4.4 && !F.zoo && F.mv < .3) F.yaw += clamp(angDiff(angTo(F.p[0], F.p[2]) + Math.PI, F.yaw), -dt * 2, dt * 2);
    const g = nat ? wy - (F.o.diep ?? .62) * F.s : vl ? gh(F.p[0], F.p[2]) + F.o.h + Math.sin(F.t * 1.1) * .4 : floorAt(F.p[0], F.p[2], F.o.y !== undefined ? F.o.y + .5 : (F.gy ?? 1e9) + .8); F.gy = g; F.p[1] = F.p[1] ? lerp(F.p[1], g, Math.min(1, dt * (vl ? 2 : 12))) : g; F.vl = vl ? 1 : 0; F.zw = nat ? 1 : 0;
  }
  petDuw();
}
// you do not walk through an animal (they step aside a bit)
function petDuw() { if (MODE !== 'roam' || PL.ride) return; for (const F of FLIVE) { if (vlF(F) || natF(F) || F.o.vast) continue; const dx = wx(F.p[0] - PL.x), dz = wx(F.p[2] - PL.z), d = Math.hypot(dx, dz), r = petBox(F).r * .7 + (PL.car ? 1 : .4); if (d < r && d > .01 && Math.abs(F.p[1] - PL.y) < 2) { const k = (r - d) * .5; F.p[0] += dx / d * k; F.p[2] += dz / d * k; PL.x -= dx / d * k * .6; PL.z -= dz / d * k * .6; } } }
// how big an animal is: r (half its width), y (the middle), h (height)
const petBox = F => { const A = LIJF[F.w.a], S_ = F.s * schaalW(F.w), h = (A.n[0] + .85) * S_; return { r: (A.L4 || A.mv === 'swim' || A.mv === 'rob' ? 1.05 : .72) * S_, y: h * .5, h }; };
function drawPets(dt) {
  if (!SHOT && !BUSY) petTick(dt, time); for (const F of FLIVE) { const d = cDist(F.p[0], F.p[2]); if (d > (E.q ? 54 : 40) || MINI && MINI.leeg) continue; const bl = F.blij > 0, act = bl ? 'blij' : F.act; tekenW(T(F.p[0], F.p[1], F.p[2], 0, F.yaw, 0), F.w, F.t, { k: F.s, mv: F.mv, ph: F.t * (4 + F.mv * 5), vl: F.vl, zw: F.zw, act, at: F.at, mond: F.eet > 0 ? 1 : 0 }); if (act === 'slaap' && d < 26 && Math.random() < .02) { const B = petBox(F); PT.add({ p: [F.p[0] + Math.sin(F.yaw) * B.r, F.p[1] + B.h, F.p[2] + Math.cos(F.yaw) * B.r], v: [.2, .7, 0], k: 2, c: [.8, .9, 1], s0: .1, s1: .4, life: 1.6 }); } }
  for (const h of HARTEN) { h.t += dt; if (h.t < 1.4) { const k = Math.min(1, h.t * 5) * (h.t > 1 ? (1.4 - h.t) / .4 : 1); E.draw(HARTM, T(h.p[0] + Math.sin(h.t * 5 + h.i) * .16, h.p[1] + h.t * 1.3, h.p[2], 0, Math.atan2(camE[0] - h.p[0], camE[2] - h.p[2]), Math.sin(h.t * 6 + h.i) * .2, k * h.s), { ol: .02, noSh: true, em: .2 }); } } while (HARTEN.length && HARTEN[0].t > 1.4) HARTEN.shift();
}
const HARTEN = [], harten = (p, n = 4) => { for (let k = 0; k < n; k++) HARTEN.push({ p: [p[0] + rr(-.7, .7), p[1] + rr(0, .4), p[2] + rr(-.4, .4)], t: -k * .16, i: k, s: rr(.7, 1.1) }); };
/* ---------- feeding: do you know what this animal eats? One time a day for every animal ---------- */
const voerKan = F => F && (S.voer[F.w.a] !== dayKey() || telNog('voer', F.w.a));
function voerDier(F) {
  if (!F || F.hold) return; const d = F.w.a, id = W.id; if (PL.car) carOut(); PL.vel = [0, 0]; PL.yaw = angTo(F.p[0], F.p[2]); F.hold = 1; F.to = null; F.act = null; F.yaw = angDiff(angTo(F.p[0], F.p[2]) + Math.PI, 0); SND.dier(d);
  ask(eetVr(d), first => { F.hold = 0; if (!W || W.id !== id) return; S.voer[d] = dayKey(); F.act = 'eet'; F.at = 0; F.dur = 3; F.eet = 2; const B = petBox(F), p = [F.p[0], F.p[1] + B.h, F.p[2]]; harten(p, first ? 6 : 3); starsUp(first ? 3 : 1, p); pop1(first ? '+🐚3' : '+🐚1', p); SND.hap(); setTimeout(() => SND.hap(1), 260); setTimeout(() => SND.dier(d), 700); save(); questEv('voer', 1, d); showFact({ id: d, name: DIER[d].n, fact: DIER[d].f2 }); setTimeout(() => { if (!F.hold) { F.act = 'blij'; F.at = 0; F.dur = 2; } }, 2900); }, { title: DIER[d].n });
}
// the animal that you can do something with: close by, in front of you
function dierBij() { let b = null, bd = 1e9; const p = hereP(); for (const F of FLIVE) { if (F.zoo) continue; const B = petBox(F), d = Math.hypot(wx(F.p[0] - p[0]), wx(F.p[2] - p[2])) - B.r; if (d < 2.6 && Math.abs(F.p[1] - p[1]) < 3.4 && d < bd) { bd = d; b = F; } } return b; }
