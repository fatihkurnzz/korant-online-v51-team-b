#!/usr/bin/env python3
"""docs/fable/denge/NIHAI_R2{8,9}_HAM_OZET.json (Fable kabul ölçümleri, durum (b)) → seçili seviyelerde aynı özet ölçüler.
Kullanım: python3 -I tools/denge/kok_nihai_ozet.py R28_HEDEFLERI.json NIHAI.json 12,30,50,65"""
import json,sys
H=json.load(open(sys.argv[1])); R=H['roles']; G=H['gates']; d=json.load(open(sys.argv[2])); P=list(R)
for L in sys.argv[3].split(','):
    S=d['seviyeler'][L]; E=S.get('eslesme',S)
    sp={a:[0,0] for a in P}; pv=[]; dr=0; n=0
    for k,(w,dd,m) in E.items():
        a,b,st=k.split('|'); n+=m; dr+=dd
        if a==b: continue
        v=w+dd/2; sp[a][0]+=v; sp[a][1]+=m; sp[b][0]+=m-v; sp[b][1]+=m; pv.append(100*v/m)
    Sc={a:100*x/y for a,(x,y) in sp.items()}
    rm=(sum((Sc[a]-R[a]['center'])**2 for a in P)/8)**.5; ar=[a for a in P if not(R[a]['score_min']<=Sc[a]<=R[a]['score_max'])]
    sert=sum(not(25<=v<=75) for v in pv); ter=sum(not(35<=v<=65) for v in pv)
    ek=''
    if 'baskinlik' in S:
        b=S['baskinlik']; sec=S['secim']; ek=f" yayılım-ort {sum(max(v.values())-min(v.values()) for v in b.values())/8:.1f} seçili−olağan {sum(b[a][sec[a]]-b[a]['default'] for a in P)/8:.1f} seçim "+' '.join(f'{a}:{sec[a][:3]}' for a in P)
    print(f"L{L}: savaş {n} rmse {rm:.2f} aralık-dışı {len(ar)} {ar} sert {sert} tercih {ter} ber %{100*dr/n:.2f}{ek}")
    print('   '+'  '.join(f'{a}:{Sc[a]:.1f}' for a in P))
