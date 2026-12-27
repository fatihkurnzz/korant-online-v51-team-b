#!/bin/bash
# is.sh "<klasör> <CY|-> <parça> <parça sayısı> <deney> <n> [ek args..] [ORTAM=..]"  (bellekte çalışır)
W=/dev/shm/k/m; cd $W; set -- $1; d=$1; cy=$2; s=$3; ns=$4; dn=$5; n=$6; shift 6; [ $cy = - ] && cy=
ar=(); ev=(); for x in "$@"; do [[ $x =~ ^[A-Z0-9_]+= ]] && ev+=("$x") || ar+=("$x"); done
LG="g/$(echo "$d.$dn.${ar[*]}.$s" | tr "/ " ".-").log"; mkdir -p h/$d g; export TMPDIR=$W/tmp DOTNET_TieredPGO=1
env CY=$cy CIK=$W/h/$d/ "${ev[@]}" dotnet ik/${IK:-c}/donolc.dll $dn $s $ns $n "${ar[@]}" > "$LG" 2>&1 </dev/null
echo "$d $dn ${ar[*]} $s cikis $? $(date +%T)" >> ilerleme.txt
