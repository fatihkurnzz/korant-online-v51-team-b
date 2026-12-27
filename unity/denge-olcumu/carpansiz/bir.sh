#!/bin/bash
# bir.sh <CY> <shard> <deney> <n> <q|-> <etiket|-> [ORTAM=..]...
cy=$1; s=$2; d=$3; n=$4; q=$5; t=$6; shift 6; [ "$t" = - ] && t=
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/hc; export CY=$cy CIK=$PWD/ham_$cy/
if [ "$q" = - ]; then env "$@" dotnet ${IKILI:-cm}/donolc.dll $d $s 4 $n $t; else env "$@" dotnet ${IKILI:-cm}/donolc.dll $d $s 4 $n $q $t; fi > gunluk/$cy.$d.$t.$s.log 2>&1 </dev/null; echo "$cy $d $t $s cikis $? $(date +%T)" >> ilerleme.txt
