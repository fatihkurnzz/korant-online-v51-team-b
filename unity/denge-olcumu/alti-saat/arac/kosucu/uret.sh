set -e; export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1; cd /tmp/claude-0/s/333146627877/scratchpad/denge6
python3 -I metin.py; python3 -I rapor6.py > /dev/shm/k/b6/r6.md; cp /dev/shm/k/b6/r6.md rapor6.md; python3 -I denetle6.py > /dev/shm/k/b6/denet.txt; grep -c '^OK' /dev/shm/k/b6/denet.txt; grep '^FARK' /dev/shm/k/b6/denet.txt || echo FARK_YOK
cd ../denge2; python3 -I sayfa.py ../denge6/rapor6.md ../denge6/rapor6.html "Büyük denge testi"; ! grep -n '@@\|{t_\|{T_' ../denge6/rapor6.md
