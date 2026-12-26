from ortak import *
import sys
def tur(eski=False):
    D=dd(lambda:[0,0]); K=dd(set)
    for o in oku('dntur',eski): d=D[o['y'],o['sv'],o['tr']]; d[0]+=puan(o); d[1]+=1; K[o['y'],o['sv'],o['tr']].add((o['wr'],o['wl']))
    AD_=dict(tek_kalkan='tek el + kalkan',tek_ikili='iki tek el silah',cift='çift el silah',yay='yay',hancer_ikili='iki hançer',topuz_kalkan='topuz + kalkan',topuz_ikili='iki topuz',asa='asa')
    L=[]
    for y in Y:
        ks=[]
        for k in D:
            t=k[2][:-2].rstrip('_')
            if k[0]==y and t not in ks: ks.append(t)
        for t in ks:
            r=[f'{ACK[y]}: {AD_[t]}']
            for e in('1','0'):
                for sv in(26,46,65):
                    k=[z for z in D if z[0]==y and z[1]==sv and z[2][:-2].rstrip('_')==t and z[2][-1]==e]
                    r.append(y100(D[k[0]][0]/D[k[0]][1]) if k else '·')
            L.append(r)
    return tb(['','Eşsiz +5 silah, Sv 26','Sv 46','Sv 65','Normal +7 silah, Sv 26','Sv 46','Sv 65'],L),D
if __name__=='__main__': print(tur('eski' in sys.argv)[0])
