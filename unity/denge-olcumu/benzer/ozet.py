import json,glob,collections
R=[json.loads(l) for f in glob.glob('/tmp/claude-0/s/333146627877/scratchpad/benzer/ham/benzer_*.jsonl') for l in open(f) if l.endswith('\n')]
k=collections.defaultdict(list)
for r in R: k[r['b'],r['sv']].append(r)
AD={'yok':'takısız','yerel':'o seviyenin normal takısı','0':'Kırık %30','1':'Eski %40','2':'Onarılmış %60','essiz':'eşsiz'}
print(len(R))
for b in AD:
    print(f'{AD[b]:28}',*(f"Sv{s}: %{100*sum((r['w']=='A')+.5*(r['w']=='D') for r in k[b,s])/max(1,len(k[b,s])):3.0f} can {sum(r['can'] for r in k[b,s])/max(1,len(k[b,s])):5.0f} def {sum(r['def'] for r in k[b,s])/max(1,len(k[b,s])):4.0f} ({len(k[b,s])})" for s in (10,16,26,36)),sep=' | ')
