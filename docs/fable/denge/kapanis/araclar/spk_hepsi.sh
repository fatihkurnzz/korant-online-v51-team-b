#!/bin/bash
cd /home/claude/korant_work/r28
(echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c 'SPEC=1 LEVEL={} N=5 ITER=6 OFF=341000000 node /home/claude/korant/tools/denge/meydan_kalibre.mjs /home/claude/korant/oyun-son > spk/L{}.json 2> spk/L{}.err'
echo BITTI > spk/DONE
