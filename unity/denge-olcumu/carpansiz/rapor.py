# a.md -> CARPANSIZ_TESTLER.md: tabloları ve sayıları yerine koyar
import re
from rtab import *
from ortak import bin_
Q,RK=kitli(); F,sr,sf=dortlu(); D4=dort
kz=lambda k,n,f:kaz(oku(k,n),f)
zor=lambda k,b,q,y:kz(k,'dnpve_zor',lambda r:r['b']==b and r['yer']==q and r['y']==y)
X['SINIF']=tb(['','1’e 1, iyi normal','1’e 1, eşsiz +5','4’e 4 Anıt','4’e 4 Sancak','Kendi seviyesi, hepsi kapalı','Çetin, sınıf gücü kapalı','100 bölüm orta donanım, sınıf gücü kapalı'],[[ACK[y],ok(gen(A,'iyi',y),gen(H,'iyi',y)),ok(gen(A,'essiz',y),gen(H,'essiz',y)),ok(F('Bugün','anit',y),F('Hepsi','anit',y)),ok(F('Bugün','banner',y),F('Hepsi','banner',y)),ok(kz('acik','dnpve',lambda r:r['b']=='iyi' and r['yer']=='+0' and r['y']==y),kz('hepsi','dnpve',lambda r:r['b']=='iyi' and r['yer']=='+0' and r['y']==y)),ok(zor('acik','iyi','cetin',y),zor('sinif','iyi','cetin',y)),ok(kz('acik','sefer_orta',lambda r:r['y']==y),kz('sinif','sefer_orta',lambda r:r['y']==y))] for y in Y])
WC=cift(oku('hepsi','dnpvp_wc0')); HD=cift(oku('hepsi','dnpvp'))
WCF=lambda:round(max(abs(100*pay(WC,b,SV,y)-100*pay(HD,b,SV,y)) for b in('iyi','essiz') for y in Y))
SAVAS=SAYI()+sum(1 for f in glob.glob(S+'hc/ham2/hepsi/[abz]*/tana_*.jsonl') for _ in open(f))
KITU=lambda W,b='iyi':ort(abs(100*pay(W,b,KL,y)-50) for y in Y); A0=cift([r for r in oku('acik','dnpvp') if r['b'] in('iyi','essiz') and r['sv'] in KL]); H0=cift([r for r in oku('hepsi','dnpvp') if r['b'] in('iyi','essiz') and r['sv'] in KL])
# salt kazanma ve beraberlik
def salt(k,b,y):
    q=[r for r in oku(k,'dnpvp')+oku(k,'dnpvp_ara') if r['b']==b and y in(r['a'],r['z'])]; return ort(r['w'] in('A','B') and (r['w']=='A')==(r['a']==y) for r in q)
