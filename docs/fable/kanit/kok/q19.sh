#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3
while kill -0 16048 2>/dev/null; do sleep 15; done
cd /home/claude/wt3/b_sur/test/denge
for L in 30 50 65 12; do
  [ -s $K/tur_c3_L$L.json ] || { TURNUVA=1 LEVEL=$L N=6 OFF=352200000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $C > $K/tur_c3_L$L.json.tmp 2> $K/tur_c3_L$L.log && mv $K/tur_c3_L$L.json.tmp $K/tur_c3_L$L.json; }
done
