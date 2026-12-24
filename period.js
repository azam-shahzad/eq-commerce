/* The header period filter: Last 7, 30 and 90 days, and Custom with a popover of whole months (as on the Overview).
   const P = eqPeriod({set(){...}}) takes over the page's .ap-pf group and calls set() after every change.
   P.inP(date) tells if a date is in the period, P.tx() is "2026-09-25 to today", P.reset() goes back to 90 days without calling set().
   A [data-per90] button anywhere on the page returns to the last 90 days. */
window.eqPeriod=function(opt){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* months count as year * 12 + month */
const MAB=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],NOW=new Date(),NM=NOW.getFullYear()*12+NOW.getMonth();
const ago=n=>new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()-n),dTx=d=>d.getDate()+' '+MAB[d.getMonth()]+' '+d.getFullYear(),iso=d=>d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
const PER={r:'12w',a:NM-2,b:NM};
const perA=()=>PER.r==='custom'?new Date(Math.floor(PER.a/12),PER.a%12,1):ago({'7d':7,'30d':30}[PER.r]||90);
const perB=()=>PER.r==='custom'&&PER.b<NM?new Date(Math.floor(PER.b/12),PER.b%12+1,0):null;/* null = to today */
const inP=t=>{const d=new Date(t),b=perB();return d>=perA()&&(!b||d<new Date(b.getFullYear(),b.getMonth(),b.getDate()+1))};
const perTx=()=>iso(perA())+' to '+(perB()?iso(perB()):'today');
/* the period filter; the Custom period popover works as on the Overview (whole months) */
let PO=null;const PY0=2022,mY=i=>MAB[i%12]+' '+Math.floor(i/12);
function pfMo(a,b){const y=i=>Math.floor(i/12),q=i=>MAB[i%12]+(y(a)===y(b)&&y(b)===NOW.getFullYear()?'':" '"+String(y(i)).slice(2));return a===b?q(a):y(a)===y(b)?MAB[a%12]+' – '+q(b):q(a)+' – '+q(b)}
function perUi(){$$('[data-apf]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.apf===PER.r)));$('#pfL').textContent=PER.r==='custom'?pfMo(PER.a,PER.b):'Custom'}
function perSet(p){Object.assign(PER,p);perUi();opt.set()}
function pfPop(){const d=PO,n=d.b-d.a+1,y=d.y,Y=NOW.getFullYear(),sv='fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"',ic=(s,p)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 '+s+' '+s+'" '+sv+'><path d="'+p+'"/></svg>';
  const q=NM-NM%3-3;/* the last full quarter */
  return '<div class="pfp-h"><div><b>Custom period</b><small>Pick a start and an end month</small></div><button type="button" class="pfp-x" data-pfx aria-label="Close">'+ic(14,'M3.5 3.5l7 7M10.5 3.5l-7 7')+'</button></div>'+
  '<div class="pfp-r"><button type="button" class="pfp-x pfp-y" data-pfy="-1" aria-label="Previous year, '+(y-1)+'"'+(y<=PY0?' disabled':'')+'>'+ic(14,'M8.5 3.5L5 7l3.5 3.5')+'</button><span>JAN '+y+'\u200b</span><i></i><span>DEC '+y+'\u200b</span><button type="button" class="pfp-x pfp-y" data-pfy="1" aria-label="Next year, '+(y+1)+'"'+(y>=Y?' disabled':'')+'>'+ic(14,'M5.5 3.5L9 7l-3.5 3.5')+'</button></div>'+
  '<div class="pfp-m">'+MAB.map((m,k)=>{const i=y*12+k,e=i===d.a||i===d.b,c=e?'sel':i>d.a&&i<d.b?'in':'',x=i>NM;return '<button type="button" class="'+c+'" data-pfm="'+i+'" aria-pressed="'+e+'" aria-label="'+mY(i)+(x?', no data yet':'')+'"'+(x?' disabled':'')+'>'+m+(k?'':"<sup>'"+String(y).slice(2)+'\u200b</sup>')+'</button>'}).join('')+'</div>'+
  '<div class="pfp-ft"><div><small>FROM</small><b>'+mY(d.a)+'\u200b</b></div>'+ic(18,'M3 9h12M11 5l4 4-4 4')+'<div><small>TO</small><b>'+mY(d.b)+'\u200b</b></div></div>'+
  '<div class="pfp-p"><button type="button" data-pfs="'+q+','+(q+2)+'">'+pfMo(q,q+2)+'</button><button type="button" data-pfs="'+(Y*12)+','+NM+'">Year to date</button></div>'+
  '<div class="pfp-a"><button type="button" class="pfp-c" data-pfx>Cancel</button><button type="button" class="pfp-ok" data-pfok><span>Apply · '+n+(n===1?' month':' months')+'\u200b</span>'+ic(16,'M3.5 8.5l3 3 6-7')+'</button></div>'}
/* pagefx.js stages every node added after a click, so an open popover is patched in place */
function pfMorph(o,n){[...o.attributes].forEach(a=>n.hasAttribute(a.name)||o.removeAttribute(a.name));[...n.attributes].forEach(a=>{if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value)});pfKids(o,n)}
function pfKids(o,n){const a=o.childNodes,b=n.childNodes;if(a.length!==b.length||[...a].some((x,i)=>x.nodeName!==b[i].nodeName)){o.innerHTML=n.innerHTML;return}
  [...a].forEach((x,i)=>{if(x.nodeType===3){if(x.nodeValue!==b[i].nodeValue)x.nodeValue=b[i].nodeValue}else pfMorph(x,b[i])})}
function pfDraw(fs){const n=document.createElement('div');n.innerHTML=pfPop();pfKids($('#pfp'),n);const f=fs&&$('#pfp '+fs);f&&f.focus({preventScroll:true})}
function pfOpen(){PO={a:PER.a,b:PER.b,st:0,y:Math.floor(PER.b/12)};$('#pfp').hidden=false;$('[data-apf="custom"]').setAttribute('aria-expanded','true');pfDraw('[data-pfm="'+PO.a+'"]')}
function pfClose(back){if(!PO)return;PO=null;$('#pfp').hidden=true;const c=$('[data-apf="custom"]');c.setAttribute('aria-expanded','false');if(back)c.focus({preventScroll:true})}
/* the popover is built once, before any click */
{const g=$('.ap-pf'),w=document.createElement('div'),c=g.querySelector('[data-apf="custom"]');w.className='pfw';g.replaceWith(w);w.append(g);
  w.insertAdjacentHTML('beforeend','<div class="pfp" id="pfp" role="dialog" aria-label="Custom period" hidden></div>');
  c.lastChild.replaceWith(Object.assign(document.createElement('span'),{id:'pfL',textContent:'Custom'}));c.setAttribute('aria-haspopup','dialog');c.setAttribute('aria-expanded','false')}
PO={a:PER.a,b:PER.b,st:0,y:Math.floor(PER.b/12)};pfDraw();PO=null;
document.addEventListener('click',e=>{const t=e.target;
  if(t.closest('[data-per90]')){perSet({r:'12w'});const b=$('[data-apf="12w"]');b&&b.focus({preventScroll:true});return}
  const pf=t.closest('[data-apf]');if(pf){const k=pf.dataset.apf;if(k==='custom'){PO?pfClose(true):pfOpen()}else{pfClose();if(PER.r!==k)perSet({r:k})}return}
  if(PO&&!t.closest('#pfp'))pfClose();
  if(!PO)return;let x;
  if(x=t.closest('[data-pfy]')){const d=+x.dataset.pfy;PO.y+=d;pfDraw('[data-pfy="'+(PO.y>PY0&&PO.y<NOW.getFullYear()?d:-d)+'"]');return}
  if(x=t.closest('[data-pfm]')){const i=+x.dataset.pfm;if(!PO.st){PO.a=PO.b=i;PO.st=1}else{if(i<PO.a){PO.b=PO.a;PO.a=i}else PO.b=i;PO.st=0}pfDraw('[data-pfm="'+i+'"]');return}
  if(x=t.closest('[data-pfs]')){const v=x.dataset.pfs.split(',');PO.a=+v[0];PO.b=+v[1];PO.st=0;PO.y=Math.floor(PO.b/12);pfDraw('[data-pfs="'+x.dataset.pfs+'"]');return}
  if(t.closest('[data-pfx]')){pfClose(true);return}
  if(t.closest('[data-pfok]')){const p={r:'custom',a:PO.a,b:PO.b};pfClose(true);perSet(p)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&PO){e.preventDefault();pfClose(true)}});
return Object.assign(PER,{ago,dTx,inP,tx:perTx,reset(){PER.r='12w';perUi()}})};
