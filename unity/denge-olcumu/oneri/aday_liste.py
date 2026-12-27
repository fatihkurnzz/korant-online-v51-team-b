# aday_liste.py <ad> <CY|-> <TO> <parça...>  : ONERI ve BIRIM dosyadan (aday/<ad>.env) okunur
import sys
ad,cy,T=sys.argv[1:4]; par=sys.argv[4:]; on=[l.strip() for l in open(f'aday/{ad}.env') if l.strip()]; J=[]
def e(d,ns,dn,n,*k): J.extend(f"{d} {cy} {s} {ns} {dn} {n} "+' '.join(list(k)+on) for s in range(ns))
d=f'aday_{ad}'
if 'pvp' in par: e(d,8,'dnpvp',8,'_ana',f'TO={T}')
if 'ara' in par: e(d,4,'dnpvp',4,'_ara','DB=iyi,essiz,ust','DL=12,19,29,39,49,52,59,60,62',f'TO={T}'); e(d,4,'dnpvp',4,'_sic','DB=iyi,essiz','DL=18,19,20,21,61,62,63,64',f'TO={T}')
if '4' in par:
    for kip in('anit','banner'):
        for diz in('sinif','serbest'): e(f'{d}/{kip}_{diz}',4,'tana',24,f'KIP={kip}',f'DIZ={diz}','DB=iyi,ust','SV='+('26,36,46,56,65' if kip=='anit' else '46,56,65'),f'KIT1=aday/secim_{kip}.txt',f'TO={int(T)+50000}')
if 'pve' in par: e(d,4,'dnpve',6,'_ana',f'TO={T}'); e(d,4,'dnpve',18,'_zor','ZOR=1',f'TO={T}')
print('\n'.join(J))
