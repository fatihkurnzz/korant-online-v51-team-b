# %30 / %40 / %60 gücündeki takılar: tür ortalaması (her satır 3 sınıf grubu × o yuvadaki parçalar)
import json as _j
_E=_j.load(open('/dev/shm/k/b6/an2/esya_tablo.json'))
def _zt(b,s,tur):
    v=[]
    for c in('fiz','buyu','sif'):
        for q in _E[f'pvp|{b}|sinif|{c}|{s}']:
            i=q[0].split(':'); z=i[0]=='j' and i[1] not in('neck','belt','ear','ring')
            k='u' if i[0]=='u' else ('z'+i[2] if z else 's')
            if k==tur: v.append((q[2],q[3]))
    return (st.mean(a for a,_ in v),math.sqrt(sum(e*e for _,e in v))/len(v),len(v)) if v else None
import math
_YV=[('neck','Kolye'),('belt','Kemer'),('ear','Küpe'),('ring','Yüzük')]; _TR=[('s','Sıradan'),('z0','%30’luk'),('z1','%40’lık'),('z2','%60’lık'),('u','Eşsiz')]
_z=lambda x:(('+' if round(x)>0 else '−' if round(x)<0 else '')+str(abs(round(x))))
t_zayiftk=tab(['']+[a for _,a in _TR],[[ad]+[_z(st.mean(_zt(b,s,k)[0] for b in('alt','ust'))) for k,_ in _TR] for s,ad in _YV])
