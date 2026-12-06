#!/usr/bin/env bash
# B2 kalibrasyon checkpoint'i: koşu dizinlerindeki TAMAMLANMIŞ seviye çıktılarını (atomik yazılmış L*.json + tamam.json) depoya
# gzip -9n ile kopyalar; yarım (.tmp/.yaziliyor) dosyalar alınmaz. Devralan, aynı dizine geri açıp aynı komutla kaldığı yerden sürer.
#   tools/denge/b2_checkpoint.sh <koşu_dizini> <depo_hedef_dizini>
set -euo pipefail
src=$1; mkdir -p "$2"; dst=$(cd "$2" && pwd)
cd "$src"
find . -name 'L*.json' -o -name 'tamam*.json' -o -name 'yama.json' | grep -v '/kok' | while read -r f; do
  mkdir -p "$dst/$(dirname "$f")"; gzip -9nc "$f" > "$dst/$f.gz"; done
find . -name 'L*.json' | grep -v '/kok' | sort | xargs -r sha256sum > "$dst/HAM_SHA256SUMS"
