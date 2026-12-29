// "A guest has a food allergy": 4 languages x 9 allergens over the whole dish and drink library,
// known dishes spot-checked, own recipes reported as not checked, the invitation question on and off.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const hits=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/#home',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){}}))}});
const w=dom.window,ev=s=>w.eval(s),D=w.document;
// what each of these must be marked with (English names), checked against the recipe by hand
const KNOWN={'Meatloaf':['Milk','Eggs','Wheat (gluten)'],'Tuna noodle casserole':['Milk','Eggs','Wheat (gluten)','Fish'],'Jambalaya':['Shellfish'],'Clam chowder':['Milk','Wheat (gluten)','Shellfish'],'Sweet potato casserole':['Milk','Tree nuts'],'Mango lassi':['Milk'],'Whole roast chicken':['Milk'],'Hot apple cider':[]};
setTimeout(()=>{
 if(!D.querySelector('#palg #palgOn'))errs.push('no allergy tick on the party screen');
 if(D.querySelector('#palg .chip'))errs.push('chips shown before the tick');
 if(D.querySelector('#palgBox'))errs.push('box shown before the tick');
 const bad=ev('Object.keys(ALGI).filter(k=>!ING[k])');if(bad.length)errs.push('unknown ingredient in the allergen table: '+bad);
 ev(`S.dishes=LIB.map(x=>fromLib(x.name));S.party.drinks=DRINKS.map(d=>d.name);S.party.ad=10;S.party.date='2027-03-20';drawParty()`);
 const total=ev('S.dishes.length+party().drinks.length');
 if(D.querySelectorAll('#pmenu .alg,#pmenu .algq').length)errs.push('marks without the tick');
 const on=D.querySelector('#palgOn');on.checked=true;on.dispatchEvent(new w.Event('change',{bubbles:true}));
 if(D.querySelectorAll('#palg .chip').length!=9)errs.push('expected 9 allergen chips');
 if(D.querySelector('#palgBox'))errs.push('box shown with nothing chosen');
 let screens=0,marks=0;const AL=ev('ALG');
 for(const l of ['en','hu','de','es']){ev(`S.lang='${l}';S.alg={on:true,k:[],ask:true};drawParty()`);const dict=l=='en'?null:ev('I18N.'+l);
  if(dict){const miss=AL.map(a=>a[1]).concat(['A guest has a food allergy','Ask about food allergies in the invitation']).filter(s=>!(s in dict));if(miss.length)errs.push(l+' untranslated '+miss.join(' / '))}
  for(const [k,en] of AL){D.querySelector(`#palg [data-alg="${k}"]`).click();screens++;
   const chip=D.querySelector(`#palg [data-alg="${k}"]`);if(chip.getAttribute('aria-pressed')!='true'||!chip.classList.contains('on'))errs.push(l+' chip not pressed '+k);
   const rows=[...D.querySelectorAll('#pmenu .prow')];if(rows.length!=total)errs.push(`${l} ${k} rows ${rows.length} of ${total}`);
   const names=ev('S.dishes.map(d=>d.name).concat(drinkPlan().map(o=>o.d.name))');let hit=0;
   rows.forEach((r,i)=>{const m=r.querySelector('.alg');const ings=ev(`(REC[${JSON.stringify(names[i])}]||DRINKS.find(d=>d.name==${JSON.stringify(names[i])}).ing).map(x=>x[0])`);
    const want=ings.some(g=>(ev('ALGI')[g]||'').includes(k));if(!!m!=want)errs.push(`${l} ${names[i]} ${en}: marked ${!!m}, expected ${want}`);
    if(m){hit++;marks++;if(/undefined|NaN|\{/.test(m.textContent))errs.push('bad mark '+m.textContent);if(dict&&m.textContent.includes('Usually has'))errs.push(l+' mark not translated')}
    if(names[i] in KNOWN&&KNOWN[names[i]].includes(en)!=!!m)errs.push(`${l} known dish ${names[i]} / ${en} wrong`)});
   const box=D.querySelector('#palgBox');if(!box){errs.push(l+' no box for '+k);continue}
   if(box.classList.contains('warn')!=(hit>0))errs.push(`${l} ${k} box kind wrong`);
   if(hit&&!box.textContent.includes(String(hit)))errs.push(`${l} ${k} count missing`);
   if(/undefined|NaN|\{\w+\}/.test(box.textContent))errs.push(l+' bad text in box');
   if(box.querySelectorAll('a[href^="https://www.fda.gov/"],a[href^="https://www.michiganmedicine.org/"]').length!=2)errs.push(l+' source links missing');
   if(box.querySelector('a[href*="amazon"]'))errs.push('amazon link in the allergy box');
   if(dict&&/The app only knows|Cooking for a guest|Sources:|Usually contain|Nothing on your menu/.test(box.textContent))errs.push(l+' box not translated');
   D.querySelector(`#palg [data-alg="${k}"]`).click();if(D.querySelector('#palgBox')||D.querySelector('#pmenu .alg'))errs.push(l+' marks stay after untick '+k)}
  // peanuts: nothing in the library lists them, the box must still warn about labels and never say "safe"
  D.querySelector('#palg [data-alg="p"]').click();const b=D.querySelector('#palgBox');if(!b||!b.classList.contains('info'))errs.push(l+' peanut box');else if(/\bsafe\b|biztonságos|sicher\b|seguro\b/i.test(b.querySelector('b').textContent))errs.push(l+' says safe');
  // an own recipe is reported as not checked
  ev(`S.dishes.push({id:99999,name:'Grandma stew',prep:10,cook:30,rest:0,where:'stove',temp:0,safe:0,src:''});drawParty()`);
  if(D.querySelectorAll('#pmenu .algq').length!=1)errs.push(l+' own recipe not flagged as unchecked');ev('S.dishes.pop();drawParty()');
  // invitation
  const q=ev(`T('Food allergy, or something you do not eat? Tell me before I shop.')`);
  for(const br of [0,1]){ev(`S.party.bring.items=${br?"{ice:{m:1}}":'{}'}`);const t=ev('inviteText()');if(!t.includes(q))errs.push(l+' invitation lacks the question');if(t.split(q).length!=2)errs.push(l+' question twice');if(/undefined|NaN/.test(t))errs.push(l+' bad invitation')}
  const ask=D.querySelector('#palgAsk');ask.checked=false;ask.dispatchEvent(new w.Event('change',{bubbles:true}));if(ev('inviteText()').includes(q))errs.push(l+' question stays when switched off');
  ask.checked=true;ask.dispatchEvent(new w.Event('change',{bubbles:true}))}
 // state survives a reload of the saved data, and junk in it is dropped
 ev(`S.alg={on:1,k:['m','zz',5],ask:false};drawParty()`);if(ev('JSON.stringify(S.alg)')!='{"on":true,"k":["m"],"ask":false,"tell":true}')errs.push('state not cleaned: '+ev('JSON.stringify(S.alg)'));
 if(D.querySelector('#palgAsk').checked)errs.push('ask tick not restored');
 ev('window.__gzTrack=1');
 if(!hits.some(u=>/gerzsi-app\/alg(-|$)/.test(u)))errs.push('no counter event for the allergy tick');
 if(hits.some(u=>/alg/.test(u)&&!/gerzsi-app\/alg(-ask-off|-tell-off|-shop|-guest|-[mewpnfsyx])?(-\d{4}w\d\d)?$/.test(u)))errs.push('unexpected counter key');
 console.log('screens',screens,'marks checked',marks,'menu rows',total,'errors',errs.length);errs.slice(0,25).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
