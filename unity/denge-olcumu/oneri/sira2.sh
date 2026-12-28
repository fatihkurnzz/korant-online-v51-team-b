#!/bin/bash
cd /dev/shm/k/m; until grep -q HEPSI_BITTI ilerleme.txt; do sleep 5; done
export IK=yeni28; tr '\n' '\0' < is_ek.txt | nice -n 8 xargs -0 -P 4 -n 1 bash is2.sh; echo EK_BITTI $(date +%T) >> ilerleme.txt
