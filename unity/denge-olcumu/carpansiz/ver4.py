from tablo import *
def pu(R): return ort(p(r) for r in R)
for ad,n,b in(('Yalnız takı eşsiz +2','dnfark_parca','etaki'),('Yalnız silah eşsiz +5','dnfark_parca','esilah'),('Yalnız zırh eşsiz','dnfark_parca','ezirh'),('Hepsi eşsiz +5','dnfark','essiz'),('Orta vs iyi','dnfark','orta'),('Hepsi normal +9','dnfark','normal10'),('Eşsiz +9','dnfark','ust'),('Hepsi normal +9 vs eşsiz','dnfark_n10e','normal10')):
    print(ad.ljust(28),ok(*[pu(r for r in oku(k,n) if r['b']==b) for k in('acik','hepsi')]),' '.join(f"{KS[y]} {ok(*[pu(r for r in oku(k,n) if r['b']==b and r['a']==y) for k in('acik','hepsi')])}" for y in Y))
print('benzer takı güçleri'); 
for b in('yok','0','1','2','yerel','essiz'): print(b,ok(*[pu(r for r in oku(k,'benzer') if r['b']==b) for k in('acik','hepsi')]))
print('kaçınma')
for n in('dnkac','dnkac_sifir'):
    ks=sorted({(r['y'],r['sl'],r['km']) for r in oku('acik',n)})
    for q in ks: print(q,ok(*[pu(r for r in oku(k,n) if (r['y'],r['sl'],r['km'])==q) for k in('acik','hepsi')]))
print('sınıf zayıf takıyla'); 
A=cift(oku('acik','dnpvp_benzer')); H=cift(oku('hepsi','dnpvp_benzer'))
for b in('o0','o1','o2','oe'): print(b,' '.join(f"{KS[y]} {ok(pay(A,b,SV,y),pay(H,b,SV,y))}" for y in Y))
print('PvE benzer', {(b,yer):[yz(kaz(oku(k,'dnpve_benzer'),lambda r:r['b']==b and r['yer']==yer)) for k in K] for b in('o0','o1','o2') for yer in('+0','+10')})
print('esya', {d:[yz(pu(r for r in oku(k,'esya_e') if r['d']==d)) for k in('acik','hepsi')] for d in sorted({r['d'] for r in oku('acik','esya_e')})})
for y in Y:
    G={}
    for k in('acik','hepsi'):
        g=dd(list); [g[r['tr'],r['sv']].append(p(r)) for r in oku(k,'dntur') if r['y']==y and r['sv'] in(46,56,65)]; G[k]=g
    print('silah',y,{t:ok(ort(G['acik'][t]),ort(G['hepsi'][t])) for t in sorted(G['acik'])})
