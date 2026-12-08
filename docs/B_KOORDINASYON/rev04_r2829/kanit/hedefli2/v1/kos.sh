#!/bin/bash
cd /home/user/korant-online-v51-team-b
K=$1; L=$2; O=/tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/kosu/hedefli2v1; s=$(date +%s)
if [ $K = r29 ]; then env -i PATH=$PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1 LEVEL=$L NT=40 N=40 OLCUM=1 OFF=548003000 node tools/denge/meydan_kalibre.mjs /tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/kosu/hedefli2v1/oyun-son > $O/r29-L$L.json 2> $O/r29-L$L.err
else env -i PATH=$PATH LC_ALL=C.UTF-8 TZ=UTC DENGE_KABUL=1 LEVEL=$L N=40 OFF=301003000 node test/denge/r28_actual.mjs /tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/kosu/hedefli2v1/oyun-son > $O/r28-L$L.json 2> $O/r28-L$L.err; fi
echo "$K L$L RC=$? $(( $(date +%s)-s ))s" >> $O/ozet.txt
