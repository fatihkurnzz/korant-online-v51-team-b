#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; C=/home/claude/scratch/os_c3; D=/home/claude/scratch/os_d3
Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py; W=/home/claude/wt3/b_sur/tools/denge/kurulum_satir_yaz.py
for L in 12 30 50 65; do while [ ! -s $K/spec_c3_L$L.json ]; do sleep 15; done; done
python3 -I $Y $K/spec_c3_L12.json $C/shared/meydan-denge.js $K/spec_c3_L30.json $K/spec_c3_L50.json $K/spec_c3_L65.json > $K/spec_c3.yaz.txt
rm -rf $D; mkdir -p $D; cp -r $C/shared $D/
sed -i 's/export const MEYDAN_KURULUM = { K: {}, wq: 0.35, wc: 0.3, ww: 1.2 };/export const MEYDAN_KURULUM = { K: {}, wq: 0.35, wc: 0.3, ww: 0 };/' $D/shared/meydan-denge.js
grep -c "ww: 0 }" $D/shared/meydan-denge.js > $K/os_d3_ww.txt
cd /home/claude/wt3/b_sur/test/denge
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
lane1(){ for L in 12 30 50 65; do run olcum_c3_L$L $C OLCUM=1 LEVEL=$L N=60 NT=5 OFF=353000000; done
  cd /home/claude/wt3/b_sur; O=/home/claude/scratch/pve; mkdir -p $O
  for s in stage depth kule; do for taraf in once sonra; do kok=/home/claude/scratch/os_orig; [ $taraf = sonra ] && kok=/home/claude/scratch/os_c3
    [ -s $O/${s}_$taraf.json ] && continue
    OFF=7900000 N=8 nice -n 10 node --experimental-default-type=module test/pve/olc.mjs $kok $s $O/${s}_$taraf.json > $O/${s}_$taraf.txt 2> $O/${s}_$taraf.err
  done; done; echo bitti > $O/BITTI; }
lane2(){ for L in 30 50 12 65; do run kur_d3_L$L $D KUR=1 LEVEL=$L N=10 ITER=4 NQ=24 OFF=352700000; done
  python3 -I $W $D/shared/meydan-denge.js $K/kur_d3_L12.json $K/kur_d3_L30.json $K/kur_d3_L50.json $K/kur_d3_L65.json > $K/kur_d3.yaz.txt
  for L in 12 30 50 65; do run olcum_d3_L$L $D OLCUM=1 LEVEL=$L N=60 NT=5 OFF=353000000; done; }
lane1 & lane2 & wait
