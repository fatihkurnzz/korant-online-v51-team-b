import sys,io,contextlib,json,collections,glob
sys.path.insert(0,'/dev/shm/k/oy_gs')
with contextlib.redirect_stdout(io.StringIO()): from tablo_gs import *
L=json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json'))
E={e['kimlik']:e['ad'] for e in L if e.get('essizKarari')=='eşsiz sayılır' and e['grup']=='silahlar'}
# aynı zar denetimi: ilk koşunun sv satırlarıyla birebir mi
ay=fa=0
for f in glob.glob('/dev/shm/k/oy_gs/kay/c/*.sv.txt'):
    a=open(f).read().split('\n')[:-1]; b=open(f.replace('/kay/c/','/setli/')).read().split('\n')[:len(a)]
    if a==b: ay+=1
    else: fa+=1; print('FARKLI',f.split('/')[-1])
print('ilk koşuyla birebir',ay,'farklı',fa)
c=collections.Counter(); hangi=collections.Counter(); t=[]; yok=0
for f in sorted(glob.glob('/dev/shm/k/oy_gs/kay/c/*.olay.txt')):
    e=[l.rstrip('\n').split('|') for l in open(f) if '|elde|' in l]; e=[(int(x[1]),*x[3].split('~')) for x in e]
    q=[x for x in e if x[0]>=40]
    if not q: yok+=1; print('40a varmadı',f); continue
    x=q[0]; es=x[1] in E; c[(es,x[3])]+=1; hangi[(E.get(x[1],x[2]),x[3])]+=1
    if es: i=[y for y in e if y[1]==x[1]]; t.append(i[0][0])
print(c); print(hangi); print('ilk ele geçen Sv',sorted(t))
al=collections.Counter()
for f in glob.glob('/dev/shm/k/oy_gs/kay/c/*.olay.txt'):
    for b,k in {tuple(l.rstrip().split('|')[3].split('~')[i] for i in(0,2)) for l in open(f) if '|elde|' in l}:
        if b in E: al[k]+=1
print('eşsiz sayılan, kuşanıldığı her sefer kaynağı',al)
