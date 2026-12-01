#!/usr/bin/env python3
"""(a)/(b)/(c)/(d) OLCUM (R29) karşılaştırma tablosu (markdown). Kullanım:
python3 -I tools/denge/kok_karsilastir.py R28_HEDEFLERI.json DIZIN durum1,durum2,... seviye1,seviye2,...  (dosya: DIZIN/olcum_<durum>_L<seviye>.json)"""
import json,sys,os
H=json.load(open(sys.argv[1])); R=H['roles']; G=H['gates']; D=sys.argv[2]; ST=sys.argv[3].split(','); LV=sys.argv[4].split(',')
P=list(R)
def ozet(f,L):
    d=json.load(open(f)); rows=[r for r in d['rows'] if r['L']==int(L)]
    sp={a:[0,0] for a in P}; pr={}
    for r in rows:
        a,b,o=r['a'],r['b'],r['actual']; v=1 if o=='a' else .5 if o=='D' else 0
        if a==b: continue
        sp[a][0]+=v; sp[a][1]+=1; sp[b][0]+=1-v; sp[b][1]+=1
        k=(a,b,r['stratum']); pr.setdefault(k,[0,0]); pr[k][0]+=v; pr[k][1]+=1
    S={a:100*x/n for a,(x,n) in sp.items()}
    pv=[100*x/n for x,n in pr.values()]
    bask=d['baskinlik'][str(L)]; sec=d['secimler'][str(L)]
    yay=sum(max(v.values())-min(v.values()) for v in bask.values())/8
    ust=sum(bask[a][sec[a]]-bask[a]['default'] for a in P)/8
    return dict(S=S,rmse=(sum((S[a]-R[a]['center'])**2 for a in P)/8)**.5,ar=sum(not(R[a]['score_min']<=S[a]<=R[a]['score_max']) for a in P),
        sert=sum(not(G['hard_pair_score_min_pct']<=v<=G['hard_pair_score_max_pct']) for v in pv),tercih=sum(not(G['preferred_pair_score_min_pct']<=v<=G['preferred_pair_score_max_pct']) for v in pv),
        ber=100*sum(r['actual']=='D' for r in rows)/len(rows),yay=yay,ust=ust,sec=sec,n=len(rows))
print('| Sv | durum | savaş | rmse (merkez) | uzmanlık aralığı dışı /8 | sert ihlal /56 | tercih ihlal /56 | yayılım (en iyi − en zayıf profil, ort.) | seçili − olağan (ort.) | '+' | '.join(P)+' |')
print('|'+'---|'*(10+len(P)))
for L in LV:
    for s in ST:
        f=os.path.join(D,f'olcum_{s}_L{L}.json')
        if not os.path.exists(f): print(f'| {L} | {s} | — |'); continue
        o=ozet(f,L)
        print(f"| {L} | {s} | {o['n']} | {o['rmse']:.2f} | {o['ar']} | {o['sert']} | {o['tercih']} | {o['yay']:.1f} | {o['ust']:.1f} | "+' | '.join(f"{o['S'][a]:.1f}{'!' if not(R[a]['score_min']<=o['S'][a]<=R[a]['score_max']) else ''} ({o['sec'][a][:3]})" for a in P)+' |')
