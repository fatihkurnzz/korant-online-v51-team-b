#!/bin/bash
# 64 karakterin kayıtlarını tek klasörde birleştirir
for f in /dev/shm/k/b6/kosu/*; do ln -sfn "$f" /dev/shm/k/b6/h64/; done; ls /dev/shm/k/b6/h64/*.son.json | wc -l
