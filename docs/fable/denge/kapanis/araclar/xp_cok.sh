#!/bin/bash
# 65. seviye süresi: 3 bağımsız tohum × 8 uzmanlık × 4 kademe (dondurulmuş kaynak: /home/claude/kal_kok)
cd /home/claude/korant_work/kosu/TUR46
for s in 961000001 962000001 963000001; do for p in sur yaran agu nisanci otaci bozan alaz boran; do for t in 0 1 2 3; do
  o=/home/claude/korant_work/kayit/xp2/xp_${s}_${p}_$t
  [ -s $o.err ] || PATHS=$p TIERS=$t POLICY_CAP=70 SEED_OFFSET=$s DAYS=60 STOP_AT_65=1 timeout 900 nice -n 10 node tests/XP_POLICY.mjs /home/claude/kal_kok > $o.json 2> $o.err
done; done; done; echo BITTI > /home/claude/korant_work/kayit/xp2/DONE
