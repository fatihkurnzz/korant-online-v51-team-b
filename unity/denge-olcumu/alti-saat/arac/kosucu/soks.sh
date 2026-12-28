#!/bin/bash
# soks.sh <bonus|taki|silah|hepsi> <parça> <parça sayısı> <n>
cd /dev/shm/k/yol; mkdir -p /dev/shm/k/b6/et_$1; export PETSIZ=1 AN=/dev/shm/k/b6/an_$1/ ECIK=/dev/shm/k/b6/et_$1/ TMPDIR=/dev/shm/k/tmp DOTNET_TieredPGO=1
dotnet bin/psz/yol.dll etk pve 65 $2 $3 $4 > /dev/shm/k/b6/log/sok_$1_$2.txt 2>&1 </dev/null
