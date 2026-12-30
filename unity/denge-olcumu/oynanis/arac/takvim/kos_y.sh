#!/bin/bash
# kos_y.sh <takvim adı> <oyuncu tipi> <uzmanlık> <tohum>
G=/dev/shm/k/oy_b; Y=/tmp/claude-0/s/333146627877/scratchpad/oynanis/yayma; D=$G/k/$1-$2; mkdir -p $D/an; [ -s $D/$3-$4.bitti ] && exit 0
. $G/kollar/$2.env; export BOLUM="$(grep "^$1=" $Y/takvim.txt | cut -d= -f2)" KAYIT=0 PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet $G/biny/yol.dll kos $3 $4 ${GUNLER:-200} $D > $D/$3-$4.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn $*" >> $G/ilerleme.txt; [ $c = 0 ] && echo tamam > $D/$3-$4.bitti; exit 0
