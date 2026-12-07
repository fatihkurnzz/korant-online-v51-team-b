#!/usr/bin/env python3
"""B2 geliştirici SPEC inceltmesi: `tools/denge/meydan_kalibre.mjs` SPEC=1 START=1 (kaynaktaki MEYDAN_UZMAN satırından başlar) seviye
seviye, paralel ve kaldığı yerden. Kök = verilen `oyun-son` ağacının shared KOPYASI (<çıktı>/kok/oyun-son/shared; ilk çalıştırmada
kurulur, sonra SHA'sı denetlenir — değişmişse RET). Her seviye <çıktı>/L<sv>.json'a atomik yazılır; tamam.json'a SHA-256'sı işlenir.
Geliştirici tohumu 300M–899M dışında RET. Ölçüm tanımı değişmez; yalnız aday tablo satırı üretir (uzman_satir_yaz.py ile yazılır).
  python3 tools/denge/b2_spec.py <çıktı> --kaynak oyun-son --seviye 46-65 --off 730000000 [--n 200 --jobs 4]
"""
import argparse
import concurrent.futures as cf
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
KAL = ROOT / 'tools/denge/meydan_kalibre.mjs'


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def agac_sha(d):
    return {str(p.relative_to(d)): sha(p) for p in sorted(Path(d).rglob('*')) if p.is_file()}


def seviyeler(s):
    out = []
    for parca in s.split(','):
        a, _, b = parca.partition('-')
        out += list(range(int(a), int(b or a) + 1))
    return out


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('cikti', type=Path)
    a.add_argument('--kaynak', type=Path, required=True)
    a.add_argument('--seviye', required=True)
    a.add_argument('--off', type=int, required=True)
    a.add_argument('--n', type=int, default=200)
    a.add_argument('--jobs', type=int, default=4)
    a.add_argument('--kip', choices=['spec', 'kur'], default='spec', help='spec: SPEC=1 START=1 (varsayılan); kur: KUR=1 kurulum freni (s/d) yeniden ölçümü')
    o = a.parse_args()
    if not 300_000_000 <= o.off <= 899_000_000:
        sys.exit('RET: geliştirici tohumu 300M–899M olmalı')
    d = o.cikti.resolve(); d.mkdir(parents=True, exist_ok=True)
    kok = d / 'kok/oyun-son'
    if not kok.exists():
        shutil.copytree(o.kaynak.resolve() / 'shared', kok / 'shared')
    ks = agac_sha(kok / 'shared')
    meta = d / 'tamam.json'
    t = json.loads(meta.read_text()) if meta.exists() else {'kip': o.kip, 'off': o.off, 'n': o.n, 'kalibre_sha256': sha(KAL), 'kok_shared': ks, 'seviye': {}}
    if (t.get('kip', 'spec'), t['off'], t['n'], t['kalibre_sha256'], t['kok_shared']) != (o.kip, o.off, o.n, sha(KAL), ks):
        sys.exit('RET: mevcut çıktı başka tohum/N/koşucu/kök ile üretilmiş')

    def kos(L):
        hedef = d / f'L{L}.json'
        if hedef.exists():
            return L, sha(hedef), 'var'
        kip = {'SPEC': '1', 'START': '1'} if o.kip == 'spec' else {'KUR': '1'}
        env = {**os.environ, **kip, 'N': str(o.n), 'OFF': str(o.off), 'LEVEL': str(L)}
        tmp = d / f'.L{L}.json.tmp'
        with tmp.open('w') as f, (d / f'L{L}.err').open('w') as e:
            r = subprocess.run(['node', str(KAL), str(kok)], stdout=f, stderr=e, env=env, cwd=ROOT / 'test/denge')
        if r.returncode:
            tmp.unlink(missing_ok=True)
            return L, None, f'rc={r.returncode}'
        tmp.replace(hedef)
        return L, sha(hedef), 'yeni'

    hata = 0
    with cf.ThreadPoolExecutor(o.jobs) as ex:
        for L, h, ne in ex.map(kos, seviyeler(o.seviye)):
            print(json.dumps({'L': L, 'sha256': h, 'durum': ne}), flush=True)
            if h:
                t['seviye'][str(L)] = h
                meta.write_text(json.dumps(t, indent=1))
            else:
                hata += 1
    return 1 if hata else 0


if __name__ == '__main__':
    raise SystemExit(main())
