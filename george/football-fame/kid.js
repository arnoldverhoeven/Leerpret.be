'use strict';
/* George the footballer — the same George as in Taco Team, Sub Squad and Compass Kids, now in his Hove Sport kit:
   white shirt with red short sleeves, red shorts, red socks, and his name + number on the back. */
const HUID = ['#ffd9b8', '#f0bd92', '#d79a6b', '#b0744a', '#85532f'];
const HAARKLEUR = ['#2a1b14', '#4a2d1c', '#7b4a26', '#b9812f', '#e8c063', '#b8452b'];
const HAIRS = ['kuif', 'kort', 'stekels', 'krullen', 'pet', 'paard', 'vlechten', 'lang', 'knot', 'bob'];
const HAIRNAME = { kuif: 'Quiff', kort: 'Short', stekels: 'Spiky', krullen: 'Curly', pet: 'Cap', paard: 'Ponytail', vlechten: 'Braids', lang: 'Long hair', knot: 'Bun', bob: 'Bob' };
const ACCS = ['none', 'band', 'bril', 'beide'];
const ACCNAME = { none: 'Nothing', band: 'Headband', bril: 'Glasses', beide: 'Both' };

/* outfits: free kits, club kits (unlock by joining the club) and fun kits (after unlocking the full game) */
const KITS = [
  { id: 'hove', name: 'Hove Sport', shirt: '#ffffff', sleeve: '#e3262b', shorts: '#e3262b', socks: '#e3262b', boots: '#1d1f2a', text: '#e3262b', trim: '#e3262b' },
  { id: 'away', name: 'Hove Away', shirt: '#e3262b', sleeve: '#ffffff', shorts: '#ffffff', socks: '#e3262b', boots: '#1d1f2a', text: '#ffffff', trim: '#ffffff' },
  { id: 'training', name: 'Training', shirt: '#2a3550', sleeve: '#2a3550', shorts: '#2a3550', socks: '#ffffff', boots: '#ff7a1a', text: '#ffcc1f', trim: '#ffcc1f', bib: '#c8f03c' },
  { id: 'scheldt', name: 'Scheldt City', club: 1, shirt: '#2f80e0', sleeve: '#2f80e0', shorts: '#ffffff', socks: '#2f80e0', boots: '#1d1f2a', text: '#ffffff', trim: '#ffffff', pat: 'hoops', pc: '#ffffff' },
  { id: 'royal', name: 'Royal Diamonds', club: 2, pay: 1, shirt: '#5b2a9e', sleeve: '#5b2a9e', shorts: '#2a1650', socks: '#f2b51b', boots: '#f2b51b', text: '#f2b51b', trim: '#f2b51b', pat: 'sash', pc: '#f2b51b' },
  { id: 'sol', name: 'Atlético Sol', club: 3, pay: 1, shirt: '#ffcc1f', sleeve: '#e3262b', shorts: '#e3262b', socks: '#ffcc1f', boots: '#e3262b', text: '#e3262b', trim: '#e3262b', pat: 'stripes', pc: '#e3262b' },
  { id: 'london', name: 'London Lightning', club: 4, pay: 1, shirt: '#16224a', sleeve: '#16224a', shorts: '#16224a', socks: '#7fd3f7', boots: '#ffffff', text: '#7fd3f7', trim: '#7fd3f7', pat: 'bolt', pc: '#ffe14d' },
  { id: 'stars', name: 'World Stars', club: 5, pay: 1, shirt: '#ffffff', sleeve: '#f2b51b', shorts: '#f2b51b', socks: '#ffffff', boots: '#f2b51b', text: '#f2b51b', trim: '#f2b51b', pat: 'stars', pc: '#f2b51b' },
  { id: 'gold', name: 'Golden Legend', pay: 1, cost: 400, shirt: '#f2b51b', sleeve: '#f2b51b', shorts: '#f2b51b', socks: '#f2b51b', boots: '#ffffff', text: '#ffffff', trim: '#ffffff', shiny: 1 },
  { id: 'lava', name: 'Lava Blaster', pay: 1, cost: 300, shirt: '#1d1f2a', sleeve: '#ff5a1a', shorts: '#1d1f2a', socks: '#ff5a1a', boots: '#ff5a1a', text: '#ffcc1f', trim: '#ff5a1a', pat: 'flames', pc: '#ff7a1a' },
  { id: 'dino', name: 'Dino Kit', pay: 1, cost: 350, shirt: '#3fa34d', sleeve: '#3fa34d', shorts: '#2c6e36', socks: '#3fa34d', boots: '#2c6e36', text: '#ffffff', trim: '#c8f03c', pat: 'spikes', pc: '#c8f03c' },
  { id: 'hero', name: 'Super Striker', pay: 1, cost: 450, shirt: '#2f80e0', sleeve: '#e3262b', shorts: '#e3262b', socks: '#2f80e0', boots: '#e3262b', text: '#ffcc1f', trim: '#ffcc1f', cape: '#e3262b' },
  { id: 'galaxy', name: 'Galaxy Kit', pay: 1, cost: 500, shirt: '#2b1655', sleeve: '#2b1655', shorts: '#2b1655', socks: '#7a4fd0', boots: '#7fd3f7', text: '#7fd3f7', trim: '#e85a9b', pat: 'stars', pc: '#ffe14d' },
  { id: 'rainbow', name: 'Rainbow Kit', pay: 1, cost: 600, shirt: '#ffffff', sleeve: '#2f80e0', shorts: '#7a4fd0', socks: '#ffcc1f', boots: '#e3262b', text: '#1d1f2a', trim: '#3fa34d', pat: 'rainbow' }
];
const kitOf = id => KITS.find(k => k.id === id) || KITS[0];

