#!/usr/bin/env python3
"""R28 sınır hücreleri: tohum-kümelemeli GA (küme bootstrap) + karar kuralı + çoklu karşılaştırma bağlamı.
Kullanım:
  r28_sinir_analiz.py HAM_DIZIN ÇIKTI_JSON [--faz2]
Tanımlar r28_ozet.py ile aynıdır (skor = 100*(zafer+0.5*beraberlik)/savaş; uzmanlık = a!=b savaşlarında her iki yol için).
Küme = tohum n (aynı tohumun 4 savaşı: taraf x halk; uzmanlıkta 56 savaş). Bootstrap: tohumlar yerine koyarak, 4000 yineleme, rng tohumu sabit.
"""
import json,sys,math,pathlib,collections
import numpy as np
from scipy.stats import norm
HAM=pathlib.Path(sys.argv[1]); OUT=sys.argv[2]; FAZ2='--faz2' in sys.argv
DIR=pathlib.Path(__file__).resolve().parent; ROOT=DIR.parents[2]
HED=json.loads((ROOT/'test/denge/R28_HEDEFLERI.json').read_text())
HARD=(HED['gates']['hard_pair_score_min_pct'],HED['gates']['hard_pair_score_max_pct'])
B=4000; RNG_SEED=20261201
HUCRELER=[ # (seviye, tür, ad, band)
 (27,'esleme',('agu','boran','standard4'),HARD),
 (45,'uzmanlik','nisanci',(HED['roles']['nisanci']['score_min'],HED['roles']['nisanci']['score_max'])),
 (54,'esleme',('otaci','boran','rare7'),HARD),
 (57,'esleme',('bozan','boran','rare7'),HARD),
]
ORIJINAL={27:76.0,45:46.0,54:23.8,57:24.6}  # özgün R28 (N=200) gözlenen değerler

def oku(L,offs):
    """satırları (dosya_etiketi,n) kümesine göre döndür"""
    rows=[]
    for off in offs:
        f=HAM/f'L{L}_off{off}_n1000.json'
        d=json.loads(f.read_text()); assert d['N']==1000 and d['off']==off
        for r in d['rows']:
            assert r['L']==L; r['k']=(off,r['n']); rows.append(r)
    return rows
def puan(o,taraf): return 1.0 if o==taraf else (0.5 if o=='D' else 0.0)
def kume_vek(rows,olcu):
    """olcu(r)-> list[(deger)] ; döndürür tohum başına (toplam, sayı)"""
    S=collections.defaultdict(lambda:[0.0,0,0.0,0.0]) # toplam skor, sayı, zafer, beraberlik
    for r in rows:
        for sk,w,d in olcu(r):
            x=S[r['k']]; x[0]+=sk; x[1]+=1; x[2]+=w; x[3]+=d
    ks=sorted(S); return np.array([S[k] for k in ks])
def ga(v,rng):
    """v: tohum x [skor_toplam,sayı,zafer,ber]; oran tahmincisi (küme bootstrap), tohum başı sayı sabit olsa da genel oran"""
    n=len(v); nokta=100*v[:,0].sum()/v[:,1].sum()
    idx=rng.integers(0,n,size=(B,n)); s=v[idx].sum(axis=1); bs=100*s[:,0]/s[:,1]
    lo,hi=np.percentile(bs,[2.5,97.5])
    # analitik küme-dayanıklı SE (kontrol)
    m=v[:,0].sum()/v[:,1].sum(); u=v[:,0]-m*v[:,1]; se=100*math.sqrt(n*(u**2).sum()/(n-1))/v[:,1].sum()
    # saf binom SE (bağımsız savaş varsayımı) — tasarım etkisi için
    p=m; nb=v[:,1].sum(); sb=100*math.sqrt(max(p*(1-p),1e-9)/nb)  # beraberlik küçük; kaba
    return dict(nokta=nokta,ga=[float(lo),float(hi)],se_bootstrap=float(bs.std(ddof=1)),se_analitik=se,se_binom_saf=sb,tasarim_etkisi=(se/sb)**2,
                tohum=n,savas=int(v[:,1].sum()),zafer_pct=100*v[:,2].sum()/v[:,1].sum(),beraberlik_pct=100*v[:,3].sum()/v[:,1].sum())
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
def hucre_hesapla(L,tur,ad,band,offs,rng):
    rows=oku(L,offs); olcu=olcu_esleme(*ad) if tur=='esleme' else olcu_uzman(ad)
    v=kume_vek(rows,olcu); g=ga(v,rng); g['band']=list(band); g['karar']=karar(g,band); g['yaklasik_p_gercek_bant_disi']=float(norm.cdf((band[0]-g['nokta'])/g['se_bootstrap'])+norm.sf((band[1]-g['nokta'])/g['se_bootstrap']));  g['offs']=offs
    g['tohum_baslangic_off']=offs; return g
