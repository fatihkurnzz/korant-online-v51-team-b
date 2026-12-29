#!/bin/bash
# zincir4.sh <kuyruk adı> <kaç yan yana>
G=/dev/shm/k/oy_gs; S=/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri; cd $G
xargs -P$2 -L1 $G/kos.sh < $1.txt; for k in $(awk '{print $1}' $1.txt | sort -u); do tar -C k -cJf $S/ham/$k.tar.xz $k; done; echo "$1 bitti" >> kuyruk.txt
