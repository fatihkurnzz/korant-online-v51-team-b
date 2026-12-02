#!/usr/bin/env bash
cd /home/claude/wt4/o_reg; R=docs/fable/regresyon; export NODE_PATH=/opt/npm-tools/node_modules SPORT=8951
for i in 1 2 3; do $R/olc.sh sunucuK_y0_$i 900 node $R/sunucu_kip_olc.js $R/ham_kayit/sunucuK_y0_$i.json; done
for i in 1 2 3; do $R/yuk.sh 4 sunucuK_y4_$i 900 node $R/sunucu_kip_olc.js $R/ham_kayit/sunucuK_y4_$i.json; done
for i in 1 2 3; do $R/yuk.sh 2 sunucuK_y2_$i 900 node $R/sunucu_kip_olc.js $R/ham_kayit/sunucuK_y2_$i.json; done
echo BITTI > $R/ham_kayit/seri_sunucu.bitti
