import json,sys,collections
def oku(f):
    R=[json.loads(l) for l in open(f) if l.strip()]
    return R
for f in sys.argv[1:]:
    R=oku(f); print('==',f)
    # each path/tier: frontier attempts at gates 3-24..4-2 and level at first win; also Sv60-62 fights
    G=['3-23','3-24','3-25','4-1','4-2']
    t=collections.defaultdict(lambda:[0,0])
    first={}
    lv=collections.defaultdict(list)
    for r in R:
        if r['stage'] in G and r['frontier']:
            k=(r['path'],r['stage']); t[k][0]+=1; t[k][1]+=r['win']
            if r['win'] and (r['path'],r['tier'],r['stage']) not in first: first[(r['path'],r['tier'],r['stage'])]=(r['lvl'],r['day'],r['il'],r['wr'])
        if 60<=r['lvl']<=62 and r['path']=='agu': lv[r['stage'][:1]].append(r['win'])
    paths=sorted({k[0] for k in t})
    for s in G:
        print(s,' '.join(f"{p}:{t[(p,s)][1]}/{t[(p,s)][0]}" for p in paths))
    for p in paths:
        print(p,'3-25 ilk zafer (Sv,gün,EşyaSv,silah) kademe0-3:',[first.get((p,tr,'3-25')) for tr in range(4)])
    print('Ağu Sv60-62 savaş sayısı bölge->(n, zafer%)',{k:(len(v),round(100*sum(v)/len(v))) for k,v in lv.items()})
