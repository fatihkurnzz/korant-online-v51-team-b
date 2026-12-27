import json,glob,collections
S='/tmp/claude-0/s/333146627877/scratchpad/denge2/'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
AD=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alaz',boran='Boran')
def L(k): 
    r=[]
    for f in sorted(glob.glob(k)):
        for l in open(f):
            l=l.strip()
            if l.startswith('{'): r.append(json.loads(l))
    return r
def ort(v): v=list(v); return sum(v)/len(v) if v else float('nan')
def pvp(R,f=lambda r:True):
    g=collections.defaultdict(list)
    for r in R:
        if not f(r): continue
        p=.5 if r['w']=='D' else 1.0 if r['w']=='A' else 0.0
        g[r['a']].append(p); g[r['z']].append(1-p)
    return {y:(ort(g[y]),len(g[y])) for y in Y}
