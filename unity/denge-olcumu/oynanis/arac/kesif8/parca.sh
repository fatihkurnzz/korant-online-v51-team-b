#!/bin/bash
# parca.sh <savas|arayuz> <parça>: derler, test sınıflarını eşit parçalara bölüp yan yana koşar; hiçbir testi atlamaz. TEK="süzgeç" verilirse yalnız onu koşar.
K=/dev/shm/k; B=/tmp/claude-0/s/555753596084/scratchpad; V=$B/Korant105/Assets/StreamingAssets/Korant
export KORANT_PROJE=$B/Korant105 DOTNET_NOLOGO=1 KORANT_VERI=$V KORANT_DENGE=$V TMPDIR=$K/tmp MSBUILDDISABLENODEREUSE=1
cd $K/t/$1; dotnet build -m:1 -nodeReuse:false -p:UseSharedCompilation=false -v q 2>&1 | grep -E "error CS|Error" | sort -u | head
D=$(ls bin/Debug/net8.0/$1test.dll) || exit 1; [ $1 = savas ] && KL=Savas || KL=Arayuz
S=($(grep -rhoE "class [A-Za-z0-9_]+Testleri|class [A-Za-z0-9_]+Test\b" $B/Korant105/Assets/Tests/$KL --include=*.cs | awk '{print $2}' | sort -u)); n=0; T=()
for s in "${S[@]}"; do i=$((n%${2:-3})); T[$i]="${T[$i]:+${T[$i]}|}FullyQualifiedName~.$s."; n=$((n+1)); done
H=""; for s in "${S[@]}"; do H="${H:+$H&}FullyQualifiedName!~.$s."; done; T+=("$H"); [ -n "$TEK" ] && T=("$TEK")
rm -f $K/t/cik/$1.p*; for i in "${!T[@]}"; do (dotnet vstest $D --TestCaseFilter:"${T[$i]}" --logger:"console;verbosity=normal" > $K/t/cik/$1.p$i 2>&1) & done; wait
awk '/^ *Passed:/{p+=$2} /^ *Failed:/{f+=$2} /^ *Skipped:/{s+=$2} /^Total tests:/{t+=$3} END{print "'$1' toplam",t,"geçti",p,"kaldı",f+0,"atlandı",s+0}' $K/t/cik/$1.p*; grep -h -A6 "^  Failed " $K/t/cik/$1.p* | cut -c1-300 | head -70
