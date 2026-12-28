#!/bin/bash
# kar.sh <setli|setsiz> <uzmanlık> <tohum>: hayvansız, düşük riskli, 1'den 65'e
D=/dev/shm/k/oy_gs/$1; mkdir -p $D $D/an; [ $1 = setsiz ] && export GSYOK=1
export PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet /dev/shm/k/oy_gs/bin/yol.dll kos $2 $3 60 $D > $D/$2-$3.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn $1 $2 $3" >> /dev/shm/k/oy_gs/ilerleme.txt
