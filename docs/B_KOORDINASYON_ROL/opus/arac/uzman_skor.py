#!/usr/bin/env python3
"""r28_actual/ölçüm satırlarından uzmanlık skorları, sert/tercih dışı eşleşmeler (katman başına). Kullanım: uzman_skor.py out.json [..]"""
import json, sys, collections
for f in sys.argv[1:]:
    rows = json.load(open(f))['rows']
    sp = collections.defaultdict(lambda: [0, 0]); pr = collections.defaultdict(lambda: [0, 0])
    for r in rows:
        v = 1 if r['actual'] == 'a' else 0.5 if r['actual'] == 'D' else 0
        sp[r['a']][0] += v; sp[r['a']][1] += 1; sp[r['b']][0] += 1 - v; sp[r['b']][1] += 1
        k = (r['a'], r['b'], r['stratum']); pr[k][0] += v; pr[k][1] += 1
    sert = [f"{a}-{b}/{s[:4]}={100*w/n:.1f}" for (a, b, s), (w, n) in sorted(pr.items()) if not 25 <= 100 * w / n <= 75]
    terc = sum(1 for (w, n) in pr.values() if not 35 <= 100 * w / n <= 65)
    print(f, ' '.join(f"{k}:{100*w/n:.1f}" for k, (w, n) in sp.items()), '| sert', len(sert), sert, '| tercih disi', terc)
