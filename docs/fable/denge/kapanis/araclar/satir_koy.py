import re,json,sys
# kullanım: satir_koy.py hedef_meydan-denge.js kal.json [kal2.json ...]  → MEYDAN_UZMAN.S satırlarını yazar
p=sys.argv[1]; s=open(p).read(); i=s.index("export const MEYDAN_UZMAN"); head,tail=s[:i],s[i:]
rows={}
for f in sys.argv[2:]:
    for L,v in json.load(open(f))['table'].items(): rows[int(L)]=v['row']
a=tail.index("S: {")+4; b=tail.index("} };",a)
ex={}
for m in re.finditer(r"\n  (\d+): (\[.*\]),", tail[a:b]): ex[int(m.group(1))]=json.loads(m.group(2))
ex.update(rows)
body="".join(f"\n  {L}: {json.dumps(ex[L],separators=(',',':'))}," for L in sorted(ex))
open(p,'w').write(head+tail[:a]+body+"\n"+tail[b:]); print('satır',len(ex),'güncellenen',sorted(rows))
