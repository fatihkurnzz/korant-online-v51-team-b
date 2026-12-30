#!/bin/bash
# Önce kur_k8.sh (oyunun bugünkü kodu + eski oyuncu), sonra oyuncu tipleri
S=/tmp/claude-0/s/333146627877/scratchpad; K=$S/oynanis/premiumsuz; G=/dev/shm/k/oy_b; mkdir -p $G/kollar; cp $S/oynanis/biriktir/*.env $G/kollar/; cp $S/oynanis/biriktir/kos_b.sh $K/kos_p.sh $G/; cp $K/kollar/*.env $G/kollar/ 2>/dev/null
[ -n "$1" ] || bash $S/oynanis/kesif8/kur_k8.sh >/dev/null || exit 1; [ -n "$1" ] || python3 -I $K/yama_p.py || exit 1
cd $G/s; export DOTNET_NOLOGO=1 TMPDIR=/dev/shm/k/tmp MSBUILDDISABLENODEREUSE=1; dotnet build yol.csproj -c Release -m:2 -o ../binp -nologo -v q -p:UseSharedCompilation=false -nodeReuse:false 2>&1 | grep -E " error |Elapsed" | sort -u | head -12; ls -la $G/binp/yol.dll
