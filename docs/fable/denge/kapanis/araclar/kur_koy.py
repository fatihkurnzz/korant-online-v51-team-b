# kullanım: python3 -I kur_koy.py <meydan-denge.js> <kur/L*.json…>  → MEYDAN_KURULUM.K satırlarını yazar
import json,sys,re
p=sys.argv[1];K={}
for f in sys.argv[2:]:
    for L,v in json.load(open(f))['kurulum'].items(): K[int(L)]=v['row']
s=open(p,encoding='utf-8').read()
m=re.search(r"export const MEYDAN_KURULUM = \{ K: \{.*?\}, wq:",s,re.S)
body="{\n"+",\n".join(f"  {L}: {json.dumps(K[L],separators=(',',':'),ensure_ascii=False)}" for L in sorted(K))+"\n}"
s=s[:m.start()]+"export const MEYDAN_KURULUM = { K: "+body+", wq:"+s[m.end():]
open(p,'w',encoding='utf-8').write(s);print('kurulum satırı',len(K))
