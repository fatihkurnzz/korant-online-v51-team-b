#!/usr/bin/env bash
# Korant Online — Oracle Cloud (Ubuntu 24.04, Ampere A1/arm64) sunucu hazırlığı.
# Makinede root olarak çalışır; tekrar çalıştırılabilir (idempotent). OYUN DOSYALARINI KURMAZ (onlar dagit.sh ile gelir).
# Kullanım:  sudo bash hazirla.sh                       (alan adı yok: nginx her ada yanıt verir)
#            sudo KORANT_ALAN_ADI=oyun.ornek.com bash hazirla.sh
# Log: /var/log/korant-hazirla.log (şifreler loga/ekrana basılmaz).
# Yalnız yerel sınama için: KORANT_NODE_KUR=0 → NodeSource adımı atlanır.
set -euo pipefail
umask 022

LOG=/var/log/korant-hazirla.log
touch "$LOG"; chmod 600 "$LOG"
exec > >(tee -a "$LOG") 2>&1

NODE_ANA=22                       # Node.js ana sürümü (LTS) — apt pin ile sabitlenir
PG_SURUM=16
APP=/opt/korant
VERI=/var/lib/korant
YEDEK=/var/backups/korant
ETC=/etc/korant
ENVF=$ETC/korant.env
BAKIM=/var/www/korant-bakim
SITE=/etc/nginx/sites-available/korant
export DEBIAN_FRONTEND=noninteractive
cd /   # runuser -u postgres için okunabilir çalışma dizini

log() { printf '[korant-hazirla %s] %s\n' "$(date '+%F %T')" "$*"; }
[ "$(id -u)" -eq 0 ] || { echo "root olarak çalıştırın (sudo)"; exit 1; }
SYSTEMD=0; [ -d /run/systemd/system ] && SYSTEMD=1
sc() { if [ "$SYSTEMD" = 1 ]; then systemctl "$@"; else log "systemd yok — atlandı: systemctl $*"; fi; }
# Dosyayı yalnız içerik değiştiyse yazar; değiştiyse 0 döner (yeniden yükleme kararı için).
yaz() { local hedef=$1 kip=$2 sahip=$3 gecici; gecici=$(mktemp); cat >"$gecici"
  if [ -f "$hedef" ] && cmp -s "$gecici" "$hedef"; then rm -f "$gecici"; chmod "$kip" "$hedef"; chown "$sahip" "$hedef"; return 1; fi
  install -m "$kip" -o "${sahip%%:*}" -g "${sahip##*:}" "$gecici" "$hedef"; rm -f "$gecici"; log "yazıldı: $hedef"; return 0; }

log "başladı ($(uname -m), systemd=$SYSTEMD)"

# --- Alan adı: ortamdan ya da önceki çalıştırmadan --------------------------------------------------------------------
install -d -m 755 "$ETC"
if [ -n "${KORANT_ALAN_ADI:-}" ]; then
  [[ "$KORANT_ALAN_ADI" =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$ ]] || { log "geçersiz alan adı: $KORANT_ALAN_ADI"; exit 1; }
  printf '%s\n' "$KORANT_ALAN_ADI" > "$ETC/alan-adi"; fi
ALAN=$(cat "$ETC/alan-adi" 2>/dev/null || true)
SUNUCU_ADI=${ALAN:-_}

# --- 1. Paketler -------------------------------------------------------------------------------------------------------
log "apt güncelleme ve temel paketler"
apt-get update -q
apt-get -y -q -o Dpkg::Options::=--force-confold upgrade
apt-get -y -q install ca-certificates curl gnupg openssl rsync unattended-upgrades fail2ban python3-systemd \
  "postgresql-$PG_SURUM" postgresql-client nginx certbot python3-certbot-nginx iptables iptables-persistent netfilter-persistent \
  tzdata iproute2 jq

# Otomatik güvenlik güncellemeleri
yaz /etc/apt/apt.conf.d/20auto-upgrades 644 root:root <<'EOF' || true
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF

# Saat dilimi (timedatectl systemd ister; doğrudan bağlantı her ortamda çalışır)
if [ "$(readlink -f /etc/localtime)" != /usr/share/zoneinfo/Europe/Istanbul ]; then
  ln -sf /usr/share/zoneinfo/Europe/Istanbul /etc/localtime; echo Europe/Istanbul > /etc/timezone; log "saat dilimi: Europe/Istanbul"; fi