/* a mesh with UVs on a curved patch (for name/number prints) */
function uvPatch(f, nu = 12, nv = 6) {
  const p = [], n = [], t = [], i = [];
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv, q = f(u, v), e = 1e-3, du = V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = V.sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))), m = V.norm(V.cross(du, dv)); p.push(...q); n.push(...m); t.push(u, 1 - v); }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const x = a * (nv + 1) + b; i.push(x, x + nv + 1, x + 1, x + 1, x + nv + 1, x + nv + 2); }
  return { p, n, t, i };
}
// the back and front of the shirt follow the body shape (same profile as the torso lathe below)
const BODY = [[.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49]];
const bodyR = y => { for (let i = 0; i < BODY.length - 1; i++) { const [r0, y0] = BODY[i], [r1, y1] = BODY[i + 1]; if (y <= y1) return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0), 0, 1); } return .12; };
const BACK = mk(b => b.add(uvPatch((u, v) => { const a = Math.PI + (u - .5) * 1.6, y = .05 + v * .34, r = bodyR(y) + .012; return [Math.sin(a) * r, y, Math.cos(a) * (r * .82 + .006)]; }, 16, 10), T(), '#ffffff', MT.cloth));
const FRONT = mk(b => b.add(uvPatch((u, v) => { const a = (u - .5) * 1.25, y = .1 + v * .26, r = bodyR(y) + .012; return [Math.sin(a) * r, y, Math.cos(a) * (r * .82 + .006)]; }, 12, 7), T(), '#ffffff', MT.cloth));
const TEX = {};
function shirtTex(name, num, col) {
  const k = name + '|' + num + '|' + col; if (TEX[k]) return TEX[k];
  return TEX[k] = E.texture(cvs(512, 256, g => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 88; g.font = `800 ${fs}px ${FONT}`; while (g.measureText(name).width > 470 && fs > 30) { fs -= 4; g.font = `800 ${fs}px ${FONT}`; } g.fillText(name, 256, 48); g.font = `800 196px ${FONT}`; g.fillText(String(num), 256, 172); }));
}
/* ---------- club crests: a shield in the colours of the club with its own picture ---------- */
const CRESTC = { hove: ['#e3262b', '#ffffff'], scheldt: ['#2f80e0', '#ffffff'], royal: ['#5b2a9e', '#ffcc1f'], sol: ['#ffcc1f', '#e3262b'], london: ['#16224a', '#7fd3f7'], stars: ['#f2b51b', '#ffffff'] };
function drawCrest(g, c, x, y, s) { // c: { id, col, short }, a shield s wide and 1.16 s high with its corner on x, y
  const [A, B] = CRESTC[c.id] || [c.col || '#8b93a6', c.c2 && c.c2 !== c.col ? c.c2 : '#ffffff'], D = '#13203d', id = c.id; g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const sh = i => { g.beginPath(); g.moveTo(6 + i, 8 + i); g.quadraticCurveTo(28, 3 + i, 50, 8 + i); g.quadraticCurveTo(72, 3 + i, 94 - i, 8 + i); g.lineTo(94 - i, 58); g.quadraticCurveTo(91 - i, 94 - i * .8, 50, 113 - i * 1.25); g.quadraticCurveTo(9 + i, 94 - i * .8, 6 + i, 58); g.closePath(); };
  sh(0); g.fillStyle = D; g.fill(); sh(4); g.fillStyle = B; g.fill(); sh(9.5); g.fillStyle = A; g.fill(); g.save(); sh(9.5); g.clip();
  if (id === 'hove') { g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) g.fillRect(14 + i * 29, 0, 14.5, 120); }
  if (id === 'scheldt') { g.fillStyle = '#ffffff'; for (let r = 0; r < 4; r++) { g.beginPath(); for (let q = 0; q <= 100; q += 4) g.lineTo(q, 74 + r * 13 + Math.sin(q * .14 + r * 1.4) * 4); for (let q = 100; q >= 0; q -= 4) g.lineTo(q, 80 + r * 13 + Math.sin(q * .14 + r * 1.4) * 4); g.fill(); } }
  if (id === 'royal') { g.fillStyle = '#4a1f86'; g.fillRect(50, 0, 60, 120); } if (id === 'sol') { g.fillStyle = '#e3262b'; g.fillRect(0, 76, 100, 50); g.fillStyle = '#ffcc1f'; for (let i = 0; i < 4; i++) g.fillRect(10 + i * 24, 76, 11, 50); } if (id === 'stars') { g.fillStyle = D; g.beginPath(); g.moveTo(0, 0); g.lineTo(100, 0); g.lineTo(0, 100); g.fill(); }
  const gl = g.createLinearGradient(0, 0, 100, 110); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.5, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = gl; g.fillRect(0, 0, 100, 120); g.restore();
  const star = (cx, cy, r, f, q = .42) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, R = i % 2 ? r * q : r; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.fillStyle = f; g.fill(); }, line = w => { g.lineWidth = w; g.strokeStyle = D; g.lineJoin = 'round'; g.stroke(); };
  if (id === 'hove') { g.beginPath(); g.arc(50, 55, 25, 0, 7); g.fillStyle = '#fff'; g.fill(); line(4); g.fillStyle = D; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(50 + Math.cos(a) * 9, 55 + Math.sin(a) * 9); for (let j = 1; j < 5; j++) g.lineTo(50 + Math.cos(a + j * 1.2566) * 9, 55 + Math.sin(a + j * 1.2566) * 9); g.fill(); g.beginPath(); g.arc(50 + Math.cos(a) * 24, 55 + Math.sin(a) * 24, 6.5, 0, 7); g.save(); g.clip(); g.beginPath(); g.arc(50, 55, 25, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(50 + Math.cos(a) * 9, 55 + Math.sin(a) * 9); g.lineTo(50 + Math.cos(a) * 18, 55 + Math.sin(a) * 18); line(2.4); } }
  else if (id === 'scheldt') { g.beginPath(); g.moveTo(22, 58); g.lineTo(78, 58); g.lineTo(68, 73); g.lineTo(32, 73); g.closePath(); g.fillStyle = '#e3262b'; g.fill(); line(3.5); g.beginPath(); g.moveTo(50, 20); g.lineTo(50, 55); line(4); g.beginPath(); g.moveTo(53, 21); g.quadraticCurveTo(80, 36, 77, 53); g.lineTo(53, 53); g.closePath(); g.fillStyle = '#fff'; g.fill(); line(3); g.beginPath(); g.moveTo(47, 27); g.quadraticCurveTo(28, 40, 27, 53); g.lineTo(47, 53); g.closePath(); g.fillStyle = '#ffcc1f'; g.fill(); line(3); }
  else if (id === 'royal') { const P = [[50, 88], [20, 48], [33, 31], [67, 31], [80, 48]]; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = '#c9f0ff'; g.fill(); line(4); g.fillStyle = '#8fd4ff'; g.beginPath(); g.moveTo(50, 86); g.lineTo(38, 48); g.lineTo(62, 48); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(38, 48); g.lineTo(50, 32); g.lineTo(62, 48); g.fill(); g.beginPath(); g.moveTo(21, 48); g.lineTo(79, 48); line(2); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 17, 32); g.lineTo(50 + s * 12, 48); g.lineTo(50, 86); line(1.6); } star(50, 21, 7, '#ffcc1f'); }
  else if (id === 'sol') { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(50 + Math.cos(a - .16) * 20, 47 + Math.sin(a - .16) * 20); g.lineTo(50 + Math.cos(a) * 33, 47 + Math.sin(a) * 33); g.lineTo(50 + Math.cos(a + .16) * 20, 47 + Math.sin(a + .16) * 20); g.fillStyle = '#ff7a1a'; g.fill(); line(1.6); } g.beginPath(); g.arc(50, 47, 19, 0, 7); g.fillStyle = '#ffe14d'; g.fill(); line(3.5); g.fillStyle = D; for (const s of [-1, 1]) { g.beginPath(); g.arc(50 + s * 7, 44, 2.6, 0, 7); g.fill(); } g.beginPath(); g.arc(50, 48, 8, .3, Math.PI - .3); line(2.6); }
  else if (id === 'london') { g.beginPath(); [[60, 16], [28, 62], [47, 62], [39, 98], [74, 48], [54, 48]].forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = '#ffe14d'; g.fill(); line(4); }
  else if (id === 'stars') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 30); g.lineTo(68, 30); g.quadraticCurveTo(68, 58, 53, 63); g.lineTo(53, 74); g.lineTo(64, 80); g.lineTo(64, 85); g.lineTo(36, 85); g.lineTo(36, 80); g.lineTo(47, 74); g.lineTo(47, 63); g.quadraticCurveTo(32, 58, 32, 30); g.fill(); line(3.5); for (const s of [-1, 1]) { g.beginPath(); g.arc(50 + s * 20, 40, 9, 0, 7); line(4); } star(50, 45, 10, '#f2b51b'); star(24, 22, 6, '#ffcc1f'); star(76, 22, 6, '#fff'); star(50, 18, 7, '#ffcc1f'); }
  else if (c.em) { g.beginPath(); g.arc(50, 55, 30, 0, 7); g.fillStyle = '#ffffff'; g.fill(); line(3); g.fillStyle = '#000'; g.font = '40px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.em, 50, 58); }
  else { g.fillStyle = '#fff'; g.font = `800 ${(c.short || '?').length > 2 ? 34 : 50}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = D; g.lineJoin = 'round'; g.strokeText((c.short || '?').slice(0, 3), 50, 56); g.fillText((c.short || '?').slice(0, 3), 50, 56); star(50, 24, 8, '#ffcc1f'); star(50, 92, 6, '#ffffff'); }
  g.restore();
}
const CRESTU = {}; // as a picture for the cards
function crestUrl(c) { const k = c.id + c.col + (c.em || c.short || ''); if (CRESTU[k]) return CRESTU[k]; return CRESTU[k] = cvs(120, 140, g => drawCrest(g, c, 0, 0, 120)).toDataURL(); }
// front: a small number, the crest of the club and the name of the sponsor
function crestTex(num, col, spon, cl) { const k = 'f' + num + col + spon + (cl ?? ''); if (TEX[k]) return TEX[k];
  return TEX[k] = E.texture(cvs(320, 192, g => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 64px ${FONT}`; g.fillText(String(num), 92, 46); if (cl != null && typeof CLUBS !== 'undefined') drawCrest(g, CLUBS[cl], 190, 8, 66); else { const x = 222, y = 14; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.lineTo(x + 30, y + 34); g.quadraticCurveTo(x + 28, y + 56, x, y + 68); g.quadraticCurveTo(x - 28, y + 56, x - 30, y + 34); g.closePath(); g.fill(); g.fillStyle = col === '#ffffff' ? '#13203d' : '#ffffff'; g.font = `800 38px ${FONT}`; g.fillText('★', x, y + 32); } if (spon) { g.fillStyle = col; let fs = 44; g.font = `800 ${fs}px ${FONT}`; while (g.measureText(spon).width > 290) { fs -= 2; g.font = `800 ${fs}px ${FONT}`; } g.fillText(spon, 160, 138); } })); }

