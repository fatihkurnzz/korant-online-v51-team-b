#!/usr/bin/env python3
"""KUR=1 çıktısındaki MEYDAN_KURULUM satırlarını (yalnız ölçülen seviyeler) bir meydan-denge.js dosyasına yazar.
Kullanım: python3 -I tools/denge/kurulum_satir_yaz.py HEDEF/meydan-denge.js KUR_CIKTI.json [...]"""
import json,sys
hedef=sys.argv[1]; s=open(hedef).read()
a=s.index("export const MEYDAN_KURULUM = { K: {"); b=s.index("}, wq:",a)
K={}
body=s[a+len("export const MEYDAN_KURULUM = { K: {"):b].strip()
import re
for m in re.finditer(r'^\s*"?(\d+)"?\s*:\s*(\{.*\})\s*,?\s*$',body,re.M): K[m.group(1)]=json.loads(m.group(2))  # tırnaksız anahtarlar (önceki sürüm boş sayıp ölçülmeyen satırları siliyordu)
for f in sys.argv[2:]:
    d=json.load(open(f))
    for L,v in d['kurulum'].items(): K[str(L)]=v['row']; print('yazıldı L'+str(L))
rows=',\n'.join(f'  {L}: '+json.dumps(K[L],separators=(',',':')) for L in sorted(K,key=int))
s=s[:a]+"export const MEYDAN_KURULUM = { K: {\n"+rows+"\n"+s[b:]
open(hedef,'w').write(s)
