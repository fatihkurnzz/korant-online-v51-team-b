#!/bin/bash
SP=$(pwd); export OUT=$SP/o NODE_PATH=/opt/node-tools/node_modules; mkdir -p $OUT
for l in tr en; do for r in sancak ocak; do for vp in "880 406" "667 375" "412 915"; do set -- $vp
  echo "== ui $r $1 $l"; node ui.js $r $1 $2 $l 8811 2>&1 | grep -E 'FAIL|SURUCU'
  echo "== ui2 $r $1 $l"; node ui2.js $r $1 $2 $l 8811 2>&1 | tail -1
done; done; done
echo B1_BITTI
