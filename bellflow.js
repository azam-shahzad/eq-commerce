/* Bell notifications for the 25-step flow.
   Reads the shared bus state (localStorage 'eqFlow') and returns one notification per finished step,
   newest first. Nothing extra is stored: undo or send-back a step and its notification goes too. */
/* Administration, Depot and returns (admin.html#depot). Kept in localStorage 'eqSet':
   g2  'sales' = Sales decides before the workshop's G2, anything else = before the preparation (the default)
   esc [{id, name, role}] = who is told at once about a critical depot issue, on top of Sales and Logistics
   ret days before an open return escalates (30 until it is changed), 0 = never
   pat findings that flag a seller on the damage pattern report (3 until it is changed), 0 = nothing is flagged
   apr [{id, name, ini, role}] = who approves an exit, in order; nobody = an administrator
   xr, xe, xa days before an open exit reminds, tells Economy and tells the approver (14, 30 and 60) */
window.eqSet=function(){var s;try{s=JSON.parse(localStorage.getItem('eqSet')||'{}')||{}}catch(e){s={}}
 function n(v,d){return v===undefined||v===null?d:Math.max(0,Math.floor(+v)||0)}
 return{g2:s.g2==='sales'?'sales':'prep',esc:Array.isArray(s.esc)?s.esc.filter(function(x){return x&&x.name}):[],ret:n(s.ret,30),pat:n(s.pat,3),apr:Array.isArray(s.apr)?s.apr.filter(function(x){return x&&x.name}):[],xr:n(s.xr,14)||14,xe:n(s.xe,30)||30,xa:n(s.xa,60)||60,at:s.at||'',by:s.by||''}};
