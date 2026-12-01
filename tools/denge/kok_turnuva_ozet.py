#!/usr/bin/env python3
"""TURNUVA=1 çıktısından uzmanlık içi kurulum yayılımı: her kurulumun, öbür uzmanlıkların OLAĞAN (default) kurulumlarına karşı
ve bütün kurulumlarına karşı ortalama skoru; yayılım = en iyi − en kötü profil.
Kullanım: python3 -I tools/denge/kok_turnuva_ozet.py TURNUVA.json [...]"""
import json,sys
for f in sys.argv[1:]:
    d=json.load(open(f)); B=d['builds']
    for L,M in d['matrix'].items():
        print(f"== {f.split('/')[-1]} L{L}")
        specs=[]
        for a,_ in B:
            if a not in specs: specs.append(a)
        for a in specs:
            row=[]
            for i,(x,pr) in enumerate(B):
                if x!=a: continue
                vd=[M[i][j] for j,(y,q) in enumerate(B) if y!=a and q=='default']
                va=[M[i][j] for j,(y,q) in enumerate(B) if y!=a]
                row.append((pr,100*sum(vd)/len(vd),100*sum(va)/len(va)))
            od=[r[1] for r in row]
            print(f"  {a:8s} "+'  '.join(f"{pr[:3]}:{d_:5.1f}/{a_:5.1f}" for pr,d_,a_ in row)+f"   yayılım(olağan rakip) {max(od)-min(od):5.1f}")
