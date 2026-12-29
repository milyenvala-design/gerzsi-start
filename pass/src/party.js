/* ===== Guests are coming: the home screen ===== */
const PDEF=()=>({date:'',ad:8,kid:0,veg:false,theme:'',customs:true,loss:'less',drinks:[],got:{},done:{}});
function party(){const p=S.party&&typeof S.party=='object'?S.party:{};const d=PDEF();
 S.party={date:/^\d{4}-\d\d-\d\d$/.test(p.date||'')?p.date:'',ad:Math.round(Math.min(500,q(p.ad??d.ad,500))),kid:Math.round(Math.min(500,q(p.kid??0,500))),veg:!!p.veg,theme:THEME(p.theme)?p.theme:'',customs:p.customs!==false,loss:p.loss=='more'?'more':'less',
  drinks:(Array.isArray(p.drinks)?p.drinks:[]).filter(n=>DRINKS.some(x=>x.name==n)),got:p.got&&typeof p.got=='object'?p.got:{},done:p.done&&typeof p.done=='object'?p.done:{}};return S.party}
const FR={0:'',.25:'¼',.5:'½',.75:'¾'};
const qtr=x=>{x=Math.ceil(x*4-1e-9)/4;const w=Math.floor(x),f=FR[Math.round((x-w)*100)/100]||'';return(w||!f?w:'')+f};
function fmtW(oz){if(us()){if(oz<12)return Math.max(1,Math.ceil(oz-1e-9))+' oz';return qtr(oz/16)+' lb'}
 const g=oz*28.35;if(g<100)return Math.max(10,Math.ceil(g/10-1e-9)*10)+' g';if(g<1000)return Math.ceil(g/50-1e-9)*50+' g';return(Math.ceil(g/100-1e-9)/10)+' kg'}
function fmtV(fl){if(us()){if(fl<1.5)return Math.max(1,Math.ceil(fl*2-1e-9))+' tbsp';if(fl<=64)return qtr(fl/8)+(fl/8<=1?' cup':' cups');if(fl<128)return qtr(fl/32)+' quarts';return qtr(fl/128)+' gal'}
 const ml=fl*29.57;if(ml<50)return Math.max(5,Math.ceil(ml/5-1e-9)*5)+' ml';if(ml<1000)return Math.ceil(ml/50-1e-9)*50+' ml';return(Math.ceil(ml/100-1e-9)/10)+' L'}
const plural=(n,s)=>{if(n==1)return s;const i=s.indexOf(' '),w=i<0?s:s.slice(0,i),r=i<0?'':s.slice(i);return w+(/(x|ch|sh)$/.test(w)?'es':'s')+r};
function amount(g,x){if(g.t=='c'){return{big:String(Math.max(1,Math.ceil(x-1e-9))),sub:''}}
 if(g.pack){const n=Math.max(1,Math.ceil(x/g.pack[0]-1e-9));return{big:n+' '+plural(n,g.pack[1]),sub:'needs '+(g.t=='w'?fmtW(x):fmtV(x))}}
 const big=g.t=='w'?fmtW(x):fmtV(x);let sub='';if(g.each){const n=Math.max(1,Math.round(x/g.each));sub='about '+n}return{big,sub}}
const guests=()=>{const p=party();return{n:p.ad+p.kid,E:p.ad+p.kid*.5}};
function drinkPlan(){const p=party(),D=p.drinks.map(n=>DRINKS.find(x=>x.name==n)).filter(Boolean);if(!D.length)return[];
 const free=D.filter(d=>!d.alc),out=D.map(d=>({d,n:0}));
 out.forEach(o=>{o.n+=p.ad*4/D.length});if(free.length)out.forEach(o=>{if(!o.d.alc)o.n+=p.kid*3/free.length});
 out.forEach(o=>o.n=Math.ceil(o.n-1e-9));return out}
