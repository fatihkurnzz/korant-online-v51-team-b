#!/bin/bash
cd /tmp/claude-0/s/333146627877/scratchpad/denge2
until grep -q BITTI ilerleme.txt 2>/dev/null; do sleep 5; done
for d in "dnacc 0 1 1" "dnbirim 0 1 1" "kaynak 0 1 1 1 k" "carpan 0 1 1 1 k"; do set -- $d; (cd olc; dotnet bin/Release/net8.0/donolc.dll $@ > ../gunluk/$1.log 2>&1; echo "$1 cikis $? $(date +%T)" >> ../sonra.txt); done
echo SONRABITTI >> sonra.txt
