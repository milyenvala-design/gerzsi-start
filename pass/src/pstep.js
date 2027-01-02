/* ===== The party planner in four steps, one on the screen at a time: Guests, Food, List, Plan =====
   Every block in home.html carries data-on="n"; the CSS shows the one that matches data-ps on #v-home.
   One sticky button leads on; the steps on top can be tapped in any order. */
let pStep=1;
const PSN=['Guests','Food','List','Plan'];
const pHas=()=>S.dishes.length+party().drinks.length;
function drawStep(){const v=$('#v-home'),b=$('#psb');if(!v||!b)return;const p=party(),c=pHas(),n=guests().n;v.dataset.ps=pStep;
 b.setAttribute('aria-label',T('Steps'));
 b.innerHTML=PSN.map((x,i)=>{const k=i+1,done=k<pStep&&(k==1?n:c);return `<button type="button" data-pgo="${k}" class="${done?'done':''}"${k==pStep?' aria-current="step"':''}><i>${done?I('check'):k}</i><span>${T(x)}</span></button>`}).join('');
 const go=pStep==1?[2,'Choose the food']:pStep==2&&c?[3,'Write my shopping list']:pStep==3?(c?[4,'What to do and when']:[2,'Choose the food']):null,g=$('#pgob');
 if(g){g.hidden=!go;if(go){const t=$('#pgo');t.dataset.pgo=go[0];t.textContent=T(go[1])}}
 /* quick days: today, tomorrow and the weekend ahead; on a weekend the next one too, with its date */
 const d=$('#pdays');if(d){const L=[],iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  for(let i=0;i<9&&L.length<4;i++){const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()+i);if(i<2||x.getDay()%6==0){let t=i==0?T('Today'):i==1?T('Tomorrow'):new Intl.DateTimeFormat(LOC[lang()],i<7?{weekday:'long'}:{weekday:'short',month:'short',day:'numeric'}).format(x);L.push([iso(x),t[0].toUpperCase()+t.slice(1)])}}
  d.innerHTML=L.map(x=>`<button type="button" class="chip${p.date==x[0]?' on':''}" data-pday="${x[0]}" aria-pressed="${p.date==x[0]}">${esc(x[1])}</button>`).join('')}
 const w=$('#pwhen');if(w)w.hidden=!p.date;
 const nw=$('#pnew2');if(nw)nw.hidden=!planUsed();
 /* the list says what it is for, and offers drinks when there are none */
 const s=$('#psum');if(s){s.hidden=!c;s.innerHTML=c?`<span>${esc(S.dishes.map(x=>T(x.name)).concat(p.drinks.map(x=>T(x))).join(', '))}</span> <button type="button" class="btn3" data-pgo="2">${T('Change the food')}</button>`:''}
 const nd=$('#pnodr');if(nd)nd.innerHTML=S.dishes.length&&!p.drinks.length?`<div class="info pnod">${I('info')}<div>${T('No drinks on the list yet.')}</div><button type="button" class="btn2" id="pdrGo">${T('Add drinks')}</button></div>`:''}
/* quiet: called by the Back button, so no new history entry and no count */
function goStep(n,quiet){n=Math.max(1,Math.min(4,+n||1));const ch=n!=pStep;pStep=n;
 if(ch&&n==1){const x=$('#pspecD');if(x&&(party().veg||party().theme||(typeof alg=='function'&&alg().on)))x.open=true}
 drawStep();if(!ch)return;if(!quiet)track('step-'+n,1);
 try{window.scrollTo(0,0)}catch(_){}
 const h=$('#psb [aria-current]');if(h&&!quiet)try{h.focus({preventScroll:true})}catch(_){}}
/* the invitation needs a day: open the first step at the date */
function askDate(){goStep(1);const d=$('#pdateD');if(d)d.open=true;const x=$('#pdate');if(x)x.focus()}
{const dp=drawParty;drawParty=function(){dp.apply(this,arguments);drawStep()};
 document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset,p=party();
  if(d.pgo)goStep(d.pgo);
  else if(d.stp){const [id,by]=d.stp.split(':'),k=id=='pad'?'ad':'kid';p[k]=Math.max(0,Math.min(500,(+p[k]||0)+ +by));persist();drawParty()}
  else if(d.pday){p.date=p.date==d.pday?'':d.pday;const x=$('#pdate');if(x)x.value=p.date;persist();track('day-chip',1);drawParty()}
  /* a ready menu leads straight to the list, unless the menu has something to warn about (allergy, no meatless dish, no guests) */
  else if(d.pmenu){if(!$('#pmenu .warn,#pmenu .info'))goStep(3)}
  else if(t.id=='pdrGo'){pDr=true;pCat='free';const q=$('#pq');if(q)q.value='';drawFind();goStep(2)}
  else if(d.keep!=null)goStep(pHas()?3:1);
  else if(t.id=='pnewYes'||t.id=='pnew2')goStep(1)});
 document.addEventListener('change',()=>setTimeout(drawStep,0));drawStep()}
