# Düello, uzmanlık çifti çarpanı kapalı (gt/ham/duz; aynı karakterler ve tohumlar) ile bugünkü hâlin karşılaştırması
import glob
from ortak import *
D0=f'{S}denge2/gt/ham/duz/'
def ac(fs):
    import json
    W=dd(lambda:[0,0]); n=0
    for f in fs:
        for l in open(f):
            if not l.strip(): continue
            o=json.loads(l); n+=1
            for me,he,w in((o['a'],o['z'],'A'),(o['z'],o['a'],'B')): d=W[o['b'],o['sv'],me,he]; d[0]+=puan(o,w); d[1]+=1
    return W,n
Z,SAYD=ac(sorted(glob.glob(D0+'dnpvp_*.jsonl'))); W=coz(['dnpvp','dnpvp_ara','dnpvp_sicrama'])
def g(b,y,acik=False): return hepsi(W if acik else Z,b,y)
def s(b,y,v,acik=False): return pay(W if acik else Z,[b],v,y)
def uz(b,acik=False): return f'{sum(abs(100*g(b,y,acik)-50) for y in Y)/8:.1f}'.replace('.',',')
def p(*a,**k): return y100(g(*a,**k))
X={}
def tablolar():
    sr=sorted(Y,key=lambda y:-g('iyi',y))
    X['DUZSINIF']=tb(['','İyi normal, çarpan açık','**İyi normal, kapalı**','Eşsiz +5, açık','**Eşsiz +5, kapalı**','Eşsiz +9, açık','**Eşsiz +9, kapalı**'],[[ACK[y]]+[y100(g(b,y,True)) if a else '**'+y100(g(b,y))+'**' for b in('iyi','essiz','ust') for a in(1,0)] for y in sr])
    X['DUZSEV']=tb(['İyi normal, çarpan kapalı']+[d for d,_ in DL],[[ACK[y]]+[y100(s('iyi',y,v)) for _,v in DL] for y in sr])
    X['DUZSEVU']=tb(['Eşsiz +9, çarpan kapalı']+[d for d,_ in DL],[[ACK[y]]+[y100(s('ust',y,v)) for _,v in DL] for y in sr])
    return X
if __name__=='__main__':
    print(SAYD); [print(k+'\n'+v) for k,v in tablolar().items()]; print([(b,uz(b,True),uz(b)) for b in('iyi','essiz','ust')])
