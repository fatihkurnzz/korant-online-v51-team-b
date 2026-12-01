#!/bin/bash
# (c) ön ölçüm: R28 (özgün araç) + R29 (OLCUM), tohum 988000000
while kill -0 538 2>/dev/null; do sleep 15; done
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c
cd /home/claude/wt3/b_sur/test/denge
for L in 12 30 50 65; do
  [ -s $K/on_r28_c_L$L.json ] || { LEVEL=$L N=100 OFF=988000000 MIRROR=1 nice -n 10 node r28_actual.mjs $C > $K/on_r28_c_L$L.json.tmp 2> $K/on_r28_c_L$L.log && mv $K/on_r28_c_L$L.json.tmp $K/on_r28_c_L$L.json; }
  [ -s $K/on_r29_c_L$L.json ] || { OLCUM=1 LEVEL=$L N=100 NT=5 OFF=988000000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $C > $K/on_r29_c_L$L.json.tmp 2> $K/on_r29_c_L$L.log && mv $K/on_r29_c_L$L.json.tmp $K/on_r29_c_L$L.json; }
done
