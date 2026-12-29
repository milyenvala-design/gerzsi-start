#!/usr/bin/env python3
"""Turn tr/<lang>-*.txt (lines: index|translation, index = position in lang-keys.json) into lang-<lang>.js"""
import json,re,pathlib,sys
here=pathlib.Path(__file__).parent
K=json.load(open(here/'lang-keys.json',encoding='utf-8'))
for lang in ['hu','de','es']:
    d={};bad=[]
    for f in sorted((here/'tr').glob(lang+'-*.txt')):
        for ln in f.read_text(encoding='utf-8').split('\n'):
            if not ln.strip():continue
            i,t=ln.split('|',1);i=int(i);k=K[i]
            if i in d:bad.append(('dup',i))
            if sorted(re.findall(r'\{\w+\}',k))!=sorted(re.findall(r'\{\w+\}',t)):bad.append(('placeholder',i))
            if sorted(re.findall(r'</?[ab][^>]*>',k))!=sorted(re.findall(r'</?[ab][^>]*>',t)):bad.append(('tag',i))
            d[i]=t
    missing=[K[i] for i in range(len(K)) if i not in d]
    print(lang,len(d),'translated,',len(missing),'left in English',bad)
    if '-v' in sys.argv:print(missing)
    (here/('lang-'+lang+'.js')).write_text('I18N.'+lang+'='+json.dumps({K[i]:d[i] for i in sorted(d)},ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
