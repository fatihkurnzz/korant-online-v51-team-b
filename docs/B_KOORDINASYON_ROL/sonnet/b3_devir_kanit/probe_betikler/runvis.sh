#!/bin/bash
export NODE_PATH=/home/antigravity/npm-tools/node_modules
R=/home/antigravity/fatihkurnzz/korant-b3-aday/oyun-son; O=/home/antigravity/b3-scratch/out/vis
cd /home/antigravity/b3-scratch/probe; mkdir -p $O
while [ ! -f /home/antigravity/b3-scratch/out/ses.done ]; do sleep 5; done
for vp in "880 406" "667 375" "412 915"; do for race in sancak ocak; do for lang in tr en; do
  node vis.cjs $R $O $race $vp $lang >> $O/vis_summary.log 2>&1
done; done; done
echo ALLDONE > $O/done
