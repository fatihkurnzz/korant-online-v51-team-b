import sys,os; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/gs64')
from coz import *
B2='/dev/shm/k/oy_gs/k/'
def oku2(kol):
    R=[]
    for f in sorted(glob.glob(B2+kol+'/*.son.json')):
        b=f[:-9]; o=lambda e,n=-1:[l.rstrip('\n').split('|',n) if n>0 else l.rstrip('\n').split('|') for l in open(b+e)]
        sv={}
        for x in o('.sv.txt',11): sv[int(x[0])]=dict(gun=int(x[1]),dk=float(x[2]),guc=float(x[3])/1000,akce=float(x[8]),set=[int(q) for q in x[9].split('/')],esya=json.loads(x[11]))
        R.append(dict(kol=kol,y=os.path.basename(b).rsplit('-',1)[0],t=int(b.rsplit('-',1)[1]),sv=sv,sefer=o('.sefer.txt'),set=o('.set.txt'),olay=o('.olay.txt',3),mq={l.split()[0]:(int(l.split()[1]),int(l.split()[2])) for l in open(b+'.mq.txt')},gun=[json.loads(l) for l in open(b+'.gun.jsonl')]))
    return R
def es(A,C):
    k={(r['y'],r['t']) for r in A}; return [r for r in C if (r['y'],r['t']) in k]
def boss(A,ad):
    n=len(A); s=ad+f' ({n}): '; bas={}
    for a in ('1-5','1-10','1-15','1-20','1-25'):
        il=[];can=[];yen=0
        for r in A:
            q=[x for x in r['sefer'] if x[2]==a]
            if q: il.append(q[0][5]!='0'); yen+=sum(x[5]=='0' for x in q); w=[float(x[7]) for x in q if x[5]!='0'][:1]; can+=w
        s+=f'{a} {sum(il)}/{len(il)} can%{med(can) if can else 0:.0f} yen{yen/n:.1f} | '
    y=[sum(x[5]=='0' and int(x[1])<20 for x in r['sefer']) for r in A]
    return s+f'Sv1-19 yenilgi/kar {sum(y)/n:.1f} | Sv20 dk {med([ilk(r,20,"dk") for r in A]):.0f} Sv30 dk {med([ilk(r,30,"dk") for r in A]):.0f}'
def tamam(r,gs,n):
    l=0
    c=0
    for x in r['set']:
        if x[2]=='AL' and x[3]==str(gs):
            c+=1; l=int(x[1])
    return (c,l)
def dag(A,C,ad):
    n=len(A); g=lambda k:(lambda L:yuzde(st.mean(L)) if L else float('nan'))([a-c for r in A for q in C if (q['y'],q['t'])==(r['y'],r['t']) for a,c in [(ilk(r,k,'guc'),ilk(q,k,'guc'))] if a and c])
    t15=[tamam(r,15,0) for r in A]; t25=[tamam(r,25,0) for r in A]
    y=[sum(x[5]=='0' and int(x[1])<20 for x in r['sefer']) for r in A]
    return f'{ad} ({n}): 15 seti parça {sorted({a for a,_ in t15})} son Sv {med([b for _,b in t15])} dk {med([ilk(r,b,"dk") for r,(_,b) in zip(A,t15)]):.0f} | 25 parça {sorted({a for a,_ in t25})} son Sv {med([b for _,b in t25])} | setsize göre güç % '+' '.join(f'Sv{k}:{g(k):+.0f}' for k in(4,6,8,10,12,14,16,18,20,25,30))+f' | yenilgi {sum(y)/n:.1f} | Sv20 dk {med([ilk(r,20,"dk") for r in A]):.0f}'
