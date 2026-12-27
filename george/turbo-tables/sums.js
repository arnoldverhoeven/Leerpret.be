'use strict';
/* The times tables. Every sum has a strength (0 new .. 5 known by heart). Sums you find hard come more often,
   and a sum that went wrong comes back a few gates later. */
const SUM = {
  key: (t, n) => t + 'x' + n,
  st(f, t, n) { return (f[SUM.key(t, n)] || [0, 0, 0])[2]; },
  // o: { tables: [2, 5, 10], div: false, facts: {}, back: [] (sums to repeat), last: [] }
  make(o) {
    const F = o.facts || (o.facts = {}), T0 = o.tables && o.tables.length ? o.tables : [2, 5, 10]; o.back = o.back || []; o.last = o.last || []; o.n = (o.n || 0) + 1; let t, n;
    const k = o.back.findIndex(q => q.at <= o.n); if (k >= 0) { [t, n] = o.back[k].f; o.back.splice(k, 1); }
    else { const C = []; let tot = 0; for (const a of T0) for (let b = 1; b <= 10; b++) { if (o.last.includes(SUM.key(a, b)) || o.back.some(q => q.f[0] === a && q.f[1] === b)) continue; const s = SUM.st(F, a, b), seen = (F[SUM.key(a, b)] || [0])[0]; const ez = b === 1 || b === 10 ? .5 : 1, w = ez * (seen ? [9, 8, 6, 3.5, 2, 1][s] : 3.2 / (1 + Math.max(0, b - 5) * .12)); C.push([a, b, w]); tot += w; } let r = Math.random() * tot; [t, n] = C[0]; for (const [a, b, w] of C) { r -= w; if (r <= 0) { t = a; n = b; break; } } }
    o.last.push(SUM.key(t, n)); if (o.last.length > Math.min(6, T0.length * 10 - 4)) o.last.shift(); return SUM.build(t, n, o.div && n > 1 && Math.random() < .42 ? ':' : 'x', T0);
  },
  build(t, n, op = 'x', tb) {
    const p = t * n, ans = op === ':' ? n : p, W = new Map(), add = (v, w) => { if (v > 0 && v !== ans && Number.isInteger(v) && !W.has(v)) W.set(v, w); };
    if (op === ':') { add(n + 1, 3); add(n - 1, 3); add(n + 2, 2); add(n - 2, 2); add(t, 2); add(10 - n, 1); add(n + 3, 1); }
    else { add(p + t, 4); add(p - t, 4); add(p + n, 3); add(p - n, 3); add(p + 1, 1.2); add(p - 1, 1.2); add(p + 10, 2); add(p - 10, 1.6); if (p > 11 && p < 100 && p % 10) add((p % 10) * 10 + Math.floor(p / 10), 2); if (t + n !== p) add(t + n, 1.4); add(p + 2, 1.5); add(p - 2, 1.5); if (t === 1 || n === 1) add(p + 2, 2); }
    const L = [...W.entries()].map(([v, w]) => [v, w * (.35 + Math.random())]).sort((a, b) => b[1] - a[1]), a = L[0][0], b = (L.find(q => q[0] !== a && !(q[0] > ans && a > ans && Math.random() < .5)) || L[1])[0], opts = [ans, a, b]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { t, n, op, ans, opts, right: opts.indexOf(ans) };
  },
  // how a sum is written differs a bit from language to language
  text(q, full) { const L = SUM.lang(), X1 = L === 'de' ? '·' : '×', D = L === 'nl' || L === 'fr' || L === 'de' || L === 'it' ? ':' : '÷'; const s = q.op === ':' ? `${q.t * q.n} ${D} ${q.t}` : L === 'fr' || L === 'es' || L === 'it' || L === 'pt' ? `${q.t} ${X1} ${q.n}` : `${q.n} ${X1} ${q.t}`; return full ? `${s} = ${q.ans}` : s; },
  lang: () => (typeof LP_LANG === 'string' && LP_LANG) || (typeof window !== 'undefined' && window.LPL) || 'en',
  // keep what was learned; quick right answers count more
  mark(o, q, ok, sec) { const F = o.facts, k = SUM.key(q.t, q.n), a = F[k] || (F[k] = [0, 0, 0]); a[0]++; if (ok) { a[1]++; a[2] = Math.min(5, a[2] + (sec < 3.2 ? 1.5 : 1)); a[2] = Math.min(5, Math.floor(a[2] + .01)) || 1; } else { a[2] = Math.max(0, a[2] - 2); o.back.push({ f: [q.t, q.n], at: o.n + 2 + Math.floor(Math.random() * 2) }); } return a[2]; },
  // 0..1 how well a table is known; 3 medals
  level(F, t) { let s = 0; for (let n = 1; n <= 10; n++) s += Math.min(4, SUM.st(F, t, n)); return s / 40; },
  medal(F, t) { const l = SUM.level(F, t); return l >= .97 ? 3 : l >= .6 ? 2 : l >= .25 ? 1 : 0; }
};
