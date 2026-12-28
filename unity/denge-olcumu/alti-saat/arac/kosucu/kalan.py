import re,collections
def k_(s):
    m=re.search(r'olc.sh (\S+) (\S+) \d+ \d+ (\S+) \d+ ?(\S*)',s)
    if m: return m.group(1,3,4)
    m=re.search(r'kvs.sh (\d) (\w+)',s)
    if m: return m.group(0)
    return s.split()[1]
d=collections.defaultdict(lambda:[0,0])
for l in open('/dev/shm/k/b6/ilerleme.txt'):
    m=re.match(r'[\d:]+ (\d+) (\d+)sn (.*)',l)
    if m: d[k_(m[3])][0]+=1; d[k_(m[3])][1]+=int(m[2])
A={k:v[1]/v[0] for k,v in d.items()}; c=collections.Counter(k_(l) for l in open('/dev/shm/k/b6/q.txt') if l.strip()); t=0
V={'kvs.sh 0 takim':420,'kvs.sh 0 pve':140,'kvs.sh 0 olay':400,'kvs.sh 1 meydan':67,'kvs.sh 0 nobet':60}
for k,n in c.items(): x=A.get(k) or V.get(k,250); t+=n*x; print(k,n,round(x),'' if k in A else '(tahmin)')
print('kalan çekirdek-saat',round(t/3600,1))
