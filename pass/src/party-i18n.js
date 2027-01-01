/* ===== Languages for the party planner ===== */
const LANGS=[['en','English'],['hu','Magyar'],['de','Deutsch'],['es','Español']];
const I18N={};
const LOC={en:'en-US',hu:'hu-HU',de:'de-DE',es:'es-ES'};
/* Amazon store per language. The gerzsiapp-20 tag is valid on amazon.com only. */
const AMZHOST={en:'www.amazon.com',hu:'www.amazon.de',de:'www.amazon.de',es:'www.amazon.es'};
const lang=()=>S.lang&&I18N[S.lang]?S.lang:'en';
function T(s,v){const d=I18N[lang()];let o=(d&&d[s])||s;if(window.__keys)window.__keys.add(s);if(v)for(const k in v)o=o.split('{'+k+'}').join(v[k]);return o}
/* one Associates tag per store; a store without a tag earns nothing */
const AMZTAG={'www.amazon.com':'gerzsiapp-20','www.amazon.es':'gerzsiapp-21','www.amazon.de':'gerzsiapp0c-21'};
const amzEarns=()=>!!AMZTAG[AMZHOST[lang()]||AMZHOST.en];
const AMZNOTE={en:'Amazon search links. As an Amazon Associate, gerzsi.com earns from qualifying purchases.',de:'Amazon-Suchlinks. Als Amazon-Partner verdient gerzsi.com an qualifizierten Verkäufen.',hu:'Amazon-keresőlinkek. Az Amazon partnereként a gerzsi.com jutalékot kap a feltételeknek megfelelő vásárlások után.',es:'Enlaces de búsqueda de Amazon. En calidad de Afiliado de Amazon, gerzsi.com obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.'};
/* Amazon is OFF in the installed app. Amazon's rules allow its links in an app only after the app is in a store and approved
   (Associates Participation Requirements, section 5). The website is not affected. After approval: set AMZAPPROVED to true. */
const AMZAPPROVED=false;
const AMZOFF=!AMZAPPROVED&&(()=>{try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())||/^(capacitor|ionic):$/.test(location.protocol)||location.protocol=='https:'&&location.hostname=='localhost'}catch(_){return false}})();
function amzUrl(k){if(AMZOFF)return'#';const h=AMZHOST[lang()]||AMZHOST.en,t=AMZTAG[h];return 'https://'+h+'/s?k='+encodeURIComponent(k)+(lang()=='hu'?'&language=en_GB':'')+(t?'&tag='+t:'')}
/* Search words must be in the store's language, not the screen's: Hungarian goes to amazon.de, which does not read Hungarian.
   German and Spanish screens search with the translated label; every other case uses the English search words. */
const amzQ=(en,q)=>{const l=lang();return (l=='de'||l=='es')&&I18N[l][en]?I18N[l][en]:q};