const MIRX = T(0, 0, 0, 0, 0, 0, -1, 1, 1);
function kidMeshes(l, gold) { const a = kidParts(l, gold); G.q = .5; const b = kidParts(l, gold); G.q = 1; for (const k in a) a[k].low = b[k]; return a; }
// hair grows from the crown (at the back, on top): every corner gets its angle around the crown and its distance from it
const CROWN = [0, .8, -.6]; function combed(b, v0) { for (let v = v0; v < b.n; v++) { const w = v * 8, x = b.f[w], y = b.f[w + 1] - .36, z = b.f[w + 2], l = Math.hypot(x, y, z) || 1, c = clamp((y * CROWN[1] + z * CROWN[2]) / l, -1, 1), f = (y * .6 + z * .8) / l; b.f[w + 6] = Math.abs(Math.atan2(x / l, f)); b.f[w + 7] = Math.acos(c); } }
// a lock of hair: round on top, a point at the bottom, bent around the head
const LOCK = (() => { const g = G.sphere(12, 9); return G.warp(g, (x, y, z) => { const t = (1 - y) / 2, k = t < .4 ? 1 : 1 - Math.pow((t - .4) / .6, 1.6) * .86; return [x * k, y, z * k - (y * y) * .22]; }); })();
function kidParts(l, gold) {
  const K = kitOf(l.kit), skin = HUID[l.huid ?? 0], sk = lin(skin), hair = HAARKLEUR[l.hk ?? 2], R = .42, CL = K.shiny ? MT.metal : MT.cloth, HM = MT.hair, HO = { top: shade(hair, .16) }, AU = '#ffc51f';
  class GB extends Build { add(g, m, c, mt, o) { return gold ? super.add(g, m, AU, MT.metal) : super.add(g, m, c, mt, o); } }
  const h = new GB(), at = (x, y, z, ...r) => T(x, y + .36, z, ...r), hr = (g, m, c) => { const v0 = h.n; h.add(g, m, c || hair, HM, HO); if (!gold) combed(h, v0); return h; };
  h.add(SPHx, at(0, 0, 0, 0, 0, 0, R, R * .97, R * .96), skin, MT.soft);
  for (const s of [-1, 1]) {
    h.add(SPHs, at(s * R * .98, -.04, -.02, 0, 0, 0, .07, .1, .08), skin, MT.soft); h.add(SPHt, at(s * R * 1.09, -.04, .015, 0, 0, 0, .03, .055, .035), sk.map((v, i) => v * [.95, .74, .68][i]), MT.soft);
    h.add(SPHs, at(s * .235, -.12, .325, 0, s * .62, 0, .07, .045, .02), [Math.min(1, sk[0] * 1.02), sk[1] * .62, sk[2] * .6], MT.soft);
    h.add(G.capsule(.018, .09, 8), at(s * .155, .137, .374, -.3, s * .35, Math.PI / 2 - s * .02), mulc(hair, .8), HM);
  }
  h.add(SPHs, at(0, -.065, .405, 0, 0, 0, .042, .036, .04), sk.map((v, i) => v * [.97, .86, .82][i]), MT.soft);
  const H = l.haar || 'kuif';
  if (H !== 'krullen') hr(SPHx, at(0, .062, -.062, 0, 0, 0, .437, .425, .43));
  // rows of locks over the back of the head, like shingles: the lowest row makes the hairline in the neck
  const locks = (rows, k0 = 1) => rows.forEach(([el, n, sp, w, hh], r) => { const k = l.nb && el > 0 ? k0 * .94 : k0; for (let i = 0; i < n; i++) { const a = Math.PI + (i - (n - 1) / 2) * sp, ce = Math.cos(el), nx = Math.sin(a) * ce, ny = Math.sin(el), nz = Math.cos(a) * ce; hr(LOCK, X(at(nx * .425 * k, .055 + ny * .41 * k, -.055 + nz * .42 * k), X(T(0, 0, 0, 0, a, 0), T(0, 0, 0, -el * .82 + .1, 0, ((i * 7 + r * 3) % 5 - 2) * .06, w, hh, .05))), shade(hair, ((i * 5 + r * 3) % 4 - 1.5) * .035)); } });
  if (H === 'kuif' || H === 'kort') locks([[.62, 4, .62, .15, .16], [.2, 7, .45, .13, .15], [-.22, 8, .4, .115, .14]]); else if (H === 'bob') locks([[-.3, 9, .36, .125, .17]], 1.04); else if (H === 'lang') locks([[.35, 5, .5, .15, .2], [-.15, 7, .42, .135, .22]], 1.05);
  if (H === 'kort') for (const s of [-1, 1]) hr(SPHs, at(s * .385, -.02, .04, 0, 0, 0, .05, .11, .07));
  if (H === 'stekels') { locks([[-.22, 9, .37, .1, .13]]); for (let i = 0; i < 34; i++) { const y = 1 - i / 34 * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .72 && y < .55) continue; const n = V.norm([x * .9, y + .25, z * .8 - .12]); hr(G.warp(G.cyl(.1, .004, .3, 9, 4), (px, py, pz) => [px, py, pz * .62 - Math.pow(py + .15, 2) * .3]), X(at(x * .37, .075 + y * .37, -.06 + z * .36), X(basisY(n), T(0, .1, 0, 0, i, 0, .92 + (i * 5 % 3) * .12)))); } }
  if (H === 'krullen') for (let i = 0; i < 110; i++) { const y = 1 - 2 * (i + .5) / 110, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y - z * .95 > .0 && y > -.45) hr(SPHs, at(x * .42, y * .42 + .04, z * .41 - .03, 0, 0, 0, .1 + .02 * Math.sin(i * 7))); }
  if (H === 'kuif') { // a quiff over the whole forehead, swept to one side, that runs back into the hair
    for (let i = 0; i < 8; i++) { const u = i / 7; hr(SPH, at(-.305 + u * .6, .315 + Math.sin(.35 + u * 2.35) * .105, .2 - Math.pow(u - .5, 2) * .42, -.62, (u - .5) * .7, -.38, .1, .085, .165), shade(hair, (i % 3 - 1) * .03)); }
    for (let i = 0; i < 6; i++) { const u = i / 5; hr(SPH, at(-.25 + u * .5, .375 + Math.sin(.3 + u * 2.4) * .062, .035, -.22, 0, -.34, .125, .075, .18)); } }
  const fringe = () => { for (let i = 0; i < 6; i++) hr(SPH, at(-.22 + i * .088, .3 - Math.abs(i - 2.5) * .02, .3, -.75, 0, (i - 2.5) * .12, .1, .07, .13)); };
  if (H === 'lang' || H === 'bob') { const L = H === 'lang'; hr(SPHx, at(0, L ? -.12 : -.02, L ? -.19 : -.1, 0, 0, 0, L ? .435 : .455, L ? .53 : .4, L ? .32 : .4)); fringe(); for (const s of [-1, 1]) { hr(SPH, at(s * .37, L ? -.24 : -.1, .03, 0, 0, s * .12, .11, L ? .32 : .2, .17)); if (L) hr(SPH, at(s * .3, -.5, -.06, 0, 0, s * .2, .12, .14, .14)); } }
  if (H === 'paard') { fringe(); h.add(G.torus(.075, .035), at(0, .26, -.43, .5), '#ff5fa8', MT.cloth); for (let k = 0; k < 6; k++) { const u = k / 5; hr(SPH, at(0, .24 - u * .62 + Math.sin(u * 3) * .05, -.49 - Math.sin(u * 2.4) * .14, 0, 0, 0, .13 - u * .05, .15 - u * .04, .13 - u * .05)); } }
  if (H === 'vlechten') { fringe(); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) { const u = k / 6; hr(SPH, at(s * (.37 - u * .03), -.06 - u * .5, -.1 + u * .06, 0, 0, 0, .075, .07, .075)); } h.add(SPHs, at(s * .34, -.6, -.04, 0, 0, 0, .05), '#ff5fa8', MT.cloth); hr(SPH, at(s * .34, -.68, -.04, 0, 0, 0, .06, .08, .06)); } }
  if (H === 'knot') { fringe(); hr(SPH, at(0, .44, -.16, 0, 0, 0, .17, .15, .17)); h.add(G.torus(.12, .025, 0, TAU, 16, 5), at(0, .36, -.14, Math.PI / 2 - .4, 0, 0), '#ff5fa8', MT.cloth); }
  const A = l.acc || 'none';
  if (A === 'band' || A === 'beide') h.add(G.torus(.445, .035, 0, TAU, 28, 6), at(0, .2, -.03, Math.PI / 2 - .42, 0, 0, 1, 1, .98), K.trim === '#ffffff' ? K.sleeve : K.trim, MT.cloth);
  if (A === 'bril' || A === 'beide') { for (const s of [-1, 1]) { h.add(G.torus(.078, .014, 0, TAU, 18, 5), at(s * .15, .02, .39, 0, s * .3, 0), '#1d1f2a', MT.gloss); h.add(G.rbox(.02, .02, .3, .01), at(s * .33, .03, .24, 0, 0, 0), '#1d1f2a', MT.gloss); } h.add(G.rbox(.07, .018, .02, .008), at(0, .04, .41), '#1d1f2a', MT.gloss); }
  if (H === 'pet') { h.add(G.lathe([[.44, -.02], [.462, 0], [.462, .035], [.452, .13], [.4, .255], [.29, .35], [.15, .4], [0, .415]], 32), at(0, .11, -.05, -.1), K.sleeve, MT.cloth); for (let k = 0; k < 6; k++) h.add(G.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 1.5, q = k / 6 * TAU; return [Math.cos(q) * .457 * Math.cos(t), .03 + .388 * Math.sin(t), Math.sin(q) * .457 * Math.cos(t)]; }), .008, 5), at(0, .11, -.05, -.1), mulc(K.sleeve, .7), MT.cloth); h.add(G.sheet((u, v) => { const a = (u - .5) * .46, y = .07 + v * .12, r = .474 - y * y * .55; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 8, 4, .012), at(0, .11, -.05, -.1), '#ffffff', MT.cloth); h.add(G.star(5, .046, .02, .014), at(0, .275, .425, -.2), mulc(K.sleeve, .85), MT.cloth); locks([[-.3, 7, .4, .11, .12]]); h.add(G.sheet((u, v) => { const a = (u - .5) * 2.3, r = .4 + v * .27; return [Math.sin(a) * r * .86, -.05 * v - .18 * Math.sin(a) * Math.sin(a) * (.4 + v * .4), Math.cos(a) * r]; }, 14, 5, .035), at(0, .24, -.02), mulc(K.sleeve, .75), MT.cloth); h.add(SPHs, at(0, .49, -.05, 0, 0, 0, .045), '#ffffff', MT.cloth); }
  if (K.gl && !l.nb) { h.add(G.torus(.445, .03, 0, TAU, 28, 6), at(0, .24, -.03, Math.PI / 2 - .36, 0, 0, 1, 1, .98), '#1d1f2a', MT.cloth); }
  // torso: shirt with collar and hem, then shorts
  const b = new GB(), Y1 = T(0, 0, 0, 0, 0, 0, 1, 1, .82), Y2 = T(0, 0, 0, 0, 0, 0, 1, 1, .83);
  b.add(G.lathe([[0, -.06], [.2, -.05], [.25, .02], [.255, .12], [.235, .28], [.2, .42], [.12, .49], [0, .5]], 26), Y1, K.shirt, CL, { ao: .18 });
  b.add(G.torus(.115, .022, 0, TAU, 20, 6), T(0, .485, 0, Math.PI / 2, 0, 0, 1, .82, 1), K.trim, CL); b.add(G.slab([[-.055, .05], [.055, .05], [0, -.06]], .02, .005, [0, .01]), T(0, .445, .158, -.5), K.trim, CL);
  b.add(G.lathe([[.255, .005], [.262, .015], [.262, .045], [.252, .05]], 26), Y2, K.trim, CL); for (const s of [-1, 1]) b.add(G.sheet((u, v) => { const y = .05 + u * .36, r = bodyR(y) + .006, a = Math.PI / 2 * s + (v - .5) * .2; return [Math.sin(a) * r, y, Math.cos(a) * r * .82]; }, 8, 2, .008), T(), K.trim, CL);
  if (K.pat === 'hoops') for (const y of [.12, .26]) b.add(G.lathe([[.256, y], [.262, y + .01], [.258, y + .07], [.25, y + .08]], 26), Y2, K.pc, CL);
  if (K.pat === 'stripes') for (let k = -2; k <= 2; k++) for (const q of [0, Math.PI]) b.add(G.sheet((u, v) => { const y = .04 + u * .4, r = bodyR(y) + .007, a = q + k * .42 + (v - .5) * .2; return [Math.sin(a) * r, y, Math.cos(a) * r * .82]; }, 9, 2, .008), T(), K.pc, CL);
  if (K.pat === 'sash') b.add(G.sheet((u, v) => { const a = (u - .5) * 2.4, y = .06 + u * .36 + (v - .5) * .11, r = bodyR(y) + .008; return [Math.sin(a) * r, y, Math.cos(a) * r * .82]; }, 16, 2, .008), T(), K.pc, CL);
  if (K.pat === 'bolt') for (const q of [0, Math.PI]) b.add(G.sheet((u, v) => { const P = [[.05, .42], [-.06, .24], [.02, .25], [-.05, .06]], f = u * 3, i = Math.min(2, Math.floor(f)), k = f - i, x = lerp(P[i][0], P[i + 1][0], k) + (v - .5) * .09 * (1 - u * .7), y = lerp(P[i][1], P[i + 1][1], k), r = bodyR(y) + .009, a = q + x / r; return [Math.sin(a) * r, y, Math.cos(a) * r * .82]; }, 9, 2, .008), T(), K.pc, MT.glow);
  if (K.pat === 'stars') for (let k = 0; k < 11; k++) { const a = -1.6 + k * .58, y = .09 + (k % 3) * .13, r = bodyR(y) + .004; b.add(G.star(5, .045, .02, .014), T(Math.sin(a) * r, y, Math.cos(a) * r * .82, 0, a, 0), K.pc, MT.glow); }
  if (K.pat === 'flames') for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = .246, H2 = .17 + .1 * Math.abs(Math.sin(k * 1.7)); b.add(G.warp(G.cyl(.052, .002, H2, 8), (x, y, z) => [x, y, z * .3]), T(Math.sin(a) * r, .03 + H2 / 2, Math.cos(a) * r * .84, 0, a, 0), k % 2 ? K.pc : '#ffd21f', MT.glow); }
  if (K.pat === 'spikes') for (let k = 0; k < 5; k++) b.add(G.cyl(.06, .002, .14, 8), T(0, .1 + k * .085, -.215, -1.3), K.pc, MT.gloss);
  if (K.pat === 'rainbow') ['#e3262b', '#ff8a1f', '#ffcc1f', '#3fa34d', '#2f80e0', '#7a4fd0'].forEach((c, k) => b.add(G.lathe([[.256, .06 + k * .05], [.262, .065 + k * .05], [.258, .105 + k * .05], [.25, .11 + k * .05]], 26), Y2, c, CL));
  if (K.bib) b.add(G.lathe([[.258, .12], [.266, .13], [.262, .4], [.2, .45]], 26), T(0, 0, 0, 0, 0, 0, 1, 1, .84), K.bib, CL);
  b.add(G.lathe([[0, -.11], [.205, -.1], [.255, -.02], [.26, .03], [0, .03]], 26), Y2, K.shorts, CL); b.add(G.cyl(.1, .1, .1, 14), T(0, .5, 0), skin, MT.soft);
  if (K.cape) { b.add(G.sheet((u, v) => [(u - .5) * (.42 + v * .25), .46 - v * .62, -.24 - v * .14 - Math.sin(u * Math.PI) * .03], 8, 6, .02), T(), K.cape, MT.cloth, { s: .12 }); }
  // arm: short sleeve with a band, elbow, hand with a thumb (keepers wear gloves). The left one is the mirror image
  const HC = K.gl || skin, HMt = K.gl ? MT.cloth : MT.soft, armOf = left => { const q = new GB(), a = (g, m_, c, mt) => q.add(g, left ? X(MIRX, m_) : m_, c, mt);
    a(G.capsule(.092, .1), T(0, -.07, 0), K.sleeve, CL); a(G.torus(.085, .016, 0, TAU, 14, 5), T(0, -.16, 0, Math.PI / 2), K.trim, CL); a(G.capsule(K.ls ? .072 : .062, .17), T(0, -.24, 0), K.ls ? K.sleeve : skin, K.ls ? CL : MT.soft);
    if (K.gl) { a(G.rbox(.17, .16, .11, .05, 3), T(0, -.39, .01), HC, HMt); a(G.capsule(.035, .06, 8, 3), T(-.08, -.36, .04, .3, 0, .7), HC, HMt); a(G.torus(.07, .022, 0, TAU, 14, 5), T(0, -.31, 0, Math.PI / 2), '#ffffff', HMt); a(G.rbox(.11, .07, .02, .01, 1), T(0, -.39, .068), '#ffffff', HMt); }
    else { a(SPHs, T(0, -.38, .01, 0, 0, 0, .078, .085, .07), skin, MT.soft); a(G.capsule(.026, .04, 7, 3), T(-.05, -.36, .055, .5, 0, .5), skin, MT.soft); } return q.mesh(); };
  // leg: shorts with a side stripe, knee, long sock with a band, boot with laces and studs
  const p = new GB(), BT = K.boots;
  p.add(G.capsule(.1, .06), T(0, -.03, 0), K.shorts, CL).add(G.lathe([[.108, -.1], [.112, -.085], [.106, -.06]], 14), T(), K.trim === K.shorts ? '#ffffff' : K.trim, CL).add(G.capsule(.075, .06), T(0, -.12, 0), skin, MT.soft)
    .add(G.capsule(.08, .13), T(0, -.22, 0), K.socks, CL).add(G.torus(.078, .016, 0, TAU, 14, 5), T(0, -.155, 0, Math.PI / 2), K.trim === K.socks ? '#ffffff' : K.trim, CL).add(G.torus(.079, .008, 0, TAU, 14, 4), T(0, -.19, 0, Math.PI / 2), K.trim === K.socks ? '#ffffff' : K.trim, CL)
    .add(G.warp(G.rbox(.17, .115, .3, .055, 3), (x, y, z) => [x * (1 - Math.max(0, z) * .5), y * (1 - Math.max(0, z) * .9) - Math.max(0, z) * .06, z]), T(0, -.31, .045), BT, MT.gloss).add(G.rbox(.15, .02, .3, .01, 1), T(0, -.366, .045), shade(BT, BT === '#ffffff' ? -.3 : .25), MT.gloss);
  for (let k = 0; k < 3; k++) p.add(G.box(.07, .012, .016), T(0, -.258 - k * .012, .06 + k * .035, .4), BT === '#ffffff' ? '#e3262b' : '#ffffff', MT.matte); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) p.add(G.box(.008, .055, .016), T(s * .084, -.31, .01 + k * .04, .35), BT === '#ffffff' ? '#e3262b' : '#ffffff', MT.gloss);
  for (const [x, z] of [[-.05, .12], [.05, .12], [-.05, -.06], [.05, -.06]]) p.add(G.cyl(.018, .012, .03, 6), T(x, -.385, .045 + z), '#d8dde6', MT.metal);
  return { hoofd: h.mesh(), romp: b.mesh(), arm: armOf(0), armL: armOf(1), been: p.mesh() };
}
let GEZ = null;
function bouwGezichten() {
  const R = .36, mouth = (w, t, a0, a1, y) => mk(b => b.add(G.torus(w, t, Math.PI * a0, Math.PI * a1, 18, 6), T(0, R + y, .389, .28), '#d0322a', MT.gloss));
  GEZ = { oog: mk(b => { for (const s of [-1, 1]) { b.add(SPHs, T(s * .15, 0, .372, 0, s * .36, 0, .053, .082, .03), '#1d1512', MT.gloss); b.add(SPHs, T(s * .15 + .017, .03, .4, 0, 0, 0, .018, .022, .012), '#ffffff', MT.glow); b.add(SPHt, T(s * .15 - .014, -.034, .398, 0, 0, 0, .009, .01, .007), '#ffffff', MT.glow); } }),
    blij: mouth(.09, .012, 1.14, 1.86, -.125), boos: mk(b => { b.add(G.torus(.07, .012, Math.PI * .2, Math.PI * .8, 14, 6), T(0, R - .24, .383, .3), '#d0322a', MT.gloss); for (const s of [-1, 1]) b.add(G.capsule(.02, .09, 8, 3), T(s * .15, .485, .392, -.3, s * .35, Math.PI / 2 + s * .45), '#2a1b14', MT.cloth); }),
    oh: mk(b => { b.add(G.torus(.05, .013, 0, TAU, 20, 6), T(0, R - .18, .386, .3, 0, 0, 1, 1.15, 1), '#d0322a', MT.gloss); b.add(SPHs, T(0, R - .18, .383, .3, 0, 0, .05, .057, .01), '#6e101c', MT.matte); }),
    lach: mk(b => { b.add(G.sheet((u, v) => { const a = Math.PI * (1 + u), q = v * .125; return [Math.cos(a) * q * 1.08, Math.sin(a) * q * .92, Math.sqrt(Math.max(0, .06 - q * q * .7)) * .12]; }, 20, 5, 0, true), T(0, R - .118, .37, .24), '#6e101c', MT.matte); b.add(SPHs, T(0, R - .2, .389, .3, 0, 0, .062, .032, .012), '#ff6a7a', MT.soft); b.add(G.rbox(.19, .034, .02, .012), T(0, R - .134, .3885, .24), '#ffffff', MT.gloss); b.add(G.torus(.127, .0095, Math.PI * 1.0, Math.PI * 2, 20, 6), T(0, R - .118, .394, .24, 0, 0, 1.08, .92, 1), '#c8303a', MT.gloss); }),
    tong: mk(b => { b.add(G.torus(.075, .012, Math.PI * 1.14, Math.PI * 1.86, 14, 6), T(0, R - .13, .389, .28), '#d0322a', MT.gloss); b.add(SPHs, T(.05, R - .205, .392, .4, 0, .2, .032, .045, .016), '#ff6a7a', MT.gloss); }),
    draai: mk(b => { for (const s of [-1, 1]) { const q = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * TAU * 2.2, r = .012 + k / 26 * .062; q.push([Math.cos(a * s) * r, Math.sin(a) * r, 0]); } b.add(G.tube(q, .0095, 5), T(s * .15, 0, .398, 0, s * .36, 0), '#1d1512', MT.gloss); } }),
    wimp: mk(b => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(G.capsule(.009, .04, 5), T(s * (.16 + k * .03), .085 - k * .012, .388 - k * .01, 0, s * .36, s * (.5 + k * .45)), '#1d1512', MT.gloss); }) };
}
bouwGezichten();
const brollyM = c => once('brolly' + c, b => { tubeAt(b, [0, -.1, 0], [0, 1.25, 0], .016, '#d8dde6', MT.metal, 6); b.add(G.torus(.06, .016, Math.PI, TAU, 12, 5), T(-.06, -.1, 0), '#5a3a24', MT.gloss); for (let k = 0; k < 8; k++) b.add(G.sheet((u, v) => { const a = (k + v) / 8 * TAU, r = u * .78, dip = u > .9 ? Math.sin(v * Math.PI) * .05 : 0; return [Math.cos(a) * r, 1.24 - u * u * .3 + dip, Math.sin(a) * r]; }, 5, 4, .02), T(), k % 2 ? '#ffffff' : c, MT.cloth); b.add(SPHt, T(0, 1.29, 0, 0, 0, 0, .035), '#ffc51f', MT.metal); });
const cameraM = mk(b => { b.add(G.rbox(.24, .17, .12, .03, 2), T(), '#22242c', MT.gloss); b.add(G.cyl(.065, .075, .13, 14), T(0, 0, .12, Math.PI / 2), '#3a3f4e', MT.metal); b.add(G.puck(.055, .02, .01, 14), T(0, 0, .19, Math.PI / 2), '#8fd4ff', MT.ice); b.add(G.rbox(.09, .06, .07, .02, 1), T(0, .11, 0), '#d8dde6', MT.metal); });
let KIDHAND = null, KIDHAND2 = null, KIDHEAD = null, MEHEAD = null;
const KIDMESH = {};
const lookKey = l => `${l.huid}-${l.haar}-${l.hk}-${l.kit}-${l.acc || 'none'}${l.nb && kitOf(l.kit).gl ? '-n' : ''}`;
const kidMesh = (l, gold) => { const k = (gold ? 'g' : '') + lookKey(l); return KIDMESH[k] || (KIDMESH[k] = kidMeshes(l, gold)); };

