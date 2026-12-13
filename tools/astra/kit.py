"""python tools/astra/kit.py REV02 V2 V4"""
import sys,hashlib,json
from pathlib import Path
kit,v2,v4=map(Path,sys.argv[1:])
kit=kit/'ui_kit'
files={p.stem:p for p in [*kit.glob('*.webp'),*(kit/'hud').glob('*.webp'),*(v4/'ekranlar').glob('portre*webp')]}
buf=bytearray()
entries=[]
for name,p in sorted(files.items()):
 b=p.read_bytes()
 key=name.lower().replace('hud_','').replace('ortak_','')
 entries.append([key,len(buf),len(b),hashlib.sha256(b).hexdigest()])
 buf.extend(b)
sha=hashlib.sha256(buf).hexdigest()
Path('oyun-son/img/r4/kit.bin').write_bytes(buf)
Path('oyun-son/js/kit-dizin.js').write_text('export const KIT = '+json.dumps(dict(h=sha,parts=entries))+';\n')
