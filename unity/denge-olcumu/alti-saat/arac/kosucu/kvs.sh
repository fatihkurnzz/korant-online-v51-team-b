#!/bin/bash
# kvs.sh <dizilim> <iş> <sv> <parça> <parça sayısı> <n>: 64 hayvansız karakterle savaş dilimi
d=$1; shift; cd /dev/shm/k/yol; export PETSIZ=1 AN=/dev/shm/k/b6/anh/ ECIK=/dev/shm/k/b6/et/ TMPDIR=/dev/shm/k/tmp DOTNET_TieredPGO=1; [ $d = 1 ] && export DUZEN=1
dotnet bin/psz/yol.dll etk "$@" > /dev/shm/k/b6/log/etk_$1_$2_$3_$d.txt 2>&1 </dev/null
