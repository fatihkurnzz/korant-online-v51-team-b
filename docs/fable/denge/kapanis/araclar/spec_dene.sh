#!/bin/bash
cd /home/claude/korant_work/r28; K=/home/claude/korant
for L in 30 50; do
  OLCUM=1 LEVEL=$L N=40 NT=5 OFF=970000000 node $K/tools/denge/meydan_kalibre.mjs /tmp/v91spec > spec/spec_r29_L$L.json 2>/dev/null
  LEVEL=$L N=40 OFF=971000000 node $K/test/denge/r28_actual.mjs /tmp/v91spec > spec/spec_r28_L$L.json 2>/dev/null
  OLCUM=1 LEVEL=$L N=40 NT=5 OFF=970000000 node $K/tools/denge/meydan_kalibre.mjs $K/oyun-son > spec/pair_r29_L$L.json 2>/dev/null
  LEVEL=$L N=40 OFF=971000000 node $K/test/denge/r28_actual.mjs $K/oyun-son > spec/pair_r28_L$L.json 2>/dev/null
done; echo BITTI > spec/DONE
