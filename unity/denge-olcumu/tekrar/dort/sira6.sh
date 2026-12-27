cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt
{ A="KIT1=aday/secim_anit.txt KIP=anit CARPSIZ=1"; B="KIT1=aday/secim_banner.txt KIP=banner SV=46,56,65 CARPSIZ=1"
bash ana8.sh ../c0/as1 100 100000 $A DIZ=sinif; bash ana8.sh ../c0/af1 100 100000 $A DIZ=serbest
bash ana8.sh ../c0/bs1 100 100000 $B DIZ=sinif; bash ana8.sh ../c0/bf1 100 100000 $B DIZ=serbest
echo TUR5
bash ana8.sh ../c0/as2 150 200000 $A DIZ=sinif; bash ana8.sh ../c0/af2 150 200000 $A DIZ=serbest
bash ana8.sh ../c0/bs2 150 200000 $B DIZ=sinif; bash ana8.sh ../c0/bf2 150 200000 $B DIZ=serbest
echo TUR6; } > sira6.txt 2>&1
