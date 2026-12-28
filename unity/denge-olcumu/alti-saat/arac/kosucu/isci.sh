#!/bin/bash
# isci.sh: kuyruktan (q.txt) sırayla iş alır; BITIS saatinden sonra yeni iş almaz
cd /dev/shm/k/b6; while [ $(date +%s) -lt $(cat BITIS) ]; do
 is=$(flock kilit bash -c 'head -n1 q.txt; sed -i 1d q.txt'); [ -z "$is" ] && { sleep 2; [ -f DUR ] && exit; continue; }
 b=$(date +%s); eval "$is"; c=$?; echo "$(date +%T) $c $(( $(date +%s)-b ))sn $is" >> ilerleme.txt; done
