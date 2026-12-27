#!/bin/bash
# is3.sh <uzmanlık> <tohum> : parasını bol harcayan oyuncu (CEB=.2)
O=/tmp/claude-0/s/333146627877/scratchpad/oynanis/yeni; D=/dev/shm/k/yeni/comert; export CEB=.2
dotnet /dev/shm/k/yol/bin/comert/yol.dll kos $1 $2 60 $D > $D/$1-$2.log 2>&1; echo "comert $1 $2 cikis $?" >> /dev/shm/k/yeni/biten3.txt
cp $D/$1-$2.* $O/comert/ || echo "comert $1 $2 KOPYA_HATASI" >> /dev/shm/k/yeni/biten3.txt
