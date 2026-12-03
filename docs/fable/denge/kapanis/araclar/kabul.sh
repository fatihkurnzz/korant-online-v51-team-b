#!/bin/bash
cd /home/claude/korant_work/r28
K=/home/claude/korant
for L in 12 30 50 65; do echo $L; done | xargs -P2 -I{} sh -c "OLCUM=1 LEVEL={} N=200 NT=10 OFF=900000000 node $K/tools/denge/meydan_kalibre.mjs $K/oyun-son > kabul/r29_L{}.json 2> kabul/r29_L{}.err"
for L in 12 30 50 65; do echo $L; done | xargs -P2 -I{} sh -c "LEVEL={} N=200 OFF=910000000 MIRROR=1 node $K/test/denge/r28_actual.mjs $K/oyun-son > kabul/r28_L{}.json 2> kabul/r28_L{}.err"
echo BITTI > kabul/DONE
