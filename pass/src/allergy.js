/* ===== A guest has a food allergy: the host taps what the guest cannot eat, the menu marks what usually contains it =====
   The nine allergens are the FDA's major food allergens. The table below maps shopping-list ingredients to them.
   It only says "usually has", never "safe": recipes list main ingredients only, and brands differ. */
const ALG=[['m','Milk'],['e','Eggs'],['w','Wheat (gluten)'],['p','Peanuts'],['n','Tree nuts'],['f','Fish'],['s','Shellfish'],['y','Soy'],['x','Sesame']];
const ALGI={};
`m butter milk buttermilk cream sour_cream cheddar mozz parm ricotta cream_cheese cheese_slices cheese_curds velveeta yogurt eggnog ice_cream sherbet frozen_mozz frozen_pizza choc_chips cream_soup evap_milk cond_milk hot_cocoa dressing
e egg eggnog egg_noodles mayo dressing
w burger_buns hotdog_buns slider_rolls rolls hoagie pita bread baguette bread_cubes pie_crust tart_shells crescent pizza_dough pasta lasagna_noodles egg_noodles flour breadcrumbs graham fried_onions cream_soup frozen_mozz frozen_pizza soy beer
n pecans
f salmon tuna
s shrimp clams clamato
y soy choc_chips
x burger_buns`.split('\n').forEach(l=>{const a=l.trim().split(' ');a.slice(1).forEach(k=>ALGI[k]=(ALGI[k]||'')+a[0])});
const ALGSRC=['<a href="https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies" target="_blank" rel="noopener">FDA</a>','<a href="https://www.michiganmedicine.org/wellness-prevention/hosting-guests-food-allergies-6-tips-for-a-safer-meal" target="_blank" rel="noopener">Michigan Medicine</a>'];
function alg(){const a=S.alg&&typeof S.alg=='object'?S.alg:{};S.alg={on:!!a.on,k:(Array.isArray(a.k)?a.k:[]).filter(k=>ALG.some(x=>x[0]==k)),ask:a.ask!==false,tell:a.tell!==false};return S.alg}
const algName=k=>T(ALG.find(x=>x[0]==k)[1]);
/* which of the chosen allergens a list of [ingredient, amount] pairs usually carries, in the order of ALG */
function algIn(ings){const a=alg(),has=new Set();(ings||[]).forEach(x=>(ALGI[x[0]]||'').split('').forEach(c=>has.add(c)));return ALG.map(x=>x[0]).filter(k=>a.k.includes(k)&&has.has(k))}
function drawAlg(){const el=$('#palg');if(!el)return;const a=alg(),f=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.alg:'';
 el.innerHTML=`<label class="tick"><input type="checkbox" id="palgOn"${a.on?' checked':''}> <span>${T('A guest has a food allergy')}</span></label>`+
  (a.on?`<p class="fine" id="palgHint" style="margin-top:8px">${T('Tap what they cannot eat. The menu below marks what usually contains it.')}</p><div class="chips" role="group" aria-labelledby="palgHint" style="margin-top:10px">${ALG.map(x=>`<button type="button" class="chip${a.k.includes(x[0])?' on':''}" data-alg="${x[0]}" aria-pressed="${a.k.includes(x[0])}">${T(x[1])}</button>`).join('')}</div>`:'');
 if(f){const b=el.querySelector(`[data-alg="${f}"]`);if(b)b.focus()}
 const ask=$('#palgAsk');if(ask)ask.checked=a.ask;const tl=$('#palgTellL'),tc=$('#palgTell');if(tl)tl.hidden=!(a.on&&a.k.length);if(tc)tc.checked=a.tell}
function algMenu(){const el=$('#pmenu'),a=alg();if(!el||!a.on||!a.k.length)return;
 const rows=[...el.querySelectorAll('.prow')],dp=drinkPlan(),items=S.dishes.map(d=>REC[d.name]||null).concat(dp.map(o=>o.d.ing));
 if(!rows.length||rows.length!=items.length)return;let hit=0,own=0;
 rows.forEach((r,i)=>{const pn=r.querySelector('.pn');if(!pn)return;
  if(!items[i]){own++;pn.insertAdjacentHTML('beforeend',`<small class="algq">${T('Your own recipe: not checked')}</small>`);return}
  const k=algIn(items[i]);if(k.length){hit++;pn.insertAdjacentHTML('beforeend',`<small class="alg">${I('alert')}${T('Usually has: {a}',{a:k.map(algName).join(', ')})}</small>`)}});
 el.insertAdjacentHTML('beforeend',`<div class="${hit?'warn':'info'}" id="palgBox">${I(hit?'alert':'info')}<div><b>${hit?T('Usually contain it: {n} of the {t} things on your menu. They are marked above.',{n:hit,t:rows.length}):T('Nothing on your menu has it as a main ingredient: {a}.',{a:a.k.map(algName).join(', ')})}</b>${own?' '+T('Your own and imported recipes are not checked.'):''}
  <p class="fine" style="margin-top:6px">${T('The app only knows the main ingredients. Bread, sauces, sausages and stock often hide milk, egg, wheat or soy. Read every label, every time, and ask your guest how careful you need to be.')}</p>
  <details class="algd"><summary>${T('Cooking for a guest with a food allergy')}</summary><ul><li>${T('Ask ahead what they react to and how strongly. Even a trace can be enough.')}</li><li>${T('Cook their dish first, with clean boards, pans and spoons, and keep it covered.')}</li><li>${T('Keep the packaging, so your guest can read the labels.')}</li><li>${T('Offer that they can bring their own dish. It is often the safest way.')}</li></ul><p class="fine">${T('Sources: {a} and {b}. This is not medical advice.',{a:ALGSRC[0],b:ALGSRC[1]})}</p></details></div></div>`)}
