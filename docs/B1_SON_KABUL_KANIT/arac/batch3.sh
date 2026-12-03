#!/bin/bash
SP=$(pwd); export NODE_PATH=/opt/node-tools/node_modules MUTE=0 H5=1
mkdir -p $SP/o3
for cfg in "sancak 880 406" "ocak 880 406" "sancak 667 375" "ocak 667 375" "sancak 412 915" "ocak 412 915"; do set -- $cfg
  OUT=$SP/o3 timeout 400 node savas.js $1 $2 $3 8801 win stay 1500 1-1 2>&1 | cut -c1-1200
done
echo BATCH3_BITTI
