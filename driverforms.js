/* Driver's My Work: the jobs of the day, Form 1 (pre-departure inspection) and Form 2 (in-transit report and arrival).
   Shown on mywork.html while View as is Driver.
   NOT119 lives in the shared 25-step flow (localStorage 'eqFlow'): the job opens when Logistics plans the collection
   (step 12); Form 1 is kept in projects.NOT119.lg.f1 and Form 2 in lg.f2 + lg.del, which the depot manager signs for (step 13).
   When Sales sends the bus back, Logistics plans the trip (lg.del.ret.trip) and the driver hands it over with form 3 (lg.del.ret.home).
   The other jobs are sample rows and are kept in localStorage 'eqDrv'; once Form 2 is in, the bus shows on depot.html. */
(function(){
var root=document.querySelector('#app'),wrap=document.querySelector('.wrap'),hd=document.querySelector('.hd');if(!root||!wrap||!hd)return;
var FK='eqFlow',DK='eqDrv',REG='NOT119',DEPOT='Truxco depot, Landsvägen 12, 245 62 Hjärup',DEPOTPH='+46 40 555 00 10',NOTE='You are sent no grade and no price, so the report is honest.';
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function two(n){return('0'+n).slice(-2)}
function dstr(d){return d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()}
function stamp(){var d=new Date();return d.getDate()+' '+MN[d.getMonth()]+', '+two(d.getHours())+':'+two(d.getMinutes())}
function num(v){return +String(v||'').replace(/[^\d.,]/g,'').replace(',','.')}
function int(v){return +String(v||'').replace(/[^\d]/g,'')}
function km(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')}
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch(e){return{}}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function toast(o){if(window.eqToast)eqToast(o)}
function svg(p,s,w){return'<svg width="'+(s||14)+'" height="'+(s||14)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={pin:svg('<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',12),ck:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',14,2.4),cam:svg('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',18,1.8),
 find:svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',15),x:svg('<path d="M6 6l12 12M18 6L6 18"/>',15),l:svg('<path d="M15 6l-6 6 6 6"/>',12,2.4),r:svg('<path d="M9 6l6 6-6 6"/>',12,2.4)};

/* ---------- the two forms: every line, in Figma order ---------- */
function L(k,l,o){return Object.assign({k:k,l:l},o||{})}
function many(k,a){return a.map(function(x){return typeof x==='string'?L(k,x):L(k,x[0],x[1])})}
var FIT='Fitted on this bus?',TR={u:'mm',min:0,max:30};
function CL(s,o){return[s,Object.assign({sh:s.replace(/ is (off|in normal range)$/,''),cl:1},o||{})]}
var F={1:{t:'Form 1 · Pre-departure inspection',n:'Form 1',steps:[
 {n:'Pickup record',rec:1,L:[L('yn','VIN on the plate matches the VIN above'),
  L('multi','Papers received',{h:'Tick every paper you were given. Choose None if there were none.',o:['Registration document','Service history','Other','None'],c:2}),
  L('one','Keys handed over',{q:1,o:['None','1','2','3'],c:4}),
  L('one','Source mode',{q:1,o:['Self-driven','Trailered','Mixed'],c:3,h2:'Pre-filled from the logistics plan. Change it if the bus leaves another way.'}),
  L('gps','Pickup location (GPS-stamped)',{q:1}),L('num','Odometer reading, from the dashboard',{q:1,u:'km',odo:1}),
  L('photo','Fuel level at pickup',{q:1,big:1,h:'Photograph the fuel gauge.'})]},
 {n:'Warning lights',L:many('pf',[CL('Check engine light is off'),CL('Brake warning light is off'),CL('ABS light is off'),CL('Battery / charging light is off'),CL('Oil pressure light is off'),CL('Coolant temperature is in normal range'),CL('Traction control / ESP is off'),['No red warning on the cluster',{sh:'Red warning',cl:1}]])},
 {n:'Brakes and steering',L:[L('pf','Service brake pedal is firm, does not reach the floor'),L('pf','Parking brake holds the bus on an incline'),L('num','Brake percentage from the diagnostic screen',{u:'%',min:0,max:100})].concat(many('pf',['No excessive play at the wheel (max 2 fingers at 12 o’clock)','Power steering assists at idle, no whining','Tracks straight on a flat surface, no pull']))},
 {n:'Tires',h:'Some buses have twin rear tires. For the 2 inner tires, answer “Fitted on this bus?” first. Choose No if the bus does not have them.',
  L:many('num',[['Tread depth front left',TR],['Tread depth front right',TR],['Tread depth rear left (outer)',TR],['Tread depth rear left (inner, twin axle)',Object.assign({fit:FIT},TR)],['Tread depth rear right (outer)',TR],['Tread depth rear right (inner, twin axle)',Object.assign({fit:FIT},TR)]]).concat(many('pf',['No sidewall cuts, bulges or exposed cord','Pressure within spec','Wheel nuts present, no missing studs']))},
 {n:'Lights',L:many('pf',['Headlights low beam L/R','Headlights high beam L/R','Front indicators L/R','Front position / DRL L/R','Brake lights L/R + high-mount','Rear indicators L/R','Reverse light','All hazard lights flash','Number plate light','Interior stepwell / door lights'])},
 {n:'Doors and safety systems',L:many('pf',['Driver door opens, closes, locks','Passenger service door opens, closes, emergency release works','Emergency exits accessible, not blocked','Mirrors both sides adjustable, not cracked',['Windscreen has no cracks in the driver’s line of sight',{h:'Record any chip under defects.'}],'Wipers and washers front and rear work, spray works','Horn sounds'])},
 {n:'Fluids',h:'Some buses have no hydraulic power steering. Answer “Fitted on this bus?” first; choose No if it is not fitted.',L:many('pf',['Coolant between MIN/MAX, no visible leaks','Engine oil between MIN/MAX','Brake fluid between MIN/MAX',['Power steering fluid between MIN/MAX (if hydraulic)',{fit:FIT}],'Windscreen washer filled','No visible fluid pooling under the bus'])},
 {n:'Vehicle photos',photos:1,L:[['Exterior',['Front, whole bus in frame','Rear, whole bus in frame','Driver side, full length','Passenger side, full length','Front-left corner (45°)','Front-right corner (45°)','Rear-left corner (45°)','Rear-right corner (45°)']],['Detail',['Windscreen, full view',['Roof (mirror or high angle)',{fit:FIT}],'Front number plate','Rear number plate']],['Interior',['Dashboard, engine on','Odometer close-up','Driver’s seat area','Passenger cabin, from the front']]].reduce(function(r,g){return r.concat(many('photo',g[1]).map(function(x){x.g=g[0];return x}))},[])},
 {n:'Defect documentation',L:[L('yn','Any cosmetic defects on the bus?',{def:1})]},
 {n:'Review and hand in',rev:1,L:[]}]},
2:{t:'Form 2 · In-transit report and arrival',n:'Form 2',steps:[
 {n:'Drive summary',sum:1,L:[]},
 {n:'Arrival record',arr:1,L:[L('num','Odometer at arrival',{u:'km',odo:2,h:'Read it from the dashboard.'}),L('photo','Fuel level at arrival',{h:'Photograph the fuel gauge.'}),
  L('sel','Parked in bay',{o:['A1','A2','A3','B1','B2','B3'],h:'Read it from the sign at the bay.'}),L('num','Key slot',{min:1,max:999,whole:1,h:'Where you left the keys.'})]},
 {n:'Powertrain',h:'Do a cold start only if the bus stood still overnight. Answer “Done on this drive?” first; choose No if you did not.',L:[L('o3','Engine responds smoothly, no hesitation'),L('num','Top speed reached',{u:'km/h',min:1,max:130,top:1,h:'Flag it if the bus will not go over 80 km/h with a normal load.'})].concat(many('o3',['Power holds under load, on hills and when overtaking','Idles smoothly, no shaking at standstill',['Cold start: starts on the first try',{fit:'Done on this drive?'}],'Warm restart: starts on the first try']))},
 {n:'Transmission / gearbox',h:'Some buses have no auto/manual switch. Answer “Fitted on this bus?” first; choose No if it is not fitted.',L:many('o3',['Gear shifts are smooth, no jerking','Kickdown engages when needed','Reverse gear engages, no grinding',['Auto/manual mode works as expected',{fit:FIT}]])},
 {n:'Brakes on the road',L:many('o3',['Brake pedal feels firm, not soft','Braking distance is normal for the load and speed','Bus stops straight when braking, no pull','Retarder engages and holds speed downhill','No brake fade after long braking','No brake warning light during the drive'])},
 {n:'Steering and handling',L:many('o3',['Steering responds precisely, no delay','No wheel vibration at any speed (note the speed if there is)','Tracks straight on a straight road, no constant correction','Turning radius is normal, no binding','Suspension does not bottom out, no clunks over bumps','Body roll in corners is normal for this bus'])},
 {n:'Comfort systems',h:'Some buses have no rear-view camera. Answer “Fitted on this bus?” first; choose No if it is not fitted.',L:many('o3',['Heating, cooling and fan speeds work','Driver’s seat adjusts in every direction','All gauges work, no flickering',['Rear-view camera works',{fit:FIT}],'Infotainment and display work'])},
 {n:'Noises and smells',cap:'Noises and smells (whole drive)',L:many('o3',['No unusual noise from the engine bay','No unusual noise from the wheels or suspension','No unusual noise from the drivetrain','No burning smell','No exhaust smell inside the cabin','No fuel or diesel smell'])},
 {n:'Warning lights during drive',nomark:1,L:[L('o3','No dashboard warning light came on during the drive',{h:'If one did, choose Attention or Failed and note which light, where (km or time) and if it went off.'})]},
 {n:'Transit damage',L:[L('yn','Any damage during the drive?',{def:1,h2:'If Yes: for each damage add a wide shot, a close-up and a short note of what and where. If No, you are done here.'})]},
 {n:'Review and hand in',rev:1,L:[]}]},
3:{t:'Return handover',n:'the handover',steps:[
 {n:'Handover at the seller',back:1,L:[L('num','Odometer reading, from the dashboard',{q:1,u:'km',odo:3}),L('gps','Handover location (GPS-stamped)',{q:1}),L('text','Received by',{q:1,h:'The name of the person who takes the bus.'}),L('one','Keys handed over',{q:1,o:['None','1','2','3'],c:4}),
  L('multi','Papers handed over',{q:1,h:'Tick every paper you gave them. Choose None if there were none.',o:['Registration document','Service history','Other','None'],c:2})]},
 {n:'Vehicle photos',photos:1,L:many('photo',['Front, whole bus in frame','Rear, whole bus in frame','Driver side, full length','Passenger side, full length']).map(function(x){x.g='At the seller';return x})},
 {n:'Transit damage',L:[L('yn','Any damage during the drive?',{def:1,h2:'If Yes: for each damage add a wide shot, a close-up and a short note of what and where. If No, you are done here.'})]},
 {n:'Review and hand in',rev:1,L:[]}]}};
[1,2,3].forEach(function(f){F[f].steps.forEach(function(s,i){s.L.forEach(function(x,j){x.id='s'+(i+1)+'_'+j;x.step=i+1})})});
F[2].top=F[2].steps[2].L[1].id;

/* ---------- jobs ---------- */
var DEMO=[{reg:'G2GG01',vin:'SAMPLE39051726044',ad:'Önsvala Allé 3, Staffanstorp',who:'Anders Nilsson',ph:'+46 70 123 45 67',nomap:1},
 {reg:'HMP182',vin:'SAMPLE68885183319',ad:'Exportgatan 61, 422 46 Hisings Backa',ph:DEPOTPH,f:2,km:412836,trip:214},
 {reg:'GMF404',vin:'SAMPLE82573520898',ad:'Industrigatan 24, 212 28 Malmö',ph:'+46 40 12 34 56'},
 {reg:'TRX219',vin:'SAMPLE41720596381',ad:'Stationsgatan 8, 252 25 Helsingborg',ph:'+46 42 18 90 22'}];
/* the driver's own part of the flow: lg.df holds the drafts, lg.f1 / lg.f2 the forms that were handed in */
function flowLg(FL){var P=FL.projects&&FL.projects[REG];return P&&P.lg||null}
function jobs(){var D=read(DK),FL=read(FK),G=flowLg(FL),out=[];
 DEMO.forEach(function(j){var s=D[j.reg]||{};if(s.f2)return;out.push(Object.assign({},j,{f:j.f===2||s.f1?2:1,km:j.km||(s.f1&&s.f1.km)||0,sub:'VIN '+j.vin,from:j.ad}))});
 if(G&&!G.del){var L0=Object.keys(FL.leads||{}).map(function(k){return FL.leads[k]}).filter(function(l){return l&&l.reg===REG})[0]||{},PA=FL.deals&&FL.deals[REG]&&FL.deals[REG].pa;
  out.splice(Math.min(1,out.length),0,{reg:REG,vin:'YV3S8P1A7EA160903',sub:(L0.mm||'Volvo 9700 HD')+' · Pickup '+G.date,ad:G.from,from:G.from,who:PA&&PA.signer&&PA.signer.name||'Kari Nordmann',ph:L0.ph||'+46 22 33 44 55',f:G.f1?2:1,km:G.f1?int(G.f1.km):0,min:612400,site:G.site,how:G.how,drv:G.drv,flow:1})}
 var J=FL.projects&&FL.projects[REG],T=window.eqReturn&&J?window.eqReturn(J):null,B=T&&T.k==='way'&&G.del.ret;
 if(B&&B.trip){var L1=Object.keys(FL.leads||{}).map(function(k){return FL.leads[k]}).filter(function(l){return l&&l.reg===REG})[0]||{},P1=FL.deals&&FL.deals[REG]&&FL.deals[REG].pa;
  out.splice(Math.min(1,out.length),0,{reg:REG,vin:'YV3S8P1A7EA160903',sub:(L1.mm||'Volvo 9700 HD')+' · '+B.trip.date,ad:B.trip.to,from:DEPOT,who:P1&&P1.signer&&P1.signer.name||'Kari Nordmann',ph:L1.ph||'+46 22 33 44 55',f:3,km:int(G.del.km),site:B.trip.note,how:B.trip.how,drv:B.trip.drv,bay:G.del.bay,key:G.del.key,flow:1,lock:!T.go})}
 return out.map(function(j){if(j.f===3){j.where=j.ad;j.t='Take the bus back to the seller';j.go=j.lock?'Not cleared yet':'Record the handover';return j}if(j.f===2){j.where=DEPOT;j.who='';j.ph=DEPOTPH;j.nomap=0}else j.where=j.ad;j.t=j.f===2?'Close the mission: the arrival report (Form 2)':'Collect the bus';j.go=j.f===2?'File the arrival report':'Start the pre-departure inspection';return j})}
function job(reg){return jobs().filter(function(j){return j.reg===reg})[0]}
function loadDraft(j){var G;if(j.flow){G=flowLg(read(FK));if(j.f===3){var Q=G&&G.del&&G.del.ret;return Q&&Q.df||{}}return G&&G.df&&G.df[j.f]||{}}var s=read(DK)[j.reg];return s&&s.d&&s.d[j.f]||{}}
function saveDraft(j,a){if(j.flow){var FL=read(FK),G=flowLg(FL);if(j.f===3){var T=G&&window.eqReturn(FL.projects[REG]);if(!T||!T.go)return false;G.del.ret.df=a;return write(FK,FL)}if(!G||G.del)return false;(G.df=G.df||{})[j.f]=a;return write(FK,FL)}
 var D=read(DK),s=D[j.reg]=D[j.reg]||{};(s.d=s.d||{})[j.f]=a;return write(DK,D)}

/* ---------- My Work: list and grid ---------- */
var V={v:'list',p:0};try{V.v=sessionStorage.getItem('eqDrvView')==='grid'?'grid':'list'}catch(e){}
var box=document.createElement('section');box.id='drvJobs';box.setAttribute('aria-label','Your jobs');wrap.appendChild(box);
function maps(j){return j.nomap?'':'<a class="dv-map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(j.where)+'">'+I.pin+'Open in Google Maps</a>'}
function call(j){return'<a class="dv-tel" href="tel:'+j.ph.replace(/[^+\d]/g,'')+'">'+(j.who?esc(j.who)+' · ':'')+'<span>'+esc(j.ph)+'</span></a>'}
function goBtn(j){return'<button type="button" class="dv-go" data-dvopen="'+j.reg+'"'+(j.lock?' disabled':'')+'>'+j.go+'</button>'}
function site(j){return j.f===3?'<span class="dv-site">'+'The seller’s address. '+(j.lock?'Wait: the office has not cleared the bus to leave.':'The bus is at the depot: bay '+esc(j.bay)+', key slot '+esc(j.key)+'.')+(j.site?' '+esc(j.site):'')+'</span>':j.site&&j.f===1?'<span class="dv-site">'+esc(j.site)+'</span>':''}
function draw(){var A=jobs(),n=A.length,per=V.v==='grid'?4:5,pn=Math.max(1,Math.ceil(n/per));if(V.p>=pn)V.p=pn-1;var P=A.slice(V.p*per,V.p*per+per),b;
 var pager='<div class="dv-pg"><span>Showing '+(V.p*per+1)+'-'+(V.p*per+P.length)+' of '+n+'</span><span class="pr"><button type="button" data-dvpg="-1" aria-label="Previous page"'+(V.p?'':' disabled')+'>'+I.l+'</button>Page '+(V.p+1)+' of '+pn+'<button type="button" data-dvpg="1" aria-label="Next page"'+(V.p<pn-1?'':' disabled')+'>'+I.r+'</button></span></div>';
 if(!n)b='<div class="dv-tb"><div class="dv-none"><b>No jobs today</b><span>A job opens here when Logistics plans a collection for you.</span></div></div>';
 else if(V.v==='grid')b='<div class="dv-grid">'+P.map(function(j){return'<article class="dv-card"><span class="dv-l">Your job today</span><div class="dv-id"><span class="dv-reg">'+j.reg+'</span><span class="dv-sub">'+esc(j.sub)+'</span></div><h3>'+j.t+'</h3>'
   +'<div class="dv-sec"><span class="dv-l">Where the bus is</span><span class="dv-ad">'+esc(j.where)+'</span>'+maps(j)+site(j)+'</div><div class="dv-sec c"><span class="dv-l">Who to call</span>'+call(j)+'</div>'+goBtn(j)+'<p class="dv-note">'+NOTE+'</p></article>'}).join('')+'</div><div class="dv-pgb">'+pager+'</div>';
 else b='<div class="dv-tb"><div class="dv-th"><span>Reg</span><span>Job</span><span>Where the bus is</span><span>Who to call</span><span></span></div>'+P.map(function(j){return'<div class="dv-tr"><span><span class="dv-reg">'+j.reg+'</span></span><span class="dv-2"><b>'+j.t+'</b><small>'+esc(j.sub)+'</small></span><span class="dv-2"><span class="dv-ad">'+esc(j.where)+'</span>'+maps(j)+site(j)+'</span><span>'+call(j)+'</span>'+goBtn(j)+'</div>'}).join('')+pager+'</div><p class="dv-note l">'+NOTE+'</p>';
 box.innerHTML='<div class="dv-bar"><h2>Today</h2><span>'+n+(n===1?' job':' jobs')+'</span><div class="dv-seg" role="group" aria-label="Jobs layout">'+[['list','List'],['grid','Grid']].map(function(x){var on=V.v===x[0];return'<button type="button" data-dvv="'+x[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+x[1]+'</button>'}).join('')+'</div></div>'+b}
box.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
 if(t.dataset.dvv){V.v=t.dataset.dvv;V.p=0;try{sessionStorage.setItem('eqDrvView',V.v)}catch(x){}draw();var s=box.querySelector('[data-dvv="'+V.v+'"]');s&&s.focus();return}
 if(t.dataset.dvpg){V.p+=+t.dataset.dvpg;draw();return}
 if(t.dataset.dvopen)open(t.dataset.dvopen)});

/* ---------- the form panel ---------- */
var dim=document.createElement('div');dim.className='dv-dim';var drw=document.createElement('aside');drw.className='drw dvf';drw.setAttribute('role','dialog');drw.setAttribute('aria-modal','true');drw.setAttribute('aria-labelledby','dvT');drw.inert=true;
var pick=document.createElement('input');pick.type='file';pick.accept='image/*';pick.hidden=true;root.append(dim,drw,pick);
var S=null,PX=window.eqPhoto;
function A(id){return S.a[id]}
/* lines that open because of an earlier answer: a failed check needs a photo, a defect needs 2 photos and a note */
function linesOf(i){var s=F[S.f].steps[i-1],out=s.L.slice();
 if(s.L[0]&&s.L[0].def){var q=s.L[0].id;
  if(S.f===1)F[1].steps.slice(0,i-1).forEach(function(p){p.L.forEach(function(x){if(x.k==='pf'&&A(x.id)==='n'&&!(x.fit&&A(x.id+'f')!=='y')){var sh=x.sh||x.l.split(/[,(]/)[0].trim();out.push({k:'photo',id:x.id+'p',step:i,l:x.cl?sh+' photo of the cluster':'Photo of the fault',lab:sh+(x.cl?' photo of the cluster':', photo of the fault'),gr:(x.sh||sh)+(/^No /.test(sh)&&!x.sh?': failed':' failed')+' in step '+x.step,note:x.id+'n'})}})});
  if(A(q)==='y')for(var d=1;d<=(S.a._d||1);d++){var W=S.f===1?'Defect ':'Damage ';out.push({k:'photo',id:'d'+d+'w',step:i,l:'Wide shot',lab:W+d+', wide shot',dn:d},{k:'photo',id:'d'+d+'c',step:i,l:'Close-up',lab:W+d+', close-up',dn:d},{k:'text',id:'d'+d+'t',step:i,l:'What and where',lab:W+d+', what and where',dn:d})}}
 return out}
function err(x){var v=A(x.id);if(!v)return'';var n=x.odo?int(v):num(v);
 if(x.odo===1){return S.j.min&&n<S.j.min?'This is lower than the '+km(S.j.min)+' km Bilvision had. Check the reading.':''}
 if(x.odo===3)return S.j.km&&n<S.j.km?'This is lower than the '+km(S.j.km)+' km when it came to the depot. Check the reading.':'';
 if(x.odo===2)return S.j.km&&n<S.j.km?'This is lower than the '+km(S.j.km)+' km at pickup. Check the reading.':'';
 if(isNaN(n)||n<x.min||n>x.max)return'Enter a number from '+x.min+' to '+x.max+'.';return''}
function isOpen(x){var v=A(x.id);if(x.fit){var f=A(x.id+'f');if(!f)return true;if(f==='n')return false}
 if(x.k==='multi')return!v||!v.length;if(x.k==='num')return!v||!!err(x);if(x.k==='text')return!v||!v.trim();if(x.k==='o3')return!v||(v!=='ok'&&!(A(x.id+'n')||'').trim());return!v}
function tally(i){var ls=linesOf(i),o=ls.filter(isOpen);return{n:ls.length,open:o,done:ls.length-o.length}}
function all(){var st=F[S.f].steps,r={n:0,done:0,open:[]};st.forEach(function(s,i){if(s.rev)return;var t=tally(i+1);r.n+=t.n;r.done+=t.done;r.open=r.open.concat(t.open)});return r}
function save(){S.ok=saveDraft(S.j,S.a);var m=drw.querySelector('.dv-sv');if(m&&!F[S.f].steps[S.s-1].rev)m.textContent=savedTx()}
function savedTx(){return S.ok===false?'Not saved on this device':'Saved on this device'}

function opt(id,v,lab,cls,big){var on=S.a[id]===v;return'<button type="button" class="dv-o '+(on?'on '+cls:'')+(big||'')+'" data-set="'+id+'" data-v="'+v+'" aria-pressed="'+on+'">'+lab+'</button>'}
function yn(id,miss,lab){return'<span class="dv-os'+(miss?' miss':'')+'" role="group" aria-label="'+esc(lab)+'">'+opt(id,'y','Yes','',' w')+opt(id,'n','No','bad',' w')+'</span>'}
function visited(x){return !!(S.a._v&&S.a._v[x.step])}
function miss(x){return visited(x)&&isOpen(x)}
function req(x){return x.q?'<em aria-hidden="true">*</em>':''}
function numIn(x,off,cls){var e=err(x);return'<span class="dv-in '+(cls||'')+(off?' off':'')+(e?' bad':miss(x)?' miss':'')+'"><input data-in="'+x.id+'" inputmode="'+(x.odo||x.whole?'numeric':'decimal')+'" autocomplete="off" aria-label="'+esc(x.l)+(x.u?', '+x.u:'')+'" placeholder="'+(x.whole?'':'0')+'" value="'+esc(A(x.id)||'')+'"'+(off?' disabled':'')+(e?' aria-invalid="true"':'')+'>'+(x.u?'<i>'+x.u+'</i>':'')+'</span>'}
function errTx(x){return'<span class="dv-er" data-er="'+x.id+'" role="alert">'+esc(err(x))+'</span>'}
function tile(x,cls){var on=!!A(x.id),off=x.fit&&A(x.id+'f')==='n';return'<button type="button" class="dv-ph '+(cls||'')+(on?' on':'')+(PX.id(A(x.id))?' pic':'')+(off?' off':'')+'" data-ph="'+x.id+'"'+(off?' disabled':'')+' aria-label="'+esc((x.lab||x.l)+(on?PX.id(A(x.id))?', photo added. Open it':', photo added. Change it':', add photo'))+'">'+(on?PX.pic(A(x.id),I.ck+'Photo added'):I.cam+'Add photo')+'</button>'}
/* the photo of the fuel gauge from Form 1 */
function fuel(){var B=read(FK),G=flowLg(B),D=read(DK)[S.reg],r=S.j.flow?G&&G.f1:D&&D.f1,v=r&&r.a&&r.a[F[1].steps[0].L[6].id],t=I.ck+'Photo from pickup';return PX.id(v)?'<button type="button" class="dv-ph on still pic"'+PX.view(v,'Fuel level at pickup')+' aria-label="Open the photo: fuel level at pickup">'+PX.pic(v,t)+'</button>':'<span class="dv-ph on still">'+t+'</span>'}
function tileBox(x){return'<div class="dv-t" data-line="'+x.id+'">'+tile(x)+'<span class="c">'+esc(x.l)+'</span>'+(x.fit?'<span class="fq">'+x.fit+'</span>'+yn(x.id+'f',visited(x)&&!A(x.id+'f'),x.l+'. '+x.fit).replace('dv-os','dv-os sm'):'')+'</div>'}
function row(x){var off=x.fit&&A(x.id+'f')!=='y',v=A(x.id),ctl='',aft='',ms=miss(x);
 if(x.k==='yn')ctl=yn(x.id,ms,x.l);
 else if(x.k==='pf')ctl='<span class="dv-os'+(ms&&!off?' miss':'')+(off?' off':'')+'" role="group" aria-label="'+esc(x.l)+'">'+opt(x.id,'y','Pass','')+opt(x.id,'n','Fail','bad')+'</span>';
 else if(x.k==='o3')ctl='<span class="dv-os'+(ms&&!off&&!v?' miss':'')+(off?' off':'')+'" role="group" aria-label="'+esc(x.l)+'">'+opt(x.id,'ok','OK','')+opt(x.id,'at','Attention','att')+opt(x.id,'fa','Failed','bad')+'</span>';
 else if(x.k==='num')ctl=numIn(x,off);
 else if(x.k==='sel')ctl='<span class="dv-in'+(ms?' miss':'')+'"><select data-in="'+x.id+'" aria-label="'+esc(x.l)+'"><option value="">Choose</option>'+x.o.map(function(o){return'<option'+(v===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select></span>';
 if(off&&ctl)ctl=ctl.replace(/<button /g,'<button disabled ');
 if(x.k==='pf'&&v==='n'&&!off)aft='<div class="dv-warn">'+(x.cl?esc(x.sh)+(x.sh==='Coolant temperature'?' is out of range':x.sh==='Red warning'?' is on the cluster':' is on')+'. Add a photo of the cluster':'This line failed. Add a photo of the fault')+' and a short note in Defect documentation (step 9).</div>';
 if(x.k==='o3'&&v&&v!=='ok'&&!off)aft='<div class="dv-warn"><label for="'+x.id+'n">Add a short note so the workshop can check it.</label><input id="'+x.id+'n" data-in="'+x.id+'n" autocomplete="off" value="'+esc(A(x.id+'n')||'')+'"></div>';
 return'<div class="dv-row'+(x.fit?' fit':'')+(x.k==='num'?' n':'')+'" data-line="'+x.id+'"><span class="t"><span>'+esc(x.l)+'</span>'+(x.h?'<small>'+esc(x.h)+'</small>':'')+(x.fit?'<span class="fr"><small>'+x.fit+'</small>'+yn(x.id+'f',visited(x)&&!A(x.id+'f'),x.l+'. '+x.fit)+'</span>':'')+(x.k==='num'?errTx(x):'')+'</span>'+ctl+'</div>'+aft+(x.h2?'<p class="dv-h2">'+esc(x.h2)+'</p>':'')}
function opts(x){var v=A(x.id)||[],m=x.k==='multi';return'<div class="dv-chs c'+x.c+(miss(x)?' miss':'')+'" role="'+(m?'group':'radiogroup')+'" aria-label="'+esc(x.l)+'">'+x.o.map(function(o){var on=m?v.indexOf(o)>-1:v===o;return'<button type="button" class="dv-ch'+(on?' on':'')+'" role="'+(m?'checkbox':'radio')+'" aria-checked="'+on+'" data-'+(m?'mul':'set')+'="'+x.id+'" data-v="'+esc(o)+'"><i>'+(on?I.ck:'')+'</i>'+esc(o)+'</button>'}).join('')+'</div>'}
function fld(x,b){return'<div class="dv-f" data-line="'+x.id+'"><span class="t">'+esc(x.l)+req(x)+'</span>'+(x.h?'<small>'+esc(x.h)+'</small>':'')+b+(x.h2?'<small class="a">'+esc(x.h2)+'</small>':'')+'</div>'}
function cap(t,b){return'<div class="dv-cap"><span class="dv-l">'+esc(t)+'</span>'+(b||'')+'</div>'}
function body(){var s=F[S.f].steps[S.s-1],l=linesOf(S.s),h='';
 if(S.q)return found();
 if(s.rev)return review();
 if(s.sum)return summary();
 if(s.rec){return'<div class="dv-bus"><b>'+S.j.reg+'</b><span>VIN '+esc(S.j.vin)+'</span></div>'+row(l[0]).replace('dv-row','dv-row nb')+fld(l[1],opts(l[1]))+fld(l[2],opts(l[2]))+fld(l[3],opts(l[3]))
  +'<div class="dv-2c">'+fld(l[4],'<button type="button" class="dv-loc'+(miss(l[4])?' miss':'')+'" data-gps="'+l[4].id+'">'+I.pin+(A(l[4].id)?'Update location':'Save location')+'</button><small class="a">'+(A(l[4].id)?esc(A(l[4].id)):'Save it when you stand at the bus.')+'</small>')+fld(l[5],numIn(l[5],0,'full')+errTx(l[5]))+'</div>'+fld(l[6],tile(l[6],'big'))}
 if(s.back){return'<div class="dv-bus"><b>'+S.j.reg+'</b><span>VIN '+esc(S.j.vin)+'</span></div><div class="dv-2c">'+fld(l[0],numIn(l[0],0,'full')+errTx(l[0]))+fld(l[1],'<button type="button" class="dv-loc'+(miss(l[1])?' miss':'')+'" data-gps="'+l[1].id+'">'+I.pin+(A(l[1].id)?'Update location':'Save location')+'</button><small class="a">'+(A(l[1].id)?esc(A(l[1].id)):'Save it when you hand the bus over.')+'</small>')+'</div>'
  +fld(l[2],'<span class="dv-in full'+(miss(l[2])?' miss':'')+'"><input data-in="'+l[2].id+'" autocomplete="off" aria-label="'+esc(l[2].l)+'" value="'+esc(A(l[2].id)||'')+'"></span>')+fld(l[3],opts(l[3]))+fld(l[4],opts(l[4]))}
 if(s.arr){return cap('Arrival record')+'<div class="dv-ah"><span></span><span class="dv-l">At pickup</span><span class="dv-l">At arrival</span></div>'
  +l.map(function(x,i){return'<div class="dv-ar" data-line="'+x.id+'"><span class="t"><span>'+esc(x.l)+'</span><small>'+esc(x.h)+'</small>'+(x.k==='num'?errTx(x):'')+'</span><span class="p">'+(i===0?(S.j.km?km(S.j.km)+' km':''):i===1?fuel():'')+'</span>'+(x.k==='photo'?tile(x):x.k==='num'?numIn(x,0,'full'):row(x).match(/<span class="dv-in[\s\S]*?<\/select><\/span>/)[0].replace('dv-in','dv-in full'))+'</div>'}).join('')}
 if(s.photos){var gs=[];l.forEach(function(x){var g=gs.filter(function(y){return y.n===x.g})[0];if(!g)gs.push(g={n:x.g,L:[]});g.L.push(x)});
  return gs.map(function(g){return'<section class="dv-pg2">'+cap(g.n,'<button type="button" class="dv-mk m" data-bulk="'+g.n+'">'+I.cam+'Add up to '+g.L.length+' at once</button>')+'<div class="dv-ts">'+g.L.map(tileBox).join('')+'</div></section>'}).join('')}
 if(s.L[0].def){var q=l[0];h=cap(s.n)+row(q);
  if(A(q.id)==='y'){for(var d=1;d<=(S.a._d||1);d++){var D=l.filter(function(x){return x.dn===d});h+='<section class="dv-dd">'+cap((S.f===1?'Defect ':'Damage ')+d,(S.a._d||1)>1?'<button type="button" class="dv-tx" data-rmd="'+d+'">Remove</button>':'')+'<div class="dv-ts">'+tileBox(D[0])+tileBox(D[1])+'<div class="dv-nt" data-line="'+D[2].id+'"><label for="'+D[2].id+'">What and where</label><textarea id="'+D[2].id+'" data-in="'+D[2].id+'" rows="3" class="'+(miss(D[2])?'miss':'')+'" placeholder="'+(S.f===1?'e.g. scratch on the rear bumper, left':'e.g. stone chip on the windscreen, right')+'">'+esc(A(D[2].id)||'')+'</textarea></div></div></section>'}
   h+='<button type="button" class="dv-mk add" data-addd>Add another '+(S.f===1?'defect':'damage')+'</button>'}
  l.filter(function(x){return x.gr}).forEach(function(x){h+='<section class="dv-dd">'+cap(x.gr)+'<div class="dv-ts">'+tileBox(x)+'<div class="dv-nt"><label for="'+x.note+'">Short note</label><textarea id="'+x.note+'" data-in="'+x.note+'" rows="3">'+esc(A(x.note)||'')+'</textarea></div></div></section>'});return h}
 var mk=l.filter(function(x){return x.k==='pf'||x.k==='o3'}),lab=S.f===1?'Pass':'OK';
 return(s.h?'<p class="dv-h">'+esc(s.h)+'</p>':'')+cap(s.cap||s.n,mk.length>1&&!s.nomark?'<button type="button" class="dv-mk" data-mark>Mark all '+mk.length+' as '+lab+'</button>':'')+l.map(row).join('')}
/* distance = odometer at arrival minus pickup; the drive time is a sample at 77 km/h until the tracker is connected */
function summary(){var o=F[2].steps[1].L[0],v=A(o.id),d=v&&!err(o)&&S.j.km?int(v)-S.j.km:S.j.trip||0,m=Math.floor(d/77*60),tp=A(F[2].top),z='–';
 return'<div class="dv-cap"><span class="dv-l">Drive summary</span><span class="dv-auto">Filled in for you</span></div><div class="dv-st">'+[['Distance',d?km(d)+' km':z],['Drive time',d?(m>=60?Math.floor(m/60)+' h ':'')+m%60+' min':z],['Avg speed',d?'77 km/h':z]].map(function(x){return'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'</div>'
 +'<div class="dv-rt"><div class="a"><span>From</span><b>'+esc(S.j.from)+'</b></div><div class="b"><span>To</span><b>'+esc(DEPOT)+'</b></div><div class="s"><b>Top speed</b><small>'+(tp&&!err(F[2].steps[2].L[1])?esc(tp)+' km/h':'Not recorded yet. You add it in step 3.')+'</small></div></div><p class="dv-h">It updates until you hand in Form 2.</p>'}
function goRow(x){return'<div class="dv-op"><span class="t"><span>'+esc(x.lab||x.l)+'</span><small>Step '+x.step+' · '+esc(F[S.f].steps[x.step-1].n)+'</small></span><button type="button" class="dv-gb" data-goto="'+x.id+'" data-st="'+x.step+'" aria-label="Go to '+esc(x.lab||x.l)+'">Go</button></div>'}
function found(){var q=S.q.toLowerCase(),r=[];F[S.f].steps.forEach(function(s,i){if(!s.rev)linesOf(i+1).forEach(function(x){if(((x.lab||x.l)+' '+s.n).toLowerCase().indexOf(q)>-1)r.push(x)})});
 return cap(r.length+(r.length===1?' line found':' lines found'))+(r.length?'<div>'+r.map(goRow).join('')+'</div>':'<p class="dv-h">No lines match “'+esc(S.q)+'”. Try another word, or clear the search.</p>')}
function review(){var t=all(),n=t.open.length,N=F[S.f].n;
 return'<div class="dv-sum'+(n?'':' ok')+'"><b>'+(n?n+(n===1?' line':' lines')+' left to fill':N.charAt(0).toUpperCase()+N.slice(1)+' is complete')+'</b><small>'+(n>1?'Tap Go to open each one. You can hand in '+N+' when all are filled.':n?'Tap Go to open it. You can hand in '+N+' when it is filled.':'Every line is filled. Check the sections below, then hand in '+N+'.')+'</small></div>'
 +(n?'<div class="dv-gp"><span class="dv-l b">Still open</span><div>'+t.open.map(goRow).join('')+'</div></div>':'')
 +'<div class="dv-gp"><span class="dv-l b">By section</span><div>'+F[S.f].steps.map(function(s,i){if(s.rev)return'';var c=tally(i+1),m=c.open.length;return'<div class="dv-sr"><i>'+(i+1)+'</i><span class="t">'+esc(s.n)+'</span><span class="'+(m?'mi':'ok')+'">'+(m?m+' missing':'Complete')+'</span><span class="c">'+(s.sum?'Auto':c.done+'/'+c.n)+'</span><button type="button" data-st="'+(i+1)+'" data-goto="" aria-label="'+(s.sum?'View ':'Edit ')+esc(s.n)+'">'+(s.sum?'View':'Edit')+'</button></div>'}).join('')+'</div></div>'}
function head(){var st=F[S.f].steps,t=all(),n=t.open.length,nx=st[S.s],s=st[S.s-1];
 return'<div class="dv-sn">Step '+S.s+' of '+st.length+'</div><div class="dv-pr" role="progressbar" aria-label="Lines filled" aria-valuemin="0" aria-valuemax="'+t.n+'" aria-valuenow="'+t.done+'"><i style="width:'+Math.max(.3,t.done/t.n*100)+'%"></i></div><nav class="dv-sp" aria-label="Steps">'+st.map(function(x,i){var k=i+1,cur=k===S.s,o=x.rev?1:tally(k).open.length,v=S.a._v&&S.a._v[k],c=cur?'cur':x.rev?'':!o&&(v||!x.sum)?'ok':o&&v?'mi':'';return'<button type="button" class="'+c+'" data-st="'+k+'" data-goto="" title="'+esc(x.n)+'" aria-label="Step '+k+', '+esc(x.n)+(c==='ok'?', complete':c==='mi'?', '+o+' missing':'')+'"'+(cur?' aria-current="step"':'')+'>'+(c==='ok'?I.ck:k)+'</button>'}).join('')+'</nav>'
 +'<div class="dv-nm"><b>'+esc(s.n)+'</b><span>'+(s.rev?(n?n+(n===1?' line':' lines')+' still open':'Every line is filled'):'Next: '+esc(nx.n))+'</span></div>'}
function foot(){var st=F[S.f].steps,s=st[S.s-1],n=s.rev?all().open.length:0;
 return'<span class="dv-sv">'+(s.rev?(n?'Fill the '+(n>1?n+' open lines':'open line')+' to hand in':'Ready to hand in'):savedTx())+'</span>'+(S.s>1?'<button type="button" class="dv-bk" data-step="-1">Back</button>':'')+(s.rev?'<button type="button" class="dv-nx" data-hand'+(n?' disabled':'')+'>'+(S.f===3?'Save the handover':'Hand in '+F[S.f].n)+'</button>':'<button type="button" class="dv-nx" data-step="1">Next: '+esc(st[S.s].n)+'</button>')}
function q(s){return drw.querySelector(s)}
function sync(){q('.dv-head').innerHTML=head();q('.dv-foot').innerHTML=foot()}
function paint(top){var b=q('.dv-body'),y=b.scrollTop,f=document.activeElement,k=null;if(f&&b.contains(f))k=['set','mul','ph','gps','in','goto'].map(function(n){return f.dataset[n]!==undefined?'[data-'+n+'="'+f.dataset[n]+'"]'+(f.dataset.v!==undefined?'[data-v="'+f.dataset.v+'"]':''):''}).filter(Boolean)[0];
 b.innerHTML='<div class="dv-in0">'+body()+'</div>';b.scrollTop=top?0:y;sync();if(k){var e=b.querySelector(k);e&&e.focus({preventScroll:true})}}
function toStep(k,id){if(k!==S.s)(S.a._v=S.a._v||{})[S.s]=1;S.s=k;S.a._s=k;S.q='';q('#dvQ').value='';save();paint(1);
 if(id){(S.a._v=S.a._v||{})[k]=1;paint(1);var e=b0(id);if(e){e.scrollIntoView({block:'center'});var c=e.querySelector('button:not([disabled]),input:not([disabled]),select,textarea');c&&c.focus({preventScroll:true})}}else q('.dv-body').focus({preventScroll:true})}
function b0(id){return drw.querySelector('[data-line="'+id+'"]')}
function open(reg){var j=job(reg);if(!j)return;if(j.lock){toast({type:'info',title:'Not cleared to leave yet',msg:'The office tells you when the bus can go back.'});return}var f=j.f;S={j:j,f:f,a:loadDraft(j),q:'',last:document.activeElement,reg:reg};S.s=Math.min(S.a._s||1,F[f].steps.length);
 /* source mode comes from the logistics plan */
 if(f===1){var sm=F[1].steps[0].L[3].id;if(!S.a[sm])S.a[sm]=j.how&&/truck/i.test(j.how)?'Trailered':'Self-driven'}
 drw.innerHTML='<div class="dh"><div style="flex:1;min-width:0"><h3 id="dvT">'+F[f].t+'</h3><p>You own this step</p></div><div class="hb"><button class="ib" type="button" data-close aria-label="Close" title="Close (Esc)">'+I.x+'</button></div></div>'
 +'<div class="dv-top"><label class="dv-q">'+I.find+'<input type="search" id="dvQ" placeholder="Search for a line" aria-label="Search for a line"></label><div class="dv-head"></div></div><div class="dv-body" tabindex="-1"></div><div class="dv-foot"></div>';
 paint(1);drw.inert=false;document.body.classList.add('dv-open');setTimeout(function(){q('.dv-nx')&&q('.dv-body').focus({preventScroll:true})},60)}
function close(){if(!S)return;var r=S.reg,l=S.last;S=null;document.body.classList.remove('dv-open');drw.inert=true;draw();var b=box.querySelector('[data-dvopen="'+r+'"]')||(l&&l.isConnected?l:null);b&&b.focus({preventScroll:true});if(/^#driver-/.test(location.hash))history.replaceState(null,'','#grid')}
dim.addEventListener('click',close);
document.addEventListener('keydown',function(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();if(S.q){S.q='';q('#dvQ').value='';paint(1)}else close();return}
 if(e.key==='Tab'){var a=[].filter.call(drw.querySelectorAll('button,input,select,textarea'),function(x){return!x.disabled&&x.offsetParent}),z=a[a.length-1];if(e.shiftKey&&(document.activeElement===a[0]||document.activeElement===q('.dv-body'))){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a[0].focus()}}});
function lineBy(id){for(var i=1;i<=F[S.f].steps.length;i++){var r=linesOf(i).filter(function(x){return x.id===id})[0];if(r)return r}}
var want=null;
function photo(ids){want=ids;pick.multiple=ids.length>1;pick.value='';pick.click()}
/* the picture is kept by photos.js; the answer is a reference to it */
pick.addEventListener('change',function(){if(!S||!want||!pick.files.length)return;var fs=[].filter.call(pick.files,function(f){return/^image\//.test(f.type)});if(!fs.length){toast({type:'error',title:'That file is not a picture',msg:'Choose a JPG, PNG or WebP image.'});return}
 var w=want,s=S,m=q('.dv-sv');want=null;if(m)m.textContent=w.length>1&&fs.length>1?'Saving the photos':'Saving the photo';
 PX.add(fs.slice(0,w.length)).then(function(vs){if(S!==s){toast({type:'warning',title:'The photo was not added',msg:'The form was closed before it was saved. Open the form and add it again.'});return}var k=0;vs.forEach(function(v){if(v)S.a[w[k++]]=v});if(w.length>1&&fs.length>w.length)toast({type:'info',title:'Only '+w.length+' photos were added',msg:'The rest did not fit in this section.'});save();PX.redraw(paint)})});
drw.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!S||t.disabled)return;var d=t.dataset,a=S.a;
 if('close'in d){close();return}
 if('goto'in d){toStep(+d.st,d.goto);return}
 if(d.step){toStep(S.s+ +d.step);return}
 if(d.set){a[d.set]=d.v;save();paint();return}
 if(d.mul){var v=(a[d.mul]||[]).slice(),i=v.indexOf(d.v);if(i>-1)v.splice(i,1);else v=d.v==='None'?['None']:v.filter(function(x){return x!=='None'}).concat(d.v);a[d.mul]=v;save();paint();return}
 if(d.gps){var n=new Date();a[d.gps]='Saved at '+two(n.getHours())+':'+two(n.getMinutes())+', '+S.j.ad;save();paint();return}
 if(d.ph){var pk=PX.id(a[d.ph]),pl=lineBy(d.ph);if(pk)PX.open(pk,pl?pl.lab||pl.l:'Photo',function(){photo([d.ph])});else photo([d.ph]);return}
 if(d.bulk){var B=linesOf(S.s).filter(function(x){return x.g===d.bulk&&!(x.fit&&a[x.id+'f']==='n')}),o=B.filter(function(x){return!a[x.id]});photo((o.length?o:B).map(function(x){return x.id}));return}
 if('mark'in d){linesOf(S.s).forEach(function(x){if(x.k!=='pf'&&x.k!=='o3')return;if(x.fit){if(a[x.id+'f']==='n')return;a[x.id+'f']='y'}a[x.id]=x.k==='pf'?'y':'ok'});save();paint();return}
 if('addd'in d){a._d=(a._d||1)+1;save();paint();var nw=b0('d'+a._d+'w');nw&&nw.scrollIntoView({block:'nearest'});return}
 if(d.rmd){for(var k=+d.rmd;k<a._d;k++)['w','c','t'].forEach(function(s){a['d'+k+s]=a['d'+(k+1)+s]});['w','c','t'].forEach(function(s){delete a['d'+a._d+s]});a._d--;save();paint();return}
 if('hand'in d)hand()});
drw.addEventListener('input',function(e){var i=e.target;if(!S)return;if(i.id==='dvQ'){S.q=i.value.trim();paint(1);return}
 var id=i.dataset.in;if(!id)return;var x=lineBy(id);if(x&&x.odo){var v=i.value.replace(/[^\d]/g,'');i.value=v?km(v):''}else if(x&&x.k==='num')i.value=i.value.replace(x.whole?/[^\d]/g:/[^\d.,]/g,'');
 S.a[id]=i.value;save();var w=i.closest('.dv-in');if(w)w.classList.remove('miss','bad');i.classList.remove('miss');var er=q('[data-er="'+id+'"]');if(er)er.textContent='';sync()});
drw.addEventListener('focusout',function(e){var i=e.target;if(!S||!i.dataset||!i.dataset.in)return;var x=lineBy(i.dataset.in),er=x&&x.k==='num'&&err(x);if(er){i.closest('.dv-in').classList.add('bad');i.setAttribute('aria-invalid','true');var s=q('[data-er="'+x.id+'"]');if(s)s.textContent=er}else i.removeAttribute('aria-invalid')});

/* ---------- hand in ---------- */
function low(s){return/^[A-Z][A-Z]/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)}
/* what the depot manager and the workshop have to know, in plain words */
function flags(){var a=S.a,o=[];F[S.f].steps.forEach(function(s,i){linesOf(i+1).forEach(function(x){if(x.fit&&a[x.id+'f']!=='y')return;
  if(x.k==='pf'&&a[x.id]==='n'){var n=(a[x.id+'n']||'').trim();o.push('Failed at pickup: '+low(x.sh||x.l)+(n?' ('+n+')':''))}
  if(x.k==='o3'&&a[x.id]&&a[x.id]!=='ok')o.push((a[x.id]==='fa'?'Failed on the drive: ':'Attention: ')+low(x.l)+' ('+a[x.id+'n'].trim()+')');
  if(x.k==='text'&&x.dn&&a[x.id])o.push((S.f===1?'Defect at pickup: ':'Damage on the drive: ')+a[x.id].trim())})});
 if(S.f===1&&a.s1_0==='n')o.unshift('The VIN on the plate does not match');return o}
/* the photos the others need to see: what failed and what is damaged, for the trip back all of them */
function pics(){var a=S.a,o=[],by={};F[S.f].steps.forEach(function(s,i){linesOf(i+1).forEach(function(x){if(x.k!=='photo'||!PX.id(a[x.id]))return;
  if(x.dn){if(!by[x.dn])o.push(by[x.dn]={l:(a['d'+x.dn+'t']||'').trim(),p:[]});by[x.dn].p.push(a[x.id])}
  else if(x.gr){var n=(a[x.note]||'').trim();o.push({l:x.lab.replace(/,? photo of .*/,'')+(n?': '+n:''),p:[a[x.id]]})}
  else if(S.f===3)o.push({l:x.lab||x.l,p:[a[x.id]]})})});return o}
function hand(){if(all().open.length)return;var j=S.j,f=S.f,a=S.a,ok,fl=flags(),clean={};Object.keys(a).forEach(function(k){if(k!=='_v'&&k!=='_s')clean[k]=a[k]});
 var pc=pics(),rec={at:stamp(),by:j.drv||'Driver',flags:fl,a:clean,pics:pc};if(f===1)rec.km=a[F[1].steps[0].L[5].id];
 if(f===3){var FB=read(FK),GB=flowLg(FB),TB=GB&&window.eqReturn(FB.projects[REG]),h=F[3].steps[0].L;if(!TB||!TB.go){toast({type:'error',title:'This job has changed',msg:'The office changed or closed it. Your answers were not handed in.'});close();return}
  var B=GB.del.ret;B.home={at:rec.at,by:rec.by,km:a[h[0].id],loc:a[h[1].id],who:a[h[2].id].trim(),keys:a[h[3].id],papers:a[h[4].id].join(', '),flags:fl,a:clean,pics:pc};delete B.df;ok=write(FK,FB)}
 else if(j.flow){var FL=read(FK),G=flowLg(FL);if(!G||G.del){toast({type:'error',title:'This job has changed',msg:'Logistics changed or closed it. Your answers were not handed in.'});close();return}
  if(f===1)G.f1=rec;else{var ar=F[2].steps[1].L;G.f2=rec;G.del={date:dstr(new Date()),km:a[ar[0].id],bay:a[ar[2].id],key:a[ar[3].id],def:(G.f1&&G.f1.flags||[]).concat(fl).join('. '),at:rec.at,by:G.drv}}
  if(G.df)delete G.df[f];ok=write(FK,FL)}
 else{var D=read(DK),s=D[j.reg]=D[j.reg]||{};if(f===1)s.f1={at:rec.at,km:int(rec.km),flags:fl,a:clean,pics:pc};else{var r2=F[2].steps[1].L;s.f2={at:rec.at,date:dstr(new Date()),km:a[r2[0].id],bay:a[r2[2].id],key:a[r2[3].id],from:j.from,def:(s.f1&&s.f1.flags||[]).concat(fl).join('. '),a:clean,pics:pc}}if(s.d)delete s.d[f];ok=write(DK,D)}
 if(!ok){toast({type:'error',title:(f===3?'The handover':F[f].n)+' could not be saved',msg:'This device is out of space. Try again.'});return}
 close();toast({type:'success',title:(f===3?'Handover':F[f].n)+' handed in · '+j.reg,msg:f===3?'The bus is back at the seller. The return is closed.':f===1?'Drive to the depot, then file the arrival report (Form 2).':'Next: the depot manager signs for the bus.'})}

/* ---------- show this view only while View as is Driver ---------- */
var h1=hd.querySelector('h1'),sub=hd.querySelector('h1+p'),T0=[h1.textContent,sub.textContent];
function role(r){var on=r==='Driver',b=document.body;if(on&&b.classList.contains('vorb')){var g=document.querySelector('.ivt [data-iv="grid"]');g&&g.click()}
 if(on===b.classList.contains('dv'))return;b.classList.toggle('dv',on);document.documentElement.classList.toggle('dv-z',on);h1.textContent=on?'Your jobs':T0[0];sub.textContent=on?'What to collect, where, and who to call.':T0[1];if(on)draw();else if(S)close()}
var set0=window.eqRoleSet;if(set0)window.eqRoleSet=function(r,s){set0(r,s);role(r)};
function hash(){var m=/^#driver-([A-Z0-9]+)$/i.exec(location.hash);if(m){if(window.eqRoleSet)eqRoleSet('Driver',1);else role('Driver');if(!S)open(m[1].toUpperCase())}else if(document.body.classList.contains('dv'))role('Driver')}
var r0;try{r0=localStorage.getItem('eqRole')}catch(e){}role(r0||'');
addEventListener('hashchange',function(){setTimeout(hash,0)});hash();
addEventListener('storage',function(e){if((e.key===FK||e.key===DK)&&document.body.classList.contains('dv')&&!S)draw()});
})();
