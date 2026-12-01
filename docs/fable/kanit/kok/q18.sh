#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3
while [ ! -s /home/claude/scratch/pve/BITTI ]; do sleep 15; done
cd /home/claude/wt3/b_sur/test/denge
for L in 30 50 12 65; do
  [ -s $K/on_r29_c3_L$L.json ] || { OLCUM=1 LEVEL=$L N=100 NT=5 OFF=988000000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $C > $K/on_r29_c3_L$L.json.tmp 2> $K/on_r29_c3_L$L.log && mv $K/on_r29_c3_L$L.json.tmp $K/on_r29_c3_L$L.json; }
done