function partyList(){const p=party(),{n,E}=guests(),lo=p.loss=='more',tot={},skip=[];
 const add=(k,a)=>{const g=ING[k];if(!g||!(a>0))return;tot[k]=(tot[k]||0)+a/(lo?g.ylo:g.yhi)};
 S.dishes.forEach(d=>{const r=REC[d.name];if(r)r.forEach(x=>add(x[0],x[1]*E));else skip.push(d.name)});
 const dp=drinkPlan();dp.forEach(o=>o.d.ing.forEach(x=>add(x[0],x[1]*o.n)));
 if(n&&(S.dishes.length||dp.length))add('ice',n*16*(dp.some(o=>o.d.ice)?1.5:1));
 const rows=Object.keys(tot).map(k=>({g:ING[k],x:tot[k],...amount(ING[k],tot[k])}));
 return{rows,skip,dp}}
const listKey=r=>r.g.k;
function listText(){const p=party(),{n}=guests(),L=partyList(),out=['Shopping list for '+n+' '+(n==1?'guest':'guests')+(p.date?', '+dateLabel(p.date):'')];
 Object.keys(AISLE).forEach(a=>{const R=L.rows.filter(r=>r.g.a==a);if(!R.length)return;out.push('',AISLE[a].toUpperCase());R.forEach(r=>out.push('- '+r.g.n+': '+r.big+(r.sub?' ('+r.sub+')':'')))});
 out.push('','Check you have salt, pepper, oil and the usual spices.','Made with the Gerzsi app, gerzsi.com');return out.join('\n')}
const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const pDate=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const dateLabel=s=>{const d=pDate(s);return DAYN[d.getDay()]+', '+MON[d.getMonth()]+' '+d.getDate()};
const daysTo=s=>Math.round((pDate(s)-new Date().setHours(0,0,0,0))/864e5);
const shortDate=d=>DAYN[d.getDay()].slice(0,3)+', '+MON[d.getMonth()].slice(0,3)+' '+d.getDate();

/* ---------- party shopping: not kitchen gear, with delivery time ---------- */
const th=()=>{const t=THEME(party().theme);return t&&t.q?t.q+' ':''};
function shipNote(){const p=party();if(!p.date)return `<div class="shipn">${I('clock')}<div>Ordering online? Set the party date on the Party screen and you get the last safe day to order.</div></div>`;
 const left=daysTo(p.date);if(left<0)return'';const day=n=>{const d=pDate(p.date);d.setDate(d.getDate()-n);return shortDate(d)};
 if(left>=8)return `<div class="shipn">${I('clock')}<div>The party is in ${left} days. <b>Order by ${day(6)}</b> to be safe, and check the delivery date on each item before you buy.</div></div>`;
 if(left>=3)return `<div class="shipn">${I('alert')}<div><b>Only ${left} days left.</b> Buy only what shows a delivery date of ${day(1)} or earlier. Anything slower, get in a store.</div></div>`;
 return `<div class="shipn">${I('alert')}<div><b>${left==0?'The party is today':left==1?'The party is tomorrow':'Two days left'}.</b> Too close for most deliveries. Use this as a list for the store.</div></div>`}
const IDEAS={
 scene:()=>[['Tablecloth',th()+'tablecloth','The fastest way to change a room'],['Decorations',th()+'party decorations','Pick one color and repeat it'],['Invitations',th()+'party invitations','Paper ones get answered'],['Something to wear',th()+'party outfit','Order early, in case it has to go back'],['String lights or candles','warm white string lights indoor','Low light makes every table look good']],
 table:()=>[['Napkins',th()+'napkins','Cloth for a dinner, paper for a crowd'],['Plates and cups',th()+'party plates and cups set','Nobody washes up at midnight'],['Centerpiece',th()+'table centerpiece','Keep it low, so people can see each other'],['Place cards','place cards for table','They end the "where do I sit" shuffle'],['Glass markers','wine glass markers','Fewer lost drinks, fewer glasses to wash']],
 evening:()=>[['Bluetooth speaker','bluetooth speaker','Music before the first guest rings'],party().kid?['Kids\' table activities','kids party activity coloring tablecloth','Buys the adults an hour']:['Party game','party games for adults','For the lull after dessert'],['Take-home boxes','take out food containers with lids','Send the leftovers home with the guests'],['Folding chairs','folding chairs set','Count the seats before the guests do'],['Thank-you favors',th()+'party favors','A small thing by the door']],
 any:()=>[['Tablecloth',th()+'tablecloth','For the table'],['Decorations',th()+'party decorations','For the room'],['Something to wear',th()+'party outfit','For you']]};
