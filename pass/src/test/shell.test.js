// Kids card: the three later parts are folded; header, side menu and settings sheet follow the language.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[],hits=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document;
setTimeout(()=>{
 let cards=0,stat=0;const EN={};
 const sel=['.logo small','a.set','#setSheet h2','#setSheet label','#setSheet .seg button','#ovens option','#closeSet','#resetAll'];
 const texts=()=>sel.flatMap(q=>[...D.querySelectorAll(q)].map(e=>e.lastChild.textContent.trim()));
 for(const l of ['en','hu','de','es','en']){
  ev(`S.lang='${l}';applyStatic()`);const t=texts();stat+=t.length;
  if(t.length<18)errs.push(l+' static count '+t.length);
  if(t.some(x=>!x||/undefined/.test(x)))errs.push(l+' empty static text');
  if(l=='en'){if(EN.t&&JSON.stringify(EN.t)!=JSON.stringify(t))errs.push('english not restored');EN.t=t}
  else t.forEach((x,i)=>{if(x==EN.t[i])errs.push(l+' still English: '+x)});
  const al=[...D.querySelectorAll('[data-open=set][aria-label]')].map(e=>e.getAttribute('aria-label'));
  if(!al.length||al.some(a=>(l=='en')!=(a=='Settings')))errs.push(l+' aria-label '+al);
  if(D.querySelector('#voice')==null||D.querySelector('#themes button[data-th=dark]')==null)errs.push(l+' settings controls lost');
  const kv=D.querySelector('#kView');
  for(const p of ev('KPL.map(x=>x[0])'))for(const c of ev('KB.map(x=>x.k)')){ev(`kP='${p}';kB='${c}';drawKids()`);cards++;const id=l+' '+p+' '+c;
   const f=[...kv.querySelectorAll('details.kfold')];
   if(f.map(x=>x.dataset.kfold).join()!='two,habit,job')errs.push(id+' folds '+f.map(x=>x.dataset.kfold));
   f.forEach(x=>{if(x.open)errs.push(id+' fold open at start');if(!x.querySelector('summary span').textContent.trim())errs.push(id+' fold without title');
    if(x.querySelectorAll('[data-kvote]').length!=2)errs.push(id+' fold votes');if(x.querySelectorAll('p').length<1||x.textContent.length<40)errs.push(id+' fold empty')});
   for(const k of ['k1','ku','k6','k5']){const e=kv.querySelector('.ksec.'+k);if(!e||e.tagName=='DETAILS')errs.push(id+' '+k+' must stay open')}
   if(!kv.querySelector('.kwhy')||!kv.querySelector('.kskip')||!kv.querySelector('.knote')||!kv.querySelector('#kshare'))errs.push(id+' part missing');
   const sh=ev('kShare()');if(sh.split('\n').length<9)errs.push(id+' share shorter')}
 }
 // opening a fold counts once per session
 ev(`window.__gzTrack=1;S.lang='en';kP='home';kB=KB[0].k;drawKids()`);const d=D.querySelector('details.kfold');hits.length=0;
 d.open=true;d.dispatchEvent(new w.Event('toggle'));d.open=false;d.dispatchEvent(new w.Event('toggle'));d.open=true;d.dispatchEvent(new w.Event('toggle'));
 const h=hits.filter(u=>/\/gerzsi-app\/kids-open-two/.test(u));if(h.length!=2)errs.push('fold counter hits '+h.length+' (want 2: total + week)');
 console.log('kids cards',cards,'static texts',stat,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
