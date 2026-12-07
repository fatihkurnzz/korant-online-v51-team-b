#!/usr/bin/env python3
"""B2 geliştirici taraması: varyant kökleri (shared kopyası + küçük sabit yaması) üzerinde R28/R29 seviye koşuları; paralel, kaldığı yerden.

  python3 tools/denge/b2_tarama.py <çıktı_dizini> --varyant AD=YAMA[;YAMA…] … --tur r28|r29 --seviye 34-41 --off 863000000 [--n 200 --nt 10 --jobs 4]
YAMA biçimi: `ENGINE_V=92`, `LS93=A0B1C1D1`, `KIT_URUN=1`, `KOSUCU=kit` (R29'u deneysel kit koşucusuyla), `KIT_SURUM=2` (deneysel koşucu kiti),
`TABLO=<meydan-denge.js yolu>` (aday tablo). Varyant kökü <çıktı>/kok_<ad>/oyun-son altında kurulur (yalnız shared kopyalanır);
her seviye çıktısı <çıktı>/<tur>_<ad>/L<sv>.json, tamamlanınca atomik yazılır ve tamam.json'a SHA-256'sıyla işlenir. Geliştirici tohumları
300M–899M dışında ise RET (kabul tohumu kullanılmaz). Bu araç ölçüm tanımını değiştirmez; dondurulmuş koşucuları olduğu gibi çağırır.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
KOSUCU = {'r28': ROOT / 'test/denge/r28_actual.mjs', 'r29': ROOT / 'tools/denge/meydan_kalibre.mjs',
          'r29kit': ROOT / 'tools/denge/meydan_kalibre_kit.mjs'}


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def kok_kur(cikti, ad, yamalar):
    kok = cikti / f'kok_{ad}' / 'oyun-son'
    isaret = cikti / f'kok_{ad}' / 'yama.json'
    if isaret.exists():
        if json.loads(isaret.read_text()) != yamalar:
            raise SystemExit(f'{ad}: aynı ada farklı yama; ayrı çıktı dizini kullan')
        return kok
    if kok.exists():
        shutil.rmtree(kok)
    shutil.copytree(ROOT / 'oyun-son/shared', kok / 'shared')
    b = kok / 'shared/battle.js'
    for y in yamalar:
        k, v = y.split('=', 1)
        if k == 'ENGINE_V':
            s = b.read_text(); s2 = re.sub(r'export const ENGINE_V = \d+;', f'export const ENGINE_V = {int(v)};', s, count=1)
            assert s2 != s; b.write_text(s2)
        elif k == 'LS93':
            d = dict(zip(v[0::2], v[1::2]))
            s = b.read_text(); s2 = re.sub(r'export const LS93 = \{[^}]*\};', 'export const LS93 = { ' + ', '.join(f'{x}: {"true" if d.get(x, "1") == "1" else "false"}' for x in 'ABCD') + ' };', s, count=1)
            assert s2 != s; b.write_text(s2)
        elif k == 'KIT_URUN':
            f = kok / 'shared/kitsecici.js'; s = f.read_text(); s2 = re.sub(r'export const KIT_URUN = \d+;', f'export const KIT_URUN = {int(v)};', s, count=1)
            assert s2 != s; f.write_text(s2)
        elif k == 'TABLO':
            shutil.copyfile(v, kok / 'shared/meydan-denge.js')
        elif k in ('KOSUCU', 'KIT_SURUM'):
            pass
        else:
            raise SystemExit(f'bilinmeyen yama {y}')
    isaret.write_text(json.dumps(yamalar))
    return kok


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('cikti', type=Path)
    p.add_argument('--varyant', action='append', required=True)
    p.add_argument('--tur', choices=('r28', 'r29'), required=True)
    p.add_argument('--seviye', default='12-65')
    p.add_argument('--off', type=int, required=True)
    p.add_argument('--n', type=int, default=200)
    p.add_argument('--nt', type=int, default=10)
    p.add_argument('--jobs', type=int, default=4)
    p.add_argument('--liste', help='seviye listesi (virgüllü, verilen sırada başlatılır; --seviye yerine). Erken başarısızlık taraması için riskli seviyeler önce.')
    a = p.parse_args()
    if not 300_000_000 <= a.off <= 899_000_000:
        raise SystemExit('geliştirici tohumu 300M–899M olmalı')
    bas, son = map(int, a.seviye.split('-')) if '-' in a.seviye else (int(a.seviye),) * 2
    cikti = a.cikti.resolve(); cikti.mkdir(parents=True, exist_ok=True)
    isler = []
    for v in a.varyant:
        ad, yama = v.split('=', 1) if '=' in v else (v, '')
        yamalar = [y for y in yama.split(';') if y]
        kok = kok_kur(cikti, ad, yamalar)
        opts = dict(y.split('=', 1) for y in yamalar)
        kos = 'r29kit' if a.tur == 'r29' and opts.get('KOSUCU') == 'kit' else a.tur
        d = cikti / f'{a.tur}_{ad}'; d.mkdir(exist_ok=True)
        for L in ([int(x) for x in a.liste.split(',')] if a.liste else range(bas, son + 1)):
            isler.append((ad, kok, kos, d, L, opts))

    def kos(is_):
        ad, kok, kosucu, d, L, opts = is_
        hedef = d / f'L{L}.json'
        if hedef.exists():
            return 'var'
        env = {'PATH': os.defpath + ':' + os.environ['PATH'], 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'LEVEL': str(L), 'N': str(a.n),
               'OFF': str(a.off), 'DENGE_KABUL': '1'}
        if a.tur == 'r29':
            env.update(OLCUM='1', NT=str(a.nt))
        if 'KIT_SURUM' in opts:
            env['KIT_SURUM'] = opts['KIT_SURUM']
        with tempfile.NamedTemporaryFile(dir=d, suffix='.yaziliyor', delete=False) as out, open(d / f'L{L}.err', 'wb') as err:
            rc = subprocess.run(['node', str(KOSUCU[kosucu]), str(kok)], cwd=ROOT / 'test/denge', env=env, stdout=out, stderr=err).returncode
        if rc:
            os.unlink(out.name)
            return f'HATA {ad} L{L} rc={rc}'
        os.replace(out.name, hedef)
        return 'tamam'

    with ThreadPoolExecutor(max_workers=a.jobs) as h:
        sonuc = list(h.map(kos, isler))
    kayit = {'tur': a.tur, 'off': a.off, 'n': a.n, 'nt': a.nt, 'seviye': [bas, son], 'liste': a.liste, 'varyant': a.varyant,
             'kosucu_sha256': {k: sha(v) for k, v in KOSUCU.items()},
             'kok_shared_sha256': {v.split('=', 1)[0]: {str(f.relative_to(cikti)): sha(f) for f in sorted((cikti / f'kok_{v.split("=", 1)[0]}').rglob('*.js'))}
                                   for v in a.varyant},
             'cikti_sha256': {str(f.relative_to(cikti)): sha(f) for f in sorted(cikti.glob(f'{a.tur}_*/L*.json'))}}
    (cikti / f'tamam_{a.tur}.json').write_text(json.dumps(kayit, ensure_ascii=False, indent=1) + '\n')
    hatalar = [s for s in sonuc if s.startswith('HATA')]
    print(json.dumps({'is': len(sonuc), 'tamam': sonuc.count('tamam'), 'var': sonuc.count('var'), 'hata': hatalar}, ensure_ascii=False))
    return 1 if hatalar else 0


if __name__ == '__main__':
    raise SystemExit(main())
