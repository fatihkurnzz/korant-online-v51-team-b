#!/bin/bash
cd /dev/shm/k/b6; until [ $(grep -cE '^[0-9:]+ 0 .* bash kar.sh' ilerleme.txt) -ge 48 ]; do sleep 5; done
mkdir -p anh; cp /dev/shm/k/psz/an/* an/* anh/
python3 -I - <<'P' > savas_isler.txt
import itertools
L=[]
for lv in (65,40,20,60,50,30):
    a=[f'bash kvs.sh 0 meydan {lv} {i} 7 2' for i in range(7)]+[f'bash kvs.sh 0 takim {lv} {i} 3 1000' for i in range(3)]+[f'bash kvs.sh 0 pve {lv} {i} 3 12' for i in range(3)]+[f'bash kvs.sh 0 olay {lv} {i} 7 2' for i in range(7)]+[f'bash kvs.sh 1 meydan {lv} {i} 7 2' for i in range(7)]+([f'bash kvs.sh 0 nobet {lv} {i} 2 2' for i in range(2)] if lv>=50 else [])
    L+=a
print('\n'.join(L))
P
wc -l savas_isler.txt; bash ekle.sh bas < savas_isler.txt; echo EKLENDI $(date)
