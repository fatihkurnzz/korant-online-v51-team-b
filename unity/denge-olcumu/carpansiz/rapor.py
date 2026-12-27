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
def doldur(s):
    s=re.sub(r'@@(\w+)@@',lambda m:open(f'b_{m[1]}.md').read().strip(),s)
    s=re.sub(r'\{\{(\w+)\}\}',lambda m:X[m[1]].strip(),s)
    return re.sub(r'<<(.+?)>>',lambda m:str(eval(m[1],globals())),s)
if __name__=='__main__':
    m=doldur(open('a.md').read()); assert not re.search(r'@@|\{\{|<<|\bnan\b|None',m); open('CARPANSIZ_TESTLER.md','w').write(m); print(len(m),SAVAS,WCF()); print(X['SINIF'])
