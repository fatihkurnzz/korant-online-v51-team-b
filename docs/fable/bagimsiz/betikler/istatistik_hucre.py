#!/usr/bin/env python3
"""Madde 2: R28 ihlal hücreleri için docs/fable/istatistik/R28_SINIR_INCELEMESI.md protokolü (tohum-kümelemeli %95 küme bootstrap,
4000 yineleme, rng tohumu 20261201; karar: gürültü / gerçek sapma / belirsiz). Tanımlar özgün r28_ozet.py ile aynı (skor=100*(w+.5d)/n).
kullanım: istatistik_hucre.py HAM_DIZIN HEDEFLER.json HUCRELER.json CIKTI.json
HUCRELER.json: [{"L":61,"tur":"esleme","ad":["sur","yaran","rare7"],"orijinal":23.6,"faz1_off":995000000,"faz2_off":996000000}, {"L":..,"tur":"uzmanlik","ad":"sur",...}]
Dosya adı: HAM/L<L>_off<OFF>_n1000.json (r28_actual.mjs çıktısı, N=1000)."""
import json,sys,math,pathlib,collections
import numpy as np
HAM=pathlib.Path(sys.argv[1]); R=json.load(open(sys.argv[2])); H=json.load(open(sys.argv[3])); OUT=sys.argv[4]
HARD=(R['gates']['hard_pair_score_min_pct'],R['gates']['hard_pair_score_max_pct']); B=4000; rng=np.random.default_rng(20261201)
def oku(L,off):
    d=json.load(open(HAM/f'L{L}_off{off}_n1000.json')); assert d['N']==1000 and d['off']==off
    for r in d['rows']: r['k']=(off,r['n'])
    return d['rows']
def p(o,t): return 1.0 if o==t else (.5 if o=='D' else 0.0)
def vek(rows,tur,ad):
    S=collections.defaultdict(lambda:[0.,0,0.,0.])
    for r in rows:
        if tur=='esleme':
            if (r['a'],r['b'],r['stratum'])!=tuple(ad): continue
            s,w,d=p(r['actual'],'a'),float(r['actual']=='a'),float(r['actual']=='D')
        else:
            if r['a']==r['b'] or ad not in (r['a'],r['b']): continue
            t='a' if r['a']==ad else 'b'; s,w,d=p(r['actual'],t),float(r['actual']==t),float(r['actual']=='D')
        x=S[r['k']]; x[0]+=s;x[1]+=1;x[2]+=w;x[3]+=d
    return np.array([S[k] for k in sorted(S)])
def ga(v):
    n=len(v); nokta=100*v[:,0].sum()/v[:,1].sum(); idx=rng.integers(0,n,size=(B,n)); s=v[idx].sum(axis=1); bs=100*s[:,0]/s[:,1]
    lo,hi=np.percentile(bs,[2.5,97.5]); m=v[:,0].sum()/v[:,1].sum(); u=v[:,0]-m*v[:,1]; se=100*math.sqrt(n*(u**2).sum()/(n-1))/v[:,1].sum()
    return dict(nokta=float(nokta),ga=[float(lo),float(hi)],se_bootstrap=float(bs.std(ddof=1)),se_analitik=float(se),tohum=n,savas=int(v[:,1].sum()),zafer_pct=float(100*v[:,2].sum()/v[:,1].sum()),beraberlik_pct=float(100*v[:,3].sum()/v[:,1].sum()))
def karar(g,band):
    lo,hi=g['ga']
    if lo>=band[0] and hi<=band[1]: return 'gürültü (gerçek değer bantta)'
    if hi<band[0] or lo>band[1]: return 'gerçek mekanik sapma'
    return 'belirsiz'
out={'bootstrap':B,'rng_seed':20261201,'hucreler':[]}
for h in H:
    band=HARD if h['tur']=='esleme' else (R['roles'][h['ad']]['score_min'],R['roles'][h['ad']]['score_max'])
    rows=oku(h['L'],h['faz1_off']); g1=ga(vek(rows,h['tur'],h['ad'])); g1['band']=list(band); g1['karar']=karar(g1,band)
    c={'L':h['L'],'tur':h['tur'],'ad':h['ad'],'orijinal_n200':h.get('orijinal'),'faz1_N1000':g1}
    if g1['karar']=='belirsiz' and h.get('faz2_off') and (HAM/f"L{h['L']}_off{h['faz2_off']}_n1000.json").exists():
        rows2=rows+oku(h['L'],h['faz2_off']); g2=ga(vek(rows2,h['tur'],h['ad'])); g2['band']=list(band); g2['karar']=karar(g2,band); c['faz2_N2000']=g2
    out['hucreler'].append(c)
    f=c.get('faz2_N2000',g1); print(h['L'],h['tur'],h['ad'],'orijinal',h.get('orijinal'),'->',round(g1['nokta'],2),[round(x,2) for x in g1['ga']],g1['karar'],('| N2000 '+str(round(f['nokta'],2))+' '+str([round(x,2) for x in f['ga']])+' '+f['karar']) if 'faz2_N2000' in c else '')
json.dump(out,open(OUT,'w'),ensure_ascii=False,indent=1)
