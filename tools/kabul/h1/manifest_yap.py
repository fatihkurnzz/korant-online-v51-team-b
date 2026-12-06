#!/usr/bin/env python3
"""Katman 2 — aday/koşucu manifesti (korant-h1-aday/1, AÇIK). Aday = HEAD; tanım, koşucu SHA'ları ve etkin girdi özeti ağaçtan.
Manifest aday ağacının DIŞINDA saklanır (ağaca yazılırsa commit değişir). Taahhüt ve tohum içermez.
  python3 tools/kabul/h1/manifest_yap.py --kip acik_prova --snapshot-savas 64 > aday_manifest.json"""
import argparse
import json
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import DEPO, etkin_girdiler, kanonik, kosucu_kimligi, sha_bayt, sha_dosya  # noqa: E402

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--kip', required=True, choices=('gelistirici', 'acik_prova', 'bagimsiz_kabul'))
p.add_argument('--snapshot-savas', type=int, required=True)
a = p.parse_args()
m = {'sema': 'korant-h1-aday/1', 'kip': a.kip,
     'aday': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO, text=True).strip(),
     'tanim_sha256': sha_dosya(DEPO / 'tools/kabul/h1/tanim.json'), 'kosucu': kosucu_kimligi(DEPO),
     'etkin_girdi_ozeti': sha_bayt(kanonik(etkin_girdiler(DEPO))), 'snapshot_savas': a.snapshot_savas}
sys.stdout.write(json.dumps(m, ensure_ascii=False, indent=1) + '\n')
