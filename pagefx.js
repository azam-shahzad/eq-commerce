/* Page motion, shared by every page:
   - opening: page head rises in, then boxes appear one by one
   - scroll: boxes further down appear as they come into view
   - box content sharpens from blur as it appears, and again whenever a filter,
     tab, List/Grid or search changes it
   Hidden boxes use visibility (not opacity) so Safari does not paint their
   backdrop blur as a light empty box. */
(function(){
  if (window.EQFX) return;
  /* Safari still paints backdrop blur on a closed overlay at opacity 0 */
  var fix = document.createElement('style');
  fix.textContent = '.dim{visibility:hidden;transition:opacity .3s,visibility 0s linear .3s}.open .dim{visibility:visible;transition:opacity .3s,visibility 0s}';
  document.head.appendChild(fix);
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;
  window.EQFX = 1;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var root = document.documentElement;
  root.classList.add('eqfx-boot');
  var st = document.createElement('style');
  st.textContent = '.eqfx-boot .wrap>:not(header),.eqfx-boot #ovx{visibility:hidden}';
  document.head.appendChild(st);
  setTimeout(function(){ root.classList.remove('eqfx-boot'); }, 2500);

  var seen = new WeakSet(), io, queue = [], qt = 0, t0 = 0;
  var SKIP = 'header,.eqtb,.drw,.eqtb-drop,.eqt,.eqnp,[hidden],[aria-hidden="true"],svg';

  function isBox(e){
    if (e.closest(SKIP)) return false;
    var r = e.getBoundingClientRect();
    if (r.width < 120 || r.height < 56) return false;
    var c = getComputedStyle(e);
    if (c.position === 'fixed' || c.display === 'none' || c.visibility === 'hidden') return false;
    if (parseFloat(c.borderTopLeftRadius) < 8) return false;
    var bordered = parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderLeftWidth) > 0;
    var filled = c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none';
    return bordered || filled;
  }
  function content(){ return document.querySelector('#ovx') || document.querySelector('.wrap') || document.body; }
  function head(){ return document.querySelector('.wrap>.hd, .wrap .hd'); }

  function hide(e){ e.style.visibility = 'hidden'; }
  /* Blur is put on content only, never on a glass box itself (a filter on a box
     with backdrop blur paints wrong, Safari worst of all). */
  var BD = null;
  function backdrops(){
    BD = [];
    document.querySelectorAll('body *').forEach(function(x){
      var c = getComputedStyle(x);
      if ((c.backdropFilter && c.backdropFilter !== 'none') || (c.webkitBackdropFilter && c.webkitBackdropFilter !== 'none')) BD.push(x);
    });
  }
  function hasBD(n){ for (var i = 0; i < BD.length; i++) if (n === BD[i] || n.contains(BD[i])) return true; return false; }
  function swapIn(n, delay, depth){
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/i.test(n.tagName) || n.matches('.eqg,.ptl')) return;
    if (hasBD(n)) { if (depth < 4) [].forEach.call(n.children, function(c){ swapIn(c, delay, depth + 1); }); return; }
    n.animate([{ opacity: 0, scale: '1.08', filter: 'blur(6px)' }, { opacity: 1, scale: '1', filter: 'blur(0)' }],
      { duration: 624, delay: delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  function blurIn(n, delay, dur, px, depth, op){
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/i.test(n.tagName) || n.matches('.eqg,.ptl')) return;
    if (hasBD(n)) { if ((depth || 0) < 4) [].forEach.call(n.children, function(c){ blurIn(c, delay, dur, px, (depth || 0) + 1, op); }); return; }
    n.animate([{ filter: 'blur(' + px + 'px)', opacity: op == null ? .2 : op }, { filter: 'blur(0)', opacity: 1 }],
      { duration: dur, delay: delay, easing: op == null ? EASE : 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' });
  }
  function show(e, delay){
    e.animate([
      { opacity: 0, translate: '0 26px', scale: '.965' },
      { opacity: 1, translate: '0 0', scale: '1' }
    ], { duration: 850, delay: delay, easing: EASE, fill: 'backwards' });
    e.style.visibility = '';
    if (!BD) backdrops();
    [].forEach.call(e.children, function(c){ blurIn(c, delay + 60, 900, 12, 1); });
    setTimeout(function(){
      if (window.eqCountScan) window.eqCountScan(e);
      if (window.eqGlow) window.eqGlow(e);
    }, delay + 120);
  }
  function flush(){
    qt = 0;
    queue.sort(function(a, b){
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (Math.round(ra.top / 40) - Math.round(rb.top / 40)) || (ra.left - rb.left);
    });
    var base = (performance.now() - t0 < 600) ? 180 : 0;   /* first wave waits for the head */
    queue.forEach(function(e, i){ show(e, base + Math.min(i, 14) * 90); });
    queue = [];
  }
  function collect(){
    var list = [];
    content().querySelectorAll('div,section,article,li,a,button').forEach(function(e){
      if (seen.has(e)) return;
      if (isBox(e)) list.push(e);
    });
    /* keep the outermost boxes and their direct box children, not every nested pill */
    list = list.filter(function(e){
      var p = e.parentElement, depth = 0;
      while (p) { if (list.indexOf(p) > -1) depth++; p = p.parentElement; }
      return depth <= 1;
    });
    list.forEach(function(e){ seen.add(e); hide(e); io.observe(e); });
    return list.length;
  }
  function start(){
    t0 = performance.now();
    io = new IntersectionObserver(function(es){
      es.forEach(function(x){
        if (!x.isIntersecting) return;
        io.unobserve(x.target); queue.push(x.target);
      });
      if (queue.length && !qt) qt = requestAnimationFrame(flush);
    }, { rootMargin: '0px', threshold: 0.05 });
    var h = head();
    if (h) h.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }],
      { duration: 900, easing: EASE, fill: 'backwards' });
    var tries = 0;
    (function boot(){
      root.classList.remove('eqfx-boot');   /* same frame as collect, so nothing flashes */
      var n = collect();
      if (!n && tries++ < 20) { root.classList.add('eqfx-boot'); return setTimeout(boot, 60); }
      setTimeout(collect, 700);   /* content that renders a little later */
    })();
  }

  var act = 0, pend = [], pt = 0;
  var NO = 'header,.eqtb,.eqtb-drop,.drw,.dim,.eqt,.toast,.eqnp,.eqac,.eqac-dim,#oStage,.o-stage';
  function mark(ev){ var t = ev.target; if (t && t.closest && !t.closest(NO)) act = performance.now(); }
  document.addEventListener('click', mark, true);
  document.addEventListener('input', mark, true);
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Enter' || ev.key === ' ') mark(ev); }, true);
  function sweep(){
    pt = 0; backdrops();
    var tops = pend.filter(function(n){ return n.isConnected && !pend.some(function(p){ return p !== n && p.contains(n); }); });
    pend = [];
    tops.sort(function(a, b){ return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    /* reference (glassy-dashboard g-item-in): each new row comes in from
       opacity 0, scale 1.08, blur 6px over 624ms, cubic-bezier(.16,1,.3,1),
       45ms after the row before it */
    tops.forEach(function(n, j){ swapIn(n, Math.min(j, 14) * 45, 0); });
  }
  function watch(){ new MutationObserver(function(ms){
    if (performance.now() - act > 800) return;
    ms.forEach(function(m){ m.addedNodes.forEach(function(n){
      if (n.nodeType !== 1 || n.matches('.eqg,.ptl,style,script') || n.closest(NO)) return;
      pend.push(n);
    }); });
    if (pend.length && !pt) pt = requestAnimationFrame(sweep);
  }).observe(document.body, { childList: true, subtree: true }); }

  function boot(){ start(); watch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
