#!/bin/bash
# ekle.sh bas|son : stdin'deki işleri kuyruğun başına ya da sonuna ekler
cd /dev/shm/k/b6; cat > yeni.$$; if [ $1 = bas ]; then flock kilit bash -c "cat yeni.$$ q.txt > q2 && cat q2 > q.txt"; else flock kilit bash -c "cat yeni.$$ >> q.txt"; fi; rm yeni.$$; wc -l q.txt
