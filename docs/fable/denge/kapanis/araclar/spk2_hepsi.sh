#!/bin/bash
cd /home/claude/korant_work/r28
(echo 30; echo 65; echo 12; echo 50; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c 'SPEC=1 ROT=1 SABIT=1 PLANS=default LEVEL={} N=40 ITER=7 DAMP=0.7 OFF=345000000 node /home/claude/kal_kok/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok > spk2/L{}.json 2> spk2/L{}.err'
echo BITTI > spk2/DONE
