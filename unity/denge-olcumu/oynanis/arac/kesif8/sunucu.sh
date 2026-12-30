#!/bin/bash
# Sunucu testi veritabanını /tmp altına kurar; kök disk dolu olduğu için yalnız bu sürecin gördüğü /tmp bellek diskine bağlanır (unshare -m ile çağrılır).
K=/dev/shm/k; T=$K/tkok; mount --make-rprivate / ; mount --bind /tmp/claude-0 $T/claude-0 && mount --rbind $T /tmp || exit 1
B=/tmp/claude-0/s/555753596084/scratchpad; V=$B/Korant105/Assets/StreamingAssets/Korant
export KORANT_PROJE=$B/Korant105 DOTNET_NOLOGO=1 KORANT_VERI=$V KORANT_DENGE=$V KORANT_CIKTI=$K/srv TMPDIR=$K/tmp MSBUILDDISABLENODEREUSE=1
cd $B/Korant105/Sunucu/Korant.Sunucu.Test; dotnet test -m:1 -nodeReuse:false -p:UseSharedCompilation=false --logger "console;verbosity=normal" > $K/t/cik/sunucu.txt 2>&1; echo "bitti $?" >> $K/t/cik/sunucu.txt
