#!/usr/bin/env bash
# hazirla.sh'den cloud-init.yaml üretir (içerik farkı olmasın diye cloud-init.yaml elle düzenlenmez).
#   bash deploy/oracle/cloud-init-uret.sh            → cloud-init.yaml'ı yeniden yazar
#   bash deploy/oracle/cloud-init-uret.sh --kontrol  → güncel değilse 1 ile çıkar (yazmaz)
set -euo pipefail
D=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
KAYNAK=$D/hazirla.sh
CIKTI=$D/cloud-init.yaml
OZET=$(sha256sum "$KAYNAK" | cut -d' ' -f1)

uret() {
  cat <<EOF
#cloud-config
# Korant Online — Oracle Cloud ilk açılış betiği. ÜRETİLMİŞ DOSYA: elle düzenlemeyin; kaynak hazirla.sh
# (yeniden üretmek için: bash deploy/oracle/cloud-init-uret.sh). hazirla.sh sha256: $OZET
# Konsolda örnek oluştururken "Initialization script / cloud-init" alanına bu dosyanın TAMAMINI yapıştırın.
# İlerleme: sudo tail -f /var/log/korant-hazirla.log · bitince: sudo korant-durum
# Alan adınız varsa makineye girdikten sonra: sudo KORANT_ALAN_ADI=oyun.ornek.com bash /usr/local/sbin/korant-hazirla.sh
write_files:
  - path: /usr/local/sbin/korant-hazirla.sh
    owner: root:root
    permissions: '0750'
EOF
  if [ "${SIKISTIR:-0}" = 1 ]; then
    echo "    encoding: gz+b64"; echo "    content: |"; gzip -9 -n -c "$KAYNAK" | base64 -w 76 | sed 's/^/      /'
  else echo "    content: |"; sed 's/^\(.\)/      \1/' "$KAYNAK"; fi
  cat <<'EOF'
runcmd:
  - [bash, /usr/local/sbin/korant-hazirla.sh]
EOF
}

# OCI örnek meta verisinin toplam boyutu sınırlıdır (belgelerde 32 000 bayt; kullanıcı verisi base64 kodlanır).
# Okunur hâl 30 000 baytı (base64) aşarsa betik gz+b64 olarak gömülür (içerik yine birebir hazirla.sh'dir).
SIKISTIR=0; [ "$(uret | base64 -w0 | wc -c)" -lt 30000 ] || SIKISTIR=1
if [ "${1:-}" = --kontrol ]; then
  if uret | cmp -s - "$CIKTI"; then echo "cloud-init.yaml güncel"; exit 0; fi
  echo "cloud-init.yaml GÜNCEL DEĞİL: bash deploy/oracle/cloud-init-uret.sh"; exit 1
fi
uret > "$CIKTI"
echo "yazıldı: $CIKTI ($(wc -c < "$CIKTI") bayt; base64 $(base64 -w0 < "$CIKTI" | wc -c) bayt; sıkıştırma: $SIKISTIR)"
