cd /tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/tb
S=/tmp/claude-0/-home-user-korant-online-v51-team-b/cdfe3fd3-a3e7-5703-ab9c-2bbe7f7ac834/scratchpad/cx; rm -rf $S; mkdir -p $S
export PYTHONDONTWRITEBYTECODE=1
echo "== pilot 12 jobs2 (A)"; python3 test/denge/kabul.py $S/A --pilot 12 --jobs 2 2>&1 | tail -4
echo "== pilot 12 jobs3 (B, farkli is parcacigi)"; python3 test/denge/kabul.py $S/B --pilot 12 --jobs 3 2>&1 | tail -4
echo "== A tekrar (kayit noktasindan devam)"; python3 test/denge/kabul.py $S/A --pilot 12 --jobs 2 2>&1 | tail -4
echo "== pilot 12 farkli tohum (C)"; python3 test/denge/kabul.py $S/C --pilot 12 --jobs 2 --r28-seed 111000000 --r29-seed 222000000 2>&1 | tail -4
echo "== pilot 40 (D)"; python3 test/denge/kabul.py $S/D --pilot 40 --jobs 2 2>&1 | tail -4
echo CODEX_BITTI
