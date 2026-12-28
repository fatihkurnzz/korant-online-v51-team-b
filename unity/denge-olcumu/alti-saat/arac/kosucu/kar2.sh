#!/bin/bash
# kar2.sh <tarz> <uzmanlık> <tohum>: oto = savaşları oyunun Oto'suna bırakan, comert = parasını bol harcayan oyuncu (hayvansız)
D=/dev/shm/k/b6/kosu_$1; export PETSIZ=1 KOZ=deger ANLIK=/dev/shm/k/b6/an_$1 TMPDIR=/dev/shm/k/tmp; [ $1 = oto ] && export OTO=1; [ $1 = comert ] && export CEB=.2
dotnet /dev/shm/k/yol/bin/psz/yol.dll kos $2 $3 60 $D > $D/$2-$3.log 2>&1 </dev/null
