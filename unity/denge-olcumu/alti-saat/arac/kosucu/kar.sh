#!/bin/bash
# kar.sh <uzmanlık> <tohum>: hayvansız, 1'den 65'e; ara seviyelerde kayıt
D=/dev/shm/k/b6/kosu; export PETSIZ=1 KOZ=deger ANLIK=/dev/shm/k/b6/an TMPDIR=/dev/shm/k/tmp
dotnet /dev/shm/k/yol/bin/psz/yol.dll kos $1 $2 60 $D > $D/$1-$2.log 2>&1 </dev/null
