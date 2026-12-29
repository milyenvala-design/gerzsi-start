// Toy finder: the answers so far are small buttons; one tap reopens that single question and the other answers stay.
// Also: the step in words ("Question 2 of 3"), the current answer marked while changing it, Back walks the same way home.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');const errs=[];let checks=0;
const ok=(c,m)=>{checks++;if(!c)errs.push(m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hits=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push('jsdom: '+(e.detail&&e.detail.message||e.message)));vc.on('error',e=>errs.push('console.error: '+e));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://milyenvala-design.github.io/gerzsi-start/pass/',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=u=>{hits.push(String(u));return Promise.resolve({ok:true,json:()=>Promise.resolve({value:1}),text:()=>Promise.resolve('')})};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}))}});
const w=dom.window,D=w.document,ev=s=>w.eval(s),$=q=>D.querySelector(q),$$=q=>[...D.querySelectorAll(q)];
const click=q=>{const e=typeof q=='string'?$(q):q;if(!e){errs.push('nothing to click: '+q);return}e.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}))};
const HOST={en:'www.amazon.com',hu:'www.amazon.de',de:'www.amazon.de',es:'www.amazon.es'},TAG={en:'gerzsiapp-20',hu:'gerzsiapp0c-21',de:'gerzsiapp0c-21',es:'gerzsiapp-21'};
(async()=>{
 await sleep(900);ev("S.tut=1;if(typeof closeTut=='function')closeTut()");w.location.hash='#toys';await sleep(80);
 const TQ=ev('JSON.stringify(TQ)');const Q=JSON.parse(TQ);ok(Q.length==3,'three questions expected');
 const chips=()=>$$('#tView [data-tedit]'),rows=()=>$$('#tView .trow'),names=()=>rows().map(r=>r.querySelector('b').textContent),ans=()=>$$('#tView [data-tans]');
 const tf=()=>JSON.parse(ev('JSON.stringify(TF)')),pick=v=>click(`#tView [data-tans$=":${v}"]`);
 const clean=(l,where)=>{const t=$('#tView').textContent;ok(!/undefined|NaN|\{\w+\}/.test(t),l+' '+where+': unfilled text');$$('#tView button').forEach(b=>ok((b.textContent.trim()||b.getAttribute('aria-label')||'').length>0,l+' '+where+': empty button'))};
 const links=(l,b)=>rows().forEach(r=>{const u=new URL(r.querySelector('a').href);ok(u.host==HOST[l],l+' store '+u.host);ok(u.searchParams.get('tag')==TAG[l],l+' tag '+u.searchParams.get('tag'));const m=/^p_36:(\d+)-(\d*)$/.exec(u.searchParams.get('rh')||'');ok(m&&+m[1]==[0,5000,10000,20000][b],l+' price band '+u.search);ok(/sponsored/.test(r.querySelector('a').rel),l+' rel')});
 let EN={};
 for(const l of ['en','hu','de','es','en']){ev(`S.lang='${l}';applyStatic();TF={};tRank=[];tEdit='';drawToys()`);await sleep(20);
  // question 1: step in words, no answers yet
  const pos=()=>$('#tView .tpos')?$('#tView .tpos').textContent.trim():'';
  ok(/1/.test(pos())&&/3/.test(pos()),l+' step text on question 1: '+pos());ok($('#tView .tdots').getAttribute('aria-label')==pos(),l+' dots have no spoken label');
  ok(chips().length==0,l+' answer buttons before any answer');ok($$('#tView .tdots i').length==3&&$$('#tView .tdots i.on').length==1,l+' dots');
  if(l=='en')EN.pos=EN.pos||pos();else ok(pos()!=EN.pos,l+' step text still English');
  pick('3-4');await sleep(10);ok(chips().length==1&&chips()[0].textContent=='3–4',l+' one answer button on question 2');ok(/2/.test(pos()),l+' step text on question 2');
  const lab=$('#tView .tansl').textContent;if(l=='en')EN.lab=EN.lab||lab;else ok(lab!=EN.lab,l+' answers label still English');
  pick('B');await sleep(10);ok(chips().length==2,l+' two answer buttons on question 3');clean(l,'q3');
  // from question 3, change the age: the interest stays and question 3 comes back
  click(chips()[0]);await sleep(10);ok(ev('tEdit')=='a'&&ans().length==5,l+' age question did not reopen');ok($$('#tView .kbtn.on').length==1&&$('#tView .kbtn.on').dataset.tans=='a:3-4'&&$('#tView .kbtn.on').getAttribute('aria-pressed')=='true',l+' current age not marked');
  ok($$('#tView [aria-pressed=false]').length==4,l+' other ages not marked as not chosen');ok(!!$('#tView [data-tkeep]')&&chips().length==0,l+' keep button missing or answer buttons shown while changing');clean(l,'edit age');
  pick('5-6');await sleep(10);ok(tf().a=='5-6'&&tf().i=='B'&&!('b' in tf()),l+' age change lost an answer '+JSON.stringify(tf()));ok(ans().length==3&&ev('tEdit')=='',l+' did not return to question 3');
  pick('1');await sleep(10);ok(rows().length==5&&chips().length==3,l+' results: rows '+rows().length+' answer buttons '+chips().length);links(l,1);clean(l,'results');
  chips().forEach(c=>{ok((c.getAttribute('aria-label')||'').length>c.textContent.length,l+' answer button has no spoken label');ok(!/\{q\}/.test(c.getAttribute('aria-label')),l+' unfilled label')});
  // keep my answer: same five picks
  const before=names().join('|');click(chips()[2]);await sleep(10);ok($('#tView .kbtn.on').dataset.tans=='b:1',l+' current budget not marked');click('#tView [data-tkeep]');await sleep(10);ok(names().join('|')==before,l+' "keep" changed the picks');
  // the same answer again: same five picks
  click(chips()[2]);await sleep(10);pick('1');await sleep(10);ok(names().join('|')==before,l+' same answer changed the picks');
  // change only the budget
  click(chips()[2]);await sleep(10);pick('3');await sleep(10);ok(tf().a=='5-6'&&tf().i=='B'&&tf().b=='3',l+' budget change '+JSON.stringify(tf()));ok(rows().length==5,l+' rows after budget change');links(l,3);
  // every option of every question, changed one at a time from the results
  for(const q of Q)for(const o of q[2]){click(`#tView [data-tedit="${q[0]}"]`);await sleep(2);ok(ans().length==q[2].length,l+' options '+q[0]);pick(o[0]);await sleep(2);
   ok(tf()[q[0]]==o[0]&&Object.keys(tf()).length==3&&ev('tEdit')=='',l+' change '+q[0]+' '+o[0]);ok(rows().length==5&&new Set(names()).size==5,l+' picks after '+q[0]+' '+o[0]);
   const [lo,hi]=tf().a.split('-').map(Number);ok(ev('toyNow().every(t=>t[1]<='+hi+'&&t[2]>='+lo+')'),l+' a pick outside the age '+tf().a);links(l,+tf().b);
   const c=chips().find(c=>c.dataset.tedit==q[0]);ok(c&&c.textContent==(q[0]=='a'?o[1]:ev('T('+JSON.stringify(o[1])+')')),l+' answer button text '+q[0]+' '+o[0]+': '+(c&&c.textContent));if(c&&q[0]=='i'&&l!='en')ok(c.textContent!=o[1],l+' answer still English: '+o[1])}
  clean(l,'results after changes');
  // start over from the change screen clears everything
  click(chips()[1]);await sleep(5);click('#tView [data-treset]');await sleep(5);ok(Object.keys(tf()).length==0&&ev('tEdit')==''&&ans().length==5&&chips().length==0,l+' start over from the change screen')}
 // a broken state does not break the screen
 ev("TF={a:'3-4',i:'B',b:'1'};tRank=[];tEdit='zz';drawToys()");ok(rows().length==5,'unknown question to change');
 ev("TF={a:'9-99',i:'B',b:'1'};tRank=[];tEdit='';drawToys()");ok(!/undefined/.test($('#tView').textContent),'unknown age value');
 // Back: change screen -> Back -> the same picks; after a change, Back twice -> the old picks' answers
 ev("S.lang='en';applyStatic();TF={};tRank=[];tEdit='';drawToys()");await sleep(30);const back=async()=>{w.history.back();await sleep(60)};
 pick('3-4');await sleep(20);pick('V');await sleep(20);pick('2');await sleep(20);ok(rows().length==5,'picks before Back test');const b0=names().join('|');
 click(chips()[2]);await sleep(20);ok(w.history.state&&w.history.state.te=='b','change screen is not a history entry: '+JSON.stringify(w.history.state));
 await back();ok(ev('tEdit')==''&&rows().length==5&&names().join('|')==b0,'Back from the change screen did not show the same picks');
 click(chips()[2]);await sleep(20);pick('3');await sleep(20);ok(tf().b=='3'&&rows().length==5,'changed budget before Back');
 await back();ok(ev('tEdit')=='b'&&tf().b=='2'&&ans().length==3,'Back after a change did not reopen the question');
 await back();ok(ev('tEdit')==''&&tf().b=='2'&&rows().length==5,'second Back did not return to the picks');ok(w.location.hash=='#toys','left the toys tab');
 const n=k=>hits.filter(u=>u.endsWith('/gerzsi-app/'+k)).length;ok(n('toys-edit')==1,'toys-edit counter '+n('toys-edit'));ok(n('toys-done')>=5,'toys-done counter '+n('toys-done'));
 console.log(checks+' checks, '+errs.length+' errors');[...new Set(errs)].slice(0,25).forEach(e=>console.log(' - '+e));process.exit(errs.length?1:0)})();