function ideaShop(items,ph){return `<div class="shop"><div class="gear">${items.map(n=>`<a href="${AMZ(n[1])}" target="_blank" rel="sponsored noopener">${I('cart')}<div>${n[0]}<span>${n[2]}</span></div></a>`).join('')}</div>${shipNote()}
<form class="amz">${I('search')}<input type="search" placeholder="${ph||'Missing something else? Search Amazon'}" aria-label="Search Amazon"><button class="btn2" type="submit">Search</button></form>
<p class="fine" style="margin-top:8px">Amazon search links. As an Amazon Associate, gerzsi.com earns from qualifying purchases.</p></div>`}
function drawIdeas(){const box=(id,title,k,ph)=>{const el=$('#'+id);if(!el)return;const open=el.querySelector('details')?.open;el.innerHTML=`<details class="ideas"${open?' open':''}><summary>${I('plus')}${title}${I('chev').replace('class="ic"','class="ic chev"')}</summary>${ideaShop(IDEAS[k](),ph)}</details>`};
 box('pi1','Set the scene: tablecloth, decorations, outfit','scene','Search Amazon: balloons, banner, dress…');
 box('pi2','Dress the table: napkins, plates, place cards','table','Search Amazon: runner, candles, cups…');
 box('pi4','For the evening: music, games, take-home boxes','evening','Search Amazon: games, speaker, favors…');
 $$('.view').forEach(v=>{if(v.id=='v-home')return;const w=v.querySelector('.wrap');if(!w)return;let c=w.querySelector('.pany');if(!c){c=document.createElement('div');c.className='card pany';w.appendChild(c)}
  c.innerHTML='<h2>For the party, not the kitchen</h2><p class="fine" style="margin:4px 0 10px">Tablecloth, decorations, something to wear. Search for anything that is still missing.</p>'+ideaShop(IDEAS.any(),'Search Amazon for anything')})}
function drawTheme(){const el=$('#pthemeCard');if(!el)return;const p=party(),t=THEME(p.theme);if(!t){el.hidden=true;el.innerHTML='';return}el.hidden=false;
 const on=new Set(S.dishes.map(d=>d.name).concat(p.drinks)),kind=n=>DRINKS.some(d=>d.name==n)?'drink':'food';
 const open=new Set($$('#pthemeCard details[open]').map(d=>d.dataset.k));
 el.innerHTML=`<h2>${esc(t.n)}</h2>
 <label class="tick" style="margin-top:10px"><input type="checkbox" id="pcustoms"${p.customs?' checked':''}> Show the customs</label>
 ${p.customs?`<p style="margin-top:10px">${esc(t.c)}</p>`:''}
 <h3>Goes on the table</h3><div class="chips">${t.m.map(n=>`<button type="button" class="chip${on.has(n)?' on':''}" data-padd="${esc(n)}" data-kind="${kind(n)}">${I(on.has(n)?'check':'plus')}${esc(n)}</button>`).join('')}</div>
 <p class="fine" style="margin-top:8px">Tap to put it on the menu. The shopping list picks up the ingredients.</p>
 <h3>Things to do together</h3>${t.a.map(x=>`<div class="act"><b>${esc(x[0])}</b><span>${esc(x[1])}${x[2]?` <a href="${AMZ(x[2])}" target="_blank" rel="sponsored noopener">Find it on Amazon</a>`:''}</span></div>`).join('')}
 <details class="ideas" data-k="s"${open.has('s')?' open':''}><summary>${I('plus')}What it takes: accessories and tools${I('chev').replace('class="ic"','class="ic chev"')}</summary>${ideaShop(t.s,'Search Amazon for this theme')}</details>
 <details class="ideas" data-k="g"${open.has('g')?' open':''}><summary>${I('plus')}Gifts and take-homes${I('chev').replace('class="ic"','class="ic chev"')}</summary>${ideaShop(t.gift,'Search Amazon for a gift')}</details>`}

