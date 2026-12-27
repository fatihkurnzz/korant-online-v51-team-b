#!/bin/bash
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/hc
until grep -q IKIBITTI ilerleme.txt; do sleep 3; done
grep -h "^DKIT" ham2/hepsi/dkit/cydkit_*.txt > dkit.txt
sed -i 's#cm/donolc#${IKILI:-cm}/donolc#g' bir.sh
{ for s in 0 1 2 3; do
echo "hepsi $s dnpvp 12 - _kit IKILI=ck2 KITD=dkit.txt DB=iyi,essiz DL=26,36,46,56,65"
echo "hepsi $s sefer 6 0.6 ortageri GERI=5"; echo "hepsi $s tur1 6 0.5 corta X=1"; echo "hepsi $s tur2 6 0.5 yorta X=1"; done; } > kuyruk3.txt
xargs -P 4 -L 1 bash -c 'export IKILI=cm; for q in "$@"; do case $q in IKILI=*) export IKILI=${q#IKILI=};; esac; done; ./bir.sh "$@"' _ < kuyruk3.txt
echo UCBITTI >> ilerleme.txt
