#!/bin/bash
# Bellekteki ölçüm düzeneğini baştan kurar (makine yeniden başlayınca /dev/shm silinir). Motor: $1 (yoksa oyunun kendisi)
S=/tmp/claude-0/s/333146627877/scratchpad; Y=$S/oynanis/oneri; O=$S/devir/depo/unity/denge-olcumu/oynanis; G=/dev/shm/k/oy_gs
M=${1:-/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/Scripts/Motor}
mkdir -p /dev/shm/k/tmp $G/{ham,kollar,k,kayo} $Y/ham; cd $G; export DOTNET_NOLOGO=1 TMPDIR=/dev/shm/k/tmp
(cd ham; tar -xJf $O/ham_gorev_setleri.tar.xz; for k in setli setsiz; do ln -sfn $G/ham/$k $G/$k; done) &
tar -C kayo -xJf $O/arac/gorev-setleri/silah_kaynagi_olaylari.tar.xz &
for f in $Y/ham/*.tar.xz; do tar -C k -xJf $f; done &
mkdir -p s/motor; cp $M/*.cs s/motor/; cp $S/oynanis/gs64/{Cekirdek,Oyn,Politika}.cs s/; cp $O/arac/gorev-setleri/yol.csproj s/
python3 -I $Y/yama.py || exit 1; cp -r s s3; python3 -I $Y/yama3.py || exit 1
(cd s3; dotnet build yol.csproj -c Release -o ../bin3 -nologo -v q -p:UseSharedCompilation=false -nodeReuse:false 2>&1 | grep -E " error |Elapsed" | sort -u | head -5)
cp $Y/kos.sh $S/oynanis/gs64/kar.sh $G/; chmod +x $G/*.sh; cp $Y/*.env kollar/; wait; ls k | tr '\n' ' '; ls bin3/yol.dll
