import json, sys, collections
rows = [json.loads(l) for l in open(sys.argv[1])]
H = {0: 40, 1: 36, 2: 32, 3: 28}
g = collections.defaultdict(list); err = 0
for r in rows:
    if 'hata' in r: err += 1; continue
    g[(r['f'], r['tier'])].append(r['first65'])
print('hata', err)
for f in sorted({k[0] for k in g}, reverse=True):
    out = []
    for t in range(4):
        v = g.get((f, t), [])
        ok = [x for x in v if x is not None]
        out.append(f"k{t} n={len(v)} ulas={len(ok)} ort={sum(ok)/len(ok):.3f} (Δ{sum(ok)/len(ok)-H[t]:+.2f})" if ok else f"k{t} n=0")
    print(f, ' | '.join(out))
