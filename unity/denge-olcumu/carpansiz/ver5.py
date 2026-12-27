from tablo import *
# takım: tana çıktısı; şema için bir satır ve eldeki klasörler
G='gt/ham/'
print(open(glob.glob(S+G+'c0/as1/tana_0.jsonl')[0]).readline())
def takim(k,kl,f=lambda r:True):
    A=dd(list); c=dd(list)
    for q in kl:
        for r in okuk(q+'/tana_*.jsonl'):
            if not f(r): continue
            pk=(q,r['sv'],r['b'],r['s'],r['diz'])
            x=1 if r['w']=='1' else 0 if r['w']=='2' else .5
            for y in r['T1'].split('+'): A[y].append(x)
            for y in r['T2'].split('+'): A[y].append(1-x)
            c['D'].append(r['w']=='D'); c['t'].append(r['t'])
    return {y:ort(A[y]) for y in Y},ort(c['D']),ort(c['t']),len(c['D'])
for ad,kl in(('açık','ana'),('takım tablosu kapalı','c0')):
    for kip,p_ in(('anit','a'),('banner','b')):
        for diz in 'sf':
            ks=[S[0:0]+G+kl+'/'+p_+diz+n for n in '12']; r=takim(ad,ks); print(ad,kip,diz,r[3],{y:yz(v) for y,v in r[0].items()},'ber',yz(r[1]),'tur',round(r[2]))