const shop0=shop;shop=function(items,ph){return shop0(items,ph).replace('<form class="amz">',shipNote()+'<form class="amz">')};

/* ---------- anonymous counter: no cookies, no ids, only totals ---------- */
const CNT='https://abacus.jasoncameron.dev/hit/gerzsi-app/',seen={};
function wk(){const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));const y=t.getUTCFullYear();return y+'w'+pad(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7))}
function track(ev,once){try{if(once){if(seen[ev])return;seen[ev]=1;try{if(sessionStorage.getItem('gz-'+ev))return;sessionStorage.setItem('gz-'+ev,'1')}catch(_){}}
 if(location.protocol=='file:'&&!window.__gzTrack)return;[ev,ev+'-'+wk()].forEach(k=>fetch(CNT+k,{mode:'no-cors',keepalive:true,credentials:'omit'}).catch(()=>{}))}catch(_){}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="amazon.com"]');if(a){track('amz');track(a.closest('.ideas,.pany,#pthemeCard')?'amz-party':'amz-kitchen')}},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form.amz');if(f&&f.querySelector('input').value.trim()){track('amz');track('amz-search')}},true);

/* ---------- search ---------- */
let pCat='';
const PCATS=[['main','Mains'],['side','Sides'],['game','Game day'],['breakfast','Breakfast'],['bake','Baking'],['punch','Punches'],['cocktail','Cocktails'],['free','No alcohol'],['hot','Warm drinks']];
function findAll(){const raw=($('#pq')?.value||'').toLowerCase().trim(),words=raw.split(/\s+/).filter(Boolean);
 const food=LIB.concat(mine().map(x=>({...x,cat:'mine'}))).map(x=>({kind:'food',name:x.name,cat:x.cat,hay:(x.name+' '+(CATS.find(c=>c[0]==x.cat)||['',''])[1]+' '+(x.co=='ca'?'canada canadian':'')+' '+(MEATLESS.has(x.name)?'vegetarian meatless':'')).toLowerCase(),sub:dur(x.prep+x.cook+x.rest)+(x.co=='ca'?' · Canada':'')}));
 const drink=DRINKS.map(d=>({kind:'drink',name:d.name,cat:d.g,hay:(d.name+' '+DGROUP[d.g]+' drink '+(d.alc?'alcohol':'no alcohol kids mocktail alcohol-free')+' '+PLACE[d.co]+' '+d.ing.map(i=>ING[i[0]]?ING[i[0]].n:'').join(' ')).toLowerCase(),sub:DGROUP[d.g]+' · '+PLACE[d.co]}));
 let L=food.concat(drink);if(words.length)L=L.filter(x=>words.every(w=>x.hay.includes(w)));else if(pCat)L=L.filter(x=>x.cat==pCat);else L=[];
 return{L,raw}}
function drawFind(){const el=$('#pres');if(!el)return;const {L,raw}=findAll(),p=party(),on=new Set(S.dishes.map(d=>d.name).concat(p.drinks));
 $$('#pcats .chip').forEach(c=>c.classList.toggle('on',!raw&&c.dataset.pcat==pCat));
 if(!raw&&!pCat){el.innerHTML='';el.hidden=true;return}el.hidden=false;
 el.innerHTML=L.slice(0,60).map(x=>`<button type="button" data-padd="${esc(x.name)}" data-kind="${x.kind}" class="${on.has(x.name)?'has':''}">${I(on.has(x.name)?'check':'plus')}<span>${esc(x.name)}<small>${esc(x.sub)}</small></span></button>`).join('')||`<p class="fine" style="grid-column:1/-1">Nothing by that name. Try one word, like "chicken" or "punch". You can add your own dish on the <a href="#fire">timeline</a>.</p>`}

