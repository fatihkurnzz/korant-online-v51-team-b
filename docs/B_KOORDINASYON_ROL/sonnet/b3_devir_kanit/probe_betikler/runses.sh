#!/bin/bash
export NODE_PATH=/home/antigravity/npm-tools/node_modules
R=/home/antigravity/fatihkurnzz/korant-b3-aday/oyun-son; O=/home/antigravity/b3-scratch/out/ses
cd /home/antigravity/b3-scratch/probe
rm -f $O.*.log
node ses.cjs $R $O win sancak 880 406 0 tr > $O.1_win_exit0.log 2>&1
node ses.cjs $R $O loss ocak 667 375 0 en > $O.2_loss_exit0.log 2>&1
node ses.cjs $R $O win sancak 880 406 -1 tr > $O.3_win_ctrl.log 2>&1
node ses.cjs $R $O loss ocak 667 375 -1 en > $O.4_loss_ctrl.log 2>&1
echo ALLDONE > $O.done
