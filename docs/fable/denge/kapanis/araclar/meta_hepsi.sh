#!/bin/bash
cd /home/claude/korant_work/r28
for L in 12 65 50 30 20 49 19 40 14 16 18 22 25 28 34 37 43 46 52 55 58 61 63; do echo $L; done | xargs -P2 -I{} sh -c 'META=1 LEVEL={} N=10 ITER=5 ROUND=3 NT=3 OFF=330000000 node /home/claude/korant/tools/denge/meydan_kalibre.mjs /home/claude/korant/oyun-son > meta/L{}.json 2> meta/L{}.err'
echo BITTI > meta/DONE
