# Çarpansız ölçümün tabloları: açık (ham/), sinif (hc/ham_sinif/), hepsi (hc/ham_hepsi/)
import json,glob,collections,sys
from collections import defaultdict as dd
S='/tmp/claude-0/s/333146627877/scratchpad/denge2/'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
ACK=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
KS=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alaz',boran='Boran')
BA=dict(zayif='Zayıf',orta='Orta',iyi='İyi normal',essiz='Eşsiz +5',ust='Eşsiz +9')
K=dict(acik='ham/',sinif='hc/ham_sinif/',hepsi='hc/ham_hepsi/'); K2=dict(acik='hc/ham2/acik/',sinif='hc/ham2/sinif/',hepsi='hc/ham2/hepsi/')
SV=[10,16,26,36,46,56,65]
_c={}
def oku(k,n,ek=True):
    if (k,n,ek) in _c: return _c[k,n,ek]
    R=[]
    for f in sorted(glob.glob(S+K[k]+n+'_[0-9].jsonl')+(glob.glob(S+K[k]+n+'_ek_[0-9].jsonl') if k=='acik' and ek else [])):
        for l in open(f):
            if l[:1]=='{':
                try: R.append(json.loads(l))
                except Exception: print('bozuk satır',f,file=sys.stderr)
    _c[k,n,ek]=R; return R
def okuk(p): 
    R=[]
    for f in sorted(glob.glob(S+p)):
        for l in open(f):
            if l[:1]=='{': R.append(json.loads(l))
    return R
def ort(v): v=list(v); return sum(v)/len(v) if v else None
def yz(x): return '·' if x is None else f'%{int(100*x+.5)}'
def ok(a,b): return f'{yz(a)} → {yz(b)}'
def tb(bas,sat): return '| '+' | '.join(bas)+' |\n|'+'---|'*len(bas)+'\n'+'\n'.join('| '+' | '.join(map(str,s))+' |' for s in sat)+'\n'
def p(r,w='A'): return 1 if r['w']==w else .5 if r['w'] not in('A','B') else 0
def cift(R,a='a',b='z'):
    W=dd(list)
    for r in R:
        q=p(r); W[r.get('b'),r['sv'],r[a],r[b]].append(q); W[r.get('b'),r['sv'],r[b],r[a]].append(1-q)
    return W
def pay(W,b,svs,y,rak=Y): return ort(ort(W[b,s,y,z]) for s in svs for z in rak if z!=y and (b,s,y,z) in W)
def kaz(R,f=lambda r:True): return ort(r['w']=='A' for r in R if f(r))
def bin_(x): return f'{round(x):,}'.replace(',','.')
