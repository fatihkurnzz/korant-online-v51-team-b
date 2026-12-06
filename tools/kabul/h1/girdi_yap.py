#!/usr/bin/env python3
"""H1 girdi dosyası üretici (korant-h1-girdi/1). Aday = HEAD; tanım ve koşucu SHA'ları ağaçtan.
Tohumlar komut satırından değil bir JSON dosyasından okunur: {"ekonomi_tohumlari":[16], "baskin_tohumu":n, "ortak_ornekler":{...}?}
  python3 tools/kabul/h1/girdi_yap.py --kip acik_prova --snapshot-savas 64 --tohumlar T.json > girdi.json
Bu araç tohum ÜRETMEZ; bağımsız kabul girdisi ayrı muhafaza ortamında hazırlanır."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import DEPO, kosucu_kimligi, sha_dosya  # noqa: E402

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--kip', required=True, choices=('gelistirici', 'acik_prova', 'bagimsiz_kabul'))
p.add_argument('--snapshot-savas', type=int, required=True)
p.add_argument('--tohumlar', type=Path, required=True)
p.add_argument('--not', dest='not_')
a = p.parse_args()
t = json.loads(a.tohumlar.read_text())
girdi = {'sema': 'korant-h1-girdi/1', 'kip': a.kip,
         'aday': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO, text=True).strip(),
         'tanim_sha256': sha_dosya(DEPO / 'tools/kabul/h1/tanim.json'), 'kosucu': kosucu_kimligi(DEPO),
         'snapshot_savas': a.snapshot_savas, 'ekonomi_tohumlari': t['ekonomi_tohumlari'],
         'baskin_tohumu': t['baskin_tohumu']}
if 'ortak_ornekler' in t:
    girdi['ortak_ornekler'] = t['ortak_ornekler']
if a.not_:
    girdi['not'] = a.not_
sys.stdout.write(json.dumps(girdi, ensure_ascii=False, indent=1) + '\n')
