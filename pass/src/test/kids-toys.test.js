const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')});w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));w.__keys=new Set()}});
const w=dom.window,ev=s=>w.eval(s);
setTimeout(()=>{
 let n=0,links=0;const tags={en:['www.amazon.com','gerzsiapp-20'],hu:['www.amazon.de','gerzsiapp0c-21'],de:['www.amazon.de','gerzsiapp0c-21'],es:['www.amazon.es','gerzsiapp-21']};
 const chk=(l,root,what)=>{root.querySelectorAll('a[href*="amazon."]').forEach(a=>{links++;const u=new URL(a.href);if(u.host!=tags[l][0]||u.searchParams.get('tag')!=tags[l][1]||!u.searchParams.get('k'))errs.push(what+' bad link '+a.href)})};
 for(const l of ['en','hu','de','es']){
  ev(`S.lang='${l}'`);w.__keys.clear();
  ev(`location.hash='#kids';kP='';kB='';drawKids()`);const kv=w.document.querySelector('#kView');
  if(kv.querySelectorAll('.ktile').length!=6)errs.push(l+' places');chk(l,kv,l+' kids home');if(!kv.querySelector('form.amz'))errs.push(l+' no search on kids home');
  const places=ev('KPL.map(x=>x[0])'),cards=ev('KB.map(x=>x.k)');
  for(const p of places){ev(`kP='${p}';kB='';drawKids()`);if(kv.querySelectorAll('.ktile').length!=12)errs.push(l+' '+p+' tiles '+kv.querySelectorAll('.ktile').length);
   for(const c of cards){ev(`kP='${p}';kB='${c}';drawKids()`);n++;const t=kv.textContent;
    if(/undefined|NaN|\[object/.test(t))errs.push(l+' '+p+' '+c+' undefined');
    if(kv.querySelectorAll('.ksec').length!=7)errs.push(l+' '+p+' '+c+' sections '+kv.querySelectorAll('.ksec').length);
    const am=kv.querySelectorAll('.k6 a[href*="amazon."]').length;if(am<3)errs.push(l+' '+c+' amazon tiles '+am);
    if(!kv.querySelector('.k6 form.amz'))errs.push(l+' '+c+' no search');
    chk(l,kv,l+' '+c);const sh=ev('kShare()');if(!sh||/undefined/.test(sh))errs.push(l+' share '+c)}}
  // toys
  const ages=['1-2','3-4','5-6','7-9','10-12'],ints=['B','P','A','M','G','V','N','U','S','K','X'];const tv=w.document.querySelector('#tView');
  for(const a of ages)for(const i of ints)for(const b of [1,2,3]){ev(`TF={a:'${a}',i:'${i}',b:'${b}'};tRank=[];drawToys()`);n++;
   const rows=tv.querySelectorAll('.trow');if(rows.length!=5)errs.push(`${l} toys ${a} ${i} ${b}: ${rows.length} rows`);
   const names=[...rows].map(r=>r.querySelector('b').textContent);if(new Set(names).size!=names.length)errs.push(`${l} toys dup ${a} ${i} ${b}`);
   rows.forEach(r=>{const u=new URL(r.querySelector('a').href);const m=/^p_36:(\d+)-(\d*)$/.exec(u.searchParams.get('rh')||'');if(!m||+m[1]<5000||+m[1]!=[0,5000,10000,20000][b])errs.push(`${l} toys price ${u}`)});
   chk(l,tv,l+' toys');if(/undefined|NaN/.test(tv.textContent))errs.push(l+' toys undefined');
   if(i!='X'){const top=ev(`toyNow()[0][3]`);const has=ev(`TOYS.some(t=>t[3]=='${i}'&&t[1]<=${a.split('-')[1]}&&t[2]>=${a.split('-')[0]}&&t[4]>=${b})`);if(has&&top!=i)errs.push(`${l} toys interest not first ${a} ${i} ${b}`)}
   ev(`tOff+=5;drawToys()`);if(tv.querySelectorAll('.trow').length!=5)errs.push('more')}
  ev(`TF={};tRank=[];drawToys()`);if(tv.querySelectorAll('.tdots i').length!=3)errs.push(l+' toy steps');
  for(const a of ['1-2','B','1']){tv.querySelector('.kbtn').click()}
  if(tv.querySelectorAll('.trow').length!=5)errs.push(l+' toy click flow');
  if(l!='en'){const d=ev(`I18N.${l}`);const miss=[...w.__keys].filter(k=>!(k in d)&&!/^[\d–\-]+$/.test(k));if(miss.length)errs.push(l+' untranslated: '+JSON.stringify(miss.slice(0,12)))}
 }
 // toy coverage: at least 5 toys in band for each age x budget
 for(const a of ['1-2','3-4','5-6','7-9','10-12'])for(const b of [1,2,3]){const [lo,hi]=a.split('-');const c=ev(`TOYS.filter(t=>t[1]<=${hi}&&t[2]>=${lo}&&t[4]>=${b}).length`);if(c<5)errs.push(`coverage ${a} tier ${b}: ${c}`)}
 console.log('screens',n,'amazon links',links,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
