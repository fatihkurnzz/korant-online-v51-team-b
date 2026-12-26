cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
until grep -q TUR2 sira3.txt 2>/dev/null; do sleep 2; done
{ A="KIT1=aday/secim_anit.txt KIP=anit"; Z="DIZ=serbest SV=46,65 DB=iyi"
bash ana.sh ../duy/otokit 150 300000 KIP=anit $Z "P1=akil:dw=1"
bash ana.sh ../duy/m6 150 300000 $A $Z "P1=akil:dw=0.6;M=6"
bash ana.sh ../duy/m25 150 300000 $A $Z "P1=akil:dw=0.6;M=25"
bash ana.sh ../duy/zayif 100 300000 $A DIZ=serbest SV=26,36 DB=o0,o1,o2
echo TUR3; } > sira4.txt 2>&1
