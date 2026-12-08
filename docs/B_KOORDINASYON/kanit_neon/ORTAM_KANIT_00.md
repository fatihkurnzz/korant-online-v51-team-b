# Ortam, Manifest ve Başlangıç Kaynak Kanıtı (Faz 0)

- **Tarih (UTC):** 2026-12-08T13:34Z
- **Makine / Çekirdek:** `Linux devbox 6.18.65 #1-DevBox SMP PREEMPT_DYNAMIC x86_64`, `2 vCPU`, `7.8 GiB RAM`, `8.0 GiB Swap`, `83 GiB` boş disk (`/`)
- **Kullanıcı:** `uid=1001(antigravity)` (root olarak PostgreSQL çalıştırılmaz)

## 1. Devir ZIP Manifest Doğrulaması
- Paket: `/home/antigravity/KORANT_V51_NEON_ANTIGRAVITY_NIHAI_DEVIR.zip`
- Komut: `(cd /home/antigravity/korant-devir && sha256sum -c SHA256SUMS.txt)` → **12/12 OK** (`RC=0`)
- Ham çıktı: `/home/antigravity/korant-kanit/00_manifest_dogrulama.txt`

## 2. Git Uzak Kaynak Pin Doğrulaması (`team-b/batu-devam`)
- `shallow`: `false` (arşiv commit `b1ef931c6a2a5205c40c0eefb364db82f78a5a57` ve tree `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` mevcut)
- `origin/team-b/batu-devam`: `44a0c7a2864f5ff6cbcc130ce9edace9c77abe32` (eşleşti)
- `origin/team-b/integration`: `ad3f9d38763ba79ad2247c7a6258ea97f4d893be` (eşleşti)
- `origin/team-b/gpt-koz-rev04`: `f318e7e1593d8f2fc0460932d98b6efbfc23beaa` (eşleşti)
- `origin/claude/opus-55-developer-prep-5qkdws`: `b2d087617ea76a51383a49e160f6f19dd9bdeff7` (eşleşti; `T1 in_progress`)

## 3. Kurulan ve Doğrulanan Araç Zinciri
- **PostgreSQL 16:** `16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)` (`/usr/lib/postgresql/16/bin/{psql,postgres,pg_ctl,pg_config}`)
  - `bash test/sunucu/pg-hazirla.sh` → `postgres://korant@127.0.0.1:55432/korant_test`, `SELECT version(), current_user, current_database()` **PASS**
- **FFmpeg / FFprobe:** `6.1.1-3ubuntu5` (`/usr/bin/ffmpeg`, `/usr/bin/ffprobe`)
- **Node.js / npm:** `v22.23.5` / `12.2.2`
- **Python:** `3.12.16` (`PIL: True`, `playwright: True`)
- **İzole Node araçları (`/home/antigravity/korant-tools`, `NODE_PATH=/home/antigravity/korant-tools/node_modules`):**
  - `playwright@1.65.2` (headless `Chromium 159.0.8154.6` launch **PASS**, `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright`)
  - `esbuild@0.28.2`
  - `acorn@8.19.0`
  - `acorn-walk@8.3.5`
  - `postcss@8.5.34`
- **Sunucu bağımlılıkları:** `sunucu/node_modules` (`npm ci`, `pg@8.13.1`)
- **Kalıcı ortam betiği:** `/home/antigravity/env-setup.sh` art arda 2 kez çalıştırıldı (**2/2 RC=0**)

## 4. Taban Statik Denetimler (`44a0c7a2`)
- `node test/statik/paket_taze.mjs oyun-son`: `gecti: true`, `girdi: 295`, `kaynak_karmasi: "f17df03bef81d9ad"`, `hata: []` (`RC=0`)
- `node test/statik/dosya_siniri.mjs oyun-son`: `gecti: true`, `yayin_dosya: 501`, `sinir: 511`, `hata: []` (`RC=0`)
- Ham doğrulama günlüğü: `/home/antigravity/korant-kanit/00_ortam_dogrulama.txt`
