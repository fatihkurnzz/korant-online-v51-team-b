#!/usr/bin/env python3
"""OLCUM=1 (R29) ya da r28_actual.mjs çıktılarından kısa özet: uzmanlık skorları, uzmanlık aralığı ihlali (R28 roles), sert/tercih
eşleşme ihlali (katman başına), beraberlik ve (OLCUM ise) seçimler + kurulum baskınlığı (seçili − en zayıf profil).
Kullanım: python3 -I tools/denge/kok_r29_ozet.py R28_HEDEFLERI.json dosya... [--json cikti.json]"""
import json,sys,collections
args=sys.argv[1:]; jout=None
if '--json' in args: i=args.index('--json'); jout=args[i+1]; args=args[:i]+args[i+2:]
H=json.load(open(args[0])); R=H['roles']; G=H['gates']; out={}
for f in args[1:]:
    d=json.load(open(f)); rows=d['rows']
    for L in sorted({r['L'] for r in rows}):
        rl=[r for r in rows if r['L']==L]
        sp=collections.defaultdict(lambda:[0.0,0]); pr=collections.defaultdict(lambda:[0.0,0]); dr=0
        for r in rl:
            a,b,o=r['a'],r['b'],r['actual']; v=1.0 if o=='a' else 0.5 if o=='D' else 0.0
            dr+=o=='D'
            if a==b: continue
            sp[a][0]+=v; sp[a][1]+=1; sp[b][0]+=1-v; sp[b][1]+=1
            k=(a,b,r['stratum']); pr[k][0]+=v; pr[k][1]+=1
        S={a:round(100*x/n,1) for a,(x,n) in sp.items()}
        aralik=[a for a,s in S.items() if not (R[a]['score_min']<=s<=R[a]['score_max'])]
        P={f"{a}-{b}/{st[:4]}":round(100*x/n,1) for (a,b,st),(x,n) in pr.items()}
        sert=sorted(k for k,v in P.items() if not (G['hard_pair_score_min_pct']<=v<=G['hard_pair_score_max_pct']))
        tercih=[k for k,v in P.items() if not (G['preferred_pair_score_min_pct']<=v<=G['preferred_pair_score_max_pct'])]
        o={'savas':len(rl),'beraberlik':round(100*dr/len(rl),2),'uzmanlik':S,'aralik_disi':aralik,'sert':len(sert),'sert_liste':{k:P[k] for k in sert},'tercih':len(tercih),'rmse_merkez':round((sum((S[a]-R[a]['center'])**2 for a in S)/len(S))**.5,2)}
        if 'secimler' in d:
            o['secim']=d['secimler'][str(L)]; b=d['baskinlik'][str(L)]
            o['baskinlik']={a:round(max(v.values())-min(v.values()),1) for a,v in b.items()}; o['baskinlik_ort']=round(sum(o['baskinlik'].values())/8,1)
        out[f"{f.split('/')[-1]}:L{L}"]=o
        print(f"{f.split('/')[-1]} L{L}: savaş {o['savas']} ber %{o['beraberlik']} rmse {o['rmse_merkez']} aralık-dışı {len(aralik)} {aralik} sert {o['sert']} tercih {o['tercih']}"+(f" baskınlık-ort {o['baskinlik_ort']}" if 'baskinlik' in o else ''))
        print('   '+'  '.join(f"{a}:{s}" for a,s in S.items())+(('   seçim '+' '.join(f"{a}:{v[:3]}" for a,v in o['secim'].items())) if 'secim' in o else ''))
        if 'baskinlik' in o: print('   baskınlık '+' '.join(f"{a}:{v}" for a,v in o['baskinlik'].items()))
        if sert: print('   sert: '+' '.join(f"{k}={P[k]}" for k in sert))
if jout: json.dump(out,open(jout,'w'),ensure_ascii=False,indent=0)
