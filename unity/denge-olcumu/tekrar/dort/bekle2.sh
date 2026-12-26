cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
until grep -q BITTI kk2.txt; do sleep 1; done
export SV=36,46,56,65
{ bash kk.sh a1 36 9000 anit aday/el2.txt aday/yan.txt otaci,bozan; bash kk.sh a2 36 9000 anit aday/el2.txt aday/eld.txt otaci,bozan; bash kk.sh a3 36 9000 anit aday/el2.txt aday/el3.txt otaci,bozan; SV=26,65 bash kk.sh a4 40 9000 anit aday/ana.txt oto agu,alaz,boran,yaran; SV=46,56,65 bash kk.sh b1 30 9000 banner aday/el2.txt oto otaci,bozan; SV=46,56,65 bash kk.sh b2 30 9000 banner aday/ana.txt oto otaci,bozan; echo BITTI; } > kk3.txt 2>&1
