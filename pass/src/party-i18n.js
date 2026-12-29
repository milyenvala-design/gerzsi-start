/* ===== Languages for the party planner ===== */
const LANGS=[['en','English'],['hu','Magyar'],['de','Deutsch'],['es','Español']];
const I18N={};
const LOC={en:'en-US',hu:'hu-HU',de:'de-DE',es:'es-ES'};
/* Amazon store per language. The gerzsiapp-20 tag is valid on amazon.com only. */
const AMZHOST={en:'www.amazon.com',hu:'www.amazon.de',de:'www.amazon.de',es:'www.amazon.es'};
const lang=()=>S.lang&&I18N[S.lang]?S.lang:'en';
function T(s,v){const d=I18N[lang()];let o=(d&&d[s])||s;if(window.__keys)window.__keys.add(s);if(v)for(const k in v)o=o.split('{'+k+'}').join(v[k]);return o}
function amzUrl(k){const h=AMZHOST[lang()]||AMZHOST.en;return 'https://'+h+'/s?k='+encodeURIComponent(k)+(h=='www.amazon.com'?'&tag=gerzsiapp-20':'')}
const amzQ=(label,q)=>lang()=='en'?q:label;