/* ---------- menu ---------- */
function drawMenu(){const el=$('#pmenu');if(!el)return;const p=party(),{n}=guests(),dp=drinkPlan();
 const food=S.dishes.map(d=>`<div class="prow"><span class="pt">${I((WHERE[d.where]||WHERE.none)[1])}</span><span class="pn">${esc(d.name)}<small>${dur(d.prep+d.cook+d.rest)}${AHEAD[d.name]?' · can be started the day before':''}</small></span><button type="button" class="px" data-pdel="${d.id}" aria-label="Remove ${esc(d.name)}">×</button></div>`).join('');
 const drinks=dp.map(o=>`<details class="prow pd"><summary><span class="pt k">${I('leaf')}</span><span class="pn">${esc(o.d.name)}<small>${o.n} servings · ${o.d.glass}${o.d.alc?'':' · no alcohol'}</small></span><button type="button" class="px" data-pdrop="${esc(o.d.name)}" aria-label="Remove ${esc(o.d.name)}">×</button></summary><p class="fine">${esc(o.d.how)}</p></details>`).join('');
 const W=[];
 if(!n)W.push(['How many are coming? The list needs a number.',1]);
 if(p.veg&&S.dishes.length){const v=S.dishes.filter(d=>MEATLESS.has(d.name));if(!v.length)W.push(['Nothing on the menu is meatless. Add one dish your vegetarian guests can make a meal of, like '+MEATLESS_MAIN[0].toLowerCase()+'.',1]);else if(!v.some(d=>MEATLESS_MAIN.includes(d.name)||/dip|pizza|pasta|mac/i.test(d.name)))W.push(['Only side dishes are meatless. Make one of them big enough to be a meal.',0])}
 if(p.kid&&dp.length&&!dp.some(o=>!o.d.alc))W.push(['Kids are coming and every drink has alcohol. Add one from "No alcohol".',1]);
 else if(dp.length&&!dp.some(o=>!o.d.alc))W.push(['Add one drink without alcohol. Somebody is always driving.',0]);
 el.innerHTML=(food||drinks?food+drinks:'<p class="fine">Nothing chosen yet. Search above, or start from a ready menu:</p><div class="chips" style="margin-top:10px">'+Object.keys(MENUS).map(k=>`<button type="button" class="chip" data-pmenu="${esc(k)}">${esc(k)}</button>`).join('')+'</div>')+
  W.map(w=>`<div class="${w[1]?'warn':'info'}">${I(w[1]?'alert':'info')}<div>${w[0]}</div></div>`).join('');
 const t=$('#ptime');if(t){if(S.dishes.length){const ev=events();t.hidden=false;t.innerHTML=`${I('clock')}<div>To eat at <b>${clockOf(serveMin())}</b>, your first job starts at <b>${relClock(ev[0].t)}${dayBack(ev[0].t)?' '+dayBack(ev[0].t):''}</b>. <a href="#fire">See the full timeline</a></div>`}else t.hidden=true}}

