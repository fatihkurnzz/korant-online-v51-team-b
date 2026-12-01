#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3; C4=/home/claude/scratch/os_c4; Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py
while kill -0 16048 2>/dev/null; do sleep 15; done
cd /home/claude/wt3/b_sur/test/denge
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
rm -rf $C4; mkdir -p $C4; cp -r $C/shared $C4/
run spec_c4_L30 $C4 SPEC=1 START=1 LEVEL=30 N=40 ITER=3 PITER=2 OFF=352900000
python3 -I $Y $K/spec_c4_L30.json $C4/shared/meydan-denge.js > $K/spec_c4.yaz.txt
run olcum_c4_L30 $C4 OLCUM=1 LEVEL=30 N=60 NT=5 OFF=353000000
for L in 30 50; do run tur_c3_L$L $C TURNUVA=1 LEVEL=$L N=6 OFF=352200000; done
