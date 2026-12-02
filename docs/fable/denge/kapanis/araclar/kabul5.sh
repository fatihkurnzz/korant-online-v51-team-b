#!/bin/bash
# Nihai kabul (5): R28 yalnız DEĞİŞEN seviyelerde (14, 53, 60, 61, 62; OFF 1003000000); R29 54 seviye (OFF 1004000000, NT=5). Devam ettirilebilir.
cd /home/claude/korant_work/r28; K=/home/claude/kabul_kok5; mkdir -p nihai5
for L in 14 53 60 61 62; do echo $L; done | xargs -P2 -I{} sh -c "[ -s nihai5/r28_L{}.json ] || (LEVEL={} N=200 OFF=1003000000 node $K/test/denge/r28_actual.mjs $K/oyun-son > nihai5/r28_L{}.tmp 2> nihai5/r28_L{}.err && mv nihai5/r28_L{}.tmp nihai5/r28_L{}.json)"
[ $(ls nihai5/r28_L*.json | wc -l) = 5 ] && echo BITTI > nihai5/DONE_r28
for L in 12 30 50 65 60 61 62 63 64 $(seq 13 29) $(seq 31 49) $(seq 51 59); do echo $L; done | xargs -P2 -I{} sh -c "[ -s nihai5/r29_L{}.out ] || (OLCUM=1 LEVEL={} N=200 NT=5 OFF=1004000000 node $K/tools/denge/meydan_kalibre.mjs $K/oyun-son > nihai5/r29_L{}.tmp 2> nihai5/r29_L{}.err && mv nihai5/r29_L{}.tmp nihai5/r29_L{}.out)"
[ $(ls nihai5/r29_L*.out | wc -l) = 54 ] && echo BITTI > nihai5/DONE_r29