def tasarim_etkisi_tum(L,offs,rng):
    """ölçülen seviyedeki 56 eşleme + 8 uzmanlık hücresi için tasarım etkisi (çoklu karşılaştırma notu için)"""
    rows=oku(L,offs); keys=sorted({(r['a'],r['b'],r['stratum']) for r in rows if r['a']!=r['b']}); paths=sorted({r['a'] for r in rows}|{r['b'] for r in rows})
    de_p=[]; se_p=[]
    for k in keys:
        v=kume_vek(rows,olcu_esleme(*k)); m=v[:,0].sum()/v[:,1].sum(); n=len(v); u=v[:,0]-m*v[:,1]
        se=100*math.sqrt(n*(u**2).sum()/(n-1))/v[:,1].sum(); sb=100*math.sqrt(max(m*(1-m),1e-9)/v[:,1].sum()); de_p.append((se/sb)**2); se_p.append(se)
    de_s=[]; se_s=[]
    for p in paths:
        v=kume_vek(rows,olcu_uzman(p)); m=v[:,0].sum()/v[:,1].sum(); n=len(v); u=v[:,0]-m*v[:,1]
        se=100*math.sqrt(n*(u**2).sum()/(n-1))/v[:,1].sum(); sb=100*math.sqrt(max(m*(1-m),1e-9)/v[:,1].sum()); de_s.append((se/sb)**2); se_s.append(se)
    return dict(esleme_deff=de_p,uzman_deff=de_s)
def cok_karsilastirma(deff_p,deff_s):
    """NIHAI_R28_HAM_OZET.json (N=200 tohum, hücre başına 800 savaş) üzerinden"""
    d=json.loads((ROOT/'docs/fable/denge/NIHAI_R28_HAM_OZET.json').read_text())['seviyeler']
    pairs=[];spec=[]
    for L,cells in d.items():
        sp=collections.defaultdict(lambda:[0.0,0])
        for k,(w,dr,n) in cells.items():
            a,b,st=k.split('|'); sc=100*(w+.5*dr)/n; pairs.append((int(L),k,sc,n))
            sp[a][0]+=w+.5*dr; sp[a][1]+=n; sp[b][0]+=(n-w-dr)+.5*dr; sp[b][1]+=n
        for s,(x,n) in sp.items(): spec.append((int(L),s,100*x/n,n))
    assert len(pairs)==3024 and len(spec)==432
    N_DEFF_P=float(np.median(deff_p)); N_DEFF_S=float(np.median(deff_s))
    def se_pair(sc,n): p=sc/100; return 100*math.sqrt(max(p*(1-p),1e-4)/n*N_DEFF_P)
    def se_spec(sc,n): p=sc/100; return 100*math.sqrt(max(p*(1-p),1e-4)/n*N_DEFF_S)
    res={'deff_esleme_medyan':N_DEFF_P,'deff_uzman_medyan':N_DEFF_S,'kapi_sayisi':len(pairs)+len(spec)}
    def blok(hucreler,band_fn,se_fn,ad):
        dist=np.array([min(sc-lo,hi-sc) for (_,_,sc,_),(lo,hi) in [(h,band_fn(h)) for h in hucreler]])
        ses=np.array([se_fn(h[2],h[3]) for h in hucreler])
        gozlenen_ihlal=int((dist<0).sum())
        # plug-in: gözlenen değeri gerçek değer say; N=200'de beklenen ihlal olasılığı
        pv=norm.cdf(-dist/ses); ice=dist>=0
        tablo=[]
        for dd in (0,1,2,3,4,5):
            sel=ice&(dist<dd+1)&(dist>=dd) if dd<5 else ice&(dist>=5)&(dist<7)
            tablo.append(dict(d_aralik=f'[{dd},{dd+1})' if dd<5 else '[5,7)',hucre=int(sel.sum()),p_ihlal_orta=float(norm.cdf(-(dd+.5)/np.median(ses))),beklenen=float(pv[sel].sum())))
        return dict(ad=ad,hucre=len(hucreler),gozlenen_ihlal=gozlenen_ihlal,medyan_se=float(np.median(ses)),
            beklenen_ihlal_plugin_ici_hucreler=float(pv[ice].sum()),
            ici_hucre_sayisi_d_lt_1=int((ice&(dist<1)).sum()),ici_d_lt_2=int((ice&(dist<2)).sum()),ici_d_lt_3=int((ice&(dist<3)).sum()),ici_d_lt_5=int((ice&(dist<5)).sum()),
            tablo=tablo, ihlal_hucreler=[(h[0],h[1],round(h[2],1)) for h,dd in zip(hucreler,dist) if dd<0])
    res['esleme_sert']=blok(pairs,lambda h:HARD,se_pair,'eşleme sert kapı 25-75 (3024)')
    res['uzman_skor']=blok(spec,lambda h:(HED['roles'][h[1]]['score_min'],HED['roles'][h[1]]['score_max']),se_spec,'uzmanlık skor bandı (432)')
    # d başına (gerçek değer sınırdan d içeride) tek hücre ihlal olasılığı
    res['p_ihlal_d']={'esleme':{str(dd):float(norm.cdf(-dd/np.median([se_pair(s,n) for _,_,s,n in pairs if 20<s<30 or 70<s<80]))) for dd in (0,.5,1,2,3,4,5)},
                      'uzman':{str(dd):float(norm.cdf(-dd/np.median([se_spec(s,n) for _,_,s,n in spec]))) for dd in (0,.25,.5,1,1.5,2)}}
    res['esleme_sinir_yakini_se']=float(np.median([se_pair(s,n) for _,_,s,n in pairs if 20<s<30 or 70<s<80]))
    return res

