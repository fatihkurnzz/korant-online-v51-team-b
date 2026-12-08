#!/bin/bash
# Kullanım: son_kontrol.sh <cikti_dizini>  (depo kökünde, oyun-son = aday)
K=/home/user/korant-online-v51-team-b; O=$1; mkdir -p $O; cd $K; : > $O/ozet.txt
r(){ n=$1; shift; s=$(date +%s); "$@" > $O/$n.log 2>&1; echo "$n RC=$? $(( $(date +%s)-s ))s" >> $O/ozet.txt; }
r secici node test/denge/r29_secici_test.mjs
r guard python3 test/denge/rev04_guard_test.py
r holdout python3 tools/kabul/holdout_on_kontrol_test.py
r fren node test/birim/fren_norm.mjs oyun-son
r kit node test/birim/kitsecici.mjs
r ls93 node test/birim/ls93_olay.mjs
r replay node test/uyum/replay_kayit.mjs oyun-son
r girdi python3 tools/kabul/b2_girdi_esitligi.py uret
r kabul_test sh -c "cd test/denge && python3 kabul_test.py"
cat $O/ozet.txt
