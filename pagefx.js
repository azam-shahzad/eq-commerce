/* Page motion, shared by every page:
   - opening: page head rises in, then boxes appear one by one
   - scroll: boxes further down appear as they come into view
   - leaving: content fades away before the next page opens */
(function(){
  if (window.EQFX) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;
  window.EQFX = 1;
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var root = document.documentElement;
  root.classList.add('eqfx-boot');
  var st = document.createElement('style');
  st.textContent = '.eqfx-boot .wrap>:not(header),.eqfx-boot #ovx{opacity:0}' +
    '.eqfx-leave .eqtb-drop{display:none!important}';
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

  function hide(e){ e.style.opacity = '0'; }
  function show(e, delay){
    e.animate([
      { opacity: 0, translate: '0 26px', scale: '.965', filter: 'blur(8px)' },
      { opacity: 1, translate: '0 0', scale: '1', filter: 'blur(0)' }
    ], { duration: 850, delay: delay, easing: EASE, fill: 'backwards' });
    e.style.opacity = '';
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
      var n = collect();
      if ((!n && tries++ < 20)) return setTimeout(boot, 60);
      root.classList.remove('eqfx-boot');
      setTimeout(collect, 700);   /* content that renders a little later */
    })();
  }

  /* leaving: fade the page content, then go */
  function leave(href){
    if (root.classList.contains('eqfx-leave')) return;
    root.classList.add('eqfx-leave');
    var items = [], c = content(), h = head() || document.querySelector('.intro');
    if (h) items.push(h);
    c.querySelectorAll('*').forEach(function(e){ if (seen.has(e)) {
      var r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) items.push(e); } });
    items = items.filter(function(e){ return !items.some(function(p){ return p !== e && p.contains(e); }); });
    items.forEach(function(e, i){
      e.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' },
                 { opacity: 0, translate: '0 -14px', filter: 'blur(6px)' }],
        { duration: 260, delay: Math.min(i, 8) * 22, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    });
    setTimeout(function(){ location.href = href; }, 300 + Math.min(items.length, 8) * 22);
  }
  document.addEventListener('click', function(ev){
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.hash) return;
    ev.preventDefault(); leave(u.href);
  });
  /* coming back with the browser Back button: show the page again */
  addEventListener('pageshow', function(e){
    if (!e.persisted) return;
    root.classList.remove('eqfx-leave');
    document.getAnimations && document.getAnimations().forEach(function(a){ if (a.effect && a.effect.getComputedTiming().fill === 'forwards') a.cancel(); });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
