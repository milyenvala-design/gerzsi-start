/* ===== "Not sure what to cook?" on the Timeline: three questions, three ideas from the dish library ===== */
const PK={n:'',t:'any',w:'any',off:0,key:'',order:[]};
const PKQ=[['n','What do you need?',[['main','A main dish'],['side','A side'],['game','Snacks for a crowd'],['bake','Something sweet'],['breakfast','Breakfast']]],
 ['t','How much time do you have?',[['45','Under 45 minutes'],['90','Up to an hour and a half'],['180','Up to 3 hours'],['any','All day is fine']]],
 ['w','Where do you want to cook it?',[['any','Anywhere'],['oven','Oven'],['stove','Stovetop'],['grill','Grill']]]];
function pickPool(){const have=new Set(S.dishes.map(d=>d.name)),mx=PK.t=='any'?1e9:+PK.t;
 const L=LIB.filter(x=>x.cat==PK.n&&x.prep+x.cook+x.rest<=mx&&(PK.w=='any'||x.where==PK.w)&&!have.has(x.name));
 const k=PK.n+'|'+PK.t+'|'+PK.w;
 if(k!=PK.key){PK.key=k;PK.off=0;PK.order=L.map(x=>x.name);for(let i=PK.order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[PK.order[i],PK.order[j]]=[PK.order[j],PK.order[i]]}}
 const pos=n=>{const i=PK.order.indexOf(n);return i<0?1e6:i};L.sort((a,b)=>pos(a.name)-pos(b.name));
 const busy=PK.w=='any'&&S.dishes.filter(d=>d.where=='oven').length>=2&&L.some(x=>x.where!='oven')&&L.some(x=>x.where=='oven');
 if(busy)L.sort((a,b)=>(a.where=='oven')-(b.where=='oven'));
 return{L,busy}}
function drawPick(){const box=$('#pickBox');if(!box)return;$('#pickSum').innerHTML=I('info')+' '+T('Not sure what to cook?');
 let h=`<p class="fine" style="margin-top:10px">${T('Pick what you need and three ideas show up. The other two questions narrow them down.')}</p>`;
 h+=PKQ.map(q=>`<div class="pkq"><b>${T(q[1])}</b><div class="chips">${q[2].map(o=>`<button type="button" class="chip${PK[q[0]]==o[0]?' on':''}" data-pkq="${q[0]}:${o[0]}">${T(o[1])}</button>`).join('')}</div></div>`).join('');
 if(PK.n){const {L,busy}=pickPool();if(PK.off>=L.length)PK.off=0;const now=L.slice(PK.off,PK.off+3);
  h+='<div class="pkout">'+(now.length?`<p class="fine">${T('Tap an idea to put it on the menu.')}${busy?' '+T('Your oven is already busy, so ideas that stay out of it come first.'):''}</p><div class="lib">${now.map(x=>`<button type="button" data-padd="${esc(x.name)}" data-kind="food" data-pkadd="1">${I(WHERE[x.where][1])}<span>${esc(T(x.name))}<small>${dur(x.prep+x.cook+x.rest)}</small></span></button>`).join('')}</div>${L.length>3?`<p style="margin-top:10px"><button type="button" class="btn2" data-pkmore="1">${T('Another three')}</button></p>`:''}`
   :`<p class="fine">${T('Nothing fits all three answers. Change one of them.')}</p>`)+'</div>'}
 box.innerHTML=h}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.pkq){const [k,v]=d.pkq.split(':');PK[k]=v;drawPick();if(k=='n')track('pick-'+v)}
 else if(d.pkmore){PK.off+=3;drawPick();track('pick-more')}
 else if(d.pkadd){track('pick-add');t.disabled=true;setTimeout(()=>{drawPick();drawDishes();drawOut()},0)}
 else if(t.closest('#impOut'))setTimeout(()=>{if(typeof drawParty=='function')drawParty()},0)});
/* the recipe import and the helper sit under the search of whichever screen is open: Party or Timeline */
const IMPT=[['#impD summary','Import a recipe from a web page','link'],['label[for=impUrl]','Recipe page address'],['#impGo','Read it'],['#impNote',''],['label[for=impTxt]','Or paste the recipe text'],['#impParse','Read the pasted text'],['#impShowPaste','Paste the text instead']];
function findMore(view){const b=$('#findMore'),sl=$(view=='fire'?'#slotFire':'#slotHome');if(b&&sl&&b.parentNode!==sl)sl.appendChild(b);
 IMPT.forEach(([q,en,ic])=>{const e=$(q);if(!e)return;if(!e.dataset.en)e.dataset.en=en||e.textContent.trim();e.innerHTML=(ic?I(ic)+' ':'')+esc(T(e.dataset.en))});drawPick()}
{const d=$('#pickD');if(d)d.addEventListener('toggle',()=>{if(d.open){drawPick();track('pick-open',1)}});
 const f=V.fire,h=V.home;V.fire=()=>{f();findMore('fire')};V.home=()=>{h();findMore('home')};findMore((location.hash||'')=='#fire'?'fire':'home')}
