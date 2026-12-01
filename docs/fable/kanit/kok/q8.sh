#!/bin/bash
# (c) deneme kalibrasyonu (4 referans seviye) + ölçümler. Kök: /home/claude/scratch/os_c (= depo shared + enjekte satırlar)
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py; C=/home/claude/scratch/os_c; T=/home/claude/wt3/b_sur/test/denge
cd $T
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
for L in 30 50 12 65; do run spec_c_L$L $C SPEC=1 START=1 LEVEL=$L N=6 ITER=6 OFF=352400000; done
python3 -I $Y $K/spec_c_L12.json $C/shared/meydan-denge.js $K/spec_c_L30.json $K/spec_c_L50.json $K/spec_c_L65.json > $K/spec_c.yaz.txt
run tur_L30_c2 $C TURNUVA=1 LEVEL=30 N=10 OFF=352200000
for L in 12 30 50 65; do run olcum_c_L$L $C OLCUM=1 LEVEL=$L N=60 NT=5 OFF=353000000; done
