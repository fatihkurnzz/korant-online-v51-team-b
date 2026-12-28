#!/bin/bash
# kontrol bitsin, sonra kuyruklar sırayla; her kuyruk sonunda çıktı diske yedeklenir
G=/dev/shm/k/oy_gs; S=/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri; mkdir -p $S/ham; cd $G
until [ "$(grep -c kontrol ilerleme.txt 2>/dev/null)" = 4 ]; do sleep 2; done
for q in q1 q2; do xargs -P4 -L1 $G/kos.sh < $q.txt; for k in $(awk '{print $1}' $q.txt | sort -u); do tar -C k -cJf $S/ham/$k.tar.xz $k; done; echo "$q bitti" >> kuyruk.txt; done
