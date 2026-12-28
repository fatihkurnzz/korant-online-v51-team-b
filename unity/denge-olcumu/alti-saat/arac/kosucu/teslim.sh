S=/tmp/claude-0/s/333146627877/scratchpad; cd $S; python3 -I /dev/shm/k/b6/belge30.py > /dev/null || exit 1
bash /dev/shm/k/b6/paketle.sh > /dev/shm/k/b6/paketson.txt 2>&1; grep -E 'SONUÇ|fark 0|KLASOR|gorsel|bulgu' /dev/shm/k/b6/paketson.txt
bash /dev/shm/k/b6/arsivle.sh | head -1; echo "sır: $(grep -rlE '@gmail|sk-ant-|ghp_[A-Za-z0-9]|parola:' /dev/shm/k/b6/depo2 devir/depo | grep -vc 'paketle.sh\|teslim.sh')"; echo "yer tutucu: $(grep -c '@@\|{t_' denge6/rapor6.md)"
KURU=1 bash devir/gonder4.sh x | tail -2; bash devir/gonder4.sh "$1" | tail -1; cd /home/user/korant-online-v51-team-b; git ls-remote origin claude/korant-online-v51-delivery-ix3sco; df -h / | tail -1; date
