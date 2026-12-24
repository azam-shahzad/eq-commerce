/* The depot manager's forms on depot.html: Accept custody (5 steps), Record a defect, the Depot sheet (9 steps) and Hand over to Sales.
   NOT119 lives in the shared 25-step flow (localStorage 'eqFlow'): everything is kept in projects.NOT119.lg.del
   (cust, defs, sheet, sales; dd holds the drafts). The other buses are kept in localStorage 'eqDep'; buses that the driver
   delivers with Form 2 come from 'eqDrv'. What the driver answered in Form 1 and Form 2 is shown next to the depot's own reading.
   Needs driverforms.css for the shared form panel. depot.html draws the queue and calls eqDepot.open(reg, form). */
window.eqDepot=(function(){
var root=document.querySelector('#app');
/* on a phone the page is not scaled down (see depotforms.css) */
document.documentElement.classList.add('dv-z');
var FK='eqFlow',DK='eqDep',RK='eqDrv',REG='NOT119';
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stamp(){var d=new Date();return d.getDate()+' '+MN[d.getMonth()]+', '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function when(s){var p=String(s).split(', ');return p[0]===stamp().split(', ')[0]?'today at '+p[1]:p[0]+' at '+p[1]}
function num(v){return +String(v||'').replace(/[^\d.,]/g,'').replace(',','.')}
function int(v){return +String(v||'').replace(/[^\d]/g,'')}
function km(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')}
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch(e){return{}}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function toast(o){if(window.eqToast)eqToast(o)}
function pl(n,w){return n+' '+w+(n===1?'':'s')}
function svg(p,s,w){return'<svg width="'+(s||14)+'" height="'+(s||14)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={ck:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',14,2.4),cam:svg('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',18,1.8),find:svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',15),x:svg('<path d="M6 6l12 12M18 6L6 18"/>',15)};

/* ---------- the forms: every line, in Figma order ---------- */
function L(k,l,o){return Object.assign({k:k,l:l},o||{})}
function many(k,a){return a.map(function(x){return typeof x==='string'?L(k,x):L(k,x[0],x[1])})}
var FIT={fit:'Fitted on this bus?'},HF=' what the bus has fitted. Answer “Fitted on this bus?” first, and choose No if it does not have it.';
/* d: the line in Form 1 or Form 2 that the driver answered for the same part */
function dr(f,id,o){return Object.assign({d:[f,id]},o||{})}
var EXT=['Front, whole bus in frame','Rear, whole bus in frame','Driver side, full length','Passenger side, full length','Front-left corner (45°)','Front-right corner (45°)','Rear-left corner (45°)','Rear-right corner (45°)'];
var F={cu:{t:'Accept custody',p:'It records what arrived. It decides nothing.',steps:[
 {n:'Outside photos',cap:'Outside photos',cmp:1,L:EXT.map(function(x,i){return L('m',x,{d:[1,'s8_'+i]})})},
 {n:'Windscreen and plates',cap:'Windscreen and plates',cmp:1,L:[L('m','Windscreen, full view from outside',{d:[1,'s8_8']}),L('m','Front number plate',{d:[1,'s8_10']}),L('m','Rear number plate',{d:[1,'s8_11']})]},
 {n:'Four checks',cap:'Four checks',h:'Answer all four before you sign. They tell a bus that is simply late apart from a bus that is not the one you bought.',L:[L('yn','Was the bus where it was supposed to be?',{r:function(b){return'Bay '+b.bay}}),L('yn','Do the plates match the paperwork?',{r:function(b){return b.reg}}),L('yn','Does the VIN match the paperwork?',{r:function(b){return b.vin}}),L('yn','Were the keys there?',{r:function(b){return'Key slot '+b.key}})]},
 {n:'Arrival state',cap:'Arrival state',st:1,L:[L('state','What arrived, against what the driver collected'),L('odo','Odometer now, from the dashboard',{u:'km'})]},
 {n:'Review and sign',rev:1,L:[]}]},
ds:{t:'Depot sheet',p:'You own this step',steps:[
 {c:'B1',n:'Under-vehicle',cap:'Under-vehicle inspection',h:'4 lines depend on'+HF,L:many('c',['Chassis frame: no cracks, no impact damage, no rust perforation',['Suspension (springs, shock absorbers, air bags if fitted): no leaks, no cracks, no missing bushings',dr(2,'s6_4')],['Exhaust system: no holes, no loose mountings, no damaged silencer, no soot leaks',FIT],['Fuel and AdBlue lines: no leaks, no chafing, no loose mountings',FIT],'Brake lines: no leaks, no chafing, no corrosion','Fuel tank, AdBlue tank or battery pack underside: no impact damage, no leaks',['Driveshaft or propshaft: no play, no torn boots',FIT],['Differential: no leaks',FIT],['Steering rack and tie rods: no play, no torn boots',dr(1,'s3_3')]]).concat([L('one','Any fluid drip on the depot floor after 30 minutes parked? Record the source, or None.',{o:['None','Engine oil','Coolant','Diesel','AdBlue','Hydraulic / steering fluid','Gearbox oil','Brake fluid','Differential / axle oil','Water / AC condensate','Other'],nt:['Other','What drips, and where?']})])},
 {c:'B2',n:'Wheels and tyres',cap:'Wheels and tyres',h:'2 lines depend on'+HF,cmp:1,cols:1,L:[['Tread depth, front left',0],['Tread depth, front right',1],['Tread depth, rear left (outer)',2],['Tread depth, rear left (inner, twin axle)',3,1],['Tread depth, rear right (outer)',4],['Tread depth, rear right (inner, twin axle)',5,1]].map(function(x){return L('num',x[0],Object.assign({u:'mm',min:0,max:30,d:[1,'s4_'+x[1]]},x[2]?FIT:{}))}).concat([
   L('one','Uneven wear pattern: say which wheel if you see one',{o:['None','Inner edge','Outer edge','Cupping','Feathering','Other'],nt:['*','Which wheel?']}),L('one','Wheel rim damage: say which wheel if you see one',{o:['None','Kerb damage','Cracks','Other'],nt:['*','Which wheel?']}),
   L('c','Wheel bearings: grab each wheel at 12/6 and 9/3, no play'),L('num','Largest bearing play measured, if any',{u:'mm',min:0,max:30,fit:'Any play found?',gate:1}),L('c','Brake disc or drum (seen through the wheel): no deep scoring, no cracks, even wear')])},
 {c:'B3',n:'Interior',cap:'Passenger cabin',h:'3 lines and 2 sections depend on'+HF,L:many('c',['Every seat: cushion, backrest, seatbelt (if fitted) and mounting','Grab handles and stanchions: solid, no missing hardware','Floor covering: no tears, no burns, no loose sections','Ceiling panels: no water stains, no missing panels','Interior lights: all work']).concat([L('num','Emergency hammers: present and sealed',{u:'pcs',min:0,max:99,whole:1,h:'Count every hammer you can see.'})],many('c',[['Emergency exits: window and door releases work',dr(1,'s6_2')],['Luggage racks: mounting solid, no damage',FIT],['Bell and stop-request buttons: all work',FIT],['Passenger information or route display: works',FIT]]),
   many('c',[['Driver seat: all adjustments work',dr(2,'s7_1')],'Storage compartments open and close',['Cabin heater and demister work at all settings',dr(2,'s7_0')]]).map(function(x){x.g='Driver area';return x}),
   many('c',['Door opens, closes, locks','Toilet flush works','Water fill and grey water indicator work','No leaks, no smell','Sink and tap work']).map(function(x){x.g='Toilet compartment';x.sf='toilet';return x}),
   many('c',['Ramp works and stows','Wheelchair restraints present, no damage','Priority seat folds and locks']).map(function(x){x.g='Wheelchair area';x.sf='wheelchair';return x}))},
 {c:'B4',n:'Engine bay',cap:'Engine bay, diesel or hybrid',h:'7 lines depend on'+HF,L:many('c',[['Belts: no cracks, no glazing, correct tension',FIT],['Hoses: no bulges, no soft spots, no leaks at clamps',FIT]]).concat([L('one','Air filter: is it clean, and is a replacement due?',Object.assign({o:['Clean','Dirty, replacement not due','Dirty, replacement due','Other'],nt:['Other','What did you find?']},FIT)),L('c','Battery terminals: clean, tight, no corrosion'),L('num','Battery age',{u:'years',min:0,max:30,h:'Read it from the date sticker.'})],many('c',[['Alternator mounting: solid, no oil contamination',FIT],['Turbo (if visible): no oil leaks, no play at the compressor wheel',FIT],['Radiator: no fin damage, no leaks',FIT],['Coolant reservoir cap seals properly',FIT]]))},
 {c:'B5',n:'Bodywork and glazing',cap:'Bodywork and glazing',h:'Look from ground level, on all sides of the bus.',L:[L('c','Panel gaps even, no sign of earlier accident repair'),L('one','Paint condition, panel by panel (say which panels)',{o:['Gold','Silver','Bronze','Other'],nt:['*','Which panels?']}),L('one','Rust, with where you found it',{o:['None','Surface','Structural','Other'],nt:['*','Where did you find it?']})].concat(many('c',[['Window glazing: all intact, no cracks, seals present',dr(1,'s6_4')],'Door seals intact, no perishing','Wheel arch liners present, no missing sections']))},
 {c:'B6',n:'Optional systems',cap:'Optional systems',h:'2 lines depend on'+HF,L:many('c',[['Roof equipment (AC unit, antennas, luggage rails): look from a raised angle',FIT],'Fuel filler cap or charging port cover opens, closes, locks',['Underbody storage: all open, close and lock, no water getting in',FIT],'Tow hook or tow point present, no damage',['Windscreen washer bottle full',dr(1,'s7_4')]])},
 {c:'C1',n:'Arrival photo set',cap:'Depot arrival photo set',h:'Take each photo from the same spot the driver used, so the two can be compared.',cmp:1,bulk:1,L:EXT.map(function(x,i){return L('ph',x.replace(', whole',', centred, whole'),{d:[1,'s8_'+i]})}).concat([L('phs','Under-vehicle: one shot per section inspected in B1',{e:'e.g. underside dry, no leaks'}),L('phs','Engine bay overview, and any B4 finding',{e:'e.g. belts and hoses good'}),L('b3','Interior: one photo per item flagged in B3')])},
 {c:'C2',n:'Measurement log',cap:'Measurement log',h:'Read the brake percentage from the diagnostic screen. Write it as you see it, even if it differs from the driver.',cmp:1,cols:1,L:[L('num','Brake percentage from the bus diagnostic screen (confirm the driver’s reading)',{u:'%',min:0,max:100,d:[1,'s3_2']}),L('num','Any other play or clearance measured in B1 or B2 (say where)',{u:'mm',min:0,max:100,fit:'Anything else measured?',gate:1,where:1})]},
 {n:'Review and hand in',rev:1,L:[]}]}};
['cu','ds'].forEach(function(f){F[f].steps.forEach(function(s,i){s.f=(s.c?s.c+' ':'')+s.n;s.L.forEach(function(x,j){x.id=f+(i+1)+'_'+j;x.step=i+1})})});
var B3=F.ds.steps[2],SKIP={toilet:'Not fitted on this bus. 5 lines skipped: door, flush, water, leaks, sink.',wheelchair:'Not fitted on this bus. 3 lines skipped: ramp, restraints, priority-seat fold.'};
var ST=[['clean','Accepted, clean','Clean'],['dmg','Accepted, with new damage noted','New damage'],['crit','Critical: tell Sales and Logistics now','Critical']];
var KIND=['Cosmetic','Mechanical','Electrical','Interior','Safety','Other'],BAD=['Minor','Major','Critical'];
var ASK=[['y','Yes, the driver reported it'],['n','No, the driver did not'],['u','Nobody knows']];
var MISS=['Registration document','Service history','Keys','Spare keys','Recall check','Insurance transfer','Something else'];

/* ---------- the buses and what is recorded on them ---------- */
/* sample answers of the driver, for the sample buses only */
var A1={s3_2:'62',s3_3:'y',s4_0:'9.2',s4_1:'9.0',s4_2:'8.6',s4_3:'8.5',s4_3f:'y',s4_4:'8.4',s4_5f:'n',s6_2:'y',s6_4:'y',s7_4:'y'},A2={s6_4:'ok',s7_0:'ok',s7_1:'ok'};for(var i0=0;i0<12;i0++)A1['s8_'+i0]='photo';
var SAMPLE=[{reg:REG,veh:'Volvo 9700 HD',vin:'YV3S8P1A7EA160903',date:'16 Oct 2026',bay:'B2',key:'14',crit:1},{reg:'YBT146',veh:'Setra S 415 LE',vin:'SAMPLE39051726044',date:'16 Oct 2026',bay:'A1',key:'14'}];
var VEH={G2GG01:['Setra S 415 LE','SAMPLE39051726044'],HMP182:['','SAMPLE68885183319'],GMF404:['','SAMPLE82573520898'],TRX219:['','SAMPLE41720596381']};
function flowP(FL){return FL.projects&&FL.projects[REG]||null}
function buses(){var FL=read(FK),P=flowP(FL),G=P&&P.lg,V=G&&G.del,D=read(DK),R=read(RK),out=[];
 if(V)out.push({reg:REG,veh:'Volvo 9700 HD',vin:'YV3S8P1A7EA160903',flow:1,no:P.no,date:V.date,bay:V.bay,key:V.key,km:int(V.km),def:V.def||'',drv:G.drv,from:G.from,a1:G.f1&&G.f1.a,a2:G.f2&&G.f2.a,f1:G.f1,f2:G.f2,V:V});
 Object.keys(VEH).forEach(function(r){var s=R[r],f=s&&s.f2;if(f&&f.bay)out.push({reg:r,veh:VEH[r][0],vin:VEH[r][1],date:f.date,bay:f.bay,key:f.key,km:int(f.km),def:f.def||'',drv:'William',from:f.from,a1:s.f1&&s.f1.a||(r==='HMP182'?A1:null),a2:f.a,f1:s.f1,f2:f,V:D[r]||{}})});
 SAMPLE.forEach(function(s){if(s.reg===REG&&P)return;out.push({reg:s.reg,veh:s.veh,vin:s.vin,date:s.date,bay:s.bay,key:s.key,crit:s.crit,km:413050,def:'',drv:'Nils Förare',a1:A1,a2:A2,V:D[s.reg]||{}})});
 return out.map(function(b){var V=b.V,C=V.cust,S=V.sheet,H=V.sales,n=(V.defs||[]).length;
  b.state=C&&C.state||'';b.flag=C?(C.state==='crit'?'crit':'clean'):b.def||b.crit?'crit':'clean';
  b.cust=H?'With Sales':C?'In custody':'Not signed for';
  b.nx=H?'Handed over '+when(H.at)+'. Sales decides what happens next.':S?'The depot sheet is handed in. Hand it over to Sales next.':C?'Signed for '+when(C.at)+'. The depot sheet is next.':'The depot manager signs for it with Accept custody on the bus page.';
  b.defs=n?String(n):!C&&b.def?'Noted':'None';b.dmg=n>0||C&&C.state==='dmg'||C&&C.dmg&&C.dmg.length>0;return b})
  .sort(function(a,b){return(a.flag==='crit'?0:1)-(b.flag==='crit'?0:1)})}
function bus(reg){return buses().filter(function(b){return b.reg===reg})[0]}
/* change the record of one bus; the latest copy is read first so that nothing another page saved is lost */
function upd(b,fn){if(b.flow){var FL=read(FK),P=flowP(FL),V=P&&P.lg&&P.lg.del;if(!V)return false;if(fn(V,FL)===false)return false;return write(FK,FL)}
 var D=read(DK),R=D[b.reg]=D[b.reg]||{};if(fn(R,null)===false)return false;return write(DK,D)}

/* ---------- the panel ---------- */
var dim=document.createElement('div');dim.className='dv-dim';var drw=document.createElement('aside');drw.className='drw dvf dqf';drw.setAttribute('role','dialog');drw.setAttribute('aria-modal','true');drw.setAttribute('aria-labelledby','dvT');drw.inert=true;
var pick=document.createElement('input');pick.type='file';pick.hidden=true;root.append(dim,drw,pick);
var S=null,want=null,PX=window.eqPhoto;
function A(id){return S.a[id]}
function form(){return F[S.f]}
function said(x){if(!x.d)return;var a=x.d[0]===1?S.b.a1:S.b.a2;return a?a[x.d[1]]:undefined}
function step(i){return form().steps[i-1]}
function off(x){return x.sf?A('sf_'+x.sf)!=='y':x.fit?A(x.id+'f')!=='y':false}
function skipped(x){return x.sf?A('sf_'+x.sf)==='n':x.fit?A(x.id+'f')==='n':false}
function noteOf(x){var v=A(x.id);if(off(x)||!v)return'';
 if(x.k==='c'&&v!=='ok')return v==='st'?'Say what is wrong. The bus does not move until it is dealt with.':'Add a short note so the workshop can check it.';
 if(x.k==='m'&&v==='n')return'Say what is new and where it is.';if(x.k==='yn'&&v==='n')return'Say what you found instead.';
 if(x.k==='one'&&x.nt&&(x.nt[0]==='*'?v!==x.o[0]:v===x.nt[0]))return x.nt[1];if(x.where&&!err(x))return'Where did you measure it?';return''}
function err(x){var v=A(x.id);if(!v)return'';
 if(x.k==='odo')return S.b.km&&int(v)<S.b.km?'This is lower than the '+km(S.b.km)+' km the driver left it on. Check the reading.':'';
 if(x.k==='state'){var vin=A('cu3_2')==='n',n=damage().length;if(vin&&v!=='crit')return'The VIN does not match, so pick Critical.';if(v==='clean'&&n)return'You marked new damage on '+pl(n,'line')+', so the arrival is not clean.';return''}
 if(x.k==='num'){var n1=num(v);if(isNaN(n1)||n1<x.min||n1>x.max)return'Enter a number from '+x.min+' to '+x.max+'.'}return''}
function damage(){return F.cu.steps[0].L.concat(F.cu.steps[1].L).filter(function(x){return S.a[x.id]==='n'})}
function flagged(){return B3.L.filter(function(x){return x.k==='c'&&!off(x)&&A(x.id)&&A(x.id)!=='ok'})}
function isOpen(x){var v=A(x.id);if(skipped(x))return false;if(off(x))return true;
 if(x.k==='m')return!v||!A(x.id+'p')||(!!noteOf(x)&&!(A(x.id+'n')||'').trim());
 if(x.k==='ph')return!v;if(x.k==='phs')return!(v&&v.length);
 if(x.k==='b3'){var n=flagged().length,q=A(x.id+'f');return n?q!=='y'||!v||v.length<n:!q||(q==='y'&&!(v&&v.length))}
 return!v||!!err(x)||(!!noteOf(x)&&!(A(x.id+'n')||'').trim())}
function tally(i){var l=step(i).L,o=l.filter(isOpen);return{n:l.length,open:o,done:l.length-o.length}}
function all(){var r={n:0,done:0,open:[]};form().steps.forEach(function(s,i){if(s.rev)return;var t=tally(i+1);r.n+=t.n;r.done+=t.done;r.open=r.open.concat(t.open)});return r}
function save(){var a=S.a,f=S.f;S.ok=upd(S.b,function(V){(V.dd=V.dd||{})[f]=a});var m=drw.querySelector('.dv-sv');if(m&&form()&&!step(S.s).rev)m.textContent=savedTx()}
function savedTx(){return S.ok===false?'Not saved on this device':'Saved on this device'}
function miss(x){return!!(S.a._v&&S.a._v[x.step])&&isOpen(x)}

/* ---------- lines ---------- */
function opt(id,v,lab,cls,big,dis){var on=S.a[id]===v;return'<button type="button" class="dv-o '+(on?'on '+cls:'')+(big||'')+'" data-set="'+id+'" data-v="'+v+'" aria-pressed="'+on+'"'+(dis?' disabled':'')+'>'+lab+'</button>'}
function grp(x,b,o,lab){return'<span class="dv-os'+(miss(x)&&!o&&!A(x.id)?' miss':'')+(o?' off':'')+'" role="group" aria-label="'+esc(lab||x.l)+'">'+b+'</span>'}
function yn(id,m,lab){return'<span class="dv-os'+(m?' miss':'')+'" role="group" aria-label="'+esc(lab)+'">'+opt(id,'y','Yes','',' w')+opt(id,'n','No','bad',' w')+'</span>'}
function gate(x){return x.fit?'<span class="fr"><small>'+x.fit+'</small>'+yn(x.id+'f',miss(x)&&!A(x.id+'f'),x.l+'. '+x.fit)+'</span>':''}
function numIn(x,o,cls){var e=o?'':err(x);return'<span class="dv-in '+(cls||'')+(o?' off':'')+(e?' bad':miss(x)&&!A(x.id)&&!o?' miss':'')+'"><input data-in="'+x.id+'" inputmode="'+(x.k==='odo'||x.whole?'numeric':'decimal')+'" autocomplete="off" aria-label="'+esc(x.l)+', '+x.u+'" placeholder="0" value="'+esc(o?'':A(x.id)||'')+'"'+(o?' disabled':'')+(e?' aria-invalid="true"':'')+'><i>'+x.u+'</i></span>'}
function errTx(x){return'<span class="dv-er" data-er="'+x.id+'" role="alert">'+esc(off(x)?'':err(x))+'</span>'}
function tile(id,on,lab,m){var k=PX.id(on);return'<button type="button" class="dv-ph'+(on?' on':'')+(k?' pic':'')+(m?'':' q')+'" data-ph="'+id+'" aria-label="'+esc(lab+(on?k?', photo added. Open it':', photo added. Change it':', add photo'))+'">'+(on?PX.pic(on,I.ck+'Photo added'):I.cam+'Add photo')+'</button>'}
function still(x,t){var v=said(x);return PX.id(v)?'<button type="button" class="dv-ph on still pic"'+PX.view(v,t+': '+x.l)+' aria-label="Open the photo. '+esc(t+': '+x.l)+'">'+PX.pic(v,I.ck+t)+'</button>':v?'<span class="dv-ph on still">'+I.ck+t+'</span>':'<span class="dv-ph still no">No photo</span>'}
function note(x){var n=noteOf(x);return n?'<div class="dv-warn"><label for="'+x.id+'n">'+n+'</label><input id="'+x.id+'n" data-in="'+x.id+'n" autocomplete="off" value="'+esc(A(x.id+'n')||'')+'"></div>':''}
/* the driver's answer for the same part, as a hint under the line */
function told(x){if(x.k!=='c'||!x.d)return'';var v=said(x);if(!v)return'';var good=v==='y'||v==='ok',f=' in Form '+x.d[0]+'.';return good?'<small>The driver marked it OK'+f+'</small>':'<small class="dq-am">The driver marked it '+(v==='at'?'Attention':v==='n'?'Fail':'Failed')+f+'</small>'}
function hint(x){return x.h?'<small>'+esc(x.h)+'</small>':x.r?'<small>On record: '+esc(x.r(S.b))+'</small>':told(x)}
function row(x){var o=off(x),v=A(x.id),c='';
 if(x.k==='m')return'<div class="dv-ar dq-m" data-line="'+x.id+'"><span class="t"><span>'+esc(x.l)+'</span>'+grp(x,opt(x.id,'y','Matches','')+opt(x.id,'n','New damage','bad'))+'</span>'+still(x,'Photo from pickup')+tile(x.id+'p',A(x.id+'p'),x.l,miss(x))+'</div>'+note(x);
 if(x.k==='ph')return'<div class="dv-ar dq-p" data-line="'+x.id+'"><span class="t">'+esc(x.l)+'</span>'+still(x,'Driver photo')+tile(x.id,v,x.l,miss(x))+'</div>';
 if(x.k==='phs')return'<div class="dq-b" data-line="'+x.id+'"><span class="t">'+esc(x.l)+'</span>'+shots(x.id,v,x.l,miss(x))+'<textarea data-in="'+x.id+'n" rows="3" aria-label="Note, '+esc(x.l)+'" placeholder="Optional, '+esc(x.e)+'">'+esc(A(x.id+'n')||'')+'</textarea></div>';
 if(x.k==='b3'){var fl=flagged(),q=A(x.id+'f'),n=fl.length;return'<div class="dq-b" data-line="'+x.id+'"><span class="t">'+esc(x.l)+'</span><small>Was anything flagged in B3? '+(n?esc(pl(n,'line'))+(n===1?' was: ':' were: ')+esc(fl.map(function(y){return y.l.split(/[:,(]/)[0]}).join(', '))+'.':'Nothing was, so no photo is needed.')+'</small>'
   +'<span class="dv-os dq-w'+(miss(x)&&!q?' miss':'')+'" role="group" aria-label="Was anything flagged in B3?">'+opt(x.id+'f','y','Yes','')+opt(x.id+'f','n','No','bad')+'</span>'+(q==='n'&&n?'<span class="dv-er" role="alert">B3 has '+pl(n,'flagged line')+'. Choose Yes and add '+(n===1?'a photo':'a photo of each')+'.</span>':'')+(q==='y'?shots(x.id,v,x.l,miss(x)):'')+'</div>'}
 if(x.k==='one')return'<div class="dq-b" data-line="'+x.id+'"><span class="t">'+esc(x.l)+'</span>'+gate(x)+'<div class="dq-chs'+(miss(x)&&!v&&!o?' miss':'')+(o?' off':'')+'" role="group" aria-label="'+esc(x.l)+'">'+x.o.map(function(y,i){return opt(x.id,esc(y),esc(y),i?'':'','',o)}).join('')+'</div></div>'+note(x);
 if(x.k==='num'&&step(S.s).cols){var w=said(x),fn=x.d&&S.b.a1&&S.b.a1[x.d[1]+'f']==='n';return'<div class="dv-ar dq-n'+(x.fit?' fit':'')+'" data-line="'+x.id+'"><span class="t"><span>'+esc(x.l)+'</span>'+gate(x)+errTx(x)+'</span><span class="p">'+(x.d?fn?'Not fitted':w?esc(w)+' '+x.u:'No reading':'')+'</span>'+numIn(x,o,'full')+'</div>'+note(x)}
 if(x.k==='num')c=numIn(x,o);
 else if(x.k==='yn')c=yn(x.id,miss(x)&&!v,x.l);
 else c=grp(x,opt(x.id,'ok','OK','','',o)+opt(x.id,'at','Needs a look','att','',o)+opt(x.id,'st','Stop','bad','',o),o);
 return'<div class="dv-row'+(x.fit?' fit':'')+(x.k==='num'?' n':'')+'" data-line="'+x.id+'"><span class="t"><span>'+esc(x.l)+'</span>'+hint(x)+gate(x)+(x.k==='num'?errTx(x):'')+'</span>'+c+'</div>'+note(x)}
function shots(id,v,l,m){v=v||[];return'<div class="dq-sh">'+v.map(function(n,i){var k=PX.id(n);return'<span class="dv-ph on still'+(k?' pic':'')+'">'+(k?'<button type="button" class="eqp-v"'+PX.view(n,l+', photo '+(i+1))+' aria-label="Open photo '+(i+1)+', '+esc(l)+'">'+PX.pic(n,I.ck+'Photo added')+'</button>':I.ck+'Photo added')+'<button type="button" class="dq-rm" data-rmph="'+id+'" data-i="'+i+'" aria-label="Remove photo '+(i+1)+', '+esc(l)+'">'+I.x+'</button></span>'}).join('')+'<button type="button" class="dv-mk'+(m&&!v.length?' miss':'')+'" data-phs="'+id+'" aria-label="Add photos, '+esc(l)+'">Add photos</button></div>'}
function cap(t,b){return'<div class="dv-cap"><span class="dv-l">'+esc(t)+'</span>'+(b||'')+'</div>'}
/* one round-dot choice, used for the arrival state, the driver question and the tick boxes */
function dot(id,v,lab,multi){var on=multi?(A(id)||[]).indexOf(v)>-1:v===true?!!A(id):A(id)===v,k=multi?'mul':v===true?'tog':'set';return'<button type="button" class="dv-ch dq-d'+(on?' on':'')+'" role="'+(k==='set'?'radio':'checkbox')+'" aria-checked="'+on+'" data-'+k+'="'+id+'" data-v="'+esc(v)+'"><i></i>'+esc(lab)+'</button>'}
function fld(l,q,h,b,h2,id){return'<div class="dv-f"'+(id?' data-line="'+id+'"':'')+'><span class="t">'+esc(l)+(q?'<em aria-hidden="true">*</em>':'')+'</span>'+(h?'<small>'+esc(h)+'</small>':'')+b+(h2?'<small class="a">'+h2+'</small>':'')+'</div>'}
function area(id,l,ph,m){return'<textarea data-in="'+id+'" rows="3" aria-label="'+esc(l)+'" placeholder="'+esc(ph||'')+'"'+(m?' class="miss"':'')+'>'+esc(A(id)||'')+'</textarea>'}
function odoTx(){var v=int(A('cu4_1')),k=S.b.km;if(!k)return'The driver recorded no reading.';if(!v||v<k)return'The driver left it on '+km(k)+' km. More than 5 km apart means someone moved it since.';var d=v-k;return'The driver left it on '+km(k)+' km, so it is '+(d?km(d)+' km more':'the same')+'. '+(d>5?'<b class="dq-am">More than 5 km apart: someone moved it since.</b>':'More than 5 km apart means someone moved it since.')}
function arrival(){var l=step(4).L,fs=A('files')||[];return cap('Arrival state')
 +fld(l[0].l,1,'Clean means what arrived is what the driver collected. Pick Critical for structural, fire or major mechanical damage, a VIN that does not match, or a bus the seller misdescribed.','<div class="dq-rs'+(miss(l[0])&&!A(l[0].id)?' miss':'')+'" role="radiogroup" aria-label="'+esc(l[0].l)+'">'+ST.map(function(s){return dot(l[0].id,s[0],s[1])}).join('')+'</div>'+errTx(l[0]),'',l[0].id)
 +fld(l[1].l,1,'',numIn(l[1],0,'full')+errTx(l[1]),'<span id="dqOdo">'+odoTx()+'</span>',l[1].id)
 +fld('Anything the next reader needs',0,'',area('memo','Anything the next reader needs','Optional. One or two sentences.'))
 +fld('Attachments',0,'','<div class="dq-sh">'+fs.map(function(n,i){var t=PX.name(n);return'<span class="dq-fi">'+(PX.id(n)?'<button type="button" class="eqp-l"'+PX.view(n,t)+'>'+esc(t)+'</button>':esc(t))+'<button type="button" class="dq-rm" data-rmph="files" data-i="'+i+'" aria-label="Remove '+esc(t)+'">'+I.x+'</button></span>'}).join('')+'<button type="button" class="dv-bk" data-file="files">Add attachment</button></div>','Optional. A photo, an email or a PDF. '+(fs.length?pl(fs.length,'file')+' attached.':'No file attached yet.'))}
function body(){if(S.f==='df')return defect();if(S.f==='ho')return hand();if(S.q)return found();var s=step(S.s),l=s.L,h='';if(s.rev)return review();if(s.st)return arrival();
 var mk=l.filter(function(x){return(x.k==='c'&&!x.fit&&!x.sf)||x.k==='m'}),w=S.f==='cu'?'Matches':'OK',btn=s.bulk?'<button type="button" class="dv-mk" data-bulk>Add up to 8 photos at once</button>':mk.length?'<button type="button" class="dv-mk" data-mark>Mark all '+mk.length+' as '+w+'</button>':'';
 if(S.f==='cu'&&S.s===1&&S.b.def)h+='<div class="dv-warn"><b>The driver noted something</b><br>'+esc(S.b.def)+'</div>';
 h+=(s.h?'<p class="dv-h">'+esc(s.h)+'</p>':'')+cap(s.cap,btn)+(s.cmp?'<div class="dv-ah"><span></span><span class="dv-l">'+(S.f==='cu'?'At pickup':'Driver')+'</span><span class="dv-l">'+(S.f==='cu'?'This morning':'At depot')+'</span></div>':'');
 var g='';l.forEach(function(x){if(x.g&&x.g!==g){g=x.g;h+='<div class="dv-cap dq-sec"'+(x.sf?' data-line="sf_'+x.sf+'"':'')+'><span class="dv-l">'+g+'</span>'+(x.sf?'<span class="fr"><small>Fitted on this bus?</small>'+yn('sf_'+x.sf,S.a._v&&S.a._v[S.s]&&!A('sf_'+x.sf),g+'. Fitted on this bus?')+'</span>':'')+'</div>'+(x.sf&&A('sf_'+x.sf)==='n'?'<p class="dv-h">'+SKIP[x.sf]+'</p>':'')}
  if(!(x.sf&&A('sf_'+x.sf)==='n'))h+=row(x)});return h}
function goRow(x){return'<div class="dv-op"><span class="t"><span>'+esc(x.l)+'</span><small>'+esc((step(x.step).c||'Step '+x.step)+' · '+step(x.step).n)+'</small></span><button type="button" class="dv-gb" data-goto="'+(x.sf&&!A('sf_'+x.sf)?'sf_'+x.sf:x.id)+'" data-st="'+x.step+'" aria-label="Go to '+esc(x.l)+'">Go</button></div>'}
function found(){var q=S.q.toLowerCase(),r=[];form().steps.forEach(function(s){s.L.forEach(function(x){if((x.l+' '+s.f+' '+(x.g||'')).toLowerCase().indexOf(q)>-1)r.push(x)})});
 return cap(r.length+(r.length===1?' line found':' lines found'))+(r.length?'<div>'+r.map(goRow).join('')+'</div>':'<p class="dv-h">No lines match “'+esc(S.q)+'”. Try another word, or clear the search.</p>')}
function review(){var t=all(),n=t.open.length,cu=S.f==='cu',st=ST.filter(function(s){return s[0]===A('cu4_0')})[0],k=int(A('cu4_1')),d=k-S.b.km,dm=damage(),verb=cu?'accept custody':'hand in';
 return'<div class="dv-sum'+(n?'':' ok')+'"><b>'+(n?pl(n,'line')+' left to fill':cu?'Ready to accept custody':'The depot sheet is complete')+'</b><small>'+(n?'Tap Go to open '+(n>1?'each one':'it')+'. You can '+verb+' when '+(n>1?'all are':'it is')+' filled.':cu?'Every line is answered. Check the sections below, then accept custody.':'All '+t.n+' lines are answered. Check the sections below, then hand in. Sales sees it next.')+'</small></div>'
 +(n?'<div class="dv-gp"><span class="dv-l">Still open</span><div>'+t.open.map(goRow).join('')+'</div></div>':'')
 +'<div class="dv-gp"><span class="dv-l">By section</span><div>'+form().steps.map(function(s,i){if(s.rev)return'';var c=tally(i+1),m=c.open.length;return'<div class="dv-sr"><i>'+(s.c||i+1)+'</i><span class="t">'+esc(s.n)+'</span><span class="'+(m?'mi':'ok')+'">'+(m?m+' missing':'Complete')+'</span><span class="c">'+(s.st&&!m?st[2]:c.done+'/'+c.n)+'</span><button type="button" data-st="'+(i+1)+'" data-goto="" aria-label="Edit '+esc(s.n)+'">Edit</button></div>'}).join('')+'</div></div>'
 +(cu&&!n?'<div class="dv-gp"><span class="dv-l">What you sign for</span><div>'+[['Arrival state',st[1]],['Odometer now',km(k)+' km'+(S.b.km?d?', '+km(d)+' km more than the driver':', the same as the driver':'')],['New damage since pickup',dm.length?dm.map(function(x){return x.l.split(/[,(]/)[0].trim()}).join(', '):'None']].map(function(r){return'<div class="dv-sr"><span class="t">'+r[0]+'</span><span class="dq-v">'+esc(r[1])+'</span></div>'}).join('')+'</div></div>':'')}

/* ---------- record a defect ---------- */
function dfBad(){var a=S.a;return[!(a.wh||'').trim()&&'wh',!a.kd&&'kd',!a.bd&&'bd',!(a.ph&&a.ph.length)&&'ph'].filter(Boolean)}
function defect(){var B=S.try?dfBad():[],m=function(k){return B.indexOf(k)>-1},e=function(k,t){return m(k)?'<span class="dv-er" role="alert">'+t+'</span>':''};
 function sel(k,l,o){return fld(l,1,'','<span class="dv-in full'+(m(k)?' miss':'')+'"><select data-in="'+k+'" aria-label="'+l+'"><option value="">Choose</option>'+o.map(function(x){return'<option'+(A(k)===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></span>'+e(k,'Choose one.'),'',k)}
 return'<div class="dq-df">'+fld('Where on the bus',1,'','<span class="dv-in full'+(m('wh')?' miss':'')+'"><input data-in="wh" autocomplete="off" aria-label="Where on the bus" value="'+esc(A('wh')||'')+'"></span>'+e('wh','Say where the defect is.'),'Plain words are fine, like "nearside rear panel" or "driver\'s step".','wh')
 +'<div class="dv-2c">'+sel('kd','What kind',KIND)+sel('bd','How bad',BAD)+'</div>'
 +fld('What you can see',0,'',area('see','What you can see'))
 +fld('Photographs',1,'',shots('ph',A('ph'),'Photographs',m('ph'))+e('ph','Add at least one photo.'),'At least one. A defect nobody photographed cannot be argued with a seller next month.','ph')
 +fld('Did the driver report this on the way?',0,'"Nobody knows" is a real answer, not the same as No. It feeds the report that compares what drivers report with what depots find.','<div class="dq-rs" role="radiogroup" aria-label="Did the driver report this on the way?">'+ASK.map(function(x){return dot('ask',x[0],x[1])}).join('')+'</div>')
 +'<div class="dv-f">'+dot('hid',true,'This looks deliberately hidden')+'<small>Tick only if something was covered up or painted over. It goes to Sales, who handle it with the seller.</small></div></div>'}

/* ---------- hand over to Sales ---------- */
function hand(){var V=S.b.V,C=V.cust,X=V.sheet,n=(V.defs||[]).length,f=X&&X.flags.length;
 return'<div class="dq-df"><div class="dv-sum '+(X?'ok':'')+'"><b>'+(X?'Block A recorded a '+(C.state==='crit'?'critical arrival.':C.state==='dmg'?'new damage at arrival.':'clean arrival.').replace('new damage','bus with new damage'):'The depot sheet is not handed in yet.')+'</b><small>'+(X?'The depot sheet is handed in. All '+X.n+' lines are answered, '+(f?pl(f,'line')+' flagged, ':'')+(n?pl(n,'defect'):'no defects')+' in the register.':'Hand it in first, then come back. Sales gets the whole package at once.')+'</small></div>'
 +fld('Still missing from the seller',0,'Sales chases the seller, Logistics the transport chain. You chase neither.','<div class="dq-rs" role="group" aria-label="Still missing from the seller">'+MISS.map(function(m){return dot('ms',m,m,1)}).join('')+'</div>')
 +'<div class="dv-f">'+dot('mech',true,'There is a mechanical concern')+'<small>Tick only if something in the depot sheet needs the workshop. Sales sees it first.</small></div>'
 +fld('Anything else Sales needs',0,'',area('memo','Anything else Sales needs'),'Optional.')
 +'<div class="dv-sum ok"><b>Sales decides, not you</b><small>Sales decides workshop, hold or back to the seller. Your part ends at the handover. A re-check later is a new request.</small></div></div>'}

/* ---------- head, foot, paint ---------- */
function head(){var st=form().steps,t=all(),nx=st[S.s],s=step(S.s),n=t.open.length;
 return'<div class="dv-sn">Step '+S.s+' of '+st.length+'</div><div class="dv-pr" role="progressbar" aria-label="Lines filled" aria-valuemin="0" aria-valuemax="'+t.n+'" aria-valuenow="'+t.done+'"><i style="width:'+Math.max(.3,t.done/t.n*100)+'%"></i></div><nav class="dv-sp" aria-label="Steps">'+st.map(function(x,i){var k=i+1,cur=k===S.s,o=x.rev?1:tally(k).open.length,v=S.a._v&&S.a._v[k],c=cur?'cur':x.rev?'':!o?'ok':v?'mi':'';return'<button type="button" class="'+c+'" data-st="'+k+'" data-goto="" title="'+esc(x.f)+'" aria-label="Step '+k+', '+esc(x.f)+(c==='ok'?', complete':c==='mi'?', '+o+' missing':'')+'"'+(cur?' aria-current="step"':'')+'>'+(c==='ok'?I.ck:k)+'</button>'}).join('')+'</nav>'
 +'<div class="dv-nm"><b>'+esc(s.f)+'</b><span>'+(s.rev?(n?pl(n,'line')+' still open':'All lines answered'):'Next: '+esc(nx.f))+'</span></div>'}
function foot(){if(S.f==='df')return'<span class="dv-sv"></span><button type="button" class="dv-bk" data-back>Cancel</button><button type="button" class="dv-nx" data-go>Add to the register</button>';
 if(S.f==='ho'){var X=S.b.V.sheet;return'<button type="button" class="dv-bk" data-back>Cancel</button><span class="dv-sv">Checks first that the depot sheet is handed in.</span>'+(X?'<button type="button" class="dv-nx" data-go>Hand over to Sales</button>':'<button type="button" class="dv-nx" data-swap="ds">Open the depot sheet</button>')}
 var s=step(S.s),cu=S.f==='cu',n=s.rev?all().open.length:0;
 return'<span class="dv-sv">'+(s.rev?(n?'Fill the '+(n>1?n+' open lines':'open line')+' to '+(cu?'sign':'hand in'):cu?'Ready to sign':'Ready to hand in'):savedTx())+'</span>'+(S.s>1?'<button type="button" class="dv-bk" data-step="-1">Back</button>':'')+(s.rev?'<button type="button" class="dv-nx" data-go'+(n?' disabled':'')+'>'+(cu?'Accept custody':'Hand in the depot sheet')+'</button>':'<button type="button" class="dv-nx" data-step="1">Next: '+esc(form().steps[S.s].f)+'</button>')}
function q(s){return drw.querySelector(s)}
function sync(){if(form())q('.dv-head').innerHTML=head();q('.dv-foot').innerHTML=foot()}
function paint(top){var b=q('.dv-body'),y=b.scrollTop,f=document.activeElement,k=null;if(f&&b.contains(f))k=['set','mul','tog','ph','phs','file','in','goto'].map(function(n){return f.dataset[n]!==undefined?'[data-'+n+'="'+f.dataset[n]+'"]'+(f.dataset.v!==undefined?'[data-v="'+f.dataset.v+'"]':''):''}).filter(Boolean)[0];
 b.innerHTML='<div class="dv-in0">'+body()+'</div>';b.scrollTop=top?0:y;sync();if(k){var e=b.querySelector(k);e&&e.focus({preventScroll:true})}}
function line(id){return drw.querySelector('[data-line="'+id+'"]')}
function focusLine(id){var e=line(id);if(e){e.scrollIntoView({block:'center'});var c=e.querySelector('button:not([disabled]),input:not([disabled]),select,textarea');c&&c.focus({preventScroll:true})}}
function toStep(k,id){if(k!==S.s)(S.a._v=S.a._v||{})[S.s]=1;S.s=k;S.a._s=k;S.q='';q('#dvQ').value='';if(id)(S.a._v=S.a._v||{})[k]=1;save();paint(1);if(id)focusLine(id);else q('.dv-body').focus({preventScroll:true})}
/* f: cu Accept custody, ds Depot sheet, df Record a defect, ho Hand over to Sales. cb gets 'back', 'close' or 'done'. */
function open(reg,f,cb){var b=bus(reg);if(!b)return false;var V=b.V;
 if(f==='cu'?V.cust:!V.cust||(f==='ds'&&V.sheet)||(f!=='ds'&&V.sales))return false;
 S={b:b,f:f,a:JSON.parse(JSON.stringify(V.dd&&V.dd[f]||{})),q:'',cb:cb||function(){}};S.s=Math.min(S.a._s||1,F[f]?F[f].steps.length:1);
 var T={df:['Record a defect','One row per defect. The register stays open until you hand the bus over.'],ho:['Hand this bus to Sales','One handover, the whole package. Sales reads it and decides what happens next.']}[f]||[F[f].t,F[f].p];
 drw.innerHTML='<div class="dh"><div style="flex:1;min-width:0"><h3 id="dvT">'+T[0]+' · '+b.reg+'</h3><p>'+T[1]+'</p></div><div class="hb"><button class="ib" type="button" data-shut aria-label="Close" title="Close (Esc)">'+I.x+'</button></div></div>'
 +(F[f]?'<div class="dv-top"><label class="dv-q">'+I.find+'<input type="search" id="dvQ" placeholder="Search for a line" aria-label="Search for a line"></label><div class="dv-head"></div></div>':'')+'<div class="dv-body" tabindex="-1"></div><div class="dv-foot"></div>';
 paint(1);drw.inert=false;document.body.classList.add('dv-open');setTimeout(function(){S&&q('.dv-body').focus({preventScroll:true})},60);return true}
function close(how){if(!S)return;var cb=S.cb;S=null;document.body.classList.remove('dv-open');drw.inert=true;cb(how||'close')}
dim.addEventListener('click',function(){close()});
document.addEventListener('keydown',function(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(S.q){S.q='';q('#dvQ').value='';paint(1)}else close();return}
 if(e.key==='Tab'){var a=[].filter.call(drw.querySelectorAll('button,input,select,textarea'),function(x){return!x.disabled&&x.offsetParent}),z=a[a.length-1];if(e.shiftKey&&(document.activeElement===a[0]||document.activeElement===q('.dv-body')&&document.activeElement===a[0])){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a[0].focus()}}},true);
/* the picture is kept by photos.js; the answer is a reference to it. Of an attachment that is not a picture only the name is kept. */
function ask(ids,list,any){want={ids:ids,list:list};pick.accept=any?'image/*,.pdf,.eml,.msg':'image/*';pick.multiple=!!list||ids.length>1;pick.value='';pick.click()}
pick.addEventListener('change',function(){if(!S||!want||!pick.files.length)return;var w=want,fs=[].slice.call(pick.files);want=null;if(w.list!=='files')fs=fs.filter(function(f){return/^image\//.test(f.type)});
 if(!fs.length){toast({type:'error',title:'That file is not a picture',msg:'Choose a JPG, PNG or WebP image.'});return}
 var s=S,im=fs.filter(function(f){return/^image\//.test(f.type)}),rest=fs.filter(function(f){return im.indexOf(f)<0}).map(function(f){return f.name||'file'}),m=q('.dv-sv');if(!w.list)im=im.slice(0,w.ids.length);if(m&&im.length)m.textContent=im.length>1?'Saving the photos':'Saving the photo';
 PX.add(im).then(function(vs){if(S!==s){toast({type:'warning',title:'The photo was not added',msg:'The form was closed before it was saved. Open the form and add it again.'});return}vs=vs.filter(Boolean);
 if(w.list)S.a[w.list]=(S.a[w.list]||[]).concat(vs,rest);
 else{vs.forEach(function(v,i){S.a[w.ids[i]]=v});if(w.ids.length>1&&fs.length>w.ids.length)toast({type:'info',title:'Only '+w.ids.length+' photos were added',msg:'The rest did not fit in this section.'})}
 save();PX.redraw(paint)})});
drw.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!S||t.disabled)return;var d=t.dataset,a=S.a;
 if('shut'in d){close();return}
 if('back'in d){close('back');return}
 if(d.swap){var r=S.b.reg,c=S.cb;S.cb=function(){};close();open(r,d.swap,c);return}
 if('goto'in d){toStep(+d.st,d.goto);return}
 if(d.step){toStep(S.s+ +d.step);return}
 if(d.set){a[d.set]=d.v;save();paint();return}
 if(d.tog){a[d.tog]=!a[d.tog];save();paint();return}
 if(d.mul){var v=(a[d.mul]||[]).slice(),i=v.indexOf(d.v);i>-1?v.splice(i,1):v.push(d.v);a[d.mul]=v;save();paint();return}
 if(d.ph){var pk=PX.id(a[d.ph]),pl=lineBy(d.ph)||lineBy(d.ph.slice(0,-1));if(pk)PX.open(pk,pl?pl.l:'Photo',function(){ask([d.ph])});else ask([d.ph]);return}
 if(d.phs){ask(null,d.phs);return}
 if(d.file){ask(null,d.file,1);return}
 if(d.rmph){a[d.rmph].splice(+d.i,1);save();paint();return}
 if('bulk'in d){var B=step(S.s).L.filter(function(x){return x.k==='ph'}),o=B.filter(function(x){return!a[x.id]});ask((o.length?o:B).map(function(x){return x.id}));return}
 if('mark'in d){step(S.s).L.forEach(function(x){if(x.k==='m')a[x.id]='y';else if(x.k==='c'&&!x.fit&&!x.sf)a[x.id]='ok'});save();paint();return}
 if('go'in d)({cu:signFor,ds:handIn,df:addDefect,ho:toSales})[S.f]()});
drw.addEventListener('input',function(e){var i=e.target;if(!S)return;if(i.id==='dvQ'){S.q=i.value.trim();paint(1);return}
 var id=i.dataset.in;if(!id)return;var x=lineBy(id);if(x&&x.k==='odo'){var v=i.value.replace(/[^\d]/g,'');i.value=v?km(v):''}else if(x&&x.k==='num')i.value=i.value.replace(x.whole?/[^\d]/g:/[^\d.,]/g,'');
 S.a[id]=i.value;save();var w=i.closest('.dv-in');if(w)w.classList.remove('miss','bad');var er=q('[data-er="'+id+'"]');if(er)er.textContent='';var od=q('#dqOdo');if(od&&x&&x.k==='odo')od.innerHTML=odoTx();sync()});
drw.addEventListener('focusout',function(e){var i=e.target;if(!S||!i.dataset||!i.dataset.in)return;var x=lineBy(i.dataset.in),er=x&&(x.k==='num'||x.k==='odo')&&err(x);if(er){i.closest('.dv-in').classList.add('bad');i.setAttribute('aria-invalid','true');var s=q('[data-er="'+x.id+'"]');if(s)s.textContent=er}else i.removeAttribute('aria-invalid');
 /* "say where" opens once there is a value */if(x&&x.where&&!!noteOf(x)!==!!q('#'+x.id+'n')){var y=x.id;setTimeout(function(){if(S)paint()},0)}});
function lineBy(id){if(!form())return;for(var i=0;i<form().steps.length;i++){var r=form().steps[i].L.filter(function(x){return x.id===id})[0];if(r)return r}}

/* ---------- finish ---------- */
function clean(a){var o={};Object.keys(a).forEach(function(k){if(k!=='_v'&&k!=='_s')o[k]=a[k]});return o}
function commit(fn,title,msg){var b=S.b,f=S.f,gone=false,ok=upd(b,function(V,FL){if(f==='cu'?V.cust:f==='ds'?V.sheet:V.sales){gone=true;return false}fn(V,FL);if(V.dd)delete V.dd[f]});
 if(gone){toast({type:'error',title:'This bus has changed',msg:'Someone already finished this step. Your answers were not saved.'});close('back');return}
 if(!ok){toast({type:'error',title:'It could not be saved',msg:'This device is out of space. Try again.'});return}
 close('done');toast({type:'success',title:title,msg:msg})}
function nt(x){return(S.a[x.id+'n']||'').trim()}
function low(s){return/^[A-Z][A-Z]/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)}
/* the escalation users set in Administration: told at once about a critical arrival or defect */
function told(){return window.eqSet().esc.map(function(x){return x.name})}
function signFor(){if(all().open.length)return;var a=S.a,st=a.cu4_0,b=S.b,dm=damage().map(function(x){return x.l.split(/[,(]/)[0].trim()+': '+nt(x)}),
 no=F.cu.steps[2].L.map(function(x,i){return a[x.id]==='n'?['Not where it was supposed to be','The plates do not match','The VIN does not match','The keys were not there'][i]+' ('+nt(x)+')':''}).filter(Boolean);
 var pc=damage().map(function(x){return{l:x.l.split(/[,(]/)[0].trim()+': '+nt(x),p:[a[x.id+'p']]}}),fp=(a.files||[]).filter(PX.id);if(fp.length)pc.push({l:'Attachments',p:fp});
 var tl=st==='crit'?told():[];commit(function(V){V.cust={at:stamp(),by:'Depot manager',state:st,esc:tl,km:a.cu4_1,dmg:dm,checks:no,note:(a.memo||'').trim(),files:(a.files||[]).map(PX.name),pics:pc,a:clean(a)}},b.reg+' signed for · in stock at '+b.bay,st==='crit'?['Sales','Logistics'].concat(tl).join(', ').replace(/, ([^,]*)$/,' and $1')+' are told. Next: the depot sheet.':'Next: the depot sheet.')}
function handIn(){var t=all();if(t.open.length)return;var a=S.a,fl=[];F.ds.steps.forEach(function(s){s.L.forEach(function(x){if(off(x))return;var v=a[x.id],h=x.l.split(/[:(]/)[0].trim();
  if(x.k==='c'&&v!=='ok')fl.push((v==='st'?'Stop: ':'Needs a look: ')+low(h)+' ('+nt(x)+')');
  if(x.k==='one'&&v!==x.o[0]&&x.id!=='ds5_1')fl.push(h.replace(/,.*$| on the depot.*$/,'')+': '+low(v)+(nt(x)?' ('+nt(x)+')':''));
  if(x.k==='num'&&x.gate)fl.push(x.where?'Play or clearance: '+v+' mm ('+nt(x)+')':'Bearing play: '+v+' mm')})});
 var pc=[];F.ds.steps.forEach(function(s){s.L.forEach(function(x){var v=a[x.id];if((x.k==='phs'||(x.k==='b3'&&a[x.id+'f']==='y'))&&v&&v.length)pc.push({l:x.l.split(/[:,]/)[0]+(nt(x)?': '+nt(x):''),p:v})})});
 commit(function(V){V.sheet={at:stamp(),by:'Depot manager',n:t.n,flags:fl,pics:pc,a:clean(a)}},'Depot sheet handed in · '+S.b.reg,'Next: hand the bus over to Sales.')}
function addDefect(){var B=dfBad();if(B.length){S.try=1;paint();focusLine(B[0]);return}var a=S.a,tl=a.bd==='Critical'?told():[];
 commit(function(V){(V.defs=V.defs||[]).push({esc:tl,at:stamp(),by:'Depot manager',where:a.wh.trim(),kind:a.kd,bad:a.bd,see:(a.see||'').trim(),ph:a.ph,ask:a.ask||'',hid:!!a.hid})},'Defect added to the register · '+S.b.reg,(tl.length?'Told at once: '+tl.join(', ')+'. ':'')+'The register stays open until you hand the bus over.')}
function toSales(){var a=S.a;if(!S.b.V.sheet)return;var fl=S.b.flow;commit(function(V,FL){V.sales={at:stamp(),by:'Depot manager',miss:a.ms||[],mech:!!a.mech,note:(a.memo||'').trim()};/* the handover opens step 14, the workshop check (G2) */if(FL&&FL.reg===REG&&!(FL.step>14))FL.step=14},S.b.reg+' handed over to Sales',fl?'Sales decides what happens next. '+(window.eqG2First()?'G2 (step 14) waits for the decision.':'The workshop can record G2 (step 14).'):'Sales decides what happens next.')}
function removeDefect(reg,i){var b=bus(reg);if(!b||b.V.sales)return;return upd(b,function(V){V.defs.splice(i,1)})}

return{list:buses,bus:bus,open:open,removeDefect:removeDefect,isOpen:function(){return!!S},total:function(){return F.ds.steps.reduce(function(n,s){return n+s.L.length},0)},
 asked:function(k){var r=ASK.filter(function(x){return x[0]===k})[0];return r?(k==='u'?'Nobody knows if the driver saw it':r[1]):'Driver question not answered'},state:function(k){var r=ST.filter(function(x){return x[0]===k})[0];return r?r[1]:'Accepted'},when:when}})();
