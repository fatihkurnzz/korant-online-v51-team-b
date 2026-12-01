#!/bin/bash
# (d) = (c) + yalnız stat oranı / yetenek düzeni imzalı, AÇIK kurulum freni (silah türü ağırlığı ww=0). Deneme: 4 referans seviye.
while kill -0 538 2>/dev/null; do sleep 15; done
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; D=/home/claude/scratch/os_d; W=/home/claude/wt3/b_sur/tools/denge/kurulum_satir_yaz.py
rm -rf $D; mkdir -p $D; cp -r /home/claude/scratch/os_c/shared $D/
sed -i 's/export const MEYDAN_KURULUM = { K: {}, wq: 0.35, wc: 0.3, ww: 1.2 };/export const MEYDAN_KURULUM = { K: {}, wq: 0.35, wc: 0.3, ww: 0 };/' $D/shared/meydan-denge.js
grep -c "ww: 0 }" $D/shared/meydan-denge.js > $K/os_d_ww.txt
cd /home/claude/wt3/b_sur/test/denge
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
for L in 30 50 12 65; do run kur_d_L$L $D KUR=1 LEVEL=$L N=10 ITER=4 NQ=24 OFF=352700000; done
python3 -I $W $D/shared/meydan-denge.js $K/kur_d_L12.json $K/kur_d_L30.json $K/kur_d_L50.json $K/kur_d_L65.json > $K/kur_d.yaz.txt
for L in 12 30 50 65; do run olcum_d_L$L $D OLCUM=1 LEVEL=$L N=60 NT=5 OFF=353000000; done
