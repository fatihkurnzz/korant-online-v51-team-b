#!/usr/bin/env python3
"""Havuzlanmış yol oranları (hücreler toplanır; Wilson %95 GA — hücreler bağımsız olmadığından GA iyimserdir).
   python3 test/pve/havuz.py <json> [<json> ...]   (olc.mjs çıktıları)"""
import json, math, sys
P8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
def wil(k, n, z=1.96):
    p = k / n; d = 1 + z * z / n; c = (p + z * z / (2 * n)) / d; h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return 100 * (c - h), 100 * (c + h)
for f in sys.argv[1:]:
    d = json.load(open(f)); s = d['sys']; byL = s not in ('stage', 'tier', 'depth', 'kule')
    print(f'\n#### {f.split("/")[-1]} — {s}, N={d["N"]}/hücre/yol, OFF {d["OFF"]}, {d["battles"]} savaş, tur sınırına dayanan: {sum(r["capped"] for r in d["rows"])}\n')
    keys = sorted(set((r['L'] if byL else 0, r['gear'], r.get('sub') if s == 'well' else '') for r in d['rows']), key=lambda x: (x[0], x[1], str(x[2])))
    print('| Sv | eşya | ' + ' | '.join(P8) + ' | ocak/sancak |'); print('|' + '---|' * (len(P8) + 3))
    for L, g, sub in keys:
        rs = [r for r in d['rows'] if r['gear'] == g and (L == 0 or r['L'] == L) and (s != 'well' or r.get('sub') == sub)]
        cells = []
        for p in P8:
            x = [r for r in rs if r['path'] == p]; k = sum(r['wins'] for r in x); n = sum(r['N'] for r in x)
            lo, hi = wil(k, n); cells.append(f'{100*k/n:.0f} [{lo:.0f}–{hi:.0f}]')
        oc = sum(r['ocak'] for r in rs) / len(rs); sa = sum(r['sancak'] for r in rs) / len(rs)
        print(f'| {L or "hepsi"} | {g}{" " + sub if sub else ""} | ' + ' | '.join(cells) + f' | {oc:.0f}/{sa:.0f} |')
