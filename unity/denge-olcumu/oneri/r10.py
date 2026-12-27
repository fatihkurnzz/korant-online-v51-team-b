# rapor tabloları: python3 r10.py <aday klasörü> <aday pve klasörü>
import sys; AD=sys.argv[1]; AP=sys.argv[2]; sys.argv=['x']; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/denge2')
from oz import *; import dort,pve
AA=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
def du(d): return L(W+d+'/dnpvp_*.jsonl')
def b1(R,b,f=lambda r:True): g=puan([r for r in R if r['b']==b and f(r)]); return {y:100*ort(g[y,None]) for y in Y}
def d4(d,kip):
    import os
    E=dort.oku(W+d+f'/{kip}_serbest')
    if os.path.isdir(W+d+f'/{kip}_serbest_2'): E={**E,**{('ek',)+tuple(q)[1:] if 0 else (q if q not in E else q+('ek',)):e for q,e in dort.oku(W+d+f'/{kip}_serbest_2').items()}}
    E=[e for q,e in E.items() if kip=='anit' or q[3]>=46] if isinstance(E,dict) else E
    return {y:dort.fazla(E,y) for y in Y}
def sicra(R,b='iyi'):
    svs=[18,19,20,21,59,60,61,62,63,64]; g=puan([r for r in R if r['b']==b],lambda r:r['sv']); f=[]
    for a,c in zip(svs,svs[1:]):
        if c-a==1:
            for y in Y:
                if g[y,a] and g[y,c]: f.append((abs(100*ort(g[y,c])-100*ort(g[y,a])),y,a,c,round(100*ort(g[y,a])),round(100*ort(g[y,c]))))
    return ort([x[0] for x in f]),sorted(f,reverse=True)[:6]
def kutu(R):
    g=puan([r for r in R if r['b'] in('iyi','essiz')],lambda r:(r['b'],bant(r['sv']))); v=[100*ort(g[y,(b,i)]) for y in Y for b in('iyi','essiz') for i in range(7)]
    return ort([abs(x-50) for x in v]),sum(not 35<=x<=65 for x in v),sum(not 20<=x<=80 for x in v)
if __name__=='__main__':
    D={'bugün':du('acik'),'çarpansız':du('hepsi'),'öneri':du(AD)}; T4={k:(d4(d,'anit'),d4(d,'banner')) for k,d in(('bugün','acik'),('çarpansız','hepsi'),('öneri',AD))}
    P={'bugün':pve.oku('acik'),'öneri':pve.oku(AP)}
    f=lambda x:f'%{x:.0f}'
    print('| | 1’e 1, iyi normal | 1’e 1, eşsiz +5 | 4’e 4 Anıt | 4’e 4 Sancak | Çetin, iyi normal | Yaman, iyi normal |\n|---|---|---|---|---|---|---|')
    pz=lambda k,y,yer: f(100*ort([a[0] for a in P[k][y,'iyi',yer]]))
    i,e=b1(D['bugün'],'iyi'),b1(D['bugün'],'essiz')
    for y in Y: print(f"| {AA[y]} | {f(i[y])} | {f(e[y])} | {f(100*T4['bugün'][0][y][0])} | {f(100*T4['bugün'][1][y][0])} | {pz('bugün',y,'cetin')} | {pz('bugün',y,'yaman')} |")
    for b in('iyi','essiz'):
        print(f'\n{b}: bugün | çarpansız | öneri'); q={k:b1(R,b) for k,R in D.items()}
        for y in Y: print(f"| {AA[y]} | "+' | '.join(f(q[k][y]) for k in D)+' |')
    for n,kp in enumerate(('Anıt','Sancak')):
        print(f'\n4e4 {kp}: bugün | çarpansız | öneri')
        for y in Y: print(f"| {AA[y]} | "+' | '.join(f(100*T4[k][n][y][0]) for k in D)+f" | (±{100*T4['öneri'][n][y][1]:.0f})")
    print('\nseviye dilimi, öneri (iyi / eşsiz)')
    for b in('iyi','essiz'):
        for k in('bugün','öneri'):
            g=puan([r for r in D[k] if r['b']==b],lambda r:bant(r['sv']))
            for y in Y: print(f"| {b} {k} {KA[y]} | "+' | '.join(f(100*ort(g[y,j])) for j in range(7))+' |')
    for k,R in D.items(): print(k,'kutu uzaklığı %.1f, 35-65 dışı %d, 20-80 dışı %d /112'%kutu(R),'| sıçrama ort %.0f'%sicra(R)[0],sicra(R)[1],'berabere %.0f'%(100*ort([r['w']=='D' for r in R])),'savaş',len(R))
