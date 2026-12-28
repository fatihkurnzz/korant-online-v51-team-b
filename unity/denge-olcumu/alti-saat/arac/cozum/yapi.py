# Yetenek / puan dağılımı çözümlemesi ve en iyi yapıların seçimi
import sys,itertools; exec(open('/dev/shm/k/b6/an2/reg.py').read())
SN=json.load(open('/dev/shm/k/b6/an2/adlar.json')) if __import__('os').path.exists('/dev/shm/k/b6/an2/adlar.json') else {}
ST={'sur':'svd','yaran':'svd','agu':'dvs','nisanci':'dvs','otaci':'ivs','bozan':'ivs','alaz':'mvi','boran':'mvi'}
TAM=dict(s='str',v='vit',d='dex',i='int',m='mp')
YOLA=dict(sur='siper',yaran='hucum',agu='hancer',nisanci='yay',otaci='kutsama',bozan='lanet',alaz='ates',boran='yildirim')
def ayr(t): return {a.split(':')[0]:float(a.split(':')[1]) for a in t.split(',') if a}
def pay(y,A):
    p=ayr(A['pts']); n=sum(p.values()) or 1; return {k:p.get(TAM[k],0)/n for k in ST[y]}
def ozl(y,A,sgn,ANA):
    p=pay(y,A); t=ayr(A['tree']); n=sum(t.values()) or 1; f=t.get(ANA[y],0)/n; o=[(('st',y,k),sgn*p[k]) for k in ST[y][1:]]+[(('ag',y,1),sgn*f),(('ag',y,2),sgn*(f-.5)**2)]
    for k in A['kit'].split(','):
        if k: o.append((('yet',y,k),sgn))
    return o
def ana(R):
    # uzmanlık ağacı: karışımda görülen iki ağaçtan sınıf ortak ağacı olmayan
    c={y:collections.Counter() for y in Y}
    for r in R:
        for y,A in ((r['a'],r['A']),)+(((r['z'],r['B']),) if 'B' in r else ()): c[y].update(ayr(A['tree']).keys())
    es=dict(sur='yaran',yaran='sur',agu='nisanci',nisanci='agu',otaci='bozan',bozan='otaci',alaz='boran',boran='alaz'); return {y:next(k for k,_ in c[y].most_common() if k not in c[es[y]]) for y in Y}
def model(sv,ad='gnyap_pvp',R=None):
    R=R or oku(ad,[sv]); AN=ana(R); M=Mod()
    for r in R:
        if 'B' in r: o=[esl(r['a'],r['z'])]+ozl(r['a'],r['A'],1,AN)+ozl(r['z'],r['B'],-1,AN)
        else: o=[(('M',r['a'],r['yer']),1.)]+ozl(r['a'],r['A'],1,AN)
        M.ekle(o,sonuc(r))
    M.coz(1.); M.AN=AN; M.R=R; return M
def acik(M,y):
    # gerçekten kurulmuş ağaç dağılımları ve o dağılımda açık olan yetenekler
    s={}; c=collections.Counter()
    for r in M.R:
        for q,A in ((r['a'],r['A']),)+(((r['z'],r['B']),) if 'B' in r else ()):
            if q!=y: continue
            t=ayr(A['tree']); n=sum(t.values()) or 1; k=(t.get(M.AN[y],0),n); c[k]+=1; s.setdefault(k,collections.Counter()).update(x for x in A['kit'].split(',') if x)
    return {k:v for k,v in s.items() if c[k]>=20}
def eniyi(M,y):
    e=[]
    for (a,n),ks in acik(M,y).items():
        ft=a/n; L=sorted(ks,key=lambda k:-M.b[M.ad[('yet',y,k)]])[:5]
        for st in itertools.combinations_with_replacement(ST[y],3):
            v=sum(M.b[M.ad[('yet',y,k)]] for k in L)+sum(M.b[M.ad[('st',y,k)]]*st.count(k)/3 for k in ST[y][1:])+M.b[M.ad[('ag',y,1)]]*ft+M.b[M.ad[('ag',y,2)]]*(ft-.5)**2; e.append((v,st,round(ft,5),L))
    return max(e,key=lambda q:q[0])
if __name__=='__main__':
    ad=sys.argv[1]; yaz=len(sys.argv)>3
    for sv in [int(x) for x in sys.argv[2].split(',')]:
        M=model(sv,ad); print('#####',ad,sv,'savaş',M.n)
        v=collections.defaultdict(list)
        for r in M.R:
            for y,A,s in ((r['a'],r['A'],sonuc(r)),)+(((r['z'],r['B'],1-sonuc(r)),) if 'B' in r else ()): v[(y,A['kt'])].append(s)
        for y in Y:
            yt=[a for a in M.ad if a[:2]==('yet',y)]; g=M.grup(yt); s=sorted(g.items(),key=lambda q:-q[1][0]); b=eniyi(M,y)
            print(f"{AD[y]} | oyunun kiti %{100*np.mean(v[(y,'v')]):.0f} yakın %{100*np.mean(v[(y,'y')]):.0f} rastgele %{100*np.mean(v[(y,'r')]):.0f} | "+' '.join(f"{TAM[k]}:{25*M.et(('st',y,k))[0]:+.0f}±{49*M.et(('st',y,k))[1]:.0f}" for k in ST[y][1:])+f" ağaç:{25*M.et(('ag',y,1))[0]:+.0f}±{49*M.et(('ag',y,1))[1]:.0f}")
            print('   ',' '.join(f"{SN.get(a[2],a[2])}{q[0]:+.0f}±{q[1]:.0f}" for a,q in s))
            print('    en iyi:',''.join(b[1]),b[2],b[3])
            if yaz: print(f"YAPI|{y}|{sv}|{'pvp' if 'pvp' in ad else 'pve'}|{','.join(TAM[k] for k in b[1])}|{b[2]}|{','.join(b[3])}")
