#!/usr/bin/env python3
"""B2 R29 Tur 4 (K15 z artımlı) sürücüsü: tools/denge/hucre_olc.mjs (dondurulmuş meydan_kalibre.mjs + Opus HUCRE bloğu) ile yalnız
listelenen hücreleri, turnuva ile AYNI tohumla ölçer. Seviye başına <cikti>/L<sv>.json atomik; kaldığı yerden sürer.

  python3 tools/denge/b2_hucre.py <kok/oyun-son> <hucre.json> <cikti> --off 760000000 [--nt 25 --jobs 4]
hucre.json: artimli.py plan çıktısı ({L: [[a,pa,b,pb],…]}) ya da kontrol.json. Geliştirici tohumu 300M–899M dışında RET.
"""
import argparse, json, os, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def main():
    p = argparse.ArgumentParser(); p.add_argument('kok', type=Path); p.add_argument('hucre', type=Path); p.add_argument('cikti', type=Path)
    p.add_argument('--off', type=int, required=True); p.add_argument('--nt', type=int, default=25); p.add_argument('--jobs', type=int, default=4)
    a = p.parse_args()
    if not 300_000_000 <= a.off <= 899_000_000: raise SystemExit('geliştirici tohumu 300M–899M olmalı')
    H = json.loads(a.hucre.read_text()); a.cikti.mkdir(parents=True, exist_ok=True)
    for L, v in H.items():  # boş hücre listesi: ölçüm yok, birleştirici için boş çıktı (artimli.py her seviyeyi okur)
        if not v and not (a.cikti / f'L{L}.json').exists():
            (a.cikti / f'L{L}.json').write_text(json.dumps({'bos': True, 'hucre': {str(L): []}}))
    isler = sorted((int(L), v) for L, v in H.items() if v)
    # Büyük işleri önce başlat (yük dengesi)
    isler.sort(key=lambda x: -len(x[1]))

    def kos(is_):
        L, liste = is_; hedef = a.cikti / f'L{L}.json'
        if hedef.exists(): return 'var'
        hf = a.cikti / f'L{L}.hucre.json'; hf.write_text(json.dumps({str(L): liste}))
        env = {'PATH': os.environ['PATH'], 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'LEVEL': str(L), 'N': '1', 'NT': str(a.nt),
               'OFF': str(a.off), 'DENGE_KABUL': '1', 'OLCUM': '1', 'HUCRE': str(hf)}
        with tempfile.NamedTemporaryFile(dir=a.cikti, suffix='.yaziliyor', delete=False) as out, open(a.cikti / f'L{L}.err', 'wb') as err:
            rc = subprocess.run(['node', str(ROOT / 'tools/denge/hucre_olc.mjs'), str(a.kok)], cwd=ROOT / 'test/denge', env=env, stdout=out, stderr=err).returncode
        if rc: os.unlink(out.name); return f'HATA L{L} rc={rc}'
        os.replace(out.name, hedef); return 'tamam'

    with ThreadPoolExecutor(max_workers=a.jobs) as h: s = list(h.map(kos, isler))
    hata = [x for x in s if x.startswith('HATA')]
    print(json.dumps({'is': len(s), 'tamam': s.count('tamam'), 'var': s.count('var'), 'hata': hata}, ensure_ascii=False))
    return 1 if hata else 0


if __name__ == '__main__':
    raise SystemExit(main())
