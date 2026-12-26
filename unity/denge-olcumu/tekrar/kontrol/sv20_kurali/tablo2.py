import json,collections,os
D='/tmp/claude-0/s/333146627877/scratchpad/denge2/kk/ham/dnpvp_%s_0.jsonl'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
def o(t):
    c=collections.defaultdict(list)
    for l in open(D%t):
        r=json.loads(l)
        for y in(r['a'],r['z']): c[y].append(.5 if r['w']=='D' else 1 if (r['w']=='A')==(y==r['a']) else 0)
    return c
if __name__=='__main__':
    print(' '*9+' '.join(f'{y:>11}' for y in Y))
    for p in('','e'):
        for l in(12,14,16,18,19,20):
            try: a,b=o(f'{p}once_{l}'),o(f'{p}sonra_{l}'); assert len(a['agu'])==84==len(b['agu'])
            except Exception as e: print(p,l,'yok',e); continue
            print(f'{p or "i"} Sv {l:4} '+' '.join(f'{100*sum(a[y])/len(a[y]):4.0f} → {100*sum(b[y])/len(b[y]):3.0f} ' for y in Y))
