# Kristal Nöbeti sınıf bazlı ölçüt (pve2). Girdi: test/pve/nobet_solo.mjs çıktısı (N >= 100 çift). Her (Sv, eşya, evre) için
# sınıfın zafer oranı = iki yolunun 2N savaşı; ölçüt: sınıf oranı − öbür üç sınıfın ortalaması, |fark| <= 15 puan ve güven
# aralığı (Wilson, sınıf) öbürlerinin ortalamasını kesmeli. Doygun hücreler (tüm sınıflar >= 95 ya da <= 5) bilgi taşımaz, ayrı sayılır.
#   python3 test/pve/nobet_sinif.py <nobet_solo.json> [ESIK]
import json, sys, math
d = json.load(open(sys.argv[1])); ESIK = float(sys.argv[2]) if len(sys.argv) > 2 else 15
CLS = {'sur': 'savaşçı', 'yaran': 'savaşçı', 'agu': 'haydut', 'nisanci': 'haydut', 'otaci': 'rahip', 'bozan': 'rahip', 'alaz': 'büyücü', 'boran': 'büyücü'}
def wilson(k, n, z=1.959964):
    p = k / n; dd = 1 + z * z / n; c = (p + z * z / (2 * n)) / dd; h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / dd
    return 100 * (c - h), 100 * (c + h)
g = {}
for c in d['cells']:
    key = (c['L'], c['q'], c['phase'])
    for path, w in ((c['path'], c['a']), (c['other'], c['b'])):
        s = g.setdefault(key, {}).setdefault(CLS[path], [0, 0, {}])
        s[0] += w * c['pairs'] / 100; s[1] += c['pairs']; s[2][path] = w
out = {'N': d['N'], 'OFF': d['OFF'], 'esik': ESIK, 'hucreler': []}
bad = sat = 0
for key in sorted(g):
    cl = g[key]; rate = {k: 100 * v[0] / v[1] for k, v in cl.items()}
    if all(r >= 95 for r in rate.values()) or all(r <= 5 for r in rate.values()): sat += 1; doygun = True
    else: doygun = False
    for k, v in cl.items():
        others = [rate[o] for o in rate if o != k]; m = sum(others) / len(others); lo, hi = wilson(round(v[0]), v[1])
        aykiri = (not doygun) and abs(rate[k] - m) > ESIK and not (lo <= m <= hi)
        bad += aykiri
        out['hucreler'].append({'L': key[0], 'q': key[1], 'evre': key[2], 'sinif': k, 'oran': round(rate[k], 1), 'ci': [round(lo, 1), round(hi, 1)], 'obur_ort': round(m, 1), 'fark': round(rate[k] - m, 1), 'yollar': v[2], 'doygun': doygun, 'aykiri': aykiri})
    print(f"Sv{key[0]} q{key[1]} {key[2]:5}", '  '.join(f"{k}:{rate[k]:5.1f}" + ('*' if any(h['aykiri'] and h['sinif'] == k and (h['L'], h['q'], h['evre']) == key for h in out['hucreler']) else ' ') for k in sorted(rate)), ' doygun' if doygun else '')
out['ozet'] = {'grup': len(g), 'doygun': sat, 'aykiri_sinif_hucre': bad}
print(json.dumps(out['ozet']))
if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False)
