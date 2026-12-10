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
import re
from pathlib import Path
import sys

DIZINLER = ['oyun-son/shared', 'test/uyum/kayitlar', 'tools/kabul/h1', 'test/denge/evidence']
DOSYALAR = ['test/denge/r28_actual.mjs', 'test/denge/kabul.py', 'test/denge/kabul_altyapi.mjs', 'test/denge/kabul_test.py',
            'test/denge/r28_ozet.py', 'test/denge/R28_HEDEFLERI.json', 'test/denge/R29_META_OLCUTU.json',
            'test/denge/KS1_KABUL_TANIMI.json', 'test/denge/R29_META_OLCUTU_v2.json',
            'tools/denge/r29_secici.mjs', 'tools/denge/meydan_kalibre.mjs', 'tools/denge/meydan_kalibre_kit.mjs',
            'test/pve/EKONOMI_65.mjs', 'test/pve/koz_gercek.mjs', 'test/pve/ortak.mjs', 'test/pve/PLANS_R33.json',
            'test/pve/b2_h1_ledger.mjs', 'test/pve/b2_h1_ledger_run.py', 'test/pve/b2_h1_ledger_ozet.py', 'test/pve/b2_h1_population.mjs',
            'test/pve/b2_ekonomi.py', 'test/pve/b2_koz_kos.py', 'test/pve/b2_h1_gates.py',
            'test/pve/b2_koz_ozet.py', 'test/pve/b2_koz_kok.py', 'test/pve/koz_olc.mjs', 'test/pve/b2_h1_equal.mjs',
            'test/pve/b2_h1_contract.test.mjs', 'test/pve/b2_h1_sources.test.mjs', 'test/pve/b2_koz_sabit.mjs', 'test/pve/b2_koz_sabit.test.mjs',
            'test/uyum/replay_kayit.mjs', 'test/uyum/kayit_ortak.mjs', 'tools/kabul/holdout_on_kontrol.py',
            'test/denge/r29_secici_test.mjs', 'test/denge/rev04_guard_test.py', 'test/pve/b2_h1_dogrulayici_test.py',
            'tools/kabul/holdout_on_kontrol_test.py', 'tools/kabul/b2_girdi_esitligi.py',
            'test/denge/evidence/fixtures_default.json', 'test/denge/evidence/fixtures_alt.json',
            'test/denge/evidence/fixtures_offense.json', 'test/denge/TOHUM_KAYDI.json',
            'test/pve/b2_rev04_olcut.py', 'test/pve/b2_rev04_koz_test.py']
SEMA = 'korant-b2-girdi/2'


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def kume(kok):
    out = {}
    for d in DIZINLER:
        root = kok / d
        if not root.is_dir() or root.is_symlink():
            raise ValueError(f'Zorunlu girdi dizini yok veya geçersiz: {d}')
        files = []
        for p in sorted(root.rglob('*')):
            if '__pycache__' in p.parts:
                continue
            if p.is_symlink():
                raise ValueError(f'Girdi simgesel bağlantı: {p.relative_to(kok)}')
            if p.is_file():
                files.append(p)
        if not files:
            raise ValueError(f'Zorunlu girdi dizini boş: {d}')
        for p in files:
            out[str(p.relative_to(kok))] = sha(p)
    for f in DOSYALAR:
        p = kok / f
        if not p.is_file() or p.is_symlink():
            raise ValueError(f'Zorunlu girdi dosyası yok veya geçersiz: {f}')
        out[f] = sha(p)
    return out


def benzersiz(nesne):
    out = {}
    for k, v in nesne:
        if k in out:
            raise ValueError(f'Yinelenen manifest anahtarı: {k}')
        out[k] = v
    return out


def manifest_oku(yol):
    m = json.loads(Path(yol).read_text(), object_pairs_hook=benzersiz)
    if not isinstance(m, dict) or m.get('sema') != SEMA:
        raise ValueError('Manifest REV04 şeması değil')
    g = m.get('girdiler')
    if not isinstance(g, dict) or not g or type(m.get('dosya_sayisi')) is not int or m['dosya_sayisi'] != len(g):
        raise ValueError('Manifest kapsamı veya sayısı geçersiz')
    if any(not isinstance(v, str) or re.fullmatch('[0-9a-f]{64}', v) is None for v in g.values()):
        raise ValueError('Manifest hash eksik veya geçersiz')
    return g


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('islem', choices=('uret', 'denetle'))
    a.add_argument('manifest', nargs='?')
    a.add_argument('--kok', type=Path, default=Path(__file__).resolve().parents[2])
    o = a.parse_args()
    kok = o.kok.resolve()
    try:
        g = kume(kok)
        if o.islem == 'uret':
            print(json.dumps({'sema': SEMA, 'dosya_sayisi': len(g), 'girdiler': g}, ensure_ascii=False, indent=1))
            return 0
        m = manifest_oku(o.manifest)
        fark = sorted(k for k in set(m) | set(g) if k not in m or k not in g or m[k] != g[k])
        print(json.dumps({'esit': not fark, 'dosya': len(m), 'fark_sayisi': len(fark), 'fark': fark[:200]}, ensure_ascii=False, indent=1))
        return 0 if not fark else 1
    except (OSError, ValueError, TypeError) as hata:
        print(json.dumps({'esit': False, 'hata': str(hata)}, ensure_ascii=False), file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
