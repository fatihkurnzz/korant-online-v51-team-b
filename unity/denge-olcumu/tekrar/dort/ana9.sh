#!/bin/bash
# ana.sh <klasör> <n> <tohum> VAR=.. : asıl ölçüm, 4 süreç
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; d=ham/ana/$1; n=$2; t=$3; shift 3; mkdir -p $d
for i in 0 1 2 3; do env CIK=$PWD/$d/ TO=$t "$@" dotnet calis/v9/donolc.dll tana $i 4 $n > $d/l$i.txt 2>&1 & done; wait; grep -h Exception $d/l*.txt | head -2; echo "$d $(cat $d/*.jsonl | wc -l)"