X['BERABER']=tb(['Çarpansız','İyi normal, kazandı','İyi normal, berabere','Eşsiz +5, kazandı','Eşsiz +5, berabere','Bugün kazandığı, iyi normal'],[[ACK[y]]+sum([[yz(salt('hepsi',b,y)),yz(ber('hepsi',b,y)).replace('%','yüzde ')] for b in('iyi','essiz')],[])+[yz(salt('acik','iyi',y))] for y in sorted(Y,key=lambda y:-salt('hepsi','iyi',y))])
A20,H20=cift(oku('acik','dnpvp_s20')),cift(oku('hepsi','dnpvp_s20'))
X['SICRA']=tb(['İyi normal','Sv 19 → 20, bugün','Sv 19 → 20, çarpansız','Sv 62 → 63, bugün','Sv 62 → 63, çarpansız'],[[ACK[y]]+[ok(pay(W,'iyi',[p1],y),pay(W,'iyi',[p2],y)) for p1,p2,Ws in((19,20,(A20,H20)),(62,63,(A,H))) for W in Ws] for y in Y])
def zip_(p1,p2,W): return ort(abs(100*pay(W,'iyi',[p2],y)-100*pay(W,'iyi',[p1],y)) for y in Y)
SLA=dict(tek_kalkan='tek el + kalkan',tek_ikili='iki tek el silah',cift='çift el',hancer_ikili='iki hançer',yay='yay',topuz_kalkan='topuz + kalkan',topuz_ikili='iki topuz',asa='asa')
def sil(k,y,t): return ort(p(r) for r in oku(k,'dntur') if r['y']==y and r['tr'].rsplit('_',1)[0].strip('_')==t)
X['SILAH']=tb(['','Silah','Bugün','**Çarpansız**'],[[ACK[y],SLA[t],yz(sil('acik',y,t)),kal(yz(sil('hepsi',y,t)))] for y in Y if y not in('alaz','boran') for t in SLA if sil('hepsi',y,t) is not None])
AB,HB=cift(oku('acik','dnpvp_benzer')),cift(oku('hepsi','dnpvp_benzer'))
X['BENZERPVP']=tb(['']+[f'{t}, {k}' for t in('Kırık','Eski','Onarılmış') for k in('bugün','çarpansız')],[[ACK[y]]+[yz(pay(W,b,SV,y)) for b in('o0','o1','o2') for W in(AB,HB)] for y in Y])
X['BENZERPVE']=tb(['Kazanma']+[f'{q} seviye, {AT[k].lower()}' for q in('Kendi','+10') for k in ks3],[[a]+[yz(kaz(oku(k,'dnpve_benzer'),lambda r:r['b']==b and r['yer']==q)) for q in('+0','+10') for k in ks3] for a,b in(('Kırık takı','o0'),('Eski takı','o1'),('Onarılmış takı','o2'))])
X['TAM']=tb(['Tam donanım, Sv 65']+[f'{a}, {AT[k].lower()}' for a in('Çetin','Yaman') for k in('sinif','hepsi')],[[ACK[y]]+[yz(kaz(oku(k,n),lambda r:r['y']==y)) for n in('tur1_c','tur2_y') for k in('sinif','hepsi')] for y in Y])
X['ORTAZOR']=tb(['Yuvaların üçte ikisi dolu, Sv 65']+[f'{a}, {AT[k].lower()}' for a in('Çetin','Yaman') for k in ks3],[[ACK[y]]+[yz(kaz(oku(k,n),lambda r:r['y']==y)) for n in('tur1_corta','tur2_yorta') for k in ks3] for y in Y])
def ark(k,q,y): return ort(p(r) for r in oku(k,'takim_t') if r['k']==q and r['y']==y)
X['ARKADAS']=tb(['']+[f'{a}, {k}' for a in('Anıt','Sancak') for k in('bugün','çarpansız')],[[ACK[y]]+[yz(ark(k,q,y)) for q in('anit','banner') for k in('acik','hepsi')] for y in Y])
OLCUM=sum(len(oku('hepsi',n,False)) for n in('stat_st','agac_ag','kukla_iyi','silah_s','tek_tk'))
for n in('stat_st','agac_ag','kukla_iyi','silah_s','tek_tk'): assert sorted(str(r.get('su',r.get('surekli'))) for r in oku('acik',n,False))==sorted(str(r.get('su',r.get('surekli'))) for r in oku('hepsi',n,False)),n
KAPALI=SAVAS-OLCUM-len(KD['acik'])
canK=lambda k,b:yz(ort(r['hp'] for r in oku(k,'dnpve') if r['b']==b and r['yer']=='+0' and r['w']=='A'))
def doldur(s):
    s=re.sub(r'@@(\w+)@@',lambda m:open(f'b_{m[1]}.md').read().strip(),s)
    s=re.sub(r'\{\{(\w+)\}\}',lambda m:X[m[1]].strip(),s)
    return re.sub(r'<<(.+?)>>',lambda m:str(eval(m[1],globals())),s)
if __name__=='__main__':
    m=doldur(open('a.md').read()); assert not re.search(r'@@|\{\{|<<|\bnan\b|None',m); open('CARPANSIZ_TESTLER.md','w').write(m); print(len(m),SAVAS,KAPALI,WCF(),zip_(19,20,A20),zip_(19,20,H20),zip_(62,63,A),zip_(62,63,H)); [print(k,X[k],sep=chr(10)) for k in('BERABER','SICRA','SILAH','BENZERPVP','BENZERPVE','TAM','ORTAZOR','ARKADAS')]
