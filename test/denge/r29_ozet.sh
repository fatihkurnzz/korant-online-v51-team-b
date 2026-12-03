#!/bin/bash
# kullanım: r29_ozet.sh dosyalar...
set -euo pipefail
DIZIN="$(cd "$(dirname "$0")" && pwd)"
for f in "$@"; do python3 -I - "$f" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]))
for L,s in d['secimler'].items():
    b=d['baskinlik'][L]
    print(f"L{L} seçim: "+' '.join(f"{k}:{v[:3]}" for k,v in s.items()))
    print("    baskınlık (seçili − en zayıf profil, puan): "+' '.join(f"{k}:{max(v.values())-min(v.values()):.0f}" for k,v in b.items()))
PY
done
python3 -I "$DIZIN/r28_ozet.py" "$DIZIN/R28_HEDEFLERI.json" "$@"
