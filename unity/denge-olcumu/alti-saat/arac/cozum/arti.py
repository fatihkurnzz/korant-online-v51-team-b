# artı (+0…+9) ve seviye farkının değeri
import sys; sys.argv=['x']; exec(open('/dev/shm/k/b6/an2/reg.py').read())
def oz(A,sg,an):
    o=[((an,'silah'),sg*max(0,A['pw'])),((an,'zırh'),sg*max(0,A['pz'])),((an,'takı'),sg*max(0,A['pt'])),((an,'seviye'),sg*float(A['lv'])),((an,'eşsiz'),sg*float(A['e']))]
    if A['ps']>=0: o.append(((an,'kalkan'),sg*A['ps']))
    return o
def model(R,an):
    M=Mod()
    for r in R:
        if 'B' in r: o=[((*esl(r['a'],r['z'])[0],r['sv']),esl(r['a'],r['z'])[1])]+oz(r['A'],1,an(r,r['a']))+oz(r['B'],-1,an(r,r['z']))
        else: o=[(('M',r['a'],r['sv'],r['yer']),1.)]+oz(r['A'],1,an(r,r['a']))
        M.ekle(o,sonuc(r))
    return M.coz(.5)
def yaz(M): 
    g=collections.defaultdict(dict)
    for a in M.ad:
        if a[0]!='M': b,h=M.et(a); g[a[0]][a[1]]=(25*b,49*h)
    for k,v in g.items(): print(k,' '.join(f"{q}:{x:+.1f}±{h:.1f}" for q,(x,h) in v.items()))
    return g
# her artının ayrı etkisi (eğri): silah +0…+9
def egri(R,alan):
    M=Mod()
    for r in R:
        o=[((*esl(r['a'],r['z'])[0],r['sv']),esl(r['a'],r['z'])[1])]
        for A,sg in((r['A'],1.),(r['B'],-1.)):
            for q,k in((('silah'),'pw'),(('zırh'),'pz'),(('takı'),'pt')):
                x=max(0,round(A[k])); o.append(((q,x),sg) if q==alan else ((q,'d'),sg*x))
            o+=[(('sv','d'),sg*A['lv']),(('e','d'),sg*A['e'])]
        M.ekle(o,sonuc(r))
    M.coz(.5); return M.grup(sorted([a for a in M.ad if a[0]==alan],key=lambda a:a[1]))
if __name__=='__main__':
    R=oku('gnarti_pvp'); print(len(R)); yaz(model(R,lambda r,y:'hepsi')); yaz(model(R,lambda r,y:y)); yaz(model(R,lambda r,y:r['sv']))
    for a in('silah','zırh'): print(a,{k[1]:f'{v[0]:+.0f}±{v[1]:.0f}' for k,v in egri(R,a).items()})
    R=oku('gnarti_pve'); print('pve',len(R)); 
    if R: yaz(model(R,lambda r,y:'hepsi'))
