#!/usr/bin/env bash
cd /home/claude/wt4/o_reg; R=docs/fable/regresyon; export NODE_PATH=/opt/npm-tools/node_modules PORT=8851 SAVAS_MAX=600
$R/olc.sh dumanS_y0_1 700 node $R/duman_olc.js sancak $R/ham_kayit/dumanS_y0_1.json 880 406 yok
for i in 1 2 3; do $R/yuk.sh 2 dumanO_y2_$i 800 node $R/duman_olc.js ocak $R/ham_kayit/dumanO_y2_$i.json 880 406 yok; done
for i in 1 2 3; do $R/yuk.sh 4 dumanO_y4_$i 900 node $R/duman_olc.js ocak $R/ham_kayit/dumanO_y4_$i.json 880 406 yok; done
for i in 1 2 3; do THROTTLE=4 $R/olc.sh dumanO_t4_$i 900 node $R/duman_olc.js ocak $R/ham_kayit/dumanO_t4_$i.json 880 406 yok; done
echo BITTI >> $R/ham_kayit/seri_duman.bitti
