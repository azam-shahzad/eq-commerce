/* Sales' decision after the depot handover. Kept on the bus in eqFlow: projects.NOT119.lg.del.decs, newest last;
   lg.del.dec is the one that counts now. {what:'work'|'hold'|'back', at, on, by, why, until, reason}
   Rule (Figma, Administration, Depot and returns): the workshop may grade the bus at G2 meanwhile and the repairs wait,
   or G2 waits as well: window.eqG2Wait in bellflow.js. */
(function(){
var REG='NOT119',BY='Omer Duranni';
var RS=['The seller withdrew','Condition misrepresented','Safety or structural fault','Suspected fraud','Chassis number does not match','Documents missing','Other'];
var OP=[['work','Send it to the workshop','The repairs open after G2 and G3.'],['hold','Put it on hold','The bus stays at the depot. The repairs stay closed until you decide again.'],['back','Send it back to the seller','Opens a return in Damage and exits. The workshop stops.']];
var ST={clean:'Clean',dmg:'New damage',crit:'Critical'};
function $(s){return document.querySelector(s)}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function read(){try{return JSON.parse(localStorage.getItem('eqFlow')||'{}')}catch(e){return{}}}
function stamp(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+', '+p(d.getHours())+':'+p(d.getMinutes())}
function dfm(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?+m[3]+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m[2]-1]+' '+m[1]:''}
function iso(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function low(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
/* '' = nothing to decide, 'due', 'work', 'hold', 'back' */
function state(F){var J=(F||read()).projects,V;J=J&&J[REG];V=J&&J.lg&&J.lg.del;if(!V||!V.cust||!V.sales)return'';return V.dec?V.dec.what:J.rep?'':'due'}
function line(D){return D.what==='work'?'Sent to the workshop':D.what==='hold'?'On hold'+(D.until?', look again on '+D.until:''):'Going back to the seller: '+low(D.reason)}
var P=null,A={};
/* what waits for Sales: G2 or the repairs */
function wt(J){return window.eqG2Wait(J)?'G2 waits':'The repairs wait'}
function pack(J){var V=J.lg.del,H=V.sales,C=V.cust,X=V.sheet||{flags:[]},R=V.defs||[],w=[].concat(C.checks||[],C.dmg||[],X.flags||[]);
 return'<div class="sd-cap"><span>What the depot handed over</span><a href="depot.html#custody-'+REG+'">Open the depot record</a></div>'
 +'<dl class="sd-kv"><div><dt>Handed over</dt><dd>'+esc(H.at)+'</dd></div><div><dt>Arrival state</dt><dd>'+(ST[C.state]||'-')+'</dd></div><div><dt>Defects in the register</dt><dd>'+R.length+'</dd></div><div><dt>Flagged in the depot sheet</dt><dd>'+(X.flags||[]).length+'</dd></div><div><dt>Missing from the seller</dt><dd>'+(H.miss.length?esc(H.miss.join(', ')):'Nothing')+'</dd></div><div><dt>Mechanical concern</dt><dd>'+(H.mech?'Yes':'No')+'</dd></div>'+(H.note?'<div class="w"><dt>Note from the depot</dt><dd>'+esc(H.note)+'</dd></div>':'')+'</dl>'
 +(w.length||R.length?'<div class="sd-bx '+(C.state==='crit'?'bad':'am')+'"><b>Read before you decide</b><ul>'+w.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+R.map(function(d){return'<li>'+esc(d.where)+': '+esc(low(d.kind))+', '+esc(low(d.bad))+(d.see?'. '+esc(d.see):'')+'</li>'}).join('')+'</ul></div>':'')+eqPhoto.panel(eqPhoto.wrong(J.lg),'Photos')}
function bus(J){return'<div class="ng-bus" style="flex:none"><span class="ph" style="background-image:url(img/bus-not119.jpg)"></span><div class="tx"><div><span class="reg">'+REG+'</span><b>Volvo 9700 HD</b></div><small>At the depot, bay '+esc(J.lg.del.bay)+'</small><small>Project '+esc(J.no)+'</small></div></div>'}
function head(t){return'<div class="dh"><span class="sl-n5" aria-hidden="true">13</span><div style="flex:1"><h3 id="dTitle">'+t+'</h3><p>'+BY+' · Sales owns this step</p></div><div class="hb">'+P.x+'</div></div><div class="db">'}
function fields(){var w=A.what,h='';
 if(w==='hold')h='<div class="f" id="sdWhyF"><label for="sdWhy">What are we waiting for?<em>*</em></label><textarea id="sdWhy" rows="2">'+esc(A.why)+'</textarea><span class="err2" id="sdWhyE" hidden>Write what has to happen before you decide.</span></div><div class="f" id="sdUnF"><label for="sdUn">Look at it again on<em>*</em></label><input id="sdUn" type="date" min="'+iso()+'" value="'+esc(A.until)+'"><span class="err2" id="sdUnE" hidden>Pick today or a later date.</span></div>';
 if(w==='back')h='<div class="f" id="sdRsF"><label for="sdRs">Reason<em>*</em></label><select id="sdRs"><option value="">Pick a reason</option>'+RS.map(function(r){return'<option'+(A.reason===r?' selected':'')+'>'+r+'</option>'}).join('')+'</select><span class="err2" id="sdRsE" hidden>Pick the reason. It is kept with the return.</span></div><div class="f" id="sdWhyF"><label for="sdWhy">What do we tell the seller?<em>*</em></label><textarea id="sdWhy" rows="3">'+esc(A.why)+'</textarea><span class="err2" id="sdWhyE" hidden>Write what is wrong with the bus.</span></div>';
 if(w==='work')h='<div class="f" id="sdWhyF"><label for="sdWhy">Note to the workshop</label><textarea id="sdWhy" rows="2">'+esc(A.why)+'</textarea><span class="hint2">Leave it empty if there is nothing to add.</span></div>';
 $('#sdX').innerHTML=h;$('#sdX').hidden=!h}
function keep(){['Why:why','Un:until','Rs:reason'].forEach(function(k){k=k.split(':');var e=$('#sd'+k[0]);if(e)A[k[1]]=e.value})}
function form(){var J=read().projects[REG],D=J.lg.del.dec;A={what:'',why:'',until:'',reason:''};
 P.open(head(D?'Change the decision':'Decide what happens next')+bus(J)+(D?'<div class="sd-bx am"><b>Now: '+esc(line(D))+'</b><small>'+esc(D.at)+' by '+esc(D.by)+'</small></div>':'')+pack(J)
 +'<div class="sd-cap" id="sdQ">What happens next?</div><div class="sd-os" role="radiogroup" aria-labelledby="sdQ" id="sdO">'+OP.map(function(o,i){return'<button type="button" class="sd-o" role="radio" aria-checked="false" tabindex="'+(i?-1:0)+'" data-sdw="'+o[0]+'"><i aria-hidden="true"></i><span><b>'+o[1]+'</b><small>'+(o[0]==='hold'&&window.eqG2First()&&!J.g2?'The bus stays at the depot. The workshop check (G2) waits until you decide again.':o[2])+'</small></span></button>'}).join('')+'</div><p class="sd-er" id="sdE" role="alert" hidden>Pick what happens next.</p><div id="sdX" hidden style="flex:none;display:flex;flex-direction:column;gap:16px"></div>'
 +'</div><div class="df"><button class="gh" type="button" data-close>Cancel</button><span class="sd-nt" style="margin-left:auto">You can change it until the repairs are done or a return is approved.</span><button class="mint" type="button" id="sdGo">Save the decision</button></div>');
 $('#sdX').style.display='none'}
function done(){var J=read().projects[REG],V=J.lg.del,D=V.dec,w=D.what,RT=w==='back'?window.eqReturn(J):null,nx=RT?RT.line+' The return is in Damage and exits.':w==='hold'?'The bus stays in bay '+V.bay+'. '+(window.eqG2Wait(J)?'The workshop check (G2) waits for you.':(J.g2?'':'The workshop can still grade it at G2. ')+'The repairs wait for you.'):!J.g2?'Saad Ali (Workshop) records G2 (step 14).':!J.g3?'Ada Admin decides on the upgrade, G3 (step 15).':J.rep?'The repairs are done.':'Saad Ali (Workshop) does the repairs (step 16).';
 P.open(head(w==='work'?'Sent to the workshop':w==='hold'?'On hold':'Going back to the seller')+bus(J)
 +'<div class="sd-bx '+(w==='work'?'ok':w==='hold'?'am':'bad')+'"><b>'+esc(line(D))+'</b><small>Decided '+esc(D.at)+' by '+esc(D.by)+'</small>'+(D.why?'<small>'+esc(D.why)+'</small>':'')+'</div>'+pack(J)
 +(V.decs.length>1?'<div class="sd-bx"><b>Earlier decisions</b><ul>'+V.decs.slice(0,-1).reverse().map(function(x){return'<li>'+esc(x.at)+' · '+esc(line(x))+(x.why?'. '+esc(x.why):'')+'</li>'}).join('')+'</ul></div>':'')
 +'<div class="sd-bx"><b>What happens next</b><small>'+esc(nx)+'</small></div></div><div class="df"><button class="gh" type="button" data-close>Close</button><span style="margin-left:auto"></span>'+(J.rep||(RT&&V.ret&&V.ret.ok)?'':'<button class="gh" type="button" id="sdCh">Change the decision</button>')
 +(w==='hold'?'':'<a class="mint" style="text-decoration:none" href="'+(w==='back'?'damage.html#return-'+REG:!J.g2?'prep.html#g2-'+REG:!J.g3?'approvals.html#gate-'+REG:'prep.html#repair-'+REG)+'">'+(w==='back'?'Open the return':!J.g2?'Open the workshop check':!J.g3?'Open in Approvals':'Open the repairs')+'</a>')+'</div>')}
function open(){var s=state();if(!s)return false;if(s==='due')form();else done();return true}
function save(){keep();var bad=[];function er(id,on){$('#'+id+'F').classList.toggle('bad',on);$('#'+id+'E').hidden=!on;if(on)bad.push('#'+id)}
 if(!A.what){$('#sdE').hidden=false;$('#sdO').classList.add('miss');$('#sdO button').focus();return}
 if(A.what==='back')er('sdRs',!A.reason);if(A.what!=='work')er('sdWhy',!A.why.trim());if(A.what==='hold')er('sdUn',!A.until||A.until<iso());if(bad.length){$(bad[0]).focus();return}
 var F=read(),J=F.projects&&F.projects[REG],V=J&&J.lg&&J.lg.del;
 var lk=V&&V.ret&&V.ret.ok;if(!V||!V.sales||J.rep||lk){P.close();if(window.eqToast)eqToast({type:'warning',title:'The decision was not saved',msg:lk?'The return of '+REG+' is already approved.':'The repairs on '+REG+' are already done.'});return}
 var D={what:A.what,at:stamp(),on:Date.now(),by:BY,why:A.why.trim()};if(A.what==='hold')D.until=dfm(A.until);if(A.what==='back')D.reason=A.reason;
 if(V.ret){/* a new decision ends the open return; it stays with the old decision */if(V.decs&&V.decs.length)V.decs[V.decs.length-1].ret=V.ret;delete V.ret}V.decs=(V.decs||[]).concat(D);V.dec=D;try{localStorage.setItem('eqFlow',JSON.stringify(F))}catch(e){}P.saved(F);done();
 if(window.eqToast)eqToast({type:'success',title:REG+' · '+(D.what==='work'?'sent to the workshop':D.what==='hold'?'on hold':'going back to the seller'),msg:D.what==='work'?'The repairs open after G2 and G3.':D.what==='hold'?wt(J)+' until you decide again.':'The return is open in Damage and exits.'})}
/* the row on top of the Sales page while Sales has something to do about the bus */
function section(){var s=state(),J,D;if(!s||s==='work')return'';J=read().projects[REG];if(J.rep)return'';D=J.lg.del.dec;var RT=s==='back'?window.eqReturn(J):null;if(RT&&RT.k==='done')return'';
 return'<section class="sl-sec sd-sec"><div class="sl-sh"><h2>Back from the depot</h2></div><div class="glass sd-row"><span class="reg">'+REG+'</span><div class="tx"><b>'+(s==='due'?'Decide: workshop, hold or back to the seller':esc(line(D)))+'</b><small>'+(s==='due'?'The depot handed it over '+esc(J.lg.del.sales.at)+'. '+wt(J)+' for you.':RT?esc(RT.line):esc(D.why))+'</small></div>'+(RT?'<a class="gh" style="text-decoration:none" href="damage.html#return-'+REG+'">Open the return</a>':'')+'<button type="button" class="'+(s==='due'?'mint':'gh')+'" data-sdopen>'+(s==='due'?'Decide':'Open the decision')+'</button></div></section>'}
function pick(b){keep();A.what=b.dataset.sdw;[].forEach.call(document.querySelectorAll('.sd-o'),function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);x.tabIndex=on?0:-1});$('#sdE').hidden=true;$('#sdO').classList.remove('miss');fields();$('#sdX').style.display='flex'}
document.addEventListener('click',function(e){var t=e.target.closest('[data-sdw],[data-sdopen],#sdGo,#sdCh');if(!t||!P)return;if(t.dataset.sdw)pick(t);else if(t.id==='sdGo')save();else if(t.id==='sdCh')form();else open()});
document.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('.sd-o'),d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!b||!d)return;e.preventDefault();var L=[].slice.call(document.querySelectorAll('.sd-o')),n=L[(L.indexOf(b)+d+L.length)%L.length];pick(n);n.focus()});
document.addEventListener('input',function(e){var m=/^sd(Why|Un|Rs)$/.exec(e.target.id||'');if(m&&$('#'+m[0]+'E')){$('#'+m[0]+'F').classList.remove('bad');$('#'+m[0]+'E').hidden=true}});
window.eqDecide={init:function(o){P=o},open:open,section:section,state:state};
})();
