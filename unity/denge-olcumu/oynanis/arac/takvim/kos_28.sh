#!/bin/bash
# kos_28.sh <uzmanlık> <tohum>: günde 20 dakika oynayan, 65'ten sonra tam 28 gün (sezon unvanına yetişme ölçümü)
G=/dev/shm/k/oy_b; D=$G/k/bir28; mkdir -p $D/an; [ -s $D/$1-$2.bitti ] && exit 0
. $G/kollar/bir.env; export USTGUN=29 KAYIT=0 PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet $G/bins/yol.dll kos $1 $2 200 $D > $D/$1-$2.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn bir28 $*" >> $G/ilerleme.txt; [ $c = 0 ] && echo tamam > $D/$1-$2.bitti; exit 0
