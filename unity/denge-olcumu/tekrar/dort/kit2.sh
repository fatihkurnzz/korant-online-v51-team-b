cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
for i in $(seq 0 9); do echo $i; done | xargs -P4 -I{} bash -c 'CIK=$PWD/ham/kit2/ P1="akil:dw=0.6" dotnet calis/v3/donolc.dll tkitara {} 10 40 > ham/kit2/l{}.txt 2>&1'
grep -h "^KIT" ham/kit2/tkitara_*.jsonl | sort > ham/kit2/hepsi.txt; echo bitti >> ham/kit2/hepsi.txt
