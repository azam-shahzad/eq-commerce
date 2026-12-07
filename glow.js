/* One-time glow line that runs around each box on page load, then fades out. */
(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = '@property --eqg-a{syntax:"<angle>";inherits:false;initial-value:0deg}'+
  '.eqg{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:5;padding:1.5px;'+
  'background:conic-gradient(from var(--eqg-a),transparent 0deg,transparent 250deg,rgba(91,227,138,.15) 290deg,#7CF0A6 350deg,transparent 360deg);'+
  '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);'+
  'animation:eqg-run 2.2s cubic-bezier(.45,.1,.35,1) forwards}'+
  '.eqg.eqg-b{padding:3px;filter:blur(5px);opacity:.9}'+
  '@keyframes eqg-run{0%{--eqg-a:0deg;opacity:0}8%{opacity:1}80%{opacity:1}100%{--eqg-a:360deg;opacity:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var SEL = '.glass, #ovx .card, #ovx .tile';
  function one(el, i){
    if (el.dataset.eqg || el.closest('.drw')) return;
    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    el.dataset.eqg = '1';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    ['eqg eqg-b','eqg'].forEach(function(c){
      var s = document.createElement('span'); s.className = c; s.setAttribute('aria-hidden','true');
      s.style.animationDelay = (i||0) + 's'; el.appendChild(s);
      s.addEventListener('animationend', function(){ s.remove(); });
    });
  }
  /* page motion (pagefx.js) calls this as each box appears */
  window.eqGlow = function(el){ if (el.matches && el.matches(SEL)) one(el, 0); };
  function run(){
    document.querySelectorAll(SEL).forEach(function(el, i){
      if (el.dataset.eqg || el.closest('.drw')) return;
      var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      el.dataset.eqg = '1';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      var d = (Math.min(i, 12) * 0.06) + 's';
      ['eqg eqg-b','eqg'].forEach(function(c){
        var s = document.createElement('span'); s.className = c; s.setAttribute('aria-hidden','true');
        s.style.animationDelay = d; el.appendChild(s);
        s.addEventListener('animationend', function(){ s.remove(); });
      });
    });
  }
  function start(){ if (window.EQFX) return; run(); setTimeout(run, 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
