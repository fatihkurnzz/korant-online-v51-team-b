SESSIZ=1
exec(open('/tmp/claude-0/s/333146627877/scratchpad/denge6/tablo6.py').read().split("if __name__=='__main__'")[0])
for b in('ezirh','esilah','etaki'):
    d=collections.defaultdict(list)
    for (q,v,k),L in DF.items():
        if k==b: d[v].append(100*(st.mean(L)-st.mean(DF[(q,v,'iyi')])) if DF.get((q,v,'iyi')) else None)
    print(b,{v:(round(st.mean(x for x in L if x is not None)),len(L)) for v,L in sorted(d.items())})
print({k:len(v) for k,v in DF.items() if k[0]=='sur' and k[1] in(56,59,62,65)}); print(set(k[2] for k in DF))
