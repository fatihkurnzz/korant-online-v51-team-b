# rapor metnindeki her sayıyı tablodaki hücreyle karşılaştırır (tablo adı, satır başı, sütun no, metindeki değer)
D_='/tmp/claude-0/s/333146627877/scratchpad/denge6/'
exec(open(D_+'rapor6.py').read().split("if os.environ.get('GOSTER'):")[0])
def h(t,satir,kol):
    for l in globals()[t].split('\n')[2:]:
        c=[q.strip() for q in l.strip('|').split('|')]
        if c[0]==satir: return c[kol]
    raise SystemExit((t,satir))
SB,ZYa,AU,KN,OT,BB,AL,BR=[TA[y] for y in Y]
L=[('t_1e1_iyi',ZYa,8,'%73'),('t_1e1_iyi',AU,8,'%73'),('t_1e1_iyi',BR,8,'%11'),('t_1e1_iyi',BR,5,'%2'),('t_1e1_iyi',BR,6,'%2'),('t_1e1_iyi',SB,8,'%36'),('t_1e1_iyi',AL,8,'%49'),('t_1e1_essiz',SB,8,'%63'),('t_1e1_essiz',AL,8,'%27'),('t_1e1_essiz',BR,8,'%7'),
('t_sicra',KN,1,'%30'),('t_sicra',KN,2,'%76'),('t_sicra',OT,1,'%77'),('t_sicra',OT,2,'%39'),('t_sicra',AL,3,'%28'),('t_sicra',AL,4,'%92'),('t_sicra',KN,3,'%88'),('t_sicra',KN,4,'%36'),
('t_cps',OT,2,'%18'),('t_cps',BB,2,'%15'),('t_cps',AL,2,'%90'),('t_cps',BR,2,'%55'),
('t_zorbst',AL,1,'%44'),('t_zorbst',AL,2,'%90'),('t_zorbst',BR,1,'%52'),('t_zorbst',BR,2,'%92'),
('t_4e4b',AL,3,'%70'),('t_4e4b',AL,4,'%79'),('t_4e4b',BR,3,'%45'),('t_4e4b',BR,4,'%56'),('t_zor_essiz',OT,5,'%31'),
('t_sevfark','Kazanma',1,'%57'),('t_sevfark','Kazanma',5,'%74'),('t_sevfark','Kazanma',8,'%84')]
for t,s,k,v in L:
    g=h(t,s,k); print('OK ' if g==v else 'FARK',t,s,k,'metin',v,'tablo',g)
A=collections.defaultdict(list)
for l in(62,63): print('Alazcı Sv',l,round(100*st.mean([x for b in D1 for x in D1[b].get(('alaz',l),[])])),'(yalnız bilgi)')
print('çarpansız en büyük sıçrama',max(abs(st.mean(DSC['cps'][(y,b)])-st.mean(DSC['cps'][(y,a)])) for y in Y for a,b in((19,20),(62,63))),'bugün',max(abs(st.mean(DSC['bugun'][(y,b)])-st.mean(DSC['bugun'][(y,a)])) for y in Y for a,b in((19,20),(62,63))))
print('+10 sıradan en düşük',min((float(c.strip().strip('%')),l) for l in t_pve_iyi10.split('\n')[2:] for c in l.strip('|').split('|')[1:] if '%' in c)); print(t_pve_zayif10)
print('eşsiz kule100 en düşük (Otacı dışı)',[h('t_zor_essiz',TA[y],5) for y in Y]); print(t_arti); print(t_egri)

