import glob,json,collections,statistics as st,re
Y='sur yaran agu nisanci otaci bozan alaz boran'.split()
# 45 parçalarının Sv 65'te kalan türleri + set ne zaman takılıyor
yuva={'zırh':('helm','chest','legs','gloves','boots'),'takı':('ear1','ear2','ring1','ring2','neck','belt'),'silah':('wr','wl')}
c=collections.Counter(); n=0
for f in glob.glob('setli/*.son.json'):
    j=json.load(open(f)); n+=1; it={x['id']:x for x in j['items']}; eq=j['heroes']['h0']['eq']
    for t,y in yuva.items():
        for q in y:
            x=it.get(eq.get(q)); 
            if x and x.get('gs'): c[(t,x['gs'])]+=1
print('Sv65 kalan',{k:round(v/n,2) for k,v in c.items()})
# sınıf başına toplam en çok takılı ve son parça
# set ilk/son geliş görevi
d=collections.defaultdict(list)
for f in glob.glob('setli/*.set.txt'):
    s=collections.defaultdict(list)
    for l in open(f):
        x=l.split('|')
        if x[2]=='AL': s[x[3]].append((int(x[1]),int(x[0])))
    for k,v in s.items(): d[k].append((v[0],v[-1],len(v)))
for k,v in d.items(): print(k,'ilk',collections.Counter(a[0][0] for a in v),'son',sorted(collections.Counter(a[1][0] for a in v).items()),'gün',collections.Counter(a[1][1] for a in v),'adet',collections.Counter(a[2] for a in v))
# son dakika: set tamamlanınca toplam oyun dakikası
def sure(f):
    return {int(l.split('|')[0]):float(l.split('|')[2]) for l in open(f)}
for k,sv in(('15',10),('25',25),('45',42)):
    print(k,round(st.median(o[min(q for q in o if q>=sv)] for o in map(sure,glob.glob('setli/*.sv.txt')))),'dk')
# Örs: yok olan
import itertools
for k in('setli','setsiz'):
    r=[json.loads(open(f).readlines()[-1]) for f in glob.glob(f'{k}/*.gun.jsonl')]
    print(k,'yok olan takılı/yedek',round(st.mean(x['kay'][0] for x in r),1),round(st.mean(x['kay'][1] for x in r),1),{q:[sum(x['ors'].get(q,[0,0])[i] for x in r) for i in(0,1)] for q in '4567'},'köz al',sum(x['kozAl'] for x in r))
