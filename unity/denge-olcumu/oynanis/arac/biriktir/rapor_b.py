import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/biriktir')
from oku_b import *
V='/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/'
ES={e['kaynakAdi']:e['ad'] for e in json.load(open(V+'esyalar.json')) if e.get('kaynakAdi')}; bul=set()
def tr(s):
    m=re.match(r'(.*?)( \+\d+)?$',s); a=ES.get(m[1])
    if not a: bul.add(m[1]); return s
    return a+(m[2] or '')
YV=[('wr','Sağ el'),('wl','Sol el'),('chest','Göğüslük'),('legs','Dizlik'),('helm','Miğfer'),('gloves','Eldiven'),('boots','Çizme'),('neck','Kolye'),('ear1','Küpe 1'),('ear2','Küpe 2'),('ring1','Yüzük 1'),('ring2','Yüzük 2'),('belt','Kemer')]
f=lambda v,b='.1f':'-' if v is None else format(v,b).replace('.',',')
mn=lambda l:sum(l)/len(l) if l else None
M=lambda v:'-' if v is None else f(v/1e6,'.1f')
def tb(b,s): return '\n'.join(['| '+' | '.join(b)+' |','|'+'---|'*len(b)]+['| '+' | '.join(map(str,x))+' |' for x in s])
def yen(r,a,b,k='o'): return sum(x[5]=='0' and a<=int(x[1])<b and (x[2][0] in 'CY')==(k!='o') and (k=='o' or x[2][0]==k) for x in r['sefer'])
def top(o,g=0):  # Örs toplamı
    return sum(v[g] for v in o.values())
def son65(r): return next((d for d in r['gun'] if d['sv']>=65),r['gun'][-1])
def g50(r): return next((d for d in r['gun'] if d['sv']>=50),None)
def yerler(R,a,b,n=3):
    c=collections.Counter(x[2] for r in R for x in r['sefer'] if x[5]=='0' and a<=int(x[1])<b and x[2][0] not in 'CY'); return ', '.join(f'{k} ({v})' for k,v in c.most_common(n)) or 'yok'
def kad(R,h):  # Çetin/Yaman'ı bitiren sayısı ve 65 sonrası gün ortancası
    L=[]
    for r in R:
        for x in r['olay']:
            m=re.match(('Çetin' if h=='C' else 'Yaman')+r' bitti, 65 sonrası (\d+)',x[3]) if x[2]=='kademe' else None
            if m: L.append(int(m[1]))
    return f"{len(L)}/{len(R)}"+(f", {med(L):.0f}. gün" if L else '')
def sinirson(R): return ', '.join(sorted(collections.Counter(r['gun'][-1]['sinir'] for r in R)))
def ozet(A):
    s=[]
    for y in Y+['hepsi']:
        R=[r for r in A if y in(r['y'],'hepsi')]
        if not R: continue
        w=lambda k,a:med([sv(r,k)[a] for r in R if sv(r,k)])
        s.append([AD.get(y,'**Hepsi**'),*(f"{w(k,'gun'):.0f}. gün" if w(k,'gun') else '-' for k in(20,40,50,65)),f(w(65,'dk')and w(65,'dk')/60),f(mn([yen(r,1,20) for r in R])),f(mn([yen(r,20,50) for r in R])),f(mn([yen(r,50,66) for r in R])),M(w(50,'akce')),M(w(65,'akce')),kad(R,'C'),kad(R,'Y')])
    return tb(['Uzmanlık','Sv 20','Sv 40','Sv 50','Sv 65','Sv 65’e oynanan saat','Yenilgi Sv 1–19','Sv 20–49','Sv 50–65','Para Sv 50 (milyon)','Para Sv 65 (milyon)','Çetin biten','Yaman biten'],s)
def ors(A,son=son65):
    s=[]
    for y in Y+['hepsi']:
        R=[r for r in A if y in(r['y'],'hepsi')]
        if not R: continue
        o=collections.defaultdict(lambda:[0,0])
        for r in R:
            for h,(a,b) in orsay(son(r)).items(): o[h][0]+=a; o[h][1]+=b
        hc=lambda h:f"{o[h][0]/len(R):.1f} / {o[h][1]/len(R):.1f}".replace('.',',') if h in o else '-'
        s.append([AD.get(y,'**Hepsi**'),f(top(o)/len(R)),*(hc(h) for h in range(3,8)),f(mn([son(r)['kay'][0] for r in R])),f(mn([son(r)['kay'][1] for r in R])),f(mn([son(r)['oh'][0]/1000 for r in R]),'.0f')])
    return tb(['Uzmanlık','Basış','+3 (deneme/tutan)','+4','+5','+6','+7','Yok olan takılı eşya','Yok olan yedek','Örs harcı (bin)'],s)
