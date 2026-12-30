/* "See your table": the button shows only with a menu, the plan it draws from, dish kinds, four languages, the sheet opens and closes.
   jsdom has no WebGL, so the picture itself is checked in a real browser; here the fallback message must appear instead of an error. */
const {JSDOM}=require('jsdom'),fs=require('fs');let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;console.log('FAIL',m)}};
const dom=new JSDOM(fs.readFileSync(process.argv[2],'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.org/pass/'});
const w=dom.window;w.fetch=()=>Promise.reject(new Error('offline'));
setTimeout(async()=>{const d=w.document,$=q=>d.querySelector(q),ev=s=>w.eval(s);
 ok($('#ptable')&&$('#ptable').hidden,'button hidden with an empty menu');ok($('#zSheet')&&$('#zSheet').hidden,'sheet closed at start');
 const names=ev('LIB.map(x=>x.name)'),kinds=new Set();
 for(const nm of names){const k=w.gzTableKind(nm);kinds.add(k);ok(['bird','roast','fish','dish','pot','pizza','pie','basket','bowl','pile'].includes(k),'kind '+nm)}
 ok(kinds.size>=9,'kinds used '+kinds.size);
 ok(w.gzTableKind('Roast turkey, 12 to 14 lb')=='bird'&&w.gzTableKind('Turkey breast, bone-in')=='roast'&&w.gzTableKind('Chicken pot pie')=='pie'&&w.gzTableKind("Shepherd's pie")=='dish'&&w.gzTableKind('Chili')=='pot'&&w.gzTableKind('Pot roast')=='roast','known dishes');
 for(const L of ['en','hu','de','es','en']){ev(`S.huOn=1;S.lang='${L}';S.dishes=[];{const p=party();p.drinks=[];p.ad=8;p.kid=2}drawParty()`);
  ok($('#ptable').hidden,L+' hidden again');
  ev(`S.dishes=LIB.slice(0,5).map(x=>fromLib(x.name));party().drinks=[DRINKS[0].name,DRINKS[20].name];drawParty()`);
  ok(!$('#ptable').hidden&&$('#ptableGo'),L+' button shown');const t=$('#ptableGo').textContent.trim();ok(t==ev(`T('See your table')`)&&(L=='en'||t!='See your table'),L+' button text '+t);
  const P=w.gzTablePlan();const gn=ev('guests().n');ok(P.n==gn&&P.seats==Math.min(16,gn)&&P.items.length==7&&P.items[6].drink==1,L+' plan '+JSON.stringify([P.n,P.seats,P.items.length]));ok(P.kids>=1&&P.kids<=3,L+' kids at the table '+P.kids);
  $('#ptableGo').click();await new Promise(r=>setTimeout(r,60));
  ok(!$('#zSheet').hidden,L+' sheet open');ok($('#zBody h2').textContent==ev(`T('Your table for {n}',{n:guests().n})`),L+' title');ok(d.querySelectorAll('.tb3chip').length==7,L+' chips');
  ok($('#zSave')&&$('#zAgain')&&$('#zClose'),L+' buttons');const ld=$('#zLoad');ok(ld&&ld.textContent==ev(`T('The 3D view could not start on this device.')`),L+' fallback message: '+(ld&&ld.textContent));
  if(L!='en')for(const k of ['Setting the table…','Save the picture','Again','Drag to look around','Picture saved.','Close','The picture shows {n} seats.'])ok(ev(`T(${JSON.stringify(k)})`)!=k,L+' translated '+k);
  $('#zAgain').click();$('#zSave').click();d.querySelector('.tb3chip').click();
  $('#zClose').click();await new Promise(r=>setTimeout(r,30));ok($('#zSheet').hidden&&$('#zBody').innerHTML=='',L+' closed and emptied')}
 ev(`{const p=party();p.ad=40;p.kid=0}drawParty()`);const big=w.gzTablePlan();ok(big.n==40&&big.seats==16,'40 guests show 16 seats');$('#ptableGo').click();await new Promise(r=>setTimeout(r,40));ok(/16/.test($('#zBody .tb3cap').textContent),'note about 16 seats');
 ev('closeTut()');ok(w.gzBack.openSheet()=='zSheet','Back and Escape know the sheet');d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(r=>setTimeout(r,30));ok($('#zSheet').hidden,'Escape closes it');
 console.log('table3d test:',n,'checks,',err,'errors');process.exit(err?1:0)},400);
