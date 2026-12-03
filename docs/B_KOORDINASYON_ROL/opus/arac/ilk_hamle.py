#!/usr/bin/env python3
"""r28_actual.mjs çıktısından ilk oynayanın skoru, eşleşme ve katman kırılımı. Kullanım: python3 -I ilk_hamle.py out.json"""
import json, sys, collections
d = json.load(open(sys.argv[1])); rows = d['rows']
def fm(r):  # ilk oynayan yol a mı b mi
    return 'a' if (r['first'] == 'A') != r['swap'] else 'b'
def sc(rs): return round(100 * sum(1 if r['actual'] == fm(r) else 0.5 if r['actual'] == 'D' else 0 for r in rs) / len(rs), 2) if rs else None
print('n', len(rows), 'ilk-hamle skoru', sc(rows), 'beraberlik%', round(100 * sum(r['actual'] == 'D' for r in rows) / len(rows), 2), 'ort tur', round(sum(r['turns'] for r in rows) / len(rows), 1))
par = collections.defaultdict(list)
for r in rows: par[r['a'] + '-' + r['b']].append(r)
print(' '.join(f'{k}:{sc(v)}' for k, v in sorted(par.items())))
tur = collections.defaultdict(list)
for r in rows: tur['tek' if r['turns'] % 2 else 'cift'].append(r)
print('tur paritesi', {k: (len(v), sc(v)) for k, v in tur.items()})
