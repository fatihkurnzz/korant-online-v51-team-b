from yaz_p import *
import yaz_p as z, os
print('ensv',sorted(z._e))
d=[BA[x[2]][1]-int(x[1]) for r in N3 for x in r['sefer'] if x[5]=='0' and x[3]=='boss' and x[2] in BA]; print('boss-seviye farkı n',len(d),'13-32',sum(13<=v<=32 for v in d),'min/max',min(d),max(d))
ks=lambda r:next(d for d in r['gun'] if d['sv']>=65)['esya']
print('parça adları',sorted(ks(N3[0])))
for a in HAM: print(a,'zırh',{k:f(mn([ks(r)[k][1] for r in HAM[a] if k in ks(r)])) for k in('chest','legs','helm','gloves','boots')},'silah',f(mn([ks(r)['wr'][1] for r in HAM[a]])),'takı',{k:f(mn([ks(r)[k][1] for r in HAM[a] if k in ks(r)])) for k in ks(N3[0]) if k not in('chest','legs','helm','gloves','boots','wr','wl')})
g1=lambda P,B:sorted(yz(sv(p,65)['guc'],sv(r,65)['guc']) for p in P for r in B if (r['y'],r['t'])==(p['y'],p['t']))
print('çift güç farkı % 4giriş',g1(P4,A2),'1giriş',g1(P1,B2)); print('gün farkı 1giriş',sorted(gs(r,65)-gs(p,65) for p in P1 for r in B2 if (r['y'],r['t'])==(p['y'],p['t'])))
print('Sv65 yakut',{a:round(mn([d['yakut'] for d in E65[a]])) for a in T3},'keşif deneyim payı %',[round(100*mn([d['df']['kesif.claim'][2]/sum(v[2] for v in d['df'].values()) for d in E65[a]]),2) for a in T3],'keşif akçe/gün',[round(mn([d['kesif'][4]/d['gun'] for d in E65[a]])) for a in T3])
RUT=('quest.bonus','daily.gift','quest.claim','cal.claim','weekly.claim')
print('rutin yakut/30 gün',{a:round(mn([sum(d['df'].get(k,[0]*4)[3] for k in RUT)/d['gun']*30 for d in E65[a]])) for a in T3})
def fark(r,k):
    o=[]
    for a,b in zip(r['gun'],r['gun'][1:]):
        if b['sv0']>=50 and b['sv']<65: o.append(b['s'].get(k,[0])[0]-(a['s'].get(k,[0])[0] if False else 0))
    return o
print('Sv50-65 günlük savaş türleri',{a:{k:round(mn([d['s'].get(k,[0])[0] for r in HAM[a] for d in r['gun'] if 50<=d['sv0'] and d['sv']<65]),1) for k in('seri','gunlukboss','boss','mob','meydan')} for a in T3},'örnek anahtar',list(N3[0]['gun'][10]['s'])[:14],N3[0]['gun'][10]['s'].get('seri'),N3[0]['gun'][11]['s'].get('seri'))
A='/dev/shm/k/oy_b/k/'; X=[json.loads(l) for l in open(A+'birik/alaz-1.gun.jsonl')]; W=[json.loads(l) for l in open(A+'ayni/alaz-1.gun.jsonl')]
print('denetim koşusu gün',len(X),len(W),'fark',sum(any(x[k]!=w.get(k) for k in x) for x,w in zip(X,W)))
