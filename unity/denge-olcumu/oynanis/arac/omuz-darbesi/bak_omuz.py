# kol başına Sur Bekçisi: Sv aralıklarına göre yenilgi, varış süreleri, yetenek düzeni
import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri')
import json,glob
from sinif_on import *
A=[(20,25),(25,30),(30,37),(37,46)]
for kol in sys.argv[1:]:
    R=[r for r in oku2(kol) if r['y']=='sur']
    print(kol,len(R),'yenilgi 20-45:',[sum(round(yen([r],a,b)) for a,b in A) for r in R],'| aralık toplam',[sum(round(yen([r],a,b)) for r in R) for a,b in A],'| Sv30/40/45 dk',[round(med([ilk(r,k,'dk') or 0 for r in R])) for k in(30,40,45)])
    for f in sorted(glob.glob(f'/dev/shm/k/oy_gs/k/{kol}/sur-1.gun.jsonl')):
        for l in list(open(f))[:3]: d=json.loads(l); print('   ',d['gun'],d['sv'],d['tree'],d['act'])
