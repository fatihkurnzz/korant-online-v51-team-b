import json,glob,collections,statistics as st
R=[json.loads(l) for f in glob.glob('/dev/shm/k/b6/h/gen/dnfark_silah_*.jsonl') for l in open(f)]; d=collections.defaultdict(list)
for r in R: d[(r['a'],r['sv'],r['b'])].append(.5 if r['w']=='D' else float(r['w']=='A'))
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']; SV=sorted({r['sv'] for r in R}); print(len(R),len(next(iter(d.values()))))
print('',*SV,sep='\t'); K=[]
for y in Y:
    s=[100*(st.mean(d[(y,v,'esilah')])-st.mean(d[(y,v,'iyi')])) for v in SV]; print(y,*[f'{x:+.0f}' for x in s],sep='\t'); K+=[f'{y}|{v}' for v,x in zip(SV,s) if x<=-5]
print(','.join(K))
