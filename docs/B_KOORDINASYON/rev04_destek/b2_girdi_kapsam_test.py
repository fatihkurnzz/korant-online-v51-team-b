#!/usr/bin/env python3
"""REV04 birleşim yaması: sentetik dosya ağacında kapsam ve fail-closed CLI kontrolü.
Kullanım: python3 b2_girdi_kapsam_test.py <birlesik b2_girdi_esitligi.py>
Gerçek savaş/ekonomi/holdout koşusu değildir.
"""
import importlib.util
import json
from pathlib import Path
import contextlib
import io
from types import SimpleNamespace
import sys
import tempfile

EK = [
    'test/pve/b2_h1_ledger_run.py', 'test/pve/b2_h1_ledger_ozet.py', 'test/pve/b2_h1_population.mjs',
    'test/pve/b2_h1_contract.test.mjs', 'test/pve/b2_h1_sources.test.mjs',
    'test/pve/b2_koz_sabit.mjs', 'test/pve/b2_koz_sabit.test.mjs',
    'test/pve/b2_h1_dogrulayici_test.py', 'test/pve/b2_rev04_olcut.py', 'test/pve/b2_rev04_koz_test.py',
]
script = Path(sys.argv[1]).resolve()
spec = importlib.util.spec_from_file_location('guard', script)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
count = 0

def check(name, ok):
    global count
    if not ok:
        raise RuntimeError(name)
    count += 1
    print(f'PASS {count:02}: {name}')

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp) / 'tree'; root.mkdir()
    manifest = Path(tmp) / 'manifest.json'
    def put(f, text='synthetic\n'):
        p = root / f; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(text)
        return p
    for d in mod.DIZINLER:
        put(d + '/sentetik.txt')
    for f in mod.DOSYALAR:
        put(f)
    def run(*args):
        saved = sys.argv
        out, err = io.StringIO(), io.StringIO()
        try:
            sys.argv = [str(script), *args, '--kok', str(root)]
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                rc = mod.main()
            return SimpleNamespace(returncode=rc, stdout=out.getvalue(), stderr=err.getvalue())
        finally:
            sys.argv = saved
    check('10 ek dosyanin tam ve benzersiz kapsami', all(mod.DOSYALAR.count(f) == 1 for f in EK))
    r = run('uret'); check('manifest uretimi', r.returncode == 0)
    data = json.loads(r.stdout); original = r.stdout; manifest.write_text(original)
    check('ek 10 dosyanin manifestteki SHA-256 kaydi', all(len(data['girdiler'][f]) == 64 for f in EK))
    check('degismeyen agac esit', run('denetle', str(manifest)).returncode == 0)
    for f in EK:
        p = root / f; old = p.read_bytes(); p.write_bytes(old + b'changed')
        r = run('denetle', str(manifest)); check('degisiklik reddi: ' + f, r.returncode != 0 and f in r.stdout)
        p.write_bytes(old); p.unlink()
        r = run('uret'); check('eksik dosya reddi: ' + f, r.returncode != 0 and f in r.stderr)
        p.write_bytes(old)
    for name, value in [('eski sema', 'korant-b2-girdi/1'), ('yanlis sema', 'bad')]:
        copy = json.loads(original); copy['sema'] = value; manifest.write_text(json.dumps(copy))
        check(name, run('denetle', str(manifest)).returncode != 0)
    for name, value in [('null hash', None), ('bozuk hash', '123')]:
        copy = json.loads(original); copy['girdiler'][EK[0]] = value; manifest.write_text(json.dumps(copy))
        check(name, run('denetle', str(manifest)).returncode != 0)
    copy = json.loads(original); del copy['girdiler'][EK[0]]; copy['dosya_sayisi'] -= 1; manifest.write_text(json.dumps(copy))
    check('eksik manifest anahtari', run('denetle', str(manifest)).returncode != 0)
    manifest.write_text(original.replace('"sema":', '"sema": "korant-b2-girdi/2", "sema":', 1))
    check('yinelenen JSON anahtari', run('denetle', str(manifest)).returncode != 0)
    manifest.write_text(original)
    d = root / mod.DIZINLER[0]; p = d / 'sentetik.txt'; p.unlink()
    check('bos zorunlu dizin', run('uret').returncode != 0)
    d.rmdir(); check('eksik zorunlu dizin', run('uret').returncode != 0)
    put(mod.DIZINLER[0] + '/sentetik.txt')
    p = root / EK[0]; old = p.read_bytes(); p.unlink(); p.symlink_to(root / EK[1])
    check('zorunlu dosya symlink reddi', run('uret').returncode != 0)
    p.unlink(); p.write_bytes(old)
    check('geri yuklenen agac tekrar esit', run('denetle', str(manifest)).returncode == 0)
print(f'{count}/{count} PASS — sentetik, urun veya bagimsiz kabul degil')
