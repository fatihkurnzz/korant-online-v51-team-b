import json,glob,collections,sys
def L(p): return [json.loads(l) for f in glob.glob(p) for l in open(f) if l.startswith('{')]
def G(R,al):
    d=collections.defaultdict(list)
    for r in R: d[tuple(r[k] for k in al)].append(tuple(sorted((k,v) for k,v in r.items() if k not in al)))
    return {k:sorted(v) for k,v in d.items()}
S='/tmp/claude-0/s/333146627877/scratchpad/denge2/'
for ad,y,e in (('acik','h/es_acik/dnpvp_0.jsonl',S+'ham/dnpvp_?.jsonl'),('hepsi','h/es_hepsi/dnpvp_0.jsonl',S+'hc/ham_hepsi/dnpvp_?.jsonl')):
    A=G(L(y),('b','sv','a','z')); B=G(L(e),('b','sv','a','z')); n=f=0
    for k,v in A.items():
        n+=len(v); f+=sum((collections.Counter(v)-collections.Counter(B.get(k,[]))).values())
    print(ad,'savas',n,'farkli',f,'eski anahtar var',sum(k in B for k in A),len(A))
for ad,y,e in (('acik pve','h/es_acik/dnpve_0.jsonl',S+'ham/dnpve_?.jsonl'),('hepsi pve','h/es_hepsi/dnpve_0.jsonl',S+'hc/ham_hepsi/dnpve_?.jsonl')):
    al=('b','sv','y','yer','tur'); A=G(L(y),al); B=G(L(e),al); n=f=0
    for k,v in A.items(): n+=len(v); f+=sum((collections.Counter(v)-collections.Counter(B.get(k,[]))).values())
    print(ad,n,'farkli',f)
