# 4'e 4: takımda bu uzmanlık varken kazanma (serbest ve sınıf dizilişi birlikte)
import json,glob,collections,statistics as st
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
def oku4(kip):
    return [json.loads(l) for dz in('serbest','sinif') for f in glob.glob(f'/dev/shm/k/b6/h/dort/{kip}_{dz}/tana_*.jsonl') for l in open(f) if l.endswith('}\n')]
def pay(R,y,b=None,sv=None):
    v=[]
    for r in R:
        if (b and r['b']!=b) or (sv and r['sv']!=sv): continue
        a,z=r['T1'].split('+').count(y),r['T2'].split('+').count(y); s=.5 if r['w']=='D' else float(r['w']=='1')
        if a!=z: v.append(s if a>z else 1-s)
    return v
if __name__=='__main__':
    for k in('anit','banner'):
        R=oku4(k); print('##',k,len(R))
        for b in('iyi','essiz'):
            print(b,*[26,36,46,56,65,'hepsi'],sep='\t')
            for y in Y: print(y,*[(lambda v:f'{100*st.mean(v):.0f}({len(v)})' if v else '-')(pay(R,y,b,s)) for s in(26,36,46,56,65,None)],sep='\t')
