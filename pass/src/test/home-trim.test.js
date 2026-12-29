// Party screen: step 3 shows one line while the menu is empty, the loss explanation is folded, the footer follows the language,
// and the countdown has the "before the first guest arrives" job.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[],hits=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document,$=q=>D.querySelector(q);
setTimeout(()=>{
 let checks=0;const EN={};const ok=(c,m)=>{checks++;if(!c)errs.push(m)};
 const names=ev('LIB.map(d=>d.name)');
 for(const l of ['en','hu','de','es','en']){
  // empty menu: one line, no loss control
  ev(`S.lang='${l}';S.dishes=[];party().drinks=[];applyStatic();drawParty()`);
  ok($('#plossBox').hidden&&$('#pcover').hidden&&$('#pacts').hidden,l+' empty: loss box / cover line / actions must be hidden');
  ok($('#plist').textContent.trim().length>20&&$('#plist').querySelectorAll('p').length==1,l+' empty: one line expected');
  // with a menu: control visible, explanation folded, nothing lost
  ev(`S.dishes=[fromLib(LIB[0].name),fromLib(LIB[5].name),fromLib(LIB[20].name)];drawParty()`);
  ok(!$('#plossBox').hidden&&!$('#pcover').hidden&&!$('#pacts').hidden,l+' menu: loss box must show');
  ok($('#plist').querySelectorAll('label.pl').length>3,l+' menu: list rows');
  const f=$('#plossWhy');ok(f&&f.tagName=='DETAILS'&&!f.open,l+' fold must start closed');
  ok(f.querySelector('summary').textContent.trim().length>8&&f.querySelector('p.fine').textContent.trim().length>40&&f.querySelector('#pyield'),l+' fold content');
  ok($('#ploss').closest('details')==null&&$('#ploss').querySelectorAll('button').length==2,l+' Less/More must stay outside the fold');
  const before=$('#plist').textContent;$('#ploss button[data-loss=more]').click();ok(ev('party().loss')=='more'&&$('#plist').textContent!=before,l+' More must change the list');$('#ploss button[data-loss=less]').click();
  $('#pyield').click();ok(!$('#ySheet').hidden,l+' numbers sheet opens');$('#ySheet').hidden=true;
  // footer
  const ft=$('footer'),t=ft.textContent;ok(ft.querySelectorAll('a[href^="https://gerzsi.com/"]').length==1&&ft.querySelectorAll('br').length==2&&t.length>150,l+' footer shape');
  const st=[f.querySelector('summary').textContent,t,[...D.querySelectorAll('#pcount .pn')].pop().textContent];
  if(l=='en'){if(EN.t)ok(JSON.stringify(EN.t)==JSON.stringify(st),'english not restored');EN.t=st;ok(/Brining times/.test(t)&&/anonymous totals/.test(t),'en footer text')}
  else st.forEach((x,i)=>ok(x!=EN.t[i]&&!/undefined/.test(x),l+' still English: '+x.slice(0,40)));
  // countdown: the new job is last, on the day, and can be ticked
  const boxes=[...D.querySelectorAll('#pcount input[data-done]')];ok(boxes.filter(b=>b.dataset.done=='first').length==1&&boxes[boxes.length-1].dataset.done=='first',l+' countdown job missing or not last');
  ok(new Set(boxes.map(b=>b.dataset.done)).size==boxes.length,l+' duplicate countdown keys');
 }
 ev(`window.__gzTrack=1`);hits.length=0;const b=$('#pcount input[data-done=first]');b.checked=true;b.dispatchEvent(new w.Event('change',{bubbles:true}));
 ok(ev('party().done.first')==1,'tick not saved');ok(hits.filter(u=>/\/gerzsi-app\/first-bite/.test(u)).length==2,'first-bite counter (want 2: total + week), got '+hits.join());
 hits.length=0;const d=$('#plossWhy');d.open=true;d.dispatchEvent(new w.Event('toggle'));d.open=false;d.dispatchEvent(new w.Event('toggle'));d.open=true;d.dispatchEvent(new w.Event('toggle'));
 ok(hits.filter(u=>/\/gerzsi-app\/loss-why/.test(u)).length==2,'loss-why counter hits');
 // every dish alone: empty-state switch never throws
 for(let i=0;i<names.length;i++){ev(`S.dishes=[fromLib(LIB[${i}].name)];drawParty()`);ok(!$('#plossBox').hidden==($('#plist').querySelectorAll('label.pl').length>0),'box/list mismatch at '+names[i])}
 console.log('checks',checks,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
