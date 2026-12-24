/* The pictures of the driver's and the depot's forms. The picture itself is kept in this browser (IndexedDB 'eqPhotos'),
   made smaller first; the form only keeps a reference: 'pic:<id>:<file name>'. An answer without 'pic:' is a photo from
   before this was built, or a sample: there is no picture to show.
   Every hand-in keeps the photos of what is wrong as pics: [{l: what it shows, p: [references]}], so that the depot, Sales, the
   workshop and the return can show them. There is no server, so another device cannot see them. */
window.eqPhoto=(function(){
var MAX=1280,DB=null,url={};
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function id(v){var m=/^pic:([a-z0-9]+):/.exec(v||'');return m?m[1]:''}
function name(v){return id(v)?v.slice(id(v).length+5):String(v||'')}
function db(){return DB||(DB=new Promise(function(ok,no){var r=indexedDB.open('eqPhotos',1);r.onupgradeneeded=function(){r.result.createObjectStore('p')};r.onsuccess=function(){ok(r.result)};r.onerror=r.onblocked=function(){DB=null;no(r.error)}}))}
function run(mode,fn){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction('p',mode),r=fn(t.objectStore('p'));t.oncomplete=function(){ok(r&&r.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
/* the address of a picture, or '' when it is not on this device */
function src(k){if(url[k])return Promise.resolve(url[k]);return run('readonly',function(s){return s.get(k)}).then(function(b){return b?url[k]=url[k]||URL.createObjectURL(b):''},function(){return''})}
/* drawing it again on a canvas makes it smaller and drops what the camera wrote in the file, such as the place */
function small(f){return new Promise(function(ok,no){var u=URL.createObjectURL(f),im=new Image();im.onerror=function(){URL.revokeObjectURL(u);no()};
 im.onload=function(){var z=Math.min(1,MAX/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas'),x;c.width=Math.max(1,Math.round(im.naturalWidth*z));c.height=Math.max(1,Math.round(im.naturalHeight*z));x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):no()},'image/jpeg',.8)};im.src=u})}
/* files in, references out in the same order; '' = the file is not a picture this browser can open */
function add(files){var out=[],lost=0,bad=0;return[].reduce.call(files,function(p,f){return p.then(function(){return small(f).then(function(b){var k=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  return run('readwrite',function(s){s.put(b,k)}).then(function(){url[k]=URL.createObjectURL(b);out.push('pic:'+k+':'+(f.name||'photo'))},function(){lost++;out.push(f.name||'photo')})},function(){bad++;out.push('')})})},Promise.resolve())
 .then(function(){var T=window.eqToast||function(){};if(bad)T({type:'error',title:bad===1?'One photo could not be opened':bad+' photos could not be opened',msg:'Choose a JPG, PNG or WebP image.'});
  if(lost)T({type:'warning',title:'The picture is not kept on this device',msg:'The form is marked as answered, but others cannot open the photo.'});return out})}
/* <eq-pic pic="id">what to read until the picture is there, or when it is not on this device</eq-pic> */
customElements.define('eq-pic',class extends HTMLElement{connectedCallback(){var e=this,k=e.getAttribute('pic');if(!k||e.done)return;function put(u){if(!u){e.classList.add('none');return}e.done=1;var i=new Image();i.alt='';i.decoding='sync';i.src=u;e.append(i)}url[k]?put(url[k]):src(k).then(put)}});
/* a photo is ready a moment after it was picked: draw the form again without moving the cursor of someone who is typing */
function redraw(paint){var a=document.activeElement,k=a&&a.dataset&&a.dataset.in,s,e;try{s=a.selectionStart;e=a.selectionEnd}catch(x){}paint();var b=k&&document.querySelector('[data-in="'+k+'"]');if(b&&s!=null){b.focus({preventScroll:true});try{b.setSelectionRange(s,e)}catch(x){}}}
function pic(v,rest){return id(v)?'<eq-pic pic="'+id(v)+'">'+rest+'</eq-pic>':rest}
function view(v,cap){return' data-pv="'+id(v)+'" data-cap="'+esc(cap)+'"'}
function thumb(v,cap){return'<button type="button" class="eqp-t"'+view(v,cap)+' aria-label="Open the photo: '+esc(cap)+'">'+pic(v,'Not on this device')+'</button>'}
function row(ps,cap){ps=(ps||[]).filter(id);return ps.length?'<div class="eqp-r">'+ps.map(function(v,i){return thumb(v,cap+(ps.length>1?', photo '+(i+1)+' of '+ps.length:''))}).join('')+'</div>':''}
/* photos with a heading; G: [[who, pics]] */
function panel(G,title){var n=0,h=G.map(function(g){return(g[1]||[]).map(function(x){var r=row(x.p,x.l);if(!r)return'';n+=x.p.filter(id).length;return'<div class="eqp-g"><b>'+esc(x.l)+'</b><span>'+esc(g[0])+'</span>'+r+'</div>'}).join('')}).join('');return n?'<div class="eqp"><div class="eqp-h">'+esc(title)+' · '+n+'</div>'+h+'</div>':''}
/* what is wrong with a bus of the 25-step flow: lg = projects.NOT119.lg */
function wrong(lg,noDefs){var V=lg&&lg.del||{},R=noDefs?[]:V.defs||[];return[['Driver, Form 1 at pickup',lg&&lg.f1&&lg.f1.pics],['Driver, Form 2 at arrival',lg&&lg.f2&&lg.f2.pics],['Depot, Accept custody',V.cust&&V.cust.pics],['Depot, defect register',R.map(function(d){return{l:d.where+(d.see?': '+d.see:''),p:d.ph}})],['Depot sheet',V.sheet&&V.sheet.pics]]}
/* the full-size view */
var D=null;
function open(k,cap,again){return src(k).then(function(u){if(!u){if(again)again();else if(window.eqToast)eqToast({type:'info',title:'This photo is not on this device',msg:'Photos stay in the browser where they were added.'});return}
 if(!D){D=document.createElement('dialog');D.className='eqp-d';document.body.append(D);D.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('button');if(b&&'again'in b.dataset){var f=D.again;D.close();f()}else if(b||e.target===D||e.target.className==='im')D.close()})}
 D.again=again;D.setAttribute('aria-label',cap);D.innerHTML='<header><b>'+esc(cap)+'</b>'+(again?'<button type="button" data-again>Replace photo</button>':'')+'<button type="button" autofocus>Close</button></header><div class="im"><img alt="'+esc(cap)+'" src="'+u+'"></div>';if(!D.open)D.showModal()})}
/* the panel under the photo must not react to Esc or Tab */
addEventListener('keydown',function(e){if(D&&D.open)e.stopPropagation()},true);
document.addEventListener('click',function(e){var t=e.target.closest('[data-pv]');if(t&&t.dataset.pv)open(t.dataset.pv,t.dataset.cap)});
/* pictures that no form points to any more go away after an hour */
setTimeout(function(){run('readonly',function(s){return s.getAllKeys()}).then(function(K){var all='',i;for(i=0;i<localStorage.length;i++)all+=localStorage.getItem(localStorage.key(i));K=K.filter(function(k){return all.indexOf('pic:'+k+':')<0&&Date.now()-parseInt(k.slice(0,-6),36)>36e5});if(K.length)return run('readwrite',function(s){K.forEach(function(k){s.delete(k)})})}).catch(function(){})},4000);
return{add:add,redraw:redraw,id:id,name:name,pic:pic,view:view,row:row,panel:panel,wrong:wrong,open:open}})();
