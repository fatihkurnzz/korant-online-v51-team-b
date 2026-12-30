import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/kesif8')
from ortak_k8 import *
for kol in sys.argv[1:] or ['birik']:
    A,E=okuk(kol,YENI),okuk(kol,ESKI); print('==',kol,len(A),len(E)); print('keşif günlük üst, eksik günler, ret, keşifsiz gün:',kesgun(A)); s=[]
    for y in Y+['hepsi']:
        R=g(A,y); Q=[e for e in g(E,y) if (e['y'],e['t']) in {(r['y'],r['t']) for r in R}]
        if not R: continue
        w=lambda Z,k,a:med([sv(r,k)[a] for r in Z if sv(r,k)]); a,b=kes(Q),kes(R)
        s.append([y,len(R),ar([sv(r,50)['gun'] for r in Q])+' → '+ar([sv(r,50)['gun'] for r in R]),ar([sv(r,65)['gun'] for r in Q])+' → '+ar([sv(r,65)['gun'] for r in R]),ok(w(Q,65,'dk')/60,w(R,65,'dk')/60),ok(mn([yen(r,1,50) for r in Q]),mn([yen(r,1,50) for r in R])),ok(mn([yen(r,50,66) for r in Q]),mn([yen(r,50,66) for r in R])),ok(w(Q,49,'akce')/1e6,w(R,49,'akce')/1e6,'.2f'),ok(w(Q,65,'akce')/1e6,w(R,65,'akce')/1e6,'.2f'),ok(a['saat'],b['saat']),ok(a['para']/1000,b['para']/1000,'.0f'),kad(R,'C'),kad(R,'Y'),im(yz(gm(R,65),gm(Q,65)))])
    print(tb(['y','n','gün50','gün65','saat65','yen<50','yen50+','para49','para65','keş sa/gün','keş bin','Ç','Y','güç65 yeni/eski'],s)); print('keşif payı para/xp: eski %.1f/%.2f yeni %.1f/%.2f'%(kespay(E)+kespay(A)))
    try: kural(A if kol!='serbest' else [],[],A); print('kurallar tamam')
    except AssertionError as e: print('KURAL HATASI',e)
