/* ===== "See your table": the party you planned, laid out in 3D =====
   Opens from a button under the menu. Everything is drawn from code (three.js, loaded only when the
   button is tapped, from the app's own folder). Guests, kids, dishes, drinks, the hour and the theme
   come from the plan; nothing is sent anywhere. */
(function(){
 Object.assign(I18N.hu,{"See your table":"Nézd meg az asztalod","Your table for {n}":"Az asztalod {n} főre","Setting the table…":"Terítek…","Save the picture":"Kép mentése","Again":"Újra","Drag to look around":"Húzd az ujjad, és nézz körül","The 3D view could not start on this device.":"A 3D nézet ezen az eszközön nem indult el.","The picture shows {n} seats.":"A képen {n} hely látszik.","Picture saved.":"A kép elmentve.","Guests at {t}":"Vendégek: {t}","Close":"Bezárás"});
 Object.assign(I18N.de,{"See your table":"Sieh dir deinen Tisch an","Your table for {n}":"Dein Tisch für {n}","Setting the table…":"Der Tisch wird gedeckt…","Save the picture":"Bild speichern","Again":"Nochmal","Drag to look around":"Zum Umsehen ziehen","The 3D view could not start on this device.":"Die 3D-Ansicht konnte auf diesem Gerät nicht starten.","The picture shows {n} seats.":"Das Bild zeigt {n} Plätze.","Picture saved.":"Bild gespeichert.","Guests at {t}":"Gäste um {t}","Close":"Schließen"});
 Object.assign(I18N.es,{"See your table":"Mira tu mesa","Your table for {n}":"Tu mesa para {n}","Setting the table…":"Poniendo la mesa…","Save the picture":"Guardar la imagen","Again":"Otra vez","Drag to look around":"Arrastra para mirar alrededor","The 3D view could not start on this device.":"La vista 3D no pudo iniciarse en este dispositivo.","The picture shows {n} seats.":"La imagen muestra {n} sitios.","Picture saved.":"Imagen guardada.","Guests at {t}":"Invitados a las {t}","Close":"Cerrar"});
 const el=id=>document.getElementById(id),MAXSEAT=16;

 /* ---------- what each dish and drink looks like ---------- */
 const KIND=[[/turkey breast/i,'roast'],[/turkey|whole roast chicken/i,'bird'],
  [/shepherd|pâté chinois|lasagna|ziti|casserole|enchilada|mac and cheese|scalloped|parmesan|stuffed pepper|stuffing|poutine|nachos/i,'dish'],
  [/pizza/i,'pizza'],[/\bpie\b|tourtière|tarts/i,'pie'],[/salmon/i,'fish'],
  [/stew|chili|soup|chowder|gumbo|jambalaya|baked beans|collard|pulled pork|sloppy|stir-fry|alfredo|spaghetti|pörkölt|goulash|curry/i,'pot'],
  [/prime rib|pot roast|meatloaf|\bham\b|pork loin|tenderloin|brisket|bacon roast|donair|ribs/i,'roast'],
  [/rolls|biscuit|cornbread|garlic bread|bannock|banana bread|beaver tail|bread/i,'basket'],
  [/potato|salad|rice|pasta|coleslaw|vegetable|green bean|broccoli|fries|eggs|corn on the cob|dip|queso|gravy|grits/i,'bowl']];
 const kindOf=n=>{for(const k of KIND)if(k[0].test(n))return k[1];return 'pile'};
 const COL=[[/salad|green bean|broccoli|collard|spinach|vegetable|pea soup|jalape/i,0x5e9a45],[/coleslaw|mashed|potato salad|alfredo|chowder|rice|grits|eggs|biscuit/i,0xf1e6c4],
  [/chili|tomato|enchilada|sloppy|jambalaya|lasagna|ziti|baked beans|stuffed pepper|spaghetti|parmesan/i,0xb8402a],[/mac and cheese|queso|corn|nachos|scalloped|cornbread|fries|sweet potato|pumpkin/i,0xe9a93a],
  [/stew|gumbo|gravy|pulled pork|pot roast|brisket|brownies|chocolate|meatloaf|steak|burger|ribs/i,0x6e3a1f],[/ham|prime rib/i,0xb4574d]];
 const colOf=n=>{for(const c of COL)if(c[0].test(n))return c[1];return 0xc98a3c};
 const DCOL=[[/sangria|tinto|strawberry|jamaica|cosmo|bloody|caesar|negroni|shirley|mulled|glögg|kir|kinderpunsch/i,0xa4203a],[/aperol|mimosa|bellini|mai tai|rum punch|cider|sherbet|mango|michelada|radler|spritzer/i,0xf0932b],
  [/chocolate|coffee|chai|old fashioned|espresso|whisk|iced tea|arnold|julep|szarlotka|mule/i,0x8a4b1c],[/eggnog|moose milk|piña|lassi/i,0xf3ead2],[/mojito|hugo|limonana|pimm|caipirinha/i,0x9dc65a],[/paloma|watermelon|singapore/i,0xf08a9a]];
 const dcolOf=n=>{for(const c of DCOL)if(c[0].test(n))return c[1];return 0xf2dc74};
 const drinkKind=d=>d.g=='hot'?'urn':d.glass=='punch cup'?'punch':(d.g=='free'||d.g=='punch')?'pitcher':'tray';
 const RUN=[0x9b2d3f,0x2c6a52,0xc77d2e,0x355c8a,0x7a4a8c,0xb5533c];

 /* what goes on the table, from the plan */
 function tablePlan(){const p=party(),g=guests(),n=Math.max(0,g.n|0),seats=Math.max(2,Math.min(MAXSEAT,n||2)),kids=Math.min(seats,Math.max(0,Math.round(seats*(n?p.kid/n:0))));
  const items=S.dishes.map(d=>({name:d.name,kind:kindOf(d.name),col:colOf(d.name)})).concat(drinkPlan().map(o=>({name:o.d.name,kind:drinkKind(o.d),col:dcolOf(o.d.name),glass:o.d.glass,drink:1})));
  let th=0;const k=p.theme||'';for(let i=0;i<k.length;i++)th=(th*31+k.charCodeAt(i))>>>0;
  return{n,seats,kids,items,run:k?RUN[th%RUN.length]:RUN[0],serve:String(S.serve||'18:00'),date:p.date}}
 window.gzTablePlan=tablePlan;window.gzTableKind=kindOf;

 /* ---------- the button under the menu ---------- */
 function drawBtn(){const b=el('ptable');if(!b)return;const p=party(),c=S.dishes.length+p.drinks.length;b.hidden=!c;
  if(c)b.innerHTML=`<button type="button" class="tb3go" id="ptableGo"><span class="tb3ic" aria-hidden="true"><i></i><i></i><i></i></span><span>${T('See your table')}</span></button>`;else b.innerHTML=''}
 try{const _dm=drawMenu;drawMenu=function(){_dm.apply(this,arguments);drawBtn()}}catch(_){}
 document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
  if(t.closest('#ptableGo'))openTable();else if(t.closest('#zClose'))closeTable();else if(t.closest('#zAgain')){if(SC)SC.replay()}
  else if(t.closest('#zSave')){if(SC)SC.snap()}
  else{const c=t.closest('[data-zi]');if(c&&SC)SC.focus(+c.dataset.zi)}});

 /* ---------- the sheet ---------- */
 let SC=null,T3=null;
 function closeTable(){const s=el('zSheet');if(s)s.hidden=true}
 function stop(){if(SC){SC.dispose();SC=null}const b=el('zBody');if(b)b.innerHTML=''}
 try{const z=el('zSheet');if(z)new MutationObserver(()=>{if(z.hidden)stop()}).observe(z,{attributes:true,attributeFilter:['hidden']})}catch(_){}
 function caption(P){const when=(P.date?dateLabel(P.date)+' · ':'')+timeLabel(P.serve);return{title:T('Your table for {n}',{n:P.n||P.seats}),when}}
 async function openTable(){const s=el('zSheet'),b=el('zBody');if(!s||!b)return;const P=tablePlan(),c=caption(P);track('table3d',1);
  b.innerHTML=`<div class="tb3stage" id="zStage"><canvas id="zCan" aria-label="${esc(c.title)}"></canvas><div id="zLab"></div><p class="tb3load" id="zLoad">${T('Setting the table…')}</p>
   <button type="button" class="tb3x" id="zClose" aria-label="${T('Close')}">×</button><p class="tb3hint" id="zHint">${T('Drag to look around')}</p></div>
   <div class="tb3cap"><h2>${esc(c.title)}</h2><p>${esc(c.when)}${P.n>P.seats?' · '+T('The picture shows {n} seats.',{n:P.seats}):''}</p>
   <div class="tb3chips">${P.items.slice(0,16).map((it,i)=>`<button type="button" class="tb3chip" data-zi="${i}">${esc(T(it.name))}</button>`).join('')}</div>
   <p class="tb3act"><button type="button" class="btn" id="zSave">${T('Save the picture')}</button><button type="button" class="btn2" id="zAgain">${T('Again')}</button></p></div>`;
  s.hidden=false;
  try{if(!T3)T3=await import('./three.module.min.js');if(s.hidden)return;SC=build(T3,P,c);const l=el('zLoad');if(l)l.remove()}
  catch(err){const l=el('zLoad');if(l)l.textContent=T('The 3D view could not start on this device.');track('table3d-fail',1)}}
 window.gzTable={open:openTable,close:closeTable};

 /* ---------- the scene ---------- */
 function build(THREE,P,cap){
  const can=el('zCan'),stage=el('zStage'),labBox=el('zLab');
  const R=new THREE.WebGLRenderer({canvas:can,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NeutralToneMapping||THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x0d1a16);scene.fog=new THREE.Fog(0x0d1a16,12,30);
  const cam=new THREE.PerspectiveCamera(42,1,.1,60);const port0=(stage.clientWidth||320)/(stage.clientHeight||360)<1.15;
  const M=(c,r=.6,m=0,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o||{}));
  const mesh=(g,m,sh=1)=>{const x=new THREE.Mesh(g,m);x.castShadow=!!sh;x.receiveShadow=true;return x};
  const G=()=>new THREE.Group();
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const white=M(0xe7e2d6,.34),steel=M(0xcfd3d6,.28,.9),wood=M(0x7b5a40,.5),woodD=M(0x553a26,.6),glass=M(0xffffff,.06,0,{transparent:true,opacity:.26,depthWrite:false});
  const lathe=(pts,m,seg=36)=>mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),m);
  const cyl=(rt,rb,h,m,seg=28)=>{const x=mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);x.position.y=h/2;return x};
  const ball=(r,m,sx=1,sy=1,sz=1)=>{const x=mesh(new THREE.SphereGeometry(r,20,14),m);x.scale.set(sx,sy,sz);return x};
  const box=(w,h,d,m)=>mesh(new THREE.BoxGeometry(w,h,d),m);
  const rrect=(w,d,r)=>{const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const slab=(w,d,r,h,m,bev=.008)=>{const g=new THREE.ExtrudeGeometry(rrect(w,d,r),{depth:h,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:10});g.rotateX(-Math.PI/2);return mesh(g,m)};

  /* layout */
  const n=P.seats,heads=n>=6?2:0,per=Math.ceil((n-heads)/2),m=P.items.length;
  const GAP=.62,L0=Math.max(1.25,per*GAP+.3+(heads?.34:0)),edge=heads?.9:.36,slots0=Math.max(1,Math.floor((L0-edge)/.36)+1),two=m>slots0,shown=Math.min(m,16);
  /* a small party with a long menu gets a longer table, so every dish has its place */
  const L=Math.max(L0,two?(Math.ceil(shown/2)-1)*.36+edge:0),span=L-edge,W=two?1.22:1.0,TOP=.76;

  /* room */
  const floor=mesh(new THREE.PlaneGeometry(26,26),M(0x4d3624,.8),0);floor.rotation.x=-Math.PI/2;scene.add(floor);
  const rug=slab(L+1.9,W+1.8,.3,.012,M(0x8f7d64,1),.004);rug.position.y=.001;rug.castShadow=false;scene.add(rug);
  const rug2=slab(L+1.5,W+1.4,.22,.004,M(0xa39074,1),.002);rug2.position.y=.016;rug2.castShadow=false;scene.add(rug2);
  const wallM=M(0x2b5c49,.92),WZ=-(W/2+1.9),WX=L/2+1.75;
  const back=mesh(new THREE.PlaneGeometry(26,7),wallM,0);back.position.set(0,3.5,WZ);scene.add(back);
  [-1,1].forEach(s=>{const w=mesh(new THREE.PlaneGeometry(26,7),wallM,0);w.position.set(s*WX,3.5,0);w.rotation.y=-s*Math.PI/2;scene.add(w)});
  const skirt=box(26,.14,.03,M(0xe9dfc8,.6));skirt.position.set(0,.07,WZ+.016);scene.add(skirt);
  /* window at dusk */
  const dec=G();scene.add(dec);const win=G();const sky=document.createElement('canvas');sky.width=64;sky.height=128;const sx=sky.getContext('2d'),gr=sx.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,'#1c2f5c');gr.addColorStop(.55,'#8a4f6e');gr.addColorStop(.85,'#f09a5a');gr.addColorStop(1,'#f7c873');sx.fillStyle=gr;sx.fillRect(0,0,64,128);
  const skyT=new THREE.CanvasTexture(sky);skyT.colorSpace=THREE.SRGBColorSpace;
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.5),new THREE.MeshBasicMaterial({map:skyT}));win.add(pane);
  const fr=M(0xe9dfc8,.5);[[0,.78,1.26,.07],[0,-.78,1.26,.07],[-.59,0,.07,1.56],[.59,0,.07,1.56],[0,0,.04,1.5],[0,.1,1.1,.04]].forEach(a=>{const f=box(a[2],a[3],.05,fr);f.position.set(a[0],a[1],.02);win.add(f)});
  win.position.set(-1.55,1.85,.01);dec.add(win);
  /* wall clock set to the hour the guests arrive */
  const clock=G();const face=cyl(.24,.24,.03,M(0xfbf7ec,.5));face.rotation.x=Math.PI/2;face.position.set(0,0,.015);clock.add(face);
  const rim=mesh(new THREE.TorusGeometry(.24,.022,10,40),M(0xc9973b,.3,.8));rim.position.z=.03;clock.add(rim);
  for(let i=0;i<12;i++){const t=box(.012,i%3?.03:.055,.004,M(0x22302a,.5));const a=i/12*Math.PI*2;t.position.set(Math.sin(a)*.19,Math.cos(a)*.19,.033);t.rotation.z=-a;clock.add(t)}
  const hm=P.serve.split(':').map(Number),hh=(hm[0]%12)+(hm[1]||0)/60,mm=hm[1]||0;
  const hand=(len,w,a,z)=>{const h=box(w,len,.006,M(0x22302a,.4));h.geometry.translate(0,len/2-.012,0);h.rotation.z=-a;h.position.z=z;clock.add(h)};
  hand(.115,.02,hh/12*Math.PI*2,.038);hand(.17,.013,mm/60*Math.PI*2,.044);const pin=cyl(.014,.014,.012,M(0xc9973b,.3,.8));pin.rotation.x=Math.PI/2;pin.position.z=.05;clock.add(pin);
  clock.position.set(.2,2.05,.01);dec.add(clock);
  /* Gerzsi on the wall */
  try{const ic=document.querySelector('.appicon');if(ic&&ic.src){const tx=new THREE.TextureLoader().load(ic.src);tx.colorSpace=THREE.SRGBColorSpace;const pic=G();
   const pf=box(.5,.5,.035,M(0xc9973b,.35,.7));pic.add(pf);const pi=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshStandardMaterial({map:tx,roughness:.7}));pi.position.z=.019;pic.add(pi);
   pic.position.set(-.55,2.0,.02);dec.add(pic)}}catch(_){}
  if(port0){dec.rotation.y=Math.PI/2;dec.position.set(-WX,0,0)}else dec.position.set(0,0,WZ);
  const wash=new THREE.PointLight(0xffc98a,7,7,1.6);if(port0)wash.position.set(-WX+1.1,2.6,0);else wash.position.set(0,2.6,WZ+1.1);scene.add(wash);

  /* light */
  scene.add(new THREE.HemisphereLight(0xfff3e2,0x5a4636,.82));
  const lamp=new THREE.SpotLight(0xffe6c8,34,10,1.08,.95,1.3);lamp.position.set(0,2.75,.15);lamp.target.position.set(0,TOP,0);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0006;lamp.shadow.radius=7;scene.add(lamp,lamp.target);
  const fill=new THREE.DirectionalLight(0xffe9cf,.55);fill.position.set(4,3,3.2);scene.add(fill);
  const shade=M(0x153b2e,.5,.1,{side:THREE.DoubleSide}),bulbM=new THREE.MeshBasicMaterial({color:0xffe2b0});
  const pend=L>2.6?[-L*.24,L*.24]:[0];pend.forEach(x=>{const g=G();const c=mesh(new THREE.ConeGeometry(.2,.17,32,1,true),shade,0);g.add(c);const bl=new THREE.Mesh(new THREE.SphereGeometry(.05,16,12),bulbM);bl.position.y=-.07;g.add(bl);
   const cord=cyl(.006,.006,1.2,M(0x111111,.8));cord.position.y=.08;g.add(cord);g.position.set(x,2.5,0);scene.add(g)});

  /* table */
  const tableG=G();scene.add(tableG);
  const top=slab(L,W,.11,.05,wood,.01);top.position.y=TOP-.06;tableG.add(top);
  const apron=slab(L-.28,W-.28,.06,.08,woodD,.004);apron.position.y=TOP-.15;tableG.add(apron);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(s=>{const lg=cyl(.035,.026,TOP-.08,woodD,14);lg.position.set(s[0]*(L/2-.17),0,s[1]*(W/2-.15));tableG.add(lg)});
  const runner=slab(L-.16,two?.5:.34,.03,.004,M(P.run,.9),.002);runner.position.y=TOP+.001;runner.castShadow=false;tableG.add(runner);

  /* seats */
  const seatsA=[];const rowA=Math.ceil((n-heads)/2),rowB=(n-heads)-rowA;
  const rowX=(c,i)=>(i-(c-1)/2)*GAP;
  for(let i=0;i<rowA;i++)seatsA.push({x:rowX(rowA,i),z:1,a:0});for(let i=0;i<rowB;i++)seatsA.push({x:rowX(rowB,i),z:-1,a:Math.PI});
  if(heads){seatsA.push({x:1,z:0,a:Math.PI/2,head:1});seatsA.push({x:-1,z:0,a:-Math.PI/2,head:1})}
  const kidAt=new Set();for(let i=0;i<P.kids;i++)kidAt.add(Math.floor((i+.5)*seatsA.filter(s=>!s.head).length/Math.max(1,P.kids)));
  const KIDC=[0xf2b84b,0x6fb7d9,0xe8799a,0x8fca7a];const anim=[];
  const chairM=M(0x9a6a3e,.6),cushM=M(0xe6dcc6,.95);
  seatsA.forEach((s,i)=>{const kid=!s.head&&kidAt.has(i),px=s.head?s.x*(L/2-.19):s.x,pz=s.head?0:s.z*(W/2-.19),out=s.head?[s.x*.5,0]:[0,s.z*.5];
   /* chair */
   const ch=G();const seat=box(.4,.04,.4,chairM);seat.position.y=.45;ch.add(seat);const fr2=box(.37,.07,.37,chairM);fr2.position.y=.4;ch.add(fr2);const cu=box(.36,.025,.36,cushM);cu.position.y=.48;ch.add(cu);
   const bk=box(.4,.46,.035,chairM);bk.position.set(0,.74,.19);ch.add(bk);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(q=>{const l=cyl(.022,.018,.45,chairM,8);l.position.set(q[0]*.17,0,q[1]*.17);ch.add(l)});
   const cx=s.head?s.x*(L/2+.2):s.x,cz=s.head?0:s.z*(W/2+.2);ch.rotation.y=s.a;ch.position.set(cx+out[0]*2.4,0,cz+out[1]*2.4);scene.add(ch);
   anim.push({o:ch,t0:.45+i*.06,d:.7,f:k=>{const e=1-Math.pow(1-k,3);ch.position.set(cx+out[0]*2.4*(1-e),0,cz+out[1]*2.4*(1-e))}});
   /* place setting */
   const st=G();const pm=kid?M(KIDC[i%4],.4):white;
   st.add(lathe([[0,0],[.075,0],[.115,.012],[.13,.02],[.13,.024],[.11,.017],[.075,.007],[0,.007]],pm));
   if(!kid){const inner=lathe([[0,.008],[.06,.008],[.085,.016],[.09,.021],[.085,.019],[.06,.012],[0,.012]],M(0xfdfbf5,.3));st.add(inner)}
   const nap=box(.075,.006,.15,M(kid?0xfdfbf5:P.run,.95));nap.position.set(-.185,.004,0);st.add(nap);
   const fk=box(.012,.004,.15,steel);fk.position.set(-.185,.009,0);st.add(fk);const kn=box(.014,.004,.16,steel);kn.position.set(.165,.003,0);st.add(kn);
   if(kid){const cup=cyl(.03,.024,.07,M(KIDC[(i+2)%4],.4),18);cup.position.set(.13,0,-.15);st.add(cup)}
   else{const gl=G();const bowl=mesh(new THREE.CylinderGeometry(.034,.022,.075,20,1,true),glass,0);bowl.position.y=.115;gl.add(bowl);const stem=cyl(.004,.004,.08,glass,8);stem.castShadow=false;gl.add(stem);const ft=cyl(.028,.03,.004,glass,18);ft.castShadow=false;gl.add(ft);gl.position.set(.13,0,-.15);st.add(gl)}
   st.rotation.y=s.a;st.position.set(px,TOP,pz);st.scale.setScalar(.001);tableG.add(st);
   anim.push({o:st,t0:1.25+i*.07,d:.55,f:k=>{const e=k<.7?k/.7*1.12:1.12-(k-.7)/.3*.12;st.scale.setScalar(Math.max(.001,e));st.position.y=TOP+(1-Math.min(1,k*1.4))*.35}})});

  /* food and drinks */
  const steamT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  const steams=[];const steam=(g,y,r=.05)=>{for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:steamT,transparent:true,opacity:0,depthWrite:false}));s.scale.setScalar(.12);g.add(s);steams.push({s,y,r,ph:i/3+rnd()})}};
  const platter=(rx=.16,rz=.115)=>{const p=lathe([[0,0],[.1,0],[.14,.01],[.16,.018],[.16,.022],[.135,.014],[.1,.006],[0,.006]],white,40);p.scale.set(rx/.16,1,rz/.16);return p};
  const greens=(g,nr,r,y)=>{for(let i=0;i<nr;i++){const a=rnd()*6.28,b=ball(.014+rnd()*.008,M(rnd()<.75?0x4e8a3a:0xd9522e,.7),1,.7,1);b.position.set(Math.cos(a)*r*(.8+rnd()*.25),y,Math.sin(a)*r*.68*(.8+rnd()*.25));g.add(b)}};
  const LQ=c=>M(c,.25,0,{transparent:true,opacity:.93,emissive:c,emissiveIntensity:.28});const liquid=(r,h,c)=>cyl(r,r*.92,h,LQ(c),24);
  const MAKE={
   bird(it){const g=G();g.add(platter(.17,.125));const sk=M(0xb0621f,.38);const b=ball(.07,sk,1.3,.82,.98);b.position.y=.07;g.add(b);
    [-1,1].forEach(s=>{const d=ball(.028,sk,1,1,1.9);d.position.set(.07,.055,s*.062);d.rotation.y=s*.45;g.add(d);const k=cyl(.008,.008,.035,M(0xf3ead8,.5),8);k.rotation.z=Math.PI/2;k.position.set(.128,.062,s*.085);g.add(k);
     const w=ball(.022,sk,1.5,.8,1);w.position.set(-.03,.075,s*.066);g.add(w)});greens(g,9,.135,.022);return g},
   roast(it){const g=G();g.add(platter(.17,.12));const c=/ham|prime rib/i.test(it.name),out=M(c?0x8c3f2c:0x6b3518,.42),ins=M(/ham/i.test(it.name)?0xe39a9a:/prime rib/i.test(it.name)?0xc0564e:0xa9744c,.6);
    const r=mesh(new THREE.CapsuleGeometry(.052,.1,8,18),out);r.rotation.z=Math.PI/2;r.position.set(-.03,.06,0);g.add(r);
    for(let i=0;i<3;i++){const sl=cyl(.05,.05,.012,ins,22);const h=G();h.add(sl);h.rotation.z=-1.0-i*.2;h.position.set(.055+i*.03,.02-i*.004,0);g.add(h)}
    greens(g,6,.135,.022);return g},
   fish(it){const g=G();g.add(platter(.17,.1));const f=ball(.06,M(0xef8d6c,.45),2.1,.36,.78);f.position.y=.036;g.add(f);
    for(let i=0;i<3;i++){const l=cyl(.024,.024,.005,M(0xf4d85a,.5),16);l.position.set(-.06+i*.06,.058,0);l.rotation.x=.25;g.add(l)}greens(g,7,.135,.02);return g},
   dish(it){const g=G();const o=slab(.3,.2,.045,.06,white,.006);g.add(o);const t=slab(.25,.15,.028,.004,M(it.col,.8),.002);t.position.y=.0655;g.add(t);
    const cm=M(0xf0c768,.55);for(let i=0;i<14;i++){const b=ball(.014+rnd()*.012,rnd()<.6?cm:M(it.col,.7),1,.32,1);b.position.set((rnd()-.5)*.2,.073,(rnd()-.5)*.11);g.add(b)}
    [-1,1].forEach(s=>{const h=box(.03,.014,.09,white);h.position.set(s*.158,.05,0);g.add(h)});steam(g,.1);return g},
   pot(it){const g=G(),en=M(0xb3263f,.3);const b=lathe([[0,0],[.1,0],[.118,.012],[.122,.1],[.128,.104],[.128,.11],[.112,.11],[.108,.02],[0,.02]],en,40);g.add(b);
    const c=cyl(.108,.108,.004,M(it.col,.7),32);c.position.y=.088;g.add(c);for(let i=0;i<8;i++){const a=rnd()*6.28,q=ball(.012,M(rnd()<.5?0xd9522e:0xe7c27a,.6),1,.5,1);q.position.set(Math.cos(a)*rnd()*.085,.093,Math.sin(a)*rnd()*.085);g.add(q)}
    [-1,1].forEach(s=>{const h=mesh(new THREE.TorusGeometry(.028,.008,8,16,Math.PI),en);h.rotation.x=Math.PI/2;h.rotation.z=s>0?-Math.PI/2:Math.PI/2;h.position.set(s*.125,.092,0);g.add(h)});
    const ld=mesh(new THREE.CapsuleGeometry(.007,.17,4,8),steel);ld.rotation.z=-.9;ld.position.set(.085,.15,.02);g.add(ld);steam(g,.13,.06);return g},
   bowl(it){const g=G();g.add(lathe([[0,0],[.055,0],[.065,.008],[.125,.075],[.13,.08],[.126,.086],[.118,.08],[.06,.016],[0,.014]],white,40));
    if(/salad|coleslaw|vegetable|green bean|broccoli/i.test(it.name)){for(let i=0;i<26;i++){const a=rnd()*6.28,r=rnd()*.095,q=ball(.02+rnd()*.012,M([it.col,0x7fb04f,0x3f7a30,0xd9522e,0xf0c768][i%5],.7),1,.6,1);q.position.set(Math.cos(a)*r,.07+rnd()*.03-r*.2,Math.sin(a)*r);g.add(q)}}
    else{const md=ball(.108,M(it.col,.8),1,.42,1);md.position.y=.062;g.add(md);if(/mashed|potato/i.test(it.name)){const bt=box(.03,.012,.03,M(0xf4d85a,.4));bt.position.y=.108;bt.rotation.y=.5;g.add(bt)}steam(g,.12)}
    return g},
   pie(it){const g=G(),cr=M(0xd7a058,.7);g.add(cyl(.125,.105,.034,cr,36));const f=ball(.108,M(/pumpkin|butter tart/i.test(it.name)?0xc9661e:/tourtière|pot pie/i.test(it.name)?0xd9a25a:0xe0b25c,.6),1,.16,1);f.position.y=.034;g.add(f);
    const rim=mesh(new THREE.TorusGeometry(.117,.012,8,36),cr);rim.rotation.x=Math.PI/2;rim.position.y=.036;g.add(rim);
    if(!/pumpkin/i.test(it.name))for(let i=-2;i<=2;i++){[0,1].forEach(v=>{const s=box(.2-Math.abs(i)*.03,.006,.014,cr);s.position.set(v?0:i*.042,.05,v?i*.042:0);s.rotation.y=v?0:Math.PI/2;g.add(s)})}
    return g},
   basket(it){const g=G(),wk=M(0x9a6a3a,.85);g.add(lathe([[0,0],[.09,0],[.13,.07],[.137,.074],[.125,.074],[.085,.012],[0,.012]],wk,24));
    const cl=cyl(.118,.085,.01,M(0xfdfbf5,.95),20);cl.position.y=.052;g.add(cl);const rm=M(/cornbread/i.test(it.name)?0xe3b146:0xc98d45,.7);
    for(let i=0;i<7;i++){const a=i/6*6.28,r=i<6?.065:0,q=ball(.04,rm,1,.72,1);q.position.set(Math.cos(a)*r,i<6?.078:.104,Math.sin(a)*r);g.add(q)}return g},
   pizza(it){const g=G();const bd=cyl(.16,.16,.014,M(0xb98652,.7),36);g.add(bd);const cr=cyl(.14,.14,.012,M(0xe0b672,.7),36);cr.position.y=.02;g.add(cr);
    const ch=cyl(.122,.122,.004,M(0xf1c452,.6),36);ch.position.y=.032;g.add(ch);for(let i=0;i<11;i++){const a=rnd()*6.28,r=.02+rnd()*.085,q=cyl(.016,.016,.004,M(i%4?0xb8321f:0x3f7a30,.6),12);q.position.set(Math.cos(a)*r,.034,Math.sin(a)*r);g.add(q)}
    for(let i=0;i<4;i++){const c=box(.24,.002,.002,M(0xc79a45,.8));c.position.y=.0365;c.rotation.y=i*Math.PI/4;g.add(c)}return g},
   pile(it){const g=G();g.add(platter(.15,.15));const nm=it.name,m1=M(it.col,.6);
    if(/burger|slider|sloppy/i.test(nm)){for(let i=0;i<5;i++){const a=i/5*6.28,b=G(),bun=M(0xd69a4a,.6);const lo=cyl(.034,.03,.012,bun,16);b.add(lo);const pt=cyl(.036,.036,.012,M(0x5a2e17,.7),16);pt.position.y=.016;b.add(pt);const lt=cyl(.039,.039,.004,M(0x6aa544,.7),10);lt.position.y=.028;b.add(lt);const up=ball(.035,bun,1,.6,1);up.position.y=.036;b.add(up);b.position.set(Math.cos(a)*.08,.014,Math.sin(a)*.08);g.add(b)}}
    else if(/cookie|pancake|french toast|brownie|bars|tart/i.test(nm)){const sq=/brownie|bars|toast/i.test(nm);for(let s=0;s<4;s++)for(let i=0;i<(s?3:5);i++){const q=sq?box(.055,.016,.055,m1):cyl(.034,.034,.01,m1,16);q.position.set((s?Math.cos(s*2.1)*.075:0),.022+i*(sq?.017:.011),(s?Math.sin(s*2.1)*.075:0));q.rotation.y=rnd();g.add(q)}}
    else if(/hot dog|pigs in/i.test(nm)){for(let i=0;i<6;i++){const q=mesh(new THREE.CapsuleGeometry(.014,.075,4,10),M(0xd69a4a,.6));q.rotation.z=Math.PI/2;q.position.set(0,.03+Math.floor(i/3)*.026,(i%3-1)*.05);const d=mesh(new THREE.CapsuleGeometry(.008,.09,4,8),M(0xa13a22,.5));d.position.y=.008;d.rotation.x=0;q.add(d);g.add(q)}}
    else{for(let i=0;i<16;i++){const a=rnd()*6.28,r=rnd()*.09,q=ball(.024+rnd()*.012,m1,1.25,.75,1);q.position.set(Math.cos(a)*r,.03+(1-r/.09)*.045*rnd()+rnd()*.012,Math.sin(a)*r);q.rotation.y=rnd()*3;g.add(q)}greens(g,4,.12,.022)}
    return g},
   punch(it){const g=G();g.add(cyl(.05,.065,.03,glass,24));const b=mesh(new THREE.SphereGeometry(.135,32,18,0,Math.PI*2,Math.PI*.5,Math.PI*.5),glass,0);b.position.y=.165;g.add(b);
    const lq=mesh(new THREE.SphereGeometry(.125,32,14,0,Math.PI*2,Math.PI*.58,Math.PI*.42),LQ(it.col),0);lq.position.y=.165;g.add(lq);
    const sf=cyl(.121,.121,.003,LQ(it.col),32);sf.position.y=.132;g.add(sf);for(let i=0;i<6;i++){const a=rnd()*6.28,r=rnd()*.09,q=cyl(.02,.02,.004,M(i%2?0xf4d85a:0xf08a3c,.5),14);q.position.set(Math.cos(a)*r,.136,Math.sin(a)*r);g.add(q)}
    const ld=mesh(new THREE.CapsuleGeometry(.006,.2,4,8),steel);ld.rotation.z=-.85;ld.position.set(.1,.22,0);g.add(ld);return g},
   pitcher(it){const g=G();const p=G();const o=mesh(new THREE.CylinderGeometry(.06,.052,.2,28,1,true),glass,0);o.position.y=.1;p.add(o);p.add(cyl(.052,.052,.006,glass,24));const lq=liquid(.054,.15,it.col);p.add(lq);
    const h=mesh(new THREE.TorusGeometry(.045,.008,8,18,Math.PI),glass,0);h.rotation.z=-Math.PI/2;h.position.set(.06,.11,0);p.add(h);for(let i=0;i<3;i++){const ic=box(.022,.022,.022,M(0xffffff,.1,0,{transparent:true,opacity:.6}));ic.position.set((rnd()-.5)*.05,.15,(rnd()-.5)*.05);ic.rotation.set(rnd(),rnd(),rnd());p.add(ic)}
    p.position.set(-.04,0,0);g.add(p);[[.085,.05],[.095,-.05]].forEach(a=>{const t=G();const c=mesh(new THREE.CylinderGeometry(.026,.022,.1,18,1,true),glass,0);c.position.y=.05;t.add(c);t.add(liquid(.022,.07,it.col));t.position.set(a[0],0,a[1]);g.add(t)});return g},
   urn(it){const g=G(),dk=M(0x2a2f33,.35,.6);const b=lathe([[0,0],[.06,0],[.068,.02],[.064,.17],[.045,.2],[.03,.205],[0,.205]],dk,28);b.position.x=-.05;g.add(b);const kn=ball(.014,steel);kn.position.set(-.05,.215,0);g.add(kn);
    const sp=cyl(.008,.012,.06,dk,8);sp.rotation.z=-1.0;sp.position.set(.01,.15,0);g.add(sp);const hd=mesh(new THREE.TorusGeometry(.04,.008,8,16,Math.PI),dk);hd.rotation.z=Math.PI/2;hd.position.set(-.115,.11,0);g.add(hd);
    [[.07,.055],[.09,-.05]].forEach((a,i)=>{const t=G();t.add(lathe([[0,0],[.03,0],[.034,.004],[.034,.07],[.029,.07],[.028,.008],[0,.008]],white,20));const l=cyl(.028,.028,.003,LQ(it.col),18);l.position.y=.06;t.add(l);
     const h=mesh(new THREE.TorusGeometry(.02,.006,6,12,Math.PI),white);h.rotation.z=-Math.PI/2;h.position.set(.034,.036,0);t.add(h);t.position.set(a[0],0,a[1]);t.rotation.y=i?.6:-.4;g.add(t);steam(t,.09,.03)});return g},
   tray(it){const g=G();const t=slab(.3,.2,.04,.012,M(0x3b2a20,.5),.004);g.add(t);const gl=it.glass||'';
    [[-.085,.02],[0,-.03],[.085,.025]].forEach(a=>{const c=G();
     if(/coupe|flute|wine/.test(gl)){const fl=/flute/.test(gl);c.add(cyl(.026,.028,.004,glass,16));const s=cyl(.004,.004,fl?.07:.08,glass,8);c.add(s);const bw=mesh(new THREE.CylinderGeometry(fl?.022:.045,fl?.012:.006,fl?.1:.045,20,1,true),glass,0);bw.position.y=fl?.12:.1;c.add(bw);
      const l=mesh(new THREE.CylinderGeometry(fl?.02:.04,fl?.011:.006,fl?.075:.036,20),LQ(it.col),0);l.position.y=fl?.11:.097;c.add(l)}
     else{const tall=/tall|julep|mug/.test(gl),h=tall?.13:.075,r=tall?.027:.034;const o=mesh(new THREE.CylinderGeometry(r,r*.88,h,20,1,true),glass,0);o.position.y=h/2;c.add(o);c.add(liquid(r*.92,h*.78,it.col));
      const ic=box(.02,.02,.02,M(0xffffff,.1,0,{transparent:true,opacity:.55}));ic.position.y=h*.8;ic.rotation.set(.4,.6,.2);c.add(ic);const lm=cyl(.014,.014,.004,M(0x9dc65a,.5),12);lm.rotation.z=Math.PI/2;lm.position.set(r*.9,h,0);c.add(lm)}
     c.position.set(a[0],.014,a[1]);g.add(c)});return g}};

  const foodG=[];const perRow=two?Math.ceil(shown/2):shown,sp=perRow>1?Math.min(.44,span/(perRow-1)):0;
  for(let i=0;i<shown;i++){const it=P.items[i],row=two?i%2:0,col=two?Math.floor(i/2):i,cnt=two?(row?Math.floor(shown/2):Math.ceil(shown/2)):shown;
   seed=11+i*97;const g=(MAKE[it.kind]||MAKE.pile)(it);const x=(col-(cnt-1)/2)*sp,z=two?(row?-.17:.17):0;
   g.rotation.y=(rnd()-.5)*.5+(it.kind=='dish'||it.kind=='tray'?0:rnd());g.position.set(x,TOP+.005,z);g.scale.setScalar(.001);g.traverse(o=>{if(o.isMesh&&o.material!==glass&&!o.material.transparent){o.castShadow=true}});tableG.add(g);
   const lab=document.createElement('span');lab.className='tb3lab';lab.textContent=T(it.name);labBox.appendChild(lab);
   foodG.push({g,lab,x,z,i,t0:2.5+i*.5,hop:-9});
   anim.push({o:g,t0:2.5+i*.5,d:.6,f:k=>{const e=k<.65?k/.65*1.1:1.1-(k-.65)/.35*.1;g.scale.setScalar(Math.max(.001,e));g.position.y=TOP+.005+(1-Math.min(1,k*1.5))*.45}})}
  const tFood=2.5+shown*.5;

  /* candles between the dishes */
  const flames=[],cl=[];const cpos=[];
  if(two){for(let c=0;c<perRow-1&&cpos.length<4;c+=Math.max(1,Math.round((perRow-1)/3)))cpos.push([(c-(perRow-2)/2)*sp,0])}
  else if(shown<=1){cpos.push([-.34,0],[.34,0])}else{const st=Math.max(1,Math.round((shown-1)/3));for(let c=0;c<shown-1&&cpos.length<4;c+=st)cpos.push([(c-(shown-2)/2)*sp,(c%2?-1:1)*.0])}
  if(sp&&sp<.34&&!two)cpos.length=0;
  if(!cpos.length){cpos.push([-(span/2+.12),.0],[(span/2+.12),0])}
  cpos.forEach((c,i)=>{const g=G();g.add(cyl(.03,.036,.012,M(0xc9973b,.3,.85),18));const h=.09+((i*37)%4)*.018;const st=cyl(.009,.0095,h,M(0xf7efdc,.6),12);st.position.y=.012+h/2;g.add(st);
   const fl=new THREE.Mesh(new THREE.SphereGeometry(.011,10,8),new THREE.MeshBasicMaterial({color:0xffc66e}));fl.scale.set(.8,1.8,.8);fl.position.y=h+.03;g.add(fl);
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:steamT,color:0xffb04a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.setScalar(.13);glow.position.y=h+.034;g.add(glow);
   fl.visible=false;g.position.set(c[0],TOP+.004,c[1]);g.scale.setScalar(.001);tableG.add(g);flames.push({fl,glow,ph:i*1.7});
   anim.push({o:g,t0:1.9+i*.1,d:.4,f:k=>g.scale.setScalar(Math.max(.001,k))});
   if(i<2){const pl=new THREE.PointLight(0xffa64d,0,2.2,1.6);pl.position.set(c[0],TOP+h+.32,c[1]);scene.add(pl);cl.push(pl)}});

  /* camera: fits the table to the picture, drifts slowly, follows the finger */
  const bb=[];[-1,1].forEach(a=>[-1,1].forEach(b=>[0,1].forEach(c=>bb.push(new THREE.Vector3(a*(L/2+.4),c*1.02,b*(W/2+.4))))));
  const tgt=new THREE.Vector3(0,TOP+.38,0),tg2=new THREE.Vector3(),fpos=new THREE.Vector3(),v=new THREE.Vector3();let fz=0,zoomU=1;
  let az=0,pol=1.02,azU=0,polU=0,drag=null,port=true,t0=performance.now(),raf=0,dead=false,lastW=0,lastH=0,focusI=-1,focusT=-9,hold=3.6;
  function place(a,p,pad){const dir=new THREE.Vector3(Math.sin(p)*Math.sin(a),Math.cos(p),Math.sin(p)*Math.cos(a));let lo=1.5,hi=30;
   for(let k=0;k<16;k++){const r=(lo+hi)/2;cam.position.copy(tgt).addScaledVector(dir,r);cam.lookAt(tgt);cam.updateMatrixWorld();let ok=true;
    for(const b of bb){v.copy(b).project(cam);if(Math.abs(v.x)>pad||v.y>pad||v.y<-pad*.96||v.z>1){ok=false;break}}if(ok)hi=r;else lo=r}
   tg2.copy(tgt).lerp(fpos,fz);cam.position.copy(tg2).addScaledVector(dir,Math.max(.95,hi*zoomU*(1-fz)+1.4*fz));cam.lookAt(tg2)}
  function size(){const w=stage.clientWidth||320,h=stage.clientHeight||360;if(w==lastW&&h==lastH)return;lastW=w;lastH=h;R.setSize(w,h,false);cam.aspect=w/h;port=w/h<1.15;cam.fov=port?46:38;tgt.y=port?TOP+.38:TOP-.12;cam.updateProjectionMatrix()}
  const down=e=>{drag={x:e.clientX,y:e.clientY,a:azU,p:polU};try{can.setPointerCapture(e.pointerId)}catch(_){ }const h=el('zHint');if(h)h.classList.add('off')};
  const move=e=>{if(!drag)return;azU=drag.a-(e.clientX-drag.x)*.008;polU=Math.max(-.5,Math.min(.42,drag.p-(e.clientY-drag.y)*.005))};
  const up=()=>{drag=null};
  can.addEventListener('wheel',e=>{e.preventDefault();zoomU=Math.max(.45,Math.min(1,zoomU*(e.deltaY>0?1.08:.93)))},{passive:false});can.addEventListener('pointerdown',down);can.addEventListener('pointermove',move);can.addEventListener('pointerup',up);can.addEventListener('pointercancel',up);

  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);if(el('zSheet').hidden)return;size();const t=(now-t0)/1000;
   const g0=Math.min(1,t/.9),ge=1-Math.pow(1-g0,3);tableG.scale.set(.25+.75*ge,1,.6+.4*ge);tableG.position.y=(1-ge)*-.0;
   for(const a of anim){const k=(t-a.t0)/a.d;if(k<=0)continue;a.f(Math.min(1,k))}
   /* candles light when the last dish has landed */
   const lit=Math.max(0,Math.min(1,(t-tFood-.2)/.8));flames.forEach((f,i)=>{const on=lit>i/flames.length*.6;f.fl.visible=on;const fk=1+Math.sin(t*9+f.ph)*.08+Math.sin(t*23+f.ph*2)*.05;f.fl.scale.set(fk*.78,1.8*fk,fk*.78);f.glow.material.opacity=on?.38*lit*fk:0});
   cl.forEach((l,i)=>{l.intensity=lit*(.42+Math.sin(t*8+i*2)*.04+Math.sin(t*19+i)*.025)});lamp.intensity=34-lit*7;
   for(const s of steams){const k=((t*.32+s.ph)%1);s.s.position.set(Math.sin((k+s.ph)*6)*.02,s.y+k*.16,Math.cos((k+s.ph)*5)*.02);s.s.scale.setScalar(s.r*(1.4+k*2.4));s.s.material.opacity=(t>tFood-1?1:0)*Math.sin(k*Math.PI)*.34}
   /* a tapped dish hops */
   for(const f of foodG){const k=t-f.hop;if(k>=0&&k<.6){f.g.position.y=TOP+.005+Math.sin(k/.6*Math.PI)*.09}}
   const fon=focusI>=0&&t-focusT<hold;const dt=Math.min(.25,Math.max(0,t-(frame.pt||t)));frame.pt=t;fz+=((fon?1:0)-fz)*(1-Math.exp(-dt*4.5));const intro=Math.min(1,t/3.2),ie=intro*intro*(3-2*intro),base=port?1.22:.42;
   az=base-.9*(1-ie)+Math.sin(t*.16)*(port?.24:.34)*ie+azU;pol=(port?1.0:1.08)-.36*(1-ie)+polU;place(az,Math.max(.35,Math.min(1.42,pol)),.94);
   R.render(scene,cam);
   /* names: each shows as its dish lands, then steps back; a tapped one shows again */
   const w=lastW,h=lastH;for(const f of foodG){const since=t-f.t0,sf=t-focusT,on=focusI==f.i&&sf<hold?true:(focusI>=0&&sf<hold?false:since>.2&&since<(f.i==shown-1?2.4:.5));if(!on){f.lab.style.opacity=0;continue}
    v.set(f.x*tableG.scale.x,TOP+.21,f.z*tableG.scale.z).project(cam);f.lab.style.opacity=1;f.lab.style.transform=`translate(-50%,-100%) translate(${((v.x+1)/2*w).toFixed(1)}px,${((1-v.y)/2*h).toFixed(1)}px)`}}
  raf=requestAnimationFrame(frame);

  function snap(){try{size();R.render(scene,cam);const w=can.width,h=can.height,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(can,0,0);
    const gd=x.createLinearGradient(0,h*.62,0,h);gd.addColorStop(0,'rgba(8,18,14,0)');gd.addColorStop(1,'rgba(8,18,14,.86)');x.fillStyle=gd;x.fillRect(0,h*.62,w,h*.38);
    const u=w/400;x.fillStyle='#fff';x.textBaseline='alphabetic';x.font=`800 ${Math.round(25*u)}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;x.fillText(cap.title,18*u,h-48*u,w-36*u);
    x.font=`600 ${Math.round(14*u)}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;x.fillStyle='rgba(255,255,255,.86)';x.fillText(cap.when,18*u,h-25*u,w-150*u);
    x.textAlign='right';x.font=`800 ${Math.round(15*u)}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;x.fillStyle='#ffd08a';x.fillText('gerzsi.com',w-18*u,h-25*u);
    o.toBlob(async b=>{if(!b)return;track('table3d-save',1);const f=new File([b],'gerzsi-table.png',{type:'image/png'});
     try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:cap.title});return}}catch(e){if(e&&e.name=='AbortError')return}
     const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gerzsi-table.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast(T('Picture saved.'))},'image/png')}catch(_){}}
  return{replay(){frame.pt=0;t0=performance.now();azU=0;polU=0;focusI=-1;fz=0;zoomU=1;flames.forEach(f=>f.fl.visible=false)},snap,
   focus(i,h){hold=h||3.6;const f=foodG.find(x=>x.i==i);focusT=(performance.now()-t0)/1000;if(f){focusI=i;f.hop=focusT;fpos.set(f.x,TOP+.12,f.z)}else focusI=-1},
   state:()=>({seats:seatsA.length,shown,two,L,flames:flames.length,t:(performance.now()-t0)/1000,fz,focusI}),
   dispose(){dead=true;cancelAnimationFrame(raf);try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(_){}}}}
 window.gzTableScene=()=>SC;
 drawBtn();
})();
