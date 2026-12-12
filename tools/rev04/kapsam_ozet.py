#!/usr/bin/env python3
# b3_cek.js OLCE çıktıları (olcum_<halk>.json) → KAPSAMA_OLCUM.json özeti. Kullanım: kapsam_ozet.py <olcum_sancak.json> <olcum_ocak.json> <çıktı.json>
import json, statistics, sys
cik = {'yontem': 'tools/rev04/kapsam_ifade.js (48x24 ızgara; üstteki ilk görsel öğe: r4 / eski / tuval / yok)', 'esik': 0.90, 'halk': {}, 'ekran': {}}
for yol in sys.argv[1:3]:
    halk = 'sancak' if 'sancak' in yol else 'ocak'; d = json.load(open(yol)); k = []; hata = 0
    for ad, v in d.items():
        for boy, m in v.items():
            if not isinstance(m, dict): hata += 1; continue
            cik['ekran'].setdefault(ad, {})[halk + ' ' + boy] = {'kapsama': m['kapsama'], 'r4': m['r4'], 'eski': m['eski'], 'tuval': m['tuval'], 'yok': m['yok'], 'kategori': m['kategori']}
            if m['kapsama'] is not None: k.append(m['kapsama'])
    cik['halk'][halk] = {'ekran': len(d), 'olcum': len(k), 'olcum_hatasi': hata, 'ortalama': round(statistics.mean(k), 4), 'medyan': round(statistics.median(k), 4),
                         'en_yuksek': max(k), 'esik_ustu': sum(x >= .9 for x in k)}
json.dump(cik, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1); print(json.dumps(cik['halk'], ensure_ascii=False))