/* ---------- shopping list ---------- */
function drawShop(){const el=$('#plist');if(!el)return;const p=party(),L=partyList(),{n}=guests();
 $$('#ploss button').forEach(b=>b.classList.toggle('on',b.dataset.loss==p.loss));
 if(!L.rows.length){el.innerHTML='<p class="fine">Choose the food and the drinks, and the list writes itself.</p>';$('#pacts').hidden=true;$('#pglass').innerHTML='';return}
 $('#pacts').hidden=false;
 el.innerHTML=Object.keys(AISLE).map(a=>{const R=L.rows.filter(r=>r.g.a==a);if(!R.length)return'';return `<h3>${AISLE[a]}</h3>`+R.map(r=>{const k=listKey(r);return `<label class="pl${p.got[k]?' got':''}"><input type="checkbox" data-got="${k}"${p.got[k]?' checked':''}><span class="pn">${esc(r.g.n)}${r.sub?`<small>${esc(r.sub)}</small>`:''}</span><b>${r.big}</b></label>`}).join('')}).join('')+
  `<p class="fine" style="margin-top:12px">For ${n} ${n==1?'guest':'guests'}${p.kid?', kids counted as half a portion':''}. Check you have salt, pepper, oil and the usual spices.${L.skip.length?' Not counted, because the app has no recipe for it: '+esc(L.skip.join(', '))+'.':''}</p>`;
 const G=$('#pglass');if(L.dp.length){const types={};L.dp.forEach(o=>{types[o.d.glass]=(types[o.d.glass]||0)+1});
  G.innerHTML=`<div class="info">${I('info')}<div><b>Glasses:</b> ${Object.keys(types).map(t=>Math.ceil(n*1.25)+' × '+t).join(', ')} if you wash as you go, or about ${n*3} disposable cups. <b>Ice:</b> a pound per guest, and half as much again when drinks are served over ice. It is on the list.</div></div>`}else G.innerHTML=''}
function drawYield(){const R=Object.values(ING).filter(g=>g.yhi<1||g.ylo<1);
 $('#yBody').innerHTML=Object.keys(AISLE).map(a=>{const X=R.filter(g=>g.a==a);if(!X.length)return'';return `<h3>${AISLE[a]}</h3><table class="yt"><tr><th>Bought</th><th>Less loss</th><th>More loss</th></tr>${X.map(g=>`<tr><td>${esc(g.n)}</td><td>${Math.round(g.yhi*100)}%</td><td>${Math.round(g.ylo*100)}%</td></tr>`).join('')}</table>`}).join('')}

/* ---------- countdown ---------- */
function steps(){const p=party(),{E}=guests(),L=[],names=S.dishes.map(d=>d.name),big=names.filter(n=>BIGMEAT.test(n)),dp=drinkPlan();
 L.push([21,'theme','Pick a theme and send the invitations. Ask who does not eat meat and who has allergies.']);
 L.push([21,'wear','Decide what you will wear, while there is still time to order or alter it.']);
 L.push([14,'stock','Count plates, glasses, chairs and serving dishes. Order what is missing now, so it arrives in time.']);
 if(big.length)L.push([10,'meat','Order or reserve the big cut: '+big.join(', ').toLowerCase()+'. Good ones sell out before holidays.']);
 L.push([7,'head','Confirm the headcount. Clear space in the fridge and the freezer.']);
 L.push([5,'dry','Buy the drinks and everything that keeps: cans, pasta, flour, sugar, paper goods.']);
 if(names.some(n=>/roast turkey/i.test(n))){const lb=Math.max(8,Math.ceil(E*7/.49/16)),d=Math.ceil(lb/4.5)+1;L.push([d,'thaw','Move the frozen turkey to the fridge. '+(/^(8|11|18)/.test(String(lb))?'An ':'A ')+lb+' lb bird needs about '+(d-1)+' days there. <a href="#thaw">Thaw Planner</a>'])}
 L.push([2,'fresh','Buy the fresh food: meat, produce, dairy, bread.']);
 if(dp.length)L.push([2,'ice','Buy the ice or start making it. Chill the bottles.']);
 const ah=S.dishes.filter(d=>AHEAD[d.name]);ah.forEach(d=>L.push([1,'ah-'+d.name,'<b>'+esc(d.name)+':</b> '+AHEAD[d.name]]));
 if(dp.some(o=>/sangria|Erdbeerbowle|Jamaica|iced tea/i.test(o.d.name)))L.push([1,'soak','Start the drinks that need a night in the fridge: '+dp.filter(o=>/sangria|Erdbeerbowle|Jamaica|iced tea/i.test(o.d.name)).map(o=>o.d.name).join(', ')+'.']);
 L.push([1,'table','Set the table. Put out the serving dishes and stick a note on each one with the food that goes in it.']);
 L.push([0,'day','Empty the dishwasher and the trash before you start cooking. Then follow the <a href="#fire">timeline</a>.']);
 return L.sort((a,b)=>b[0]-a[0])}