/* ---- part 2: the same marks on the shopping list, in the list you send, and a request to the guests who bring food ---- */
var algReady;
const ALGFARE='<a href="https://www.foodallergy.org/food-labels" target="_blank" rel="noopener">FARE</a>';
const algCodes=(k,chosen)=>{const s=ALGI[k]||'';return ALG.map(x=>x[0]).filter(c=>chosen.includes(c)&&s.includes(c))};
const algOf=k=>{const a=alg();return a.on?algCodes(k,a.k):[]};
const algNames=c=>c.map(algName).join(', ');
const algChosen=()=>{const a=alg();return a.on?ALG.map(x=>x[0]).filter(c=>a.k.includes(c)):[]};
function algTell(){return alg().tell?algChosen():[]}
function algTxt(k){const c=algOf(k);return c.length?' ['+T('Usually has: {a}',{a:algNames(c)})+']':''}
function algFoot(){const c=algChosen();return c.length?['',T('A guest has a food allergy: {a}. Read the label on everything packaged.',{a:algNames(c)})]:[]}
function algShop(){const el=$('#plist'),c=algChosen();if(!el||!c.length||!el.querySelector('label.pl'))return;let hit=0;
 el.querySelectorAll('label.pl input[data-got]').forEach(i=>{const k=algOf(i.dataset.got),pn=i.parentNode.querySelector('.pn');if(!k.length||!pn)return;hit++;pn.insertAdjacentHTML('beforeend',`<small class="alg">${I('alert')}${T('Usually has: {a}',{a:algNames(k)})}</small>`)});
 el.insertAdjacentHTML('afterbegin',`<div class="${hit?'warn':'info'}" id="palgShop">${I(hit?'alert':'info')}<div><b>${hit?T(hit==1?'1 line on this list usually contains it ({a}). It is marked.':'{n} lines on this list usually contain it ({a}). They are marked.',{n:hit,a:algNames(c)}):T('No line on this list has it as a main ingredient: {a}.',{a:algNames(c)})}</b><details class="algd"><summary>${T('Why read every label?')}</summary><p class="fine">${T('Read the label on everything packaged. "May contain" notes are voluntary, so a label without one is not a promise.')} ${T('Sources: {a} and {b}. This is not medical advice.',{a:ALGSRC[0],b:ALGFARE})}</p></details></div></div>`);
 if(hit)track('alg-shop',1)}
const algAskLine=c=>T('One of the guests has a food allergy: {a}. If you bring food, please choose something without it and keep the packaging.',{a:algNames(c)});
function algGuest(){if(!algReady||!GV||!GV.a)return'';const c=ALG.map(x=>x[0]).filter(k=>GV.a.includes(k));if(!c.length)return'';track('alg-guest',1);
 return `<div class="warn" id="palgGuest">${I('alert')}<div>${algAskLine(c)}</div></div>`}
function algGuestRow(k){if(!algReady||!GV||!GV.a)return'';const c=algCodes(k,GV.a.split(''));return c.length?`<small class="alg">${T('Usually has: {a}',{a:algNames(c)})}</small>`:''}
{const dm=drawMenu;drawMenu=function(){dm();drawAlg();algMenu()};
 const ds=drawShop;drawShop=function(){ds();algShop()};
 const it=inviteText;inviteText=function(){const s=it();if(!alg().ask)return s;const q=T('Food allergy, or something you do not eat? Tell me before I shop.'),i=s.indexOf('\n\n');return i<0?s+'\n'+q:s.slice(0,i)+'\n'+q+s.slice(i)};
 const it2=inviteText;inviteText=function(){const s=it2(),c=algTell();if(!c.length)return s;const q=algAskLine(c),i=s.indexOf('\n\n');return i<0?s+'\n'+q:s.slice(0,i)+'\n'+q+s.slice(i)};
 document.addEventListener('change',e=>{const t=e.target;if(t.id=='palgOn'){alg().on=t.checked;persist();drawMenu();drawShop();drawCost();if(t.checked){track('alg',1);const b=$('#palg .chip');if(b&&!alg().k.length)b.focus()}}
  else if(t.id=='palgAsk'){alg().ask=t.checked;persist();if(!t.checked)track('alg-ask-off',1)}
  else if(t.id=='palgTell'){alg().tell=t.checked;persist();if(!t.checked)track('alg-tell-off',1)}});
 document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button[data-alg]');if(!t)return;const a=alg(),k=t.dataset.alg,i=a.k.indexOf(k);if(i<0){a.k.push(k);track('alg-'+k,1)}else a.k.splice(i,1);persist();drawMenu();drawShop();drawCost()});
 algReady=true;if($('#pmenu')){drawMenu();drawShop();drawCost()}if(GV)drawGuest()}
