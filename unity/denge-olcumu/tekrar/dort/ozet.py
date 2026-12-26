import json,glob,sys,math,collections
e=sys.argv[1]; R=[json.loads(l) for f in glob.glob(f'ham/k_{e}/*.jsonl') for l in open(f)]
g=collections.defaultdict(list)
for r in R: g[(r['sv'],r['s'])].append(r['p1'])
def oz(P):
    n=len(P); m=sum(P)/n; sd=(sum((x-m)**2 for x in P)/max(1,n-1))**.5; return 100*m,196*sd/n**.5
allp=[sum(v)/len(v) for v in g.values()]
t=' '.join('Sv%d %.0f'%(sv,100*sum(sum(v)/len(v) for k,v in g.items() if k[0]==sv)/sum(1 for k in g if k[0]==sv)) for sv in sorted({k[0] for k in g}))
m,h=oz(allp); print(f"{e}: P1 %{m:.1f} ± {h:.1f} ({len(R)} savaş) | {t} | raunt {sum(r['r'] for r in R)/len(R):.1f} yıkım {sum(r['yik'] for r in R)/len(R):.2f} | {sys.argv[2]}")
