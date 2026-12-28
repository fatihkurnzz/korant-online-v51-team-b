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
