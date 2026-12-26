#!/bin/bash
# kk.sh <etiket> <n> <tohum> <KIP> <KIT1> <KIT2> <uzmanlık,uzmanlık..> : yalnız o uzmanlığın yetenek seçimi değişir
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; d=ham/kk_$1; mkdir -p $d
for i in 0 1 2 3; do CIK=$PWD/$d/ TO=$3 KIP=$4 KIT1=$5 KIT2=$6 YALNIZ=$7 P1="${PP:-akil:dw=0.6}" SV=${SV:-26,36,46,56,65} dotnet calis/${KOD:-v6}/donolc.dll tkitkars $i 4 $2 > $d/l$i.txt 2>&1 & done; wait
grep -h Exception $d/l*.txt | head -2; echo "== $1 $4 $5 / $6"; python3 ozkit.py $d
