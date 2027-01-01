/* The installed app must not show or open Amazon anywhere (until Amazon approves it); the website must still have its links. */
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs');let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;if(err<30)console.log('FAIL',m)}};const sleep=t=>new Promise(r=>setTimeout(r,t));
const html=fs.readFileSync(process.argv[2],'utf8');
async function boot(how){const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))ok(false,how+' page error '+e.message)});
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:how=='localhost'?'https://localhost/':'https://example.org/pass/',beforeParse(w){w.scrollTo=()=>{};w.fetch=()=>Promise.reject(new Error('x'));if(how=='native')w.Capacitor={isNativePlatform:()=>true,Plugins:{}}}});await sleep(700);return dom.window}
(async()=>{
 for(const how of ['native','localhost','web']){const w=await boot(how),d=w.document,ev=s=>w.eval(s),$$=q=>[...d.querySelectorAll(q)],off=how!='web';let links=0,tips=0;
  const look=at=>{links+=$$('a[href*="amazon."]').length;tips+=$$('.noa').length;if(!off)return;
   ok(!$$('a[href*="amazon"],form.amz,a[rel~="sponsored"]').length,at+': link or search box left');
   let word='';const tw=d.createTreeWalker(d.body,4);while(tw.nextNode()){const t=tw.currentNode;if(!/^(SCRIPT|STYLE)$/.test(t.parentNode.nodeName)&&/amazon/i.test(t.data))word=t.data}
   $$('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(k=>{if(/amazon/i.test(e.getAttribute(k)||''))word=e.getAttribute(k)}));ok(!word,at+': the word is left: '+word.slice(0,120))};
  ok(ev('AMZOFF')==off,how+' switch');
  for(const L of ['en','hu','de','es']){ev(`S.huOn=1;S.lang='${L}';S.dishes=LIB.slice(0,6).map(x=>fromLib(x.name));party().drinks=[DRINKS[0].name];persist()`);
   for(const t of ev('THEMES.map(x=>x.k)')){ev(`party().theme='${t}';drawParty()`);await sleep(0);look(how+' '+L+' theme '+t)}
   for(const v of ev('Object.keys(V)')){w.location.hash='#'+v;await sleep(25);look(how+' '+L+' #'+v)}
   for(const pl of ev('KPL.map(x=>x[0])'))for(const b of ev('KB.map(x=>x.k)')){ev(`kP='${pl}';kB='${b}';drawKids()`);await sleep(0);look(how+' '+L+' kids '+pl+b)}
   ev("TF={a:'3-4',i:TQ[1][2][0][0],b:'1'};TF[TQ[1][0]]=TQ[1][2][0][0];tRank=[];drawToys()");await sleep(0);look(how+' '+L+' toys');ok($$('#tView .trow').length==5,how+' '+L+' toy ideas stay '+$$('#tView .trow').length);
   ev("kP='';kB='';TF={};drawKids();drawToys();location.hash='#home';$('#pprivacy').click()");await sleep(40);look(how+' '+L+' privacy');ok($$('#vBody p').length>=9,how+' privacy lines');ev("$('#vSheet').hidden=true")}
  if(off){ok(links==0,how+' amazon links '+links);ok(tips>1000,how+' tips stay as words '+tips);ok(ev("AMZ('x')")=='#',how+' no address')}
  else{ok(links>1000,'website keeps its links '+links);ok(tips==0&&$$('form.amz').length>0,'website untouched')}
  console.log(how,'amazon links',links,'tips as words',tips);w.close()}
 console.log('noamz test:',n,'checks,',err,'errors');process.exit(err?1:0)})();
