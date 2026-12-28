import sys; sys.path.insert(0,'/dev/shm/k/oy_gs')
from coz import *
A=oku('setli');C=oku('setsiz')
def sil(b): return b.startswith('w:') and not b.startswith('w:shield')
def omur(r,gs,sec=None):
    """set parçası başına takılı kaldığı seviye aralığı: {kimlik#n:(ilk,son)}"""
    acik={};o=[]
    for x in r['set']:
        sv=int(x[1])
        if x[3]!=str(gs) or (sec and not sec(x[4])): continue
        k=(x[4],x[6]) if x[2]!='AL' else None
        if x[2]=='TAK': acik.setdefault(x[4],[]).append(sv)
        if x[2]=='CIKAR' and acik.get(x[4]): o.append((x[4],acik[x[4]].pop(0),sv,x[7]))
    for b,l in acik.items(): o+=[(b,s,65,'(hâlâ takılı)') for s in l]
    return o
if __name__=='__main__':
    for y in Y:
        a=[r for r in A if r['y']==y];c=[r for r in C if r['y']==y]
        if not a: continue
        ye=lambda Q,lo=0,hi=99:round(st.mean([sum(1 for x in r['sefer'] if x[5]=='0' and lo<=int(x[1])<hi) for r in Q]),1) if Q else None
        dk=lambda Q,k:round(med([ilk(r,k,'dk') for r in Q])) if Q else None
        print(f'== {y} setli {len(a)} setsiz {len(c)} | dk Sv15 {dk(a,15)}/{dk(c,15)} Sv20 {dk(a,20)}/{dk(c,20)} Sv30 {dk(a,30)}/{dk(c,30)} Sv40 {dk(a,40)}/{dk(c,40)} Sv65 {dk(a,65)}/{dk(c,65)} | gün65 {med([ilk(r,65,"gun") for r in a])}/{med([ilk(r,65,"gun") for r in c])} | yenilgi 1-19 {ye(a,0,20)}/{ye(c,0,20)} 20-29 {ye(a,20,30)}/{ye(c,20,30)} 30-39 {ye(a,30,40)}/{ye(c,30,40)} 40+ {ye(a,40)}/{ye(c,40)} toplam {ye(a)}/{ye(c)}')
        for gs in(15,25,45):
            w=[(b,s,e,n) for r in a for b,s,e,n in omur(r,gs,sil) if e>s]; al=[int(x[1]) for r in a for x in r['set'] if x[2]=='AL' and x[3]==str(gs) and sil(x[4])]
            kaz=[x[8] for r in a for x in r['set'] if x[2]=='AL' and x[3]==str(gs) and sil(x[4])]
            top=[max((v['set'][(15,25,45).index(gs)] for v in r['sv'].values()),default=0) for r in a]
            print(f'   set {gs}: silah geldiği Sv {sorted(al)} alınca kazanç % {kaz} giyildi {[(b,s,e) for b,s,e,n in w]} yerine {[n for *_,n in w]} | en çok parça {top}')
        print('   son silah',[r['gun'][-1]['esya'].get('wr',['yok'])[0] for r in a],'|',[r['gun'][-1]['esya'].get('wr',['yok'])[0] for r in c])
    print('--- parça türü: alındığında daha güçlü olan pay ve giyilen seviye sayısı')
    G=collections.defaultdict(list);U=collections.defaultdict(list)
    for r in A:
        for x in r['set']:
            if x[2]!='AL': continue
            t='silah' if sil(x[4]) else 'kalkan' if x[4].startswith('w:') else 'zırh' if x[4][0]=='a' else 'takı'; G[(x[3],t)].append(None if x[8].startswith('uzm') or x[8]=='NaN' else float(x[8]))
        for gs in(15,25,45):
            for b,s,e,n in omur(r,gs):
                t='silah' if sil(b) else 'kalkan' if b.startswith('w:') else 'zırh' if b[0]=='a' else 'takı'; U[(str(gs),t)].append(e-s)
    for k in sorted(G): v=[x for x in G[k] if x is not None]; print(k,'gelen',len(G[k]),'uzmanlık kullanmaz',len(G[k])-len(v),'alınca güçlendiren %',round(100*sum(x>0 for x in v)/max(1,len(v))),'ortanca kazanç %',round(med(v),1) if v else None,'takılma sayısı',len(U[k]),'ortanca seviye',med(U[k]) if U[k] else None)
