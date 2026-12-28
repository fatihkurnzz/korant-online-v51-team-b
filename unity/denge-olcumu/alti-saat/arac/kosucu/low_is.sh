s=$(date +%s); bash -c "$1"; echo "$(date +%H:%M:%S) $? $(( $(date +%s)-s ))sn $1" >> /dev/shm/k/b6/low_ilerleme.txt
