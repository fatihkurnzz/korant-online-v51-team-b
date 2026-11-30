#!/usr/bin/env python3
"""Kalibrasyon çıktılarından (meydan_kalibre.mjs, seviye başına bir JSON) oyun-son/shared/meydan-denge.js tablosunu yazar.
Kullanım: python3 tools/denge/tablo_yaz.py KAL_DIZINI oyun-son/shared/meydan-denge.js [--yumusat]
--yumusat: komşu seviyelerle 1-2-1 ağırlıklı ortalama (tek seviyelik ölçüm gürültüsünü bastırır; güç eşiklerinde (yetenek/ekipman
kademesi açılan seviyeler) gerçek sıçramayı ezmemek için |fark| > 0.25 olan komşu ortalamaya katılmaz)."""
import json,sys,pathlib,re
kal=pathlib.Path(sys.argv[1]); hedef=pathlib.Path(sys.argv[2]); yum='--yumusat' in sys.argv
T={};meta={};secim={}
for f in sorted(kal.glob('L*.json')):
    d=json.loads(f.read_text())
    for L,v in d['table'].items(): T[int(L)]=v['x']; meta[int(L)]=v['hist'][-1]; secim[int(L)]=v.get('picks')
    par={k:d.get(k) for k in ('engine','N','ITER','SIG','DAMP','off','profiles','ROUND')}
assert all(len(v)==28 for v in T.values()) and 12 in T and 65 in T, sorted(T)
capa=sorted(T)
if len(T)<54:  # çapa seviyeler: arada doğrusal ara değer (19|20 ve 49|50 güç eşiklerinin iki yanı da çapadır)
    for L in range(12,66):
        if L in T: continue
        lo=max(c for c in capa if c<L); hi=min(c for c in capa if c>L); w=(L-lo)/(hi-lo)
        T[L]=[round(T[lo][k]*(1-w)+T[hi][k]*w,3) for k in range(28)]
if yum:
    S={}
    for L in T:
        row=[]
        for k in range(28):
            c=T[L][k]; tot=2*c; w=2
            for n in (L-1,L+1):
                if n in T and abs(T[n][k]-c)<=0.25: tot+=T[n][k]; w+=1
            row.append(round(tot/w,3))
        S[L]=row
    T=S
s=hedef.read_text()
a=s.index("export const MEYDAN_DENGE = "); b=s.index("\n",a)
lines=["export const MEYDAN_DENGE = { lim: 0.8, T: {"]
for L in sorted(T): lines.append(f"  {L}: [{', '.join(('%g'%x) for x in T[L])}],")
lines.append("} };")
kayit=f"// Kalibrasyon kaydı: motor v{par['engine']}, N={par['N']} tohum × 4 taraf/halk × 2 katman × {len(par['profiles'])} profil ({','.join(par['profiles'])}), {par['ITER']} yineleme, tohum tabanı {par['off']}, yumuşatma={'1-2-1' if yum else 'yok'}; çapa seviyeler: {','.join(map(str,capa))}; yöntem: {'denge kurulumları (META)' if par.get('ROUND') else 'profil ortalaması'}."
s=s[:a]+kayit+"\n"+"\n".join(lines)+s[b:]
hedef.write_text(s)
import statistics as st
pathlib.Path(str(hedef)+'.secimler.json').write_text(json.dumps({'capa':capa,'secimler':secim,'son':meta},ensure_ascii=False,indent=1)) if any(secim.values()) else None
print('yazıldı', len(T), 'seviye; |x| medyan', round(st.median(abs(x) for r in T.values() for x in r),3), 'maks', max(abs(x) for r in T.values() for x in r), 'son yineleme rmse medyan', round(st.median(m['rmse'] for m in meta.values()),3))
