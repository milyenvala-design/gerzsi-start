// Things to do together: every theme x 4 languages, "Another three" clicked through the whole pool.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')});w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s);
setTimeout(()=>{
 const tags={en:['www.amazon.com','gerzsiapp-20'],hu:['www.amazon.de','gerzsiapp0c-21'],de:['www.amazon.de','gerzsiapp0c-21'],es:['www.amazon.es','gerzsiapp-21']};
 const all=new Set();let screens=0,links=0;
 ev(`THEMES.forEach(t=>t.a.forEach(x=>window.__a=(window.__a||new Set()).add(x[0])));ACTS_ANY.forEach(x=>window.__a.add(x[0]))`);
 const total=w.__a.size;
 for(const l of ['en','hu','de','es']){ev(`S.lang='${l}'`);
  for(const k of ev('THEMES.map(t=>t.k)')){ev(`party().theme='${k}';Object.keys(ACTOFF).forEach(x=>delete ACTOFF[x]);drawTheme()`);
   const card=w.document.querySelector('#pthemeCard');const seen=new Set();const pool=ev(`THEME('${k}').a.length+ACTS_ANY.length`);
   const first=[...card.querySelectorAll('.act b')].map(b=>b.textContent);
   const own=ev(`THEME('${k}').a.slice(0,3).map(x=>T(x[0]))`);if(first.join('|')!=[...own].join('|'))errs.push(l+' '+k+' own ideas not first');
   for(let i=0;i<Math.ceil(pool/3)+1;i++){screens++;const acts=card.querySelectorAll('.act');
    if(acts.length!=3)errs.push(`${l} ${k} shows ${acts.length}`);
    const names=[...acts].map(a=>a.querySelector('b').textContent);if(new Set(names).size!=3)errs.push(`${l} ${k} duplicate on screen`);
    acts.forEach(a=>{seen.add(a.querySelector('b').textContent);if(/undefined|NaN/.test(a.textContent)||a.querySelector('span').textContent.length<30)errs.push(`${l} ${k} bad text`);
     if(l=='en')all.add(a.querySelector('b').textContent);
     a.querySelectorAll('a').forEach(x=>{links++;const u=new URL(x.href);if(u.host!=tags[l][0]||u.searchParams.get('tag')!=tags[l][1]||!u.searchParams.get('k'))errs.push(`${l} ${k} link ${x.href}`)})});
    const b=card.querySelector('[data-pactmore]');if(!b){errs.push(`${l} ${k} no button`);break}b.click()}
   if(seen.size!=pool)errs.push(`${l} ${k} saw ${seen.size} of ${pool}`)}
  if(l!='en'){const d=ev(`I18N.${l}`);const miss=ev(`ACTS_ANY.flatMap(x=>[x[0],x[1]]).concat(['Another three'])`).filter(s=>!(s in d));if(miss.length)errs.push(l+' untranslated '+miss.length)}}
 if(all.size!=total)errs.push(`reached ${all.size} of ${total}`);
 console.log('activities',total,'screens',screens,'amazon links',links,'errors',errs.length);errs.slice(0,20).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
