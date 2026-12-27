cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
until grep -q TUR6 sira6.txt 2>/dev/null; do sleep 2; done
{ A="KIT1=aday/secim_anit.txt KIP=anit CARPSIZ=1"; Z="DIZ=serbest SV=46,65 DB=iyi"
bash ana9.sh ../d0/m6 150 300000 $A $Z "P1=akil:dw=0.6;M=6"
bash ana9.sh ../d0/m25 150 300000 $A $Z "P1=akil:dw=0.6;M=25"
bash ana9.sh ../d0/otokit 150 300000 KIP=anit CARPSIZ=1 $Z "P1=akil:dw=0.6"
export KOD=v9 CARPSIZ=1
SV=36,46,65 bash kk.sh c0a 40 31000 anit aday/secim_anit.txt oto otaci,bozan
SV=46,56,65 bash kk.sh c0b 40 32000 banner aday/secim_banner.txt oto otaci,bozan
echo TUR7
d=ham/duz; mkdir -p $d
for i in 0 1 2 3; do env CIK=$PWD/$d/ DUZ=1 dotnet calis/v9/donolc.dll dnpvp $i 4 12 > $d/l$i.txt 2>&1 & done; wait; echo "$d $(cat $d/dnpvp_?.jsonl | wc -l)"
for i in 0 1 2 3; do env CIK=$PWD/$d/ DUZ=1 DB=iyi,essiz,ust DL=12,19,29,39,49,52,59,60,62 dotnet calis/v9/donolc.dll dnpvp $i 4 6 _ara > $d/a$i.txt 2>&1 & done; wait; echo "$d $(cat $d/dnpvp_*ara*.jsonl | wc -l)"
echo TUR8; } > sira7.txt 2>&1
