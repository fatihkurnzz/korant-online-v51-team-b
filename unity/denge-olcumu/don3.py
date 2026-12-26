from don1 import *
from donoku import S,A
def topla(kay,anah):
    D=collections.defaultdict(lambda:[0,0])
    for o in kay:
        s=1 if o['w']=='A' else .5 if o['w']=='D' else 0
        for k in anah(o): D[k][0]+=s; D[k][1]+=1
    return D
def fark():
    D=topla(oku('dnfark'),lambda o:[(o['b'],0,o['a']),(o['b'],o['sv'],o['a'])] if o['a']!=o['z'] else [])
    W,M=pvp(); print('FARK: satırdaki bu donanımla, rakipler iyi'); bs=['orta','iyi','essiz','normal10','ust']; print(' '*18,bs)
    for y in Y: print(f'  {AD[y]:16}',*[f'{P(*(W["iyi",0,y] if b=="iyi" else D[b,0,y])):>6}' for b in bs],D['orta',0,y][1])
def tur():
    D=topla(oku('dntur'),lambda o:[(o['y'],o['sv'],o['tr'],o['wr'],o['wl'])])
    print('TUR (rakip essiz basamak)'); 
    for y in Y:
        for sv in (26,46,65): print(f'  {AD[y]:16}',sv,' | '.join(f"{t}: {A[w]['ad']}{'+'+A[l]['ad'] if l else ''} {P(*D[k])}" for k in sorted([k for k in D if k[0]==y and k[1]==sv],key=lambda k:-D[k][0]/D[k][1]) for t,w,l in [k[2:]]))
def kac():
    L=list(oku('dnkac')); D=topla(L,lambda o:[(o['y'],o['sv'],o['art'],o['sl'],o['km'],o['z']),(o['y'],o['sv'],o['art'],o['sl'],o['km'],'fiz' if o['z'] in('sur','yaran','agu','nisanci') else 'büyü'),(o['y'],o['sv'],o['art'],o['sl'],o['km'],'hep')])
    dg=collections.defaultdict(set); ac=collections.defaultdict(list)
    for o in L: dg[o['y'],o['sl'],o['art']].add(o['dg']); ac[o['km'],o['art']].append(o['ac'])
    print({k:sorted(v) for k,v in dg.items()}); print({k:round(sum(v)/len(v),3) for k,v in ac.items()})
    for y in('agu','nisanci'):
        for sv in(56,65):
            for art in(5,10):
                for sl in('normal','tek','cift'): print(y,sv,art,sl,*[f"{km}: "+' '.join(f'{z}={P(*D[y,sv,art,sl,km,z])}' for z in ['hep','fiz','büyü']+[z for z in Y if z!=y]) for km in('kendi','iskelet')],D[y,sv,art,sl,'kendi','hep'][1],sep=' | ')
def grup():
    D=collections.defaultdict(lambda:[0,0]); T=collections.defaultdict(lambda:[0,0])
    for o in oku('dngrup'):
        a,b=o['A'].split('+'),o['B'].split('+')
        for me,w in((a,'A'),(b,'B')):
            s=1 if o['w']==w else .5 if o['w']=='D' else 0
            for y in me:
                for k in((o['b'],o['sv'],y),(o['b'],0,y),('hep',0,y),('hep',o['sv'],y)): D[k][0]+=s; D[k][1]+=1
            pr=sum(y in('otaci','bozan') for y in me); T[pr][0]+=s; T[pr][1]+=1; T['agir'+str(sum(y in ('sur',) for y in me))][0]+=s; T['agir'+str(sum(y in ('sur',) for y in me))][1]+=1
    print('GRUP takımda olunca kazanma'); 
    for y in Y: print(f'  {AD[y]:16}',*[f'{P(*D[b,sv,y]):>5}' for b in('iyi','ust') for sv in(26,46,65,0)],P(*D['hep',0,y]),D['hep',0,y][1])
    print({k:(P(*v),v[1]) for k,v in T.items()})
if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
