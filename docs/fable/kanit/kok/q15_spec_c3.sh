#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3
cd /home/claude/wt3/b_sur/test/denge
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
for L in $LV; do run spec_c3_L$L $C SPEC=1 START=1 LEVEL=$L N=12 ITER=4 PITER=2 OFF=352800000; done
