# rapor6.taslak.md + tablolar → rapor6.md. Önce: python3 -I an2/tablo_esya.py ; SESSIZ=1 python3 -I an2/tablo_yapi.py
import sys,os
D_='/tmp/claude-0/s/333146627877/scratchpad/denge6/'
exec(open(D_+'tablo7.py').read().split("if __name__=='__main__':\n    import sys")[0]); exec(open(D_+'tablo_puan.py').read()); exec(open(D_+'tablo_zayif.py').read()); exec(open(D_+'tablo_dusuk.py').read())
# puanı düzeltilmiş 4'e 4 (büyücü 2/3 Büyü + 1/3 Can, Şifacı 2/3 Zekâ + 1/3 Can), aynı tohumlarla
R4B={k:say('4e4 puanlı '+k,rd(f'dort/{k}_bst','tana')) for k in('anit','banner')}
if R4B['banner']:
    def _es(k): kb={(r['sv'],r['s'],r['yon']) for r in R4B[k]}; return [r for r in rd(f'dort/{k}_serbest','tana') if r['b']=='iyi' and (r['sv'],r['s'],r['yon']) in kb]
    t_4e4b=tab(['','Anıt: hazır puan','Anıt: düzeltilmiş','Sancak: hazır puan','Sancak: düzeltilmiş'],[[TA[y]]+[P(pay4(R,y)) for k in('anit','banner') for R in(_es(k),R4B[k])] for y in Y])
# gizli çarpan sıçramaları (Sv 19-20, 62-63)
SC={k:say('sıçrama '+k,rd('sic','dnpvp_'+k)) for k in('bugun','cps')}; DSC={k:ikili(R) for k,R in SC.items()}
t_sicra=tab(['','Bugün: Sv 19','Sv 20','Sv 62','Sv 63','Çarpansız: Sv 19','Sv 20','Sv 62','Sv 63'],[[TA[y]]+[P(DSC[k][(y,l)]) for k in('bugun','cps') for l in(19,20,62,63)] for y in Y])
# puanı düzeltilmiş büyücü/Şifacı Çetin, Yaman, Kule'de (aynı tohumlar)
CAS=['otaci','bozan','alaz','boran']; RZB=say('pve zor puanlı',[r for r in rd('sevbst','dnpve_zor') if r['y'] in CAS]); DZB=collections.defaultdict(list)
for r in RZB: DZB[(r['b'],r['yer'],r['y'])].append(float(r['w']=='A'))
t_zorbst=tab(['','Yaman: hazır puan','Can verilince','Kule 60: hazır puan','Can verilince','Kule 80: hazır puan','Can verilince'],[[TA[y]]+[P(D[('iyi',k,y)]) for k in('yaman','kule60','kule80') for D in(DZ_,DZB)] for y in CAS])
# 64 karakterin savaşları ve güç kaynağı sökme
ET_={k:sum(1 for f in glob.glob(f'/dev/shm/k/b6/{k}/*.jsonl') for l in open(f) if '"hata"' not in l) for k in('et','et_hepsi','et_bonus','et_taki','et_silah')}
SAY['64 karakterin savaşları']=ET_['et']; SAY['sökme']=sum(v for k,v in ET_.items() if k!='et')
KAT=[('1\'e 1, eşit eşya, Sv 10–65',['1e1 iyi','1e1 essiz','1e1 zayif']),('Sv 2–9: 1\'e 1 ve yaratık',['düşük 1e1 iyi','düşük 1e1 essiz','düşük 1e1 iyicps','düşük 1e1 zayif','düşük pve','düşük pve puanlı']),('Yaratık, Çetin, Yaman, Kule',['pve iyi','pve essiz','pve zayif','pve zor','pve zor puanlı']),('4\'e 4 (Anıt ve Sancak)',['4e4 anit','4e4 banner','4e4 puanlı anit','4e4 puanlı banner']),('Eşya ve artı',['eşsiz fark','eşya 1e1','eşya pve','artı 1e1','artı pve','düşük eşya']),('Seviye farkı',['seviye farkı']),('Yetenek, ağaç, nitelik puanı',['yapı 1e1','yapı pve','en iyi yapı 1e1','en iyi yapı pve','puan 1e1','puan pve']),('Gizli ayarlar kapalı',['çarpansız','pve çarpansız','sıçrama bugun','sıçrama cps']),('Etkinlikler, eşit eşya',['etkinlik']),('64 oynanmış karakterin savaşları',['64 karakterin savaşları','sökme'])]
bn=lambda n:f'{n:,}'.replace(',','.'); TOP=sum(SAY.values()); assert TOP==sum(SAY.get(k,0) for _,L in KAT for k in L),set(SAY)-{k for _,L in KAT for k in L}
t_say=tab(['Ölçüm','Savaş'],[[a,bn(sum(SAY.get(k,0) for k in L))] for a,L in KAT]+[['**Toplam**','**'+bn(TOP)+'**']]); T_top=bn(TOP//1000*1000)
if os.environ.get('GOSTER'):
    for k,v in list(globals().items()):
        if (k.startswith('t_') or k.startswith('T_')) and isinstance(v,str): print('\n##',k); print(v)
else:
    s=open(D_+'rapor6.taslak.md').read()
    for k,v in list(globals().items()):
        if isinstance(v,str) and '{'+k+'}' in s: s=s.replace('{'+k+'}',v)
    import re; ek=re.findall(r'\{[tT]_\w+\}',s); assert os.environ.get('SERBEST') or not ek,ek; assert os.environ.get('SERBEST') or '@@' not in s,re.findall(r'@@\w+@@',s); print(s.replace('  (',' ('))
