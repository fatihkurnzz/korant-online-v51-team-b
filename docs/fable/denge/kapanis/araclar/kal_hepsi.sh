#!/bin/bash
cd /home/claude/korant_work/r28
seq 12 65 | xargs -P2 -I{} sh -c 'LEVEL={} N=8 ITER=6 OFF=300000000 node /home/claude/korant/tools/denge/meydan_kalibre.mjs /home/claude/korant/oyun-son > kal/L{}.json 2> kal/L{}.err'
echo BITTI > kal/DONE
