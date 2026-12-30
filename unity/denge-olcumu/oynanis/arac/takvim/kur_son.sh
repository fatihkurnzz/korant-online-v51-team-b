#!/bin/bash
S=/tmp/claude-0/s/333146627877/scratchpad; Y=$S/oynanis/yayma; G=/dev/shm/k/oy_b
bash $S/oynanis/kesif8/kur_k8.sh || exit 1; python3 -I $S/oynanis/premiumsuz/yama_p.py || exit 1; python3 -I $Y/yama_son.py || exit 1
cd $G/s; export DOTNET_NOLOGO=1 TMPDIR=/dev/shm/k/tmp MSBUILDDISABLENODEREUSE=1; dotnet build yol.csproj -c Release -m:2 -o ../bins -nologo -v q -p:UseSharedCompilation=false -nodeReuse:false 2>&1 | grep -E " error |Elapsed" | sort -u | head -12; ls -la $G/bins/yol.dll
