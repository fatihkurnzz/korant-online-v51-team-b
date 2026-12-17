#!/usr/bin/env python3
"""V7 K-03 Han günlük hak özeti (ön kayıt: docs/fable/kanit/v7/f04/ON_KAYIT.md §3). Açık geliştirici ölçümü; kabul kanıtı DEĞİL.
  python3 -I tools/kabul/han/han_hak_ozet.py <koşu dizini (h_*.json)> <H1 yörünge dizini> <H1 analiz.json> <cikti.json>
"""
import glob, json, os, sys
from collections import defaultdict
from statistics import mean
kosu, h1, analiz, cikti = sys.argv[1:5]
H1 = {g['kademe']: g['gun_ortalama'] for g in json.load(open(analiz))['xp']['gruplar']}
HEDEF = {0: 40, 1: 36, 2: 32, 3: 28}; TOL = 1; EGIM = {0: 29.9, 1: 25.6, 2: 29.6, 3: 18.6}
R = defaultdict(dict); hata = []
for f in sorted(glob.glob(os.path.join(kosu, 'h_*.json'))):
    d = json.load(open(f)); assert len(d['rows']) == 1 and d['policyCap'] == 70, f
    r = d['rows'][0]; ad = os.path.basename(f)[:-5].split('_'); takas = int(ad[4]); hak = int(ad[5]); assert hak == d['hanHak'] and ad[6] == r['rota'], f
    if r['han']['red'] or r['kesif']['red']: hata.append(['reddedilen işlem', f])
    if r['first65'] is None: hata.append(['Sv65e ulaşmadı', f])
    if hak == 0 and r['han']['ic']: hata.append(['hak 0 iken içildi', f])
    R[(d['seedOffset'], r['path'], r['tier'], takas)][(hak, r['rota'])] = {'first65': r['first65'], 'ic': r['han']['ic'], 'han_savas': r['han']['savas'], 'savas': r['fights']}
duz = sorted({k for v in R.values() for k in v}); eksik = [list(k) for k, v in R.items() if set(v) != set(duz)]
g2 = {'karsilastirilan': 0, 'ayni': 0, 'farkli': []}
for (seed, yol, kademe, takas), v in sorted(R.items()):
    et = f'b{(seed - 610000001) // 2000000:02d}-{yol}-{kademe}-{takas}'; p = os.path.join(h1, et, 'tamam.json')
    if (0, 'aktif') not in v or not os.path.exists(p): continue
    t = json.load(open(p)); g2['karsilastirilan'] += 1
    if t['first65'] == v[(0, 'aktif')]['first65']: g2['ayni'] += 1
    else: g2['farkli'].append([et, t['first65'], v[(0, 'aktif')]['first65']])
tablo = {}
for (hak, rota) in duz:
    for k in range(4):
        s = [(v[(hak, rota)], v[(0, 'aktif')]) for key, v in sorted(R.items()) if key[2] == k and (hak, rota) in v and (0, 'aktif') in v and v[(hak, rota)]['first65'] and v[(0, 'aktif')]['first65']]
        if not s: continue
        dl = mean(a['first65'] - b['first65'] for a, b in s); e = H1[k] + dl
        tablo[f'{hak}/{rota}/{k}'] = {'n': len(s), 'delta': round(dl, 4), 'E': round(e, 4), 'hedef': HEDEF[k], 'icinde': abs(e - HEDEF[k]) <= TOL, 'gunluk_ic': round(mean(a['ic'] / a['first65'] for a, b in s), 3)}
uyar = lambda hak, f=1.0: all(abs(H1[k] + EGIM[k] * (f - 1) - HEDEF[k]) <= TOL and all(abs(tablo[f'{hak}/{r}/{k}']['E'] + EGIM[k] * (f - 1) - HEDEF[k]) <= TOL for r in ('aktif', 'k4x4')) for k in range(4))
gecerli = not hata and not eksik and g2['karsilastirilan'] == 128 and g2['ayni'] == 128 and all(f'{h}/{r}/{k}' in tablo for h in (2, 3, 4) for r in ('aktif', 'k4x4') for k in range(4))
secim = {'adim': None, 'N': None, 'f': None}
if gecerli:
    a1 = [n for n in (4, 3, 2) if uyar(n)]
    if a1: secim = {'adim': 1, 'N': a1[0], 'f': 1.0}
    else:
        a2 = [(n, f) for n in (4, 3, 2) for f in (1.01, 1.02, 1.03, 1.04, 1.05, 1.06) if uyar(n, f)]
        secim = {'adim': 2, 'N': a2[0][0], 'f': a2[0][1]} if a2 else {'adim': 3, 'N': 2, 'f': 1.0}
json.dump({'h1': H1, 'hedef': HEDEF, 'tol': TOL, 'egim': EGIM, 'kosu': sum(len(v) for v in R.values()), 'es': len(R), 'eksik': eksik[:10], 'hata': hata[:10], 'g2': g2, 'gecerli': gecerli, 'tablo': tablo, 'secim': secim,
           'sinif': 'açık geliştirici ölçümü — kabul kanıtı DEĞİL'}, open(cikti, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({'gecerli': gecerli, 'secim': secim, 'g2': [g2['ayni'], g2['karsilastirilan']], 'hata': len(hata), 'eksik': len(eksik)}, ensure_ascii=False))
for k in sorted(tablo): print(k, tablo[k])
