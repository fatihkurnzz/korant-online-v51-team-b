#!/usr/bin/env python3
"""Katman 3 — gizli tohum paketi (korant-h1-gizli/1). Yalnız aday manifestinin SHA-256'sına bağlanır; aday ağacına, tanıma,
koşucuya ya da taahhüt kaydına yazılmaz. Taahhüt = bu dosyanın ham baytlarının SHA-256'sı.
Tohumlar komut satırından değil bir JSON dosyasından okunur: {"ekonomi_tohumlari":[16], "baskin_tohumu":n, "ortak_ornekler":{...}?}
  python3 tools/kabul/h1/girdi_yap.py --manifest aday_manifest.json --tohumlar T.json > gizli_paket.json
Bu araç tohum ÜRETMEZ; bağımsız kabul paketi ayrı muhafaza ortamında hazırlanır."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--manifest', type=Path, required=True)
p.add_argument('--tohumlar', type=Path, required=True)
p.add_argument('--not', dest='not_')
a = p.parse_args()
t = json.loads(a.tohumlar.read_text())
g = {'sema': 'korant-h1-gizli/1', 'aday_manifest_sha256': hashlib.sha256(a.manifest.read_bytes()).hexdigest(),
     'ekonomi_tohumlari': t['ekonomi_tohumlari'], 'baskin_tohumu': t['baskin_tohumu']}
if 'ortak_ornekler' in t:
    g['ortak_ornekler'] = t['ortak_ornekler']
if a.not_:
    g['not'] = a.not_
sys.stdout.write(json.dumps(g, ensure_ascii=False, indent=1) + '\n')
