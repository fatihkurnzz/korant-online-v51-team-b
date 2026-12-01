#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; D=/home/claude/scratch/os_d4; W=/home/claude/wt3/b_sur/tools/denge/kurulum_satir_yaz.py
cd /home/claude/wt3/b_sur/test/denge
python3 - <<'PY'
p='/home/claude/scratch/os_d4/shared/meydan-denge.js'; s=open(p).read(); a=s.index("export const MEYDAN_KURULUM = { K: {"); b=s.index("}, wq:",a)
s=s[:a]+"export const MEYDAN_KURULUM = { K: {"+s[b:]; open(p,'w').write(s)
PY
run(){ ad=$1; kok=$2; shift 2; [ -s $K/$ad.json ] && return; env "$@" nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json; }
run kur_d4_L30 $D KUR=1 LEVEL=30 N=10 ITER=4 NQ=24 OFF=352700000
python3 -I $W $D/shared/meydan-denge.js $K/kur_d4_L30.json > $K/os_d4_kur.yaz.txt
run olcum_d4_L30 $D OLCUM=1 LEVEL=30 N=60 NT=5 OFF=353000000
