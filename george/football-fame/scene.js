'use strict';
/* Puts the town together: everything that stands still is built once, cut into squares and gets its shadows baked. */
const SC = { base: null, stad: {}, home: null, homeK: '', list: [], ads: [], room: null, key: '' };
const LEDS = 4; // so many versions of the boards around the pitch: they change every few seconds
// boards around the pitch: led screens with our own games
function buildBoards(D) {
  const SG = new Signs(1024), n = ADCV.length, B = []; if (!n) return []; const S_ = (x, z, ry) => B.push(T(x, .52, z, 0, ry, 0));
  for (let x = -31.5; x <= 31.5; x += 5) { if (Math.abs(x) < 4) continue; S_(x, -9.56, Math.PI); S_(x, -9.44, 0); }
  for (let z = -48; z <= -13; z += 5) { S_(-HL - 3.94, z, Math.PI / 2); S_(-HL - 4.06, z, -Math.PI / 2); S_(HL + 3.94, z, -Math.PI / 2); S_(HL + 4.06, z, Math.PI / 2); }
  for (let v = 0; v < LEDS; v++) B.forEach((M, k) => SG.add(ADCV[(k + v * 5 + (v ? k * v : 0)) % n], M, 4.75, .86, MT.led, { set: 'led' + v }));
  // when a goal is scored all boards shout GOAL!
  const GO = [['#e3262b', '#ffffff'], ['#ffcc1f', '#13203d']].map(([bg, c_]) => textCv(['⚽ GOAL! GOAL! ⚽'], { bg, c: c_, w: 512, h: 92, fs: 74, r: 2 })); GO.forEach((cv, v) => B.forEach(M => SG.add(cv, M, 4.75, .86, MT.led, { set: 'ledg' + v })));
  // small stands for the boards in front of the main stand
  for (let x = -31.5; x <= 31.5; x += 5) for (let v = 0; v < LEDS; v++) SG.add(ADCV[(Math.round((x + 32) / 5) * 7 + v * 3) % n], T(x, .5, STAND_Z + 1.32, -.12, 0, 0), 4.8, .9, MT.led, { set: 'led' + v });
  for (let x = -31.5; x <= 31.5; x += 5) GO.forEach((cv, v) => SG.add(cv, T(x, .5, STAND_Z + 1.32, -.12, 0, 0), 4.8, .9, MT.led, { set: 'ledg' + v }));
  for (let x = -31.5; x <= 31.5; x += 5) box(D.b(x, STAND_Z), x, .48, STAND_Z + 1.18, 4.95, 1, .16, '#1b2032', MT.paint);
  return SG.done(400);
}
async function buildTown(step) {
  const D = new Decor(30), SG = new Signs(2048), out = [];
  out.push(...buildGround()); { const m = E.cells(flatG, 30, 'flat'); for (const q of m) q.noSh = 1; out.push(...m); } await step(.12);
  buildPond(D); buildShops(D); buildShopSigns(SG); await step(.25); buildClub(D, SG); buildPlot(D, SG); buildPark(D, SG); await step(.36); buildHoodGround(D); buildSchool(D, SG); await step(.46); buildMarket(D, SG); buildSquareShops(D, SG); await step(.58); buildCage(D, SG); buildHouses(D, SG); buildStreet(D, SG); await step(.7); buildFar(D); await step(.78); buildNature(D, wx()); const led = buildBoards(D); await step(.86);
  out.push(...D.done(), ...SG.done(), ...led); for (const m of led) if (m.set) SC.ads.push(m); SC.base = out;
}
function needStadium() { const t = Math.min(5, S.club); if (!SC.stad[t]) { for (const k in SC.stad) { for (const m of SC.stad[k].out) E.free(m); delete SC.stad[k]; } SC.stad[t] = stadiumBuild(t); } return SC.stad[t]; }
function needHome() { const k = S.home + '|' + (S.paint || 0); if (SC.homeK !== k) { if (SC.home) for (const m of SC.home) E.free(m); SC.homeK = k; SC.home = E.cells(buildHome(S.home, S.paint || 0), 60, 'home'); } return SC.home; }
// which things are on stage now? (another club, another home, another season, in or out of a building)
function setScene(force) {
  const key = ROOM ? 'room' + roomKey() + WX : [Math.min(5, S.club), S.home, S.paint || 0, WX].join('|'); if (!force && key === SC.key) return; SC.key = key;
  if (ROOM) { const q = roomSet(), o = ROOM.o; ROOM.lights = q.lights; E.stat = q.stat; if (E.id !== 'room') E.plan('room'); for (const m of E.stat) if (m.mt) E.know(m); E.bake(roomEnv(), [o[0] - ROOM.w / 2 - 3, o[2] - ROOM.d / 2 - 4, o[0] + ROOM.w / 2 + 3, o[2] + ROOM.d / 2 + 5], -.5, 6); return; }
  const st = needStadium(), hm = needHome(), sn = wx().snow; XSOL.length = 0; XSOL.push(...st.XS); ALLSOL = SOLIDS.concat(XSOL); ENV.snow = sn ? 1 : 0;
  E.stat = SC.base.filter(m => !(sn && m.grs)).concat(st.out, hm); if (E.id !== 'town') E.plan('town'); for (const m of E.stat) if (m.mt) E.know(m); E.bake(ENV, [-92, -98, 92, 116], -1, 44);
}
// the lamps that are lit in the evening and at night; the engine picks the nearest ones
function townLights() {
  if (!ENV.nite) return; const k = ENV.nite, st = SC.stad[Math.min(5, S.club)]; if (WX === 'night' || WX === 'evening') for (const l of st ? st.lamps : []) E.light(l.p, l.r, l.c.map(v => v * (WX === 'night' ? 1 : .35)), l.dir, l.cone);
  const c = [1.15 * k, .78 * k, .36 * k]; for (const p of LAMPS) if ((p[0] - camE[0]) ** 2 + (p[2] - camE[2]) ** 2 < 2500) E.light(p, 10, c); for (const p of SHOPLAMP) if ((p[0] - camE[0]) ** 2 + (p[2] - camE[2]) ** 2 < 1600) E.light(p, 7.5, [.95 * k, .66 * k, .32 * k]);
}
