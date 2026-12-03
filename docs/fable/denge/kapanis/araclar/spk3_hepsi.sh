#!/bin/bash
cd /home/claude/korant_work/r28
(echo 30; echo 65; echo 12; echo 50; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c '[ -s spk3/L{}.json ] || (SPEC=1 LEVEL={} N=40 ITER=6 PITER=7 DAMP=0.7 OFF=345000000 node /home/claude/kal_kok/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok > spk3/L{}.tmp 2> spk3/L{}.err && mv spk3/L{}.tmp spk3/L{}.json)'
echo BITTI > spk3/DONE
