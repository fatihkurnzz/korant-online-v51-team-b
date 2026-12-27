import os; os.environ.pop('GOSTER',None); exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/tablo.py').read())
y_=topla('yeni'); e_=topla('eski'); c_=topla('comert'); o_=topla('oto')
def den(a,k='yeni'):
    T=duvar(k)[a]; return [v1(st.mean([x[0] for x in T[y]])) for y in Y]
BOSS=[(('1-25','20'),'1-25 Kurtadam'),(('2-15','32'),'2-15 Kertenkele Yüzbaşı'),(('2-20','36'),'2-20 Dev Golem'),(('2-25','40'),'2-25 Ağaç Hayaleti Kralı'),(('3-5','43'),'3-5 Megantereon'),(('3-10','48'),'3-10 Trol Kralı'),(('3-15','52'),'3-15 Sentor Yüzbaşı'),(('3-25','60'),'3-25 Mantikor'),(('4-20','64'),'4-20 Mareşal Marven')]
KS=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alazcı',boran='Boran')
t_boss=tab(['Boss']+[KS[y] for y in Y],[[ad]+den(a) for a,ad in BOSS])
ON,OK=ors('yeni','ors'),ors('yeni','orsK'); NS={4:(80,100),5:(70,100),6:(60,70),7:(30,40),8:(5,15)}
def hc(O,q): return f"{O[q][1]}/{O[q][0]}" if q in O and O[q][0] else 'denenmedi'
t_ors=tab(['Hedef','Şans, közsüz','Tutan / deneme','Şans, közlü','Tutan / deneme'],[[f'+{q}',f'%{NS[q][0]}',hc(ON,q),f'%{NS[q][1]}',hc(OK,q)] for q in(4,5,6,7,8)]+[['+9','%2','denenmedi','%5','denenmedi']])
an,ae=artan('yeni'),artan('eski'); f=lambda k,sv,al:m([ilk(r,sv)[al] for y,r in h(k)])
t_fark=tab(['Seviye','Silah artısı, eski → yeni','Zırh artısı (ort.), eski → yeni','Boştaki akçe, eski → yeni'],[[f'Sv {s}',f'+{ae[s][0]} → +{an[s][0]}',f'{v1(ae[s][1])} → {v1(an[s][1])}',f"{kisa(f('eski',s,'akce'))} → {kisa(f('yeni',s,'akce'))}"] for s in(20,30,40,50,60,65)])
def snf(y):
    R=D['yeni'][y]; b=[x for r in R for x in r['sefer'] if x[3]=='boss']; g=[x for x in b if x[5]=='1']; md=[sum(q['s'].get('meydan',[0,0])[i] for r in R for q in r['gun']) for i in(0,1)]
    return [v1(round(m([sum(q['dk'] for q in r['gun']) for r in R])/60,1)),v1((len(b)-len(g))/len(R)),bin_(st.mean([float(x[8]) for x in g])),f'%{round(100*md[1]/md[0])}',', '.join(f"+{r['gun'][-1]['esya']['wr'][1]}" for r in R),bin_(m([r['gun'][-1]['hp'] for r in R]))]
t_sinif=tab(['','Toplam oyun (saat)','Boss yenilgisi','Boss savaşı (sıra)','Meydan galibiyeti','Son silahlar','Son can'],[[AD[y]]+snf(y) for y in Y])
T_=t_hiz()
print(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/rapor.taslak.md').read().format(**{k:v for k,v in globals().items() if k.startswith('t_') and isinstance(v,str)},T_=T_) if os.path.exists('/tmp/claude-0/s/333146627877/scratchpad/oynanis/rapor.taslak.md') else '\n\n'.join([t_boss,t_ors,t_fark,t_sinif]))
