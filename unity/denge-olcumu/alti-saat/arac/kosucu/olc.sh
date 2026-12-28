#!/bin/bash
# olc.sh <klasör> <CY|-> <parça> <parça sayısı> <deney> <n> [ek..] [ORTAM=..]: eşit eşyalı ölçüm, hayvan bekçili (IK ile ikili seçilir)
W=/dev/shm/k/m; cd $W; d=$1; cy=$2; s=$3; ns=$4; dn=$5; n=$6; shift 6; [ $cy = - ] && cy=
ar=(); ev=(); for x in "$@"; do [[ $x =~ ^[A-Z0-9_]+= ]] && ev+=("$x") || ar+=("$x"); done
O=/dev/shm/k/b6/h/$d; LG="/dev/shm/k/b6/log/$(echo "$d.$dn.${ar[*]}.$s" | tr "/ " ".-").log"; mkdir -p $O; export TMPDIR=$W/tmp DOTNET_TieredPGO=1
env CY=$cy CIK=$O/ "${ev[@]}" dotnet ik/${IK:-psz28}/donolc.dll $dn $s $ns $n "${ar[@]}" > "$LG" 2>&1 </dev/null
