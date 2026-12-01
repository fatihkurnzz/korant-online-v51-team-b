#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; D=/home/claude/scratch/os_d4; Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py; W=/home/claude/wt3/b_sur/tools/denge/kurulum_satir_yaz.py
while kill -0 17333 2>/dev/null; do sleep 15; done
rm -rf $D; mkdir -p $D; cp -r /home/claude/wt3/b_sur/oyun-son/shared $D/
python3 -I $Y $K/spec_c4_L30.json $D/shared/meydan-denge.js $K/spec_c3_L12.json $K/spec_c3_L50.json $K/spec_c3_L65.json > $K/os_d4.yaz.txt
cd /home/claude/wt3/b_sur/test/denge
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
run kur_d4_L30 $D KUR=1 LEVEL=30 N=10 ITER=4 NQ=24 OFF=352700000
python3 -I $W $D/shared/meydan-denge.js $K/kur_d4_L30.json >> $K/os_d4.yaz.txt
run olcum_d4_L30 $D OLCUM=1 LEVEL=30 N=60 NT=5 OFF=353000000