def main():
    rng=np.random.default_rng(RNG_SEED); out={'bootstrap':B,'rng_seed':RNG_SEED,'hucreler':{}}
    offs1=[991000000]; offs2=[991000000,992000000]
    deffp=[];deffs=[]
    for L,tur,ad,band in HUCRELER:
        ad_s='|'.join(ad) if tur=='esleme' else ad+' (uzmanlık)'
        key=f'L{L} {ad_s}'
        f1=HAM/f'L{L}_off991000000_n1000.json'
        if not f1.exists(): print('YOK',f1); continue
        h1=hucre_hesapla(L,tur,ad,band,offs1,rng); h1['orijinal_n200']=ORIJINAL[L]; out['hucreler'][key]={'faz1_N1000':h1}
        print(key,'N1000',round(h1['nokta'],2),[round(x,2) for x in h1['ga']],h1['karar'])
        if h1['karar']=='belirsiz':
            f2=HAM/f'L{L}_off992000000_n1000.json'
            if f2.exists():
                h2=hucre_hesapla(L,tur,ad,band,offs2,rng); out['hucreler'][key]['faz2_N2000']=h2
                print(key,'N2000',round(h2['nokta'],2),[round(x,2) for x in h2['ga']],h2['karar'])
        t=tasarim_etkisi_tum(L,offs1,rng); deffp+=t['esleme_deff']; deffs+=t['uzman_deff']
    if deffp:
        out['tasarim_etkisi']={'esleme_medyan':float(np.median(deffp)),'esleme_aralik':[float(min(deffp)),float(max(deffp))],'uzman_medyan':float(np.median(deffs)),'uzman_aralik':[float(min(deffs)),float(max(deffs))],'olculen_hucre':[len(deffp),len(deffs)]}
        out['coklu_karsilastirma']=cok_karsilastirma(deffp,deffs)
    S={}
    for L,tur,ad,band in HUCRELER:
        for off in (991000000,992000000):
            f=HAM/f'L{L}_off{off}_n1000.json'
            if not f.exists(): continue
            c=collections.Counter()
            for r in oku(L,[off]):
                if tur=='esleme':
                    if (r['a'],r['b'],r['stratum'])==ad: c[{'a':'a_zafer','b':'b_zafer','D':'beraberlik'}[r['actual']]]+=1
                elif r['a']!=r['b'] and ad in (r['a'],r['b']):
                    w='a' if r['a']==ad else 'b'; c['zafer' if r['actual']==w else 'beraberlik' if r['actual']=='D' else 'yenilgi']+=1
            S[f'L{L} off{off}']=dict(c)
    out['sayimlar']=S
    pathlib.Path(OUT).write_text(json.dumps(out,ensure_ascii=False,indent=1))
main()
