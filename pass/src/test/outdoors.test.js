// Outdoors: hub, Turn-Back Clock sums, First Cast rig and bite game, SOS steps, Hot Spot, ticks, Amazon links, four languages
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];let n=0;const ok=(c,m)=>{n++;if(!c)errs.push(m)};
const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')});w.scrollTo=()=>{};w.matchMedia=()=>({matches:true,addListener(){},addEventListener(){}})}});
const w=dom.window,ev=s=>w.eval(s),D=w.document,STORE={en:['www.amazon.com','gerzsiapp-20'],hu:['www.amazon.de','gerzsiapp0c-21'],de:['www.amazon.de','gerzsiapp0c-21'],es:['www.amazon.es','gerzsiapp-21']};
const go=h=>{w.location.hash=h;ev('route()')},click=q=>{const e=D.querySelector(q);ok(e,'missing '+q);if(e)e.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
const links=id=>[...D.querySelectorAll('#v-'+id+' a[href*="amazon."]')];
function common(l,id){const v=D.querySelector('#v-'+id),t=v.textContent;ok(v.classList.contains('on'),l+id+' not shown');ok(!/undefined|NaN|\{\w\}|Invalid/.test(t),l+' '+id+' bad text '+(t.match(/.{20}(undefined|NaN|\{\w\}|Invalid).{10}/)||[''])[0]);
 if(id!='out'){const L=links(id);ok(L.length>=3,l+' '+id+' links '+L.length);L.forEach(a=>{const u=new URL(a.href);ok(u.host==STORE[l][0]&&u.searchParams.get('tag')==STORE[l][1]&&u.searchParams.get('k'),l+' '+a.href);ok(/sponsored/.test(a.rel),'rel')});ok(v.querySelector('form.amz'),id+' search box');ok(!v.querySelector('.pany'),id+' party box shown')}}
setTimeout(async()=>{
 ev("window.__keys=new Set()");
 for(const l of ['en','hu','de','es']){ev(`S.lang='${l}';S.unit='${l=='en'?'us':'si'}';S.out={};applyStatic()`);go('out');common(l,'out');ok(D.querySelectorAll('.opin').length==4,'pins');ok(D.querySelector('#homeOut svg')&&D.querySelector('#moreOut a'),'cards');
  for(const hill of ['flat','hilly','steep','down'])for(const who of ['a','k'])for(const mi of [1,4,9,20])for(const hot of [0,1])for(const st of ['06:00','09:00','15:30','22:00']){
   ev(`S.out=Object.assign(S.out||{},{hill:'${hill}',who:'${who}',mi:${mi},hot:${hot},start:'${st}'})`);go('turn');common(l,'turn');const p=ev('gzOut.plan()');
   ok(p.home>p.top&&p.top>p.st,'order');ok(p.last+p.ret<=p.set-60+.01,'back an hour before sunset');ok(p.ok==(p.top<=p.last),'fit');ok(p.ok?!!D.querySelector('#oTell'):!D.querySelector('#oTell'),'share button');if(!p.ok&&p.by>p.rise)ok(p.by+p.out<=p.last+.01,'start-by works');
   ok(hill!='down'||p.ret>p.out,'uphill way back is longer');ok(hill!='steep'||p.out>p.ret,'steep');ok(p.water>=(p.out+p.ret)/60*(hot?1:.5)-.01,'water')}
  for(const a of ['me','kid'])for(const b of ['lake','dock','river'])for(const c of ['worm','bread','lure']){ev(`Object.assign(S.out,{cw:'${a}',cp:'${b}',cb:'${c}'})`);go('cast');common(l,'cast');ok(!!D.querySelector('#oGo')==(c!='lure'),'game only with a bobber');ok(D.querySelectorAll('.orig li').length==(c=='lure'?2:4),'rig parts');ok((a=='kid')==!!D.querySelector('[data-ohave=vest]'),'vest')}
  click('#oKnotB');for(let i=0;i<5;i++){ok(D.querySelector('.okn svg'),'knot '+i);ok(D.querySelector('.okt').textContent.startsWith(i+1+'/5'),'knot step');click('[data-okn="1"]')}ok(D.querySelector('.okt').textContent.startsWith('1/5'),'knot restarts');
  go('sos');for(const s of ev('gzOut.SOS')){click(`.ospot[data-osos=${s[0]}]`);common(l,'sos');const box=D.querySelector('#oFix');if(s[5]==2){ok(box.querySelectorAll('li').length==s[4].length,'all steps at once');ok(box.textContent.includes(l=='en'?'911':'112'),'number')}
   else{for(let i=0;i<s[4].length;i++){ok(box.querySelector('[data-ofix="0"]'),s[0]+' step '+i);click('[data-ofix="0"]')}ok(!box.querySelector('[data-ofix]'),'end');click('#oFix [data-osos]');click('[data-ofix="1"]');ok(box.querySelector('.odone'),'worked')}}
  go('foot');for(const f of ev('gzOut.FOOT')){click(`.ospot[data-ofoot=${f[0]}]`);common(l,'foot');ok(D.querySelector('#footBody .ofix').textContent.length>80,'foot text')}
  const c=D.querySelector('#v-foot [data-ohave]');c.checked=true;c.dispatchEvent(new w.Event('change',{bubbles:true}));ok(c.closest('.oit').classList.contains('got')&&ev(`S.out.have['${c.dataset.ohave}']`)==1,'tick kept')}
 // every text used on these screens has all three translations
 const O=fs.readFileSync(__dirname+'/../outdoors-i18n.js','utf8'),rows=w.eval('('+O.slice(O.indexOf('\n[')+1,O.indexOf('].forEach(r')+1)+')');rows.forEach(r=>{ok(r.length==4&&r.every(x=>x),'row '+r[0]);ok(new Set(r.map(x=>(x.match(/\{\w+\}/g)||[]).sort().join())).size==1,'placeholders '+r[0])});
 for(const k of ev('[...window.__keys]'))for(const l of ['hu','de','es'])if(!ev('I18N')[l][k]&&!/^(Search|Privacy)$/.test(k)&&w.eval('gzOut')&&O.includes(JSON.stringify(k)))errs.push(l+' missing '+k);
 const src=fs.readFileSync(__dirname+'/../outdoors.js','utf8'),used=new Set();rows.forEach(r=>used.add(r[0]));for(const m of src.matchAll(/'((?:[^'\\\n]|\\.){12,})'/g)){const t=m[1].replace(/\\'/g,"'");if(/^[A-Z<][^<>${}]*[a-z][.?!]?$/.test(t)&&/ /.test(t)&&!used.has(t)&&!ev('I18N').hu[t]&&!/^Best /.test(t)&&!/^M\d/.test(t))errs.push('no translation: '+t)}
 // sunset guess: winter earlier than summer, sensible hours
 const g=ev('gzOut.sunGuess()');ok(g.set>14*60&&g.set<23*60&&g.rise>2*60&&g.rise<10*60,'sun '+g.rise+' '+g.set);
 // the bite game: early, late and right
 ev("S.lang='en';S.out.cb='worm';S.out.n=0");go('cast');const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(400);
 click('#oGo');await wait(100);click('#oGo');ok(/Too early/.test(D.querySelector('#oMsg').textContent),'early');
 click('#oGo');let t=0;while(ev('gzOut.G().s')!='bite'&&t++<300)await wait(40);click('#oGo');ok(/Got it/.test(D.querySelector('#oMsg').textContent)&&ev('S.out.n')==1,'catch '+D.querySelector('#oMsg').textContent);
 click('#oGo');t=0;while(ev('gzOut.G().s')!='end'&&t++<400)await wait(40);ok(/Too late/.test(D.querySelector('#oMsg').textContent),'late');
 click('#oGo');go('home');await wait(300);
 console.log('checks',n,'errors',errs.length);[...new Set(errs)].slice(0,30).forEach(e=>console.log(' -',e));process.exit(errs.length?1:0)},1500);
