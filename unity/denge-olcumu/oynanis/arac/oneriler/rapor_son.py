# 1den65e_son_hal.md üretir: 29 Aralık kararları (15 seti yayılı + 17 silah 100 kat nadir) oyunun kendi koduyla. Kol adı ilk argüman (son).
import sys
from sinif_on import *
import rapor_on as R
R.EN['Full Moon Bow']='u:tolunyayi'
KOL=next((a for a in sys.argv[1:] if not a.startswith('-')),'son'); R.A=oku2(KOL)
g,v,yz,tb,AD,SIN,T,A=R.g,R.v,R.yz,R.tb,R.AD,R.SIN,R.T,R.A
def ts(y): C,Q=g(T,y),{r['t']:r for r in g(A,y)}; return [r for r in C if r['t'] in Q],[Q[r['t']] for r in C if r['t'] in Q]
SA=lambda R_,k:v(med([ilk(r,k,'dk') for r in R_])/60,'.1f').replace('.',',')
f1=lambda x:v(x).replace('.',',')
def tablo():
    s=[]
    for y in Y:
        C,Q=ts(y); a,b=(s45(C),s45(Q)) if y!='sur' else (None,None)
        s.append([SIN[y]+' · '+AD[y],'takamaz' if y=='sur' else f"{a['tak']} → {b['tak']}",f"{f1(yen(C,0,20))} → {f1(yen(Q,0,20))}",f"{f1(yen(C,20,99))} → {f1(yen(Q,20,99))}",yz(G(Q,C,10)),yz(G(Q,C,20)),yz(G(Q,C,40)),yz(G(Q,C,65)),f"{SA(C,20)} → {SA(Q,20)}",f"{SA(C,40)} → {SA(Q,40)}",f"{SA(C,65)} → {SA(Q,65)}"])
    return tb(['Uzmanlık','45 silahını takan (4’te)','Yenilgi, Sv 1–19','Yenilgi, Sv 20–65','Güç, Sv 10','Güç, Sv 20','Güç, Sv 40','Güç, Sv 65','Sv 20, saat','Sv 40, saat','Sv 65, saat'],s)
def kart(y): return R.kart(y).replace('| Üç öneriyle |','| Şimdi |').replace('|  | Bugün |','|  | Önce |')
def nadir():
    s=[]
    for ad,Q in(('Önce',T),('Şimdi',A)):
        b=s45(Q); s.append([ad,f"{b['tak']}/{sum(r['y']!='sur' for r in Q)}",'%'+f1(b['kaz']),f"Sv {b['bit']:.0f}",f"{sum(tur(ilk(r,45,'esya')['wr'])=='17' for r in Q)}/{len(Q)}"])
    return tb(['','45 silahını takan','Silah geldiği an kazancı (ortanca)','Ne zamana kadar elde','Sv 45’te 17 silahtan birini kullanan'],s)
if '--ham' in sys.argv:
    print(tablo()); print(); print(nadir()); print(R.parcat()); print('15 seti bitiş (dk,Sv) önce',R.t15(T),'şimdi',R.t15(A))
    for y in Y: print('\n###',AD[y]); print(kart(y))
    al=lambda Q,k:med([ilk(r,k,'dk') for r in Q])
    print('ortanca dk 20/40/65 önce',[al(T,k) for k in(20,40,65)],'şimdi',[al(A,k) for k in(20,40,65)]); print('toplam yenilgi',yen(T,0,20),yen(A,0,20),yen(T,20,99),yen(A,20,99)); print('bulunmayan',R.bulunmayan)
