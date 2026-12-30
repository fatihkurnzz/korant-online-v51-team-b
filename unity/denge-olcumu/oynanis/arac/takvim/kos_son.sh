#!/bin/bash
# kos_son.sh <oyuncu tipi> <uzmanlık> <tohum>: oyunun son koduyla
G=/dev/shm/k/oy_b; D=$G/k/son-$1; mkdir -p $D/an; [ -s $D/$2-$3.bitti ] && exit 0
. $G/kollar/$1.env; export USTGUN=${USTGUN:-7} KAYIT=0 PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet $G/bins/yol.dll kos $2 $3 ${GUNLER:-200} $D > $D/$2-$3.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn son $*" >> $G/ilerleme.txt; [ $c = 0 ] && echo tamam > $D/$2-$3.bitti; exit 0
