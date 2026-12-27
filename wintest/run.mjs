// How long does the picture code take to prepare on Windows (Direct3D 11, like a normal laptop)?
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = process.cwd().replace(/[\\/]wintest$/, ''), out = path.join(root, 'winout'); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d || ''); }); }).listen(8765);
const log = []; const say = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); log.push(s); fs.writeFileSync(path.join(out, process.env.NAAM + '.txt'), log.join('\n')); };
let t0x = 0; const LIMIT = +(process.env.LIMIT || 420);
for (const [name, args] of [['d3d11', ['--use-angle=d3d11-warp', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog', '--disable-gpu-shader-disk-cache']]]) {
  const b = await chromium.launch({ channel: process.env.KANAAL || 'chrome', headless: true, args }); const c = await b.newContext({ viewport: { width: 1180, height: 664 } }), g = await c.newPage(); g.on('pageerror', e => say('ERR', String(e).slice(0, 400))); g.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') say('CON', m.text().slice(0, 500)); });
  await g.addInitScript(() => {
    const P = WebGL2RenderingContext.prototype, M = window.__T = { list: [], draws: [], t0: performance.now() }, src = new Map(), at = new Map(), t = () => performance.now();
    const ss = P.shaderSource; P.shaderSource = function (s, x) { src.set(s, x); return ss.call(this, s, x); }; const as = P.attachShader; P.attachShader = function (p, s) { const a = at.get(p) || []; a.push(src.get(s) || ''); at.set(p, a); return as.call(this, p, s); };
    const lp = P.linkProgram; P.linkProgram = function (p) { const a = at.get(p) || []; M.list.push(p.__r = { n: (a[1] || '').length, inst: /define INST/.test(a[0]) ? 1 : 0, ssr: /define SSR/.test(a[0]) ? 1 : 0, lite: /define LITE/.test(a[0]) ? 1 : 0, at: Math.round(t() - M.t0), ms: 0 }); return lp.call(this, p); };
    const gp = P.getProgramParameter; P.getProgramParameter = function (p, k) { const a = t(), r = gp.call(this, p, k), d = t() - a; if (p.__r && d > 3) p.__r.ms += Math.round(d); if (p.__r && (k === 0x91B1 ? r : k === this.LINK_STATUS) && !p.__r.done) p.__r.done = Math.round(t() - M.t0); return r; };
    const gs = P.getShaderParameter; P.getShaderParameter = function (s, k) { const a = t(), r = gs.call(this, s, k), d = t() - a; if (d > 30) M.draws.push('shader ' + (src.get(s) || '').length + ': ' + Math.round(d)); return r; };
    for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'readPixels', 'finish', 'texImage2D']) { const o = P[f]; P[f] = function (...a) { const s = t(), r = o.apply(this, a), d = t() - s; if (d > 60 && M.draws.length < 60) M.draws.push(f + ' ' + Math.round(d) + ' @' + Math.round(s - M.t0)); return r; }; }
  });
  const t0 = Date.now(); await g.goto('http://127.0.0.1:8765/george/turbo-tables/?lang=en', { waitUntil: 'commit' });
  let seen = 0, title = 0; while (Date.now() - t0 < LIMIT * 1000) {
    await new Promise(r => setTimeout(r, 1500)); const s = await Promise.race([g.evaluate(() => { const gl = document.querySelector('#c') && E.gl, x = gl && gl.getExtension('WEBGL_debug_renderer_info'); return { mode: MODE, open: document.querySelector('#laad').classList.contains('dicht'), t: Math.round(performance.now()), q: E.q, s: +E.scale.toFixed(2), ps: x && gl.getExtension('KHR_parallel_shader_compile') ? 1 : 0, gpu: x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL), T: __T }; }), new Promise(r => setTimeout(() => r(null), 4000))]).catch(e => ({ fout: String(e).slice(0, 200) }));
    if (!s) { say(Math.round((Date.now() - t0) / 1000) + ' s: page is busy'); continue; } if (s.fout) { say(s.fout); continue; }
    if (!seen && s.gpu) { seen = 1; say(name, s.gpu, 'parallel', s.ps); } if (s.open && !title) { title = 1; say('TITLE after', s.t, 'ms', 'q', s.q, 's', s.s); s.T.list.forEach(p => say('  program', p)); say('  slow calls', s.T.draws); await g.screenshot({ path: path.join(out, process.env.NAAM + '-title.jpg'), type: 'jpeg', quality: 80 }).catch(e => say('shot', String(e).slice(0, 100))); t0x = Date.now(); }
    if (title && Date.now() - t0x > +(process.env.NA || 60) * 1000) { say('END', s.t, 'ms', 'q', s.q, 's', s.s, 'programs', s.T.list.length); s.T.list.slice(-6).forEach(p => say('  program', p)); say('  slow calls', s.T.draws.slice(-20)); break; }
  }
  if (!title) say('NO TITLE within ' + LIMIT + ' s'); await b.close().catch(() => {});
}
process.exit(0);
