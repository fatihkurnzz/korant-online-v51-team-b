# sınıf sınıf döküm: karakter başına savaş istatistiği, en çok kullanılan yetenekler, en iyi/en kötü eşler
import json,glob,collections,sys
import numpy as np
import dort
from dort import K
YJ={y['kimlik']:y['ad'] for y in json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/yetenekler.json'))}
def ist(kls,on):
    D=collections.defaultdict(lambda:np.zeros(8))
    for f in glob.glob(kls+'/**/ist_*.json',recursive=True):
        for k,v in json.load(open(f)).items():
            m,b,sv,y=k.split('|')
            if m==on: D[y]+=v; D[y,b]+=v; D[y,int(sv)]+=v
    return {k:dict(n=int(v[0]),hasar=v[1]/v[0],anit=v[2]/v[0],sifa=v[3]/v[0],oldurme=v[4]/v[0],olum=v[5]/v[0],tur=v[6]/v[0],diriltme=v[7]/v[0]) for k,v in D.items()}
def kul(kls,kip):
    C=collections.defaultdict(collections.Counter); A=collections.Counter(); T=collections.Counter()
    for f in glob.glob(kls+f'/**/kul_{kip}_*.json',recursive=True):
        for k,v in json.load(open(f)).items():
            b,sv,y,s=k.split('|'); an=s.endswith('@anit'); s=s.replace('@anit',''); C[y][s]+=v; C[y,int(sv)][s]+=v; T[y]+=v; A[y]+=v*an
    return C,{y:A[y]/T[y] for y in T}
def es(E,y,**kw):
    "y ile aynı takımda oynayan her uzmanlık için takımın payı"
    D=collections.defaultdict(list)
    for e in dort.sec(E,**kw):
        for t,p in((e['t1'],e['p']),(e['t2'],1-e['p'])):
            if y in t:
                r=list(t); r.remove(y)
                for z in set(r): D[z].append(p)
    return sorted(((z,)+dort.pay(v) for z,v in D.items() if len(v)>=12),key=lambda q:-q[1])
def rakip(E,y,**kw):
    "y'nin takımı, rakipte bu uzmanlık varken (kendinde yokken)"
    D=collections.defaultdict(list)
    for e in dort.sec(E,**kw):
        for a,b,p in((e['t1'],e['t2'],e['p']),(e['t2'],e['t1'],1-e['p'])):
            if y in a and y not in b:
                for z in set(b)-set(a): D[z].append(p)
    return sorted(((z,)+dort.pay(v) for z,v in D.items() if len(v)>=12),key=lambda q:-q[1])
if __name__=='__main__':
    kls=sys.argv[1]; E=dort.oku(kls); f=lambda q:f'{q[0]} {100*q[1]:.0f}'
    for kip,on in(('anit','a'),('banner','s')):
        I=ist(kls,on); C,A=kul(kls,kip); print('\n##',kip)
        for y in K:
            if y not in I: continue
            i=I[y]; t=sum(C[y].values()); print(f"{y}: hasar %{100*i['hasar']:.0f} anıt %{100*i['anit']:.0f} şifa %{100*i['sifa']:.0f} öldürme {i['oldurme']:.2f} ölüm {i['olum']:.2f} tur {i['tur']:.0f} diriltme {i['diriltme']:.2f} anıta hamle %{100*A[y]:.0f} |",', '.join(f"{YJ.get(s,s)} {100*n/t:.0f}" for s,n in C[y].most_common(5)))
            q=es(E,y,kip=kip,diz='serbest'); r=rakip(E,y,kip=kip,diz='serbest'); print('   eş:',', '.join(map(f,q)),'| rakip:',', '.join(map(f,r)))
