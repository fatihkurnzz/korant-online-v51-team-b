cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; export KOD=v6
{ export DIZ=sinif AYNI=1 TO=30000
KIP=anit KIT1=aday/secim_anit.txt SV=26,46,65 bash tara.sh ga 40 ai "akil:dw=0.6"
KIP=anit KIT1=aday/secim_anit.txt SV=26,46,65 bash tara.sh gm 40 motor "akil:dw=0.6"
KIP=banner KIT1=aday/secim_banner.txt SV=46,56,65 bash tara.sh ba 40 ai "akil:dw=0.6"
KIP=banner KIT1=aday/secim_banner.txt SV=46,56,65 bash tara.sh bm 40 motor "akil:dw=0.6"
KIP=anit KIT1=aday/secim_anit.txt SV=26,46,65 bash tara.sh ileri 20 "akil:dw=0.6" "akil:dw=0.6;d=2;u=4;dal=3;pol=1"
echo KAPI; } > sira2.txt 2>&1
unset DIZ AYNI TO; { A="KIT1=aday/secim_anit.txt KIP=anit"; B="KIT1=aday/secim_banner.txt KIP=banner SV=46,56,65"
bash ana.sh as1 100 100000 $A DIZ=sinif; bash ana.sh af1 100 100000 $A DIZ=serbest; bash ana.sh bs1 100 100000 $B DIZ=sinif; bash ana.sh bf1 100 100000 $B DIZ=serbest; echo TUR1
bash ana.sh as2 150 200000 $A DIZ=sinif; bash ana.sh af2 150 200000 $A DIZ=serbest; bash ana.sh bs2 150 200000 $B DIZ=sinif; bash ana.sh bf2 150 200000 $B DIZ=serbest; echo TUR2; } > sira3.txt 2>&1
