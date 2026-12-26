import json,glob,sys,collections
R=[json.loads(l) for f in glob.glob(sys.argv[1]+'/tkitkars_*.jsonl') for l in open(f)]
g=collections.defaultdict(lambda:collections.defaultdict(list))
for r in R: g[(r['y'],r['sv'])][r['s']].append(r['p1'])
ys=[]; [ys.append(k[0]) for k in g if k[0] not in ys]; svs=sorted({k[1] for k in g})
for y in ys:
    out=[]
    for sv in svs:
        P=[sum(v)/len(v) for v in g[(y,sv)].values()]; n=len(P); m=sum(P)/n; sd=(sum((x-m)**2 for x in P)/max(1,n-1))**.5; out.append('%d: %%%.0f±%.0f'%(sv,100*m,196*sd/n**.5))
    print((y or 'HEPSİ').ljust(8),'  '.join(out))
