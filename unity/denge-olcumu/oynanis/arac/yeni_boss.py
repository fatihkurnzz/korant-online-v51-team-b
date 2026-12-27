import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/ayrinti.py').read())
import os; KIP=os.environ.get('KIP','yeni/kosu')
def tablo(kip):
    print('=====',kip,'aşama: sınıf → deneme / geçiş Sv / can% / hamle')
    T=collections.OrderedDict()
    for y in Y:
        for r in oku(kip,y):
            den=collections.Counter()
            for x in r['sefer']:
                if x[3] not in('boss','gate','mob'): continue
                den[x[2]]+=1
                if x[5]=='1' and x[3]!='mob': T.setdefault((x[2],x[6],x[3]),{}).setdefault(y,[]).append((den[x[2]],int(x[1]),float(x[7]),float(x[8]),int(x[0])))
    for k in sorted(T,key=lambda k:tuple(map(int,k[0].split('-')))):
        print(k[0],'Sv'+k[1],k[2],' | '.join(f"{y[:3]} {m([a[0] for a in v])}/{m([a[1] for a in v])}/{m([a[2] for a in v])}/{m([a[3] for a in v])}" for y,v in T[k].items()), '| ort deneme',round(st.mean([a[0] for v in T[k].values() for a in v]),1),'oyuncu Sv',m([a[1] for v in T[k].values() for a in v]))
tablo(KIP)
