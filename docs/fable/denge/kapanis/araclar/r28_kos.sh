#!/bin/bash
# kullanım: r28_kos.sh KOK ETIKET N OFF "seviyeler" [paralel]
root=$1; tag=$2; n=$3; off=$4; lv=$5; par=${6:-2}
cd /home/claude/korant_work/r28
for L in $lv; do echo $L; done | xargs -P$par -I{} sh -c "LEVEL={} N=$n OFF=$off MIRROR=1 node ../araclar/r28_actual.mjs $root > out/${tag}_L{}.json 2> out/${tag}_L{}.err || echo HATA {}"
