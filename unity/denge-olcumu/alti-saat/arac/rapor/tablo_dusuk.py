# Sv 2–9 savaşları: uzmanlık Sv 10'da açıldığı için satırlar sınıftır (aynı sınıfın iki silah tarzı birleştirilir, sınıf içi savaşlar sayılmaz). Ham veri: h/dusuk
LB=[(2,3),(4,5),(6,7),(8,9)]; LA=['Sv 2–3','4–5','6–7','8–9']
SN_D={'Savaşçı':('sur','yaran'),'Suikastçı':('agu','nisanci'),'Şifacı':('otaci','bozan'),'Büyücü':('alaz','boran')}; IT_D={y:k for k,v in SN_D.items() for y in v}
def dk_(R):
    d=collections.defaultdict(list)
    for r in R:
        a,z=IT_D[r['a']],IT_D[r['z']]
        if a==z: continue
        for q in LB+[(2,9)]:
            if q[0]<=r['sv']<=q[1]: d[(a,)+q].append(sk(r)); d[(z,)+q].append(1-sk(r))
    return d
DD={b:dk_(say('düşük 1e1 '+b,rd('dusuk','dnpvp_'+b))) for b in('iyi','essiz','iyicps','zayif')}
def t_du(b): return tab(['']+LA+['Hepsi'],[[s]+[P(DD[b][(s,)+q]) for q in LB+[(2,9)]] for s in SN_D])
t_dus_iyi,t_dus_essiz,t_dus_cps=t_du('iyi'),t_du('essiz'),t_du('iyicps')
PVD=say('düşük pve',rd('dusuk','dnpve_pve')); PVB=say('düşük pve puanlı',rd('dusuk','dnpve_pvebst'))
def pvd(R,b,yer,s,q=(2,9)): return P([sk(r) for r in R if r['b']==b and r['yer']==yer and IT_D[r['y']]==s and q[0]<=r['sv']<=q[1]])
t_dus_pve=tab(['','Kendi seviyesi','5 seviye yüksek','10 seviye yüksek','5 seviye yüksek, +3 eşya','10 seviye yüksek, +3 eşya'],[[s]+[pvd(PVD,b,y,s) for b,y in(('iyi','+0'),('iyi','+5'),('iyi','+10'),('zayif','+5'),('zayif','+10'))] for s in SN_D])
SAY['düşük eşya']=sum(1 for f in glob.glob(H+'dusuk/gnesya_*.jsonl') for l in open(f) if l.endswith('}\n'))
if __name__=='__main__' and not globals().get('D_'):
    pass
