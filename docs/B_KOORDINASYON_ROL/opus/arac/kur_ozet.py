#!/usr/bin/env python3
"""KUR=1 çıktısı özeti: her profil/katman/uzmanlık için olağan skor, frensiz (ilk) ve frenli (son) skor, fren değeri, sınırda mı."""
import json, sys
P = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
for f in sys.argv[1:]:
    d = json.load(open(f))
    for L, o in d['kurulum'].items():
        D = o['row']['d']; kalan = []
        for pi, pr in enumerate(['alt', 'offense']):
            for si, st in enumerate(['std', 'rare']):
                for i, p in enumerate(P):
                    s0, a, b, fr = o['olagan'][si][i], o['ilk'][pr][si][i], o['son'][pr][si][i], D[pi][si][i]
                    if b > s0 + 3: kalan.append(f'{p}:{pr}/{st} olagan {s0} ilk {a} son {b} fren {fr}{" SINIR" if fr <= -0.2 else ""}')
        print(f'L{L} frenli kalan baskinlik (>olagan+3):', kalan if kalan else 'yok')
