#!/usr/bin/env bash
# bd6491ac'de yaşayan satırların son değiştiren commit'i: Opus römorklu / kök içe aktarım (parent'sız, eski depodan taşınmış) / diğer.
# Kök commit'ler (git rev-list --max-parents=0) katkı sayılmaz: teslim paketinden toplu içe aktarımdır.
set -u; cd "$(git rev-parse --show-toplevel)"; U=bd6491aca9c1eabffa1282868ceeeb4df7bd1720
OP=$(mktemp); KK=$(mktemp); T=$(mktemp)
git rev-list --max-parents=0 $U > $KK
git log $U --format=%H --grep="Co-Authored-By: Claude Opus" | grep -vFf $KK > $OP
echo "dosya,toplam_satir,opus_satir,opus_yuzde,kok_icealim_satir,opus_commitleri"
for f in "$@"; do
  git blame ${BLAMEOPT:-} --line-porcelain $U -- "$f" 2>/dev/null | awk '/^[0-9a-f]{40} /{print $1}' > $T
  t=$(wc -l < $T); o=$(grep -cFf $OP $T); k=$(grep -cFf $KK $T); cs=$(grep -Ff $OP $T | sort -u | cut -c1-8 | tr '\n' ' ')
  awk -v f="$f" -v t=$t -v o=$o -v k=$k -v cs="$cs" 'BEGIN{printf "%s,%d,%d,%.1f,%d,%s\n",f,t,o,(t?100*o/t:0),k,cs}'
done; rm -f $T $OP $KK
