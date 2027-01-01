// Back button and back gesture: Back closes the open sheet, steps back inside Kids and Toys, and returns to the previous tab.
// Android app: the system Back arrives through the Capacitor App plugin; at the first screen it sends the app to the background.
// Privacy sheet: opens from the footer, reads in all four languages, closes with Done, Back and Escape.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];let checks=0;
const ok=(c,m)=>{checks++;if(!c)errs.push(m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function boot(cap){const hits=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
 const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));if(cap)w.Capacitor=cap}});
 const w=dom.window,D=w.document;return {w,D,hits,ev:s=>w.eval(s),$:q=>D.querySelector(q),click:q=>{const e=typeof q=='string'?D.querySelector(q):q;if(!e){errs.push('nothing to click: '+q);return}e.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))}}}
(async()=>{
 const A=boot(),{w,D,ev,$,click,hits}=A;const back=async()=>{w.history.back();await sleep(60)};const st=()=>w.history.state||{};
 await sleep(900);
 // first visit: no tour in the way (since 2027-01-01); the link opens it, Back closes it and the tour counts as seen
 ok($('#tSheet').hidden,'the tour opened by itself');click('#ptut');await sleep(40);
 ok(!$('#tSheet').hidden,'tour did not open from its link');ok(st().sh=='tSheet','tour is not a history entry: '+JSON.stringify(st()));
 await back();ok($('#tSheet').hidden,'Back did not close the tour');ok(ev('S.tut')==1,'tour not marked as seen after Back');ok(st().gz==1&&st().sh=='','state under the tour');
 // settings: Back, Done, Escape and a tap outside all close it, and the history stays in step
 const len0=w.history.length;
 for(const how of ['back','done','esc','outside']){click('[data-open=set]');await sleep(30);ok(!$('#setSheet').hidden,how+': settings did not open');ok(st().sh=='setSheet',how+': settings is not a history entry');
  if(how=='back')await back();else{if(how=='done')click('#closeSet');else if(how=='esc')D.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));else click('#setSheet');await sleep(120)}
  ok($('#setSheet').hidden,how+': settings still open');ok(st().sh=='',how+': history still points at the sheet');ok((w.location.hash||'')=='',how+': tab changed')}
 ok(w.history.length==len0,'history grew: '+len0+' -> '+w.history.length);
 // a click anywhere must not move the history while nothing changed
 const before=JSON.stringify(st());click('h1, h2');await sleep(40);ok(JSON.stringify(st())==before,'idle click changed the state');
 // the numbers sheet on the shopping list
 ev("S.dishes=[fromLib(Object.values(MENUS)[0][0])];persist();route()");await sleep(30);
 if($('#pyield')){click('#pyield');await sleep(30);ok(!$('#ySheet').hidden&&st().sh=='ySheet','numbers sheet did not open as an entry');await back();ok($('#ySheet').hidden,'Back did not close the numbers sheet')}else errs.push('no #pyield link');
 // Kids: place -> behaviour -> card, and Back walks the same way home
 w.location.hash='#kids';await sleep(60);ok($('#v-kids').classList.contains('on'),'kids tab not shown');
 const places=ev('KPL.map(x=>x[0])'),cards=ev('KB.map(x=>x.k)');let steps=0;
 for(const p of places)for(const c of [cards[0],cards[cards.length-1]]){
  click(`#kView [data-kpl="${p}"]`);await sleep(20);ok(ev('kP')==p&&st().kp==p,'place not in history '+p);
  click(`#kView [data-kb="${c}"]`);await sleep(20);ok(ev('kB')==c&&st().kb==c,'card not in history '+p+' '+c);ok(!!$('#kView .kt'),'no card '+p+' '+c);
  await back();ok(ev('kP')==p&&ev('kB')==''&&!$('#kView .kt')&&!!$('#kView [data-kb]'),'Back from the card did not show the list of behaviours '+p+' '+c);
  await back();ok(ev('kP')==''&&!!$(`#kView [data-kpl="${places[0]}"]`)&&!$('#kView [data-kb]'),'Back did not show the places '+p);ok(w.location.hash=='#kids','left the kids tab');steps+=2}
 // from a card to another tab and Back: the card is there again
 click(`#kView [data-kpl="${places[1]}"]`);await sleep(20);click(`#kView [data-kb="${cards[2]}"]`);await sleep(20);
 w.location.hash='#toys';await sleep(60);ok($('#v-toys').classList.contains('on'),'toys tab not shown');
 // Toys: three answers, Back returns one question at a time
 const ans=()=>[...D.querySelectorAll('#tView [data-tans]')];
 for(let i=0;i<3;i++){ok(ans().length>1,'toy question '+i+' missing');click(ans()[i%ans().length]);await sleep(20)}
 ok(D.querySelectorAll('#tView .trow').length==5,'no five picks');ok(Object.keys(JSON.parse(st().tf)).length==3,'answers not in history');
 for(let i=2;i>=0;i--){await back();ok(Object.keys(ev('TF')).length==i&&ans().length>1,'Back did not return to toy question '+(i+1));ok(w.location.hash=='#toys','left the toys tab at '+i)}
 await back();ok(w.location.hash=='#kids'&&$('#v-kids').classList.contains('on'),'Back did not return to the kids tab: '+w.location.hash);ok(ev('kP')==places[1]&&ev('kB')==cards[2]&&!!$('#kView .kt'),'the kids card was lost');
 // Privacy sheet in four languages
 w.location.hash='#home';await sleep(60);let EN=null;
 for(const l of ['en','hu','de','es','en']){ev(`S.lang='${l}';applyStatic()`);const b=$('#pprivacy');ok(!!b&&b.textContent.trim().length>3,l+' no privacy link in the footer');if(!b)continue;
  click(b);await sleep(30);ok(!$('#vSheet').hidden&&st().sh=='vSheet',l+' privacy sheet did not open');
  const ps=[...D.querySelectorAll('#vBody p')].map(p=>p.textContent.trim()),h=$('#vBody h2').textContent.trim(),all=[h,...ps];
  ok(ps.length==10,l+' privacy paragraphs '+ps.length);ok(all.every(x=>x&&!/undefined|\{d\}/.test(x)),l+' empty or unfilled privacy text');ok(/2026/.test(ps[8]),l+' no date');
  ok(D.querySelectorAll('#vBody a[href^="https://gerzsi.com/app-feedback/"]').length==1,l+' no contact link');ok(D.querySelectorAll('#vBody a[href*="amazon."]').length==0,l+' Amazon link in the privacy sheet');
  ok(/Abacus/.test(ps[2])&&/r\.jina\.ai/.test(ps[4])&&/Google Fonts/.test(ps[5])&&/gerzsi\.com/.test(ps[6]),l+' a named service is missing');
  if(l=='en'){if(EN)ok(JSON.stringify(EN)==JSON.stringify(all),'english privacy text not restored');EN=all}else all.forEach((x,i)=>ok(x!=EN[i],l+' still English: '+x));
  if(l=='hu'||l=='es')await back();else{click('#vClose');await sleep(120)}
  ok($('#vSheet').hidden&&st().sh=='',l+' privacy sheet did not close')}
 const n=k=>hits.filter(u=>u.endsWith('/gerzsi-app/'+k)).length;
 ok(n('privacy')==1,'privacy counter '+n('privacy'));ok(n('back-sheet')==1,'back-sheet counter '+n('back-sheet'));ok(n('back-step')==1,'back-step counter '+n('back-step'));
 ok(D.querySelectorAll('footer br').length==2&&D.querySelectorAll('footer a[href^="https://gerzsi.com/"]').length==1,'footer shape changed');

 // Android app: the App plugin hands the Back button to the page
 let cb=null,mini=0;const B=boot({isNativePlatform:()=>true,Plugins:{App:{addListener:(n,f)=>{if(n=='backButton')cb=f},minimizeApp:()=>{mini++}}}});
 await sleep(900);ok(typeof cb=='function','no backButton listener in the Android app');
 if(cb){ok(B.$('#tSheet').hidden,'android: the tour opened by itself');B.click('#ptut');await sleep(40);ok(!B.$('#tSheet').hidden,'android: tour not open');cb({canGoBack:true});await sleep(80);ok(B.$('#tSheet').hidden,'android: Back did not close the tour');ok(mini==0,'android: app sent away while a sheet was open');
  B.click('[data-open=set]');await sleep(30);cb({canGoBack:true});await sleep(80);ok(B.$('#setSheet').hidden,'android: Back did not close settings');
  B.w.location.hash='#kids';await sleep(60);cb({canGoBack:true});await sleep(80);ok((B.w.location.hash||'')!='#kids'&&B.$('#v-home').classList.contains('on'),'android: Back did not return to the Party tab');
  cb({canGoBack:false});await sleep(30);ok(mini==1,'android: Back on the first screen did not send the app to the background');
  B.click('[data-open=set]');await sleep(30);cb({canGoBack:false});await sleep(80);ok(B.$('#setSheet').hidden&&mini==1,'android: open sheet with canGoBack false')}
 console.log('checks',checks,'kids steps',steps,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0);
})();
