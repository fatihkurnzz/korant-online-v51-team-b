#!/bin/bash
# özet: dizindeki KOK günlüklerinden A/B toplam, std, rare
for f in "$@"; do for l in $f/*.log; do t=$(basename $l .log); echo "$(basename $f) $t $(grep -E '^L[0-9]+ (A|B):' $l | sed -E 's/^L([0-9]+) (A|B): ([0-9.]+) .*standard4":([0-9.]+),"rare7":([0-9.]+).*/\2 \3 (s\4 r\5)/' | tr '\n' ' ')"; done; done
