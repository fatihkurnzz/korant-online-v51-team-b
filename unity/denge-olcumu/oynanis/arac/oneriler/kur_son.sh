#!/bin/bash
# Oyunun bugünkü kodundan (hiç öneri anahtarı yok) ölçüm kopyası: bin_son. 29 Aralık kararları: 15 seti yayılı, 17 silah 100 kat nadir, ara silah yok.
S=/tmp/claude-0/s/333146627877/scratchpad; Y=/tmp/claude-0/s/333146627877/scratchpad/oynanis/oneri; O=/tmp/claude-0/s/333146627877/scratchpad/devir/depo/unity/denge-olcumu/oynanis; G=/dev/shm/k/oy_gs; M=/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/Scripts/Motor
mkdir -p /dev/shm/k/tmp $G/{ham,kollar,k} ; cd $G; export DOTNET_NOLOGO=1 TMPDIR=/dev/shm/k/tmp MSBUILDDISABLENODEREUSE=1
(cd ham; tar -xJf $O/ham_gorev_setleri.tar.xz; for k in setli setsiz; do ln -sfn $G/ham/$k $G/$k; done); for f in $Y/ham/*.tar.xz; do tar -C k -xJf $f; done
rm -rf s; mkdir -p s/motor; cp $M/*.cs s/motor/; cp $S/oynanis/gs64/{Cekirdek,Oyn,Politika}.cs s/; cp $O/arac/gorev-setleri/yol.csproj s/; python3 -I $Y/yama.py || exit 1
(cd s; dotnet build yol.csproj -c Release -m:1 -o ../bin_son -nologo -v q -p:UseSharedCompilation=false -nodeReuse:false 2>&1 | grep -E " error |Elapsed" | sort -u | head -5)
cp $Y/kos.sh $Y/zincir4.sh $G/; chmod +x $G/*.sh; cp $Y/*.env kollar/ 2>/dev/null; echo "export BIN=$G/bin_son" > kollar/son.env; ls -la bin_son/yol.dll
