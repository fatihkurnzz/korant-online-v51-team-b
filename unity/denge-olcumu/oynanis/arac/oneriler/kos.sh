#!/bin/bash
# kos.sh <kol> <gün> <uzmanlık> <tohum>   (kolun anahtarları kollar/<kol>.env içinde)
G=/dev/shm/k/oy_gs; D=$G/k/$1; mkdir -p $D/an; [ -f $G/kollar/$1.env ] && . $G/kollar/$1.env
export PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet ${BIN:-$G/bin}/yol.dll kos $3 $4 $2 $D > $D/$3-$4.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn $1 $3 $4" >> $G/ilerleme.txt
