#!/bin/bash
cd /home/claude/wt4/k_esya
for P in agu sur yaran bozan; do for T in once sonra; do R=/tmp/k_once/oyun-son; [ $T = sonra ] && R=/tmp/k_den_son/oyun-son
 f=/tmp/k_esya_is/xp/${P}_$T.json; [ -f $f.ok ] && continue
 PATHS=$P TIERS=0,1,2,3 POLICY_CAP=70 SEED_OFFSET=970000001 DAYS=60 STOP_AT_65=1 nice -n 10 node --experimental-default-type=module test/pve/XP_POLICY.mjs $R > $f 2> ${f%.json}.err && touch $f.ok
 echo "$P $T $(date +%T)"; done; done
