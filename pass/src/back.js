/* ===== Back button and back gesture: one step back inside the app. Privacy sheet. ===== */
(function(){
 /* bSheet (the guest view opened from an invitation link) is left alone: there Back leaves the page, as a guest expects */
 const SH=['setSheet','ySheet','tSheet','vSheet','zSheet'],el=id=>document.getElementById(id);
 const openSheet=()=>{for(const id of SH){const e=el(id);if(e&&!e.hidden)return id}return ''};
 const snap=()=>({gz:1,sh:openSheet(),kp:kP,kb:kB,tf:JSON.stringify(TF),te:tEdit,ps:pStep});
 const st=()=>{try{const s=history.state;return s&&s.gz?s:null}catch(_){return null}};
 const put=push=>{try{history[push?'pushState':'replaceState'](snap(),'')}catch(_){}};
 let pend=0;
 /* keep the history in step with what is on the screen: a sheet or a new step in Kids or Toys is one entry */
 function sync(){if(pend)return;const s=st(),c=snap();if(!s){put(0);return}
  if(s.sh!=c.sh){if(c.sh&&!s.sh)put(1);else if(!c.sh){pend=1;setTimeout(()=>{pend=0},700);try{history.back()}catch(_){pend=0}}else put(0);return}
  if(s.kp!=c.kp||s.kb!=c.kb||s.tf!=c.tf||(s.te||'')!=c.te||(s.ps||1)!=c.ps)put(1)}
 function closeSheet(id){if(id=='tSheet'&&typeof closeTut=='function')closeTut();else{const e=el(id);if(e)e.hidden=true}}
 addEventListener('popstate',()=>{pend=0;const s=st(),o=openSheet();
  if(o&&(!s||s.sh!=o)){closeSheet(o);track('back-sheet',1)}
  if(!s){put(0);return}
  if(s.kp!=kP||s.kb!=kB){kP=s.kp||'';kB=s.kb||'';drawKids();track('back-step',1)}
  if(s.tf!=JSON.stringify(TF)||(s.te||'')!=tEdit){const same=s.tf==JSON.stringify(TF);try{TF=JSON.parse(s.tf)||{}}catch(_){TF={}}tEdit=s.te||'';if(!same)tRank=[];drawToys();track('back-step',1)}
  if((s.ps||1)!=pStep){goStep(s.ps||1,1);track('back-step',1)}
  if(s.sh!=openSheet())put(0)});
 const later=()=>setTimeout(sync,0);
 document.addEventListener('click',later);addEventListener('hashchange',later);
 try{const mo=new MutationObserver(later);SH.forEach(id=>{const e=el(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden']})})}catch(_){}
 document.addEventListener('keydown',e=>{if(e.key=='Escape'){const o=openSheet();if(o)closeSheet(o)}});
 put(0);
 /* Android app: the system Back button and the back gesture arrive here. At the first screen Back sends the app to the background. */
 try{const A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;
  if(A&&A.addListener)A.addListener('backButton',e=>{if(e&&e.canGoBack===false&&!openSheet()){if(A.minimizeApp)A.minimizeApp()}else history.back()})}catch(_){}

 /* ---------- Privacy: what the app does with data, in plain words ---------- */
 const PV=['No account and no cookies. The app never asks for your name, email, location, contacts or photos.',
  'Your plan stays on this device: the menu, the number of guests, prices and ticks. Clear the app\'s data and it is gone.',
  'The app counts anonymous totals, such as how often it is opened or how many lists are made. A free counter service (Abacus) keeps the numbers. Like every web request, the call shows that service your internet address. The app adds nothing about you.',
  'An invitation link carries what you typed for the party: date, time, place and the list of things to bring. Whoever has the link can read it. Who brings what is counted without names.',
  'To load a recipe from a web address, the app may pass that address to a reader service (r.jina.ai, allorigins.win or codetabs.com) that fetches the page.',
  'Amazon links open Amazon with our partner code. From there Amazon\'s own privacy notice applies. The fonts load from Google Fonts.',
  'The feedback form is on gerzsi.com. What you write there, and your email if you give it, goes to Chef Tamás.'];
 function drawPrivacy(){const b=el('vBody');if(!b)return;const d=new Date(2026,11,29).toLocaleDateString(LOC[lang()]||'en-US',{year:'numeric',month:'long',day:'numeric'});
  b.innerHTML=`<h2>${T('Privacy')}</h2>`+(AMZOFF?PV.map(x=>x.startsWith('Amazon links')?'The fonts load from Google Fonts.':x):PV).map((x,i)=>`<p style="margin-top:${i?10:8}px">${T(x)}</p>`).join('')+
   `<p style="margin-top:10px"><a href="https://gerzsi.com/app-feedback/?utm_source=app&amp;utm_medium=app&amp;utm_campaign=privacy" target="_blank" rel="noopener">${T('Questions? Write to us.')}</a></p><p class="fine" style="margin-top:12px">${T('Updated: {d}',{d})}</p><p style="margin-top:18px"><button class="btn" id="vClose" type="button">${T('Done')}</button></p>`}
 document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
  if(t.closest('#pprivacy')){drawPrivacy();el('vSheet').hidden=false;track('privacy',1)}
  else if(t.closest('#vClose')||t.id=='vSheet')el('vSheet').hidden=true});
 window.gzBack={sync,snap,openSheet};
})();
