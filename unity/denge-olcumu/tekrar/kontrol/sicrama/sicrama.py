import json,collections
D='/tmp/claude-0/s/333146627877/scratchpad/denge2/sic/ham/dnpvp_%s_0.jsonl'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
def o(t):
    c=collections.defaultdict(list)
    for l in open(D%t):
        r=json.loads(l)
        for y in(r['a'],r['z']): c[y].append(1 if (r['w']=='A')==(y==r['a']) and r['w']!='D' else .5 if r['w']=='D' else 0)
    return c
print(' '*13+' '.join(f'{y:>7}' for y in Y))
for l in open('/tmp/claude-0/s/333146627877/scratchpad/denge2/sic/kos.txt'):
    t=l.split()[0]; c=o(t); print(f'{t:13}'+' '.join(f'{100*sum(c[y])/len(c[y]):7.0f}' for y in Y),len(c['agu']))
