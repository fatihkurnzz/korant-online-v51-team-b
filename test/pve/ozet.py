#!/usr/bin/env python3
"""Önce/sonra özet: test/pve/olc.mjs çıktılarından (sistem_once.json, sistem_sonra.json) markdown tablolar.
   python3 test/pve/ozet.py <dizin> [sistem ...]
Ölçütler: hücre grubu (seviye × eşya × alt) içinde yol oranları; 'aykırı' = bir yolun öbür yedi yolun ortalamasından
>15 puan sapması (ikisi de %0 ya da %100 değilken). Haydut açığı = (ağu+nişancı)/2 − öbür altı yolun ortalaması.
Etkinlikler: yolun boss hasarı / 8 yolun ortalaması."""
import json, sys, os, math
from collections import defaultdict
D = sys.argv[1]
SYS = sys.argv[2:] or ['stage', 'tier', 'depth', 'kule', 'seal', 'rift', 'well', 'baskin', 'clanboss']
P8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']

def load(s, t):
    f = os.path.join(D, f'{s}_{t}.json')
    return json.load(open(f)) if os.path.exists(f) else None

def groups(d, key='win'):
    g = defaultdict(dict)
    for r in d['rows']:
        g[(r['L'], r['gear'], str(r.get('sub', '')))][r['path']] = r
    return g

def outliers(cell, key='win'):
    out = []
    for p, r in cell.items():
        others = [x[key] for q, x in cell.items() if q != p]
        if not others: continue
        m = sum(others) / len(others)
        if abs(r[key] - m) > 15: out.append((p, round(r[key] - m, 1)))
    return out

for s in SYS:
    a, b = load(s, 'once'), load(s, 'sonra')
    if not a or not b: continue
    ga, gb = groups(a), groups(b)
    ev = s in ('baskin', 'clanboss')
    print(f'\n### {s} (N={a["N"]}/hücre/yol, OFF={a["OFF"]}, savaş önce {a["battles"]} / sonra {b["battles"]})\n')
    if ev:
        print('| Sv | eşya | kademe | ' + ' | '.join(P8) + ' | en büyük sapma (önce → sonra) |')
        print('|' + '---|' * (len(P8) + 4))
        for k in sorted(ga):
            ca, cb = ga[k], gb[k]
            ma = sum(ca[p]['bossDamage'] for p in P8) / 8; mb = sum(cb[p]['bossDamage'] for p in P8) / 8
            ra = {p: ca[p]['bossDamage'] / ma for p in P8}; rb = {p: cb[p]['bossDamage'] / mb for p in P8}
            wa = max(P8, key=lambda p: abs(math.log(ra[p]))); wb = max(P8, key=lambda p: abs(math.log(rb[p])))
            print(f'| {k[0]} | {k[1]} | {k[2]} | ' + ' | '.join(f'{ra[p]:.2f}→{rb[p]:.2f}' for p in P8) + f' | {wa} {ra[wa]:.2f} → {wb} {rb[wb]:.2f} |')
        continue
    print('| Sv | eşya | alt | ' + ' | '.join(P8) + ' | yayılım | haydut açığı | aykırı (önce → sonra) |')
    print('|' + '---|' * (len(P8) + 6))
    tot = {'oa': 0, 'ob': 0, 'gapa': [], 'gapb': []}
    for k in sorted(ga, key=lambda x: (x[0], x[1], x[2])):
        ca, cb = ga[k], gb.get(k, {})
        if not cb: continue
        def gap(c):
            r = [c[p]['win'] for p in ('agu', 'nisanci') if p in c]; o = [c[p]['win'] for p in P8 if p in c and p not in ('agu', 'nisanci')]
            return sum(r) / len(r) - sum(o) / len(o) if r and o else 0
        oa, ob = outliers(ca), outliers(cb)
        tot['oa'] += len(oa); tot['ob'] += len(ob); tot['gapa'].append(gap(ca)); tot['gapb'].append(gap(cb))
        spa = max(x['win'] for x in ca.values()) - min(x['win'] for x in ca.values()); spb = max(x['win'] for x in cb.values()) - min(x['win'] for x in cb.values())
        print(f'| {k[0]} | {k[1]} | {k[2]} | ' + ' | '.join(f'{ca[p]["win"]:.0f}→{cb[p]["win"]:.0f}' if p in ca else '' for p in P8)
              + f' | {spa:.0f}→{spb:.0f} | {gap(ca):+.0f}→{gap(cb):+.0f} | {",".join(f"{p}{v:+.0f}" for p, v in oa) or "-"} → {",".join(f"{p}{v:+.0f}" for p, v in ob) or "-"} |')
    n = len(tot['gapa'])
    print(f'\nÖzet {s}: aykırı hücre-yol sayısı {tot["oa"]} → {tot["ob"]}; ortalama haydut açığı {sum(tot["gapa"])/n:+.1f} → {sum(tot["gapb"])/n:+.1f} puan ({n} hücre grubu)')
