#!/usr/bin/env python3
"""TURNUVA=1 matrisinden kalan uçlar: %25–75 dışındaki kurulum eşleşmeleri ve kaba kök sınıfı.
Sınıf kuralı (ölçüme dayalı, kaba): kurulumun bütün rakiplere ortalaması < %35 → 'işlevsiz kurulum' (uç onun zayıflığından);
kurulumun olağan rakiplere ortalaması, kendi uzmanlığının olağan kurulumundan ≥ 10 puan yüksek → 'baskın kurulum';
ikisi de değilse → 'karşıtlık' (uzmanlık/profil eşleşmesine özgü; sağlıklı sayılır, ayrıca listelenir).
Kullanım: python3 -I tools/denge/kok_uclar.py TURNUVA.json [--json cikti.json]"""
import json,sys,collections
args=sys.argv[1:]; jout=None
if '--json' in args: i=args.index('--json'); jout=args[i+1]; args=args[:i]+args[i+2:]
res={}
for f in args:
    d=json.load(open(f)); B=d['builds']
    for L,M in d['matrix'].items():
        n=len(B); name=lambda i:f"{B[i][0]}:{B[i][1][:3]}"
        avg_all=[100*sum(M[i][j] for j in range(n) if B[j][0]!=B[i][0])/sum(1 for j in range(n) if B[j][0]!=B[i][0]) for i in range(n)]
        avg_def=[100*sum(M[i][j] for j in range(n) if B[j][0]!=B[i][0] and B[j][1]=='default')/7 for i in range(n)]
        base={B[i][0]:avg_def[i] for i in range(n) if B[i][1]=='default'}
        sinif={}
        for i in range(n):
            if avg_all[i]<35: sinif[i]='işlevsiz'
            elif avg_def[i]-base[B[i][0]]>=10: sinif[i]='baskın'
            else: sinif[i]='olağan'
        uc=[]
        for i in range(n):
            for j in range(i+1,n):
                if B[i][0]==B[j][0] or M[i][j] is None: continue
                v=100*M[i][j]
                if 25<=v<=75: continue
                w,l=(i,j) if v>75 else (j,i); vv=max(v,100-v)
                k='işlevsiz kurulum' if sinif[l]=='işlevsiz' else 'baskın kurulum' if sinif[w]=='baskın' else 'karşıtlık'
                uc.append((k,name(w),name(l),round(vv,1)))
        c=collections.Counter(x[0] for x in uc)
        print(f"== {f.split('/')[-1]} L{L}: uç {len(uc)} → {dict(c)}")
        print('   işlevsiz: '+' '.join(name(i)+f'({avg_all[i]:.0f})' for i in range(n) if sinif[i]=='işlevsiz'))
        print('   baskın: '+' '.join(name(i)+f'(+{avg_def[i]-base[B[i][0]]:.0f})' for i in range(n) if sinif[i]=='baskın'))
        for k,w,l,v in sorted(uc):
            if k=='karşıtlık': print(f'   karşıtlık {w} > {l} {v}')
        res[f"{f.split('/')[-1]}:L{L}"]={'sayim':dict(c),'islevsiz':[name(i) for i in range(n) if sinif[i]=='işlevsiz'],'baskin':[name(i) for i in range(n) if sinif[i]=='baskın'],'uclar':uc}
if jout: json.dump(res,open(jout,'w'),ensure_ascii=False,indent=0)
