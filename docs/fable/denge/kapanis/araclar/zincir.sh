#!/bin/bash
# Yeniden başlatmaya dayanıklı zincir: kurulum freni → tabloya yaz → büyük örneklemli inceltme (spk6).
A=/home/claude/korant_work/araclar; R=/home/claude/korant_work/r28; K5=/home/claude/kal_kok5
[ -f $R/kur/DONE ] || $A/kur_hepsi.sh
if [ ! -f $K5/HAZIR ]; then rm -rf $K5; mkdir -p $K5/test; cp -r /home/claude/korant/oyun-son/shared /home/claude/korant/tools $K5/; cp -r /home/claude/korant/test/denge $K5/test/
  python3 -I $A/kur_koy.py $K5/shared/meydan-denge.js $R/kur/L*.json && touch $K5/HAZIR; fi
mkdir -p $R/spk6; cd $R
(echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c '[ -s spk6/L{}.json ] || (KOR=1 START=1 SPEC=1 LEVEL={} N=200 ITER=1 PITER=0 DAMP=0.7 OFF=348000000 nice -n 5 node /home/claude/kal_kok5/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok5 > spk6/L{}.tmp 2> spk6/L{}.err && mv spk6/L{}.tmp spk6/L{}.json)'
echo BITTI > spk6/DONE