def kesif(A):
    s=[]
    for y in Y+['hepsi']:
        R=[r for r in A if y in(r['y'],'hepsi')]
        if not R: continue
        D=[son65(r) for r in R]; s.append([AD.get(y,'**Hepsi**'),f(mn([d['kesif'][0]/d['gun'] for d in D])),f(mn([d['kesif'][2]/60/d['gun'] for d in D])),M(mn([d['kesif'][4] for d in D])),f(mn([100*d['kesif'][3]/2/max(1,1) for d in D])/1000,'.0f'),f(mn([d['toplu'] for d in D]),'.0f')])
    return tb(['Uzmanlık','Günde keşif','Günde keşif saati','Keşiften para (milyon)','kx','Bütün günlük görevleri bitirdiği gün'],s)
def esya(R,k,yv):
    c=collections.Counter()
    for r in R:
        z=sv(r,k)
        if z and yv in z['esya']: c[tr(z['esya'][yv][0])]+=1
    return ', '.join(a+(f' ({n})' if n>1 else '') for a,n in c.most_common(4)) or 'boş'
def arti(R,k,yv=None):
    L=[]
    for r in R:
        z=sv(r,k)
        if z: L+=[v[1] for a,v in z['esya'].items() if (a in('wr','wl') if yv=='s' else a in('chest','legs','helm','gloves','boots') if yv=='z' else True)]
    return mn(L)
def kart(R,k=(50,65)):
    return tb(['','Sv 50','Sv 65'],[[ad]+[esya(R,q,yv) for q in k] for yv,ad in YV if any(sv(r,q) and yv in sv(r,q)['esya'] for r in R for q in k)])
def cift(A,C):  # aynı karakterin iki kolu: güç oranı, yenilgi, para, süre
    s=[]
    for y in Y+['hepsi']:
        P=[(a,c) for a in A for c in C if (a['y'],a['t'])==(c['y'],c['t']) and y in(a['y'],'hepsi')]
        if not P: continue
        g=lambda k:mn([sv(c,k)['guc']-sv(a,k)['guc'] for a,c in P if sv(a,k) and sv(c,k)])
        s.append([AD.get(y,'**Hepsi**'),*(('-' if g(k) is None else f(g(k),'+.2f')) for k in(20,30,40,50,60,65)),*(f"{f(mn([yen(a,p,q) for a,c in P]))} → {f(mn([yen(c,p,q) for a,c in P]))}" for p,q in((1,20),(20,50),(50,66))),f"{M(mn([sv(a,50)['akce'] for a,c in P if sv(a,50)]))} → {M(mn([sv(c,50)['akce'] for a,c in P if sv(c,50)]))}",f"{M(mn([son65(a)['akce'] for a,c in P]))} → {M(mn([son65(c)['akce'] for a,c in P]))}",f"{f(mn([sv(a,65)['gun'] for a,c in P if sv(a,65)]))} → {f(mn([sv(c,65)['gun'] for a,c in P if sv(c,65)]))}",f"{kad([a for a,c in P],'C')} → {kad([c for a,c in P],'C')}",f"{kad([a for a,c in P],'Y')} → {kad([c for a,c in P],'Y')}"])
    return tb(['Uzmanlık','güç20','30','40','50','60','65','yen1-19','yen20-49','yen50-65','para50','para65','gün65','Çetin','Yaman'],s)
def gelir(A,son=son65,bas=None):
    G=collections.Counter(); H=collections.Counter()
    for r in A:
        d=son(r); 
        if d is None: continue
        for k,(a,g,x,y_) in d['df'].items(): G[k]+=a/len(A); H[k]+=g/len(A)
    return G,H
if __name__=='__main__':
    A=oku(sys.argv[1],'--hepsi' in sys.argv); print(len(A),'karakter')
    print(ozet(A)); print(); print(ors(A)); print(); print(kesif(A)); print()
    for r in A: r['bek']=[x for x in r['olay'] if x[2]=='tekbasis']
    print('tek basış:',collections.Counter(len(r['bek']) for r in A), collections.Counter(re.search(r'\((.*?)\)$',x[3])[1] for r in A for x in r['bek']))
    G,H=gelir(A); print('GELİR',[(k,round(v/1000)) for k,v in G.most_common(14)]); print('GİDER',[(k,round(v/1000)) for k,v in H.most_common(12)])
    G,H=gelir(A,g50); print('GELİR50',[(k,round(v/1000)) for k,v in G.most_common(14)]); print('GİDER50',[(k,round(v/1000)) for k,v in H.most_common(12)])
    for y in Y:
        R=[r for r in A if r['y']==y]
        if R: print('\n##',AD[y],'| yenilgi 1-19:',yerler(R,1,20),'| 20-49:',yerler(R,20,50),'| 50-65:',yerler(R,50,66),'| son sınır',sinirson(R)); print(kart(R)); print('ortalama artı silah/zırh Sv 50',f(arti(R,50,'s')),f(arti(R,50,'z')),'Sv 65',f(arti(R,65,'s')),f(arti(R,65,'z')))
    for k in sys.argv[2:]:
        if k[0]!='-': print('\n=== ',sys.argv[1],'→',k); print(cift(A,oku(k,'--hepsi' in sys.argv)))
    print('adı bulunmayan',bul)
