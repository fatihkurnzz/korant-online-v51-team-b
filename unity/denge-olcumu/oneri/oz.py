import json,glob,collections,sys,math
W='/dev/shm/k/m/h/'; S='/tmp/claude-0/s/333146627877/scratchpad/denge2/'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
KA=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişan',otaci='Otacı',bozan='Bozan',alaz='Alaz',boran='Boran')
BL=[(1,10),(11,20),(21,30),(31,40),(41,50),(51,59),(60,65)]
def bant(sv): return next(i for i,(a,b) in enumerate(BL) if a<=sv<=b)
def L(*ps): return [json.loads(l) for p in ps for f in sorted(glob.glob(p)) for l in open(f) if l.startswith('{')]
def ort(v): return sum(v)/len(v) if v else float('nan')
def puan(R,anahtar=lambda r:None):
    g=collections.defaultdict(list)
    for r in R:
        p=.5 if r['w']=='D' else float(r['w']=='A'); k=anahtar(r); g[r['a'],k].append(p); g[r['z'],k].append(1-p)
    return g
def sap(R):
    "eşleşme ve seviye başına %50'den ortalama uzaklık yerine: uzmanlık-seviye kutusunun uzaklığı"
    g=puan(R,lambda r:r['sv']); return ort([abs(ort(v)-.5) for v in g.values()])*100
def satir(ad,g,k=None): return ad.ljust(16)+' '.join(f"{100*ort(g[y,k]):6.0f}" for y in Y)
if __name__=='__main__':
    print(' '*16+' '.join(KA[y].rjust(6) for y in Y))
    for dr in sys.argv[1:]:
        R=L(W+dr+'/dnpvp_*.jsonl'); A=[r for r in R]
        print('##',dr,len(R))
        for b in ('zayif','orta','iyi','essiz','ust'):
            r=[x for x in R if x['b']==b]
            if r: print(satir(b,puan(r)),f"| {len(r)} berabere %{100*ort([x['w']=='D' for x in r]):.0f} sapma {sap(r):.1f}")
        for b in ('iyi','essiz'):
            r=[x for x in R if x['b']==b]; g=puan(r,lambda x:bant(x['sv']))
            for i,(a,c) in enumerate(BL):
                if g['sur',i]: print(satir(f'{b} {a}-{c}',g,i),'|',len(g['sur',i]))
