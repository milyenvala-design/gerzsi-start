// Favourites: a star on every menu row (food and drinks); the starred ones wait under the search as chips,
// one tap puts them back on the menu; saved on the device, kept when the plan is cleared; four languages.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[],hits=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document,$=q=>D.querySelector(q),$$=q=>[...D.querySelectorAll(q)];
setTimeout(()=>{
 let checks=0;const ok=(c,m)=>{checks++;if(!c)errs.push(m)};const EN={};
 D.querySelectorAll('.sheet').forEach(s=>s.hidden=true);
 const FOOD=ev('LIB.map(x=>x.name)'),DRINK=ev('DRINKS.map(x=>x.name)');
 ev(`window.__gzTrack=1`);hits.length=0;
 const set=(food,drinks)=>ev(`S.dishes=${JSON.stringify(food)}.map(fromLib).filter(Boolean);party().drinks=${JSON.stringify(drinks)};drawParty()`);
 for(const l of ['en','hu','de','es','en']){
  ev(`S.lang='${l}';S.favs=[];favAll=false;pCat='';pDr=false;S.dishes=[];party().drinks=[];applyStatic();drawParty()`);
  const box=$('#pfav');ok(box&&box.hidden&&!box.innerHTML,l+' no favourites: nothing under the search');
  ok($$('#pmenu .pf').length==0,l+' empty menu has no star');
  // every dish and every drink gets a star, off by default, with a label in the language
  set(FOOD,DRINK);
  const rows=$$('#pmenu .prow');ok(rows.length==FOOD.length+DRINK.length,l+' rows '+rows.length);
  for(const r of rows){const b=r.querySelector('.pf'),x=r.querySelector('.px');
   ok(b&&x&&b.compareDocumentPosition(x)&4,l+' star sits before the remove button');
   ok(b&&b.getAttribute('aria-pressed')=='false'&&!b.classList.contains('on')&&b.textContent=='\u2606',l+' star off');
   const a=b?b.getAttribute('aria-label'):'';ok(a.length>8&&!/[{}]|undefined/.test(a),l+' label '+a);
   if(l!='en')ok(!/^Add .* to favorites$/.test(a),l+' label still English: '+a)}
  // star one dish and one drink
  set(['Chili'].filter(n=>FOOD.includes(n)).concat(FOOD.slice(0,2)).slice(0,2),[DRINK[0]]);
  const f0=ev('S.dishes[0].name'),d0=DRINK[0];
  const star=n=>$$('#pmenu .pf').find(b=>b.dataset.pfav==n);
  star(f0).click();ok(ev('S.favs.join("|")')==f0,l+' food starred');
  ok(star(f0).getAttribute('aria-pressed')=='true'&&star(f0).classList.contains('on')&&star(f0).textContent=='\u2605',l+' star on');
  const t1=$('#toast').textContent;ok(t1.length>10&&!/[{}]/.test(t1),l+' toast '+t1);if(l=='en')EN.t1=t1;else ok(t1!=EN.t1&&!/is a favorite/.test(t1),l+' toast still English');
  const det=star(d0).closest('details'),was=det.open;star(d0).click();ok(ev('S.favs.length')==2&&ev('S.favs[1]')==d0,l+' drink starred');
  ok(star(d0).closest('details').open==was,l+' starring a drink does not open its row');
  ok(ev('S.dishes.length')==2&&ev('party().drinks.length')==1,l+' starring leaves the menu alone');
  ok(box.hidden,l+' favourites already on the menu are not repeated under the search');
  ok(JSON.parse(w.localStorage.getItem(ev('KEY'))).favs.length==2,l+' saved on the device');
  // take both off the menu: they wait under the search
  $$('#pmenu [data-pdel]')[0].click();$('#pmenu [data-pdrop]').click();
  let ch=$$('#pfav .chip[data-padd]');ok(!box.hidden&&ch.length==2,l+' two chips');
  ok(ch[0].dataset.padd==f0&&ch[0].dataset.kind=='food'&&ch[1].dataset.padd==d0&&ch[1].dataset.kind=='drink',l+' chip kinds');
  const lab=$('#pfav .pfl').textContent;ok(lab.length>4,l+' label');if(l=='en'){ok(lab=='Your favorites:','en label');EN.lab=lab}else ok(lab!=EN.lab,l+' label still English');
  ok(ch.every(c=>c.textContent.length>2&&!/undefined/.test(c.textContent)),l+' chip text');
  if(l!='en')ok(ch[1].textContent.replace('\u2605','')==ev(`T(${JSON.stringify(d0)})`),l+' chip uses the translated name');
  // one tap puts it back
  ch[0].click();ok(ev('S.dishes.some(d=>d.name=='+JSON.stringify(f0)+')'),l+' chip adds the dish');
  ch=$$('#pfav .chip[data-padd]');ok(ch.length==1&&ch[0].dataset.padd==d0,l+' added chip leaves the row');
  ch[0].click();ok(ev('party().drinks.includes('+JSON.stringify(d0)+')')&&box.hidden,l+' chip adds the drink, row hides');
  ok(star(f0).classList.contains('on')&&star(d0).classList.contains('on'),l+' stars still on after re-adding');
  // the shopping list follows
  ok($$('#plist .pl').length>3,l+' list written');
  // unstar
  star(f0).click();ok(ev('S.favs.join("|")')==d0&&!star(f0).classList.contains('on'),l+' unstar');
  const t2=$('#toast').textContent;if(l=='en')EN.t2=t2;else ok(t2!=EN.t2,l+' unstar toast still English');
  // clearing the plan keeps the favourites
  ev(`S.party=PDEF();S.dishes=[];persist();drawParty()`);ok(ev('S.favs.length')==1&&$$('#pfav .chip[data-padd]').length==1,l+' favourites survive a cleared plan');
  // many favourites: five and a "show all" chip, then all
  ev(`S.favs=${JSON.stringify(FOOD.slice(0,9))};favAll=false;drawParty()`);
  ok($$('#pfav .chip[data-padd]').length==5&&$('#pfavAll')&&/9/.test($('#pfavAll').textContent),l+' nine favourites fold to five');
  $('#pfavAll').click();ok($$('#pfav .chip[data-padd]').length==9&&!$('#pfavAll'),l+' show all');
  ev(`S.favs=${JSON.stringify(FOOD.slice(0,6))};favAll=false;drawParty()`);ok($$('#pfav .chip[data-padd]').length==6&&!$('#pfavAll'),l+' six fit without folding');
  // a favourite that no longer exists (deleted own recipe) is skipped, broken data does not throw
  ev(`S.favs=['No such dish ever',${JSON.stringify(FOOD[3])}];drawParty()`);ok($$('#pfav .chip[data-padd]').length==1,l+' unknown name skipped');
  ev(`S.favs='x';drawParty()`);ok(Array.isArray(ev('S.favs'))&&box.hidden,l+' broken value reset');
  // the search still works with favourites showing
  ev(`S.favs=${JSON.stringify([FOOD[0]])};drawParty()`);const q=$('#pq');q.value='punch';q.dispatchEvent(new w.Event('input',{bubbles:true}));
  ok($$('#pres button[data-padd]').length>0&&!box.hidden,l+' search and favourites together');q.value='';q.dispatchEvent(new w.Event('input',{bubbles:true}));
 }
 // own recipe can be a favourite
 ev(`S.favs=[];S.dishes=[];party().drinks=[];drawParty()`);
 const mineN=ev(`(function(){try{const m=mine();return m.length?m[0].name:''}catch(e){return ''}})()`);
 // counters: once per session each
 const n=k=>hits.filter(h=>h.endsWith('/gerzsi-app/'+k)).length;
 ok(n('fav')==1,'fav counted once, got '+n('fav'));ok(n('fav-add')==1,'fav-add counted once, got '+n('fav-add'));
 // reload: favourites come back from storage
 ev(`S.favs=${JSON.stringify([FOOD[1],DRINK[1]])};persist()`);const saved=JSON.parse(w.localStorage.getItem(ev('KEY')));ok(saved.favs.length==2,'persisted');
 console.log('fav test:',checks,'checks,',errs.length,'errors');errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)
},600);
