#!/bin/bash
# bir2.sh <CY> <parça> <parça sayısı> <ikili> <ad> <deney> <n> [ORTAM=..]...
cy=$1; s=$2; ns=$3; ik=$4; ad=$5; d=$6; n=$7; shift 7; H=/tmp/claude-0/s/333146627877/scratchpad/denge2/hc; cd $H; mkdir -p ham2/$cy/$ad
[ $cy = acik ] && C= || C=$cy
env CY=$C CIK=$H/ham2/$cy/$ad/ "$@" dotnet $ik/donolc.dll $d $s $ns $n > gunluk/2.$cy.$ad.$s.log 2>&1 </dev/null; echo "2 $cy $ad $s cikis $? $(date +%T)" >> ilerleme.txt
