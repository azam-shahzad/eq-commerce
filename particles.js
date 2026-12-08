/* Glowing particles that drift inside the Overview chart bars:
   - revenue bars (#ovx .m > i) and velocity bars (#ovx .pl > .col) rise bottom to top
   - horizontal bars (#ovx .t > i) flow left to right
   Bars keep their size and value; particles stay inside each bar. */
(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css =
    '.ptl{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}' +
    '.ptl b{position:absolute;border-radius:50%;opacity:0;will-change:transform,opacity}' +
    '.ptl.v b{bottom:-4px;animation:ptUp var(--t) linear var(--w) infinite}' +
    '.ptl.h b{left:-4px;animation:ptRt var(--t) linear var(--w) infinite}' +
    '@keyframes ptUp{0%{transform:translate(0,0);opacity:0}12%{opacity:var(--o)}80%{opacity:var(--o)}100%{transform:translate(var(--x),calc(-1 * var(--d)));opacity:0}}' +
    '@keyframes ptRt{0%{transform:translate(0,0);opacity:0}12%{opacity:var(--o)}80%{opacity:var(--o)}100%{transform:translate(var(--d),var(--x));opacity:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var SEL = [['#ovx .m > i','v'],['#ovx .pl > .col','v'],['.orb-vc > .col','v'],['#ovx .t > i','h'],['.orb-mq > i','h']];
  function tone(el){
    var m = (getComputedStyle(el).backgroundImage.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/) || [])[0];
    if (!m) return '#8FE6C3';
    var c = m.match(/srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
    if (c) return 'rgb(' + [c[1],c[2],c[3]].map(function(v){ return Math.round(v*255); }).join(',') + ')';
    var n = m.match(/[\d.]+/g); return 'rgb(' + n[0] + ',' + n[1] + ',' + n[2] + ')';
  }
  function fill(bar, dir){
    if (bar.querySelector(':scope > .ptl')) return;
    var r = bar.getBoundingClientRect(), len = dir === 'v' ? r.height : r.width, wid = dir === 'v' ? r.width : r.height;
    if (len < 18 || wid < 4) return;
    if (getComputedStyle(bar).position === 'static') bar.style.position = 'relative';
    var col = tone(bar), box = document.createElement('span');
    box.className = 'ptl ' + dir; box.setAttribute('aria-hidden', 'true');
    var n = Math.max(4, Math.min(dir === 'v' ? 18 : 14, Math.round(len * wid / (dir === 'v' ? 700 : 1000))));
    for (var i = 0; i < n; i++){
      var p = document.createElement('b'), s = 1.8 + Math.random() * 2.2, t = (dir === 'v' ? 2.2 : 2.6) + Math.random() * 2.2;
      p.style.width = p.style.height = s.toFixed(1) + 'px';
      p.style[dir === 'v' ? 'left' : 'top'] = (10 + Math.random() * 80).toFixed(0) + '%';
      p.style.background = 'color-mix(in srgb,' + col + ' 45%,#fff)';
      p.style.boxShadow = '0 0 5px ' + col + ',0 0 11px ' + col;
      p.style.setProperty('--d', (len + 8).toFixed(0) + 'px');
      p.style.setProperty('--x', ((Math.random() - .5) * wid * .35).toFixed(1) + 'px');
      p.style.setProperty('--o', (.55 + Math.random() * .45).toFixed(2));
      p.style.setProperty('--t', t.toFixed(2) + 's');
      p.style.setProperty('--w', (-Math.random() * t).toFixed(2) + 's');   /* spread out from the start */
      box.appendChild(p);
    }
    bar.appendChild(box);
  }
  var timer = 0;
  function scan(){
    clearTimeout(timer);
    timer = setTimeout(function(){   /* wait for the bars to finish growing */
      SEL.forEach(function(s){ document.querySelectorAll(s[0]).forEach(function(b){ fill(b, s[1]); }); });
    }, 1150);
  }
  function start(){
    scan();
    new MutationObserver(function(ms){
      for (var i = 0; i < ms.length; i++){
        var a = ms[i].addedNodes;
        for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1 && !(a[j].classList && a[j].classList.contains('ptl'))) { scan(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
