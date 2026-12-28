#!/bin/bash
# Astra paketini üretir, açılmış kopyada doğrular, depo kopyasına ve teslim dosyalarına yazar
S=/tmp/claude-0/s/333146627877/scratchpad; cd $S/devir; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/k/tmp OPENBLAS_NUM_THREADS=1
python3 -I /dev/shm/k/belge11.py || exit 1; python3 arac/paket.py > /dev/shm/k/b6/paket_cikti.txt 2>&1 || { tail -5 /dev/shm/k/b6/paket_cikti.txt; exit 1; }
(cd paket; rm -f KORANT_ASTRA_DEVIR.zip; zip -qr -9 KORANT_ASTRA_DEVIR.zip KORANT_ASTRA_DEVIR) || exit 1
rm -rf /dev/shm/k/tmp/ac; mkdir -p /dev/shm/k/tmp/ac; (cd /dev/shm/k/tmp/ac; unzip -q $S/devir/paket/KORANT_ASTRA_DEVIR.zip; cd KORANT_ASTRA_DEVIR; python3 dogrulama/dogrula.py | tail -4)
for a in esitlik tara sina_belge; do echo "== $a"; python3 arac/$a.py 2>&1 | tail -3 | cut -c1-300; done
cp paket/KORANT_ASTRA_DEVIR.zip depo/unity/astra-devir/ && rsync -a --delete paket/KORANT_ASTRA_DEVIR/ depo/unity/astra-devir/KORANT_ASTRA_DEVIR/ 2>/dev/null || { cp -r paket/KORANT_ASTRA_DEVIR/. depo/unity/astra-devir/KORANT_ASTRA_DEVIR/; }
diff -rq paket/KORANT_ASTRA_DEVIR depo/unity/astra-devir/KORANT_ASTRA_DEVIR && echo KLASOR_AYNI
cp paket/KORANT_ASTRA_DEVIR.zip $S/; cp paket/KORANT_ASTRA_DEVIR/00_ASTRA_PROMPT.md $S/ASTRA_PROMPT.md
echo "gorsel: $(unzip -l paket/KORANT_ASTRA_DEVIR.zip | grep -ciE '\.(png|jpe?g|webp|gif|svg|glb|fbx|blend|psd|avif)$')  sir: $(grep -rliE '@gmail|parola:|unity.*password|sk-ant|ghp_' paket/KORANT_ASTRA_DEVIR | wc -l)"; ls -la paket/*.zip; df -h / | tail -1