# fail2ban: sshd (Ubuntu 24.04'te günlükler journald'da → backend=systemd)
if yaz /etc/fail2ban/jail.d/korant-sshd.local 644 root:root <<'EOF'
[sshd]
enabled = true
backend = systemd
maxretry = 5
findtime = 10m
bantime = 1h
EOF
then sc restart fail2ban || true; fi
sc enable --now fail2ban || true

# --- 2. Swap (yoksa 2 GB) ----------------------------------------------------------------------------------------------
if [ -z "$(swapon --noheadings 2>/dev/null)" ] && ! grep -q '^/swapfile ' /etc/fstab; then
  if systemd-detect-virt --container -q 2>/dev/null; then log "konteyner: swap atlandı"
  else log "2 GB swap oluşturuluyor"; fallocate -l 2G /swapfile; chmod 600 /swapfile; mkswap /swapfile; swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi
fi
yaz /etc/sysctl.d/90-korant.conf 644 root:root <<'EOF' && { sysctl --system >/dev/null 2>&1 || log "sysctl uygulanamadı"; }
vm.swappiness = 10
net.core.somaxconn = 4096
EOF

# --- 3. Node.js 22 LTS (NodeSource) ------------------------------------------------------------------------------------
if [ "${KORANT_NODE_KUR:-1}" = 1 ]; then
  MIMARI=$(dpkg --print-architecture)
  install -d -m 755 /etc/apt/keyrings
  if [ ! -s /etc/apt/keyrings/nodesource.gpg ]; then
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --batch --yes --dearmor -o /etc/apt/keyrings/nodesource.gpg; fi
  yaz /etc/apt/sources.list.d/nodesource.list 644 root:root <<EOF || true
