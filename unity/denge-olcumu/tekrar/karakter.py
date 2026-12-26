# Her sınıfın kaç ayrı karakterle ölçüldüğünü hesaba katan hata payı (tur1/tur2 orta donanım)
from ortak import *
import statistics
def kume(n,tn,nn):
    C=collections.defaultdict(list)
    for sh in range(4):
        for i,l in enumerate(open(f'ham/{tn}_{sh}.jsonl')):
            r=json.loads(l); C[r['y'],n,(i*4+sh)%nn].append(r['w']=='A')
    return C
def pay2(ad):
    C=dict(kume('a',ad,6)); 
    if glob.glob(f'ham/{ad}_ek_3.jsonl'): C.update(kume('b',ad+'_ek',24))
    o={}
    for y in Y:
        m=[sum(v)/len(v) for k,v in C.items() if k[0]==y]; o[y]=(sum(m)/len(m),1.96*statistics.stdev(m)/len(m)**.5,len(m),min(m),max(m))
    return o
if __name__=='__main__':
    for ad in('tur1_corta','tur2_yorta'):
        print(ad); [print('  ',KS[y],'%.0f ±%.0f  %d karakter, en kötü %.0f en iyi %.0f'%(v[0]*100,v[1]*100,v[2],v[3]*100,v[4]*100)) for y,v in pay2(ad).items()]
