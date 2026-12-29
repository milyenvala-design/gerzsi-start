/* ===== Languages for the party planner ===== */
const LANGS=[['en','English'],['hu','Magyar'],['de','Deutsch'],['es','Español']];
const I18N={};
const LOC={en:'en-US',hu:'hu-HU',de:'de-DE',es:'es-ES'};
/* Amazon store per language. The gerzsiapp-20 tag is valid on amazon.com only. */
const AMZHOST={en:'www.amazon.com',hu:'www.amazon.de',de:'www.amazon.de',es:'www.amazon.es'};
const lang=()=>S.lang&&I18N[S.lang]?S.lang:'en';
function T(s,v){const d=I18N[lang()];let o=(d&&d[s])||s;if(window.__keys)window.__keys.add(s);if(v)for(const k in v)o=o.split('{'+k+'}').join(v[k]);return o}
/* one Associates tag per store; a store without a tag earns nothing */
const AMZTAG={'www.amazon.com':'gerzsiapp-20','www.amazon.es':'gerzsiapp-21'};
const amzEarns=()=>!!AMZTAG[AMZHOST[lang()]||AMZHOST.en];
const AMZNOTE={en:'Amazon search links. As an Amazon Associate, gerzsi.com earns from qualifying purchases.',es:'Enlaces de búsqueda de Amazon. En calidad de Afiliado de Amazon, gerzsi.com obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.'};
function amzUrl(k){const h=AMZHOST[lang()]||AMZHOST.en,t=AMZTAG[h];return 'https://'+h+'/s?k='+encodeURIComponent(k)+(t?'&tag='+t:'')}
const amzQ=(label,q)=>lang()=='en'?q:label;
