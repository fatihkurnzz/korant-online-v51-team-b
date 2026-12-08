#!/usr/bin/env python3
"""Yalnız Git çalışma ağacı ön kontrolü; gerçek holdout değildir.
Kullanım: python3 holdout_git_status_test.py <eski.py> <yamali.py>
"""
import importlib.util
import pathlib
import subprocess
import sys
import tempfile
from unittest.mock import patch

def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

old, new = (load(p, n) for p,n in zip(sys.argv[1:], ['old_guard', 'new_guard']))
count = 0

def check(label, result, expected):
    global count
    if result['durum'] != expected:
        raise RuntimeError(f'{label}: {result!r} != {expected}')
    count += 1
    print(f'PASS {count:02} {label}: {expected}')

with tempfile.TemporaryDirectory() as d:
    root = pathlib.Path(d)
    def git(*args):
        return subprocess.run(['git', *args], cwd=root, check=True, capture_output=True, text=True).stdout.strip()
    git('init', '-q')
    f = root / 'tracked.txt'; f.write_text('a\n'); git('add','-A')
    git('-c','user.name=test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','base')
    head = git('rev-parse','HEAD')
    check('gercek temiz agac', new.denetle_git(root,head), new.GECTI)
    f.write_text('b\n'); check('gercek degismis izlenen dosya',new.denetle_git(root,head),new.KALDI)
    f.write_text('a\n'); u=root/'untracked';u.write_text('x');check('gercek izlenmeyen dosya',new.denetle_git(root,head),new.KALDI);u.unlink()
    check('yanlis aday',new.denetle_git(root,'0'*40),new.KALDI)
    check('kisa aday',new.denetle_git(root,head[:6]),new.KALDI)
    def status_failure(mod, stdout):
        real=mod.git
        def fake(depo,*args):
            if args[0]=='status':
                return subprocess.CompletedProcess(['git',*args],128,stdout,'synthetic status failure')
            return real(depo,*args)
        with patch.object(mod,'git',side_effect=fake):
            return mod.denetle_git(root,head)
    reproduced=status_failure(old,'')
    if reproduced['durum'] != old.GECTI: raise RuntimeError('historical false pass not reproduced')
    print('REPRO: old guard reports GECTI for status RC128 and empty stdout')
    check('status RC128 bos stdout',status_failure(new,''),new.KALDI)
    check('status RC128 dolu stdout',status_failure(new,'?? untracked\n'),new.KALDI)
    for stage,expected in [('HEAD',new.BILINMIYOR),('--verify',new.KALDI)]:
        real=new.git
        def fake(depo,*args):
            if stage in args: return subprocess.CompletedProcess(['git',*args],128,'','synthetic error')
            return real(depo,*args)
        with patch.object(new,'git',side_effect=fake):
            check('rev-parse '+stage,new.denetle_git(root,head),expected)
    check('son temiz agac',new.denetle_git(root,head),new.GECTI)
print(f'{count}/{count} PASS — gecici Git deposu + hata enjeksiyonu; holdout degil')
