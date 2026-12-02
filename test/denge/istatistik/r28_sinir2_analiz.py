#!/usr/bin/env python3
"""R28 sınır incelemesi 2: L14 L31 L32 L53 (tohum 995000000 / 996000000). Protokol r28_sinir_analiz.py ile aynı (küme=tohum, bootstrap 4000, rng 20261201).
Kullanım: r28_sinir2_analiz.py HAM_DIZIN ÇIKTI_JSON"""
import json,sys,math,pathlib,collections
import numpy as np
from scipy.stats import norm
HAM=pathlib.Path(sys.argv[1]); OUT=sys.argv[2]
ROOT=pathlib.Path(__file__).resolve().parents[3]
HED=json.loads((ROOT/'test/denge/R28_HEDEFLERI.json').read_text())
HARD=(HED['gates']['hard_pair_score_min_pct'],HED['gates']['hard_pair_score_max_pct'])
BR=(HED['roles']['boran']['score_min'],HED['roles']['boran']['score_max'])
B=4000; RNG_SEED=20261201; OFFS=[995000000,996000000]
HUCRELER=[ # (seviye, tür, ad, band, özgün_N200, ek-bilgi etiketi)
 (14,'uzmanlik','boran',BR,57.9),
 (31,'uzmanlik','boran',BR,46.7),
 (31,'esleme',('agu','boran','standard4'),HARD,77.6),
 (32,'uzmanlik','boran',BR,46.9),
 (53,'uzmanlik','boran',BR,46.0),
 (53,'esleme',('sur','yaran','standard4'),HARD,79.4),
]
# ihlal eden eşlemelerin öbür kademesi (rare7) — yalnız bilgi, karar bandı aynı
EK=[(31,'esleme',('agu','boran','rare7'),HARD),(53,'esleme',('sur','yaran','rare7'),HARD)]
def oku(L,offs):
    rows=[]
    for off in offs:
        d=json.loads((HAM/f'L{L}_off{off}_n1000.json').read_text()); assert d['N']==1000 and d['off']==off
        for r in d['rows']:
            assert r['L']==L; r['k']=(off,r['n']); rows.append(r)
    return rows
def puan(o,t): return 1.0 if o==t else (0.5 if o=='D' else 0.0)
def kume_vek(rows,olcu):
    S=collections.defaultdict(lambda:[0.0,0,0.0,0.0])
    for r in rows:
        for sk,w,d in olcu(r):
            x=S[r['k']]; x[0]+=sk; x[1]+=1; x[2]+=w; x[3]+=d
    return np.array([S[k] for k in sorted(S)])
def ga(v,rng):
    n=len(v); nokta=100*v[:,0].sum()/v[:,1].sum()
    idx=rng.integers(0,n,size=(B,n)); s=v[idx].sum(axis=1); bs=100*s[:,0]/s[:,1]
    lo,hi=np.percentile(bs,[2.5,97.5])
    m=v[:,0].sum()/v[:,1].sum(); u=v[:,0]-m*v[:,1]; se=100*math.sqrt(n*(u**2).sum()/(n-1))/v[:,1].sum()
    return dict(nokta=float(nokta),ga=[float(lo),float(hi)],se_bootstrap=float(bs.std(ddof=1)),se_analitik=se,tohum=n,savas=int(v[:,1].sum()),
                zafer_pct=float(100*v[:,2].sum()/v[:,1].sum()),beraberlik_pct=float(100*v[:,3].sum()/v[:,1].sum()))
def karar(g,band):
    lo,hi=g['ga']
    if lo>=band[0] and hi<=band[1]: return 'gürültü (gerçek değer bantta)'
    if hi<band[0] or lo>band[1]: return 'gerçek mekanik sapma'
    return 'belirsiz'
def olcu_esleme(a,b,st):
    def f(r):
        if (r['a'],r['b'],r['stratum'])!=(a,b,st): return []
        o=r['actual']; return [(puan(o,'a'),1.0 if o=='a' else 0.0,1.0 if o=='D' else 0.0)]
    return f
def olcu_uzman(path):
    def f(r):
        if r['a']==r['b'] or path not in (r['a'],r['b']): return []
        w='a' if r['a']==path else 'b'; o=r['actual']; return [(puan(o,w),1.0 if o==w else 0.0,1.0 if o=='D' else 0.0)]
    return f
