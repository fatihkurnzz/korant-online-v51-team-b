#!/bin/bash
# Oyunun bugünkü kodundan ölçüm kopyası: /dev/shm/k/oy_b/bin
S=/tmp/claude-0/s/333146627877/scratchpad; B=$S/oynanis/biriktir; G=/dev/shm/k/oy_b; M=/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/Scripts/Motor
mkdir -p $G/{k,kollar} /dev/shm/k/tmp; cd $G; export DOTNET_NOLOGO=1 TMPDIR=/dev/shm/k/tmp MSBUILDDISABLENODEREUSE=1
rm -rf $G/s; mkdir -p s/motor; cp $M/*.cs s/motor/; cp $S/oynanis/gs64/{Cekirdek,Oyn,Politika}.cs s/; cp $S/devir/depo/unity/denge-olcumu/oynanis/arac/gorev-setleri/yol.csproj s/
sed "s#/dev/shm/k/oy_gs/s/#$G/s/#" $S/oynanis/oneri/yama.py > $G/yama_1.py; python3 -I $G/yama_1.py || exit 1; python3 -I $B/yama_b.py && python3 -I /tmp/claude-0/s/333146627877/scratchpad/oynanis/kesif8/yama_k8.py || exit 1
(cd s; dotnet build yol.csproj -c Release -m:2 -o ../bin -nologo -v q -p:UseSharedCompilation=false -nodeReuse:false 2>&1 | grep -E " error |Elapsed" | sort -u | head -12); ls -la bin/yol.dll
