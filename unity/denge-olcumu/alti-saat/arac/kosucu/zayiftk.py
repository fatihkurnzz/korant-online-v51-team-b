import json,collections,statistics as st,math
E=json.load(open('/dev/shm/k/b6/an2/esya_tablo.json')); print(sorted({k.split('|')[-1] for k in E}),sorted({k.split('|')[3] for k in E}))
k=[k for k in E if k.endswith('|neck')][0]; print(k,E[k][:3],len(E[k]))
for b in('alt','ust'):
  for c in sorted({k.split('|')[3] for k in E if k.endswith('|neck')}):
    D=collections.defaultdict(list)
    for s in('neck','belt','ear','ring'):
        for q in E.get(f'pvp|{b}|sinif|{c}|{s}',[]):
            i=q[0]; t='zayıf '+str(int(i.split(':')[2])+1) if i.startswith('j:') and i.count(':')==2 and not i.split(':')[1] in('neck','belt','ear','ring') else ('eşsiz' if i.startswith('u:') else 'sıradan'); D[t].append((q[2],q[3]))
            if i.startswith('j:') and i.count(':')==3: D['x4'].append((q[2],q[3]))
    print(b,c,{t:(len(v),round(st.mean(a for a,_ in v),3)) for t,v in sorted(D.items())})
print([q[0] for q in E[k] if q[0].startswith('j:')][:40])
