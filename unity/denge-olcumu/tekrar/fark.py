# eski ölçümle yeni ölçümü kutu kutu karşılaştırır; şans payını hesaplar
import yeni,yeni_b,math,sys
from ortak import *
def kars(E,N,ad):
    L=[]
    for k,(v,n) in N.items():
        if k not in E or E[k][0] is None or v is None or not n or not E[k][1]: continue
        e,m=E[k]; p=(e*m+v*n)/(m+n); s=math.sqrt(max(p*(1-p),.0025)*(1/m+1/n)); L.append(((v-e)/s,v-e,e,v,m,n,k))
    if not L: return
    L.sort(key=lambda t:-abs(t[0])); z=[t[0] for t in L]
    print(f'{ad:12} kutu {len(L):4}  ort. mutlak fark {100*ort(abs(t[1]) for t in L):4.1f} puan  ort. yön {100*ort(t[1] for t in L):+5.1f}  |z|>2: {100*ort(abs(t)>2 for t in z):.0f}%  |z|>3: {sum(abs(t)>3 for t in z)}  en büyük:',' ; '.join(f"{t[6]} {y100(t[2])}→{y100(t[3])} (z{t[0]:.1f}, n{t[5]})" for t in L[:5]))
if __name__=='__main__':
    _,Ea=yeni.tablolar(True); _,Na=yeni.tablolar(); print('=== A (aynı kurallar, yeni tohum: fark yalnız şans olmalı)')
    for k in Na:
        if k[0]!='_' and k in Ea and Na[k]: kars(Ea[k],Na[k],k)
    if len(sys.argv)>1:
        _,Eb=yeni_b.tablolar(True); _,Nb=yeni_b.tablolar(); print('=== B (kurallar değişti: fark gerçek olabilir)')
        for k in Nb:
            if k[0]!='_' and k in Eb and Nb[k]: kars(Eb[k],Nb[k],k)
