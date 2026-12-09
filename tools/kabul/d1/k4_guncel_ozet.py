#!/usr/bin/env python3
"""K4a–K4d: güncel ürün (S1 değişikliği içermez, enrageTurn = 0) ↔ 07.12 D-1/S1 tabanı karşılaştırması. Geliştirici ölçümü; kabul kanıtı DEĞİL.

  python3 -I tools/kabul/d1/k4_guncel_ozet.py <taban dizini (E0_gear.jsonl.gz, E0_zayif.jsonl.gz)> <güncel dizini (guncel_gear.jsonl, guncel_zayif.jsonl)> <cikti.json>

Ölçütler D1_S1_ON_KAYIT.md §3'ten (değiştirilmez): K4a Sv65 rare5 ölüm ≥ taban + 5 puan; K4b rare7 ölüm ≤ %50 (Sv30/50/65);
K4c tam candan tek vuruşla ölüm 0 ve en büyük tek vuruş < azami can; K4d zayıf oyuncu (q0,3; Sv15/30/50/65) erken ölüm ≤ taban + 1 puan
ve geçerli katılım ≥ taban − 2 puan. Güncel ve taban aynı açık tohumlarla (gear OFF=561000001 N=64, zayıf OFF=563000001 N=32) koşulmuştur.
"""
import gzip, json, sys
from pathlib import Path
from statistics import mean
sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'test/pve'))
from s1_ozet import hayatta_ozet, erken_olum  # noqa: E402

def oku(p):
    p = Path(p); ham = gzip.decompress(p.read_bytes()) if p.suffix == '.gz' else p.read_bytes()
    return [json.loads(s) for s in ham.decode().splitlines() if s]

taban_d, guncel_d, cikti = map(Path, sys.argv[1:4])
tg, tz = oku(taban_d / 'E0_gear.jsonl.gz'), oku(taban_d / 'E0_zayif.jsonl.gz')
gg, gz_ = oku(guncel_d / 'guncel_gear.jsonl'), oku(guncel_d / 'guncel_zayif.jsonl')
assert all(r['enrageTurn'] == 0 for r in tg + tz + gg + gz_)
anahtar = lambda r: (r['L'], r['gear'], r['path'], r['k'])
assert sorted(map(anahtar, tg)) == sorted(map(anahtar, gg)) and sorted(map(anahtar, tz)) == sorted(map(anahtar, gz_)), 'hücre/tohum kümesi taban ile aynı değil'
ayni = lambda a, b: sum(1 for x, y in zip(sorted(a, key=anahtar), sorted(b, key=anahtar)) if x['payUnits'] == y['payUnits'] and x['turns'] == y['turns'])
H = {k: hayatta_ozet(v, f) for k, v, f in (('tg', tg, lambda r: (r['L'], r['gear'])), ('gg', gg, lambda r: (r['L'], r['gear'])),
                                            ('tz', tz, lambda r: (r['L'],)), ('gz', gz_, lambda r: (r['L'],)))}
te, ge = erken_olum(tz, 0), erken_olum(gz_, 0)
k4a = {'sv65_rare5_olum': H['gg']['65/rare5']['olum_orani'], 'taban': H['tg']['65/rare5']['olum_orani']}
k4b = {L: H['gg'][f'{L}/rare7']['olum_orani'] for L in (30, 50, 65)}
k4c = {'tam_candan_tek_vurus': sum(r['tekVurus'] for r in gg + gz_), 'max_tek_vurus_can_orani': max(r['maxVurus'] for r in gg + gz_)}
k4d = {L: {'erken_olum': ge[L], 'taban_erken_olum': te[L], 'gecerli': H['gz'][L]['gecerli_oran'], 'taban_gecerli': H['tz'][L]['gecerli_oran'],
           'ort_pay': H['gz'][L]['ort_pay'], 'taban_ort_pay': H['tz'][L]['ort_pay'], 'pay_orani': H['gz'][L]['ort_pay'] / H['tz'][L]['ort_pay']} for L in H['gz']}
R = {'arac': 'tools/kabul/d1/k4_guncel_ozet.py', 'sinif': 'geliştirici ölçümü — kabul kanıtı DEĞİL',
     'satir': {'gear': len(gg), 'zayif': len(gz_), 'tabanla_ayni_sonuc_gear': ayni(tg, gg), 'tabanla_ayni_sonuc_zayif': ayni(tz, gz_)},
     'K4a': k4a, 'K4a_gecti': k4a['sv65_rare5_olum'] >= k4a['taban'] + 0.05,
     'K4a_not': 'Üründe S1 baskı mekaniği yok (baskın enrageTurn = 0; D-1/S1 iki denemede FAIL, ürüne uygulanmadı). K4a bir S1 adayının "baskı gerçek mi" ölçütüdür; aday olmadığı için karşılanması beklenmez.',
     'K4b': k4b, 'K4b_gecti': all(v <= 0.5 for v in k4b.values()),
     'K4c': k4c, 'K4c_gecti': k4c['tam_candan_tek_vurus'] == 0 and k4c['max_tek_vurus_can_orani'] < 1,
     'K4d': k4d, 'K4d_gecti': all(v['erken_olum'] <= v['taban_erken_olum'] + 0.01 and v['gecerli'] >= v['taban_gecerli'] - 0.02 for v in k4d.values()),
     'K4d_bilgi_pay_090': all(v['pay_orani'] >= 0.90 for v in k4d.values()),
     'hayatta_gear_guncel': H['gg'], 'hayatta_gear_taban': H['tg'], 'hayatta_zayif_guncel': H['gz'], 'hayatta_zayif_taban': H['tz']}
cikti.write_text(json.dumps(R, ensure_ascii=False, indent=1) + '\n')
print(json.dumps({k: R[k] for k in ('satir', 'K4a', 'K4a_gecti', 'K4b', 'K4b_gecti', 'K4c', 'K4c_gecti', 'K4d', 'K4d_gecti', 'K4d_bilgi_pay_090')}, ensure_ascii=False, indent=1))
