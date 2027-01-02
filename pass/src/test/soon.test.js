/* A party today, tomorrow or the day after gets the short list of jobs; with more time, or for ticked jobs, nothing changes.
   Frozen turkey: no "move it to the fridge" when the days left are too few. Theme: food on the food step, the rest folded on the plan step. */
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs');let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;if(err<30)console.log('FAIL',m)}};const sleep=t=>new Promise(r=>setTimeout(r,t));
const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))ok(false,'page error '+e.message)});const hits=[];
const dom=new JSDOM(fs.readFileSync(process.argv[2],'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://example.org/pass/',beforeParse(w){w.scrollTo=()=>{};w.fetch=u=>{hits.push(String(u));return Promise.reject(new Error('offline'))}}});
const w=dom.window,d=w.document,$=q=>d.querySelector(q),$$=q=>[...d.querySelectorAll(q)],ev=s=>w.eval(s);
const LONG={theme:'Pick a theme and send the invitations. Ask who does not eat meat and who has allergies.',wear:'Decide what you will wear, while there is still time to order or alter it.',stock:'Count plates, glasses, chairs and serving dishes. Order what is missing now, so it arrives in time.',head:'Confirm the headcount. Clear space in the fridge and the freezer.',dry:'Buy the drinks and everything that keeps: cans, pasta, flour, sugar, paper goods.',fresh:'Buy the fresh food: meat, produce, dairy, bread.'};
const SHORT={theme:'Write to your guests: what time, where, and what can they not eat?',stock:'Count plates, glasses and chairs. Borrow what is missing.',fresh:'Make room in the fridge. Then buy everything on the list in one go.'};
const LATE='There is no time left to thaw a frozen turkey in the fridge. Buy a fresh one, or look up the cold water way:';
const NEW=[...Object.values(SHORT),LATE,'Call the store before you go. Do they have this: {x}?','Not much time? No panic. Here is only what still counts.','Tap what you want to serve.','The customs'];
const day=k=>{const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()+k);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const rows=()=>{const o={};$$('#pcount .pl').forEach(r=>o[r.querySelector('input').dataset.done]=r.querySelector('.pn').textContent);return o};
const heads=()=>$$('#pcount h3').map(h=>h.textContent);
const TAG={en:['www.amazon.com','gerzsiapp-20'],hu:['www.amazon.de','gerzsiapp0c-21'],de:['www.amazon.de','gerzsiapp0c-21'],es:['www.amazon.es','gerzsiapp-21']};
(async()=>{await sleep(900);
 for(const L of ['en','hu','de','es','en']){const T=s=>ev(`T(${JSON.stringify(s)})`);ev(`S.huOn=1;S.lang='${L}';S.party=PDEF();S.dishes=MENUS['Thanksgiving'].map(fromLib).filter(Boolean);goStep(4,1)`);
  if(L!='en')NEW.forEach(s=>ok(T(s)!=s,L+' translated '+s));
  for(const left of [null,-1,0,1,2,3,4,5,6,8,15,22]){const at=L+' '+left+': ';
   for(const done of [[],['theme','wear','stock','meat','head','dry','fresh']]){
    ev(`party().date=${left==null?"''":`'${day(left)}'`};party().done=${JSON.stringify(Object.fromEntries(done.map(k=>[k,1])))};drawParty()`);
    const R=rows(),soon=left!=null&&left>=0&&left<=2,hit=k=>soon&&!done.includes(k),txt=$('#pcount').textContent;
    ok(!/undefined|NaN|\{\w\}/.test(txt),at+'clean text');
    for(const k of ['theme','stock','fresh'])ok(R[k]==T(hit(k)?SHORT[k]:LONG[k]),at+k+' '+done.length+' '+R[k]);
    for(const k of ['wear','head','dry'])ok(hit(k)?!(k in R):R[k]==T(LONG[k]),at+k+' '+done.length);
    ok(R.meat&&R.meat.startsWith(T(hit('meat')?'Call the store before you go. Do they have this: {x}?':'Order or reserve the big cut: {x}. Good ones sell out before holidays.').split('{x}')[0]),at+'meat');
    const late=left!=null&&left>=0&&R.thaw.startsWith(T(LATE)),need=ev('(()=>{const E=guests().E,lb=Math.max(8,Math.ceil(E*7/.49/16));return Math.ceil(lb/4.5)})()');
    ok(late==(left!=null&&left>=0&&left<need),at+'turkey needs '+need);ok($('#pcount a[href="#thaw"]'),at+'thaw link');
    ok(Object.keys(R).some(k=>k.startsWith('ah-'))==(left!==0),at+'day-before jobs');
    ok(Object.keys(R).pop()=='first'&&R.day&&R.table,at+'last jobs stay');
    const H=heads();ok(new Set(H).size==H.length,at+'headings once '+H);
    if(left===0)ok(H.length==1&&H[0]==T('Today'),at+H);if(left==1)ok(H.join()==[T('Today'),T('Tomorrow')].join(),at+H);if(left==2)ok(H.length==3&&H[0]==T('Today')&&H[1]==T('Tomorrow'),at+H);if(left>2)ok(!H.includes(T('Today')),at+H);
    ok($('#partySay').textContent.includes(T('Not much time? No panic. Here is only what still counts.'))==soon,at+'says so')}}
  /* ticking a short job keeps working */
  ev(`party().date='${day(1)}';party().done={};drawParty()`);const b=$('#pcount input[data-done=stock]');b.checked=true;b.dispatchEvent(new w.Event('change',{bubbles:true}));ok(ev('party().done.stock')==1,L+' tick');
  for(const k of ev('THEMES.map(t=>t.k)')){ev(`S.dishes=[];party().drinks=[];party().theme='${k}';goStep(2,1);drawParty()`);const C=$('#pthemeCard'),X=$('#pthemeX'),at=L+' '+k+' ';
   ok(!C.hidden&&!C.querySelector('details,a')&&C.querySelectorAll('[data-padd]').length==ev(`THEME('${k}').m.length`),at+'only food on the food step');
   ok(C.querySelector('h2').textContent==X.querySelector('h2').textContent,at+'same name');
   const F=[...X.querySelectorAll('details')];ok(F.length==4&&F.every(f=>!f.open),at+'four closed folds');ok(X.textContent.includes(ev(`T(THEME('${k}').c)`)),at+'customs kept');ok(X.querySelectorAll('.act').length==3,at+'things to do kept');
   const A=[...X.querySelectorAll('a[href*="amazon."]')];ok(A.length==ev(`(t=>t.s.length+t.gift.length+actList(t).filter(x=>x[2]).length)(THEME('${k}'))`),at+'links '+A.length);A.forEach(a=>{const u=new URL(a.href);ok(u.host==TAG[L][0]&&u.searchParams.get('tag')==TAG[L][1]&&/sponsored/.test(a.rel),at+a.href)});
   ok(F[2].textContent.includes(T('Search Amazon links. As an Amazon Associate, gerzsi.com earns from qualifying purchases.'))||F[2].querySelector('.fine'),at+'partner note');
   C.querySelector('[data-padd]').click();ok(C.querySelector('.chip.on[aria-pressed=true]')&&!$('#pgob').hidden,at+'tap puts it on the menu');
   $('#pthemeX details[data-k=a]').open=true;X.querySelector('[data-pactmore]').click();ok($('#pthemeX details[data-k=a]').open,at+'stays open after Another three');$('#pthemeX details[data-k=a]').open=false}
  ev(`party().theme='';drawParty()`);ok($('#pthemeCard').hidden&&$('#pthemeX').hidden,L+' no theme, no cards')}
 /* quick days on every weekday: always four different ones, and always a weekend day after tomorrow */
 for(const L of ['en','hu','de','es'])for(let k=0;k<7;k++){ev(`S.lang='${L}';party().date='';window.__D=window.__D||Date;window.Date=class extends __D{constructor(...a){a.length?super(...a):super(2027,2,${1}+${k},10)}};goStep(1,1);drawParty()`);const B=$$('#pdays button');
  ok(B.length==4&&new Set(B.map(b=>b.textContent)).size==4,L+' day '+k+' buttons '+B.map(b=>b.textContent));ok(B.slice(2).every(b=>[0,6].includes(new Date(b.dataset.pday+'T12:00').getDay())),L+' day '+k+' weekend')}
 ev('window.Date=__D');
 ok(hits.filter(h=>h.endsWith('/plan-soon')).length==1,'counter once');
 console.log('soon test:',n,'checks,',err,'errors');process.exit(err?1:0)})();
