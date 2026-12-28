#!/bin/bash
# yapı deneyi (25 + 13 dilim) bitince en iyi yapıları seçer, yeni tohumlarla doğrulama işlerini öne koyar
cd /dev/shm/k/b6; export OPENBLAS_NUM_THREADS=1; until [ $(grep -cE '^[0-9:]+ 0 .* gnyap ' ilerleme.txt) -ge ${1:-38} ]; do sleep 5; done
SESSIZ=1 python3 -I an2/tablo_yapi.py > log/tablo_yapi.txt 2>&1; cp an2/yapi.txt yapi_son.txt; wc -l yapi_son.txt
(for i in 0 1 2 3 4 5 6; do echo "IK=gen28c bash olc.sh gen - $i 7 gndog 6720 _pvp HED=pvp SV=16,26,36,46,56,65 TO=150000 YAPI=/dev/shm/k/b6/yapi_son.txt"; done; for i in 0 1 2; do echo "IK=gen28c bash olc.sh gen - $i 3 gndog 3200 _pve HED=pve SV=16,26,36,46,56,65 TO=150000 YAPI=/dev/shm/k/b6/yapi_son.txt"; done) | bash ekle.sh bas; echo GNDOG_EKLENDI $(date)
