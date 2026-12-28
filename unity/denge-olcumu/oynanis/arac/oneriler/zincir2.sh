#!/bin/bash
# kontrol bitsin, sonra kuyruklar sırayla; her kuyruk sonunda çıktı diske yedeklenir
G=/dev/shm/k/oy_gs; S=/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri; mkdir -p $S/ham; cd $G
until grep -q "q2 bitti" kuyruk.txt; do sleep 3; done
for q in q3; do xargs -P4 -L1 $G/kos.sh < $q.txt; for k in $(awk '{print $1}' $q.txt | sort -u); do tar -C k -cJf $S/ham/$k.tar.xz $k; done; echo "$q bitti" >> kuyruk.txt; done
