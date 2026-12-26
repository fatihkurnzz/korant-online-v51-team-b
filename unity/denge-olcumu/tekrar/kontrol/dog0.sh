#!/bin/bash
s=$1; d=$2; n=$3; q=$4; t=$5; shift 5
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/olc
env CIK=/tmp/claude-0/s/333146627877/scratchpad/denge2/dog/ham0/ "$@" dotnet bin/Release/net8.0/donolc.dll $d $s 4 $n $q $t > ../gunluk/sifir.$d.$t.$s.log 2>&1 </dev/null; echo "sifir $d $t $s cikis $? $(date +%T)" >> ../dog/ilerleme0.txt
