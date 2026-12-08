/* Count-up: every figure starts from zero on page load and whenever new content
   appears (tab or button click re-renders). Shared by all pages. */
(function () {
  if (window.__eqCount) return; window.__eqCount = 1;
  var RE = /^(\s*)([−\-+]?)(\d{1,3}(?:[   ]\d{3})+|\d+)(?:,(\d+))?(\s+[A-Za-z][A-Za-z ,.&()'·-]*|\s*(?:kr|Mkr|SEK|%))?(\s*)$/;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, NOSCRIPT: 1, TITLE: 1 };
  var DUR = 900, live = new WeakMap(), fin = new WeakMap();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function run(node) {
    var src = live.has(node) ? fin.get(node) : node.nodeValue;   /* mid-count re-scan: keep the real figure */
    var m = RE.exec(src); if (!m) return;
    var sep = (m[3].match(/[   ]/) || [''])[0];
    var dec = m[4] ? m[4].length : 0;
    var target = parseFloat(m[3].replace(/[   ]/g, '') + (dec ? '.' + m[4] : ''));
    if (!target) return;
    var final = src, t0 = performance.now(), id = {};
    live.set(node, id); fin.set(node, src);
    function fmt(v) {
      var s = v.toFixed(dec).split('.'), i = s[0];
      if (sep) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      return m[1] + m[2] + i + (dec ? ',' + s[1] : '') + (m[5] || '') + m[6];
    }
    function step(now) {
      if (live.get(node) !== id) return;
      var p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = p < 1 ? fmt(target * e) : final;
      if (p < 1) requestAnimationFrame(step); else { live.delete(node); fin.delete(node); }
    }
    node.nodeValue = fmt(0);
    requestAnimationFrame(step);
  }
  function scan(root) {
    if (reduce || !root) return;
    if (root.nodeType === 3) { var p = root.parentNode; if (p && !SKIP[p.nodeName] && !p.isContentEditable) run(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var p = n.parentNode; return p && !SKIP[p.nodeName] && !p.isContentEditable && /\d/.test(n.nodeValue) ? 1 : 3; }
    }), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(run);
  }
  window.eqCountScan = scan;
  function start() {
    scan(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(scan); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
