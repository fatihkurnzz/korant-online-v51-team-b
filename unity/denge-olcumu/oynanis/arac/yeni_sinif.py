import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/ayrinti.py').read())
import os; KIP=os.environ.get('KIP','yeni/kosu')
for y in Y:
    R=oku(KIP,y); print('#####',y)
    for r in R:
        g=r['gun'][-1]; bl=[x for x in r['sefer'] if x[3]=='boss' and x[5]=='0']; za=sum(1 for x in bl if float(x[8])>=108)
        d=collections.Counter(x[2] for x in r['sefer'] if x[5]=='0' and x[3] in('boss','gate','mob'))
        print(' t',r['t'],'ilk yenilgi',next((o[1]+' '+o[3] for o in r['olay'] if o[2]=='yenilgi'),'-'),'| süre dolan boss',za,'/',len(bl),'| en çok kayıp',d.most_common(4),'| puan',g['pts'],'ağaç',g['tree'],'hp/atk/mag/def',g['hp'],g['atk'],g['mag'],g['def'])
        print('    düzen',[o[1]+':'+o[3].replace('Yetenek düzeni değiştirildi: ','') for o in r['olay'] if o[2]=='duzen'][:5])
        print('    son düzen',[r['son']['heroes']['h0']['act'],r['son']['heroes']['h0'].get('pas')],'nitelik',[o[1]+' '+o[3][:90] for o in r['olay'] if o[2]=='nitelik'],'solucan',next((o[3] for o in r['olay'] if 'Solucan' in o[3]),''), 'takıldı',[o[1]+' '+o[3] for o in r['olay'] if o[2]=='duvar' and 'takıldı' in o[3]])
        print('    belirgin',[o[1]+' '+o[3].replace('Belirgin güçlenme ','').replace(' geliştirildi','') for o in r['olay'] if o[2] in('esya','yatirim') and ('Belirgin' in o[3] or 'geliş' in o[3])][:9])
