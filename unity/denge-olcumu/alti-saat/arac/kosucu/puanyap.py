# oyunun hazır yetenekleri aynı kalır, yalnız nitelik puanları değişir: can2 = 2/3 can + 1/3 ana, ana2 = 1/3 can + 2/3 ana, can3 = hepsi can
import json,glob,collections
ANA=dict(sur='str',yaran='str',agu='dex',nisanci='dex',otaci='int',bozan='int',alaz='mp',boran='mp'); AG=dict(sur='siper',yaran='hucum',agu='hancer',nisanci='yay',otaci='kutsama',bozan='lanet',alaz='ates',boran='yildirim')
V=collections.defaultdict(collections.Counter)
for m in('pvp','pve'):
    for f in glob.glob(f'/dev/shm/k/b6/h/gen/gnyap_{m}_*.jsonl'):
        for l in open(f):
            try: r=json.loads(l)
            except Exception: continue
            for y,A in ((r['a'],r['A']),)+(((r['z'],r['B']),) if 'B' in r else ()):
                if A['kt']=='v': V[(y,r['sv'],m)][(A['pts'],A['tree'],A['kit'])]+=1
S={k:open(f'/dev/shm/k/b6/yapi_{k}.txt','w') for k in('can2','ana2','can3')}
for (y,sv,m),c in sorted(V.items()):
    (pts,tree,kit),n=c.most_common(1)[0]; t={a.split(':')[0]:float(a.split(':')[1]) for a in tree.split(',') if a}; f=t.get(AG[y],0)/sum(t.values())
    if sv in(16,65): print(y,sv,m,pts,tree,len(c),n)
    for k,st in(('can2',('vit','vit',ANA[y])),('ana2',(ANA[y],ANA[y],'vit')),('can3',('vit',)*3)): S[k].write(f"YAPI|{y}|{sv}|{m}|{','.join(st)}|{f:.5f}|{kit}\n")
