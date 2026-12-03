#!/bin/bash
SP=$(pwd); export NODE_PATH=/opt/node-tools/node_modules OUT=$SP/o
timeout 400 node ui.js ocak 880 406 en 8801 2>&1 | grep -E 'FAIL|race' 
timeout 400 node ui.js ocak 667 375 en 8801 2>&1 | grep -E 'FAIL|race'
timeout 500 node kalici2.js ocak 667 375 en 8801 2>&1 | cut -c1-1300
timeout 500 node kalici2.js sancak 880 406 tr 8801 2>&1 | cut -c1-600
echo REG_BASLA
cd /tmp/claude-0/wt810 && rm -rf test/son-kosu && PORT=8765 NODE_PATH=/opt/node-tools/node_modules bash test/calistir.sh tarayici > $SP/regresyon_tam.log 2>&1
echo REG_BITTI rc=$?
