#!/usr/bin/env python3
"""B2 teslimi: birleştirme sonrası simülasyon ETKİN GİRDİLERİNİN (kod + veri + fikstür + koşucu + ölçüt) eşitlik denetimi.

  python3 tools/kabul/b2_girdi_esitligi.py uret  [--kok .] > docs/B_KOORDINASYON/kanit_fable2/B2_ADAY_GIRDILERI.json
  python3 tools/kabul/b2_girdi_esitligi.py denetle docs/B_KOORDINASYON/kanit_fable2/B2_ADAY_GIRDILERI.json [--kok <birleşik ağaç>]

Küme: savaş/ekonomi simülasyonunun okuduğu her dosya — `oyun-son/shared/**` (motor, ekonomi, tablolar), R28/R29 koşucuları ve
fikstürleri, özgün eşikler, H1/Köz zinciri, B2 doğrulama altyapısı, uyum kayıtları. Arayüz/CSS/görsel/ses (B3) bu kümede DEĞİLDİR.
Çıkış 0: birleşik ağaçtaki her etkin girdi aday manifestindeki SHA-256 ile aynı; 1: fark var (liste basılır; o kanıt devralınamaz).
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

DIZINLER = ['oyun-son/shared', 'test/uyum/kayitlar', 'tools/kabul/h1', 'test/denge/evidence']
DOSYALAR = ['test/denge/r28_actual.mjs', 'test/denge/kabul.py', 'test/denge/kabul_altyapi.mjs', 'test/denge/kabul_test.py',
            'test/denge/r28_ozet.py', 'test/denge/R28_HEDEFLERI.json', 'test/denge/R29_META_OLCUTU.json', 'test/denge/TOHUM_KAYDI.json',
            'tools/denge/meydan_kalibre.mjs', 'tools/denge/meydan_kalibre_kit.mjs',
            'test/pve/EKONOMI_65.mjs', 'test/pve/koz_gercek.mjs', 'test/pve/ortak.mjs', 'test/pve/PLANS_R33.json',
            'test/pve/b2_h1_ledger.mjs', 'test/pve/b2_h1_ledger_run.py', 'test/pve/b2_h1_ledger_ozet.py', 'test/pve/b2_h1_population.mjs',
            'test/pve/b2_ekonomi.py', 'test/pve/b2_koz_kos.py', 'test/pve/b2_h1_gates.py',
            'test/pve/b2_koz_ozet.py', 'test/pve/b2_koz_kok.py', 'test/pve/koz_olc.mjs', 'test/pve/b2_h1_equal.mjs',
            'test/pve/b2_h1_contract.test.mjs', 'test/pve/b2_h1_sources.test.mjs', 'test/pve/b2_koz_sabit.mjs', 'test/pve/b2_koz_sabit.test.mjs',
            'test/uyum/replay_kayit.mjs', 'test/uyum/kayit_ortak.mjs', 'tools/kabul/holdout_on_kontrol.py']


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def kume(kok):
    out = {}
    for d in DIZINLER:
        for p in sorted((kok / d).rglob('*')):
            if p.is_file() and '__pycache__' not in p.parts:
                out[str(p.relative_to(kok))] = sha(p)
    for f in DOSYALAR:
        p = kok / f
        out[f] = sha(p) if p.is_file() else None
    return out


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('islem', choices=('uret', 'denetle'))
    a.add_argument('manifest', nargs='?')
    a.add_argument('--kok', type=Path, default=Path(__file__).resolve().parents[2])
    o = a.parse_args()
    kok = o.kok.resolve()
    if o.islem == 'uret':
        print(json.dumps({'sema': 'korant-b2-girdi/1', 'dosya_sayisi': len(kume(kok)), 'girdiler': kume(kok)}, ensure_ascii=False, indent=1))
        return 0
    m = json.loads(Path(o.manifest).read_text())['girdiler']
    g = kume(kok)
    fark = sorted(k for k in set(m) | set(g) if m.get(k) != g.get(k))
    print(json.dumps({'esit': not fark, 'dosya': len(m), 'fark_sayisi': len(fark), 'fark': fark[:200]}, ensure_ascii=False, indent=1))
    return 0 if not fark else 1


if __name__ == '__main__':
    sys.exit(main())
