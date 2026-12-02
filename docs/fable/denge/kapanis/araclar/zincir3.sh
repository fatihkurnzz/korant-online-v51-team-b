#!/bin/bash
# 3. aşama kalibrasyon zinciri (yeniden başlatmaya dayanıklı): kaba (N=40) → ince (N=120) uzmanlık katsayısı → açık kurulum dengesi.
A=/home/claude/korant_work/araclar; R=/home/claude/korant_work/r28; K7=/home/claude/kal_kok7; K8=/home/claude/kal_kok8; K9=/home/claude/kal_kok9
sira() { echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64; }
cd $R; mkdir -p s7a s7b kur3
[ -f s7a/DONE ] || { sira | xargs -P2 -I{} sh -c "[ -s s7a/L{}.json ] || (XSIFIR=1 START=1 SPEC=1 LEVEL={} N=40 ITER=8 PITER=0 DAMP=0.7 OFF=362000000 nice -n 5 node $K7/tools/denge/meydan_kalibre.mjs $K7 > s7a/L{}.tmp 2> s7a/L{}.err && mv s7a/L{}.tmp s7a/L{}.json)"; [ $(ls s7a/L*.json | wc -l) = 54 ] && touch s7a/DONE; }
[ -f s7a/DONE ] || exit 1
[ -f $K8/HAZIR ] || { rm -rf $K8; cp -r $K7 $K8; python3 -I $A/satir_koy.py $K8/shared/meydan-denge.js s7a/L*.json && touch $K8/HAZIR; }
[ -f s7b/DONE ] || { sira | xargs -P2 -I{} sh -c "[ -s s7b/L{}.json ] || (START=1 SPEC=1 LEVEL={} N=120 ITER=3 PITER=0 DAMP=0.7 OFF=363000000 nice -n 5 node $K8/tools/denge/meydan_kalibre.mjs $K8 > s7b/L{}.tmp 2> s7b/L{}.err && mv s7b/L{}.tmp s7b/L{}.json)"; [ $(ls s7b/L*.json | wc -l) = 54 ] && touch s7b/DONE; }
[ -f s7b/DONE ] || exit 1
[ -f $K9/HAZIR ] || { rm -rf $K9; cp -r $K8 $K9; rm -f $K9/HAZIR; python3 -I $A/satir_koy.py $K9/shared/meydan-denge.js s7b/L*.json && touch $K9/HAZIR; }
[ -f kur3/DONE ] || { sira | xargs -P2 -I{} sh -c "[ -s kur3/L{}.json ] || (KUR=1 LEVEL={} N=40 ITER=3 NQ=24 OFF=364000000 nice -n 5 node $K9/tools/denge/meydan_kalibre.mjs $K9 > kur3/L{}.tmp 2> kur3/L{}.err && mv kur3/L{}.tmp kur3/L{}.json)"; [ $(ls kur3/L*.json | wc -l) = 54 ] && touch kur3/DONE; }
