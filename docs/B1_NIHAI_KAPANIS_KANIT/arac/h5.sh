#!/bin/bash
SP=$(pwd); export OUT=$SP/o3 NODE_PATH=/opt/node-tools/node_modules H5=1 MUTE=1; mkdir -p $OUT
for r in sancak ocak; do for vp in "880 406" "667 375" "412 915"; do set -- $vp
 echo "== h5 $r $1"; node savas_raf.js $r $1 $2 8811 win exit 500 1-1 2>&1 | tail -1 | cut -c1-900
done; done; echo H5_BITTI
