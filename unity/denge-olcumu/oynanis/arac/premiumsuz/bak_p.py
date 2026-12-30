from ortak_p import *
R=al()
for a,_ in KOL:
    Q=R[a]
    if not Q: continue
    print(f"== {a} n={len(Q)} gün50 {ar([gunS(r,50) for r in Q])} ({mn([gunS(r,50) for r in Q]):.1f}) gün60 {mn([gunS(r,60) for r in Q]):.1f} gün65 {ar([gunS(r,65) for r in Q])} ({mn([gunS(r,65) for r in Q]):.1f}) Ç {mn([kbit(r,'C') for r in Q]):.1f} Y {mn([kbit(r,'Y') for r in Q]):.1f} ({ar([kbit(r,'Y') for r in Q])})")
    print('  dk/gün',f(mn([dkort(r,1,65) for r in Q])),'saat65',f(mn([son65(r)['dk65']/60 for r in Q])),'yen<50',f(mn([yen(r,1,50) for r in Q])),'yen50+',f(mn([yen(r,50,66) for r in Q])),'sefer100 gün%',round(100*mn([x['sefer']>=100 for r in Q for x in r['gun'] if x['sv']<65])),'para65',f(mn([sv(r,65)['akce'] for r in Q])/1e6),'güç65/yog',yz(gm(Q,65),gm([x for x in R['yog'] if (x['y'],x['t']) in {(r['y'],r['t']) for r in Q}],65)),'keşdk/gün',round(mn([son65(r)['kesif'][2]/son65(r)['gun'] for r in Q])))
    print('  yakut gün1',ar([r['gun'][0]['yakut'] for r in Q]),'65',f(mn([son65(r)['yakut'] for r in Q]),'.0f'),'500+ günü',ar([next(d['gun'] for d in r['gun'] if d['yakut']>=500 or d.get('prem',[0,0,0])[2]) for r in Q]),'enK',collections.Counter(k for r in Q for k in r['gun'][-1].get('enK',{})),'en az giriş enerjisi',min([e for r in Q for d in r['gun'] if d['sv']<65 for e in d.get('girEn',[999])]))
    t=pay(Q,50,65); print('  xp 50-65',{k[:14]:round(100*sum(t[x] for x in v)/sum(t.values())) for k,v in KY})
    print('  yer',yer(Q,6))
