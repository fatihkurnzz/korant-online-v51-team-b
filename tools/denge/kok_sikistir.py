#!/usr/bin/env python3
"""Büyük OLCUM / r28_actual ham çıktılarını (rows) NIHAI_R2x_HAM_OZET.json biçiminde küçük özete çevirir:
seviyeler[L] = { eslesme: {'a|b|katman': [a zaferi, beraberlik, savaş]}, secim, baskinlik }. kok_nihai_ozet.py bunları okur.
Kullanım: python3 -I tools/denge/kok_sikistir.py ham.json ozet.json"""
import json,sys
d=json.load(open(sys.argv[1])); out={'kaynak':sys.argv[1].split('/')[-1],'engine':d.get('engine'),'N':d.get('N'),'NT':d.get('NT'),'off':d.get('off'),'battles':d.get('battles'),'seviyeler':{}}
for r in d['rows']:
    L=str(r['L']); S=out['seviyeler'].setdefault(L,{'eslesme':{}}); k=f"{r['a']}|{r['b']}|{r['stratum']}"
    e=S['eslesme'].setdefault(k,[0,0,0]); e[0]+=r['actual']=='a'; e[1]+=r['actual']=='D'; e[2]+=1
for L,S in out['seviyeler'].items():
    if 'secimler' in d: S['secim']=d['secimler'][L]; S['baskinlik']=d['baskinlik'][L]
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
