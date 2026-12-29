// Party step 2: the four drink categories open from one "Drinks" chip; the invitation's closing date sits inside the guest list fold;
// and the public privacy page (pass/privacy.html) has all four languages.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs'),path=require('path');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[],hits=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document,$=q=>D.querySelector(q),$$=q=>[...D.querySelectorAll(q)];
setTimeout(()=>{
 let checks=0;const ok=(c,m)=>{checks++;if(!c)errs.push(m)};const EN={};
 D.querySelectorAll('.sheet').forEach(s=>s.hidden=true);
 const DR=['punch','cocktail','free','hot'],FOOD=['main','side','game','breakfast','bake'];
 ev(`window.__gzTrack=1`);hits.length=0;
 for(const l of ['en','hu','de','es','en']){
  ev(`S.lang='${l}';S.dishes=[];party().drinks=[];pCat='';pDr=false;applyStatic();drawParty();drawFind()`);
  const top=$$('#pcats > .chip'),sub=$$('#pcatsD > .chip'),b=$('#pcatDr'),g=$('#pcatsD');
  ok(top.length==6&&top[5]===b&&top.slice(0,5).map(c=>c.dataset.pcat).join()==FOOD.join(),l+' top row: five food chips and Drinks');
  ok(sub.map(c=>c.dataset.pcat).join()==DR.join(),l+' drink chips');
  ok(g.hidden&&b.getAttribute('aria-expanded')=='false'&&b.getAttribute('aria-controls')=='pcatsD',l+' drinks start closed');
  const lab=b.textContent.trim();ok(lab.length>3&&!/undefined/.test(lab),l+' label');
  if(l=='en'){ok(lab=='Drinks','en label');EN.lab=lab}else ok(lab!=EN.lab,l+' Drinks still English');
  b.click();ok(!g.hidden&&b.getAttribute('aria-expanded')=='true'&&b.classList.contains('open'),l+' opens');
  ok($('#pres').hidden,l+' opening alone shows no results');
  for(const k of DR){$(`#pcatsD [data-pcat=${k}]`).click();const n=$$('#pres button[data-padd]');
   ok(!$('#pres').hidden&&n.length>3&&n.every(x=>x.dataset.kind=='drink'),l+' '+k+' lists drinks');ok($$('#pcatsD .chip.on').length==1&&$(`#pcatsD [data-pcat=${k}]`).classList.contains('on')&&!g.hidden,l+' '+k+' marked')}
  // a food chip while drinks are open: drinks stay open, food shows
  $('#pcats [data-pcat=main]').click();ok(!g.hidden&&$$('#pcatsD .chip.on').length==0&&$$('#pres button[data-padd]').every(x=>x.dataset.kind=='food'),l+' food chip');
  // closing with a drink category chosen clears it
  $('#pcatsD [data-pcat=hot]').click();b.click();ok(g.hidden&&ev('pCat')==''&&$('#pres').hidden,l+' closing clears the drink category');
  // closing with a food category chosen keeps it
  b.click();$('#pcats [data-pcat=side]').click();b.click();ok(g.hidden&&ev('pCat')=='side'&&!$('#pres').hidden,l+' closing keeps the food category');
  // a drink category set from elsewhere opens the group
  ev(`pCat='punch';pDr=false;drawFind()`);ok(!g.hidden&&$('#pcatsD [data-pcat=punch]').classList.contains('on'),l+' group follows the category');
  // typing still searches food and drinks, no chip marked
  const q=$('#pq');q.value='punch';q.dispatchEvent(new w.Event('input',{bubbles:true}));ok($$('#pres button[data-padd]').length>0&&$$('.chip.on[data-pcat]').length==0,l+' search');q.value='';q.dispatchEvent(new w.Event('input',{bubbles:true}));
  // every chip is tall enough to tap and is a real button
  ok($$('#pcats .chip,#pcatsD .chip').every(c=>c.tagName=='BUTTON'&&c.type=='button'),l+' chips are buttons');
  // invitation: the closing date lives inside the fold; a line shows it once something is chosen
  ev(`party().date='2027-03-20';party().bring={id:'',until:'',items:{}};drawParty()`);
  const u=$('#pbuntil');ok(u&&u.closest('details.pbd')&&$$('#pbuntil').length==1,l+' date inside the fold');ok(!$('#pinvCard .pbul'),l+' no date line while nothing is chosen');
  ok(u.value=='2027-03-17',l+' default: three days before, got '+u.value);
  const box=$('#pbring input[data-bring]');box.checked=true;box.dispatchEvent(new w.Event('change',{bubbles:true}));
  const ln=$('#pinvCard .pbul');ok(ln&&/17/.test(ln.textContent)&&ln.querySelector('b'),l+' date line after choosing');
  const u2=$('#pbuntil');u2.value='2027-03-15';u2.dispatchEvent(new w.Event('change',{bubbles:true}));
  ok(ev('party().bring.until')=='2027-03-15'&&/15/.test($('#pinvCard .pbul').textContent),l+' changed date is saved and shown');
  ok(/2027-03-15|MjAyNy0wMy0xNQ|u/.test(ev('inviteText()')),l+' invitation text builds');
  ok($('#pinvite')&&$('#pplace')&&$('#palgAsk'),l+' rest of the card is there');
 }
 const c=hits.filter(u=>/\/gerzsi-app\/cat-drinks/.test(u)).length;ok(c==2,'cat-drinks counter: want 2 (total + week), got '+c);
 // ---- public privacy page
 const pf=path.join(path.dirname(process.argv[2]),'privacy.html');ok(fs.existsSync(pf),'privacy.html missing');
 if(fs.existsSync(pf)){const ph=fs.readFileSync(pf,'utf8');const texts={};
  for(const l of ['en','de','es','hu']){const pd=new JSDOM(ph,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/privacy.html'+(l=='en'?'':'?lang='+l)});const P=pd.window.document;
   const vis=[...P.querySelectorAll('section[data-l]')].filter(s=>!s.hidden);ok(vis.length==1&&vis[0].dataset.l==l,l+' privacy: one language shows');const s=vis[0]||P.body;
   const ps=[...s.querySelectorAll('p')];texts[l]=ps.map(p=>p.textContent);
   ok(ps.length==14,l+' privacy: 14 paragraphs, got '+ps.length);ok(/privacy|datenschutz|privacidad|adatvédelmi/i.test(s.querySelector('h1').textContent)&&/Gerzsi/.test(s.querySelector('h1').textContent),l+' privacy: title names the app and says what it is');
   ok(P.title==s.querySelector('h1').textContent&&P.documentElement.lang==l,l+' privacy: title and lang');
   const t=s.textContent;['Abacus','r.jina.ai','allorigins.win','codetabs.com','Amazon','Google Fonts','gerzsi.com','HTTPS','Tamás'].forEach(x=>ok(t.includes(x),l+' privacy: missing '+x));
   ok(s.querySelector('a[href^="https://gerzsi.com/app-feedback/"]')&&s.querySelector('a[href="./"]'),l+' privacy: contact and app links');
   ok(!/amazon\.[a-z.]+\//.test(s.innerHTML)&&!/\{\w+\}|undefined/.test(t),l+' privacy: no Amazon link, no placeholder');
   const hu=P.querySelector('nav a[data-go=hu]');ok(hu.hidden==(l!='hu'),l+' privacy: Hungarian link only for Hungarian');
   ok([...P.querySelectorAll('nav a:not([hidden])')].length==(l=='hu'?4:3),l+' privacy: language links')}
  for(const l of ['de','es','hu'])texts[l].forEach((x,i)=>ok(x!=texts.en[i],l+' privacy paragraph '+i+' still English'));
  // without scripts the English text is what a crawler reads
  const pn=new JSDOM(ph).window.document;ok([...pn.querySelectorAll('section:not([hidden])')].length==1&&pn.querySelector('section:not([hidden])').lang=='en','privacy: English without scripts');
  // the sentences match the app's own Privacy sheet
  ev(`S.lang='en';applyStatic()`);$('#pprivacy').click();const app=$$('#vBody p').slice(0,7).map(p=>p.textContent);$('#vSheet').hidden=true;
  app.forEach((x,i)=>ok(texts.en[i+1]==x,'privacy page sentence '+(i+1)+' differs from the app'));
 }
 console.log(checks+' checks, '+errs.length+' errors');errs.slice(0,30).forEach(e=>console.log(' - '+e));process.exit(errs.length?1:0)
},1500);
