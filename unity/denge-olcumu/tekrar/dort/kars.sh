#!/bin/bash
# kars.sh <etiket> <n> P1=.. P2=.. [SV=..]
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; e=$1; n=$2; shift 2; mkdir -p ham/k_$e; rm -f ham/k_$e/*.jsonl
for i in 0 1 2 3; do env CIK=$PWD/ham/k_$e/ "$@" dotnet calis/${KOD:-v1}/donolc.dll tkarsi $i 4 $n > ham/k_$e/l$i.txt 2>&1 & done; wait
cat ham/k_$e/l*.txt | grep -v "^karar" | grep -E "Exception|at |savaş" | head -5
python3 ozet.py $e "$*"
