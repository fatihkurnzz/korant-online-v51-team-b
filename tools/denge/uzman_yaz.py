#!/usr/bin/env python3
"""SPEC=1 kalibrasyon çıktılarından (seviye başına bir JSON) meydan-denge.js içindeki MEYDAN_UZMAN.S tablosunu yazar.
Kullanım: python3 tools/denge/uzman_yaz.py KAL_DIZINI oyun-son/shared/meydan-denge.js
Tek seviyelik ölçüm gürültüsünü bastırmak için komşu seviyelerle 1-2-1 ortalama alınır; |fark| > 0.2 olan komşu (yetenek ya da
ekipman kademesi eşiği) ortalamaya katılmaz. Satır toplamı 0'a çekilir."""
import json,sys,pathlib,statistics as st
kal=pathlib.Path(sys.argv[1]); hedef=pathlib.Path(sys.argv[2]); Y={}; son={}; par=None
for f in sorted(kal.glob('L*.json')):
    d=json.loads(f.read_text()); par={k:d.get(k) for k in ('engine','N','ITER','SIG','DAMP','off')}
    for L,v in d['table'].items(): Y[int(L)]=v['y']; son[int(L)]=v['hist'][-1]
assert sorted(Y)==list(range(12,66)), sorted(set(range(12,66))-set(Y))
S={}
for L in Y:
    row=[]
    for k in range(8):
        c=Y[L][k]; tot=2*c; w=2
        for n in (L-1,L+1):
            if n in Y and abs(Y[n][k]-c)<=0.2: tot+=Y[n][k]; w+=1
        row.append(tot/w)
    m=sum(row)/8; S[L]=[round(v-m,3) for v in row]
s=hedef.read_text(); a=s.index("export const MEYDAN_UZMAN = "); b=s.index("\n",a)
lines=[f"// Kalibrasyon kaydı: motor v{par['engine']}, N={par['N']} tohum × 4 taraf/halk × 2 katman × 2 eşya planı, {par['ITER']} yineleme, tohum tabanı {par['off']}, 54 seviye, 1-2-1 yumuşatma.","export const MEYDAN_UZMAN = { lim: 0.6, S: {"]
for L in sorted(S): lines.append(f"  {L}: [{', '.join('%g'%x for x in S[L])}],")
lines.append("} };")
hedef.write_text(s[:a]+"\n".join(lines)+s[b:])
print('yazıldı 54 seviye; |y| medyan',round(st.median(abs(x) for r in S.values() for x in r),3),'maks',max(abs(x) for r in S.values() for x in r),'son rmse medyan',st.median(v['rmse'] for v in son.values()))
