#!/bin/bash
cd /dev/shm/k/b6; until grep -q EKLENDI bekle64.log; do sleep 5; done; python3 -I sok.py; (for i in 0 1 2; do for z in hepsi bonus taki silah; do echo "bash soks.sh $z $i 3 4"; done; done) | bash ekle.sh bas; echo SOK_EKLENDI
