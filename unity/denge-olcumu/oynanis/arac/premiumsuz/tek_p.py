from ortak_p import *
for a,k in KOL[1:]:
    print('==',a)
    for r in sorted(okuk(k,YENI),key=lambda r:(Y.index(r['y']),r['t'])):
        G=r['gun']; L=G[-1]; b=next((d['gun'] for d in G if d['sinir']=='bitti' or d['sinir'][0] in 'CY'),None)
        st=collections.Counter(d['sinir'] for d in G if d['sinir'][0] not in 'CYb').most_common(3)
        g5=[gunS(r,x) if L['sv']>=x else '-' for x in (20,30,40,50,60,65)]
        print(f"{r['y']:8}{r['t']} gün {len(G):3} sv {L['sv']} son sınır {L['sinir']:6} 100bölüm {b} sv20/30/40/50/60/65 {g5} Ç {kbit(r,'C')} Y {kbit(r,'Y')} yen {yen(r,1,66)} dk65 {L['dk65']/60:.1f} sa; enÇok {st} enK {L['enK']} sefer ort {mn([d['sefer'] for d in G if d['sv']<65]):.0f} prem {L['prem']}")
