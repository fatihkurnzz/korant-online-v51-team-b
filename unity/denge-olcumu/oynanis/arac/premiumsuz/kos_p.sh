#!/bin/bash
# kos_p.sh <kol> <uzmanlık> <tohum> : bir karakter; biter bitmez ham verisi diske sıkıştırılır (makine yeniden başlarsa kaybolmasın)
G=/dev/shm/k/oy_b; H=/tmp/claude-0/s/333146627877/scratchpad/oynanis/premiumsuz/ham; [ -s $H/$1.$2-$3.tar.xz ] && exit 0
D=$G/k/$1; mkdir -p $D/an; . $G/kollar/$1.env
export KAYIT=0 PETSIZ=1 KOZ=deger ANLIK=$D/an TMPDIR=/dev/shm/k/tmp DOTNET_gcServer=0; cd $D; b=$(date +%s)
dotnet $G/binp/yol.dll kos $2 $3 ${GUNLER:-200} $D > $D/$2-$3.log 2>&1 </dev/null; c=$?
echo "$(date +%T) $c $(( $(date +%s)-b ))sn $1 $2 $3" >> $G/ilerleme.txt
[ $c = 0 ] && tar -C $D -cJf $H/$1.$2-$3.tar.xz $(cd $D; ls | grep "^$2-$3\.")
exit 0
