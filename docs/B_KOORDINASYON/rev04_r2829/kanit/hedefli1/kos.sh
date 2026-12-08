#!/bin/bash
cd /home/user/korant-online-v51-team-b
L=$1; O=/tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/kosu/hedefli1
s=$(date +%s)
env -i PATH=$PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1 LEVEL=$L NT=40 N=40 OLCUM=1 OFF=548002000 node tools/denge/meydan_kalibre.mjs "$(pwd)/oyun-son" > $O/L$L.json 2> $O/L$L.err
echo "L$L RC=$? $(( $(date +%s)-s ))s" >> $O/ozet.txt
