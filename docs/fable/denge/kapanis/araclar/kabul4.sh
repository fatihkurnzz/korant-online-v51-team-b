#!/bin/bash
# Nihai bağımsız kabul (2): R28 54 seviye × 200 tohum (OFF 981 milyon), ardından R29 54 seviye × 200 tohum (OFF 986 milyon, NT=5). Devam ettirilebilir.
cd /home/claude/korant_work/r28; K=/home/claude/kabul_kok; mkdir -p nihai4
sira="12 30 50 65 20 40 $(seq 13 19) $(seq 21 29) $(seq 31 39) $(seq 41 49) $(seq 51 64)"
for L in $sira; do echo $L; done | xargs -P2 -I{} sh -c "[ -s nihai4/r28_L{}.json ] || (LEVEL={} N=200 OFF=997000000 node $K/test/denge/r28_actual.mjs $K/oyun-son > nihai4/r28_L{}.tmp 2> nihai4/r28_L{}.err && mv nihai4/r28_L{}.tmp nihai4/r28_L{}.json)"
echo BITTI > nihai4/DONE_r28
for L in 12 30 50 65; do echo $L; done | xargs -P2 -I{} sh -c "[ -s nihai4/r29_L{}.out ] || (OLCUM=1 LEVEL={} N=200 NT=5 OFF=998000000 nice -n 15 node $K/tools/denge/meydan_kalibre.mjs $K/oyun-son > nihai4/r29_L{}.tmp 2> nihai4/r29_L{}.err && mv nihai4/r29_L{}.tmp nihai4/r29_L{}.out)"
echo BITTI > nihai4/DONE_r29