import re as _r
S_={l.split('|')[1]:l.split('|') for l in open('/dev/shm/k/b6/an2/stat.txt') if l.startswith('ST|')}; EJ=json.load(open('/tmp/claude-0/s/333146627877/scratchpad/denge/don_esya.json'))
def bas(T): return sorted({int(r[2]) for i,r in S_.items() if r[4] in T and not EJ.get(i,{}).get('e')})
for ad,T,v in (('hançer',('dagger',),[1,10,18]),('asa',('staff',),[1,4,8,11,18,43]),('şifacı',('mace','pstaff','pclub'),[1,3,8,12,24,29,45]),('yay',('bow','xbow'),[1,5,8,18,21,29,44]),('tek el kılıç',('sword',),[1,43])): print('OK ' if bas(T)==v else 'FARK','basamak',ad,bas(T))
SV={EJ[i]['ad']:int(r[2]) for i,r in S_.items() if i in EJ}
for a,v in (('Kabuk Siper',3),('Sancak Muhafızı',41),('Boynuz Yay',15),('Fırtına Asası',15),('Meşe Asa',1),('Vaha Asası',43),('Sancak Palası',10),('Yalman Balta',27),('Çapulcu Dişi',55)): print('OK ' if SV[a]==v else 'FARK','seviye',a,SV[a])
q=[int(l.strip('|').split('|')[6].strip().replace('−','-').replace('+','')) for l in t_zirh.split('\n')[2:]]; print('OK ' if (min(q),max(q))==(20,36) else 'FARK','eşsiz zırh 60-65',min(q),max(q))
q=[abs(int(l.strip('|').split('|')[k].strip().replace('−','-').replace('+',''))) for l in t_zirh.split('\n')[2:] for k in(1,2,3,4)]; print('eşsiz zırh Sv 50 altı en büyük',max(q))
print('kule80 sıradan',[(y,h('t_zor_iyi',TA[y],4)) for y in Y])

z=lambda lo,hi:round(100*(st.mean(x for (q,v,k),L in DF.items() if k=='ezirh' and lo<=v<=hi for x in L)-st.mean(x for (q,v,k),L in DF.items() if k=='iyi' and lo<=v<=hi for x in L)))
print('OK ' if (z(56,56),z(60,65))==(18,30) else 'FARK','eşsiz zırh ortalama',z(56,56),z(60,65))

SBU=st.mean(DD['iyi'][('Büyücü',2,9)]); print('OK ' if SBU>.95 and DD['iyi']==DD['iyicps'] else 'FARK','düşük büyücü',SBU,DD['iyi']==DD['iyicps'])
print('OK ' if all(pvd(R,b,'+0',s)=='%100' for R in(PVD,PVB) for b in('iyi','zayif') for s in SN_D) else 'FARK','düşük +0 hepsi 100'); print(t_dus_iyi); print(t_dus_pve)
RD=rd('dusuk','dnpvp_iyi'); SU={s:st.mean(r['t'] for r in RD if IT_D[r['a']]!=IT_D[r['z']] and ((r['w']=='A' and IT_D[r['a']]==s) or (r['w']=='B' and IT_D[r['z']]==s))) for s in SN_D}; print('OK ' if all(SU[s]/SU['Büyücü']>1.8 for s in SN_D if s!='Büyücü') else 'FARK','düşük süre',SU)

c10=ikili(rd('cps','dnpvp_cps')); q=[P(c10[('alaz',10)]),P(c10[('boran',10)]),P(D1['iyi'][('alaz',10)]),P(D1['iyi'][('boran',10)])]; print('OK ' if q==['%80','%77','%49','%21'] else 'FARK','Sv 10 büyücü',q)

z=[pvd(PVD,'iyi','+10',s) for s in SN_D]; print('OK ' if z[2]=='%44' and all(int(x[1:])>80 for i,x in enumerate(z) if i!=2) and int(pvd(PVB,'iyi','+10','Şifacı')[1:])<=44 else 'FARK','düşük +10',z,pvd(PVB,'iyi','+10','Şifacı'))
print('düşük +3 eşya 1e1',[(s,[P(DD['zayif'][(s,)+q]) for q in LB+[(2,9)]]) for s in SN_D])
print('OK ' if P(DD['zayif'][('Büyücü',2,9)])=='%96' else 'FARK','+3 büyücü')
ag=[(v,round(100*(st.mean(DF[('agu',v,'esilah')])-st.mean(DF[('agu',v,'iyi')])))) for v in sorted({k[1] for k in DF if k[0]=='agu'})]; print('OK ' if all(x<0 for v,x in ag if v<=23) and max(x for v,x in ag if 26<=v<=56)==16 and (min(x for v,x in ag if v>=60),max(x for v,x in ag if v>=60))==(23,38) else 'FARK','ağu eşsiz silah',ag)
