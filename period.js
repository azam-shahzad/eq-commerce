/* The period filter: 7 days, 30 days and Custom. Custom opens a popover with three tabs, Days, Months and Years.
   eqPick is the popover itself (also used by the Overview, which keeps its own open/close code). A choice is {m,a,b}:
   m is 'd', 'm' or 'y'; a and b are the first and last unit: a day number (days since 1970), year * 12 + month, or a year.
   cfg = {now: day number of today, max: last day that can be picked, y0: first year (1990), q: [[a,b],[a,b]] month shortcuts}
   eqPop(group, button, cfg, get, set) puts the popover under a filter group.
   const P = eqPeriod({set(){...}}) takes over the page's .ap-pf group and calls set() after every change.
   P.inP(date) tells if a date is in the period, P.tx() is "2026-09-25 to today", P.wide() takes the last 90 days without calling set().
   A [data-per30] button anywhere on the page returns to the last 30 days. */
window.eqPick=(function(){
const MAB=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MFU=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dn=(y,m,d)=>Date.UTC(y,m,d)/864e5,dt=n=>new Date(n*864e5),dayOf=d=>dn(d.getFullYear(),d.getMonth(),d.getDate());
const st=(m,u)=>m==='d'?u:m==='m'?dn(Math.floor(u/12),u%12,1):dn(u,0,1),en=(m,u)=>m==='d'?u:m==='m'?dn(Math.floor(u/12),u%12+1,0):dn(u,11,31);
const of=(m,n)=>{const d=dt(n);return m==='d'?n:m==='m'?d.getUTCFullYear()*12+d.getUTCMonth():d.getUTCFullYear()};
const conf=c=>Object.assign({max:c.now,y0:1990},c);
/* the first and last day of a choice */
const range=(p,c)=>[st(p.m,p.a),Math.min(en(p.m,p.b),conf(c).max)];
const D=(n,y)=>{const d=dt(n);return d.getUTCDate()+' '+MAB[d.getUTCMonth()]+(y?' '+d.getUTCFullYear():'')},mY=i=>MAB[i%12]+' '+Math.floor(i/12);
/* "7 – 24 Dec", "Oct – Dec", "2025"; an earlier year reads '25. full: always with the year, "7 – 24 Dec 2026" */
function label(p,c,full){const a=p.a,b=p.b;if(p.m==='y')return a===b?String(a):a+' – '+b;
  const Y=of('y',c.now),ya=of('y',st(p.m,a)),yb=of('y',st(p.m,b)),y=v=>full?' '+v:v===Y?'':" '"+String(v).slice(2),q=u=>p.m==='d'?D(u):MAB[u%12];
  if(a===b)return q(a)+y(ya);
  if(ya!==yb)return q(a)+(y(ya)||' '+ya)+' – '+q(b)+(y(yb)||' '+yb);
  return (p.m==='d'&&of('m',a)===of('m',b)?dt(a).getUTCDate():q(a))+' – '+q(b)+y(yb)}
const count=p=>{const n=p.b-p.a+1,w={d:'day',m:'month',y:'year'}[p.m];return p.m==='y'&&n===1?String(p.a):n+' '+w+(n===1?'':'s')};
/* the choice shown when the popover opens */
function open(p,c){c=conf(c);const d=p?{m:p.m,a:p.a,b:p.b}:{m:'d',a:c.max>c.now?c.now:c.now-29,b:c.max>c.now?c.now+29:c.now};d.st=0;d.v=of('m',Math.min(en(d.m,d.b),c.max));return d}
const Z='\u200b',sv='fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"',ic=(s,p)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 '+s+' '+s+'" '+sv+'><path d="'+p+'"/></svg>';
/* always the same elements, so an open popover is patched in place: pagefx.js stages every node added after a click */
function html(d,c){c=conf(c);const mx=of('m',c.max),yx=of('y',c.max),vy=Math.floor(d.v/12),vm=d.v%12,dec=vy-vy%10,YS=Array.from({length:10},(_,k)=>dec+k),yo=y=>y<c.y0||y>yx,mo=d.m==='m',
   cell=(u,t,l,off)=>{const e=u===d.a||u===d.b,k=e?'sel':u>d.a&&u<d.b?'in':'';return '<button type="button"'+(k?' class="'+k+'"':'')+' data-pfu="'+u+'" aria-pressed="'+(u>=d.a&&u<=d.b)+'" aria-label="'+l+(off?', no data yet':'')+'"'+(off?' disabled':'')+'>'+t+Z+'</button>'};
  const L1='M8.5 3.5L5 7l3.5 3.5',R1='M5.5 3.5L9 7l-3.5 3.5',L2='M6.8 3.5L3.3 7l3.5 3.5M10.7 3.5L7.2 7l3.5 3.5',R2='M7.2 3.5L10.7 7l-3.5 3.5M3.3 3.5L6.8 7l-3.5 3.5';
  const ar=(k,l,p,off)=>'<button type="button" class="pfp-x pfp-y" data-pfv="'+k+'" aria-label="'+l+'"'+(off?' disabled':'')+'>'+ic(14,p)+'</button>';
  const nav=(lo,hi)=>'<div class="pfp-n"><span>'+ar(-12,'Previous year',L2,lo)+ar(-1,'Previous month',L1,lo)+'</span><b aria-live="polite">'+MFU[vm]+' '+vy+Z+'</b><span>'+ar(1,'Next month',R1,hi)+ar(12,'Next year',R2,hi)+'</span></div>';
  /* ten years at a time, back to y0; the chosen year moves along, so the months below always belong to a year you can see */
  const navY=()=>'<div class="pfp-n">'+ar(-120,'Previous ten years',L1,dec<=c.y0-c.y0%10)+'<b aria-live="polite">'+dec+' – '+(dec+9)+Z+'</b>'+ar(120,'Next ten years',R1,dec>=yx-yx%10)+'</div>';
  const f=st('m',d.v),nD=dt(en('m',d.v)).getUTCDate(),w0=(dt(f).getUTCDay()+6)%7+1,q=c.q||[[of('m',c.now)-of('m',c.now)%3-3,of('m',c.now)-of('m',c.now)%3-1],[of('y',c.now)*12,of('m',c.now),'Year to date']];
  const A=st(d.m,d.a),B=Math.min(en(d.m,d.b),d.m==='d'?1e9:c.max);
  return '<div class="pfp-h"><div><b>Custom period</b><small>'+{d:'Pick a start and an end day',m:'Pick a year, then a start and an end month',y:'Pick one or more years'}[d.m]+'</small></div><button type="button" class="pfp-x" data-pfx aria-label="Close">'+ic(14,'M3.5 3.5l7 7M10.5 3.5l-7 7')+'</button></div>'+
  '<div class="pfp-t" role="group" aria-label="Pick by">'+[['d','Days'],['m','Months'],['y','Years']].map(t=>'<button type="button" data-pft="'+t[0]+'" aria-pressed="'+(d.m===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+
  '<div class="pfp-s"'+(d.m==='d'?'':' hidden')+'>'+nav(d.v<=c.y0*12,d.v>=mx)+'<div class="pfp-w" aria-hidden="true">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="pfp-d">'+
    Array.from({length:31},(_,k)=>{const u=f+k,h=cell(d.m==='d'?u:-1,k+1,D(u,1),u>c.max);return h.replace('<button','<button style="'+(k?'':'grid-column:'+w0)+'"'+(k<nD?'':' hidden')+(u===c.now?' aria-current="date"':''))}).join('')+'</div></div>'+
  '<div class="pfp-s"'+(mo?'':' hidden')+'>'+navY()+'<div class="pfp-m pfp-yr" role="group" aria-label="Year">'+YS.map(y=>'<button type="button"'+(y===vy?' class="sel"':'')+' data-pfw="'+y+'" aria-pressed="'+(y===vy)+'"'+(yo(y)?' disabled':'')+'>'+y+Z+'</button>').join('')+'</div><small class="pfp-l">MONTH</small><div class="pfp-m" role="group" aria-label="Month">'+MAB.map((m,k)=>cell(mo?vy*12+k:-1,m,m+' '+vy,vy*12+k>mx)).join('')+'</div></div>'+
  '<div class="pfp-s"'+(d.m==='y'?'':' hidden')+'>'+navY()+'<div class="pfp-m pfp-yr">'+YS.map(y=>cell(d.m==='y'?y:-1,y,y,yo(y))).join('')+'</div></div>'+
  '<div class="pfp-ft"><div><small>FROM</small><b>'+(d.m==='d'?D(A,1):mY(of('m',A)))+Z+'</b></div>'+ic(18,'M3 9h12M11 5l4 4-4 4')+'<div><small>TO</small><b>'+(d.m==='d'?D(B,1):mY(of('m',B)))+Z+'</b></div></div>'+
  '<div class="pfp-p"'+(mo?'':' hidden')+'>'+q.map(x=>'<button type="button" data-pfs="'+x[0]+','+x[1]+'">'+(x[2]||label({m:'m',a:x[0],b:x[1]},c))+'</button>').join('')+'</div>'+
  '<div class="pfp-a"><button type="button" class="pfp-c" data-pfx>Cancel</button><button type="button" class="pfp-ok" data-pfok><span>Apply · '+count(d)+Z+'</span>'+ic(16,'M3.5 8.5l3 3 6-7')+'</button></div>'}
/* one click in the popover: changes d and gives the selector to focus, or 'close' or 'apply' */
function click(t,d,c){c=conf(c);let x;
  if(t.closest('[data-pfx]'))return 'close';if(t.closest('[data-pfok]'))return 'apply';
  if(x=t.closest('[data-pft]')){const m=x.dataset.pft;if(m!==d.m){const A=st(d.m,d.a),B=Math.min(en(d.m,d.b),c.max);d.m=m;d.a=of(m,A);d.b=of(m,B);d.st=0;d.v=of('m',B)}return '[data-pft="'+m+'"]'}
  if(x=t.closest('[data-pfv]')){const k=+x.dataset.pfv,lo=c.y0*12,hi=of('m',c.max);d.v=Math.max(lo,Math.min(hi,d.v+k));const g=x=>Math.abs(k)===120?Math.floor(x/120):x;return '.pfp-s:not([hidden]) [data-pfv="'+(g(d.v)===g(k<0?lo:hi)?-k:k)+'"]'}
  if(x=t.closest('[data-pfw]')){const y=+x.dataset.pfw;d.v=Math.min(of('m',c.max),y*12+d.v%12);return '[data-pfw="'+y+'"]'}
  if(x=t.closest('[data-pfu]')){const u=+x.dataset.pfu;if(!d.st){d.a=d.b=u;d.st=1}else{if(u<d.a){d.b=d.a;d.a=u}else d.b=u;d.st=0}return '.pfp-s:not([hidden]) [data-pfu="'+u+'"]'}
  if(x=t.closest('[data-pfs]')){const v=x.dataset.pfs.split(',');d.a=+v[0];d.b=+v[1];d.st=0;d.v=d.b;return '[data-pfs="'+x.dataset.pfs+'"]'}
  return ''}
function morph(o,n){[...o.attributes].forEach(a=>n.hasAttribute(a.name)||o.removeAttribute(a.name));[...n.attributes].forEach(a=>{if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value)});kids(o,n)}
function kids(o,n){const a=o.childNodes,b=n.childNodes;if(a.length!==b.length||[...a].some((x,i)=>x.nodeName!==b[i].nodeName)){o.innerHTML=n.innerHTML;return}
  [...a].forEach((x,i)=>{if(x.nodeType===3){if(x.nodeValue!==b[i].nodeValue)x.nodeValue=b[i].nodeValue}else morph(x,b[i])})}
function draw(el,d,c,fs){const n=document.createElement('div');n.innerHTML=html(d,c);kids(el,n);const f=fs&&el.querySelector(fs);f&&f.focus({preventScroll:true})}
return{dn,dt,dayOf,st,en,of,range,label,count,open,html,click,draw}})();
window.eqPop=function(g,c,cfg,get,set){
let PO=null;const w=document.createElement('div');w.className='pfw';g.replaceWith(w);w.append(g);
/* the popover is built once, before any click */
w.insertAdjacentHTML('beforeend','<div class="pfp" role="dialog" aria-label="Custom period" hidden></div>');const el=w.lastChild,L=document.createElement('span');
L.textContent='Custom';c.lastChild.replaceWith(L);c.setAttribute('aria-haspopup','dialog');c.setAttribute('aria-expanded','false');eqPick.draw(el,eqPick.open(get(),cfg),cfg);
const close=back=>{if(!PO)return;PO=null;el.hidden=true;c.setAttribute('aria-expanded','false');if(back)c.focus({preventScroll:true})};
document.addEventListener('click',e=>{const t=e.target;
  if(c.contains(t)){if(PO)close(true);else{PO=eqPick.open(get(),cfg);el.hidden=false;c.setAttribute('aria-expanded','true');eqPick.draw(el,PO,cfg,'[data-pft="'+PO.m+'"]')}return}
  if(!PO)return;if(!el.contains(t)){close();return}
  const r=eqPick.click(t,PO,cfg);if(r==='close')close(true);else if(r==='apply'){const p={m:PO.m,a:PO.a,b:PO.b};close(true);set(p)}else if(r)eqPick.draw(el,PO,cfg,r)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&PO){e.preventDefault();close(true)}});
return{close,tx(t){L.textContent=t+'\u200b'/* countup.js leaves it alone */}}};
window.eqPeriod=function(opt){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],K=eqPick;
const MAB=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],NOW=new Date(),CFG={now:K.dayOf(NOW)};
const ago=n=>new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()-n),dTx=d=>d.getDate()+' '+MAB[d.getMonth()]+' '+d.getFullYear(),iso=d=>d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
const loc=n=>{const d=K.dt(n);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())};
const PER={r:'30d',c:null};
const perA=()=>PER.r==='custom'?loc(K.range(PER.c,CFG)[0]):ago(PER.r==='7d'?7:30);
const perB=()=>{const b=PER.r==='custom'&&K.range(PER.c,CFG)[1];return b&&b<CFG.now?loc(b):null};/* null = to today */
const inP=t=>{const d=new Date(t),b=perB();return d>=perA()&&(!b||d<new Date(b.getFullYear(),b.getMonth(),b.getDate()+1))};
const perTx=()=>iso(perA())+' to '+(perB()?iso(perB()):'today');
const pop=eqPop($('.ap-pf'),$('[data-apf="custom"]'),CFG,()=>PER.r==='custom'?PER.c:null,c=>perSet({r:'custom',c}));
function perUi(){$$('[data-apf]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.apf===PER.r)));pop.tx(PER.r==='custom'?K.label(PER.c,CFG):'Custom')}
function perSet(p){Object.assign(PER,p);perUi();opt.set()}
document.addEventListener('click',e=>{const t=e.target;
  if(t.closest('[data-per30]')){perSet({r:'30d'});const b=$('[data-apf="30d"]');b&&b.focus({preventScroll:true});return}
  const pf=t.closest('[data-apf]');if(pf&&pf.dataset.apf!=='custom'&&PER.r!==pf.dataset.apf)perSet({r:pf.dataset.apf})});
return Object.assign(PER,{ago,dTx,inP,tx:perTx,wide(){PER.r='custom';PER.c={m:'d',a:CFG.now-90,b:CFG.now};perUi()}})};
