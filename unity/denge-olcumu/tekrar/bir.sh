#!/bin/bash
# bir.sh <shard> <deney> <n> <q|-> <etiket|-> [ORTAM=..]...
s=$1; d=$2; n=$3; q=$4; t=$5; shift 5; [ "$t" = - ] && t=
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/olc
if [ "$q" = - ]; then env "$@" dotnet bin/Release/net8.0/donolc.dll $d $s 4 $n $t; else env "$@" dotnet bin/Release/net8.0/donolc.dll $d $s 4 $n $q $t; fi > ../gunluk/$d.$t.$s.log 2>&1 </dev/null; echo "$d $t $s cikis $? $(date +%T)" >> ../ilerleme.txt
