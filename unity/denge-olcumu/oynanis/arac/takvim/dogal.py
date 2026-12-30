import glob,os,statistics as st,collections,json
def med(l): return round(st.median(l),1) if l else None
for kol in ('birik','hic','iki','bir'):
    d='/dev/shm/k/eski/'+kol; F=glob.glob(d+'/*.sefer.txt'); ilk=collections.defaultdict(list); gun=collections.defaultdict(list)
    for f in F:
        gor=set()
        for s in open(f):
            a=s.rstrip('\n').split('|')
            if len(a)<6 or a[2] in gor or a[2][0] in'CY': continue
            gor.add(a[2]); z,n=map(int,a[2].split('-')); ilk[(z,n)].append(int(a[1])); gun[(z,n)].append(int(a[0]))
    print(kol,len(F),'karakter; ilk denenen kapı/boss: aşama -> seviye ortanca (en az–en çok), gün')
    print('  ',' '.join(f"{z}-{n}:{med(ilk[(z,n)])}({min(ilk[(z,n)])}-{max(ilk[(z,n)])})g{med(gun[(z,n)])}" for z in(1,2,3,4) for n in(5,10,15,20,25) if ilk[(z,n)]))
    mq=collections.defaultdict(list)
    for f in glob.glob(d+'/*.mq.txt'):
        for s in open(f):
            a=s.split(); 
            if len(a)>=3: mq[a[0]].append((int(a[1]),int(a[2])))
    print('   görev -> gün/seviye:',' '.join(f"{m}:{med([x[0] for x in mq[m]])}/{med([x[1] for x in mq[m]])}" for m in('m12','m25','m28','m24','m33','m35','m34','m36','m38','m39','m40','m37','m41','m43','m45','m46','m48','m44','m56') if mq[m]))
