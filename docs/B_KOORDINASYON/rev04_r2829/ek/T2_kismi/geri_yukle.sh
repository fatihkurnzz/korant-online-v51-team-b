#!/bin/sh
# T2 kısmi kayıt noktalarını kabul.py çıktı dizinine bayt-aynı geri kurar.
# Kullanım: sh geri_yukle.sh <bos_cikti_dizini>
set -e
H=$(cd "$(dirname "$0")" && pwd); O=$1; mkdir -p "$O"
tar -xJf "$H/kayit_noktalari.tar.xz" -C "$O"
for f in "$H"/ham/*.json.gz; do b=$(basename "$f" .gz); gzip -dc "$f" > "$O/$b"; done
python3 - "$O" <<'PY'
import json,glob,hashlib,sys,os
o=sys.argv[1]; h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest(); n=0
for p in glob.glob(os.path.join(o,'*.proof.json')):
    d=json.load(open(p)); raw=p.replace('.proof.json','.json')
    assert h(raw)==d['raw_sha256'] and h(os.path.join(o,d['log']))==d['log_sha256'], p; n+=1
print('geri kuruldu ve doğrulandı:', n, 'kayıt noktası')
PY
