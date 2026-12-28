import sys; exec(open('/dev/shm/k/b6/an2/reg.py').read())
E_=json.load(open('/tmp/claude-0/s/333146627877/scratchpad/denge/don_esya.json'))
def ead(b):
    if b in E_: return E_[b]['ad']+(' ★' if E_[b]['e'] else '')
    if b.startswith('j:') and b.count(':')==2 and 'u:'+b.split(':')[1] in E_: return E_['u:'+b.split(':')[1]]['ad']+f" (zayıf {int(b[-1])+1})"
    return b
SL=['neck','belt','ear','ear','ring','ring']
def oz(y,A,sgn,yk):
    o=[]
    def e(slot,b,v=1.): o.append(((yk(slot,y),slot,b),sgn*v))
    e('wr',A['wr']); 
    if A['wl'] not in('-',) and A['wl']!=A['wr']: e('wl',A['wl'])
    elif A['wl']==A['wr']: e('wl','ikili')
    zs=A['z'].split(','); c=collections.Counter(z.rsplit(':',1)[0] if z[0]=='a' else z.rsplit('_',1)[0] if z[0]=='u' else 'x' for z in zs)
    for k,n in c.items():
        e('zirh',k,n/5)
        if n==5 and k[0]=='u': e('takim',k)
    for i,b in enumerate(A['tk'].split(',')): e(SL[i],b)
    return o
def model(sv,yk,ad='gnesya_pvp'):
    M=Mod()
    for r in oku(ad,sv):
        if ad.endswith('pvp'): o=[esl(r['a'],r['z'])]+oz(r['a'],r['A'],1,yk)+oz(r['z'],r['B'],-1,yk); o[0]=((*o[0][0],r['sv']),o[0][1])
        else: o=[(('M',r['a'],r['sv'],r['yer']),1.)]+oz(r['a'],r['A'],1,yk)
        M.ekle(o,sonuc(r))
    return M.coz(1.)
if __name__=='__main__':
    ad=sys.argv[1]; sv=[int(x) for x in sys.argv[2].split(',')]; tek=lambda s,y:y if s in('wr','wl','zirh','takim') else ({'warrior':'fiz','rogue':'fiz'}.get({'sur':'warrior','yaran':'warrior','agu':'rogue','nisanci':'rogue'}.get(y),'sif' if y in('otaci','bozan') else 'buyu'))
    M=model(sv,tek,ad); print(ad,sv,'savaş',M.n,'etken',len(M.ad))
    gr=collections.defaultdict(list)
    for a in M.ad:
        if a[0]!='M': gr[(a[0],a[1])].append(a)
    for g in sorted(gr):
        e=M.grup(gr[g]); s=sorted(e.items(),key=lambda q:-q[1][0]); print('##',g,' '.join(f"{ead(a[2])} {v[0]:+.0f}±{v[1]:.0f}({v[2]})" for a,v in (s if len(s)<=14 else s[:9]+s[-5:])))
