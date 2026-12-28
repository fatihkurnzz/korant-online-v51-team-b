# Her seviyede sınıf dengesi: 1'e 1 ve yaratık
import json,glob,collections,statistics as st,sys
H='/dev/shm/k/b6/h/sev/'; Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']; BD=[(10,10),(11,20),(21,30),(31,40),(41,50),(51,59),(60,65)]
def oku(ad): return [json.loads(l) for f in sorted(glob.glob(H+ad+'_[0-9]*.jsonl')) for l in open(f) if l.endswith('}\n')]
def pvp(R):
    d=collections.defaultdict(list)
    for r in R:
        s=.5 if r['w']=='D' else float(r['w']=='A'); d[(r['a'],r['sv'])].append(s); d[(r['z'],r['sv'])].append(1-s)
    return d
def bant(d,y,a,b): v=[x for l in range(a,b+1) for x in d.get((y,l),[])]; return (100*st.mean(v),len(v)) if v else (None,0)
if __name__=='__main__':
    for ad in('dnpvp_iyi','dnpvp_essiz','dnpvp_zayif'):
        R=oku(ad); d=pvp(R); print('##',ad,len(R)); print('',*[f'{a}-{b}' for a,b in BD],sep='\t')
        for y in Y: print(y,*[('-' if bant(d,y,a,b)[0] is None else f'{bant(d,y,a,b)[0]:.0f}({bant(d,y,a,b)[1]})') for a,b in BD],sep='\t')
        J=[]
        for y in Y:
            for l in range(12,64):
                a,b=bant(d,y,l-2,l-1),bant(d,y,l,l+1)
                if a[1]>60 and b[1]>60: J.append((b[0]-a[0],y,l))
        J.sort(key=lambda q:-abs(q[0])); print('sıçrama',[(f'{x:+.0f}',y,l) for x,y,l in J[:14]])
    for ad in('dnpve_iyi','dnpve_essiz','dnpve_zayif'):
        R=oku(ad); d=collections.defaultdict(list)
        for r in R: d[(r['y'],r['sv'],r['yer'])].append(float(r['w']=='A'))
        print('##',ad,len(R))
        for yer in('+0','+5','+10'):
            print(yer,*[f'{a}-{b}' for a,b in BD],sep='\t')
            for y in Y: print(y,*[(lambda v:f'{100*st.mean(v):.0f}({len(v)})' if v else '-')([x for l in range(a,b+1) for x in d.get((y,l,yer),[])]) for a,b in BD],sep='\t')