function drawCount(){const el=$('#pcount');if(!el)return;const p=party(),L=steps(),left=p.date?daysTo(p.date):null;
 const lab=d=>{if(left==null)return d==0?'On the day':d==1?'The day before':d%7==0?(d/7)+(d==7?' week':' weeks')+' before':d+' days before';
  if(left<0)return'';const off=left-d;if(off<=0)return d==0&&left==0?'Today':'Now';const dt=pDate(p.date);dt.setDate(dt.getDate()-d);return shortDate(dt)};
 let last='';el.innerHTML=L.map(s=>{const l=lab(s[0]),h=l!=last?`<h3>${l}</h3>`:'';last=l;const k=s[1];return h+`<label class="pl${p.done[k]?' got':''}"><input type="checkbox" data-done="${esc(k)}"${p.done[k]?' checked':''}><span class="pn">${s[2]}</span></label>`}).join('');
 const w=$('#pwhen');if(w)w.innerHTML=!p.date?'Set the date and every job below gets its day.':left<0?'That date has passed. Pick a new one.':left==0?'<b>Today.</b> '+dateLabel(p.date):'<b>'+(left==1?'Tomorrow':'In '+left+' days')+'.</b> '+dateLabel(p.date)}

/* ---------- gear ---------- */
function drawPGear(){const el=$('#pgear');if(!el)return;const all=[];const push=n=>{if(n&&!all.some(a=>a[1]==n[1]))all.push(n)};
 S.dishes.forEach(d=>needs(d).forEach(push));drinkPlan().forEach(o=>push(DGEAR[o.d.gear]));
 if(!all.length)[['Serving platters','large serving platters set'],['Drink dispenser with spigot','beverage dispenser with spigot'],['Instant-read thermometer','instant read meat thermometer']].forEach(push);
 el.innerHTML=shop(all.slice(0,6).map(n=>[n[0],n[1],'For this menu']),'Missing something else? Search Amazon')}

