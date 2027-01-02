/* The party planner in four steps: one on the screen at a time, one leading button, a ready menu goes straight to the list
   (but stays put when there is something to warn about), quick days, − and +, Back steps back, four languages. */
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs');let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;console.log('FAIL',m)}};const sleep=t=>new Promise(r=>setTimeout(r,t));
const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))ok(false,'page error '+e.message)});const hits=[];
const dom=new JSDOM(fs.readFileSync(process.argv[2],'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://example.org/pass/',beforeParse(w){w.scrollTo=()=>{};w.fetch=u=>{hits.push(String(u));return Promise.reject(new Error('offline'))}}});
const w=dom.window,d=w.document,$=q=>d.querySelector(q),$$=q=>[...d.querySelectorAll(q)],ev=s=>w.eval(s),step=()=>$('#v-home').dataset.ps;
const click=async q=>{const e=typeof q=='string'?$(q):q;if(!e){ok(false,'nothing to click '+q);return}e.click();await sleep(25)};
const shown=()=>$$('#v-home [data-on]').filter(e=>e.dataset.on==step());
(async()=>{await sleep(900);
 ok(step()=='1','starts at step 1');ok($('#tSheet').hidden,'no tour in the way');
 /* nothing may be orphaned: every block of the planner sits in exactly one step */
 for(const id of ['plastBox','pad','pkid','pdays','pdate','pserve','ptheme','pveg','palg','ptut','pnew2','homeOut','andCard','remCard'])ok($('#'+id)&&$('#'+id).closest('[data-on="1"]'),id+' in step 1');
 for(const id of ['pthemeCard','pq','pfav','slotHome','pcats','pcatsD','pres','pmenu','pnewBox','ptime','pi2'])ok($('#'+id)&&$('#'+id).closest('[data-on="2"]'),id+' in step 2');
 for(const id of ['plist','pglass','pcost','pcover','plossBox','pyield','puncheck','pacts','pgear'])ok($('#'+id)&&$('#'+id).closest('[data-on="3"]'),id+' in step 3');
 for(const id of ['partySay','pinvCard','pplace','pbring','pinvite','pcount','ptable','pi1','pi4','pthemeX','psaveBox','pfbCard'])ok($('#'+id)&&$('#'+id).closest('[data-on="4"]'),id+' in step 4');
 const NEW=['Guests','Food','List','Who is coming?','When?','Another day or time','Allergies, no meat, theme','Choose the food','Write my shopping list','What to do and when','Or tap a ready menu','Need an idea? Have a recipe?','No drinks on the list yet.','Add drinks','Change the food','Steps','Guests: {n}. On the menu: {c}. Tick things off as you go, and nobody runs out of ice on my watch.'];
 for(const L of ['en','hu','de','es','en']){ev(`S.huOn=1;S.lang='${L}';S.dishes=[];S.party=PDEF();goStep(1,1);drawParty()`);const T=s=>ev(`T(${JSON.stringify(s)})`);
  if(L!='en')NEW.forEach(s=>ok(T(s)!=s,L+' translated '+s));
  ok($$('#psb button').length==4&&$$('#psb [aria-current]').length==1,L+' step bar');ok($('#psb [aria-current] span').textContent==T('Guests'),L+' step name');
  ok($('#pwhen').hidden&&$('#pnew2').hidden,L+' no empty lines at the start');
  ok(!$('#pgob').hidden&&$('#pgo').textContent==T('Choose the food'),L+' main button 1');
  /* − and + */
  await click('[data-stp="pad:1"]');ok(ev('party().ad')==9&&$('#pad').value=='9',L+' plus');await click('[data-stp="pad:-1"]');await click('[data-stp="pkid:-1"]');ok(ev('party().ad')==8&&ev('party().kid')==0,L+' minus, never below zero');
  /* quick days */
  const days=$$('#pdays button');ok(days.length>=3&&days.length<=4,L+' days '+days.length);ok(new Set(days.map(b=>b.textContent)).size==days.length,L+' days differ');ok(days[0].textContent==T('Today')&&days[1].textContent==T('Tomorrow'),L+' today, tomorrow');
  ok(ev(`daysTo('${days[0].dataset.pday}')`)==0&&ev(`daysTo('${days[1].dataset.pday}')`)==1,L+' dates');
  for(const b of days.slice(2))ok([0,6].includes(ev(`pDate('${b.dataset.pday}').getDay()`)),L+' weekend '+b.textContent);
  await click('#pdays button:nth-child(2)');ok(ev('daysTo(party().date)')==1&&$('#pdate').value==ev('party().date')&&!$('#pwhen').hidden&&$$('#pdays .on').length==1,L+' day chosen');
  /* the whole job: menu, list */
  await click('#pgo');ok(step()=='2'&&$('#pgob').hidden,L+' step 2, nothing to lead on to yet');
  const R=$$('#pmenu .rmenu');ok(R.length==ev('Object.keys(MENUS).length'),L+' ready menus');ok(R.every(b=>b.querySelector('small').textContent.length>10),L+' menus say what is in them');
  await click(R[0]);ok(step()=='3'&&$$('#plist .pl').length>5,L+' ready menu leads to the list');ok(!$('#pacts').hidden&&!$('#pgob').hidden&&$('#pgo').textContent==T('What to do and when'),L+' list leads on to the plan');await click('#pgo');ok(step()=='4',L+' button reaches the plan');await click('[data-pgo="3"]');
  ok(!$('#psum').hidden&&$('#psum').textContent.includes(T('Green beans')),L+' list says what it is for');
  ok($('#pnodr .btn2'),L+' offers drinks');await click('#pdrGo');ok(step()=='2'&&!$('#pcatsD').hidden&&!$('#pres').hidden,L+' drinks open');
  await click('#pres button');ok(ev('party().drinks.length')==1&&!$('#pgob').hidden&&$('#pgo').textContent==T('Write my shopping list'),L+' main button 2');await click('#pgo');ok(step()=='3'&&!$('#pnodr .btn2'),L+' drink hint gone');
  /* Back steps back */
  w.history.back();await sleep(60);ok(step()=='2',L+' Back to food, got '+step());
  await click('[data-pgo="4"]');ok(step()=='4'&&$$('#pcount .pl').length>3&&!$('#ptable').hidden,L+' plan');
  /* something to warn about: stay and show it */
  for(const [name,set] of [['meatless',"party().veg=true"],['allergy',"alg().on=true;alg().k=['m','w','e']"],['no guests',"party().ad=0"]]){ev(`S.dishes=[];S.party=PDEF();pCat='';goStep(2,1);${set};drawParty()`);const b=$$('#pmenu .rmenu').find(b=>name!='allergy'||b.dataset.pmenu=='Game day');await click(b);ok(step()=='2'&&$('#pmenu .warn,#pmenu .info'),L+' '+name+': stays at the warning');ok(!$('#pgob').hidden,L+' '+name+': the list is one tap away')}
  ev("alg().on=false;S.dishes=[];S.party=PDEF();goStep(3,1);drawParty()");ok($('#pacts').hidden&&!$('#pgob').hidden&&$('#pgo').dataset.pgo=='2',L+' empty list leads to the food');
  /* invitation without a day asks for the day */
  ev('goStep(4,1)');await click('#pinvite');ok(step()=='1'&&$('#pdateD').open,L+' invitation asks for the day');$('#pdateD').open=false;
  ev('goStep(1,1);party().theme=THEMES[0].k;goStep(2,1);goStep(1,1)');ok($('#pspecD').open,L+' chosen theme is not hidden');$('#pspecD').open=false}
 for(const k of ['step-2','step-3','step-4','day-chip'])ok(hits.some(h=>h.endsWith('/'+k)),'counter '+k);
 console.log('steps test:',n,'checks,',err,'errors');process.exit(err?1:0)})();
