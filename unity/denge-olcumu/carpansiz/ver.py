from tablo import *
def pvp1(kit=None):
    A=cift(oku('acik','dnpvp')); H=cift(oku('hepsi','dnpvp')); W0=cift(oku('hepsi','dnpvp_wc0')); print('açık/hepsi',len(oku('acik','dnpvp')),len(oku('hepsi','dnpvp')))
    print(tb(['']+[BA[b] for b in BA],[[ACK[y]]+[ok(pay(A,b,SV,y),pay(H,b,SV,y)) for b in BA] for y in Y]))
    print('iyi seviye'); print(tb(['']+[f'Sv {s}' for s in SV],[[ACK[y]]+[ok(pay(A,'iyi',[s],y),pay(H,'iyi',[s],y)) for s in SV] for y in Y]))
    print('essiz seviye'); print(tb(['']+[f'Sv {s}' for s in SV],[[ACK[y]]+[ok(pay(A,'essiz',[s],y),pay(H,'essiz',[s],y)) for s in SV] for y in Y]))
    print('kim kimi 41-65 iyi'); print(tb(['']+[KS[z] for z in Y],[[ACK[y]]+['·' if z==y else yz(pay(H,'iyi',[46,56,65],y,[z])) for z in Y] for y in Y]))
    print('silah savunması ortalaması da kapalı'); print(tb(['','iyi','iyi wc0','eşsiz','eşsiz wc0'],[[ACK[y],yz(pay(H,'iyi',SV,y)),yz(pay(W0,'iyi',SV,y)),yz(pay(H,'essiz',SV,y)),yz(pay(W0,'essiz',SV,y))] for y in Y]))
    print('beraberlik',{b:(yz(ort(r['w'] not in 'AB' for r in oku(k,'dnpvp') if r['b']==b)),k) for b in BA for k in('acik','hepsi')})
    D=dd(list); [D[y].append(r['w'] not in 'AB') for r in oku('hepsi','dnpvp') for y in(r['a'],r['z'])]; print('beraberlik uzmanlık',{y:yz(ort(D[y])) for y in Y})
def pve():
    for yer in('+0','+5','+10'):
        for b in('zayif','orta','iyi','essiz'):
            print(yer,b); print(tb(['','Bugün','Sınıf çarpanı kapalı','Hepsi kapalı'],[[ACK[y]]+[yz(kaz(oku(k,'dnpve'),lambda r:r['b']==b and r['yer']==yer and r['y']==y)) for k in K] for y in Y]))
def zor():
    for b in('orta','iyi','essiz'):
        R={k:[r for r in oku(k,'dnpve_zor')+[q for q in oku(k,'dnpve') if q['yer'] not in('+0','+5','+10')] if r['b']==b] for k in K}
        yr=sorted({r['yer'] for r in R['acik']}); print(b,{k:len(v) for k,v in R.items()})
        print(tb(['']+yr,[[ACK[y]]+[' / '.join(yz(kaz(R[k],lambda r:r['y']==y and r['yer']==q)) for k in K) for q in yr] for y in Y]))
if __name__=='__main__': [globals()[f]() for f in sys.argv[1:]]
