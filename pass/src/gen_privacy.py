#!/usr/bin/env python3
"""Write ../privacy.html: the public privacy policy page (Google Play asks for a public web address).
The seven plain sentences are the same ones the app shows in its Privacy sheet (back.js, PV), in four languages."""
import json,re,html,pathlib
here=pathlib.Path(__file__).parent
PV=re.search(r"const PV=\[(.*?)\];",(here/'back.js').read_text(encoding='utf-8'),re.S).group(1)
PV=[x.replace("\\'","'") for x in re.findall(r"'((?:[^'\\]|\\.)*)'",PV)]
assert len(PV)==7,len(PV)
TR={'en':{}}
for l in ['hu','de','es']:
    TR[l]=json.loads((here/('lang-'+l+'.js')).read_text(encoding='utf-8').split('=',1)[1].rstrip().rstrip(';'))
X={ # only on this page
 'title':{'en':'Gerzsi app: Privacy Policy','hu':'Gerzsi app: adatvédelmi tájékoztató','de':'Gerzsi-App: Datenschutzerklärung','es':'App Gerzsi: política de privacidad'},
 'who':{'en':'This is the privacy policy of the Gerzsi app, on the web and on Android. The app is made by Chef Tamás, the cook behind <a href="https://gerzsi.com/">gerzsi.com</a>.',
  'hu':'Ez a Gerzsi app adatvédelmi tájékoztatója, a webes és az androidos változathoz. Az appot Tamás séf készíti, a <a href="https://gerzsi.com/">gerzsi.com</a> szakácsa.',
  'de':'Das ist die Datenschutzerklärung der Gerzsi-App, im Web und auf Android. Die App macht Chef Tamás, der Koch hinter <a href="https://gerzsi.com/">gerzsi.com</a>.',
  'es':'Esta es la política de privacidad de la app Gerzsi, en la web y en Android. La app la hace el chef Tamás, el cocinero de <a href="https://gerzsi.com/">gerzsi.com</a>.'},
 'keep':{'en':'Keeping and deleting: the app has no server of its own and stores no personal data about you. To delete your plan, clear the app\'s data or remove the app. The anonymous totals hold nothing about a person, so there is nothing to delete for one person.',
  'hu':'Megőrzés és törlés: az appnak nincs saját szervere, és rólad nem tárol személyes adatot. A terved törléséhez töröld az app adatait, vagy távolítsd el az appot. A névtelen összesítés semmit nem tartalmaz egy emberről, ezért egy emberhez nincs mit törölni.',
  'de':'Speichern und Löschen: Die App hat keinen eigenen Server und speichert keine persönlichen Daten über dich. Um deinen Plan zu löschen, lösche die Daten der App oder entferne die App. Die anonymen Summen enthalten nichts über eine Person, deshalb gibt es für eine einzelne Person nichts zu löschen.',
  'es':'Conservación y borrado: la app no tiene servidor propio y no guarda datos personales sobre ti. Para borrar tu plan, borra los datos de la app o desinstálala. Los totales anónimos no contienen nada sobre una persona, así que no hay nada que borrar para una sola persona.'},
 'safe':{'en':'Everything the app sends travels over an encrypted connection (HTTPS).','hu':'Minden, amit az app elküld, titkosított kapcsolaton megy (HTTPS).','de':'Alles, was die App sendet, läuft über eine verschlüsselte Verbindung (HTTPS).','es':'Todo lo que la app envía viaja por una conexión cifrada (HTTPS).'},
 'kids':{'en':'The app is written for adults who host and for parents. It does not ask children for anything.','hu':'Az app felnőtt házigazdáknak és szülőknek készül. Gyerekektől semmit nem kér.','de':'Die App ist für erwachsene Gastgeber und für Eltern gemacht. Von Kindern fragt sie nichts ab.','es':'La app está pensada para adultos que reciben invitados y para padres. No pide nada a los niños.'},
 'back':{'en':'Open the app','hu':'Az app megnyitása','de':'App öffnen','es':'Abrir la app'}}
DATE={'en':'December 29, 2026','hu':'2026. december 29.','de':'29. Dezember 2026','es':'29 de diciembre de 2026'}
NAME={'en':'English','de':'Deutsch','es':'Español','hu':'Magyar'}
def t(l,k):return TR[l].get(k,k)
def sec(l):
    e=html.escape
    ps=[X['who'][l]]+[e(t(l,x),quote=False) for x in PV]+[e(X[k][l],quote=False) for k in('keep','safe','kids')]
    return (f'<section lang="{l}" data-l="{l}"{"" if l=="en" else " hidden"}><h1>{e(X["title"][l])}</h1>'+''.join(f'<p>{x}</p>' for x in ps)+
     f'<p><a href="https://gerzsi.com/app-feedback/?utm_source=app&amp;utm_medium=privacy-page">{e(t(l,"Questions? Write to us."))}</a></p>'
     f'<p class="f">{e(t(l,"Updated: {d}").replace("{d}",DATE[l]))}</p><p><a class="b" href="./">{e(X["back"][l])}</a></p></section>')
page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gerzsi app: Privacy Policy</title><meta name="description" content="Privacy policy of the Gerzsi app: no account, no cookies, no personal data. The plan stays on your device.">
<link rel="icon" href="icon-192.png">
<style>:root{{color-scheme:light dark;--bg:#fbf6ea;--ink:#1d2b22;--mut:#4d5c52;--acc:#1f4d36;--line:#e3dccb}}@media(prefers-color-scheme:dark){{:root{{--bg:#14201a;--ink:#f1ecdf;--mut:#b9c4bb;--acc:#9fd6b5;--line:#2c3b32}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}main{{max-width:680px;margin:0 auto;padding:20px 20px 60px}}
nav{{display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid var(--line);padding-bottom:8px}}nav a{{display:inline-flex;align-items:center;min-height:48px;padding:0 12px;font-weight:700}}nav a[aria-current]{{text-decoration:none;color:var(--ink)}}
h1{{font-size:1.6rem;line-height:1.25;margin:22px 0 6px}}p{{margin:14px 0 0}}a{{color:var(--acc)}}.f{{color:var(--mut);font-size:.9rem}}.b{{display:inline-flex;align-items:center;min-height:48px;font-weight:700}}[hidden]{{display:none}}</style></head>
<body><main><nav aria-label="Language">{''.join(f'<a href="?lang={l}" data-go="{l}"{" aria-current=true" if l=="en" else ""}{" hidden" if l=="hu" else ""}>{NAME[l]}</a>' for l in ['en','de','es','hu'])}</nav>
{''.join(sec(l) for l in ['en','de','es','hu'])}
</main><script>(function(){{var L=['en','de','es','hu'],m=/[?&]lang=(\\w\\w)/.exec(location.search),l=m&&L.indexOf(m[1])>=0?m[1]:'en';
function show(l){{document.querySelectorAll('section[data-l]').forEach(function(s){{s.hidden=s.dataset.l!=l}});document.querySelectorAll('nav a').forEach(function(a){{if(a.dataset.go==l){{a.setAttribute('aria-current','true');a.hidden=false}}else a.removeAttribute('aria-current')}});document.documentElement.lang=l;document.title=document.querySelector('section[data-l='+l+'] h1').textContent}}
show(l);document.querySelector('nav').addEventListener('click',function(e){{var a=e.target.closest('a[data-go]');if(!a)return;e.preventDefault();show(a.dataset.go);try{{history.replaceState(null,'','?lang='+a.dataset.go)}}catch(_){{}}}})}})();</script></body></html>
'''
(here.parent/'privacy.html').write_text(page,encoding='utf-8');print('privacy.html',len(page))
