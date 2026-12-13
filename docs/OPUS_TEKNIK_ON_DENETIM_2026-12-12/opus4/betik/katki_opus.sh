#!/usr/bin/env bash
# OPUS4-5: bd6491ac geçmişinde 'Co-Authored-By: Claude <Model>' römorkuna göre ürün yollarına katkı (salt okunur).
set -u; cd "$(git rev-parse --show-toplevel)"; U=${1:-bd6491aca9c1eabffa1282868ceeeb4df7bd1720}
echo "# urun=$U"
for M in "Claude Opus" "Claude Fable" "Claude Sonnet"; do
  n=$(git log $U --format=%H --grep="Co-Authored-By: $M" -- oyun-son sunucu test tools | wc -l)
  echo "## $M commit (ürün yollari): $n"
done
echo "## Opus römorklu commitlerin dokunduğu ürün dosyaları (alan,dosya,commit_sayisi)"
git log $U --format=%H --grep="Co-Authored-By: Claude Opus" -- oyun-son sunucu test tools | while read h; do
  git show --name-only --format= $h -- oyun-son sunucu test tools; done | grep -v '^$' | sort | uniq -c | sort -rn | awk '{f=$2; a=f; sub(/\/.*/,"",a);
  if(f~/^oyun-son\/shared\//)a="shared(mekanik)"; else if(f~/^oyun-son\/js\/pk-/)a="paket(üretilmiş)"; else if(f~/^oyun-son\/js\//)a="istemci-js"; else if(f~/^oyun-son\//)a="istemci-diger"; else if(f~/^tools\/b2|^tools\/kabul|^tools\/ks1|rev04/)a="b2/kabul-arac"; print a","f","$1}'
