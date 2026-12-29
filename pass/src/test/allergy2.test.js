// Food allergy, part 2: marks on the shopping list and in the list that is sent, the request to guests in the
// invitation, and the notice and marks in the guest view. 4 languages x 9 allergens over the whole library.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const mk=(url,ls)=>{const hits=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
 const dom=new JSDOM(html,{runScripts:'dangerously',url,pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){if(ls)for(const k in ls)w.localStorage.setItem(k,ls[k]);w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({value:0}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){}}))}});
 return{w:dom.window,hits}};
const BASE='https://milyenvala-design.github.io/gerzsi-start/pass/';
const A=mk(BASE+'#home'),w=A.w,ev=s=>w.eval(s),D=w.document;
const UNTR=/Why read every|lines on this list|No line on this list|Read the label on everything|One of the guests has|A guest has a food allergy:|Tell the guests which/;
let rowsChecked=0,links=[];
setTimeout(()=>{
 ev(`S.dishes=LIB.map(x=>fromLib(x.name));S.party.drinks=DRINKS.map(d=>d.name);S.party.ad=10;S.party.kid=2;S.party.date='2027-03-20';S.alg={on:false,k:['m'],ask:true};drawParty()`);
 if(D.querySelector('#palgShop')||D.querySelector('#plist .alg'))errs.push('list marks without the tick');
 if(!D.querySelector('#palgTellL')||!D.querySelector('#palgTellL').hidden)errs.push('tell tick should be hidden without the allergy tick');
 if(ev('listText()').includes('['))errs.push('sent list marked without the tick');
 const AL=ev('ALG'),total=D.querySelectorAll('#plist label.pl').length;
 for(const l of ['en','hu','de','es']){ev(`S.lang='${l}';S.alg={on:true,k:[],ask:true};S.priceOn=false;drawParty()`);
  if(D.querySelector('#palgShop'))errs.push(l+' list box with nothing chosen');
  if(!D.querySelector('#palgTellL').hidden)errs.push(l+' tell tick shown with nothing chosen');
  for(const [k,en] of AL){D.querySelector(`#palg [data-alg="${k}"]`).click();const name=ev(`algName('${k}')`);
   if(D.querySelector('#palgTellL').hidden)errs.push(l+' tell tick hidden '+k);
   const rows=[...D.querySelectorAll('#plist label.pl')];if(rows.length!=total)errs.push(`${l} ${k} list rows ${rows.length} of ${total}`);let hit=0;
   rows.forEach(r=>{rowsChecked++;const key=r.querySelector('input[data-got]').dataset.got,m=r.querySelectorAll('.alg'),want=(ev('ALGI')[key]||'').includes(k);
    if(m.length>1)errs.push(`${l} ${key} marked twice`);if(!!m.length!=want)errs.push(`${l} list ${key} ${en}: marked ${!!m.length}, expected ${want}`);
    if(m.length){hit++;if(!m[0].textContent.includes(name)||/undefined|NaN|\{/.test(m[0].textContent))errs.push('bad list mark '+m[0].textContent);if(l!='en'&&m[0].textContent.includes('Usually has'))errs.push(l+' list mark not translated')}});
   const box=D.querySelector('#palgShop');if(!box){errs.push(l+' no list box '+k);continue}
   if(D.querySelectorAll('#palgShop').length!=1)errs.push(l+' two list boxes');
   if(box.classList.contains('warn')!=(hit>0))errs.push(`${l} ${k} list box kind`);if(hit&&!box.querySelector('b').textContent.includes(String(hit)))errs.push(`${l} ${k} list count`);
   if(/undefined|NaN|\{\w+\}/.test(box.textContent))errs.push(l+' bad text in list box');if(l!='en'&&UNTR.test(box.textContent))errs.push(l+' list box not translated');
   if(/\bsafe\b|biztonságos|sicher\b|seguro\b/i.test(box.textContent))errs.push(l+' list box says safe');
   if(!box.querySelector('a[href^="https://www.fda.gov/"]')||!box.querySelector('a[href="https://www.foodallergy.org/food-labels"]'))errs.push(l+' list box sources');
   if(box.querySelector('a[href*="amazon"]'))errs.push('amazon link in the list box');
   const dt=box.querySelector('details');if(!dt||dt.open)errs.push(l+' list box: the long text must start folded');else if(box.textContent.replace(dt.textContent,'').length>160)errs.push(l+' list box shows too much text: '+box.textContent.replace(dt.textContent,'').length);
   // the list that is sent
   const txt=ev('listText()'),lines=txt.split('\n').filter(x=>x.startsWith('- '));if(lines.length!=total)errs.push(l+' sent list lines');
   if(lines.filter(x=>x.includes('[')&&x.includes(name)).length!=hit)errs.push(`${l} ${k} sent list marks ${lines.filter(x=>x.includes('[')).length} vs ${hit}`);
   if(!txt.includes(ev(`T('A guest has a food allergy: {a}. Read the label on everything packaged.',{a:algName('${k}')})`)))errs.push(l+' sent list lacks the note');
   if(/undefined|NaN|\{\w+\}/.test(txt))errs.push(l+' bad sent list');
   // prices on: the marks stay, the price inputs come back
   if(k=='m'){ev('S.priceOn=true;drawParty()');if(D.querySelectorAll('#plist .alg').length!=hit)errs.push(l+' marks lost with prices on');if(D.querySelectorAll('#plist .ppr').length!=total)errs.push(l+' price inputs lost');ev('S.priceOn=false;drawParty()')}
   // ticking a line keeps the mark
   if(k=='w'){const c=D.querySelector('#plist label.pl .alg').closest('label').querySelector('input');c.click();if(!c.closest('label').querySelector('.alg'))errs.push(l+' mark lost on tick');c.click()}
   // invitation: the request to the guests, with and without a bring list, and the tick that turns it off
   const q=ev(`T('One of the guests has a food allergy: {a}. If you bring food, please choose something without it and keep the packaging.',{a:algName('${k}')})`);
   if(l!='en'&&q.startsWith('One of'))errs.push(l+' request not translated');
   for(const br of [0,1]){ev(`S.party.bring.items=${br?"{ice:{m:1},ice_cream:{m:0},beer:{m:1}}":'{}'}`);const t=ev('inviteText()');
    if(t.split(q).length!=2)errs.push(`${l} ${k} invitation request count (bring ${br})`);if(/undefined|NaN/.test(t))errs.push(l+' bad invitation');
    const m=t.match(/\?bring=(\S+)/);if(br){if(!m)errs.push(l+' no bring link');else{const o=JSON.parse(ev(`b64d(${JSON.stringify(m[1])})`));if(o.a!==k)errs.push(`${l} ${k} link carries ${o.a}`);if(l=='en')links.push([k,m[1]])}}}
   const tell=D.querySelector('#palgTell');tell.checked=false;tell.dispatchEvent(new w.Event('change',{bubbles:true}));ev(`S.party.bring.items={ice:{m:1}}`);
   const t2=ev('inviteText()'),m2=t2.match(/\?bring=(\S+)/);if(t2.includes(q))errs.push(l+' request stays when switched off');if(m2&&'a' in JSON.parse(ev(`b64d(${JSON.stringify(m2[1])})`)))errs.push(l+' link carries the allergy when switched off');
   if(!D.querySelector('#palgShop'))errs.push(l+' list box gone when the guest request is off');
   tell.checked=true;tell.dispatchEvent(new w.Event('change',{bubbles:true}));
   D.querySelector(`#palg [data-alg="${k}"]`).click();if(D.querySelector('#palgShop')||D.querySelector('#plist .alg'))errs.push(l+' list marks stay after untick '+k)}}
 // empty list
 ev(`S.lang='en';S.alg={on:true,k:['m'],ask:true};S.dishes=[];S.party.drinks=[];drawParty()`);if(D.querySelector('#palgShop'))errs.push('list box on an empty list');
 ev('window.__gzTrack=1');
 if(!A.hits.some(u=>/gerzsi-app\/alg-shop/.test(u)))errs.push('no alg-shop counter event');
 if(!A.hits.some(u=>/gerzsi-app\/alg-tell-off/.test(u)))errs.push('no alg-tell-off counter event');
 // guest view: every allergen in 4 languages, plus a link without allergy and one with junk in it
 let guestViews=0;const jobs=[];
 const b64=o=>Buffer.from(encodeURIComponent(JSON.stringify(o)).replace(/%([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16))),'binary').toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 for(const l of ['en','hu','de','es'])for(const [k,code] of links.concat([['','']])){
  jobs.push(()=>new Promise(res=>{const G=mk(BASE+(code?'?bring='+code:'?bring='+ev(`(()=>{S.alg.on=false;S.dishes=[fromLib(LIB[0].name)];S.party.drinks=[DRINKS[0].name];S.party.bring.items={ice:{m:1}};return inviteText().match(/\\?bring=(\\S+)/)[1]})()`)),{'gz-pass-lang':l});
   setTimeout(()=>{try{const gd=G.w.document,ge=s=>G.w.eval(s);ge(`S.lang='${l}';drawGuest()`);guestViews++;const box=gd.querySelector('#palgGuest');
    if(gd.querySelector('#bSheet').hidden)errs.push('guest sheet hidden');
    if(!k){if(box)errs.push('guest notice without allergy')}
    else{if(!box)errs.push(`${l} ${k} no guest notice`);else{const name=ge(`algName('${k}')`);if(!box.textContent.includes(name))errs.push(`${l} ${k} guest notice lacks the name`);if(l!='en'&&/One of the guests/.test(box.textContent))errs.push(l+' guest notice not translated');if(/undefined|NaN|\{\w+\}/.test(box.textContent))errs.push('bad guest notice')}
     const rows=[...gd.querySelectorAll('.brow')];if(rows.length!=3)errs.push(`${l} ${k} guest rows ${rows.length}`);
     const marked=rows.filter(r=>r.querySelector('small.alg')).length,want=['ice','ice_cream','beer'].filter(x=>(ge('ALGI')[x]||'').includes(k)).length;if(marked!=want)errs.push(`${l} ${k} guest marks ${marked} vs ${want}`);
     if(!G.hits.some(u=>/gerzsi-app\/alg-guest/.test(u)))errs.push(`${l} ${k} no alg-guest counter event`)}
    gd.querySelectorAll('a[href*="amazon"]').forEach(a=>{if(!/[?&]tag=gerzsiapp/.test(a.href))errs.push('guest amazon link without tag')})}catch(e){errs.push('guest view '+l+' '+k+': '+e.message)}G.w.close();res()},900)}))}
 // junk in the allergy field is dropped
 jobs.push(()=>new Promise(res=>{const G=mk(BASE+'?bring='+b64({i:'abcd1234',d:'2027-03-20',s:'18:00',p:'',t:'',u:'',a:'zm<m9Q',n:[['ice','',1]]}));setTimeout(()=>{try{if(G.w.eval('GV.a')!=='m')errs.push('junk allergy codes kept: '+G.w.eval('GV.a'))}catch(e){errs.push('junk link: '+e.message)}G.w.close();res()},900)}));
 jobs.reduce((p,j)=>p.then(j),Promise.resolve()).then(()=>{console.log('list rows checked',rowsChecked,'guest views',guestViews,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)})},1500);
