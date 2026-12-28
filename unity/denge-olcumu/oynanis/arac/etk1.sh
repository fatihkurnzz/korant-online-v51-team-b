#!/bin/bash
set -- $1; d=$1; shift; cd /dev/shm/k/yol; export TMPDIR=/dev/shm/k/tmp DOTNET_TieredPGO=1; [ $d = 1 ] && export DUZEN=1
g=/dev/shm/k/et/log_$1_$2_$3_$d.txt; dotnet bin/etk7/yol.dll etk "$@" > $g 2>&1 </dev/null; echo "$d $* cikis $? $(tail -n1 $g | cut -c1-80) $(date +%T)" >> /dev/shm/k/et/ilerleme.txt
