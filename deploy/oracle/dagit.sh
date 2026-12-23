#!/usr/bin/env bash
# Korant Online — oyun dosyalarını Oracle sunucusuna aktarır (SONRAKİ adım; hazirla.sh bittikten sonra).
# Kullanıcının kendi bilgisayarında, deponun içinden çalışır:
#   bash deploy/oracle/dagit.sh ubuntu@SUNUCU_IP
# Seçenekler (ortam): KORANT_SSH_ANAHTAR=~/.ssh/korant_oracle (özel anahtar yolu), KORANT_SSH_PORT=22, KORANT_EVET=1 (onay sorma)
# Aktarılan: sunucu/ (node_modules, veri hariç) ve oyun-son/ (_tasarim hariç) → /opt/korant. Depoda ne varsa o gider:
# önce doğru dalda ve temiz çalışma ağacında olduğunuzdan emin olun.
set -euo pipefail

HEDEF=${1:-}
[ -n "$HEDEF" ] || { echo "Kullanım: bash deploy/oracle/dagit.sh ubuntu@SUNUCU_IP"; exit 2; }
KOK=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
for f in sunucu/sunucu.mjs sunucu/package.json sunucu/package-lock.json oyun-son/index.html oyun-son/shared/world.js; do
  [ -f "$KOK/$f" ] || { echo "Eksik dosya: $KOK/$f — deponun kökünden mi çalıştırıyorsunuz?"; exit 1; }; done
command -v rsync >/dev/null || { echo "rsync gerekli (Windows'ta WSL içinden çalıştırın)"; exit 1; }

SSH_OPT=(-o ServerAliveInterval=15 -p "${KORANT_SSH_PORT:-22}")
[ -n "${KORANT_SSH_ANAHTAR:-}" ] && SSH_OPT+=(-i "$KORANT_SSH_ANAHTAR")
# shellcheck disable=SC2029  # uzak komutlar hep tek tırnaklı sabitlerdir; istemci tarafında genişleme yok
uzak() { ssh "${SSH_OPT[@]}" "$HEDEF" "$@"; }

cat <<EOF
================================================================================
 UYARI: Bu betik OYUN DOSYALARINI sunucuya aktarır ve oyun sunucusunu (yeniden) başlatır.
   Kaynak : $KOK  (dal: $(git -C "$KOK" rev-parse --abbrev-ref HEAD 2>/dev/null || echo ?))
   Hedef  : $HEDEF:/opt/korant
 Sunucudaki önceki sürüm /var/backups/korant/onceki-surum altına kopyalanır.
================================================================================
EOF
if [ -n "$(git -C "$KOK" status --porcelain 2>/dev/null)" ]; then echo "Not: çalışma ağacında işlenmemiş değişiklikler var; onlar da aktarılır."; fi
if [ "${KORANT_EVET:-0}" != 1 ]; then
  read -r -p "Devam edilsin mi? 'evet' yazın: " CEVAP
  [ "$CEVAP" = evet ] || { echo "Vazgeçildi."; exit 1; }
fi

echo "[1/4] Sunucu denetleniyor"
uzak 'test -f /etc/korant/korant.env && command -v node >/dev/null && command -v rsync >/dev/null' \
  || { echo "Sunucu hazır değil: önce hazirla.sh bitmeli (sunucuda: korant-durum)"; exit 1; }
uzak 'sudo bash -s' <<'EOF'
set -euo pipefail
if [ -f /opt/korant/sunucu/sunucu.mjs ]; then rm -rf /var/backups/korant/onceki-surum; cp -a /opt/korant /var/backups/korant/onceki-surum; fi
install -d -m 750 -o root -g korant /opt/korant /opt/korant/sunucu /opt/korant/oyun-son
EOF

echo "[2/4] Dosyalar aktarılıyor (rsync)"
RS=(rsync -az --delete --human-readable --info=stats1 -e "ssh ${SSH_OPT[*]}" --rsync-path="sudo rsync"
    --exclude=.git --exclude=node_modules --exclude='*.log' --exclude=.DS_Store --exclude=test/ --exclude=tests/)
"${RS[@]}" --exclude=veri/ "$KOK/sunucu/" "$HEDEF:/opt/korant/sunucu/"
"${RS[@]}" --exclude=_tasarim/ "$KOK/oyun-son/" "$HEDEF:/opt/korant/oyun-son/"

echo "[3/4] Bağımlılıklar (npm ci --omit=dev) ve izinler"
uzak 'sudo bash -s' <<'EOF'
set -euo pipefail
cd /opt/korant/sunucu
npm ci --omit=dev --ignore-scripts --no-audit --no-fund --loglevel=error
chown -R root:korant /opt/korant
chmod -R u=rwX,g=rX,o= /opt/korant
EOF

echo "[4/4] Servis yeniden başlatılıyor ve sağlık denetimi"
uzak 'sudo bash -s' <<'EOF'
set -euo pipefail
systemctl daemon-reload
systemctl restart korant
for _ in $(seq 1 30); do
  k=$(curl -s -X POST -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/api/me || true)
  [ "$k" = 401 ] && break; sleep 1
done
k=$(curl -s -X POST -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/api/me || true)
s=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/ || true)
echo "uygulama /api/me → $k (401 beklenir) · nginx / → $s (200 beklenir)"
if [ "$k" != 401 ] || [ "$s" != 200 ]; then
  echo "SAĞLIK DENETİMİ BAŞARISIZ. Son günlük:"; journalctl -u korant -n 40 --no-pager || true
  echo "Geri almak için: sudo rsync -a --delete /var/backups/korant/onceki-surum/ /opt/korant/ && sudo systemctl restart korant"
  exit 1
fi
EOF
echo "Tamam. Tarayıcıda sunucu adresini açın; durum için sunucuda: sudo korant-durum"
