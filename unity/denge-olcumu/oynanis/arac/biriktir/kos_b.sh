#!/bin/bash
# kos_b.sh <kol> <uzmanlık> <tohum>
G=/dev/shm/k/oy_b; D=$G/k/$1; mkdir -p $D/an; . $G/kollar/$1.env
export KAYIT=0 PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet $G/bin/yol.dll kos $2 $3 60 $D > $D/$2-$3.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn $1 $2 $3" >> $G/ilerleme.txt
