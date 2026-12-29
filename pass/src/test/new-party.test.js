// "Start a new party" on the Party screen: hidden while the plan is empty, asks once, clears the plan, keeps own recipes and the language.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[],hits=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document,$=q=>D.querySelector(q);
setTimeout(()=>{
 let checks=0;const ok=(c,m)=>{checks++;if(!c)errs.push(m)};const EN={};
 D.querySelectorAll('.sheet').forEach(s=>s.hidden=true);ev(`window.__gzTrack=1`);
 const mine0=ev('JSON.stringify(typeof mine=="function"?mine():[])');
 for(const l of ['en','hu','de','es','en']){
  ev(`S.lang='${l}';S.dishes=[];S.party=PDEF();applyStatic();drawParty()`);
  ok($('#pnewBox').hidden&&!$('#pnew'),l+' empty plan: no button');
  ok($('#pnewBox').previousElementSibling.id=='pmenu',l+' sits under the menu');
  // each kind of leftover alone brings the button
  for(const [n,set] of [['dish',`S.dishes=[fromLib(LIB[3].name)]`],['drink',`party().drinks=[DRINKS[0].name]`],['date',`party().date='2027-04-10'`],['theme',`party().theme=THEMES[0].k`],['tick',`party().got.x=1`],['job',`party().done.first=1`],['bring',`party().bring.items.wine={m:1}`],['place',`party().place='Garden'`]]){
   ev(`S.dishes=[];S.party=PDEF();${set};drawParty()`);ok(!$('#pnewBox').hidden&&$('#pnew'),l+' '+n+': button expected')}
  // a full plan
  ev(`S.dishes=[fromLib(LIB[0].name),fromLib(LIB[7].name)];S.party=PDEF();var p=party();p.drinks=[DRINKS[0].name,DRINKS[9].name];p.date='2027-04-10';p.ad=14;p.kid=3;p.veg=true;p.theme=THEMES[2].k;p.place='Garden';p.got.a=1;p.done.first=1;p.bring.items.wine={m:1};p.loss='more';pCat='punch';drawParty();drawFind()`);
  const b=$('#pnew');ok(b&&b.tagName=='BUTTON'&&b.textContent.trim().length>4,l+' button');
  const lab=[b.textContent.trim()];
  // ask first; "Keep it" changes nothing
  const snap=ev('JSON.stringify([S.dishes.map(d=>d.name),S.party])');b.click();
  ok(!$('#pnew')&&$('#pnewYes')&&$('#pnewNo')&&$('#pnewBox [role=alertdialog]'),l+' question shows');ok(ev('JSON.stringify([S.dishes.map(d=>d.name),S.party])')==snap,l+' asking clears nothing');
  lab.push($('#pnewT').textContent,$('#pnewBox .fine').textContent,$('#pnewYes').textContent,$('#pnewNo').textContent);
  $('#pnewNo').click();ok($('#pnew')&&!$('#pnewYes')&&ev('JSON.stringify([S.dishes.map(d=>d.name),S.party])')==snap,l+' keep it');
  // a tap elsewhere keeps the question open and the plan whole
  $('#pnew').click();$('#pq').click();ok(ev('JSON.stringify([S.dishes.map(d=>d.name),S.party])')==snap,l+' stray tap');
  hits.length=0;$('#pnewYes').click();
  const p=ev('party()');ok(ev('S.dishes.length')==0&&p.drinks.length==0&&p.date==''&&p.theme==''&&p.place==''&&p.ad==8&&p.kid==0&&!p.veg&&p.loss=='less'&&!Object.keys(p.got).length&&!Object.keys(p.done).length&&!Object.keys(p.bring.items).length,l+' plan not cleared: '+JSON.stringify(p).slice(0,200));
  ok($('#pnewBox').hidden&&!$('#pnew')&&!$('#pnewYes'),l+' button gone after clearing');
  ok(!$('#pmenu .prow')&&$('#plossBox').hidden&&$('#pres').hidden&&$('#pcatsD').hidden&&$('#pdate').value==''&&$('#pad').value=='8',l+' screen shows the empty plan');
  ok(ev('S.lang')==l&&ev('JSON.stringify(typeof mine=="function"?mine():[])')==mine0,l+' language and own recipes stay');
  const tt=$('#toast');ok(tt&&!tt.hidden&&tt.textContent.trim().length>8,l+' toast');lab.push(tt.textContent.trim());
  ok(hits.filter(u=>/\/gerzsi-app\/new-party/.test(u)).length==2,l+' counter new-party: '+hits.join());
  ok(JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).find(k=>/"dishes"/.test(w.localStorage.getItem(k))))||'{"dishes":[1]}').dishes.length==0,l+' saved state cleared');
  if(l=='en'){if(EN.l)ok(JSON.stringify(EN.l)==JSON.stringify(lab),'english not restored');EN.l=lab}else lab.forEach((x,i)=>ok(x!=EN.l[i]&&!/undefined|\{/.test(x),l+' still English: '+x));
  // adding a dish afterwards brings the button back
  ev(`pCat='main';drawFind()`);$('#pres button[data-padd]').click();
 }
 setTimeout(()=>{ok(!$('#pnewBox').hidden&&$('#pnew'),'button returns after adding a dish');
  console.log('checks '+checks+' errors '+errs.length);errs.slice(0,30).forEach(e=>console.log(' - '+e));process.exit(errs.length?1:0)},100)
},1500);
