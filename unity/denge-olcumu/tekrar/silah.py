from ortak import *
import sys
def cik(eski):
    A={e['kimlik']:e['ad'] for e in json.load(open(S+'devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json'))} if True else {}
    R=oku('silah_s',eski); D=dd(list)
    for r in R: D[r['sv'],r['y']].append(r)
    print(len(R), sorted({r['sv'] for r in R}))
    for y in Y:
        for sv in sorted({r['sv'] for r in R}):
            x=sorted(D[sv,y],key=lambda r:-r['surekli'])
            if not x: continue
            t=x[0]['surekli'] or 1; print(f'{KS[y]:8}{sv:3}',' | '.join(f"{A.get(r['e'],r['e'])}({r['ks']}) {100*r['surekli']/t:.0f}" for r in x[:7]), '...', ' '.join(f"{A.get(r['e'],r['e'])} {100*r['surekli']/t:.0f}" for r in x if A.get(r['e'],'') in('Meşe Asa',)))
cik('eski' in sys.argv)
