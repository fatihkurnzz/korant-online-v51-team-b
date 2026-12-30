# kars.py: takvim adaylarını kilitsiz oyunla karşılaştırır.
import json,glob,os,statistics as st,collections,sys
U='agu alaz boran bozan nisanci otaci sur yaran'.split()
def oku(f): return [json.loads(s) for s in open(f)]
def ilk(g,sv): return next((x['gun'] for x in g if x['sv']>=sv),None)
def satir(ad,yol,tek=None):
    A=[]; 
    for u in U:
        f=f'{yol}/{u}-1.gun.jsonl'
        if not os.path.exists(f) or not (os.path.exists(f'{yol}/{u}-1.bitti') or 'eski' in yol): continue
        g=oku(f); r={k:ilk(g,k) for k in(30,40,50,55,60,65)}
        son=r[65] or 99
        yb=0; onceki='1-0'
        for x in g:
            if x['gun']<=son and x['sinir']!=onceki: yb+=1
            onceki=x['sinir']
        r['yeni']=yb; r['saat']=round(sum(x['dk'] for x in g if x['gun']<son)/60,1); r['son']=g[-1]['gun']
        yen=0
        for t in ('ret','olay'):
            pass
        A.append((u,r))
    if not A: return
    ort=lambda k:round(st.mean([a[1][k] for a in A if a[1][k]]),1)
    print(f"{ad:10} n={len(A)} Sv30 {ort(30)} Sv40 {ort(40)} Sv50 {ort(50)} Sv55 {ort(55)} Sv60 {ort(60)} Sv65 {ort(65)} | yeni bölüm açılan gün {ort('yeni')} | saat {ort('saat')} | 65 günleri "+' '.join(f"{a[0][:3]}{a[1][65]}" for a in A))
G='/dev/shm/k/oy_b/k'
for kol in('birik','iki','bir'):
    print('##',kol); satir('kilitsiz',f'/dev/shm/k/eski/{kol}')
    for t in 'ABC': satir(t,f'{G}/{t}-{kol}')
