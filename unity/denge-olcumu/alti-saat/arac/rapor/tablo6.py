# 6 saatlik denge ölçümünün tabloları (ham veri: /dev/shm/k/b6/h). Çalıştır: python3 -I tablo6.py → tabloları basar; rapor6.py bunları taslağa yerleştirir
import sys,json,glob,collections,statistics as st
sys.argv=['x']; exec(open('/dev/shm/k/b6/an2/reg.py').read()); H='/dev/shm/k/b6/h/'
TA=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
BD=[(10,10),(11,20),(21,30),(31,40),(41,50),(51,59),(60,65)]; BA=['Sv 10','11–20','21–30','31–40','41–50','51–59','60–65']; SV6=[16,26,36,46,56,65]
def tab(b,s): return '\n'.join(['| '+' | '.join(b)+' |','|'+'---|'*len(b)]+['| '+' | '.join(map(str,r))+' |' for r in s])
def P(v,en=1): return f'%{round(100*st.mean(v))}' if len(v)>=en else '–'
def isa(x): return ('+' if round(x)>0 else '−' if round(x)<0 else '')+str(abs(round(x)))
def rd(kl,ad): return [json.loads(l) for f in sorted(glob.glob(H+kl+'/'+ad+'_[0-9]*.jsonl')) for l in open(f) if l.endswith('}\n')]
def sk(r): return .5 if r['w']=='D' else float(r['w']=='A')
def ikili(R,an=lambda r:r['sv']):
    d=collections.defaultdict(list)
    for r in R: d[(r['a'],an(r))].append(sk(r)); d[(r['z'],an(r))].append(1-sk(r))
    return d
def bant(d,y,a,b,*ek): return [x for l in range(a,b+1) for x in d.get((y,l)+ek,[])]
SAY={}
def say(ad,R): SAY[ad]=len(R); return R
D1={b:ikili(say('1e1 '+b,rd('sev','dnpvp_'+b))) for b in('iyi','essiz','zayif')}
def t_1e1(b): d=D1[b]; return tab(['']+BA+['Hepsi'],[[TA[y]]+[P(bant(d,y,*q)) for q in BD]+[P(bant(d,y,10,65))] for y in Y])
t_1e1_iyi,t_1e1_essiz,t_1e1_zayif=(t_1e1(b) for b in('iyi','essiz','zayif'))
def cift(R,a,b,lo,hi):
    v=[]
    for r in R:
        if not lo<=r['sv']<=hi: continue
        if (r['a'],r['z'])==(a,b): v.append(sk(r))
        if (r['a'],r['z'])==(b,a): v.append(1-sk(r))
    return v
R1=rd('sev','dnpvp_iyi'); R1e=rd('sev','dnpvp_essiz')
KS=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alazcı',boran='Boran')
def t_cift(R,lo,hi): return tab(['Satırdaki kazanıyor']+[KS[y] for y in Y],[[KS[a]]+['–' if a==b else P(cift(R,a,b,lo,hi)) for b in Y] for a in Y])
t_cift65=t_cift(R1,60,65)
# --- 4'e 4
def oku4(kip): return [r for dz in('serbest','sinif') for r in rd(f'dort/{kip}_{dz}','tana')]
R4={k:say("4e4 "+k,oku4(k)) for k in('anit','banner')}
def pay4(R,y,b=None,sv=None):
    v=[]
    for r in R:
        if (b and r['b']!=b) or (sv and r['sv']!=sv): continue
        a,z=r['T1'].split('+').count(y),r['T2'].split('+').count(y); s=.5 if r['w']=='D' else float(r['w']=='1')
        if a!=z: v.append(s if a>z else 1-s)
    return v
