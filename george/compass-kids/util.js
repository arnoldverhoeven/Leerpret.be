'use strict';
/* Compass Kids: Educational Game. Small helpers shared by all the other files. */
const $ = s => document.querySelector(s);
const cv = $('#c'), DEBUG = /[?&]debug=1/.test(location.search);
const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// picture quality: 0 light, 1 normal, 2 everything. 'auto' starts high and goes down when the device cannot follow (see perf in draw.js)
const SAVED = (() => { try { return JSON.parse(localStorage.getItem('compasskids-v1')) || {}; } catch (e) { return {}; } })();
E.q = typeof SAVED.q_ === 'number' ? SAVED.q_ : SAVED.qa ?? (coarse ? 1 : 2); E.id = 'belgium';
if (!E.init(cv)) { document.body.innerHTML = '<p style="color:#fff;padding:30px;font:20px sans-serif">Sorry! This device can\'t show 3D graphics (WebGL2).</p>'; throw new Error('no webgl2'); }
E.resize(); addEventListener('resize', () => E.resize());
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const rnd = rng(20261228);
const R_ = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffleA = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const wait = s => new Promise(r => setTimeout(r, s * 1000));
const OL = { ol: .028 };
const fwd = (y, p) => [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// a heap of shapes that is not sent to the picture card yet (scenery: it is cut into squares later)
const heap = f => { const b = new Build(); f(b); return b; };
// a flat sign with text painted on a canvas (unlit, so it is always readable)
const QUAD = G.quad(1, 1);
const QUADM = mk(b => b.add(QUAD, T(), '#ffffff', MT.flat));
function textCv(lines, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 128; const g = c.getContext('2d');
  if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, o.r ?? 26); g.fill(); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.beginPath(); g.roundRect(9, 9, c.width - 18, c.height - 18, o.r ?? 22); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const L = [].concat(lines), n = L.length;
  L.forEach((ln, i) => { let fs = (o.fs || 72) * (i ? (o.sub || .55) : 1); g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; while (g.measureText(ln).width > c.width - 40 && fs > 12) { fs -= 3; g.font = `800 ${fs}px 'Baloo 2', 'Arial Black', sans-serif`; }
    const y = c.height * (n === 1 ? .54 : (.32 + .46 * i / (n - 1))); if (o.rim) { g.lineWidth = fs * .2; g.strokeStyle = o.rim; g.strokeText(ln, c.width / 2, y); }
    g.fillStyle = i ? (o.c2 || o.c || '#fff') : (o.c || '#fff'); g.fillText(ln, c.width / 2, y); });
  return c;
}
const textTex = (lines, o) => { const c = textCv(lines, o), t = E.texture(c); t.asp = c.width / c.height; return t; };
