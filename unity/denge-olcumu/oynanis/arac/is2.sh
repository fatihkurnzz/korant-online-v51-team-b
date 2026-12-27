#!/bin/bash
# is2.sh <kip> <uzmanlık> <tohum> : yeni Örs kurallı koşu; biten iş kalıcı klasöre kopyalanır
O=/tmp/claude-0/s/333146627877/scratchpad/oynanis/yeni; D=/dev/shm/k/yeni/$1; [ $1 = oto ] && export OTO=1
dotnet /dev/shm/k/yol/bin/son/yol.dll kos $2 $3 60 $D > $D/$2-$3.log 2>&1; echo "$1 $2 $3 cikis $?" >> /dev/shm/k/yeni/biten.txt
cp $D/$2-$3.* $O/$1/ || echo "$1 $2 $3 KOPYA_HATASI" >> /dev/shm/k/yeni/biten.txt
