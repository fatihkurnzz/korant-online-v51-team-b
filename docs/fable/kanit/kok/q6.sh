#!/bin/bash
K=/home/claude/wt3/b_sur/docs/fable/kanit/kok; T=/home/claude/wt3/b_sur/test/denge; Y=/home/claude/wt3/b_sur/tools/denge/uzman_satir_yaz.py
cd $T
while [ ! -s $K/spec_L30_sx.json ]; do sleep 15; done
python3 -I $Y $K/spec_L30_sx.json /home/claude/scratch/os_sx/shared/meydan-denge.js > $K/spec_L30_sx.yaz.txt
[ -s $K/tur_L30_sx.json ] || { FREN=0 TURNUVA=1 LEVEL=30 N=10 OFF=352200000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs /home/claude/scratch/os_sx > $K/tur_L30_sx.json.tmp 2> $K/tur_L30_sx.log && mv $K/tur_L30_sx.json.tmp $K/tur_L30_sx.json; }
[ -s $K/spec_L30_gsx.json ] || { SPEC=1 START=1 FREN=0 LEVEL=30 N=5 OFF=352300000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs /home/claude/scratch/os_gsx > $K/spec_L30_gsx.json.tmp 2> $K/spec_L30_gsx.log && mv $K/spec_L30_gsx.json.tmp $K/spec_L30_gsx.json; }
python3 -I $Y $K/spec_L30_gsx.json /home/claude/scratch/os_gsx/shared/meydan-denge.js > $K/spec_L30_gsx.yaz.txt
[ -s $K/tur_L30_gsx.json ] || { FREN=0 TURNUVA=1 LEVEL=30 N=10 OFF=352200000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs /home/claude/scratch/os_gsx > $K/tur_L30_gsx.json.tmp 2> $K/tur_L30_gsx.log && mv $K/tur_L30_gsx.json.tmp $K/tur_L30_gsx.json; }
