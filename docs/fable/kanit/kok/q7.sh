#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py
cd /home/claude/wt3/b_sur/test/denge
while kill -0 27238 2>/dev/null; do sleep 10; done
[ -s $K/spec_L30_c.json ] || { SPEC=1 START=1 FREN=0 LEVEL=30 N=5 OFF=352300000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs /home/claude/scratch/os_c > $K/spec_L30_c.json.tmp 2> $K/spec_L30_c.log && mv $K/spec_L30_c.json.tmp $K/spec_L30_c.json; }
python3 -I $Y $K/spec_L30_c.json /home/claude/scratch/os_c/shared/meydan-denge.js > $K/spec_L30_c.yaz.txt
[ -s $K/tur_L30_c.json ] || { FREN=0 TURNUVA=1 LEVEL=30 N=10 OFF=352200000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs /home/claude/scratch/os_c > $K/tur_L30_c.json.tmp 2> $K/tur_L30_c.log && mv $K/tur_L30_c.json.tmp $K/tur_L30_c.json; }
