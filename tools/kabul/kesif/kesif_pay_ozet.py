#!/usr/bin/env python3
"""Keşif payı ölçüm özeti (Ö3, Ö4 + geçerlilik G1–G3). Açık geliştirici ölçümü; kabul kanıtı DEĞİL.
  python3 -I tools/kabul/kesif/kesif_pay_ozet.py <koşu dizini (k_*.json)> <H1 yörünge dizini (…/yorunge/bNN-yol-k-t/tamam.json)> <cikti.json> [H1 analiz.json]
"""
import glob, json, os, sys
from collections import defaultdict
from statistics import mean
kosu, h1, cikti = sys.argv[1:4]
H1_ORT = {0: 39.7109375, 1: 36.5859375, 2: 32.109375, 3: 28.4453125}   # H1 16×64 (Bronz XP 0,13; b2/xp_bronz/tam), 256 yörünge/kademe
if len(sys.argv) > 4:   # isteğe bağlı 4. argüman: güncel H1 analiz.json → kademe ortalamaları oradan okunur (sabit değer yerine)
    H1_ORT = {g['kademe']: g['gun_ortalama'] for g in json.load(open(sys.argv[4]))['xp']['gruplar']}
HEDEF = {0: 40, 1: 36, 2: 32, 3: 28}; TOL = 1
R = defaultdict(dict); hata = []; kural = set()
for f in sorted(glob.glob(os.path.join(kosu, 'k_*.json'))):
    d = json.load(open(f)); assert len(d['rows']) == 1 and d['policyCap'] == 70, f
    kural.add(json.dumps(d.get('kural'), sort_keys=True))
    r = d['rows'][0]; seed = d['seedOffset']; takas = int(os.path.basename(f).split('_')[4])
    led = r['ledger']; cxp = r['end']['cxp'] - r['begin']['cxp']; kx = led.get('kesif_claim', {}).get('cxp', 0); ka = led.get('kesif_claim', {}).get('akce', 0)
    brut = sum(max(0, v['akce']) for v in led.values())
    if r['kesif']['red']: hata.append(('G3 reddedilen keşif işlemi', f, r['kesif']['red'][:3]))
    if r['rota'] != 'aktif' and r['kesif']['start'] - r['kesif']['claim'] not in (0, 1): hata.append(('G3 başla/al sayısı', f, r['kesif']))
    if r['rota'] == 'aktif' and (r['kesif']['start'] or kx): hata.append(('aktif rotada keşif', f))
    if r['first65'] is None: hata.append(('Sv65e ulaşmadı', f))
    R[(seed, r['path'], r['tier'], takas)][r['rota']] = {'first65': r['first65'], 'xp_pay': kx / cxp, 'akce_pay': ka / brut if brut else 0, 'kesif_xp': kx, 'kesif_akce': ka,
                                                        'kesif': r['kesif']['claim'], 'prem2': r['kesif']['prem2'], 'savas': r['fights'], 'bronz_gun': r['bronzeDays']}
rotalar = ["aktif"] + sorted({r for v in R.values() for r in v} - {"aktif"})   # koşuda bulunan rotalar
eksik = [k for k, v in R.items() if set(v) != set(rotalar)]
# G2: aktif first65 == H1 16×64 ham kaydı
g2 = {'karsilastirilan': 0, 'ayni': 0, 'farkli': []}
for (seed, yol, kademe, takas), v in sorted(R.items()):
    et = f'b{(seed - 610000001) // 2000000:02d}-{yol}-{kademe}-{takas}'; p = os.path.join(h1, et, 'tamam.json')
    if 'aktif' not in v or not os.path.exists(p): continue
    t = json.load(open(p)); g2['karsilastirilan'] += 1
    if t['first65'] == v['aktif']['first65']: g2['ayni'] += 1
    else: g2['farkli'].append([et, t['first65'], v['aktif']['first65']])
