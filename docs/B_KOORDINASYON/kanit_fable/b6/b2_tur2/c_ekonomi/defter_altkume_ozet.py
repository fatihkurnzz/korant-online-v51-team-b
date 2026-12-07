#!/usr/bin/env python3
"""B2 tur 2 — 65/180/365 defter temsilî alt küme özeti (geliştirici; kabul DEĞİL). test/pve/b2_h1_ledger_ozet.py'nin analyze() ve
route_attempts() işlevlerini AYNEN kullanır (tüm defter/bakiye/kaynak doğrulama assert'leri dahil); yalnız alt kümeye uygular.
  python3 defter_altkume_ozet.py <defter çıktı dizini> <json çıktı>
"""
import json, sys
from pathlib import Path
DEPO = Path(__file__).resolve().parents[6]
sys.path.insert(0, str(DEPO / 'test/pve'))
import b2_h1_ledger_ozet as Z  # noqa: E402

d, out = Path(sys.argv[1]), Path(sys.argv[2])
sonuc = {'profiller': {}, 'rota': []}
for f in sorted(d.glob('*.jsonl')):
    et = f.stem
    if et.startswith('route-'):
        continue
    sc, tier = et.rsplit('-', 1)
    s, first = Z.analyze(f, sc, int(tier))
    sonuc['profiller'][et] = {str(h): {'kaynak': v['sources'], 'harcama': v['spend'], 'bakiye': v['balance'],
                                       'kisisel_toplanan': v['personal_collected_exact'], 'kisisel_kesir': v['personal_banked_exact'],
                                       'arti_ilk_gun': v['upgrade_first_days'], 'ilk_harcanabilir_gun': v['first_spendable_day']}
                              for h, v in s.items()}
for f in sorted(d.glob('route-*.jsonl')):
    seed = int(f.stem.split('-')[1]); i = Z.ROUTE_SEEDS.index(seed)
    s, first = Z.analyze(f, 'low', 0, (65,))
    rc = json.loads(f.with_suffix('.receipt.json').read_bytes())
    assert len(rc['rows']) == 1 and rc['rows'][0]['paid'] == 0 and rc['rows'][0]['bronzeDays'] == 0 and rc['seedOffset'] == seed
    daily = Z.read_rows(f)
    race = 'ocak' if i % 2 else 'sancak'
    assert all(r['seed'] == seed and r['race'] == race and r['path'] == 'sur' for r in daily)
    at = Z.route_attempts(daily)
    assert all(a['level'] >= 50 and a['day'] % 3 == 0 for a in at)
    ok = [a for a in at if a['score'] >= 500]
    e = s[65]
    assert len(ok) == e['sources']['akin'] and not e['sources']['nobet'] and not e['sources']['raid_mail']
    assert e['personal_collected_exact'] == 0
    assert not any(ev['source'] == 'raid_week' for r in daily for ev in r['events'])
    sonuc['rota'].append({'tohum': seed, 'halk': race, 'akin_deneme': len(at), 'akin_koz': len(ok),
                          'ilk_tam_koz_gunu': ok[0]['day'] if ok else None,
                          'ilk_koz_oncesi_harcama': ok[0]['prior_ember_spend'] if ok else None,
                          'damla_koz': e['sources']['drops'], 'bakiye_65': e['balance'], 'harcama_65': e['spend'],
                          'arti_ilk_gun': e['upgrade_first_days']})
r = sonuc['rota']
sonuc['rota_ozet'] = {'gozlenen': len(r), 'akin_ile_en_az_bir_tam_koz': sum(x['akin_koz'] >= 1 for x in r),
                      'harcamasiz_ilk_akin_kozu': sum(x['ilk_koz_oncesi_harcama'] == 0 for x in r if x['akin_koz']),
                      'ilk_tam_koz_gunleri': [x['ilk_tam_koz_gunu'] for x in r],
                      'not': '16 tohumun 4ü (temsilî alt küme); resmî rota kapısı 16/16 ister'}
out.write_text(json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n')
print(json.dumps(sonuc['rota_ozet'], ensure_ascii=False))
for et, v in sonuc['profiller'].items():
    for h in ('65', '180', '365'):
        x = v[h]
        print(et, h, 'kaynak', x['kaynak'], 'bakiye', x['bakiye'], 'harcama', x['harcama'], 'arti', x['arti_ilk_gun'], 'ilk', x['ilk_harcanabilir_gun'])
for x in r: print('rota', x['tohum'], x['halk'], 'deneme', x['akin_deneme'], 'akinKoz', x['akin_koz'], 'ilk', x['ilk_tam_koz_gunu'], 'bakiye', x['bakiye_65'], 'arti', x['arti_ilk_gun'], 'harcama', x['harcama_65'])
