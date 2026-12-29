import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/biriktir')
from oku_b import *
for kol in sys.argv[1:]:
    for r in oku(kol,True):
        L=r['gun']; 
        if not L: print(kol,r['y'],r['t'],'gün yok'); continue
        d=L[-1]; ye=[x for x in r['sefer'] if x[5]=='0']; b=lambda a,c:sum(a<=int(x[1])<c and x[2][0] not in 'CY' for x in ye)
        a50=[x for x in L if x['sv']<50]; o50=orsay(a50[-1]) if a50 else {}
        print(f"{kol} {r['y']:8s}{r['t']} gün{d['gun']:3d} Sv{d['sv']} sınır {d['sinir']:6s} 65.gün {d['gun65']} dk {d['dk65']:.0f} | akçe50 {(gunsv(r,50) or {}).get('akce',0)/1e6:.2f}M son {d['akce']/1e6:.2f}M | Örs<50 {o50} sonra {orsay(d)} görev {d['orsG']} yok {d['kay'][:2]} | yenilgi 1-19:{b(1,20)} 20-49:{b(20,50)} 50-65:{b(50,99)} Ç:{sum(x[2][0]=='C' for x in ye)} Y:{sum(x[2][0]=='Y' for x in ye)} | keşif {d['kesif'][:2]} dk65'e")
