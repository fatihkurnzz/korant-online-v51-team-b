cd "$(dirname "$0")/.."
for c in "ocak 880x406 2.66" "sancak 412x915 2.625" "ocak 412x915 2.625" "sancak 667x375 2" "ocak 667x375 2"; do set -- $c
  NODE_PATH=/opt/node22/lib/node_modules node arac/b0_rota.js $1 $2 $3 kanit/rota_$1_$2.json kanit/ekran >> kanit/hepsi.log 2>&1; echo "rc=$? $c" >> kanit/hepsi.log; done
echo BITTI >> kanit/hepsi.log
