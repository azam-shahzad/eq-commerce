/* The exits: buses that are scrapped or kept (damage.html#grid-exits, and their approval in approvals.html).
   Sample rows, plus what was saved in localStorage 'eqExi' {plate: {o, s, ok, back[], fin, end, stop, re[]}}.
   o = the day it was opened, s = Sales' confirmation, ok = the approval, back = sent back to Sales, fin = Finance's part,
   end = the bus has left, stop = Sales stopped the exit because the bus is sold, to stop.buyer for stop.price SEK (sales.html lists it under Sold),
   re = the earlier rounds of an exit that was stopped and started again {at, by, why, o, s, ok, back, stop}; each {at (ms), by, ...}. A sample step without `at` has no day on record.
   Stages (x.k): 0 waits for Sales, 1 for the approver, 2 for Finance, 3 for Logistics, 4 closed, 5 stopped. */
(function(){
function ago(n){return Date.now()-n*864e5}
var B=[
 {plate:'JKL012',ref:'2026-0004',ending:'Scrapped',x:{o:ago(19)}},
 {plate:'MNO345',ref:'2026-0005',ending:'Kept for own use',x:{o:ago(49),s:{},ok:{by:'Matin Amini'}}},
 {plate:'VWX234',ref:'2026-0007',ending:'Kept for rental',x:{o:ago(41),s:{at:ago(38)},ok:{at:ago(33),by:'Matin Amini'},fin:{at:ago(20)},end:{at:ago(12)}}}];
function all(){try{return JSON.parse(localStorage.getItem('eqExi')||'{}')||{}}catch(e){return{}}}
function put(A){try{localStorage.setItem('eqExi',JSON.stringify(A));return true}catch(e){if(window.eqToast)eqToast({type:'error',title:'Not saved',msg:'This device is out of space.'});return false}}
/* how far the steps came, also for a stopped exit */
function step(x){return !x.s?0:!x.ok?1:!x.fin?2:!x.end?3:4}
function stage(x){return x.stop?5:step(x)}
function row(b,A){var x=Object.assign({},b.x,A[b.plate]),k=stage(x),z=k===5?x.stop.at:k===4?x.end.at:Date.now();
 return{plate:b.plate,ref:b.ref,ending:b.ending,x:x,k:k,done:step(x),days:Math.max(0,Math.round((z-x.o)/864e5))}}
window.eqExits={
 /* per ending: what Finance does, its button, what it did, and the last step */
 text:{'Scrapped':['Finance writes the bus off.','Write the bus off','Finance wrote the bus off.','Bus scrapped'],
  'Kept for rental':['Finance moves the bus from the stock to the rental fleet.','Move the bus to the rental fleet','Finance moved the bus from the stock to the rental fleet.','Bus taken into the rental fleet'],
  'Kept for own use':['Finance moves the bus from the stock to own use.','Move the bus to own use','Finance moved the bus from the stock to own use.','Bus taken into own use']},
 list:function(){var A=all();return B.map(function(b){return row(b,A)})},
 /* the exits that somebody worked on here (the bell shows only these) */
 saved:function(){var A=all();return this.list().filter(function(r){return A[r.plate]})},
 get:function(p){return this.list().filter(function(r){return r.plate===p})[0]},
 /* one step: k = s, ok, back, fin, end, stop or re; v = the note or the voucher; buyer and price (SEK) go with stop; from = the stage the person saw.
    Every write starts from what is stored now. Returns 'stale', '' (not saved) or an undo function */
 act:function(p,k,v,from,buyer,price){var A=all(),r=this.get(p),x=r.x,was=A[p]?JSON.stringify(A[p]):'',at=Date.now(),P=window.eqApprover('').name,now;
  if(r.k!==from||(k==='stop'?!this.stoppable(from):from!=={s:0,ok:1,back:1,fin:2,end:3,re:5}[k]))return'stale';
  if(k==='s')x.s={at:at,by:'Omer Duranni'};
  if(k==='ok')x.ok={at:at,by:P,note:v};
  if(k==='back'){x.back=(x.back||[]).concat({at:at,by:P,why:v,was:x.s});x.s=null}
  if(k==='fin')x.fin={at:at,by:'Qamar Ali',ref:v};
  if(k==='end')x.end={at:at,by:'Javad Asghar',note:v};
  if(k==='stop')x.stop={at:at,by:'Omer Duranni',why:v,buyer:buyer,price:price};
  /* started again: a new round from the first step, because the answers may have changed. null and not delete: a sample step must not come back */
  if(k==='re'){x.re=(x.re||[]).concat({at:at,by:'Omer Duranni',why:v,o:x.o,s:x.s,ok:x.ok,back:x.back,stop:x.stop});x.o=at;x.s=x.ok=x.stop=null;x.back=[]}
  now=JSON.stringify(x);A[p]=x;if(!put(A))return'';
  return function(){var A=all();if(JSON.stringify(A[p])!==now)return false;if(was)A[p]=JSON.parse(was);else delete A[p];return put(A)}},
 /* the buses that are sold: their exit is stopped */
 sold:function(){return this.list().filter(function(r){return r.k===5})},
 /* what their buyers pay: the sum in SEK, the plates in it, and the plates sold before the form asked for a price */
 money:function(){var o={sum:0,on:[],no:[]};this.sold().forEach(function(r){var p=r.x.stop.price;if(p){o.sum+=p;o.on.push(r.plate)}else o.no.push(r.plate)});return o},
 /* Sales can stop an exit until Finance has done its part */
 stoppable:function(k){return k<3},
 /* the approver's decision can be taken back until the next step is saved */
 undoable:function(p){var x=this.get(p),k=x.k;return k===2&&!!x.x.ok.at||k===0&&!!(x.x.back||[]).length},
 undo:function(p){if(!this.undoable(p))return false;var A=all(),x=A[p];if(!x)return false;if(x.ok)x.ok=null;else x.s=x.back.pop().was;return put(A)}};
})();
