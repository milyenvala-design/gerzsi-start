#!/usr/bin/env python3
"""Apply the party planner to the app page. Usage: build.py BASE.html OUT.html
BASE is the page as it was before the planner (git: 256c42e pass/index.html)."""
import sys,re,pathlib
here=pathlib.Path(__file__).parent
s=open(sys.argv[1],encoding='utf-8').read()
def sub1(old,new,count=1):
    global s
    assert s.count(old)==count,(old[:60],s.count(old))
    s=s.replace(old,new)
rd=lambda n:(here/n).read_text(encoding='utf-8')
# home view
a=s.index('<!-- HOME -->');b=s.index('<!-- FIRE -->');s=s[:a]+rd('home.html')+s[b:]
# nav
sub1('<i data-ic="home"></i>Tonight</a>','<i data-ic="people"></i>Party</a>')
sub1('<a href="#fire" data-tab="fire"><i data-ic="flame"></i>Fire</a>','<a href="#fire" data-tab="fire"><i data-ic="clock"></i>Timeline</a>')
sub1('<a href="#save" data-tab="save"><i data-ic="buoy"></i>Save</a>','')
sub1('<a href="#brine" data-tab="brine"><i data-ic="salt"></i>Brine</a>','')
sub1("['home','fire','save','brine'].includes(h)?h:'more'","['home','kids','toys','fire'].includes(h)?h:'more'")
sub1('<a href="#fire" data-tab="fire"><i data-ic="clock"></i>Timeline</a>','<a href="#kids" data-tab="kids"><i data-ic="home"></i>Kids</a><a href="#toys" data-tab="toys"><i data-ic="box"></i>Toys</a><a href="#fire" data-tab="fire"><i data-ic="clock"></i>Timeline</a>')
sub1('<small>kitchen tools</small>','<small>guests are coming</small>',2)
# more view lists every other tool
sub1('<h1>The back room</h1><p>Seven small tools for the questions that come up around a kitchen and a backyard.</p>','<h1>More tools</h1><p>Nine small tools for the rest of the kitchen and the backyard.</p>')
sub1('''<div class="rows" style="margin-top:18px">${EXTRA.map(''','''<div class="rows" style="margin-top:18px"><a class="rowl" href="#save"><span class="t">${I('buoy')}</span><span><b>Save My Dish</b><span>Too salty, burnt, split. One fix at a time, in the order a chef tries them.</span></span>${I('chev')}</a><a class="rowl" href="#brine"><span class="t">${I('salt')}</span><span><b>Brine Machine</b><span>Salt by weight for your brand of salt, and the hour the meat comes out.</span></span>${I('chev')}</a>${EXTRA.map(''')
sub1('''The back room</a><div class="sub-h">''','''More tools</a><div class="sub-h">''')
# a new visitor starts with an empty menu
sub1("else S.dishes=MENUS['Sunday roast chicken'].map(fromLib);init()","else{S.dishes=[];hostFix()}init()")
s=s.replace('Reminder added to Tonight','Reminder added to the Party screen').replace("Tonight's dinner","The dinner")
# head
s=re.sub(r'<title>.*?</title>','<title>Gerzsi – Guests Are Coming</title>',s,1)
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Free party planner from Chef Tamás and Gerzsi the beaver: pick the food and drinks, get a shopping list that counts peeling and cooking loss, and a timeline so dinner lands hot.">',s,1)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="A party and dinner planner from gerzsi.com with Gerzsi the beaver. You set the date and the number of guests, search a library of dishes, punches and cocktails, and get a shopping list that allows for peeling and cooking loss, a countdown of jobs from three weeks out, and a timeline counted back from the time you eat. Also has kitchen helpers for fixing a dish, brining, thawing and leftovers.">',s,1)
sub1('Use a thermometer for meat and poultry. Brining times are common ranges for the fridge.','Use a thermometer for meat and poultry. Brining times are common ranges for the fridge.<br>The app counts anonymous totals, like how often it is opened. No cookies, nothing about you.')
sub1("const AMZ=k=>'https://www.amazon.com/s?k='+encodeURIComponent(k)+'&tag=gerzsi-20';","const AMZ=k=>typeof amzUrl=='function'?amzUrl(k):'https://www.amazon.com/s?k='+encodeURIComponent(k)+'&tag=gerzsiapp-20';")
# timeline: recipe import sits right under the dish search, with the "not sure what to cook" helper
a=s.index('<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;color:var(--moss)"><i data-ic="link"></i> Import a recipe');b=s.index('</details>',a)+10
imp=s[a:b];s=s[:a]+s[b:]
sub1('autocomplete="off">\n      <div class="chips" id="cats" style="margin-top:10px"','autocomplete="off">\n      <div id="slotFire"><div id="findMore">'+imp.replace('<details style="margin-top:14px">','<details id="impD" open style="margin-top:12px">')+'\n      <details class="fhelp" id="pickD"><summary id="pickSum">Not sure what to cook?</summary><div id="pickBox"></div></details></div></div>\n      <div class="chips" id="cats" style="margin-top:14px"')
# the recipe address works without https:// in front
sub1("async function runImport(){const u=$('#impUrl').value.trim(),out=$('#impOut');","async function runImport(){let u=$('#impUrl').value.trim().replace(/^\\s+|\\s+$/g,'');const out=$('#impOut');if(u&&!/^https?:\\/\\//i.test(u)){u='https://'+u.replace(/^\\/+/,'');$('#impUrl').value=u}")
# canonical address
sub1('</title>','</title>\n<link rel="canonical" href="https://milyenvala-design.github.io/gerzsi-start/pass/">')
# styles, sheet, scripts
i=s.index('</style>');s=s[:i]+'\n'+rd('party.css')+rd('outdoors.css')+s[i:]
sub1('<div class="toast" id="toast" hidden></div>',rd('sheet.html')+'<div class="toast" id="toast" hidden></div>')
tail="<script>if('serviceWorker' in navigator)"
assert s.count(tail)==1
s=s.replace(tail,'<script>\n'+rd('party-data.js')+'\n'+rd('party-themes.js')+'\n'+rd('party-i18n.js')+'\n'+''.join(rd(f.name)+'\n' for f in sorted(here.glob('lang-*.js')))+rd('party.js')+'\n'+rd('pick.js')+'\n'+rd('allergy.js')+'\n'+rd('pstep.js')+'\n'+rd('back.js')+'\n'+rd('table3d.js')+'\n'+rd('outdoors-i18n.js')+rd('outdoors.js')+'\n'+rd('noamz.js')+'\n</script>'+tail)
open(sys.argv[2],'w',encoding='utf-8').write(s)
print('ok',len(s))
