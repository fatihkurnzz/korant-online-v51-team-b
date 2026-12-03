import hashlib,pathlib,sys,subprocess
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()[:10]
roots={k:pathlib.Path(v) for k,v in (a.split('=') for a in sys.argv[1:])}
names=sorted(set().union(*[{str(p.relative_to(r)) for p in r.rglob('*') if p.is_file()} for r in roots.values()]))
ks=list(roots)
print('dosya'.ljust(22),' '.join(k.ljust(8) for k in ks))
for n in names:
    hs=[sha(roots[k]/n) if (roots[k]/n).is_file() else '-' for k in ks]
    if len(set(hs))>1:
        # etiketle
        lab={};out=[]
        for h in hs: lab.setdefault(h,chr(65+len(lab))) ; out.append(lab[h] if h!='-' else '-')
        dl=[]
        for i in range(1,len(ks)):
            a,b=roots[ks[0]]/n,roots[ks[i]]/n
            if a.is_file() and b.is_file() and hs[0]!=hs[i]:
                r=subprocess.run(['diff',str(a),str(b)],capture_output=True,text=True).stdout
                dl.append(f"{ks[0]}~{ks[i]}:{sum(1 for l in r.splitlines() if l[:1] in '<>')}")
        print(n.ljust(22),' '.join(o.ljust(8) for o in out),' '.join(dl))
