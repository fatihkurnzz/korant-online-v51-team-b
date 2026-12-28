import json,glob,collections
E=collections.Counter(); K=collections.Counter(); 
for f in glob.glob('/dev/shm/k/b6/h/gen/gnesya_*.jsonl')+glob.glob('/dev/shm/k/b6/h/gen/gnarti_*.jsonl'):
    for l in open(f):
        r=json.loads(l)
        for t in('A','B'):
            v=r.get(t)
            if not isinstance(v,dict): continue
            for k in('wr','wl','z','tk'):
                for p in str(v.get(k,'')).split(','):
                    if ':' in p: E[p]+=1
ex=None
for f in glob.glob('/dev/shm/k/b6/h/gen/gnyap_*.jsonl'):
    for l in open(f):
        r=json.loads(l); ex=ex or r
        for t in('A','B'):
            v=r.get(t)
            if isinstance(v,dict):
                for k,q in v.items():
                    if isinstance(q,str) and ',' in q:
                        for p in q.split(','): K[p]+=1
T=[l.split('|')[1] for l in open('/dev/shm/k/b6/an2/stat.txt') if l.startswith('ST|')]
print('eşya görülen',len(E),'tablodaki',len(T),'hiç görülmeyen',[x for x in T if x not in E][:60],len([x for x in T if x not in E])); print('en az',E.most_common()[-8:]); print(ex); print('yetenek vb.',len(K)); print(sorted(K)[:20])