deb [arch=$MIMARI signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_$NODE_ANA.x nodistro main
EOF
  # Sürüm sabitleme: yalnız NodeSource'un $NODE_ANA.x sürümleri; Ubuntu'nun nodejs paketi asla seçilmez.
  yaz /etc/apt/preferences.d/nodejs 644 root:root <<EOF || true
Package: nodejs
Pin: version $NODE_ANA.*
Pin-Priority: 1001

Package: nodejs
Pin: release o=Ubuntu
Pin-Priority: -1
EOF
  apt-get update -q; apt-get -y -q install nodejs
  log "node $(node -v) / npm $(npm -v)"
else log "KORANT_NODE_KUR=0 — Node kurulumu atlandı (yalnız sınama)"; fi

# --- 4. Kullanıcı ve dizinler ------------------------------------------------------------------------------------------
id korant >/dev/null 2>&1 || { useradd --system --home-dir "$VERI" --no-create-home --shell /usr/sbin/nologin korant; log "kullanıcı: korant"; }
install -d -m 750 -o root -g korant "$APP"         # uygulama: root yazar, korant yalnız okur (dagit.sh izinleri ayarlar)
install -d -m 750 -o korant -g korant "$VERI"
install -d -m 700 -o root -g root "$YEDEK"
install -d -m 755 -o root -g root "$BAKIM"

# --- 5. PostgreSQL 16: yalnız localhost, rol+veritabanı korant ---------------------------------------------------------
PGCONF=/etc/postgresql/$PG_SURUM/main
yaz "$PGCONF/conf.d/korant.conf" 644 postgres:postgres <<'EOF' && PG_YENI=1 || PG_YENI=0
listen_addresses = 'localhost'
password_encryption = 'scram-sha-256'
EOF
if [ "$SYSTEMD" = 1 ]; then systemctl enable --now "postgresql@$PG_SURUM-main" >/dev/null 2>&1 || systemctl enable --now postgresql
  [ "$PG_YENI" = 1 ] && systemctl restart "postgresql@$PG_SURUM-main"
else pg_ctlcluster "$PG_SURUM" main status >/dev/null 2>&1 || pg_ctlcluster "$PG_SURUM" main start
  [ "$PG_YENI" = 1 ] && pg_ctlcluster "$PG_SURUM" main restart; fi
for _ in $(seq 1 30); do runuser -u postgres -- pg_isready -q && break; sleep 1; done

psql_pg() { runuser -u postgres -- psql -X -q -v ON_ERROR_STOP=1 "$@"; }
# Mevcut şifre korunur (env dosyasından okunur); yoksa yeni üretilir. hex → URL'de kaçış gerekmez.
SIFRE=""
if [ -f "$ENVF" ]; then SIFRE=$(sed -n 's#^DATABASE_URL=postgres://korant:\([0-9a-f]*\)@.*#\1#p' "$ENVF" | head -n1); fi
if [ -z "$SIFRE" ]; then SIFRE=$(openssl rand -hex 24); log "yeni veritabanı şifresi üretildi (dosyaya yazılır, gösterilmez)"; fi
if [ "$(psql_pg -tAc "SELECT 1 FROM pg_roles WHERE rolname='korant'")" != 1 ]; then psql_pg -c "CREATE ROLE korant LOGIN"; log "rol: korant"; fi
if [ "$(psql_pg -tAc "SELECT 1 FROM pg_database WHERE datname='korant'")" != 1 ]; then runuser -u postgres -- createdb -O korant korant; log "veritabanı: korant"; fi
# Şifre yalnız geçerli değilse ayarlanır (her ALTER yeni tuz üretir; tekrar çalıştırmada değişiklik olmasın)
if ! PGPASSWORD=$SIFRE psql -X -q -h 127.0.0.1 -U korant -d korant -tAc 'SELECT 1' >/dev/null 2>&1; then
  printf "ALTER ROLE korant WITH LOGIN PASSWORD '%s';\n" "$SIFRE" | psql_pg -f - >/dev/null   # stdin: şifre ps/loga düşmez
  log "veritabanı şifresi ayarlandı"; fi

# --- 6. Ortam dosyası --------------------------------------------------------------------------------------------------
yaz "$ENVF" 600 korant:korant <<EOF || true
# Korant sunucu ortamı — hazirla.sh üretir. GİZLİDİR: paylaşmayın, depoya koymayın.
PORT=8080
DATABASE_URL=postgres://korant:$SIFRE@127.0.0.1:5432/korant
DD_PROXY=1
DD_API_RPS=25
DD_API_BURST=80
NODE_ENV=production
EOF
unset SIFRE

# --- 7. systemd: korant.service (oyun dosyaları gelene dek başlamaz) ---------------------------------------------------
yaz /etc/systemd/system/korant.service 644 root:root <<EOF && BIRIM_YENI=1 || BIRIM_YENI=0
[Unit]
Description=Korant Online oyun sunucusu
After=network-online.target postgresql.service postgresql@$PG_SURUM-main.service
Wants=network-online.target postgresql.service
# Oyun dosyaları (dagit.sh) gelmeden başlatılmaz
ConditionPathExists=$APP/sunucu/sunucu.mjs

[Service]
Type=simple
User=korant
Group=korant
WorkingDirectory=$APP/sunucu
EnvironmentFile=$ENVF
# DATABASE_URL silinirse dosya deposu yazılabilir bir yere düşsün
Environment=DD_FILE=$VERI/dunya.json
ExecStart=/usr/bin/node sunucu.mjs
Restart=on-failure
RestartSec=3
TimeoutStopSec=20
LimitNOFILE=65536
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$VERI
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
RestrictNamespaces=true
LockPersonality=true
CapabilityBoundingSet=
UMask=0027

[Install]
WantedBy=multi-user.target
EOF
[ "$BIRIM_YENI" = 1 ] && sc daemon-reload
sc enable korant.service >/dev/null 2>&1 || true

# --- 8. Günlük yedek ---------------------------------------------------------------------------------------------------
yaz /usr/local/bin/korant-yedekle 755 root:root <<'EOF' || true
#!/usr/bin/env bash
# PostgreSQL 'korant' veritabanının günlük yedeği (pg_dump -Fc); 7 günden eski yedekler silinir.
set -euo pipefail
umask 077
HEDEF=/var/backups/korant
D="$HEDEF/korant-$(date +%Y%m%d-%H%M%S).dump"
runuser -u postgres -- pg_dump -Fc korant > "$D.tmp"
mv "$D.tmp" "$D"
find "$HEDEF" -maxdepth 1 -name 'korant-*.dump' -mtime +7 -delete
echo "yedek: $D ($(du -h "$D" | cut -f1))"
EOF
if yaz /etc/systemd/system/korant-yedek.service 644 root:root <<'EOF'; then BIRIM_YENI=1; fi
[Unit]
Description=Korant veritabanı yedeği
After=postgresql.service

[Service]
Type=oneshot
ExecStart=/usr/local/bin/korant-yedekle
EOF
if yaz /etc/systemd/system/korant-yedek.timer 644 root:root <<'EOF'; then BIRIM_YENI=1; fi
[Unit]
Description=Korant günlük veritabanı yedeği

[Timer]
OnCalendar=*-*-* 04:30:00
Persistent=true
RandomizedDelaySec=10m

[Install]
WantedBy=timers.target
EOF
[ "$BIRIM_YENI" = 1 ] && sc daemon-reload
sc enable --now korant-yedek.timer >/dev/null 2>&1 || true

# --- 9. Durum komutu ---------------------------------------------------------------------------------------------------
yaz /usr/local/bin/korant-durum 755 root:root <<'EOF' || true
#!/usr/bin/env bash
# Korant sunucusunun tek ekranlık durumu.
b() { printf '\n== %s ==\n' "$1"; }
d() { systemctl is-active "$1" 2>/dev/null || echo "?"; }
b "Hazırlık";  if grep -q 'hazırlık tamam' /var/log/korant-hazirla.log 2>/dev/null; then grep 'hazırlık tamam' /var/log/korant-hazirla.log | tail -n1; else echo "hazırlık BİTMEDİ ya da hata verdi: sudo tail -n 50 /var/log/korant-hazirla.log"; fi
b "Sürümler"; echo "node: $(node -v 2>/dev/null || echo yok)  ·  postgres: $(psql --version 2>/dev/null | awk '{print $3}')  ·  nginx: $(nginx -v 2>&1 | cut -d/ -f2)"
b "Servisler"; for s in korant postgresql nginx fail2ban korant-yedek.timer unattended-upgrades; do printf '%-22s %s\n' "$s" "$(d "$s")"; done
[ -f /opt/korant/sunucu/sunucu.mjs ] || echo "(oyun dosyaları henüz yok: korant servisi bilerek başlamıyor — dagit.sh)"
b "Sağlık"; printf 'nginx :80  → HTTP %s\n' "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/ || true)"
printf 'uygulama :8080 /api/me → HTTP %s (401 = çalışıyor)\n' "$(curl -s -X POST -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/api/me || true)"
b "Disk"; df -h / | tail -n1
b "Bellek"; free -h | sed -n '1,3p'
b "Dinlenen portlar"; ss -ltnH 2>/dev/null | awk '{print $4}' | sort -u | tr '\n' ' '; echo
b "Güvenlik duvarı (INPUT)"; iptables -S INPUT 2>/dev/null | grep -E 'dport (22|80|443)|REJECT' || echo "okunamadı (sudo ile çalıştırın)"
b "Son yedek"; Y=$(find /var/backups/korant -maxdepth 1 -name 'korant-*.dump' -printf '%T@ %p\n' 2>/dev/null | sort -rn | head -n1 | cut -d' ' -f2-); echo "${Y:-yok (ya da okuma izni yok: sudo korant-durum)}"
EOF

# --- 10. nginx: ters vekil 80 → 127.0.0.1:8080 -------------------------------------------------------------------------
yaz "$BAKIM/bakimda.html" 644 root:root <<'EOF' || true
<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Korant Online — bakımda</title><style>body{font-family:system-ui,sans-serif;background:#16130f;color:#eadfc8;display:grid;place-items:center;min-height:100vh;margin:0}main{text-align:center;padding:2rem}</style></head>
<body><main><h1>Korant Online</h1><p>Sunucu şu an bakımda. Lütfen birkaç dakika sonra yeniden deneyin.</p></main></body></html>
EOF
NGINX_DEGISTI=0
# IPv6 çekirdekte kapalıysa [::]:80 dinlemesi nginx'i düşürür
V6=""; [ -s /proc/net/if_inet6 ] && V6="listen [::]:80 default_server;"
if [ -f "$SITE" ] && grep -q 'managed by Certbot' "$SITE"; then
  log "UYARI: $SITE certbot tarafından düzenlenmiş — üzerine yazılmadı (HTTPS ayarı korunur)"
else
if yaz "$SITE" 644 root:root <<EOF; then NGINX_DEGISTI=1; fi
# Korant Online — hazirla.sh üretir. Elle değiştirmeyin (yeniden çalıştırınca ezilir; certbot düzenledikten sonra ezilmez).
limit_req_zone \$binary_remote_addr zone=korant_api:10m rate=30r/s;
limit_req_zone \$binary_remote_addr zone=korant_statik:10m rate=100r/s;
limit_conn_zone \$binary_remote_addr zone=korant_baglanti:10m;
map \$http_upgrade \$korant_baglanti_basligi { default upgrade; '' close; }
# Uygulama Cache-Control vermediyse (ör. hata yanıtı) kısa önbellek; verdiyse onunki geçerli
map \$upstream_http_cache_control \$korant_onbellek { '' "public, max-age=300"; default ''; }
upstream korant_uygulama { server 127.0.0.1:8080; keepalive 32; }

server {
    listen 80 default_server;
    $V6
    server_name $SUNUCU_ADI;
    server_tokens off;

    # Uygulama 64 KB üstü gövdeyi 413 ile reddeder (sunucu.mjs BODY_MAX); vekil biraz payla daha önce keser
    client_max_body_size 128k;
    client_body_timeout 15s;
    client_header_timeout 15s;
    keepalive_timeout 30s;
    limit_conn korant_baglanti 60;
    limit_req_status 429;
    limit_conn_status 429;

    # Uygulama metinleri kendisi br/gzip sıkıştırır; nginx yalnız sıkıştırılmamış yanıtları gzip'ler
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/javascript image/svg+xml model/gltf+json;

    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    # Uygulama (DD_PROXY=1) X-Forwarded-For'un EN SAĞDAKİ kaydını okur; istemcinin yazdığına güvenmemek için yalnız gerçek adres
    proxy_set_header X-Forwarded-For \$remote_addr;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-Proto \$scheme;
    # Gelecekteki WebSocket için
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection \$korant_baglanti_basligi;
    proxy_connect_timeout 5s;
    proxy_read_timeout 60s;
    proxy_intercept_errors off;

    location /api/ {
        limit_req zone=korant_api burst=100 nodelay;
        proxy_pass http://korant_uygulama;
        error_page 502 503 504 =503 @api_bakim;
        error_page 429 @api_hizli;
    }
    location / {
        limit_req zone=korant_statik burst=300 nodelay;
        proxy_pass http://korant_uygulama;
        add_header Cache-Control \$korant_onbellek always;
        error_page 502 503 504 =503 @bakim;
    }
    location @api_bakim {
        default_type application/json;
        add_header Cache-Control no-store always;
        add_header Retry-After 30 always;
        return 503 '{"ok":false,"code":"maintenance"}';
    }
    # Uygulamanın kendi 429 yanıtıyla aynı biçim (istemci JSON bekler)
    location @api_hizli {
        default_type application/json;
        add_header Cache-Control no-store always;
        add_header Retry-After 1 always;
        return 429 '{"ok":false,"code":"rate","message":"Çok hızlı istek. Biraz yavaşla."}';
    }
    location @bakim {
        root $BAKIM;
        add_header Cache-Control no-store always;
        add_header Retry-After 30 always;
        try_files /bakimda.html =503;
    }
    location = /bakimda.html { internal; root $BAKIM; }
}
EOF
fi
ln -sfn "$SITE" /etc/nginx/sites-enabled/korant
if [ -e /etc/nginx/sites-enabled/default ]; then rm -f /etc/nginx/sites-enabled/default; NGINX_DEGISTI=1; fi
nginx -t
sc enable nginx >/dev/null 2>&1 || true
if [ "$NGINX_DEGISTI" = 1 ]; then sc reload-or-restart nginx; else sc start nginx; fi

# --- 11. iptables: 80/443'ü aç -----------------------------------------------------------------------------------------
# OCI'nin Ubuntu imajı ufw değil doğrudan iptables kuralları (/etc/iptables/rules.v4, netfilter-persistent) kullanır ve
# INPUT zincirinin sonunda "REJECT --reject-with icmp-host-prohibited" vardır. ufw'yi açmak bu kurallarla çakışır ve
# OCI'nin iSCSI/metadata (169.254.0.0/16) kurallarını bozabilir (Oracle da ufw'yi önermez). Bu yüzden kurallar
# REJECT'ten ÖNCE eklenir ve netfilter-persistent ile kalıcı yapılır.
IPT_DEGISTI=0
for p in 80 443; do
  if ! iptables -C INPUT -p tcp -m state --state NEW -m tcp --dport "$p" -j ACCEPT 2>/dev/null; then
    SIRA=$(iptables -L INPUT --line-numbers -n | awk '$2=="REJECT"{print $1; exit}')
    if [ -n "$SIRA" ]; then iptables -I INPUT "$SIRA" -p tcp -m state --state NEW -m tcp --dport "$p" -j ACCEPT
    else iptables -A INPUT -p tcp -m state --state NEW -m tcp --dport "$p" -j ACCEPT; fi
    IPT_DEGISTI=1; log "iptables: $p/tcp açıldı"
  fi
done
if [ "$IPT_DEGISTI" = 1 ]; then netfilter-persistent save; fi

# --- 12. Bitiş ---------------------------------------------------------------------------------------------------------
log "certbot kurulu; sertifika ALINMADI (KURULUM.md: sudo certbot --nginx -d ALAN_ADI)"
log "oyun dosyaları yok — korant.service etkin ama başlamıyor (dagit.sh ile aktarılacak)"
log "hazırlık tamam (node: $(node -v 2>/dev/null || echo yok), alan adı: ${ALAN:-yok})"
