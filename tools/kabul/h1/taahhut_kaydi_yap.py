#!/usr/bin/env python3
"""Katman 4 — taahhüt kaydı (korant-h1-taahhut-kaydi/1). MUHAFIZ aracıdır: aday ağacının ve koşu çıktısının DIŞINDA, yetkili
muhafaza ortamında tutulur. Kaydın SHA-256'sı koşudan ÖNCE (ör. koordinasyon kaydına) bildirilir; koşucu --taahhut-kaydi-sha ile
doğrular. Var olan kayda ekleme yeni bir kayıt dosyası (yeni SHA) üretir; eski kayıt silinmez.
  python3 tools/kabul/h1/taahhut_kaydi_yap.py --kayit <yol> --taahhut <sha256> --manifest aday_manifest.json --yetkili <ad>"""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import sys

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--kayit', type=Path, required=True)
p.add_argument('--taahhut', required=True)
p.add_argument('--manifest', type=Path, required=True)
p.add_argument('--yetkili', required=True)
p.add_argument('--tarih', help='ISO-8601 (verilmezse şimdi, UTC)')
a = p.parse_args()
k = json.loads(a.kayit.read_text()) if a.kayit.exists() else {'sema': 'korant-h1-taahhut-kaydi/1', 'kayitlar': []}
if any(x['taahhut'] == a.taahhut for x in k['kayitlar']):
    sys.exit('taahhüt zaten kayıtlı')
k['kayitlar'].append({'taahhut': a.taahhut, 'aday_manifest_sha256': hashlib.sha256(a.manifest.read_bytes()).hexdigest(),
                      'kayit_tarihi': a.tarih or datetime.now(timezone.utc).isoformat(timespec='seconds'), 'yetkili': a.yetkili})
bayt = (json.dumps(k, ensure_ascii=False, indent=1) + '\n').encode()
a.kayit.write_bytes(bayt)
print(hashlib.sha256(bayt).hexdigest())