function drawParty(){const p=party();const set=(id,v)=>{const e=$('#'+id);if(e&&document.activeElement!==e)e.value=v};
 set('pdate',p.date);set('pserve',S.serve);set('pad',p.ad);set('pkid',p.kid);const ts=$('#ptheme');if(ts){if(!ts.options.length)ts.innerHTML='<option value="">No theme</option>'+Object.keys(TGROUP).map(g=>`<optgroup label="${TGROUP[g]}">${THEMES.filter(t=>t.g==g).map(t=>`<option value="${t.k}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('');if(document.activeElement!==ts)ts.value=p.theme}const v=$('#pveg');if(v)v.checked=p.veg;
 drawFind();drawMenu();drawShop();drawCount();drawPGear();drawIdeas();drawTheme();if(S.dishes.length+p.drinks.length){track('menu',1);if(guests().n)track('list',1)}if(p.theme)track('theme',1);if(p.date)track('date',1);
 $('#remCard').hidden=!S.rems.length;$('#rems').innerHTML=S.rems.sort((a,b)=>a.at-b.at).map(r=>{const d=new Date(r.at),dd=Math.round((new Date(r.at).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5);return `<div class="rem"><span><b>${clockOf(d.getHours()*60+d.getMinutes())}${dd==0?' today':dd==1?' tomorrow':dd>1?' in '+dd+' days':' (past)'}</b> · ${esc(r.label)}</span><button class="btn3" type="button" data-rem="${r.id}">Remove</button></div>`}).join('');
 const n=guests().n,c=S.dishes.length+p.drinks.length;
 gz('partySay',!c?'stern':'proud',!c?'<b>Gerzsi:</b> Tell me who is coming and what you want to serve. I do the counting, you do the hosting.':`<b>Gerzsi:</b> ${n} ${n==1?'guest':'guests'}, ${c} ${c==1?'thing':'things'} on the menu. The list is below, and nobody runs out of ice on my watch.`)}
drawHome=function(){if(!$('#v-home').classList.contains('on')&&!$('#plist'))return;drawParty()};
V.home=()=>drawParty();

(function(){const P=()=>party();
 const upd=()=>{persist();drawParty()};
 document.addEventListener('input',e=>{const t=e.target;if(t.id=='pq'){pCat='';drawFind()}
  else if(t.id=='pad'){P().ad=Math.round(q(t.value,500));upd()}else if(t.id=='pkid'){P().kid=Math.round(q(t.value,500));upd()}
  else if(t.id=='pdate'){P().date=t.value;upd()}else if(t.id=='pserve'){if(t.value){S.serve=t.value;upd()}}});
 document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(t.id=='pveg'){P().veg=t.checked;upd()}
  else if(t.id=='ptheme'){P().theme=t.value;upd()}
  else if(t.id=='pcustoms'){P().customs=t.checked;upd()}
  else if(d.got){if(t.checked)P().got[d.got]=1;else delete P().got[d.got];t.closest('.pl').classList.toggle('got',t.checked);persist()}
  else if(d.done){if(t.checked)P().done[d.done]=1;else delete P().done[d.done];t.closest('.pl').classList.toggle('got',t.checked);persist()}});
 document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  if(d.pcat){pCat=pCat==d.pcat?'':d.pcat;const i=$('#pq');if(i)i.value='';drawFind()}
  else if(d.padd){const p=P();if(d.kind=='drink'){if(p.drinks.includes(d.padd)){p.drinks=p.drinks.filter(x=>x!=d.padd);toast(d.padd+' is off the menu')}else{p.drinks.push(d.padd);toast(d.padd+' is on the menu')}}
   else{const has=S.dishes.find(x=>x.name==d.padd);if(has){S.dishes=S.dishes.filter(x=>x!==has);toast(d.padd+' is off the menu')}else{const x=fromLib(d.padd);if(x){S.dishes.push(x);toast(d.padd+' is on the menu')}}}upd()}
  else if(d.pdel){S.dishes=S.dishes.filter(x=>x.id!=d.pdel);upd()}
  else if(d.pdrop){e.preventDefault();const p=P();p.drinks=p.drinks.filter(x=>x!=d.pdrop);upd()}
  else if(d.pmenu){S.dishes=MENUS[d.pmenu].map(fromLib).filter(Boolean);toast(d.pmenu+' is on the menu');upd()}
  else if(d.loss){P().loss=d.loss;upd()}
  else if(t.id=='pshare'){track('share');const txt=listText();(async()=>{try{if(navigator.share){await navigator.share({title:'Shopping list',text:txt});return}}catch(_){if(_&&_.name=='AbortError')return}try{await navigator.clipboard.writeText(txt);toast('List copied. Paste it into a message.')}catch(_){toast('Copying is blocked here')}})()}
  else if(t.id=='pcopy'){(async()=>{try{await navigator.clipboard.writeText(listText());toast('List copied')}catch(_){toast('Copying is blocked here')}})()}
  else if(t.id=='puncheck'){P().got={};upd()}
  else if(t.id=='pyield'){drawYield();$('#ySheet').hidden=false}
  else if(t.id=='yClose'){$('#ySheet').hidden=true}});
 const ys=$('#ySheet');if(ys)ys.addEventListener('click',e=>{if(e.target.id=='ySheet')ys.hidden=true});
 const ra=$('#resetAll');if(ra)ra.addEventListener('click',()=>{S.party=PDEF();persist();route()});
 addEventListener('hashchange',()=>setTimeout(drawIdeas,0));
 party();route();drawIdeas();track('open',1);try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())track('open-android',1)}catch(_){}
})();
