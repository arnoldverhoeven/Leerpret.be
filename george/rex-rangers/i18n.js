/* Leerpret i18n – translates every text the game puts on screen.
   Word lists live in lang.js (window.I18N = { nl: {...}, fr: {...}, es: {...} }).
   Keys are the English texts; {0} {1} … stand for the changing parts. */
(function () {
  'use strict';
  var LANGS = [['en', 'English'], ['nl', 'Nederlands'], ['fr', 'Français'], ['es', 'Español']];
  var KEY = 'lp_lang';
  var L = null;
  try { L = localStorage.getItem(KEY); } catch (e) {}
  if (!L) { var n = (navigator.language || 'en').slice(0, 2).toLowerCase(); L = LANGS.some(function (x) { return x[0] === n; }) ? n : 'en'; }
  var qs = /[?&]lang=(en|nl|fr|es)\b/.exec(location.search); if (qs) L = qs[1];
  var D = {}, DONE = {}, TPL = [], LOG = /[?&]i18nlog=1/.test(location.search), MISS = {};
  window.LP_LANG = L;
  function esc(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }
  function load() {
    D = ((window.I18N || {})[L]) || {}; TPL = []; DONE = {}; Object.keys(D).forEach(function (k) { DONE[D[k]] = 1; });
    Object.keys(D).forEach(function (k) {
      if (!/\{\d+\}/.test(k)) return;
      var parts = k.split(/\{(\d+)\}/), re = '^', ord = [], lit = 0;
      for (var i = 0; i < parts.length; i++) {
        if (i % 2 === 0) { re += esc(parts[i]); lit += parts[i].length; }
        else { re += '([\\s\\S]+?)'; ord.push(+parts[i]); }
      }
      TPL.push({ re: new RegExp(re + '$'), ord: ord, to: D[k], lit: lit });
    });
    TPL.sort(function (a, b) { return b.lit - a.lit; });
  }
  function exact(s) { return Object.prototype.hasOwnProperty.call(D, s) ? D[s] : null; }
  function tpl(s) {
    for (var i = 0; i < TPL.length; i++) {
      var t = TPL[i], m = t.re.exec(s);
      if (m) {
        var g = {}; for (var j = 0; j < t.ord.length; j++) g[t.ord[j]] = m[j + 1];
        return t.to.replace(/\{(\d+)\}/g, function (_, n) { return g[n] == null ? '' : tr(g[n]); });
      }
    }
    return null;
  }
  function core(s) {
    var r = exact(s); if (r != null) return r;
    var lead = /^([^A-Za-z0-9¿¡"'(]+)([\s\S]+)$/.exec(s);
    if (lead) { r = exact(lead[2]); if (r != null) return lead[1] + r; }
    var sep = s.indexOf(' · ') > 0 ? ' · ' : (s.indexOf(' — ') > 0 ? ' — ' : null);
    if (!sep) {
      r = tpl(s); if (r != null) return r;
      if (lead) { r = tpl(lead[2]); if (r != null) return lead[1] + r; }
      return null;
    }
    var ps = s.split(sep), hit = false;
    ps = ps.map(function (p) { var q = /^(\s*)([\s\S]*?)(\s*)$/.exec(p), r2 = q[2] && /[A-Za-z]/.test(q[2]) ? core(q[2]) : q[2]; if (r2 != null && r2 !== q[2]) hit = true; else if (r2 == null && LOG && !DONE[q[2]]) MISS[q[2]] = (MISS[q[2]] || 0) + 1; return q[1] + (r2 == null ? q[2] : r2) + q[3]; });
    if (hit) return ps.join(sep);
    r = tpl(s); return r;
  }
  function tr(s) {
    if (L === 'en' || s == null) return s;
    s = String(s);
    if (!/[A-Za-z]/.test(s)) return s;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), r = core(m[2]);
    if (r == null) { if (LOG && !DONE[m[2]] && !isDone(m[2])) MISS[m[2]] = (MISS[m[2]] || 0) + 1; return s; }
    return m[1] + r + m[3];
  }
  function isDone(x) { var q = /^([^A-Za-z0-9¿¡"'(]+)([\s\S]+)$/.exec(x); return q ? !!DONE[q[2]] : false; }
  window.TR = tr; window.__i18nMiss = MISS;

  /* ---- hooks: everything that writes text ---- */
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  function hook(proto, prop, wrap) {
    var d = Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, wrap.call(this, v)); } });
  }
  function trTree(root) {
    if (L === 'en' || !root) return;
    if (root.nodeType === 3) { root.nodeValue = tr(root.nodeValue); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (!(n.parentNode && SKIP[n.parentNode.nodeName])) list.push(n);
    list.forEach(function (t) { var v = tr(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; });
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[title],[aria-label],[placeholder],[alt]'), function (e) {
      ['title', 'aria-label', 'placeholder', 'alt'].forEach(function (a) { var v = e.getAttribute(a); if (v) e.setAttribute(a, tr(v)); });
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

  /* ---- language buttons on the start screen ---- */
  function picker() {
    var host = document.getElementById('titel') || document.getElementById('title') || document.getElementById('start') && document.getElementById('start').parentNode;
    if (!host || document.getElementById('lpLang')) return;
    var st = document.createElement('style');
    st.textContent = '#lpLang{position:fixed;z-index:60;top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));display:flex;gap:6px;pointer-events:auto}' +
      '#lpLang button{font:800 14px/1 system-ui,sans-serif;padding:7px 10px;border-radius:999px;border:2px solid rgba(255,255,255,.9);background:rgba(10,30,50,.55);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}' +
      '#lpLang button.on{background:#ffd21f;color:#0b2a4a;border-color:#ffd21f}';
    document.head.appendChild(st);
    var box = document.createElement('div'); box.id = 'lpLang'; box.setAttribute('role', 'group');
    LANGS.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.lang = x[0];
      b.appendChild(ctn ? ctn.call(document, x[0].toUpperCase()) : document.createTextNode(x[0].toUpperCase()));
      b.title = x[1]; if (x[0] === L) b.className = 'on';
      b.onclick = function (e) { e.stopPropagation(); try { localStorage.setItem(KEY, x[0]); } catch (er) {} location.reload(); };
      box.appendChild(b);
    });
    host.appendChild(box);
    // hide the buttons once the game starts (title screen gone)
    var obs = new MutationObserver(function () { var vis = host.offsetParent !== null && !host.hidden && getComputedStyle(host).display !== 'none' && getComputedStyle(host).visibility !== 'hidden'; box.style.display = vis ? 'flex' : 'none'; });
    obs.observe(host, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  }
  function ready() {
    load();
    document.documentElement.lang = L;
    if (L !== 'en') { trTree(document.body); document.title = tr(document.title); }
    picker();
  }
  load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