/* anim: sta | loop | sprint | kick | juich | zwaai | val | dans1..dans4 | zit | keepy | duim | foto | klap | vlieg | fluit | klaar
   o: { M (feet at origin, facing +Z), t, anim, ph, k (0..1 for kick), name, num, mood, gold, brolly } */
function drawKid(look, o) {
  if (look.hat && !look.nb) look = { ...look, haar: HATHAIR[look.haar] || look.haar, nb: 1 };
  const m = kidMesh(look, o.gold), t = o.t || 0, an = o.anim || 'sta', K = kitOf(look.kit), op = o.opt || OL;
  let y = 0, lean = 0, aL = [0, .14], aR = [0, -.14], lL = 0, lR = 0, sL = 0, sR = 0, hx = Math.sin(t * 1.3) * .03, hy = Math.sin(t * .7) * .12, hz = 0, sq = 1 + Math.sin(t * 2.6) * .012, roll = 0, spin = 0, mood = o.mood || 'blij';
  if (an === 'loop' || an === 'sprint') { const f = an === 'sprint' ? 1.25 : 1, s = Math.sin(o.ph || t * 11); lL = s * .95 * f; lR = -s * .95 * f; aL = [-s * .9 * f, .2]; aR = [s * .9 * f, -.2]; y += Math.abs(Math.cos(o.ph || t * 11)) * .09 * f; lean = .17 * f; roll = Math.sin(o.ph || t * 11) * .035; hy = 0; hx = -.1; }
  if (an === 'kick') { const k = o.k ?? .5, sw = k < .5 ? -k * 2 * 1.1 : -1.1 + (k - .5) * 2 * 2.6; lR = sw; lL = .15; aL = [.6, .9]; aR = [-.5, -.6]; lean = -.12 + k * .1; roll = -.08; mood = 'lach'; }
  if (an === 'beker') { const s = Math.abs(Math.sin(t * 4.4)); y += s * .16; aR = [.12, -2.75 + Math.sin(t * 8.8) * .05]; aL = [0, 1.5 + Math.sin(t * 8.8) * .35]; lL = -.16 * s; lR = .16 * s; mood = 'lach'; }
  if (an === 'juich') { const s = Math.abs(Math.sin(t * 6)); y += s * .34; aL = [0, 2.7]; aR = [0, -2.7]; lL = -.25 * s; lR = .25 * s; sq = .95 + .07 * s; mood = 'lach'; }
  if (an === 'zwaai') { aR = [0, -2.5 + Math.sin(t * 9) * .35]; hy = .1; hz = .06; }
  if (an === 'val') { lean = -1.3; aL = [0, 2.2]; aR = [0, -2.2]; lL = -.5; lR = .3; mood = 'oh'; y += .15; }
  if (an === 'dans1') { const s = Math.sin(t * 5); roll = s * .14; aL = [.9 + s * .5, .7]; aR = [.9 - s * .5, -.7]; y += Math.abs(s) * .1; hy = s * .3; mood = 'lach'; } // groove
  if (an === 'dans2') { aL = [0, 1.55]; aR = [0, -1.55]; roll = Math.sin(t * 3) * .35; lean = .2; mood = 'lach'; } // airplane
  if (an === 'dans3') { const s = Math.sin(t * 8); aL = [1.4 + s * .3, .5]; aR = [1.4 - s * .3, -.5]; spin = t * 6; y += .05; mood = 'lach'; } // spin
  if (an === 'dans4') { const s = Math.sin(t * 9); aL = [.5, 1 + s * .4]; aR = [.5, -1 - s * .4]; lL = Math.max(0, s) * .8; lR = Math.max(0, -s) * .8; y += Math.abs(s) * .12; hx = s * .15; mood = 'lach'; } // chicken dance
  if (an === 'zit') { aL = [.9, .25]; aR = [.9, -.25]; lL = 1.4; lR = 1.4; }
  if (an === 'keepy') { const s = Math.sin(t * 9); lR = Math.max(0, s) * -1.0; aL = [.3, .7]; aR = [.3, -.7]; hx = .25; mood = 'lach'; }
  if (an === 'header') { const s = Math.min(1, (o.k ?? .5) * 2); y += Math.sin(s * Math.PI) * .5; hx = -.5 + s * .9; aL = [0, 1.2]; aR = [0, -1.2]; }
  if (an === 'foto') { aL = [1.75, -.32]; aR = [1.75, .32]; hy = 0; hx = 0; }
  if (an === 'klap') { const s = Math.abs(Math.sin(t * 8)) * .32; aL = [1.35, -.1 - s * .3 + .12]; aR = [1.35, .1 + s * .3 - .12]; mood = 'lach'; y += Math.abs(Math.sin(t * 4)) * .04; }
  if (an === 'klaar') { const s = Math.sin(t * 5); aL = [.5, 1.05 + s * .1]; aR = [.5, -1.05 - s * .1]; lL = .3; lR = .3; sL = -.22; sR = .22; y -= .07; lean = .16; hy = 0; roll = s * .05; } // keeper, ready
  if (an === 'vlieg') { const u = o.k ?? 1; aL = [.1, 2.75 * u]; aR = [.1, -2.75 * u]; lL = -.25; lR = .2; hx = -.2; mood = 'oh'; } // keeper in the air
  if (an === 'fluit') { aR = [1.9, .35]; hx = -.05; mood = 'oh'; }
  if (o.hold && an !== 'kick' && an !== 'juich' && an !== 'beker') aR = [1.25, -.18];
  if (o.brolly) aR = [1.5, -.05];
  if (an === 'think') { aR = [1.9, -.3]; hx = .15; hy = .25; mood = 'oh'; }
  const root = X(o.M, X(T(0, y + .7, 0, lean, spin, roll, 1, sq, 1), T(0, -.7, 0))), P = (mm, q) => E.draw(mm, X(root, q), op);
  if (an !== 'zit') { P(m.been, T(-.115, .335, 0, -lL, 0, sL)); P(m.been, T(.115, .335, 0, -lR, 0, sR)); } else { P(m.been, T(-.115, .335, 0, -1.4)); P(m.been, T(.115, .335, 0, -1.4)); }
  P(m.romp, T(0, .38, 0)); const AL = T(-.255, .75, 0, -aL[0], 0, -aL[1]), AR = T(.255, .75, 0, -aR[0], 0, -aR[1]); P(m.armL, AL); P(m.arm, AR); KIDHAND = X(root, X(AR, T(0, -.42, .03))); KIDHAND2 = X(root, X(AL, T(0, -.42, .03)));
  // prints: number + name on the back, small number, crest and sponsor on the front
  if (o.name != null && !o.gold && !(o.far)) { const pr = (mm, tx) => E.draw(mm, X(root, T(0, .38, 0)), { tex: tx, noSh: true, alpha: .9999 }); if (o.name !== '' || o.num !== '') pr(BACK, shirtTex(String(o.name).toUpperCase(), o.num ?? 8, K.text)); if (!K.pat && !K.hide) pr(FRONT, crestTex(o.num ?? 8, K.text, 'LEERPRET', K.crest ?? K.club ?? (K.id === 'hove' || K.id === 'away' || K.id === 'training' ? 0 : undefined))); else if (!K.hide) pr(FRONT, crestTex(o.num ?? 8, K.text, '', K.club)); }
  const hd = T(0, .83, .01, hx, hy, hz); P(m.hoofd, hd); if (look.hat && !o.gold) P(hatM(look.hat), hd); KIDHEAD = X(root, hd);
  if (!o.gold) { const knip = ((t + (look.hk || 0) * .7) % 3.7) < .12 ? .12 : 1, face = (mm, q) => E.draw(mm, X(root, q), { noSh: true }); if (o.dizzy) face(GEZ.draai, X(hd, T(0, .375, 0))); else { face(GEZ.oog, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip * (mood === 'lach' ? .82 : 1), 1))); if (look.g) face(GEZ.wimp, X(hd, T(0, .375, 0, 0, 0, 0, 1, knip, 1))); } face(GEZ[mood] || GEZ.blij, hd); }
  if (o.brolly) E.draw(brollyM(o.brolly), X(KIDHAND, T(0, .05, .02, Math.PI / 2 + .1, 0, 0)), OL); if (an === 'foto') E.draw(cameraM, X(root, T(0, 1.17, .5, 0, 0, 0, 1.1)), OL);
  return root;
}
