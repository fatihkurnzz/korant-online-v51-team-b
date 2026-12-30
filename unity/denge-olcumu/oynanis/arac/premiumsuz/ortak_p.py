# Premium'suz oyuncu testi: kollar. yog = önceki koşunun 32 karakteri (günde 4 giriş, süre sınırsız)
import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/kesif8')
from ortak_k8 import *
KOL=[('yog','birik'),('iki','iki'),('bir','bir'),('prem4','prem4'),('prem1','prem1')]
def al():
    R={}
    for a,k in KOL:
        try: R[a]=[r for r in okuk(k,YENI) if r['gun'] and r['gun'][-1]['sinir']=='bitti' and r['gun'][-1]['sv']>=65]
        except Exception as e: print('YOK',a,e); R[a]=[]
    return R
def gunS(r,k): return next(d['gun'] for d in r['gun'] if d['sv']>=k)
def kbit(r,h): return next((d['gun'] for d in r['gun'] if d['gun65'] and (d['sinir']=='bitti' or (h=='C' and d['sinir'][0]=='Y'))),None)
def dkort(r,a=1,b=99): v=[d['dk'] for d in r['gun'] if a<=d['sv0']<b]; return mn(v)
KY=[('Seri savaş (geçilmiş bölümleri tekrar)',['seri','tekrar']),('Günlük bosslar',['gunluk-boss']),('Mühür',['muhur']),('Avcı Seferi',['avci','avci.pick']),('Ocak zindanı',['ocak']),('Yeni bölümler ve bossları',['sinir-mob','sinir-gate','sinir-boss']),('Keşif',['kesif.claim'])]
def pay(R,a,b,i=2):  # Sv a..b arası kazancın kaynağa göre payı (i=2 deneyim, 0 akçe, 3 yakut)
    t=collections.Counter()
    for r in R:
        A=[d for d in r['gun'] if d['sv']<a]; A=A[-1]['df'] if A else {}; B=next(d for d in r['gun'] if d['sv']>=b)['df']
        for k,v in B.items(): t[k]+=v[i]-A.get(k,[0]*4)[i]
    return t
