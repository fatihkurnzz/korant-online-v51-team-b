# 64 karakterin Sv 65 kaydından güç kaynağı sökülmüş kopyalar: bonus (Zafer+koleksiyon), takı, silah, hepsi
import json,glob,os,shutil
S={r['y']:r for f in glob.glob('/dev/shm/k/b6/sec_all/*') for r in map(json.loads,open(f)) if r['sv']==65}; K='/dev/shm/k/b6/anh/'
for ad in('bonus','taki','silah','hepsi'):
    os.makedirs(f'/dev/shm/k/b6/an_{ad}',exist_ok=True); n=0
    for f in glob.glob(K+'*-65.json'):
        p=json.load(open(f)); b=f.split('/')[-1]; y=b.split('-')[0]; q=p['heroes']['h0']['eq']; I={i['id']:i for i in p['items']}
        if ad in('bonus','hepsi'): p['hall']={k:0 for k in p['hall']}; p['collection']={**p['collection'],'items':[]}
        if ad in('taki','hepsi'):
            for sl,b2 in zip(('neck','belt','ear1','ear2','ring1','ring2'),S[y]['nt']):
                if q.get(sl) in I: I[q[sl]].update(b=b2,p=2,g=1)
        if ad in('silah','hepsi'):
            for sl,b2 in(('wr',S[y]['nr']),('wl',S[y]['nl'])):
                if b2 and q.get(sl) in I: I[q[sl]].update(b=b2,p=7,g=1)
                elif q.get(sl) and not b2: q[sl]=None
        json.dump(p,open(f'/dev/shm/k/b6/an_{ad}/{b}','w'),ensure_ascii=False,separators=(',',':')); shutil.copy(f.replace('.json','.an.txt'),f'/dev/shm/k/b6/an_{ad}/'); n+=1
    print(ad,n)
