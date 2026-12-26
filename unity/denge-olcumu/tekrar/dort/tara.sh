#!/bin/bash
# tara.sh <etiket> <n> <P2> varyant... : her varyant 4 parça, 4 süreçle kuyruktan
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; e=$1; n=$2; p2=$3; shift 3; k=0
for v in "$@"; do k=$((k+1)); d=ham/k_$e$k; mkdir -p $d; rm -f $d/*; echo "$v" > $d/ad.txt; for i in 0 1 2 3; do echo "$d|$v|$i"; done; done | xargs -P4 -I{} bash -c 'IFS="|" read -r d v i <<< "{}"; CIK=$PWD/$d/ P1="$v" P2="'"$p2"'" dotnet calis/${KOD:-v1}/donolc.dll tkarsi $i 4 '$n' > $d/l$i.txt 2>&1'
k=0; for v in "$@"; do k=$((k+1)); python3 ozet.py $e$k "$v / $p2"; done
