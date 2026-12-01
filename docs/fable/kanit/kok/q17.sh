#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3
while [ ! -s $K/kur_d3_L65.json ]; do sleep 10; done
sleep 20
for n in $(pgrep -f "meydan_kalibre.mjs /home/claude/scratch/os_d3"); do pp=$(ps -o ppid= -p $n | tr -d ' '); kill $pp; kill $n; done
cd /home/claude/wt3/b_sur/test/denge
for L in 30 50 12 65; do
  [ -s $K/on_r28_c3_L$L.json ] || { LEVEL=$L N=100 OFF=988000000 MIRROR=1 nice -n 10 node r28_actual.mjs $C > $K/on_r28_c3_L$L.json.tmp 2> $K/on_r28_c3_L$L.log && mv $K/on_r28_c3_L$L.json.tmp $K/on_r28_c3_L$L.json; }
done
