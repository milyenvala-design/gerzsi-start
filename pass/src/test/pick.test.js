// "Not sure what to cook?" helper on the Timeline: 4 languages x every answer combination, "Another three" walked, ideas added.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/#fire',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')});w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document;
setTimeout(()=>{
 const ord=(sel,ids)=>{const k=[...D.querySelector(sel).querySelectorAll(ids)].map(e=>e.id);return k.join()};
 if(ord('#v-fire','#libq,#impD,#pickD,#cats,#lib')!='libq,impD,pickD,cats,lib')errs.push('fire order '+ord('#v-fire','#libq,#impD,#pickD,#cats,#lib'));
 w.location.hash='#home';ev('route()');
 if(ord('#v-home','#pq,#impD,#pickD,#pcats,#pres')!='pq,impD,pickD,pcats,pres')errs.push('home order '+ord('#v-home','#pq,#impD,#pickD,#pcats,#pres'));
 if(D.querySelector('#v-fire #impD'))errs.push('import left on timeline while party is open');
 for(const l of ['hu','de','es']){ev(`S.lang='${l}';route()`);const tx=D.querySelector('#impD').textContent;if(/Import a recipe|Recipe page address|Read it|public relay|Paste the text/.test(tx))errs.push(l+' import block not translated')}
 ev(`S.lang='en';route()`);if(!/Import a recipe from a web page/.test(D.querySelector('#impD summary').textContent))errs.push('english import label lost');
 if(!D.querySelector('#impUrl')||!D.querySelector('#impGo'))errs.push('import controls missing');
 let screens=0,added=0;const seenAll=new Set();
 for(const l of ['en','hu','de','es']){ev(`S.lang='${l}';S.dishes=[];PK.n='';PK.t='any';PK.w='any';drawPick()`);
  const q=ev('PKQ.map(q=>[q[0],q[2].map(o=>o[0])])');
  if(D.querySelectorAll('#pickBox .lib button').length)errs.push(l+' ideas before any answer');
  for(const n of q[0][1])for(const t of q[1][1])for(const wh of q[2][1]){
   for(const a of ['n:'+n,'t:'+t,'w:'+wh])D.querySelector(`#pickBox [data-pkq="${a}"]`).click();
   const pool=ev('pickPool().L.length');const seen=new Set();
   for(let i=0;i<Math.ceil(pool/3)+1;i++){screens++;const bs=[...D.querySelectorAll('#pickBox .lib button')];
    if(bs.length!=Math.min(3,pool-(pool?((i*3)%(Math.ceil(pool/3)*3)):0))&&bs.length!=Math.min(3,pool))errs.push(`${l} ${n} ${t} ${wh} shows ${bs.length} of ${pool}`);
    bs.forEach(b=>{seen.add(b.dataset.padd);if(l=='en')seenAll.add(b.dataset.padd);if(/undefined|NaN/.test(b.textContent))errs.push('bad text '+b.textContent);
     const x=ev(`LIB.find(x=>x.name==${JSON.stringify(b.dataset.padd)})`);if(!x||x.cat!=n||(t!='any'&&x.prep+x.cook+x.rest>+t)||(wh!='any'&&x.where!=wh))errs.push(`${l} wrong idea ${b.dataset.padd} for ${n} ${t} ${wh}`)});
    const m=D.querySelector('#pickBox [data-pkmore]');if(!m)break;m.click()}
   if(seen.size!=pool)errs.push(`${l} ${n} ${t} ${wh} saw ${seen.size} of ${pool}`);
   if(!pool&&!D.querySelector('#pickBox .pkout p'))errs.push('no empty message')}
  if(/undefined|NaN/.test(D.querySelector('#pickD').textContent))errs.push(l+' bad text in helper');
  if(l!='en'){const d=ev(`I18N.${l}`);const miss=ev(`PKQ.flatMap(q=>[q[1]].concat(q[2].map(o=>o[1]))).concat(['Not sure what to cook?','Pick what you need and three ideas show up. The other two questions narrow them down.','Tap an idea to put it on the menu.','Nothing fits all three answers. Change one of them.','Your oven is already busy, so ideas that stay out of it come first.','Another three'])`).filter(s=>!(s in d));if(miss.length)errs.push(l+' untranslated '+miss.join(' / '))}
  // add ideas until the pool is empty: each lands on the menu once and leaves the list
  for(const a of ['n:main','t:any','w:any'])D.querySelector(`#pickBox [data-pkq="${a}"]`).click();
  for(let i=0;i<5;i++){const b=D.querySelector('#pickBox .lib button');const nm=b.dataset.padd;b.click();ev('drawPick()');added++;
   if(ev('S.dishes.filter(d=>d.name=='+JSON.stringify(nm)+').length')!=1)errs.push(l+' not added once: '+nm)}}
 setTimeout(()=>{if([...D.querySelectorAll('#pickBox .lib button')].some(b=>ev('S.dishes.some(d=>d.name=='+JSON.stringify(b.dataset.padd)+')')))errs.push('added dish still offered');
  if(ev('S.dishes.filter(d=>d.where=="oven").length>=2')&&ev('pickPool().busy')&&ev('pickPool().L[0].where')=='oven')errs.push('oven not last when busy');
  console.log('ideas reached',seenAll.size,'of',ev('LIB.length'),'screens',screens,'added',added,'errors',errs.length);errs.slice(0,20).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},50)},1500);
