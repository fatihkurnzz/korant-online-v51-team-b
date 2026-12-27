from tablo import *
KP=dict(akin='Akın',rift='Gök Yarığı',seal='Mühürlü Oda',av5='Avcı, 5. taş',av10='Avcı, Av Kaptanı',clanboss='Oba Avı',baskin='Dünya Baskını',nbdalga='Nöbet dalga',nbmuhafiz='Nöbet muhafız',nbbey='Nöbet bey')
def kip():
    D={k:okuk(K2[k]+'kip/cykip_*.jsonl') for k in K2}; print({k:len(v) for k,v in D.items()})
    for b in('iyi','essiz'):
        print(b,'bugün/sınıf/hepsi kazanma'); print(tb(['']+list(KS.values())+['hepsi'],[[KP[q]]+[' / '.join(yz(kaz(D[k],lambda r:r['b']==b and r['kip']==q and r['y']==y)) for k in K2) for y in Y]+[' / '.join(yz(kaz(D[k],lambda r:r['b']==b and r['kip']==q)) for k in K2)] for q in KP if q not in('clanboss','baskin')]))
        for q in('clanboss','baskin'): print(q,b,'verilen hasar (bin), sağ kalma'); print(tb(['']+list(KS.values()),[[k]+[f"{ort(r['bhas'] for r in D[k] if r['b']==b and r['kip']==q and r['y']==y)/1000:.0f} · {yz(ort(r['hp']>0 for r in D[k] if r['b']==b and r['kip']==q and r['y']==y))} · t{ort(r['t'] for r in D[k] if r['b']==b and r['kip']==q and r['y']==y):.0f}" for y in Y] for k in K2]))
    for lv in(30,50,65): print(lv,tb([f'Sv {lv} iyi']+list(KS.values()),[[KP[q]]+[' / '.join(yz(kaz(D[k],lambda r:r['b']=='iyi' and r['sv']==lv and r['kip']==q and r['y']==y)) for k in K2) for y in Y] for q in('akin','rift','seal','av10','nbbey')]))
if __name__=='__main__': kip()
