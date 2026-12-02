#!/bin/bash
# KOK karşılaştırmaları (devam ettirilebilir). Biçim: etiket SUBJ BPROF WA WB LEVEL [ek env]
cd /home/claude/wt4/k_esya/test/denge
R=${ROOT:-../../oyun-son}; OD=${OD:-/tmp/k_esya_is/kok}
while read -r tag subj bp wa wb lv extra; do
  [ -z "$tag" ] && continue; f=$OD/$tag
  [ -f $f.ok ] && continue
  env $extra KOK=1 SUBJ=$subj BPROF=$bp WA=$wa WB=$wb WSEED=${WSEED:-424242} FAC=none LEVEL=$lv N=${N:-40} OFF=${OFF:-989500000} nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $R > $f.json 2> $f.log && touch $f.ok
  echo "$tag $(grep -E '^L[0-9]+ (A|B):' $f.log | sed -E 's/\{.*standard4":([0-9.]+),"rare7":([0-9.]+).*/std \1 rare \2/' | tr '\n' ' ')"
done < "$1"