def hesapla(L,tur,ad,band,offs,rng):
    rows=oku(L,offs); v=kume_vek(rows,olcu_esleme(*ad) if tur=='esleme' else olcu_uzman(ad))
    g=ga(v,rng); g['band']=list(band); g['karar']=karar(g,band); g['offs']=offs
    s=g['se_bootstrap']; g['yaklasik_p_gercek_bant_disi']=float(norm.cdf((band[0]-g['nokta'])/s)+norm.sf((band[1]-g['nokta'])/s))
    sinir=band[1] if g['nokta']>(band[0]+band[1])/2 else band[0]
    d=g['nokta']-sinir; g['sinir']=sinir; g['sapma_nokta_eksi_sinir']=float(d); g['sapma_ga']=[float(g['ga'][0]-sinir),float(g['ga'][1]-sinir)]
    return g
def main():
    rng=np.random.default_rng(RNG_SEED); out={'bootstrap':B,'rng_seed':RNG_SEED,'tohum_off':OFFS,'hucreler':{},'ek_rare7':{}}
    for L,tur,ad,band,orj in HUCRELER:
        if not (HAM/f'L{L}_off{OFFS[0]}_n1000.json').exists(): print('YOK L',L); continue
        key=f'L{L} '+('|'.join(ad) if tur=='esleme' else ad+' (uzmanlık)')
        h1=hesapla(L,tur,ad,band,OFFS[:1],rng); h1['orijinal_n200']=orj; ent={'faz1_N1000':h1}
        print(key,'N1000',round(h1['nokta'],2),[round(x,2) for x in h1['ga']],h1['karar'])
        son=h1
        if h1['karar']=='belirsiz' and (HAM/f'L{L}_off{OFFS[1]}_n1000.json').exists():
            h2=hesapla(L,tur,ad,band,OFFS,rng); ent['faz2_N2000']=h2; son=h2
            print(key,'N2000',round(h2['nokta'],2),[round(x,2) for x in h2['ga']],h2['karar'])
        ent['son_karar']=son['karar']+('' if son is h1 else ' (N=2000)') if son['karar']!='belirsiz' or son is h1 else 'belirsiz (N=2000)'
        out['hucreler'][key]=ent
    # rare7 karşılığı: ilgili seviyenin elde bulunan tüm fazlarıyla (karardaki N ile aynı)
    for L,tur,ad,band in EK:
        key=f'L{L} '+'|'.join(ad); pk=f'L{L} '+'|'.join(HUCRELER[[i for i,x in enumerate(HUCRELER) if x[0]==L and x[1]=='esleme'][0]][2])
        if pk not in out['hucreler']: continue
        e={'faz1_N1000':hesapla(L,tur,ad,band,OFFS[:1],rng)}
        if 'faz2_N2000' in out['hucreler'][pk]: e['faz2_N2000']=hesapla(L,tur,ad,band,OFFS,rng)
        out['ek_rare7'][key]=e
        for k,x in e.items(): print(key,k,round(x['nokta'],2),[round(y,2) for y in x['ga']],x['karar'])
    S={}
    for L,tur,ad,band,_ in HUCRELER+[(a,b,c,d,None) for a,b,c,d in EK]:
        for off in OFFS:
            f=HAM/f'L{L}_off{off}_n1000.json'
            if not f.exists(): continue
            c=collections.Counter()
            for r in oku(L,[off]):
                if tur=='esleme':
                    if (r['a'],r['b'],r['stratum'])==ad: c[{'a':'a_zafer','b':'b_zafer','D':'beraberlik'}[r['actual']]]+=1
                elif r['a']!=r['b'] and ad in (r['a'],r['b']):
                    w='a' if r['a']==ad else 'b'; c['zafer' if r['actual']==w else 'beraberlik' if r['actual']=='D' else 'yenilgi']+=1
            S[f'L{L} {ad if tur=="uzmanlik" else "|".join(ad)} off{off}']=dict(c)
    out['sayimlar']=S
    pathlib.Path(OUT).write_text(json.dumps(out,ensure_ascii=False,indent=1))
main()
