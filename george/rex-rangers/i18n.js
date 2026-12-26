/* Leerpret i18n – translates every text the game puts on screen.
   Word lists live in lang.js (window.I18N = { nl: {...}, fr: {...}, es: {...}, de: {...}, it: {...}, pt: {...} }).
   Keys are the English texts; {0} {1} … stand for the changing parts. */
(function () {
  'use strict';
  var LANGS = [['en', 'English'], ['nl', 'Nederlands'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português']];
  var KEY = 'lp_lang';
  var L = null;
  function known(c) { return LANGS.some(function (x) { return x[0] === c; }); }
  try { L = localStorage.getItem(KEY); } catch (e) {}
  // nothing chosen yet: take the first language of the device that the game knows, otherwise English
  if (!known(L)) {
    var pref = [].concat(navigator.languages && navigator.languages.length ? [].slice.call(navigator.languages) : [], navigator.language || []);
    L = 'en';
    for (var pi = 0; pi < pref.length; pi++) { var c2 = String(pref[pi]).slice(0, 2).toLowerCase(); if (known(c2)) { L = c2; break; } }
  }
  var qs = /[?&]lang=(en|nl|fr|de|es|it|pt)\b/.exec(location.search); if (qs) L = qs[1];
  var D = {}, TPL = [], RES = {}, CACHE = {}, CN = 0, LOG = /[?&]i18nlog=1/.test(location.search), MISS = {}, SEEN = {};
  window.LP_LANG = L;
  var LEAD = /^((?:[^A-Za-z0-9¿¡"'(]|\d+[.)] )+)([\s\S]+)$/;                 // an emoji or a number in front
  var TAIL = /^([\s\S]*[A-Za-z0-9.!?…)"'»”])(\s*[^A-Za-z0-9.!?…)"'»”\s][^A-Za-z0-9]*)$/; // an emoji at the end
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function esc(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }
  function load() {
    D = ((window.I18N || {})[L]) || {}; TPL = []; CACHE = {}; CN = 0;
    // the same text without the emoji in front is known too
    Object.keys(D).forEach(function (k) { var q = /^([^A-Za-z0-9¿¡"'({]+)([\s\S]+)$/.exec(k); if (q && D[k].indexOf(q[1]) === 0 && !has(D, q[2])) D[q[2]] = D[k].slice(q[1].length); });
    Object.keys(D).forEach(function (k) {
      if (!/\{\d+\}/.test(k)) return;
      var parts = k.split(/\{(\d+)\}/), re = '^', ord = [], lit = 0, let_ = 0, big = '';
      for (var i = 0; i < parts.length; i++) {
        if (i % 2 === 0) { re += esc(parts[i]); lit += parts[i].length; let_ += (parts[i].match(/[A-Za-z]/g) || []).length; if (parts[i].length > big.length) big = parts[i]; }
        else { re += '([\\s\\S]+?)'; ord.push(+parts[i]); }
      }
      TPL.push({ re: new RegExp(re + '$'), ord: ord, to: D[k], lit: lit, weak: let_ < 5, big: big, sep: / · | — /.test(k) });
    });
    TPL.sort(function (a, b) { return b.lit - a.lit; });
  }
  function exact(s) { return has(D, s) ? D[s] : null; }
  var INNER = /[.!?…]["”»’)]*\s+\S/; // a new sentence starts inside
  // the template with the most fixed text that fits; a changing part is never more than one sentence (unless loose)
  function find(s, loose) {
    for (var i = 0; i < TPL.length; i++) {
      var t = TPL[i]; if (t.big && s.indexOf(t.big) < 0) continue;
      var m = t.re.exec(s); if (!m) continue;
      var ok = true;
      for (var j = 1; ok && j < m.length; j++) { if (!loose && INNER.test(m[j])) ok = false; else if (t.weak && m[j].split(/\s+/).length > 4) ok = false; }
      if (ok) return { t: t, m: m };
    }
    return null;
  }
  function fill(f) {
    var g = {}; for (var j = 0; j < f.t.ord.length; j++) g[f.t.ord[j]] = f.m[j + 1];
    return f.t.to.replace(/\{(\d+)\}/g, function (_, n) { return g[n] == null ? '' : tr(g[n]); });
  }
  function one(s) { // one sentence or a fixed text
    var r = exact(s); if (r != null) return r;
    if (/^[a-z]/.test(s)) { r = exact(s.charAt(0).toUpperCase() + s.slice(1)); if (r != null) return L === 'de' ? r : r.charAt(0).toLowerCase() + r.slice(1); }
    var lead = LEAD.exec(s); if (lead) { r = exact(lead[2]); if (r != null) return lead[1] + r; }
    var a = find(s), b = lead ? find(lead[2]) : null;
    if (b && (!a || b.t.lit > a.t.lit)) return lead[1] + fill(b);
    return a ? fill(a) : null;
  }
  function miss(x) { if (LOG && !RES[x] && /[A-Za-z]/.test(x)) MISS[x] = (MISS[x] || 0) + 1; }
  function core(s) {
    var r = exact(s); if (r != null) return r;
    var sep = s.indexOf(' · ') > 0 ? ' · ' : (s.indexOf(' — ') > 0 ? ' — ' : null), hit = false;
    if (sep) {
      var f = find(s); if (f && f.t.sep) return fill(f);
      var ps = s.split(sep).map(function (p) { var q = /^(\s*)([\s\S]*?)(\s*)$/.exec(p); if (!q[2] || !/[A-Za-z]/.test(q[2])) return p; var r2 = core(q[2]); if (r2 != null) hit = true; else miss(q[2]); return q[1] + (r2 == null ? q[2] : r2) + q[3]; });
      if (hit) return ps.join(sep);
    }
    r = one(s); if (r != null) return r;
    var tail = TAIL.exec(s) || /^([\s\S]*\S)( \?)$/.exec(s); if (tail) { r = one(tail[1]); if (r != null) return r + tail[2]; }
    // several sentences: translate them in the largest pieces we know
    var zs = s.match(/[\s\S]+?[.!?…]+["”»’)]*(?=\s|$)\s*|[\s\S]+$/g) || [];
    if (zs.length > 1) {
      var out = '', all = true; hit = false;
      for (var i = 0; i < zs.length;) {
        var n = zs.length, got = null, piece = '', w;
        for (; n > i; n--) { if (i === 0 && n === zs.length) continue; piece = zs.slice(i, n).join(''); w = /\s*$/.exec(piece)[0]; got = one(piece.slice(0, piece.length - w.length)); if (got != null) break; }
        if (got == null) { all = false; miss(zs[i].trim()); out += zs[i]; i++; } else { hit = true; out += got + w; i = n; }
      }
      if (all) return out;
      var l = find(s, true); if (l) return fill(l);
      if (hit) return out;
    }
    var q2 = find(s, true); return q2 ? fill(q2) : null;
  }
  function tr(s) {
    if (L === 'en' || s == null) return s;
    s = String(s);
    if (!/[A-Za-z]/.test(s)) return s;
    if (has(CACHE, s)) return CACHE[s];
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), r;
    if (has(RES, m[2]) && !has(D, m[2])) return s;             // this is already a translation
    r = core(m[2]);
    if (r == null) { miss(m[2]); r = m[2]; } else { RES[r] = 1; if (LOG) SEEN[m[2]] = r; }
    if (++CN > 4000) { CACHE = {}; CN = 0; }
    return (CACHE[s] = m[1] + r + m[3]);
  }
  window.TR = tr; window.__i18nMiss = MISS; window.__i18nSeen = SEEN;

  /* ---- hooks: everything that writes text ---- */
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  var put = (Object.getOwnPropertyDescriptor(Node.prototype, 'nodeValue') || {}).set;
  function hook(proto, prop, wrap) {
    var d = Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, wrap.call(this, v)); } });
  }
  function trTree(root) {
    if (L === 'en' || !root) return;
    if (root.nodeType === 3) { put.call(root, tr(root.nodeValue)); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (!(n.parentNode && SKIP[n.parentNode.nodeName])) list.push(n);
    list.forEach(function (t) { var v = tr(t.nodeValue); if (v !== t.nodeValue) put.call(t, v); });
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[title],[aria-label],[placeholder],[alt]'), function (e) {
      ['title', 'aria-label', 'placeholder', 'alt'].forEach(function (a) { var v = e.getAttribute(a); if (v) e.setAttribute(a, v); });
    });
  }
  if (L !== 'en') {
    hook(Node.prototype, 'textContent', function (v) { return SKIP[this.nodeName] ? v : tr(v); });
    hook(HTMLElement.prototype, 'innerText', function (v) { return tr(v); });
    hook(Node.prototype, 'nodeValue', function (v) { return this.nodeType === 3 && !(this.parentNode && SKIP[this.parentNode.nodeName]) ? tr(v) : v; });
    var ih = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: ih.get, set: function (v) { ih.set.call(this, v); if (!SKIP[this.nodeName]) trTree(this); } });
    var iah = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (p, h) { iah.call(this, p, h); trTree(p === 'beforebegin' || p === 'afterend' ? this.parentNode : this); };
    var ctn = Document.prototype.createTextNode;
    Document.prototype.createTextNode = function (s) { return ctn.call(this, tr(s)); };
    ['append', 'prepend', 'before', 'after', 'replaceChildren'].forEach(function (f) {
      [Element.prototype, DocumentFragment.prototype].forEach(function (P) {
        var o = P[f]; if (!o) return;
        P[f] = function () { var a = [].map.call(arguments, function (x) { return typeof x === 'string' ? tr(x) : x; }); return o.apply(this, a); };
      });
    });
    var sa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (k, v) { return sa.call(this, k, (k === 'title' || k === 'aria-label' || k === 'placeholder' || k === 'alt') ? tr(v) : v); };
    var C = CanvasRenderingContext2D.prototype;
    ['fillText', 'strokeText', 'measureText'].forEach(function (f) { var o = C[f]; C[f] = function (t) { var a = [].slice.call(arguments); a[0] = tr(t); return o.apply(this, a); }; });
    var al = window.alert; window.alert = function (t) { return al.call(window, tr(t)); };
    var cf = window.confirm; window.confirm = function (t) { return cf.call(window, tr(t)); };
  }

  /* ---- one language button on the start screen, opens a list ---- */
  function el(tag, txt) { var e = document.createElement(tag); if (txt) e.appendChild(ctn ? ctn.call(document, txt) : document.createTextNode(txt)); return e; }
  function choose(code) {
    try { window.dispatchEvent(new Event('lp-save')); } catch (er) {}
    try { localStorage.setItem(KEY, code); } catch (er) {}
    if (qs) location.replace(location.href.replace(/([?&]lang=)[a-z]{2}/, '$1' + code)); else location.reload();
  }
  var NAME = LANGS.filter(function (x) { return x[0] === L; })[0][1];
  function css() {
    if (document.getElementById('lpCss')) return;
    var st = document.createElement('style'); st.id = 'lpCss';
    st.textContent = '#lpLang{position:fixed;z-index:60;top:calc(var(--lp-top,10px) + env(safe-area-inset-top));right:calc(var(--lp-right,10px) + env(safe-area-inset-right));pointer-events:auto}' +
      '#lpLang button{display:flex;align-items:center;gap:7px;font:800 15px/1 "Baloo 2",system-ui,sans-serif;min-height:40px;padding:3px 14px 0 11px;border-radius:999px;border:2px solid rgba(255,255,255,.9);background:rgba(10,30,50,.6);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}' +
      '#lpLang i{font-style:normal;font-size:17px;margin-top:-3px}' +
      '#lpPanel{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,18,36,.55);pointer-events:auto}' +
      '#lpPanel>div{width:min(420px,100%);max-height:100%;overflow:auto;box-sizing:border-box;background:#fff;border-radius:22px;padding:14px;box-shadow:0 0 0 4px #14294b,0 18px 40px rgba(0,0,0,.5);display:grid;grid-template-columns:1fr 1fr;gap:9px}' +
      '#lpPanel button{font:800 18px/1 "Baloo 2",system-ui,sans-serif;min-height:48px;padding:5px 8px 0;margin:0;border-radius:14px;border:0;background:#e6eefb;color:#14294b;cursor:pointer;box-shadow:none}' +
      '#lpPanel button.on{background:#ffd21f}' +
      '#lpPanel button.x{background:#14294b;color:#fff}';
    document.head.appendChild(st);
  }
  function closePanel() { var p = document.getElementById('lpPanel'); if (p) p.parentNode.removeChild(p); }
  function panel() {
    if (document.getElementById('lpPanel')) return; css();
    var bg = el('div'), box = el('div'); bg.id = 'lpPanel'; bg.setAttribute('role', 'dialog');
    LANGS.forEach(function (x) {
      var b = el('button', x[1]); b.type = 'button'; b.lang = x[0]; if (x[0] === L) b.className = 'on';
      b.onclick = function (e) { e.stopPropagation(); if (x[0] === L) closePanel(); else choose(x[0]); };
      box.appendChild(b);
    });
    var c = el('button', '✕'); c.type = 'button'; c.className = 'x'; c.onclick = function (e) { e.stopPropagation(); closePanel(); }; box.appendChild(c);
    bg.appendChild(box); bg.onclick = function (e) { if (e.target === bg) closePanel(); };
    ['pointerdown', 'mousedown', 'touchstart', 'pointermove', 'touchmove', 'wheel'].forEach(function (n) { bg.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(bg);
  }
  window.LP_PICK = panel;
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  function picker() {
    var host = document.getElementById('titel') || document.getElementById('title') || document.getElementById('start') && document.getElementById('start').parentNode;
    if (!host || document.getElementById('lpLang')) return; css();
    var box = el('div'); box.id = 'lpLang';
    var b = el('button'); b.type = 'button'; b.title = NAME; b.appendChild(el('i', '🌐')); b.appendChild(el('span', NAME));
    b.onclick = function (e) { e.stopPropagation(); panel(); };
    box.appendChild(b); host.appendChild(box);
    // hide the button once the game starts (title screen gone)
    var chk = function () { var vis = !host.hidden && host.getClientRects().length > 0 && getComputedStyle(host).display !== 'none' && getComputedStyle(host).visibility !== 'hidden'; box.style.display = vis ? 'block' : 'none'; };
    var obs = new MutationObserver(chk);
    obs.observe(host, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  }
  // buttons in the game menu: <button data-lp-lang></button>
  function menuButtons() {
    [].forEach.call(document.querySelectorAll('[data-lp-lang]'), function (b) {
      b.innerHTML = ''; b.appendChild(el('span', '🌐 ' + NAME)); b.title = NAME;
      b.addEventListener('click', function (e) { e.stopPropagation(); panel(); });
    });
  }
  // the mission card can be higher in another language: --mb tells the page where it ends, so tips can stay below it
  function cardEnd() {
    var m = document.getElementById('missie'); if (!m || !window.ResizeObserver) return;
    new ResizeObserver(function () { document.documentElement.style.setProperty('--mb', (m.hidden ? 0 : Math.round(m.getBoundingClientRect().bottom)) + 'px'); }).observe(m);
  }
  // in the app: ask the phone not to throw away what the game remembers
  try { if (window.Capacitor && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
  function ready() {
    load();
    document.documentElement.lang = L;
    if (L !== 'en') { trTree(document.body); document.title = tr(document.title); }
    picker(); menuButtons(); cardEnd();
  }
  load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
