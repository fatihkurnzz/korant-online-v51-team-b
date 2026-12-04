#!/usr/bin/env python3
"""B2-01 (Opus): meydan_kalibre.mjs TURNUVA=1 çıktısından en iyi yanıt seçimi, profil baskınlığı ve seçili kurulumlar
arasındaki sert (25–75) eşleşme dışı hücreler. Kullanım: python3 -I turnuva_ozet.py L57.json [...]"""
import json, sys

def ozet(path):
    d = json.load(open(path))
    B = [tuple(b) for b in d['builds']]
    paths = list(dict.fromkeys(b[0] for b in B))
    for L, M in d['matrix'].items():
        cur = {a: 'alt' for a in paths}
        val = {}
        for _ in range(8):
            nw, deg = {}, False
            for a in paths:
                best = None
                for i, (ai, pi) in enumerate(B):
                    if ai != a:
                        continue
                    xs = [M[i][j] for j, (aj, pj) in enumerate(B) if aj != a and pj == cur[aj]]
                    s = sum(xs) / len(xs)
                    if best is None or s > best[0] + 1e-9:
                        best = (s, pi)
                nw[a], val[a] = best[1], best[0]
                deg |= best[1] != cur[a]
            cur = nw
            if not deg:
                break
        idx = {b: i for i, b in enumerate(B)}
        bask = {}
        for a in paths:
            sc = {}
            for p in ('default', 'alt', 'offense'):
                i = idx[(a, p)]
                xs = [M[i][idx[(o, cur[o])]] for o in paths if o != a]
                sc[p] = round(100 * sum(xs) / len(xs), 1)
            bask[a] = sc
        sert = []
        for x in range(len(paths)):
            for y in range(x + 1, len(paths)):
                a, b = paths[x], paths[y]
                s = M[idx[(a, cur[a])]][idx[(b, cur[b])]]
                if s < 0.25 or s > 0.75:
                    sert.append(f'{a}:{cur[a]}-{b}:{cur[b]}={round(100*s,1)}')
        print(f'L{L} N={d["N"]} secim={cur}')
        print('   profil skorlari (secili rakiplere):', bask)
        print('   sert disi (katman ortalamasi):', sert)

for p in sys.argv[1:]:
    ozet(p)
