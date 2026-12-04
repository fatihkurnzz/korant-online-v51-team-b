#!/usr/bin/env python3
"""B2-01 (Opus): OLCUM=1 çıktısı → R29 kapıları (özgün R28 rol aralıkları, sert 25–75, tercih 35–65, ilk hamle 45–55, beraberlik ≤15).
Kullanım: r29_karsilastir.py R28_HEDEFLERI.json out.json [...]"""
import json, sys, collections
roles = json.load(open(sys.argv[1]))['roles']
for f in sys.argv[2:]:
    d = json.load(open(f)); rows = d['rows']; L = rows[0]['L']
    sp = collections.defaultdict(lambda: [0, 0, 0, 0]); pr = collections.defaultdict(lambda: [0, 0]); fw = [0, 0]; D = 0
    for r in rows:
        v = 1 if r['actual'] == 'a' else .5 if r['actual'] == 'D' else 0; D += r['actual'] == 'D'
        for k, val in ((r['a'], v), (r['b'], 1 - v)):
            sp[k][0] += val; sp[k][1] += 1; sp[k][2] += val == 1; sp[k][3] += r['actual'] == 'D'
        pr[(r['a'], r['b'], r['stratum'])][0] += v; pr[(r['a'], r['b'], r['stratum'])][1] += 1
        aside = 'B' if r['swap'] else 'A'; fw[0] += v if r['first'] == aside else 1 - v; fw[1] += 1
    sert = [f"{a}-{b}/{s[:4]}={100*w/n:.0f}" for (a, b, s), (w, n) in sorted(pr.items()) if not 25 <= 100 * w / n <= 75]
    terc = sum(1 for w, n in pr.values() if not 35 <= 100 * w / n <= 65)
    uz = []
    for k, (w, n, win, dr) in sp.items():
        R = roles[k]; s = 100 * w / n
        if not R['score_min'] <= s <= R['score_max'] or 100 * win / n < R['win_min'] or 100 * dr / n > R['draw_max']: uz.append(f"{k}:{s:.1f}")
    ilk = 100 * fw[0] / fw[1]
    sec = d.get('secimler', {}).get(str(L), {})
    print(f"{f.split('/')[-1]:<16} L{L} sert {len(sert)} tercih {terc} uzman {len(uz)} {uz} ilk {ilk:.1f}{'!' if not 45<=ilk<=55 else ''} ber {100*D/len(rows):.1f} | {sert} | sec {''.join(k[:2]+':'+v[:1]+' ' for k,v in sec.items())}")
