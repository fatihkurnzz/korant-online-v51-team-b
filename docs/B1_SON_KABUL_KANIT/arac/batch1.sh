#!/bin/bash
SP=$(pwd); export OUT=$SP/o NODE_PATH=/opt/node-tools/node_modules
for cfg in "sancak 880 406 tr" "ocak 880 406 tr" "sancak 667 375 tr" "ocak 667 375 tr" "sancak 412 915 tr" "ocak 412 915 tr" "ocak 880 406 en" "ocak 667 375 en" "sancak 880 406 en"; do set -- $cfg
  timeout 600 node ui2.js $1 $2 $3 $4 8801 2>&1 | tail -3
  case "$1 $2" in "sancak 412"|"ocak 412") timeout 600 node ui.js $1 $2 $3 $4 8801 2>&1 | grep -E 'FAIL|race' ;; esac
done
echo BATCH1_BITTI
