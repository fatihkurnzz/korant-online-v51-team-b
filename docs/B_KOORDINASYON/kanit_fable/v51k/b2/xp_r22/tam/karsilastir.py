#!/usr/bin/env python3
"""Önceki (Bronz 0,13; 26ebce8+) ve güncel HEAD H1 16x64 koşularının yörünge bazında karşılaştırması. Yalnız okur."""
import json, sys, statistics, gzip
from pathlib import Path
from collections import defaultdict
from fractions import Fraction
A, B, CIKTI = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
N, TAM = 64, 1024  # snapshot_savas; payUnits/tam = Köz (pay == payUnits/1024)
def oku(d):
    out = {}
    for y in sorted((d / 'yorunge').iterdir()):
        if y.name.startswith('.'): continue
        t = json.loads((y / 'tamam.json').read_text())
        gun = {}
        for s in (y / 'baskin.jsonl').read_text().splitlines():
            k = json.loads(s)
            sv = k['savas']
            gun[k['day']] = {'lvl': k['lvl'], 'pay': sum(x['payUnits'] for x in sv) / len(sv) / TAM,
                             'ok': sum(1 for x in sv if x['ok']) / len(sv),
                             'acts': statistics.fmean(x['acts'] for x in sv), 'D': statistics.fmean(x['D'] for x in sv)}
        out[y.name] = {'blok': t['blok'], 'yol': t['yol'], 'kademe': t['kademe'], 'takas': t['takas'], 'first65': t['first65'],
                       'dosyalar': t['dosyalar'], 'gun': gun, 'kisisel': 3 * sum(g['pay'] for g in gun.values()) / 1000}  # pay: milli-Köz/savaş; kisisel: tam Köz
    return out
a, b = oku(A), oku(B)
assert set(a) == set(b), 'yörünge kümeleri farklı'
r = {'yorunge': len(a)}
for dosya in ('ekonomi.json', 'anlik.jsonl.gz', 'baskin.jsonl'):
    r[f'{dosya}_ayni'] = sum(1 for e in a if a[e]['dosyalar'][dosya] == b[e]['dosyalar'][dosya])
r['first65_farkli'] = sum(1 for e in a if a[e]['first65'] != b[e]['first65'])
r['first65_fark_dagilimi'] = {}
fd = defaultdict(int)
for e in a:
    if a[e]['first65'] is not None and b[e]['first65'] is not None: fd[b[e]['first65'] - a[e]['first65']] += 1
r['first65_fark_dagilimi'] = {str(k): v for k, v in sorted(fd.items())}
r['kademe'] = {}
for k in range(4):
    ea = [a[e]['first65'] for e in a if a[e]['kademe'] == k]; eb = [b[e]['first65'] for e in a if a[e]['kademe'] == k]
    r['kademe'][k] = {'once': statistics.fmean(ea), 'sonra': statistics.fmean(eb), 'degisen': sum(1 for x, y in zip(ea, eb) if x != y)}
d = [b[e]['kisisel'] - a[e]['kisisel'] for e in a]
r['kisisel_fark'] = {'ortalama': statistics.fmean(d), 'min': min(d), 'max': max(d), 'degisen_yorunge': sum(1 for x in d if x != 0)}
# seviye dilimine göre baskın günü ortalamaları (gün başına 3 hak × ortalama pay)
dil = lambda l: '15-50' if l <= 50 else ('51-57' if l <= 57 else ('58-64' if l <= 64 else '65'))
sv = defaultdict(lambda: {'n': 0, 'pa': 0.0, 'pb': 0.0, 'oka': 0.0, 'okb': 0.0, 'aa': 0.0, 'ab': 0.0, 'lvl_farkli': 0, 'degisen': 0})
for e in a:
    for g in set(a[e]['gun']) & set(b[e]['gun']):
        x, y = a[e]['gun'][g], b[e]['gun'][g]
        s = sv[dil(y['lvl'])]
        s['n'] += 1; s['pa'] += x['pay']; s['pb'] += y['pay']; s['oka'] += x['ok']; s['okb'] += y['ok']; s['aa'] += x['acts']; s['ab'] += y['acts']
        s['lvl_farkli'] += x['lvl'] != y['lvl']; s['degisen'] += x['pay'] != y['pay']
r['seviye_dilimi'] = {k: {'baskin_gunu': v['n'], 'pay_once': v['pa'] / v['n'], 'pay_sonra': v['pb'] / v['n'], 'ok_once': v['oka'] / v['n'],
                          'ok_sonra': v['okb'] / v['n'], 'acts_once': v['aa'] / v['n'], 'acts_sonra': v['ab'] / v['n'],
                          'seviye_farkli_gun': v['lvl_farkli'], 'pay_degisen_gun': v['degisen']} for k, v in sorted(sv.items())}
r['gun_kumesi_farkli_yorunge'] = sum(1 for e in a if set(a[e]['gun']) != set(b[e]['gun']))
yol = defaultdict(lambda: [[], []])
for e in a: yol[a[e]['yol']][0].append(a[e]['kisisel']); yol[a[e]['yol']][1].append(b[e]['kisisel'])
r['yol'] = {k: {'once': statistics.fmean(v[0]), 'sonra': statistics.fmean(v[1])} for k, v in sorted(yol.items())}
blk = defaultdict(lambda: [[], []])
for e in a: blk[a[e]['blok']][0].append(a[e]['kisisel']); blk[a[e]['blok']][1].append(b[e]['kisisel'])
r['blok'] = {str(k): {'once': statistics.fmean(v[0]), 'sonra': statistics.fmean(v[1])} for k, v in sorted(blk.items())}
enb = sorted(a, key=lambda e: abs(b[e]['kisisel'] - a[e]['kisisel']), reverse=True)[:10]
r['en_cok_degisen'] = [{'etiket': e, 'once': a[e]['kisisel'], 'sonra': b[e]['kisisel'], 'first65': [a[e]['first65'], b[e]['first65']]} for e in enb]
CIKTI.write_text(json.dumps(r, ensure_ascii=False, indent=1) + '\n')
print(json.dumps(r, ensure_ascii=False, indent=1))
