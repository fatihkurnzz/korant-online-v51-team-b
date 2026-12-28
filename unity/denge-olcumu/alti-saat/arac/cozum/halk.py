# iki halk arasında fark var mı: karakter başına kazanma oranı, uzmanlık ortalaması çıkarılmış
import json,glob,collections,statistics as st
A='/dev/shm/k/b6/anh/'
R=[json.loads(l) for f in glob.glob('/dev/shm/k/b6/et/meydan_[0-9]*.jsonl') for l in open(f)]; print(list(R[0]))
for lv in(20,30,40,50,60,65):
    d=collections.defaultdict(list)
    for r in R:
        if r['lv']!=lv: continue
        s=.5 if r['w']=='D' else float(r['w']=='A'); ot='ocak' if r['hl']=='sancak' else 'sancak'
        d[(r['y'],r['hl'])].append(s); d[(r['z'],ot)].append(1-s)
    Y=sorted({k[0] for k in d}); F=[st.mean(d[(y,'sancak')])-st.mean(d[(y,'ocak')]) for y in Y]; print(lv,'Elentha-Kragmir farkı ort',round(100*st.mean(F)),'uzmanlık',{y:round(100*f) for y,f in zip(Y,F)},'z',round(st.mean(F)/(st.stdev(F)/8**.5),1))
    # donanım karşılaştırması
    G=collections.defaultdict(list)
    for f in glob.glob(A+f'*-{lv}.json'):
        b=f.split('/')[-1].split('-'); p=json.load(open(f)); h=p['heroes']['h0']; I={i['id']:i for i in p['items']}; q=[I[x] for x in h['eq'].values() if x in I]
        G[b[1]].append((sum(i.get('p',0) for i in q),len(q),sum(1 for i in q if str(i['b']).startswith('u:')),p.get('day',0) if not isinstance(p.get('day'),dict) else 0,sum(h['pts'].values()),sum(h['tree'].values()),sum((p.get('hall') or {}).values()),len((p.get('collection') or {}).get('items',[])),h.get('lv') or p.get('lvl') or 0, len(h.get('act') or [])))
    for k,v in G.items(): print('   ',k,len(v),'artı toplamı %.1f parça %.1f eşsiz %.1f puan %.1f ağaç %.1f zafer %.1f koleksiyon %.1f'%tuple(st.mean(x[i] for x in v) for i in(0,1,2,4,5,6,7)))
# karakterleri yeniden örnekleyerek gerçek belirsizlik (savaş değil karakter sayısı esas)
import random
print(set(r['sv'] for r in R if r['lv']==20)); random.seed(1)
for lv in(20,30,40,50,60,65):
    M=collections.defaultdict(list)
    for r in R:
        if r['lv']!=lv: continue
        s=.5 if r['w']=='D' else float(r['w']=='A'); k=((r['y'],r['s0']),(r['z'],r['s1'])) if 's0' in r else ((r['y'],r['sv']),(r['z'],r['zsv']))
        if r['hl']=='sancak': M[k].append(s)
        else: M[(k[1],k[0])].append(1-s)
    print(lv,len(M),'çift; örnek',list(M)[0])
