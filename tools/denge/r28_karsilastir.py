#!/usr/bin/env python3
"""b2_tarama.py R28 varyant dizinlerini resmî özetleyiciyle (test/denge/r28_ozet.py) özetler ve yan yana koyar.
  python3 tools/denge/r28_karsilastir.py <tarama_dizini> [varyant …] > karsilastirma.json"""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
d = Path(sys.argv[1])
adlar = sys.argv[2:] or sorted(p.name[4:] for p in d.glob('r28_*') if p.is_dir())
out = {}
for ad in adlar:
    files = sorted((d / f'r28_{ad}').glob('L*.json'), key=lambda p: int(p.stem[1:]))
    if not files:
        continue
    oz = json.loads(subprocess.check_output([sys.executable, str(ROOT / 'test/denge/r28_ozet.py'), str(ROOT / 'test/denge/R28_HEDEFLERI.json'),
                                             *map(str, files), '--json']))
    sv = oz['seviyeler']
    ilk = {L: v['ilk_hamle_skor'] for L, v in sv.items()}
    out[ad] = {'seviye': len(sv), 'sert': sum(v['sert_ihlal'] for v in sv.values()), 'tercih': sum(v['tercih_ihlal'] for v in sv.values()),
               'uzmanlik': sum(1 for L, t, *_ in oz['ihlaller'] if t == 'uzmanlik'),
               'ilk_hamle': ilk, 'ilk_hamle_ort': round(sum(ilk.values()) / len(ilk), 2), 'ilk_hamle_max': max(ilk.values()),
               'ilk_hamle_gt55': sum(x > 55 for x in ilk.values()), 'ilk_hamle_gt54': sum(x > 54 for x in ilk.values()),
               'ihlaller': oz['ihlaller']}
print(json.dumps(out, ensure_ascii=False, indent=1))
