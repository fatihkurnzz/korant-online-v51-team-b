"""python tools/astra/kit.py REV02 V2 V4"""
import sys
from ekler import binary, index, read_kit, write_kit
from pathlib import Path
kit,v2,v4=map(Path,sys.argv[1:])
kit=kit/'ui_kit'
files={p.stem:p for p in [*kit.glob('*.webp'),*(kit/'hud').glob('*.webp'),*(v4/'ekranlar').glob('portre*webp')]}
entries = {}
for name, p in sorted(files.items()):
    key = name.lower().replace('hud_', '').replace('ortak_', '')
    entries[key] = p.read_bytes()
# Temel kiti yenilerken ayrıca sağlanan kullanıcı katmanlarını koru.
if binary.exists() or index.exists():
    entries.update({k: v for k, v in read_kit().items() if k.startswith(('nb3_', 'nb4_', 'nb5_'))})
write_kit(entries)
