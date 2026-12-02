#!/bin/bash
# her eşleşme için a tarafının hasarına çarpan uygulayıp skor eğrisini çıkarır
root=$1; L=$2; n=$3; off=$4; out=$5
cd /home/claude/korant_work/r28
P="sur yaran agu nisanci otaci bozan alaz boran"
jobs=""
for a in $P; do for h in 0.7 0.85 1.0 1.18 1.4; do echo "$a $h"; done; done | xargs -P2 -L1 sh -c 'a=$0; h=$1; LEVEL='$L' N='$n' OFF='$off' HC="$a:$h" node ../araclar/r28_teshis.mjs '$root' > '$out'_${a}_$h.json 2>/dev/null'
