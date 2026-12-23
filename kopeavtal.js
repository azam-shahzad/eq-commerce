/* The köpeavtal as a PDF in a viewer: page number, zoom, fit, print or save. One document for the draft (leads.html, step 7),
   the preview and the signed copy (finance.html, steps 7 and 8). window.eqKop.mount(el, data) */
(function(){
 var NJ='\u2060';/* invisible word joiner: keeps countup.js from animating figures on the document */
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function nf(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')}
 var PCSS='.kdp{container-type:inline-size;background:#FFFFFF;color:#1C262C;aspect-ratio:210/297;width:100%;font-family:Inter,Arial,sans-serif;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
 +'.kdp-i{height:100%;box-sizing:border-box;display:flex;flex-direction:column;padding:6cqw 7cqw 4cqw;font-size:1.75cqw;line-height:1.4;font-variant-numeric:tabular-nums}'
 +'.kdp-h{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:1.8cqw}.kdp-h b{display:block;font-weight:800;font-size:2.7cqw;line-height:1.3}.kdp-h small{font-size:1.5cqw}.kdp-h div+div{text-align:right}'
 +'.kdp-t{display:grid;grid-template-columns:repeat(12,1fr);border:1px solid #66737A;border-width:1px 0 0 1px}.kdp-t>div{grid-column:span 6;min-width:0;min-height:4.6cqw;box-sizing:border-box;padding:.6cqw 1cqw .7cqw;border:1px solid #66737A;border-width:0 1px 1px 0;overflow-wrap:anywhere}'
 +'.kdp-t>.s1{grid-column:span 1}.kdp-t>.s2{grid-column:span 2}.kdp-t>.s3{grid-column:span 3}.kdp-t>.s4{grid-column:span 4}.kdp-t>.s12{grid-column:span 12}.kdp-t>.s7{grid-column:span 7}.kdp-t>.s5{grid-column:span 5}.kdp-t small{display:block;font-size:1.4cqw;font-weight:700}'
 +'.kdp-t>.cap{font-weight:700;text-align:center;min-height:0}.kdp-t p{margin:0}.kdp-t .tall{min-height:34cqw;padding:2cqw 1.4cqw}'
 +'.kdp dl{margin:0;display:grid;gap:2.2cqw}.kdp dl div{display:flex;justify-content:space-between;gap:1cqw}.kdp dd{margin:0;white-space:nowrap}.kdp .tot{font-weight:800}'
 +'.kdp h4{margin:2.4cqw 0 .6cqw;font:700 1.9cqw/1.4 Inter,Arial,sans-serif;color:#1C262C}.kdp h4+p{margin:0}'
 +'.kdp-s{display:grid;grid-template-columns:1fr 1fr;gap:4cqw;margin-top:4cqw}.kdp-s>div{border:1px solid #66737A;padding:2cqw}.kdp-s small{display:block;font-size:1.5cqw}.kdp-s b{display:block;font-size:1.9cqw}'
 +'.kdp-l{height:9cqw;display:flex;align-items:flex-end;border-bottom:1px solid #1C262C;margin:1cqw 0;padding-bottom:.6cqw;font:italic 400 3.8cqw/1 "Segoe Script","Brush Script MT","Snell Roundhand",cursive}'
 +'.kdp-l.no{font:400 1.7cqw/1.4 Inter,Arial,sans-serif;color:#66737A}'
 +'.kdp-f{margin-top:auto;padding-top:1.4cqw;display:flex;justify-content:space-between;gap:2cqw;border-top:1px solid #66737A;font-size:1.4cqw}';
 var css='.kdv{border:1px solid var(--line);border-radius:10px;overflow:hidden;flex:none;background:rgba(20,27,31,.6)}'
 +'.kdv-b{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line);flex-wrap:wrap}'
 +'.kdv-b button{height:34px;min-width:34px;padding:0 9px;border-radius:7.5px;border:1px solid var(--line);background:none;color:var(--hi);font:600 13px var(--body);display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;white-space:nowrap}'
 +'.kdv-b button:hover{border-color:#66737A}.kdv-b button:disabled{opacity:.4;cursor:default}.kdv-b button:focus-visible,.kdv-s:focus-visible{outline:2px solid #8FE6C3;outline-offset:-2px}'
 +'.kdv-b span{font-size:13px;color:var(--mut);min-width:52px;text-align:center;font-variant-numeric:tabular-nums}.kdv-b .sp{flex:1;min-width:0}'
 +'.kdv-s{height:min(56vh,620px);overflow:auto;padding:16px;position:relative;overscroll-behavior:contain}.kdv-p{margin:0 auto 16px;box-shadow:0 2px 12px rgba(0,0,0,.35)}.kdv-p:last-child{margin-bottom:0}'
 +'@media(max-width:600px){.kdv-s{padding:10px}.kdv-b .tx{display:none}}'+PCSS;
 var st=document.createElement('style');st.id='kop-css';st.textContent=css;document.head.appendChild(st);
 function pages(d){
  var s=d.seller||{},P=d.pa||null,vat=Math.round(d.price*.25),N=3,
   v=function(x){return NJ+esc(x||'—')},
   c=function(k,x,cl,id){return'<div class="'+(cl||'')+'"><small>'+k+'</small><span'+(id?' data-fgc="'+id+'"':'')+'>'+v(x)+'</span></div>'},
   r=function(k,x,cl){return'<div class="'+(cl||'')+'"><dt>'+k+'</dt><dd>'+NJ+x+'</dd></div>'},
   doc=P?'Scrive '+esc(P.doc)+(P.truxcoAt?' · Signerat av båda parter':P.sellerAt?' · Signerat av säljaren':' · Skickat för signering'):'Utkast · ej skickat',
   pg=function(i,h){return'<div class="kdv-p" data-kp="'+i+'"><div class="kdp"><div class="kdp-i">'+h+'<div class="kdp-f"><span>'+doc+'</span><span>'+NJ+esc(d.reg)+' · Sida '+i+' av '+N+'</span></div></div></div></div>'},
   hd=function(t,u){return'<div class="kdp-h"><div><b>'+t+'</b><small>'+u+'</small></div><div><b>TRUXCO</b><small>Avtalsdatum: '+esc(d.date)+'</small></div></div>'},
   sg=function(who,co,nm,at,no){return'<div><small>'+who+'</small><b>'+esc(co)+'</b><div class="kdp-l'+(at?'':' no')+'">'+(at?esc(nm):no)+'</div><small>'+esc(nm||'Namnförtydligande')+'</small><small>'+(at?'Signerat med BankID, '+esc(at):'Signeras med BankID i Scrive')+'</small></div>'};
  return pg(1,hd('KÖPEAVTAL','(Avser försäljning till näringsidkare)')
   +'<div class="kdp-t">'+c('Köpare','Truxco AB')+c('Säljare',s.name)+c('Adress','Truxco depot')+c('Adress',s.loc,'','loc')+c('Postnr.','','s3')+c('Postort','Malmö','s3')+c('Postnr.',s.pc,'s3','pc')+c('Postort',s.city,'s3','city')
   +c('Org.nr.','','s3')+c('Kontaktperson','Qamar Ali','s3')+c('Org.nr.',s.org,'s3','org')+c('Kontaktperson',s.rep,'s3')+c('Telefon','','s3')+c('E-post','','s3')+c('Telefon',s.ph,'s3')+c('E-post',s.em,'s3')
   +c('Reg.nr.',d.reg,'s2')+c('Märke/Modell',d.mm,'s3')+c('År',d.year,'s1')+c('Chassinr.',d.vin,'s4')+c('Färdmätare',d.km,'s2')
   +c('Leveranspunkt',d.del,'s3')+c('Leveransdatum','Efter full betalning mottagits','s3')+c('Förskottsbetalningsdag','','s3')+c('Sista betalningsdag','','s3')
   +'<div class="s12 cap">Specifikation</div><div class="s12" style="text-align:center">Såsom anges på denna förstasida och i bilagor till detta avtal.</div><div class="s7 cap">Övriga bestämmelser</div><div class="s5 cap">Prisuppställning</div>'
   +'<div class="s7 tall"><p>Se villkor på sida 2.</p></div><div class="s5 tall"><dl>'+r('Pris exkl. moms:',nf(d.price)+' SEK')+r('Moms 25 %:',nf(vat)+' SEK')+r('Pris inkl. moms:',nf(d.price+vat)+' SEK','tot')+r('Förskottsbetalning:','—')+'</dl></div></div>')
  +pg(2,hd('VILLKOR','Köpeavtal '+esc(d.reg))
   +'<h4>1. Fordonet</h4><p>Bussen säljs i det skick som framgår av uppgifterna från Bilvision och G1-besiktningen.</p>'
   +'<h4>2. Betalning</h4><p>Truxco betalar säljaren när båda parter har signerat och inköpsfakturan är bokförd.</p>'
   +'<h4>3. Hämtning och överlämning</h4><p>Truxco hämtar bussen. Säljaren lämnar över nycklar, registreringshandlingar och servicebok.</p>')
  +pg(3,hd('UNDERSKRIFTER','Köpeavtal '+esc(d.reg))
   +'<p style="margin:2cqw 0 0">Avtalet gäller när båda parter har signerat. Överenskommet pris: '+nf(d.price)+' SEK exkl. moms.</p>'
   +'<div class="kdp-s">'+sg('Säljare',s.name,P?P.signer.name:s.rep,P&&P.sellerAt,'Inväntar säljarens underskrift')+sg('Köpare','Truxco AB','Qamar Ali',P&&P.truxcoAt,'Inväntar Truxcos underskrift')+'</div>')}
 function mount(el,d,o){o=o||{};
  el.innerHTML='<div class="kdv"><div class="kdv-b" role="toolbar" aria-label="Document"><button type="button" data-kv="prev" aria-label="Previous page" title="Previous page">↑</button><button type="button" data-kv="next" aria-label="Next page" title="Next page">↓</button><span data-kvn aria-live="polite"></span><i class="sp"></i><button type="button" data-kv="out" aria-label="Zoom out" title="Zoom out">−</button><button type="button" data-kv="in" aria-label="Zoom in" title="Zoom in">+</button><button type="button" data-kv="fit" title="Fit to width">Fit</button><i class="sp"></i><button type="button" data-kv="print" aria-label="Print or save as PDF" title="Print or save as PDF"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg><span class="tx" style="min-width:0;color:inherit">Save PDF</span></button></div><div class="kdv-s" tabindex="0" role="region" aria-label="Purchase agreement '+esc(d.reg)+'" lang="sv">'+pages(d)+'</div></div>';
  var sc=el.querySelector('.kdv-s'),pg=[].slice.call(el.querySelectorAll('.kdv-p')),z=1,cur=1,q=function(k){return el.querySelector('[data-kv="'+k+'"]')};
  function top(i){return pg[i-1].offsetTop-sc.firstElementChild.offsetTop}
  function upd(){var y=sc.scrollTop+sc.clientHeight*.4,n=1;pg.forEach(function(p,i){if(top(i+1)<=y)n=i+1});if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2)n=pg.length;cur=n;var t=NJ+n+' of '+pg.length,e=el.querySelector('[data-kvn]');if(e.textContent!==t)e.textContent=t;q('prev').disabled=n===1;q('next').disabled=n===pg.length;q('out').disabled=z<=.5;q('in').disabled=z>=2.5}
  function zoom(v){var k=sc.scrollHeight?sc.scrollTop/sc.scrollHeight:0;z=Math.max(.5,Math.min(2.5,v));pg.forEach(function(p){p.style.width=z*100+'%'});sc.scrollTop=k*sc.scrollHeight;upd()}
  function go(i){sc.scrollTop=top(i);upd()}
  sc.addEventListener('scroll',upd,{passive:true});
  el.querySelector('.kdv-b').addEventListener('click',function(e){var b=e.target.closest('[data-kv]');if(!b)return;var k=b.dataset.kv;if(k==='prev')go(Math.max(1,cur-1));if(k==='next')go(Math.min(pg.length,cur+1));if(k==='in')zoom(z+.25);if(k==='out')zoom(z-.25);if(k==='fit')zoom(1);if(k==='print')print()});
  function print(){var f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';f.title='Print';document.body.appendChild(f);var w=f.contentWindow;w.document.write('<!doctype html><html lang="sv"><head><title>Kopeavtal-'+esc(d.reg)+'</title><style>@page{size:A4;margin:0}body{margin:0}.kdv-p{width:210mm!important;break-after:page}.kdv-p:last-child{break-after:auto}'+PCSS+'</style></head><body>'+sc.innerHTML+'</body></html>');w.document.close();w.onafterprint=function(){setTimeout(function(){f.remove()},0)};setTimeout(function(){w.focus();w.print()},150)}
  zoom(sc.clientWidth&&sc.clientWidth<480?1.5:1);if(o.page)go(o.page);upd();return{go:go}}
 window.eqKop={mount:mount};
})();
