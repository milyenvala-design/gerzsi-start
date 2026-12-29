const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
async function run(navLang,store){const d=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.test/pass/',beforeParse(w){Object.defineProperty(w.navigator,'language',{value:navLang});w.fetch=()=>Promise.reject(new Error('x'));if(store)for(const k in store)w.localStorage.setItem(k,store[k])}});
 await new Promise(r=>setTimeout(r,1500));const w=d.window;const sels=[...w.document.querySelectorAll('select')].filter(s=>[...s.options].some(o=>o.value=='de'));
 const opts=sels.map(s=>[...s.options].map(o=>o.value).join(','));const keys=Object.keys(w.localStorage);return {opts,val:sels.map(s=>s.value),keys,w}}
(async()=>{let bad=0;
 for(const nl of ['hu-HU','de-DE','es-ES','en-US']){const r=await run(nl);const ok=r.opts.length&&r.opts.every(o=>!o.includes('hu'))&&r.val.every(v=>v=='en');console.log(nl,JSON.stringify(r.opts),r.val,ok?'OK':'BAD');if(!ok)bad++;
  if(nl=='hu-HU'){const w=r.w;const pq=w.document.querySelector('#pq');if(pq){pq.value='magyar';pq.dispatchEvent(new w.Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,500));const s=[...w.document.querySelectorAll('select')].filter(s=>[...s.options].some(o=>o.value=='de'));const ok2=s.length&&s.every(x=>[...x.options].some(o=>o.value=='hu')&&x.value=='hu');console.log('unlock',ok2?'OK':'BAD');if(!ok2)bad++;
    const st={};for(const k of Object.keys(w.localStorage))st[k]=w.localStorage.getItem(k);const r2=await run('en-US',st);const ok3=r2.opts.every(o=>o.includes('hu'))&&r2.val.every(v=>v=='hu');console.log('reload keeps hu',ok3?'OK':'BAD',r2.val);if(!ok3)bad++}else{console.log('no #pq');bad++}}}
 console.log('errors',bad);process.exit(bad?1:0)})();