t_4e4=tab(['','Anıt, sıradan','Anıt, eşsiz','Sancak, sıradan','Sancak, eşsiz','Sv 65 Anıt','Sv 65 Sancak'],[[TA[y]]+[P(pay4(R4[k],y,b)) for k in('anit','banner') for b in('iyi','essiz')]+[P(pay4(R4[k],y,None,65)) for k in('anit','banner')] for y in Y])
# --- PvE
RP={b:say('pve '+b,rd('sev','dnpve_'+b)) for b in('iyi','essiz','zayif')}
def pvd(R):
    d=collections.defaultdict(list)
    for r in R: d[(r['y'],r['sv'],r['yer'])].append(float(r['w']=='A'))
    return d
DP={b:pvd(R) for b,R in RP.items()}
def t_pve(b,yer): return tab(['']+BA,[[TA[y]]+[P(bant(DP[b],y,*q,yer)) for q in BD] for y in Y])
t_pve_zayif10,t_pve_iyi10,t_pve_essiz10=(t_pve(b,'+10') for b in('zayif','iyi','essiz'))
RZ=say('pve zor',rd('sev','dnpve_zor')); DZ_=collections.defaultdict(list)
for r in RZ: DZ_[(r['b'],r['yer'],r['y'])].append(float(r['w']=='A'))
ZY=[('cetin','Çetin'),('yaman','Yaman'),('kule60','Kule 60'),('kule80','Kule 80'),('kule100','Kule 100')]
def t_zor(b): return tab(['']+[a for _,a in ZY],[[TA[y]]+[P(DZ_[(b,k,y)]) for k,_ in ZY] for y in Y])
t_zor_iyi,t_zor_essiz=t_zor('iyi'),t_zor('essiz')
# --- eşsiz silah / takı / zırh, seviye seviye (+7 sıradan rakiplere karşı kazanma farkı)
RF=say('eşsiz fark',rd('gen','dnfark_silah')+rd('gen','dnfark_etaki')); DF=collections.defaultdict(list)
for r in RF: DF[(r['a'],r['sv'],r['b'])].append(sk(r))
FB=[(10,16),(20,26),(30,36),(40,46),(50,56),(60,65)]; FA=['Sv 10–16','20–26','30–36','40–46','50–56','60–65']
def fark(y,b,lo,hi):
    a=[x for (q,v,k),L in DF.items() if q==y and k==b and lo<=v<=hi for x in L]; t=[x for (q,v,k),L in DF.items() if q==y and k=='iyi' and lo<=v<=hi for x in L]; return 100*(st.mean(a)-st.mean(t)) if a and t else None
def t_fark(b): return tab(['']+FA,[[TA[y]]+[(lambda x:'–' if x is None else isa(x))(fark(y,b,*q)) for q in FB] for y in Y])
t_silah,t_taki,t_zirh=t_fark('esilah'),t_fark('etaki'),t_fark('ezirh')
# --- seviye farkı
RS=say('seviye farkı',rd('gen','gnsev_pvp')); SF=collections.defaultdict(list)
for r in RS: q=r['A']['lv']-r['B']['lv']; SF[q].append(sk(r)); SF[-q].append(1-sk(r))
t_sevfark=tab(['Kaç seviye üstte']+[str(q) for q in range(1,9)],[['Kazanma']+[P(SF[q]) for q in range(1,9)]])
# --- çarpansız
RC=say('çarpansız',rd('cps','dnpvp_cps')); DC={b:ikili([r for r in RC if r['b']==b]) for b in('iyi','essiz')}
t_cps=tab(['','Bugün, sıradan','Çarpansız, sıradan','Bugün, eşsiz','Çarpansız, eşsiz'],[[TA[y]]+[P([x for l in range(10,66,5) for x in D[b].get((y,l),[])]) for b in('iyi','essiz') for D in(D1,DC)] for y in Y])
SAY['pve çarpansız']=len(rd('cps','dnpve_cps')); SAY['etkinlik']=len(rd('gen','cykip'))
if __name__=='__main__' and 'SESSIZ' not in globals():
    print(SAY,sum(SAY.values()))
    for k,v in list(globals().items()):
        if k.startswith('t_') and isinstance(v,str): print('\n##',k); print(v)
