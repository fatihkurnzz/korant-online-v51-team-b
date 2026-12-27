cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; d=ham/duz
until grep -q TUR9 sira8.txt 2>/dev/null; do sleep 2; done
{ for i in 0 1 2 3; do env CIK=$PWD/$d/ DUZ=1 DB=iyi,essiz DL=61,62,63,64 dotnet calis/v9/donolc.dll dnpvp $i 4 6 _sicrama > $d/s$i.txt 2>&1 & done; wait; echo "$d $(cat $d/*sicrama*.jsonl | wc -l)"; echo TUR10; } > sira9.txt 2>&1
