#!/bin/bash
cd /home/user/korant-online-v51-team-b
K=$1; L=$2; O=/tmp/claude-0/s/091537853980/scratchpad/h3; A=/tmp/claude-0/s/091537853980/scratchpad/aday1/oyun-son; s=$(date +%s)
if [ $K = r29 ]; then env -i PATH=$PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1 LEVEL=$L NT=40 N=200 OLCUM=1 OFF=548004000 node tools/denge/meydan_kalibre.mjs $A > $O/r29-L$L.json 2> $O/r29-L$L.err
else env -i PATH=$PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1 LEVEL=$L N=200 OFF=301004000 node test/denge/r28_actual.mjs $A > $O/r28-L$L.json 2> $O/r28-L$L.err; fi
echo "$K L$L RC=$? $(( $(date +%s)-s ))s" >> $O/ozet.txt
