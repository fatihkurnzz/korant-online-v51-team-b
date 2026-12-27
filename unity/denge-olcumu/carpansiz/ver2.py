from tablo import *
def uc(n,f,ks=('acik','sinif','hepsi')): return ' / '.join(yz(kaz(oku(k,n),f)) for k in ks)
def zor():
    yr=[]; [yr.append(r['yer']) for r in oku('acik','dnpve_zor') if r['yer'] not in yr]
    for b in('orta','iyi','essiz'):
        print(b,'bugün / sınıf / hepsi'); print(tb(['']+yr,[[KS[y]]+[uc('dnpve_zor',lambda r:r['b']==b and r['y']==y and r['yer']==q) for q in yr] for y in Y]))
EV=[('1–9',1,9),('10',10,10),('11–20',11,20),('21–30',21,30),('31–40',31,40),('41–50',41,50),('51–59',51,59),('60–65',60,65)]
def sefer():
    for n in('zayif','orta','iyi'):
        print('sefer',n); print(tb(['Seviye']+[e for e,_,_ in EV]+['hepsi'],[[k]+[yz(kaz(oku(k,'sefer_'+n),lambda r:a<=r['sv']<=b)) for _,a,b in EV]+[yz(kaz(oku(k,'sefer_'+n)))] for k in K]))
        print(tb(['Sv 10+']+list(KS.values()),[[k]+[yz(kaz(oku(k,'sefer_'+n),lambda r:r['y']==y)) for y in Y] for k in K]))
        print(tb(['Tür','mob','gate','boss'],[[k]+[yz(kaz(oku(k,'sefer_'+n),lambda r:r['tur']==t)) for t in('mob','gate','boss')] for k in K]))
    print('ortageri',{k:yz(kaz(oku(k,'sefer_ortageri'))) for k in K})
def tur():
    for n in('tur1_c','tur2_y','tur1_corta','tur2_yorta'): print(tb([n]+list(KS.values()),[[k]+[yz(kaz(oku(k,n),lambda r:r['y']==y)) for y in Y] for k in K]))
def derin():
    for k0,ks in(('depth',(5,15,30,45,60)),('kule',(1,20,40,60,80,100)),('yemin',None)):
        if ks is None: print(tb([k0]+list(KS.values()),[[k]+[yz(kaz(oku(k,'derin_d'),lambda r:r['k']==k0 and r['y']==y)) for y in Y] for k in K])); print({k:yz(kaz(oku(k,'derin_d'),lambda r:r['k']==k0)) for k in K}); continue
        print(tb([k0]+[str(q) for q in ks],[[KS[y]]+[uc('derin_d',lambda r:r['k']==k0 and r['kat']==q and r['y']==y) for q in ks] for y in Y]))
def takim():
    for k0 in('anit','banner','siege'): print(tb([k0]+list(KS.values()),[[k]+[yz(kaz(oku(k,'takim_t'),lambda r:r['k']==k0 and r['y']==y)) for y in Y] for k in K]))
def oda():
    kd=[]; [kd.append(r['kad']) for r in oku('acik','oda_o') if r['kad'] not in kd]
    print(tb(['kadro','dalga açık','dalga hepsi','bey açık','bey hepsi','tur','tur h','ölen','ölen h'],[[q]+[yz(kaz(oku(k,'oda_o'),lambda r:r['kad']==q and r['evre']==e)) for e in('wave','boss') for k in('acik','hepsi')]+[round(ort(r['t'] for r in oku(k,'oda_o') if r['kad']==q and r['evre']=='boss')) for k in('acik','hepsi')]+[round(ort(r['olen'] for r in oku(k,'oda_o') if r['kad']==q and r['evre']=='boss'),1) for k in('acik','hepsi')] for q in kd]))
if __name__=='__main__': [globals()[f]() for f in sys.argv[1:]]
