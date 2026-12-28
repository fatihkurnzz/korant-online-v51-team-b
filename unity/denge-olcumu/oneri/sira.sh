#!/bin/bash
# once esitlik, sonra yeni tohumlar; oteki "hepsi" kosulari bitince baslar
cd /dev/shm/k/m; until [ $(grep -c hepsi /dev/shm/k/yeni/biten4.txt) -ge 8 ]; do sleep 5; done
export IK=yeni28; tr '\n' '\0' < is_esit.txt | nice -n 8 xargs -0 -P 4 -n 1 bash is2.sh; echo ESIT_BITTI $(date +%T) >> ilerleme.txt
tr '\n' '\0' < is_yeni_k.txt | nice -n 8 xargs -0 -P 4 -n 1 bash is2.sh; echo HEPSI_BITTI $(date +%T) >> ilerleme.txt
