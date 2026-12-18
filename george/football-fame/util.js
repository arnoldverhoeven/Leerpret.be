'use strict';
/* Football Fame: Educational Game — small helpers shared by all the other files. */
const $ = s => document.querySelector(s);
const cv = $('#c');
if (!E.init(cv)) { document.body.innerHTML = '<p style="color:#fff;padding:30px;font:20px sans-serif">Sorry! This device can\'t show 3D graphics (WebGL2).</p>'; throw new Error('no webgl2'); }
E.resize(); addEventListener('resize', () => E.resize());
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(V.sub(a, b)), mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const rnd = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261218);
const pick = a => a[Math.floor(Math.random() * a.length)];
const R_ = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffleA = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const X = (a, b) => M4.mul(a, b);
const mk = f => { const b = new Build(); f(b); return b.mesh(); };
const OL = { lijn: .03, lijnKl: [.07, .05, .1] };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SUN = V.norm([.45, .85, .35]);
// a flat sign with text painted on a canvas (unlit, so it is always readable)
const QUAD = G.quad(1, 1);
const QUADM = mk(b => b.add(QUAD, T(), '#ffffff', 4));
function textTex(lines, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 128; const g = c.getContext('2d');
  if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, o.r ?? 26); g.fill(); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.beginPath(); g.roundRect(9, 9, c.width - 18, c.height - 18, o.r ?? 22); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const L = [].concat(lines), n = L.length;
  L.forEach((ln, i) => { let fs = (o.fs || 72) * (i ? (o.sub || .55) : 1); g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; while (g.measureText(ln).width > c.width - 40 && fs > 12) { fs -= 3; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; }
    g.fillStyle = i ? (o.c2 || o.c || '#fff') : (o.c || '#fff'); g.fillText(ln, c.width / 2, c.height * (n === 1 ? .54 : (.32 + .46 * i / (n - 1)))); });
  return E.texture(c);
}
