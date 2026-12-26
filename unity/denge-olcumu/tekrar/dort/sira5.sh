cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
until grep -q TUR3 sira4.txt 2>/dev/null; do sleep 2; done
{ A="KIT1=aday/secim_anit.txt KIP=anit"; B="KIT1=aday/secim_banner.txt KIP=banner SV=46,56,65"
bash ana8.sh ../cs/as 100 100000 $A DIZ=sinif DB=iyi CARPSIZ=1; bash ana8.sh ../cs/af 100 100000 $A DIZ=serbest DB=iyi CARPSIZ=1
bash ana8.sh ../cs/bs 100 100000 $B DIZ=sinif DB=iyi CARPSIZ=1; bash ana8.sh ../cs/bf 100 100000 $B DIZ=serbest DB=iyi CARPSIZ=1
echo TUR4; } > sira5.txt 2>&1