/* who approves an exit or a return that `by` proposed: the first one in the list who is not `by`, else the administrator */
window.eqApprover=function(by){var A=window.eqSet().apr,x=A.filter(function(p){return p.name!==by})[0],c=function(t){return String(t||'').replace(/[&<>"]/g,'')};
 return x?{name:c(x.name),ini:c(x.ini),role:c(x.role),as:'exit approver',why:'First exit approver in Administration who did not propose it.'}
  :{name:'Ada Admin',ini:'AA',role:'Administrator',as:'administrator',why:A.length?'The only exit approver proposed it, so an administrator approves.':'Nobody is listed as an exit approver, so an administrator approves.'}};
window.eqG2First=function(){return window.eqSet().g2==='sales'};
/* true while G2 of this project waits for Sales; a G2 that is recorded stays */
window.eqG2Wait=function(J){var V=J&&J.lg&&J.lg.del,D=V&&V.dec;return!!(V&&V.sales&&!J.g2&&(!D||D.what==='hold')&&window.eqG2First())};
(function(){
var M={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
var MINT='#8FE6C3',CYAN='#6FD8EC',GOLD='#F2C94C',OR='#F0834E',CORAL='#F27459';
function kr(n){return String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+' SEK'}
/* '23 Dec 2026, 11:28' or '23 Dec, 11:28' to a number; a time alone has no day, so it gives 0 */
function when(s){var m=/^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?, (\d{2}):(\d{2})/.exec(s||'');if(!m||!(m[2] in M))return 0;
 var now=new Date(),y=+m[3]||now.getFullYear(),d=new Date(y,M[m[2]],+m[1],+m[4],+m[5]);if(!m[3]&&d-now>864e5)d.setFullYear(y-1);return +d}
function group(F,L){
 var out=[],reg=L.reg&&(L.bus||L.g1)?L.reg:'',key=reg||L.id,nm=reg||L.title||'Lead';
 function add(k,step,by,at,ic,c,t,s,h){if(at)out.push({id:'f-'+key+'-'+k+'-'+at,ic:ic,c:c,t:t,s:s,m:by+' · Step '+step+' · '+at,h:h,at:when(at)})}
 var A=(F.aud&&F.aud[L.id]||[]).slice().reverse(),edit=null,conv=null,logged=null;
 A.forEach(function(e){if(e.t==='Lead logged')logged=e;else if(e.t==='Converted to an identified bus')conv=e;else if(e.t!=='Bilvision look-up'&&e.t!=='Made from a sell request'&&!conv)edit=e});
 if(logged&&!conv&&reg)conv=logged;
 var lead=reg?'leads.html#lead-'+reg:'leads.html#grid';
 if(logged)add('lead',1,'Sales',logged.at,'user',CYAN,'New lead from '+L.from,'Next: call them and find the bus.',lead);
 if(edit)add('edit',2,'Sales',edit.at,'user',CYAN,'Lead from '+L.from+' updated','Next: check the bus in Bilvision.',lead);
 if(!reg)return out;
 if(conv)add('bus',3,'Sales',conv.at,'ok',MINT,reg+' found in Bilvision','Next: record the G1 grade and the price limits.',lead);
 var g=L.g1,offer='sales.html#offer-'+reg;if(!g)return out;
 add('g1',4,'Sales',g.at,'gate',OR,'G1 recorded on '+reg,g.grade+' → '+g.target+'. Next: negotiate with the seller.',offer);
 var D=F.deals&&F.deals[reg]||{},al=(D.log||[]).filter(function(x){return!x.agreed}),bk=al[al.length-1],lg=al.filter(function(x){return!x.back}),e=lg[lg.length-1],G=D.agreed,P=G&&D.pa,ag='finance.html#agreement-'+reg;
 if(e)add('neg'+lg.length,5,'Sales',e.at,'user',CYAN,'Seller contacted about '+reg,(e.ours?'We offered '+kr(e.ours)+'. ':'')+'Next: agree the price.',offer);
 if(bk&&bk.back)add('bk'+al.length,7,'Sales',bk.at,'dmg',CORAL,reg+' sent back to negotiation',bk.sub,offer);
 if(G)add('deal',6,'Sales',G.at,'ok',MINT,reg+' agreed at '+kr(G.price),P&&!G.fig?'Next: Finance sends the purchase agreement.':'Next: check and confirm the figures.',P?ag:lead+'/figures');
 if(G&&G.fig)add('fig',7,'Sales',G.fig.at,'doc',GOLD,'Figures confirmed on '+reg,'Next: Finance sends the purchase agreement.',ag);
 if(P){add('pa',7,'Finance',P.sentAt,'doc',GOLD,'Purchase agreement sent for '+reg,'Next: '+P.signer.name+' signs in Scrive.',ag);
  add('pas',8,'Finance',P.sellerAt,'doc',GOLD,P.signer.name+' signed for '+reg,'Next: sign for Truxco.',ag)}
 var J=P&&P.truxcoAt&&F.projects&&F.projects[reg];if(!J)return out;
 var pj='projects.html#'+reg,fin='finance.html#grid',gate='approvals.html#gate-'+reg,pr=function(x){return'prep.html#'+x+'-'+reg},salj='finance.html#salj-'+reg;
 add('pj',8,'Finance',J.at,'ok',MINT,reg+' is now project '+J.no,'Next: open the Fortnox project.','finance.html#fortnox-'+reg);
 if(J.fx)add('fx',9,'Finance',J.fx.at,'doc',MINT,'Fortnox project '+J.fx.no+' opened','Next: book the purchase invoice for '+reg+'.',fin);
 if(J.inv)add('inv',10,'Finance',J.inv.at,'doc',GOLD,'Invoice '+J.inv.no+' booked on '+reg,'Next: pay the seller.',fin);
 if(J.pay)add('pay',11,'Finance',J.pay.at,'ok',MINT,'Seller paid for '+reg,kr(J.pay.amt)+'. Next: plan the collection.','logistics.html#collect-'+reg);
 var C=J.lg,V=C&&C.del;
 if(C)add('col',12,'Logistics',C.at,'doc',CYAN,'Collection of '+reg+' planned',C.drv+' picks it up on '+C.date+'.','logistics.html#collect-'+reg);
 if(C&&C.f1)add('f1',13,'Driver',C.f1.at,C.f1.flags&&C.f1.flags.length?'dmg':'doc',C.f1.flags&&C.f1.flags.length?CORAL:CYAN,'Form 1 handed in on '+reg,'The bus is on its way. Next: the arrival report (Form 2).','logistics.html#collect-'+reg);
 if(V){add('del',13,'Driver',V.at,V.def?'dmg':'doc',V.def?CORAL:CYAN,reg+' arrived at the depot',V.def?'The driver noted something. Next: sign for the bus.':'Next: the depot manager signs for it.','depot.html#custody-'+reg);
  if(V.cust){var CR=V.cust.state==='crit';add('cus',13,'Depot',V.cust.at,CR?'dmg':'ok',CR?CORAL:MINT,CR?reg+' arrived critical':reg+' signed for at the depot',CR?(V.cust.esc&&V.cust.esc.length?'Also told: '+V.cust.esc.join(', ')+'. ':'')+'Sales and Logistics: open the bus on the Depot Manager page.':'Next: the depot sheet.','depot.html#custody-'+reg)}
  (V.defs||[]).forEach(function(x,i){if(x.esc&&x.esc.length)add('dfc'+i,13,'Depot',x.at,'dmg',CORAL,'Critical defect on '+reg,x.where+'. Told at once: '+x.esc.join(', ')+'.','depot.html#custody-'+reg)});
  if(V.sheet)add('dsh',13,'Depot',V.sheet.at,V.sheet.flags.length?'dmg':'doc',V.sheet.flags.length?CORAL:CYAN,'Depot sheet handed in on '+reg,V.sheet.flags.length?V.sheet.flags.length+' flagged. Next: the handover to Sales.':'Nothing flagged. Next: the handover to Sales.','depot.html#custody-'+reg);
  if(V.sales)add('hos',13,'Depot',V.sales.at,V.sales.mech?'dmg':'ok',V.sales.mech?CORAL:MINT,reg+' handed over to Sales',(V.sales.miss.length?'Still missing: '+V.sales.miss.join(', ').toLowerCase()+'. ':'')+'Next: Sales decides workshop, hold or back to the seller.'+(window.eqG2Wait(J)?' G2 waits for the decision.':window.eqG2First()?'':' The workshop can record G2.'),'sales.html#decide-'+reg);
  var RT=V.ret,rh='damage.html#return-'+reg;if(RT){(RT.no||[]).forEach(function(x,i){add('rno'+i,13,'Sales',x.at,'dmg',CORAL,'The seller refuses '+reg,x.note,rh)});(RT.back||[]).forEach(function(x,i){add('rbk'+i,13,'Approvals',x.at,'dmg',CORAL,'Return of '+reg+' sent back to Sales',x.why,rh)});
   if(RT.seller)add('rse',13,'Sales',RT.seller.at,'gate',GOLD,'Return of '+reg+' waits for approval','The seller pays back '+kr(RT.seller.amt)+'.',rh);if(RT.ok)add('rok',13,'Approvals',RT.ok.at,'ok',MINT,'Return of '+reg+' approved','Next: the signed agreement, the settlement and the trip back.',rh);
   var RQ=window.eqReturn(J),RN=RQ&&RQ.k==='done'?'The return is closed.':RQ&&RQ.nx?'Next: '+RQ.nx.charAt(0).toLowerCase()+RQ.nx.slice(1)+'.':'';
   if(RT.agr)add('rag',13,'Sales',RT.agr.at,'doc',CYAN,'Return agreement signed for '+reg,RN,rh);if(RT.set)add('rst',13,'Finance',RT.set.at,'ok',MINT,kr(RT.set.amt)+' received for '+reg,RN,rh);
   if(RT.trip)add('rtr',13,'Logistics',RT.trip.at,'doc',CYAN,'Trip back planned for '+reg,RT.trip.drv+' drives it to the seller on '+RT.trip.date+'.','logistics.html#return-'+reg);if(RT.home)add('rhm',13,'Driver',RT.home.at,RT.home.flags.length?'dmg':'ok',RT.home.flags.length?CORAL:MINT,reg+' is back at the seller',RT.home.who+' received it. The return is closed.',rh)}
  (V.decs||[]).forEach(function(x,i){add('dec'+i,13,'Sales',x.at,x.what==='work'?'ok':'dmg',x.what==='work'?MINT:x.what==='hold'?GOLD:CORAL,x.what==='work'?reg+' sent to the workshop':x.what==='hold'?reg+' put on hold':reg+' goes back to the seller',x.what==='work'?'Next: '+(J.g3?'the repairs.':J.g2?'decide on G3.':'the workshop records G2.'):x.what==='hold'?x.why:x.reason+'. The workshop stops.',x.what==='back'?'damage.html#return-'+reg:x.what==='hold'?'sales.html#decide-'+reg:J.g3?pr('repair'):J.g2?gate:pr('g2'))})}
 if(J.g2back&&!J.g2)add('g2b',15,'Approvals',J.g2back.at,'dmg',CORAL,reg+' sent back from G3',J.g2back.why,pr('g2'));
 if(J.g2)add('g2',14,'Workshop',J.g2.at,'gate',OR,'G2 recorded on '+reg,J.g2.grade+' → '+J.g2.target+'. Next: decide on G3.',gate);
 if(J.g3)add('g3',15,'Approvals',J.g3.at,'gate',MINT,'G3 decided on '+reg,J.g3.dec+(V&&V.sales&&!J.rep&&!(V.dec&&V.dec.what==='work')?'. The repairs wait for Sales.':'. Next: do the repairs.'),pr('repair'));
 if(J.rep)add('rep',16,'Workshop',J.rep.at,'ok',MINT,'Repairs done on '+reg,kr(J.rep.spent)+'. Next: wash and finish.',pr('wash'));
 if(J.wash)add('wash',17,'Autowash',J.wash.at,'ok',MINT,reg+' washed and finished','Next: sign off the workshop.',pr('signoff'));
 var S=J.so||(J.g4&&J.g4.so);
 if(J.ovr)add('ovr',18,'Workshop',J.ovr.at,'gate',OR,reg+' is over the prep budget',kr(J.ovr.amt)+' over. Next: approve the extra cost.',gate);
 if(J.ovn&&!J.ovr)add('ovn',18,'Approvals',J.ovn.at,'dmg',CORAL,'Extra cost on '+reg+' sent back',J.ovn.why,pr('signoff'));
 if(J.ovb)add('ovb',18,'Approvals',J.ovb.at,'ok',MINT,'Extra cost on '+reg+' approved','Next: sign off the workshop.',pr('signoff'));
 if(S)add('so',18,'Workshop',S.at,'gate',OR,'Workshop signed off '+reg,'Next: approve the listing gate, G4.',gate);
 if(J.sob&&!S)add('sob',19,'Approvals',J.sob.at,'dmg',CORAL,reg+' sent back from G4',J.sob.why,pr('signoff'));
 if(J.g4)add('g4',19,'Approvals',J.g4.at,'gate',MINT,reg+' passed G4',J.g4.grade+' confirmed. Next: make the listing.','listings.html#new-'+reg);
 var T=J.lst&&J.lst.done?J.lst:null,inq='listings.html#inquiry-'+reg;
 if(T){add('lst',20,'Sales',T.at,'doc',CYAN,'Listing saved for '+reg,'Next: choose the channels.','listings.html#list');
  if(T.pub)add('pub',21,'Sales',T.pub.at,'user',GOLD,reg+' is published, a buyer has asked','Next: answer the buyer.',inq)}
 if(J.inq)add('inq',22,'Sales',J.inq.at,'user',CYAN,'Reply sent to '+J.inq.buyer,'Next: agree the deal on '+reg+'.',inq);
 if(J.deal)add('sale',23,'Sales',J.deal.at,'ok',MINT,reg+' sold to '+J.deal.buyer,kr(J.deal.price)+'. Next: send the säljavtal.',salj);
 var X=J.sa;
 if(X){add('sa',24,'Finance',X.sentAt,'doc',GOLD,'Säljavtal sent for '+reg,'Next: '+X.signer.name+' signs in Scrive.',salj);
  add('sab',24,'Finance',X.buyerAt,'doc',GOLD,X.signer.name+' signed for '+reg,'Next: sign for Truxco.',salj);
  add('sat',24,'Finance',X.truxcoAt,'doc',GOLD,'Säljavtal signed by both sides','Next: check the payment for '+reg+'.',salj);
  add('sap',24,'Finance',X.paidAt,'ok',MINT,X.buyer+' paid for '+reg,kr(X.tot)+'. Next: hand the bus over.','listings.html#handover-'+reg)}
 if(J.hand)add('hand',25,'Sales',J.hand.at,'ok',MINT,reg+' handed over to '+J.deal.buyer,'All 25 steps are done. The project is closed.',pj);
 return out}
/* one exit (exits.js): only the steps that were saved here, in the order they were done */
function exit(r){
 var out=[],x=r.x,p=r.plate,rec='damage.html#exit-'+p;
 function add(k,o,by,ic,c,t,s,h){if(!o||!o.at)return;var d=new Date(o.at),z=function(n){return(n<10?'0':'')+n},m=Object.keys(M)[d.getMonth()];
  out.push({id:'x-'+p+'-'+k+'-'+o.at,ic:ic,c:c,t:t,s:s,m:by+' · Exit · '+d.getDate()+' '+m+', '+z(d.getHours())+':'+z(d.getMinutes()),h:h||rec,at:o.at})}
 function ask(o){add('s',o,'Sales','gate',GOLD,'Exit of '+p+' waits for approval',r.ending+'. Sales confirmed that it is not sold. Next: '+window.eqApprover('').name+' decides.',r.k===1&&o===x.s?'approvals.html#gate-'+p:rec)}
 function round(y){(y.back||[]).forEach(function(b){ask(b.was);add('back',b,'Approvals','dmg',CORAL,'Exit of '+p+' sent back to Sales',b.why)});
  ask(y.s);add('ok',y.ok,'Approvals','ok',MINT,'Exit of '+p+' approved','Next: Finance does its part.');
  add('stop',y.stop,'Sales','dmg',CORAL,'Exit of '+p+' stopped',y.stop?y.stop.why:'')}
 (x.re||[]).forEach(function(y){round(y);add('re',y,'Sales','gate',GOLD,'Exit of '+p+' started again',y.why)});
 round(x);
 add('fin',x.fin,'Finance','doc',CYAN,"Finance's part is done for "+p,'Next: Logistics closes the exit.');
 add('end',x.end,'Logistics','ok',MINT,'Exit of '+p+' closed',window.eqExits.text[r.ending][3]+'.');
 return out.sort(function(a,b){return a.at-b.at})}
/* only the latest step of each bus is new; the steps before it are already dealt with */
window.eqFlowNotes=function(){var F;try{F=JSON.parse(localStorage.getItem('eqFlow')||'{}')||{}}catch(e){return[]}
 try{return Object.keys(F.leads||{}).map(function(k){return group(F,F.leads[k])}).concat(window.eqExits?eqExits.saved().map(exit):[]).map(function(g){g.reverse();g.forEach(function(n,i){if(i)n.rd=1});return g}).filter(function(g){return g.length})
  .sort(function(a,b){var t=function(g){return Math.max.apply(null,g.map(function(n){return n.at}))};return t(b)-t(a)}).reduce(function(a,g){return a.concat(g)},[])}catch(e){return[]}};
})();
/* The return of a bus to the seller (returnflow.js): where it stands now, for every page. null = no return. */
window.eqReturn=function(J){
 var V=J&&J.lg&&J.lg.del,D=V&&V.dec;if(!D||D.what!=='back'||J.rep)return null;
 var R=V.ret||{},S='Omer Duranni',O='Sales',P=window.eqApprover(D.by||S);
 function o(k,sk,state,wait,need,own,dep,ini,nx,line){return{k:k,sk:sk,state:state,sc:k==='appr'?'gold':'',wait:wait,need:need,own:own,dep:dep,ini:ini,nx:nx,line:line,at:R.home?R.home.at:''}}
 if(!R.seller)return o('talk','Talking to the seller','Talking to the seller',['Sales'],["Seller's answer"],S,O,'OD','Talk to the seller about the return','Sales is talking to the seller about sending the bus back.');
 if(!R.ok)return o('appr','Waiting for approval',"Waiting for the approver's sign-off",[P.name],['Approval'],P.name,'Approvals',P.ini,'Approve the return','The seller takes the bus back. '+P.name+' approves the return next.');
 if(R.agr&&R.set&&R.home)return o('done','Closed','Closed',[],[],'','Sales','OD','','The bus is back at the seller. The return is closed.');
 /* three things run side by side: the agreement, the money and the plan for the trip. The driver leaves when all three are in. */
 var A=!R.agr,M=!R.set,T=!R.trip,N=[].concat(A?['the signed agreement']:[],M?['the settlement']:[],T?['the plan for the trip back']:[]);
 function w(own,dep,ini,nx,href,wait,need){var r=o('way','Return under way','Return under way',wait,need,own,dep,ini,nx,'The return is approved. '+(N.length?'Still needed: '+N.join(', ').replace(/, ([^,]*)$/,' and $1')+'.':R.trip.drv+' (driver) takes the bus back to the seller on '+R.trip.date+'.'));r.href=href;r.go=!N.length;return r}
 if(!N.length)return w(R.trip.drv,'Driver',(/ /.test(R.trip.drv)?R.trip.drv.replace(/(\S)\S*\s*/g,'$1'):R.trip.drv.slice(0,2)).toUpperCase(),'Hand the bus over to the seller','mywork.html#driver-NOT119',['Driver'],['Handover']);
 var W=[].concat(A?['Sales']:[],M?['Finance']:[],T?['Logistics']:[]),Q=[].concat(A?['Signed agreement']:[],M?['Settlement']:[],T?['Trip back']:[]);
 return A?w(S,O,'OD','Get the return agreement signed','damage.html#return-NOT119',W,Q):M?w('Qamar Ali','Finance','QA','Record the settlement of the return','damage.html#return-NOT119',W,Q):w('Javad Asghar','Logistics','JA','Plan the trip back to the seller','logistics.html#return-NOT119',W,Q)};
/* The Dashboard icon in the menu shows the view you are in: the same two icons as the view buttons.
   A page without view buttons (a detail page, the assistant) keeps the view you came from. */
(function(){
var K='eqNavView',H=document.documentElement,svg=function(x){return'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round">'+x+'</svg>')+'")'},
 dot=function(x,y){return'<circle cx="'+x+'" cy="'+y+'" r="1.3" fill="#000" stroke="none"/>'},
 G=svg('<rect x="2.4" y="2.8" width="13.2" height="5" rx="1.3"/><rect x="2.4" y="10.4" width="13.2" height="5" rx="1.3"/>'),
 O=svg('<circle cx="4.5" cy="9" r="2.6"/><path d="M7.1 9H13.6M6.8 7.8C9 6.6 10.6 4.9 12.6 4.1M6.8 10.2C9 11.4 10.6 13.1 12.6 13.9"/>'+dot(14.6,9)+dot(13.8,3.7)+dot(13.8,14.3)),
 A='.eqtb a[href^="index.html"] .eqtb-mi',s=document.createElement('style');
s.textContent=A+'{background:currentColor;-webkit-mask:var(--eqvi) center/100% 100% no-repeat;mask:var(--eqvi) center/100% 100% no-repeat;--eqvi:'+G+'}'+A+'>*{display:none}html[data-eqview="orbit"] '+A+'{--eqvi:'+O+'}';
(document.head||H).appendChild(s);
function seen(e){return!!e&&e.getClientRects().length>0}
function view(){var b=document.body;if(!b)return'';if(b.classList.contains('vorb'))return'orbit';
 if([].some.call(document.querySelectorAll('[data-iv]'),seen))return'grid';
 var c=document.querySelector('[aria-current="page"][title="Orbit view"],[aria-current="page"][title="Classic view"]');
 return c?(c.title==='Orbit view'?'orbit':'grid'):''}
function set(){var v=view();try{if(v)sessionStorage.setItem(K,v);else v=sessionStorage.getItem(K)}catch(e){}v=v||'grid';if(H.dataset.eqview!==v)H.dataset.eqview=v;
 /* and the link opens the Dashboard in that view */
 [].forEach.call(document.querySelectorAll('.eqtb a[href^="index.html"]'),function(l){var h='index.html#'+v;if(l.querySelector('.eqtb-mi')&&l.getAttribute('href')!==h)l.setAttribute('href',h)})}
function soon(){set();setTimeout(set,60);setTimeout(set,600)}
['click','keyup','focusin'].forEach(function(t){document.addEventListener(t,soon,true)});
window.addEventListener('hashchange',soon);window.addEventListener('pageshow',soon);window.addEventListener('load',soon);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',soon);else soon();
})();
