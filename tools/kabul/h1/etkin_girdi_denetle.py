#!/usr/bin/env python3
"""Ekonomi, Köz ve H1 koşucularının etkin girdi / manifest kapsam denetleyicisi.

Seçilen depo kökündeki (`--kok`) gerçek geçişli ES modül bağımlılıklarını ve
veri/koşucu dosyalarını çıkarır; bunu şu 5 mekanizmanın kendi bildirdiği girdi
listeleriyle karşılaştırır:
  1. tools/kabul/h1/ortak.py       (etkin_girdiler)
  2. tools/kabul/b2_girdi_esitligi.py (kume)
  3. test/pve/b2_ekonomi.py        (manifest inputs)
  4. test/pve/b2_koz_kos.py        (manifest inputs)
  5. test/pve/b2_h1_ledger_run.py  (manifest inputs)

Eksik yoksa çıkış 0, eksik varsa çıkış 1.
"""
import argparse
import ast
from collections import deque
import json
from pathlib import Path
import re
import subprocess
import sys

STATIC_IMPORT_RE = re.compile(
    r'''(?:import|export)\s+(?:[^'"()]*?\s+from\s+)?['"]((?:\.\.?/)+[^'"]+|\./[^'"]+)['"]'''
)
SHARED_LOAD_RE = re.compile(r'''shared['"]\s*,\s*n\s*\+\s*['"]\.js['"]''')


def _extract_js_deps(kok: Path, seeds: list[str]) -> set[str]:
    """Kökten başlayarak yerel .js/.mjs ES importlarını ve known shared/data dosyalarını çıkarır."""
    visited: set[str] = set()
    q = deque()
    for rel in seeds:
        if (kok / rel).is_file():
            q.append(rel)

    while q:
        rel = q.popleft()
        if rel in visited:
            continue
        visited.add(rel)
        text = (kok / rel).read_text(errors='ignore')
        base = (kok / rel).parent
        for spec in STATIC_IMPORT_RE.findall(text):
            target = (base / spec).resolve()
            if target.is_file():
                try:
                    t_rel = str(target.relative_to(kok))
                    if t_rel not in visited:
                        q.append(t_rel)
                except ValueError:
                    pass
        # EKONOMI_65 / ortak / cikar içindeki dinamik shared yükleyicileri
        for m in re.finditer(r"PLANS_R33\.json", text):
            p = kok / 'test/pve/PLANS_R33.json'
            if p.is_file():
                visited.add('test/pve/PLANS_R33.json')

    # ortak.mjs, EKONOMI_65.mjs ve cikar.mjs dinamik olarak oyun-son/shared/*.js (alt dizinler dahil) okur
    shared_dir = kok / 'oyun-son/shared'
    if shared_dir.is_dir():
        for p in shared_dir.rglob('*'):
            if p.is_file() and '__pycache__' not in p.parts:
                visited.add(str(p.relative_to(kok)))
    return visited


def _eval_python_list_from_ortak(kok: Path) -> set[str]:
    script = (
        f"import json, sys; sys.path.insert(0, {str(kok / 'tools/kabul/h1')!r}); "
        f"import ortak; print(json.dumps(sorted(ortak.etkin_girdiler({str(kok)!r}))))"
    )
    out = subprocess.check_output([sys.executable, '-c', script], text=True)
    return set(json.loads(out))


def _eval_b2_girdi_esitligi(kok: Path) -> set[str]:
    script = (
        f"import json, sys; sys.path.insert(0, {str(kok / 'tools/kabul')!r}); "
        f"import b2_girdi_esitligi as b; "
        f"print(json.dumps(sorted(k for k, v in b.kume(__import__('pathlib').Path({str(kok)!r})).items() if v is not None)))"
    )
    out = subprocess.check_output([sys.executable, '-c', script], text=True)
    return set(json.loads(out))


def _scan_runner_manifest_files(kok: Path, runner_rel: str) -> set[str]:
    """Koşucu kaynak kodundaki manifest dosya/glob ifadelerini AST + metinle çözer."""
    src = (kok / runner_rel).read_text()
    tree = ast.parse(src)
    here = (kok / runner_rel).parent
    found: set[str] = {runner_rel}

    for node in ast.walk(tree):
        # HERE / 'foo.ext'
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div):
            if isinstance(node.left, ast.Name) and node.left.id == 'HERE' and isinstance(node.right, ast.Constant):
                if isinstance(node.right.value, str):
                    p = (here / node.right.value).resolve()
                    if p.is_file():
                        found.add(str(p.relative_to(kok)))
            # code (ör. b2_koz_kos içinde code = HERE/'koz_gercek.mjs')
        # .glob('*.js') vs .rglob('*')
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            if node.func.attr in ('glob', 'rglob') and node.args and isinstance(node.args[0], ast.Constant):
                pat = node.args[0].value
                if isinstance(pat, str) and 'oyun-son/shared' in ast.get_source_segment(src, node.func.value) or (
                    'shared' in src and node.func.attr in ('glob', 'rglob')
                ):
                    shared = kok / 'oyun-son/shared'
                    if shared.is_dir():
                        it = shared.rglob(pat) if node.func.attr == 'rglob' else shared.glob(pat)
                        for p in it:
                            if p.is_file() and '__pycache__' not in p.parts:
                                found.add(str(p.relative_to(kok)))
    # Bilinen açık eşleme: code = HERE / 'koz_gercek.mjs' vb. zaten ast.BinOp ile yakalanır.
    return found


