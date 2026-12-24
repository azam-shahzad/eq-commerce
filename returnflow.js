/* The return of a bus to the seller, after Sales decided "Send it back to the seller" (salesdecide.js).
   Kept in eqFlow: projects.NOT119.lg.del.ret = {seller, no[], back[], ok, agr, set, trip, home}.
   trip = Logistics' plan (logistics.html#return-NOT119), home = the driver's handover to the seller (mywork.html#driver-NOT119).
   Stages (Figma, Damage and exits): Talking to the seller, Waiting for the approver's sign-off, Return under way, closed.
   The stage itself is worked out in bellflow.js: window.eqReturn(project). */
(function(){
var REG='NOT119',P=null,W='';
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function $(s){return document.querySelector(s)}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function read(){try{return JSON.parse(localStorage.getItem('eqFlow')||'{}')}catch(e){return{}}}
function proj(F){return F.projects&&F.projects[REG]||null}
function kr(n){return String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')}
function num(v){return +String(v||'').replace(/[^\d]/g,'')||0}
function stamp(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return d.getDate()+' '+MON[d.getMonth()]+', '+p(d.getHours())+':'+p(d.getMinutes())}
function iso(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dfm(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?+m[3]+' '+MON[m[2]-1]+' '+m[1]:''}
function low(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function seller(F){var J=proj(F),a=J.pa||((F.deals||{})[REG]||{}).pa||{};return{co:a.seller||'the seller',who:a.signer&&a.signer.name||''}}
function paid(J){return J.pay&&+J.pay.amt||0}
function fld(id,l,body,err,hint){return'<div class="f" id="'+id+'F"><label for="'+id+'">'+l+'</label>'+body+(hint?'<span class="rf-h">'+hint+'</span>':'')+'<span class="err" role="alert">'+err+'</span></div>'}
function apv(J){return window.eqApprover(J.lg.del.dec.by||'Omer Duranni')}
function st(i,t,s,ok,now){return'<div class="'+(ok?'ok':now?'now':'')+'"><i aria-hidden="true">'+(ok?'✓':i)+'</i><span><b>'+t+'</b>'+s.map(function(x){return'<small>'+x+'</small>'}).join('')+'</span></div>'}
function form(F,J,T,R){var S=seller(F),p=paid(J),h='';
 if(T.k==='talk'){h='<div class="rf-fm"><h4>What did the seller say?<small>Omer Duranni · Sales</small></h4><div class="sd-os" role="radiogroup" aria-label="What did the seller say?" id="rfO">'
  +[['yes','They take the bus back',apv(J).name+' then approves the return.'],['no','They refuse','The return stays open. You can talk again or change the decision.']].map(function(o,i){var on=W===o[0];return'<button type="button" class="sd-o'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!W&&!i)?0:-1)+'" data-rfw="'+o[0]+'"><i aria-hidden="true"></i><span><b>'+o[1]+'</b><small>'+o[2]+'</small></span></button>'}).join('')+'</div>';
  if(W==='yes')h+=fld('rfAmt','What they pay back, SEK<em>*</em>','<input id="rfAmt" inputmode="numeric" autocomplete="off">','Enter the amount the seller pays back.',p?'We paid '+kr(p)+' SEK.':'')+'<div class="sd-bx am" id="rfLow" hidden><b></b><small>The approver sees this.</small></div>';
  if(W)h+=fld('rfNt',(W==='no'?'Why do they refuse?<em>*</em>':'What was agreed<em>*</em>'),'<textarea id="rfNt"></textarea>',W==='no'?'Write what the seller said.':'Write what you and the seller agreed.')+'<div class="rf-ac"><button type="button" class="mint" data-rfgo="'+(W==='no'?'no':'yes')+'">'+(W==='no'?'Save their answer':'Send for approval')+'</button></div>';
  return h+'</div>'}
 if(T.k==='appr')return'<div class="rf-fm"><h4>Approve the return<small>'+apv(J).name+' · '+apv(J).role+'. '+apv(J).why+'</small></h4>'+fld('rfNt','Note to Sales','<textarea id="rfNt"></textarea>','Write what Sales has to change.','Needed when you send it back.')+'<div class="rf-ac"><button type="button" class="gh" data-rfgo="back">Send back to Sales</button><button type="button" class="mint" data-rfgo="ok">Approve the return</button></div></div>';
 if(T.k==='way'){if(!R.agr)h+='<div class="rf-fm"><h4>Signed agreement<small>Omer Duranni · Sales</small></h4><div class="rf-2">'+fld('rfAd','Signed by both sides on<em>*</em>','<input id="rfAd" type="date" max="'+iso()+'">','Pick the day it was signed, today or earlier.')+fld('rfAr','Scrive document<em>*</em>','<input id="rfAr" autocomplete="off">','Enter the document number.')+'</div><div class="rf-ac"><button type="button" class="mint" data-rfgo="agr">Save the agreement</button></div></div>';
  if(!R.set)h+='<div class="rf-fm"><h4>Settlement<small>Qamar Ali · Finance. '+kr(R.seller.amt)+' SEK from '+esc(S.co)+'.</small></h4><div class="rf-2">'+fld('rfSa','Received, SEK<em>*</em>','<input id="rfSa" inputmode="numeric" autocomplete="off">','Enter the full amount: '+kr(R.seller.amt)+' SEK.')+fld('rfSd','Received on<em>*</em>','<input id="rfSd" type="date" max="'+iso()+'">','Pick the day it arrived, today or earlier.')+'</div>'+fld('rfSr','Payment reference<em>*</em>','<input id="rfSr" autocomplete="off">','Enter the reference from the bank or Fortnox.')+'<div class="rf-ac"><button type="button" class="mint" data-rfgo="set">Save the settlement</button></div></div>'}
 return h}
function html(){var F=read(),J=proj(F),T=window.eqReturn(J),V,R,D,S,p,df;if(!T)return'';V=J.lg.del;R=V.ret||{};D=V.dec;S=seller(F);p=paid(J);df=R.seller&&p?p-R.seller.amt:0;
 var no=(R.no||[]).slice().reverse(),bk=(R.back||[]).slice().reverse();
 return'<div class="dx-dh"><div style="min-width:0"><h3 id="dTitle">'+REG+' <span class="dx-p'+(T.k==='appr'?' gold':'')+'">'+T.sk+'</span></h3><p>Return 2026-0006 to '+esc(S.co)+'</p></div>'+P.x+'</div><div class="db dx-db" style="display:flex;flex-direction:column;gap:16px">'
 +'<dl class="sd-kv"><div><dt>Reason</dt><dd>'+esc(D.reason)+'</dd></div><div><dt>Decided</dt><dd>'+esc(D.at)+' by '+esc(D.by)+'</dd></div><div><dt>Contact at the seller</dt><dd>'+esc(S.who||'-')+'</dd></div><div><dt>We paid</dt><dd>'+(p?kr(p)+' SEK':'-')+'</dd></div>'+(R.seller?'<div><dt>They pay back</dt><dd>'+kr(R.seller.amt)+' SEK</dd></div><div><dt>Difference</dt><dd>'+(df>0?kr(df)+' SEK less than we paid':df<0?kr(-df)+' SEK more than we paid':'None')+'</dd></div>':'')+'<div class="w"><dt>What we tell the seller</dt><dd>'+esc(D.why)+'</dd></div></dl>'
 +eqPhoto.panel(eqPhoto.wrong(J.lg).concat([['Driver, back at the seller',R.home&&R.home.pics]]),'Photos')
 +(T.k==='talk'&&bk[0]?'<div class="sd-bx am"><b>Sent back by '+esc(bk[0].by||'Ada Admin')+' '+esc(bk[0].at)+'</b><small>'+esc(bk[0].why)+'</small></div>':'')+(T.k==='talk'&&no[0]?'<div class="sd-bx bad"><b>The seller refused '+esc(no[0].at)+'</b><small>'+esc(no[0].note)+'</small></div>':'')
 +'<div class="rf-st">'+st(1,"Seller's answer",R.seller?['They take the bus back and pay '+kr(R.seller.amt)+' SEK. '+esc(R.seller.at)+' by '+esc(R.seller.by),esc(R.seller.note)]:['Omer Duranni (Sales) talks to '+esc(S.co)+'.'],R.seller,T.k==='talk')
 +st(2,'Approval',R.ok?['Approved '+esc(R.ok.at)+' by '+esc(R.ok.by)].concat(R.ok.note?[esc(R.ok.note)]:[]):[R.seller?'Waiting for '+apv(J).name+'.':'Opens when the seller takes the bus back.'],R.ok,T.k==='appr')
 +st(3,'Signed agreement',R.agr?['Signed '+esc(R.agr.date)+' · Scrive '+esc(R.agr.ref)]:[R.ok?'Omer Duranni (Sales) gets it signed in Scrive.':'Opens when the return is approved.'],R.agr,T.k==='way')
 +st(4,'Settlement',R.set?[kr(R.set.amt)+' SEK received '+esc(R.set.date)+' · '+esc(R.set.ref)]:[R.ok?'Qamar Ali (Finance) records the money.':'Opens when the return is approved.'],R.set,T.k==='way')
 +st(5,'Bus back at the seller',R.home?['Handed over '+esc(R.home.at)+' by '+esc(R.home.by)+'. Received by '+esc(R.home.who)+'.',esc(R.home.km)+' km, keys: '+esc(R.home.keys)+'.'].concat(R.home.flags.map(esc)):R.trip?[esc(R.trip.drv)+' takes it to '+esc(R.trip.to)+' on '+esc(R.trip.date)+'.',T.go?'The driver can leave.':'The driver leaves when the agreement is signed and the money is in.']:[R.ok?'Javad Asghar (Logistics) plans the trip.':'Opens when the return is approved.'],R.home,T.k==='way')+'</div>'
 +(T.k==='done'?'<div class="sd-bx ok"><b>Return closed '+esc(T.at)+'</b><small>'+REG+' has left the stock and the pipeline.</small></div>':form(F,J,T,R)+(T.k==='way'&&(!R.trip||T.go)?'<div class="rf-fm"><h4>Bus back at the seller<small>'+(R.trip?esc(R.trip.drv)+' · Driver. The handover is on the driver’s My Work.':'Javad Asghar · Logistics. The plan is made on the Logistics page.')+'</small></h4><div class="rf-ac"><a class="gh" href="'+(R.trip?'mywork.html#driver-':'logistics.html#return-')+REG+'">'+(R.trip?'Open the driver’s job':'Plan the trip back')+'</a></div></div>':''))
 +'</div><div class="df"><button class="gh" type="button" data-close>Close</button><span style="margin-left:auto"></span>'+(T.k==='talk'||T.k==='appr'?'<a class="gh" style="text-decoration:none" href="sales.html#decide-'+REG+'">Open the decision</a>':'')+'<a class="gh" style="text-decoration:none" href="projects.html#'+REG+'">Open the project</a></div>'}
function open(){W='';var h=html();if(!h)return false;P.open(h);return true}
function redraw(focus){P.draw(html());var e=$(focus||'#drw [data-close]');e&&e.focus({preventScroll:true})}
function go(k){var F=read(),J=proj(F),T=window.eqReturn(J),bad=[];
 var need={yes:'talk',no:'talk',ok:'appr',back:'appr',agr:'way',set:'way'}[k],V=T&&J.lg.del,R=V&&(V.ret=V.ret||{});
 if(!T||T.k!==need||(k==='agr'&&R.agr)||(k==='set'&&R.set)){redraw();if(window.eqToast)eqToast({type:'warning',title:'Not saved',msg:'This return changed in another tab. Check it and try again.'});return}
 function er(id,on){$('#'+id+'F').classList.toggle('bad',on);if(on)bad.push('#'+id)}
 function v(id){var e=$('#'+id);return e?e.value.trim():''}
 function nx(){var n=window.eqReturn(J).nx;return'Next: '+low(n)+'.'}
 var at=stamp(),msg;
 if(k==='yes'){er('rfAmt',!num(v('rfAmt')));er('rfNt',!v('rfNt'));if(!bad.length){R.seller={at:at,by:'Omer Duranni',amt:num(v('rfAmt')),note:v('rfNt')};msg=['Sent for approval',apv(J).name+' approves the return.']}}
 if(k==='no'){er('rfNt',!v('rfNt'));if(!bad.length){(R.no=R.no||[]).push({at:at,by:'Omer Duranni',note:v('rfNt')});msg=['Their answer is saved','Talk to them again or change the decision.']}}
 if(k==='back'){er('rfNt',!v('rfNt'));if(!bad.length){(R.back=R.back||[]).push({at:at,by:apv(J).name,why:v('rfNt'),was:R.seller});delete R.seller;msg=['Sent back to Sales','Omer Duranni talks to the seller again.']}}
 if(k==='ok'){R.ok={at:at,by:apv(J).name,note:v('rfNt')};msg=['Return approved','Next: the signed agreement, the settlement and the trip back.']}
 if(k==='agr'){er('rfAd',!v('rfAd')||v('rfAd')>iso());er('rfAr',!v('rfAr'));if(!bad.length){R.agr={at:at,by:'Omer Duranni',date:dfm(v('rfAd')),ref:v('rfAr')};msg=['Agreement saved',nx()]}}
 if(k==='set'){er('rfSa',num(v('rfSa'))!==R.seller.amt);er('rfSd',!v('rfSd')||v('rfSd')>iso());er('rfSr',!v('rfSr'));if(!bad.length){R.set={at:at,by:'Qamar Ali',amt:num(v('rfSa')),date:dfm(v('rfSd')),ref:v('rfSr')};msg=['Settlement saved',nx()]}}
 if(bad.length){$(bad[0]).focus();return}
 try{localStorage.setItem('eqFlow',JSON.stringify(F))}catch(e){}W='';P.saved();redraw();if(window.eqToast)eqToast({type:'success',title:msg[0]+' · '+REG,msg:msg[1]})}
document.addEventListener('click',function(e){var t=e.target.closest('[data-rfw],[data-rfgo]');if(!t||!P)return;if(t.dataset.rfgo){go(t.dataset.rfgo);return}W=t.dataset.rfw;redraw('[data-rfw='+W+']')});
document.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('[data-rfw]');if(!b||!/^Arrow/.test(e.key))return;e.preventDefault();W=b.dataset.rfw==='yes'?'no':'yes';redraw('[data-rfw='+W+']')});
document.addEventListener('input',function(e){var id=e.target.id||'';if(!/^rf/.test(id))return;var f=$('#'+id+'F');f&&f.classList.remove('bad');
 if(id==='rfAmt'||id==='rfSa'){var n=num(e.target.value);e.target.value=n?kr(n):''}});
/* on change, not on every key: countup.js counts each new number up from 0 */
document.addEventListener('change',function(e){if(e.target.id!=='rfAmt')return;var d=paid(proj(read()))-num(e.target.value),l=$('#rfLow');l.hidden=!(num(e.target.value)&&d>0);l.querySelector('b').textContent=kr(d)+' SEK less than we paid'});
window.eqReturnUI={init:function(o){P=o},open:open};
})();
