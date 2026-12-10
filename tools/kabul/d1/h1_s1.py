#!/usr/bin/env python3
"""D-1 / S1 için H1 Kapı 1 yeniden ölçümü (geliştirici; kabul kanıtı DEĞİL). Ön kayıt: kanit_fable/b6/D1_S1_ON_KAYIT.md §3 K3.

Bir H1 koşusunun (tools/kabul/h1/h1_kos.py çıktısı) ekonomi anlık görüntüleri S1'den bağımsızdır (ekonomi baskına girmez); bu araç
her yörüngenin anlık görüntüsünde baskını AYNI tohum şemasıyla (OFF = baskın tohumu, SEED_INDEX = tohum indisi, ilk N savaş = N=64
koşusunun ön eki) mevcut kaynakta ve isteğe bağlı ENRAGE (BASKIN.enrageTurn) ile yeniden koşar ve Kapı 1'i aynı formülle hesaplar:
yörünge = Σ_gün 3 × ortalama(payUnits) / 1.024.000; blok = 64 yörünge ortalaması; 16 blok, t(0,975; 15) %95 GA, bant [0,285; 0,315].
ENRAGE verilmezse (taban) ilk N savaşın payUnits'i kaynak koşunun baskin.jsonl'iyle eşleşmelidir (ön ek denetimi).

  python3 tools/kabul/d1/h1_s1.py <h1 koşu dizini> <çıktı dizini> --n 8 [--enrage 44] [--jobs 1]
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
import gzip
import json
import math
import os
from pathlib import Path
import statistics
import subprocess

DEPO = Path(__file__).resolve().parents[3]
T975_15 = 2.131449545559323
BIRIM = 1024000


def kos(et, kosu, cikti, n, enrage, s1k=None):
    hedef = cikti / 'yorunge' / et
    son = hedef / 'baskin.jsonl'
    if son.exists() and (hedef / 'tamam').exists():
        return et
    hedef.mkdir(parents=True, exist_ok=True)
    tamam = json.loads((kosu / 'yorunge' / et / 'tamam.json').read_bytes())
    girdi = json.loads((kosu / 'girdi.json').read_bytes())
    gd = hedef / 'girdi'
    gd.mkdir(exist_ok=True)
    (gd / f'snap_{et}.jsonl').write_bytes(gzip.decompress((kosu / 'yorunge' / et / 'anlik.jsonl.gz').read_bytes()))
    if son.exists():
        son.unlink()
    env = {'PATH': os.environ.get('PATH', os.defpath), 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'OFF': str(girdi['baskin_tohumu']),
           'N': str(n), 'SEED_INDEX': str(tamam['tohum_indisi']), 'S1_KOK': str(DEPO / 'oyun-son')}
    if enrage is not None:
        env['ENRAGE'] = str(enrage)
    if s1k is not None:  # üçüncü deneme (Kül Öfkesi): kul_onyukle.mjs BASKIN.ofke değerini yalnız bu süreçte ayarlar
        env['S1K'] = s1k
    r = subprocess.run(['node', '--import', str(DEPO / 'tools/kabul/d1/ofke_onyukle.mjs'),
                        '--import', str(DEPO / 'tools/kabul/d1/kul_onyukle.mjs'), str(DEPO / 'test/pve/koz_gercek.mjs'),
                        str(DEPO / 'oyun-son'), str(gd), str(son)], env=env, cwd=DEPO, capture_output=True, text=True)
    if s1k is not None and 'kul_onyukle: BASKIN.ofke=' not in r.stderr:
        raise RuntimeError(f'{et}: kul_onyukle uygulanmadı')
    if r.returncode or 'koz_gercek bitti' not in r.stderr:
        raise RuntimeError(f'{et}: koz_gercek rc={r.returncode} {r.stderr[-300:]}')
    (gd / f'snap_{et}.jsonl').unlink()
    gd.rmdir()
    (hedef / 'tamam').write_text('1')
    return et


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('kosu', type=Path)
    p.add_argument('cikti', type=Path)
    p.add_argument('--n', type=int, required=True)
    p.add_argument('--enrage', type=int)
    p.add_argument('--jobs', type=int, default=1)
    p.add_argument('--s1k', help='kul_onyukle S1K değeri: kapali | from,full,turn,step,cap,hit (verilmezse kaynaktaki BASKIN.ofke)')
    p.add_argument('--onek-denetimi', action='store_true', help='taban (kapalı) koşuda ilk N savaşın kaynak koşuyla eşitliğini say')
    a = p.parse_args()
    kosu, cikti = a.kosu.resolve(), a.cikti.resolve()
    cikti.mkdir(parents=True, exist_ok=True)
    etiketler = sorted(x.name for x in (kosu / 'yorunge').iterdir() if not x.name.startswith('.'))
    with ThreadPoolExecutor(max_workers=a.jobs) as h:
        list(h.map(lambda et: kos(et, kosu, cikti, a.n, a.enrage, a.s1k), etiketler))
    blok = defaultdict(list)
    yol = defaultdict(list)
    taban = (a.enrage in (None, 0) and a.s1k is None) or a.onek_denetimi
    onek_uyusmaz = 0
    savas = 0
    for et in etiketler:
        satirlar = [json.loads(s) for s in (cikti / 'yorunge' / et / 'baskin.jsonl').read_bytes().splitlines()]
        kaynak = [json.loads(s) for s in (kosu / 'yorunge' / et / 'baskin.jsonl').read_bytes().splitlines()]
        assert [s['day'] for s in satirlar] == [s['day'] for s in kaynak], et
        birikim = 0.0
        for s, k in zip(satirlar, kaynak):
            pu = [x['payUnits'] for x in s['savas']]
            assert len(pu) == a.n and [x['seed'] for x in s['savas']] == [x['seed'] for x in k['savas'][:a.n]], et
            if taban and pu != [x['payUnits'] for x in k['savas'][:a.n]]:
                onek_uyusmaz += 1
            birikim += 3 * statistics.fmean(pu) / BIRIM
            savas += len(pu)
        b = int(et[1:3])
        blok[b].append(birikim)
        yol[et.split('-')[1]].append(birikim)
    ort = [statistics.fmean(v) for _, v in sorted(blok.items())]
    m, sd = statistics.fmean(ort), statistics.stdev(ort)
    yari = T975_15 * sd / math.sqrt(len(ort))
    yol_ort = {k: statistics.fmean(v) for k, v in sorted(yol.items())}
    sonuc = {'sema': 'korant-d1-h1-s1/1', 'kaynak_kosu': str(kosu), 'n_savas_gun': a.n, 'enrageTurn': a.enrage or 0,
             'yorunge': len(etiketler), 'savas': savas, 'n_blok': len(ort), 'blok_ortalamalari': ort, 'ortalama': m, 'sd': sd,
             'ga95': [m - yari, m + yari], 'bant': [0.285, 0.315], 'kapi1_gecti': 0.285 <= m - yari and m + yari <= 0.315,
             'onek_uyusmaz_gun': onek_uyusmaz if taban else None, 's1k': a.s1k, 'yol_ortalamalari': yol_ort,
             'not': 'geliştirici ölçümü; N=64 dışı değer resmî Kapı 1 değildir; kabul kanıtı DEĞİL'}
    (cikti / 'ozet.json').write_text(json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({k: sonuc[k] for k in ('enrageTurn', 'n_savas_gun', 'yorunge', 'ortalama', 'ga95', 'kapi1_gecti', 'onek_uyusmaz_gun')},
                     ensure_ascii=False))


if __name__ == '__main__':
    main()
