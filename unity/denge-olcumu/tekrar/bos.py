# Yaman/Çetin, orta donanım: boş zırh ve takı yuvası sayısına göre kazanma
from ortak import *
import karakter
YV=['helm','chest','legs','gloves','boots','neck','belt','ear1','ear2','ring1','ring2']
def veri():
    D={(r['y'],r['i']):sum(v not in r['eq'] for v in YV) for r in map(json.loads,open(S+'denge2/dog/ham/dokum_dk_0.jsonl'))}
    o={}
    for ad in('tur1_corta','tur2_yorta'):
        C=dict(karakter.kume('a',ad,6)); C.update(karakter.kume('b',ad+'_ek',24))
        for (y,g,i),v in C.items(): o[ad,y,(600 if g=='a' else 1200)+i]=(D[y,(600 if g=='a' else 1200)+i],ort(v))
    return o
GR=[('0–2',0,2),('3',3,3),('4',4,4),('5 ve fazlası',5,11)]
def tablo(ad):
    o=veri(); z=[]
    for y in Y+[None]:
        s=[ACK[y] if y else 'Hepsi']
        for _,a,b in GR:
            L=[v[1] for k,v in o.items() if k[0]==ad and (y is None or k[1]==y) and a<=v[0]<=b]; s.append(f'{y100(ort(L))}' if len(L)>=3 else '·')
        z.append(s)
    return tb(['Boş zırh ve takı yuvası']+[g[0] for g in GR],z),collections.Counter(next(g[0] for g in GR if g[1]<=v[0]<=g[2]) for k,v in o.items() if k[0]==ad)
if __name__=='__main__':
    for ad in('tur1_corta','tur2_yorta'): t,n=tablo(ad); print(ad,n); print(t)