tablo = {}
for rota in rotalar:
    for kademe in range(4):
        s = [(v[rota], v['aktif']) for k, v in sorted(R.items()) if k[2] == kademe and rota in v and 'aktif' in v]
        if not s: continue
        gun = [a['first65'] for a, _ in s]; fark = [a['first65'] - b['first65'] for a, b in s]
        tah = H1_ORT[kademe] + mean(fark)
        tablo[f'{rota}/{kademe}'] = {'n': len(s), 'first65_ort': mean(gun), 'first65_min': min(gun), 'first65_max': max(gun), 'aktif_ort': mean(b['first65'] for _, b in s),
            'fark_ort': mean(fark), 'fark_min': min(fark), 'fark_max': max(fark), 'h1_olcekli_tahmin': tah, 'hedef': HEDEF[kademe], 'bant_icinde': abs(tah - HEDEF[kademe]) <= TOL,
            'xp_pay_ort': mean(a['xp_pay'] for a, _ in s), 'xp_pay_min': min(a['xp_pay'] for a, _ in s), 'xp_pay_max': max(a['xp_pay'] for a, _ in s),
            'akce_pay_ort': mean(a['akce_pay'] for a, _ in s), 'akce_pay_min': min(a['akce_pay'] for a, _ in s), 'akce_pay_max': max(a['akce_pay'] for a, _ in s),
            'kesif_adet_ort': mean(a['kesif'] for a, _ in s), 'prem2_oran': mean((a['prem2'] / a['kesif']) if a['kesif'] else 0 for a, _ in s), 'savas_ort': mean(a['savas'] for a, _ in s)}
O3 = {r: all(tablo[f'{r}/{k}']['bant_icinde'] for k in range(4) if f'{r}/{k}' in tablo) for r in rotalar}
S = {'arac': 'tools/kabul/kesif/kesif_pay_ozet.py', 'kural': [json.loads(k) for k in sorted(kural)], 'sinif': 'açık geliştirici ölçümü — kabul kanıtı DEĞİL', 'yorunge': len(R), 'kosu_dosyasi': sum(len(v) for v in R.values()),
     'eksik_rota': len(eksik), 'gecerlilik': {'G1_assert': 'her koşu rc=0 (defter = cüzdan, negatif bakiye yok)', 'G2_aktif_esittir_H1': g2, 'G3_hata': hata, 'gecerli': not hata and not eksik and len(kural) == 1 and g2['ayni'] == g2['karsilastirilan'] == len(R) > 0},
     'akce_uyari_k15x16_pay_ustu_0_25': [k for k, v in tablo.items() if k.startswith('k15x16/') and v['akce_pay_ort'] > 0.25],
     'H1_kademe_ortalamalari': H1_ORT, 'tablo': tablo, 'O3_rota_bant_icinde': O3, 'O3_gecti': all(O3.values())}
json.dump(S, open(cikti, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: S[k] for k in ('yorunge', 'kosu_dosyasi', 'eksik_rota', 'O3_rota_bant_icinde', 'O3_gecti')}, ensure_ascii=False)); print('gecerlilik', json.dumps(S['gecerlilik'], ensure_ascii=False)[:600])
print(f"{'rota/kademe':12} {'n':>3} {'aktif':>6} {'rota':>6} {'Δ':>6} {'[min;max]':>9} {'H1+Δ':>6} {'hedef':>5} bant  xp_pay  akce_pay  keşif/yör")
for k, v in tablo.items():
    print(f"{k:12} {v['n']:3d} {v['aktif_ort']:6.2f} {v['first65_ort']:6.2f} {v['fark_ort']:6.2f} [{v['fark_min']:3d};{v['fark_max']:3d}] {v['h1_olcekli_tahmin']:6.2f} {v['hedef']:5d} {'EVET' if v['bant_icinde'] else 'HAYIR':5} {v['xp_pay_ort']*100:6.2f}% {v['akce_pay_ort']*100:6.2f}% {v['kesif_adet_ort']:8.1f}")