def denetle(kok: Path) -> dict:
    kok = kok.resolve()
    js_all = _extract_js_deps(kok, [
        'test/pve/EKONOMI_65.mjs',
        'test/pve/koz_gercek.mjs',
        'test/pve/b2_h1_ledger.mjs',
        'test/pve/ortak.mjs',
        'tools/kabul/h1/cikar.mjs',
    ])
    shared_all = {str(p.relative_to(kok)) for p in (kok / 'oyun-son/shared').rglob('*')
                  if p.is_file() and '__pycache__' not in p.parts}

    ekonomi_js = _extract_js_deps(kok, ['test/pve/EKONOMI_65.mjs'])
    koz_js = _extract_js_deps(kok, ['test/pve/koz_gercek.mjs'])

    beklenen = {
        'ortak_py': sorted(
            js_all | {
                'tools/kabul/h1/tanim.json', 'tools/kabul/h1/h1_kos.py', 'tools/kabul/h1/h1_dogrula.py',
                'tools/kabul/h1/ortak.py', 'tools/kabul/holdout_on_kontrol.py',
                'test/denge/kabul.py', 'test/denge/TOHUM_KAYDI.json',
            }
        ),
        'b2_girdi_esitligi_py': sorted(
            shared_all | {
                'test/denge/TOHUM_KAYDI.json', 'test/pve/EKONOMI_65.mjs', 'test/pve/koz_gercek.mjs',
                'test/pve/ortak.mjs', 'test/pve/PLANS_R33.json', 'test/pve/b2_h1_ledger.mjs',
                'test/pve/b2_h1_ledger_run.py', 'test/pve/b2_h1_ledger_ozet.py',
                'test/pve/b2_h1_population.mjs', 'test/pve/b2_ekonomi.py', 'test/pve/b2_koz_kos.py',
                'test/pve/b2_h1_gates.py', 'test/pve/b2_koz_ozet.py', 'test/pve/b2_koz_kok.py',
                'test/pve/b2_h1_contract.test.mjs', 'test/pve/b2_h1_sources.test.mjs',
                'test/pve/b2_koz_sabit.mjs', 'test/pve/b2_koz_sabit.test.mjs',
                'tools/kabul/holdout_on_kontrol.py',
            }
        ),
        'b2_ekonomi_py': sorted(shared_all | {'test/pve/EKONOMI_65.mjs', 'test/pve/b2_ekonomi.py'}),
        'b2_koz_kos_py': sorted(
            koz_js | {'test/pve/b2_ekonomi.py', 'test/pve/b2_koz_ozet.py', 'test/pve/b2_koz_kos.py'}
        ),
        'b2_h1_ledger_run_py': sorted(
            ekonomi_js | {
                'test/pve/b2_h1_ledger.mjs', 'test/pve/ortak.mjs', 'test/pve/PLANS_R33.json',
                'test/pve/b2_ekonomi.py', 'test/pve/b2_h1_ledger_ozet.py', 'test/pve/b2_h1_ledger_run.py',
            }
        ),
    }
    # yalniz depo içinde gerçekten var olan dosyalar
    beklenen = {k: [f for f in v if (kok / f).is_file()] for k, v in beklenen.items()}

    gercek = {
        'ortak_py': _eval_python_list_from_ortak(kok),
        'b2_girdi_esitligi_py': _eval_b2_girdi_esitligi(kok),
        'b2_ekonomi_py': _scan_runner_manifest_files(kok, 'test/pve/b2_ekonomi.py'),
        'b2_koz_kos_py': _scan_runner_manifest_files(kok, 'test/pve/b2_koz_kos.py'),
        'b2_h1_ledger_run_py': _scan_runner_manifest_files(kok, 'test/pve/b2_h1_ledger_run.py'),
    }

    eksikler = {
        ad: sorted(set(beklenen[ad]) - gercek[ad])
        for ad in beklenen
    }
    toplam_eksik = sum(len(v) for v in eksikler.values())
    return {
        'kok': str(kok),
        'toplam_eksik': toplam_eksik,
        'arac_eksik_sayilari': {ad: len(v) for ad, v in eksikler.items()},
        'eksikler': eksikler,
    }


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--kok', type=Path, default=Path(__file__).resolve().parents[3])
    p.add_argument('--json', action='store_true', help='JSON çıktı ver (varsayılan)')
    args = p.parse_args()
    rapor = denetle(args.kok)
    print(json.dumps(rapor, ensure_ascii=False, indent=2))
    return 0 if rapor['toplam_eksik'] == 0 else 1


if __name__ == '__main__':
    raise SystemExit(main())
