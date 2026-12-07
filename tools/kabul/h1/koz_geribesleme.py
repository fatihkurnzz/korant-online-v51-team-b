#!/usr/bin/env python3
"""EKONOMI_65.mjs Köz geri besleme denetimi (P2-H): ekonomi benzetiminde Köz, sonraki günlerin ekonomisine geri besleniyor mu?

Statik: EKONOMI_65.mjs'nin dağıttığı eylem türleri ve savaş kipleri; Örs çağrısında `ember` bayrağı var mı.
Dinamik (karşı-olgusal): aynı yörünge (tohum, uzmanlık, kademe, halk) üç kökte koşulur —
  temel   : değişmemiş shared
  sifir   : shared kopyası, util.js grant() Köz'ü cüzdana YAZMAZ (ganimet listesi aynı)
  bol     : shared kopyası, her Köz ganimeti ×1000 yazılır
Günlük anlık görüntüler (SNAP) Köz alanları (embers, kozp, kozr) çıkarılarak bayt bayt karşılaştırılır; ekonomi sonucu (rows) da
aynı alanlar dışında karşılaştırılır. Fark yoksa Köz ekonomiye geri beslenmiyordur.
  python3 tools/kabul/h1/koz_geribesleme.py <çalışma_dizini> [--tohum 871000001] [--yollar sur,otaci] [--kademe 0,3]
"""
import argparse
import itertools
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

DEPO = Path(__file__).resolve().parents[3]
KOZ = ('embers', 'kozp', 'kozr')


def kok(w, ad, yama):
    k = w / ad / 'oyun-son'
    if k.exists():
        shutil.rmtree(k)
    shutil.copytree(DEPO / 'oyun-son/shared', k / 'shared')
    if yama:
        f = k / 'shared/util.js'
        s = f.read_text()
        eski = "  else if (WALLET[drop.t]) p[WALLET[drop.t]] = (p[WALLET[drop.t]] || 0) + drop.n;"
        assert s.count(eski) == 1
        f.write_text(s.replace(eski, yama + '\n' + eski))
    return k


def temizle(x):
    if isinstance(x, dict):
        return {k: temizle(v) for k, v in x.items() if k not in KOZ}
    if isinstance(x, list):
        return [temizle(v) for v in x]
    return x


def kos(k, w, ad, yol, kademe, tohum, node):
    snap = w / f'{ad}_{yol}_{kademe}.jsonl'
    snap.unlink(missing_ok=True)
    env = {'PATH': os.defpath, 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'PATHS': yol, 'TIERS': str(kademe),
           'SWAP_FACTION': '0', 'SEED_OFFSET': str(tohum), 'POLICY_CAP': '70', 'DAYS': '70', 'SNAP': str(snap)}
    out = subprocess.run([node, '--experimental-default-type=module', str(DEPO / 'test/pve/EKONOMI_65.mjs'), str(k)],
                         env=env, capture_output=True, text=True, check=True)
    gunler = [json.loads(s) for s in snap.read_text().splitlines()]
    return json.loads(out.stdout), gunler


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('calisma', type=Path)
    a.add_argument('--tohum', type=int, default=871000001)
    a.add_argument('--yollar', default='sur,otaci')
    a.add_argument('--kademe', default='0,3')
    a.add_argument('--node', help='Node.js ikili yolu (varsayılan: PATH üzerinden node)')
    o = a.parse_args()
    node = o.node or shutil.which('node')
    if not node:
        raise SystemExit('Node.js 22+ gerekli')
    w = o.calisma.resolve(); w.mkdir(parents=True, exist_ok=True)
    kaynak = (DEPO / 'test/pve/EKONOMI_65.mjs').read_text()
    statik = {'eylemler': sorted(set(re.findall(r"type:'([a-z._]+)'", kaynak))),
              'savas_kipleri': sorted(set(re.findall(r"fight\('([a-z]+)'", kaynak))),
              'ors_cagrisi': re.findall(r"\{type:'anvil\.upgrade'[^}]*\}", kaynak),
              'ember_bayragi_ors': bool(re.search(r"anvil\.upgrade'[^}]*ember", kaynak))}
    kokler = {'temel': kok(w, 'temel', None),
              'sifir': kok(w, 'sifir', "  if (drop.t === 'ember') { loot.push(drop); return; } // DENEY: Köz cüzdana yazılmaz"),
              'bol': kok(w, 'bol', "  if (drop.t === 'ember') { p.embers = (p.embers || 0) + 1000 * drop.n; loot.push(drop); return; } // DENEY: Köz ×1000")}
    sonuc = []
    for yol, kademe in itertools.product(o.yollar.split(','), map(int, o.kademe.split(','))):
        r = {ad: kos(k, w, ad, yol, kademe, o.tohum, node) for ad, k in kokler.items()}
        koz_toplam = {ad: max((g['p'].get('embers') or 0) for g in r[ad][1]) for ad in r}
        esit = {ad: json.dumps(temizle(r[ad][1]), sort_keys=True) == json.dumps(temizle(r['temel'][1]), sort_keys=True)
                and json.dumps(temizle(r[ad][0]['rows']), sort_keys=True) == json.dumps(temizle(r['temel'][0]['rows']), sort_keys=True)
                for ad in ('sifir', 'bol')}
        sonuc.append({'yol': yol, 'kademe': kademe, 'gun': len(r['temel'][1]), 'en_yuksek_koz': koz_toplam,
                      'koz_alanlari_disinda_esit': esit})
    rapor = {'statik': statik, 'dinamik': sonuc, 'tohum': o.tohum,
             'geri_besleme_yok': (not statik['ember_bayragi_ors'] and 'baskin' not in statik['savas_kipleri']
                                  and all(all(x['koz_alanlari_disinda_esit'].values()) for x in sonuc))}
    print(json.dumps(rapor, ensure_ascii=False, indent=1))
    return 0 if rapor['geri_besleme_yok'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
