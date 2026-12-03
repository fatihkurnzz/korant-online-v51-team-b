#!/bin/bash
SP=$(pwd); export NODE_PATH=/opt/node-tools/node_modules MUTE=1
OUT=$SP/ob timeout 300 node savas.js ocak 667 375 8802 win exit 100 1-1 2>&1 | cut -c1-500
for cfg in "sancak 880 406" "ocak 880 406" "sancak 667 375" "ocak 667 375" "sancak 412 915" "ocak 412 915"; do set -- $cfg
  OUT=$SP/o timeout 300 node savas.js $1 $2 $3 8801 win exit 100 1-1 2>&1 | cut -c1-900
  OUT=$SP/o timeout 300 node savas.js $1 $2 $3 8801 lose exit 100 3-20 2>&1 | cut -c1-900
done
echo BATCH2_BITTI
