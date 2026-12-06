# Beceri Kaydı — Fable (V5-FABLE)

Tarih: 2026-12-04 · Başlangıç SHA `799231e2ca955db5a6791d0089114dfa689a3142`

## Karar
**Yeni beceri eklenmedi (0/5).** Depoda `.claude/` beceri dizini yok; oturumun yerleşik becerileri ve depo içi araçlar B2–B6 için yeterli.
Mevcut hiçbir beceri silinmedi/değiştirilmedi. Beceri talimatı PROTOKOL.md veya ürün kararıyla çelişirse protokol geçerlidir.

## Kullanılacak mevcut beceriler (yalnız ilgili görevde)
| Beceri | Kaynak | Faz | Somut iş |
|---|---|---|---|
| `code-review` | oturum yerleşik | B2, B6 | Birleşik aday diff'inde doğruluk denetimi |
| `run` | oturum yerleşik | B3, B5 | Oyunu gerçek Chromium'da çalıştırıp ekran doğrulama |
| `anthropic-skills:artifact-emulator` | oturum yerleşik (Anthropic) | B5, B6 | Özel Yapıt'ın gerçek görüntüleyicide denetimi |
| `dataviz` | oturum yerleşik | B6 | Yalnız kapanış matrisi/performans grafiği gerekirse |

## Depo içi araçlar (beceri değil; ana iş bunlarla yürür)
`test/calistir.sh`, `test/bekci.mjs`, `test/denge/*`, `test/pve/koz_olc.mjs`, `tools/paket/paketle.mjs`, `tools/yapit/*`,
Opus `docs/B_KOORDINASYON_ROL/opus/arac/*`, Codex B3 koşucusu (`team-b/b3-test-hazirlik`).

## Ortam doğrulaması (ilk oturum)
- Node `v22.23.5`, Python `3.13`, PostgreSQL `16` (küme kurulu), Playwright `1.63.0` + önkurulu Chromium, 4 vCPU / 15 GB.
- Yazma dalı: `claude/korant-online-v51-delivery-ix3sco` (oturumun izinli tek dalı).
- Drive: vekil başlangıçta `403` verdi; `drive.google.com` + `drive.usercontent.google.com` izniyle kişisel ortam kuruldu.
  İndirilen ve SHA-256'sı kayıtla **eşleşen** paketler: V13 `0f862584…390ab1` (26.956.749), V14 `6e119f0f…00afd7` (10.915.066),
  108 P35 `f14c9326…76c157` (28.147.352).
- Gizli holdout tohumları bu oturumda **yok**; ayrım sağlanamadığı sürece bağımsız holdout kapısı `BLOCKED`.

## Ortam doğrulaması (Batu, 06.12.2026, dal team-b/batu-devam)
Taban `4aa1993d30dbdf68185f1d814609cbcabba74e9a`. Yukarıdaki "ilk oturum" kaydı tarihseldir; aşağıdaki değerler bu oturumda gerçekten ölçüldü.

| Bileşen | Sürüm / yol | Durum |
|---|---|---|
| Node / npm | `v22.23.5` / `10.9.9` | önkurulu |
| Python | `3.13.18` (`/usr/local/bin/python3`) | önkurulu (≥3.11) |
| scipy | `1.18.1` | **bu oturumda kuruldu**: `pip install scipy` (sistem Python, kök kullanıcı) |
| numpy / Pillow | `2.5.3` / `13.0.0` | önkurulu |
| PostgreSQL / psql | `16.15` (`/usr/lib/postgresql/16/bin`) | `bash test/sunucu/pg-hazirla.sh` ile küme `/tmp/korant-pg`, port `55432` başlatıldı; `select 1` ve `pg` istemcisi bağlandı |
| pg (Node) | `8.13.1` | `cd sunucu && npm ci` (lock değişmedi) |
| Playwright | `1.63.0` (global, `/opt/node22/lib/node_modules/playwright` → `/opt/node-tools/...`) | önkurulu; `playwright install` çalıştırılmadı |
| Chromium | `158.0.8127.88`, `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` | önkurulu, başsız açıldı |
| esbuild / acorn / acorn-walk | `0.28.2` / `8.19.0` / `8.3.5`, `/opt/korant-tools/node_modules` | **bu oturumda kuruldu**: `cd /opt/korant-tools && npm init -y && npm install esbuild@0.28.2 acorn acorn-walk` (depo dışı; sürüm `tools/paket/durum.json` ile aynı) |
| FFmpeg / ffprobe | `6.1.1` | önkurulu |

- `/opt/npm-tools/node_modules` bu ortamda var ama Claude Code yedek kopyasıdır; **esbuild ve playwright içermez**. Koşucuların varsayılan `NODE_PATH=/opt/npm-tools/node_modules` değeri bu yüzden çalışmaz; açıkça `NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global` verilmelidir.
- Lock durumu: izlenen `sunucu/package-lock.json` ve `test/css/package-lock.json` değişmedi. `test/css` (postcss) `calistir.sh` tarafından kullanılmadığı ve `test/css/node_modules` `.gitignore`'da olmadığı için kurulmadı.
- Doğrulananlar: `tools/p35/cek.js` (8765, `z_sancak.json`, `bag`, 880×406) PNG üretti, görsel açılıp Çanta ekranı doğru görüldü; `tools/paket/paketle.mjs` depo DIŞI geçici kopyada RC=0, ardından `paket_taze.mjs` RC=0; `tools/p35/b3_cek.js` taze geçici pakette tek ekran (`YALNIZ=Yemin_Pazari_HUD`) JPEG + denetim üretti, ERR 0. Python koşucuları (`test/denge/*.py`, `tools/p35/b3_cift.py`) sözdizimi derlemesi geçti. `bash test/calistir.sh` tam koşusu bu adımda YAPILMADI.
- Depodaki paket şu an BAYAT (`paket_taze.mjs` RC=1, kaynak karması `5d581fa2c119` ≠ `7538d011867a`); `index.html`/`pk-*` eski tur 2 çıktısıdır.
- Drive: **BLOCKED.** Bu oturumun Google Drive bağlayıcısı klasörü (`1rdDL9r5onSRxB6teSUEdMGm9BOs4B86Y`) görmüyor (`get_file_metadata`: "Requested entity was not found."; `parentId`/`ancestors`/tam ad aramaları boş). Doğrudan `curl` vekilde `CONNECT tunnel failed, response 403` verdi (drive.google.com izinli değil). P35 ZIP, V13/V14 bu oturumda indirilmedi, SHA doğrulanmadı; yukarıdaki eski SHA kayıtları bu oturumda yeniden kanıtlanmadı.
- Süre: yapay 115 sn / 180 sn tavanı yoktur; `test/bekci.mjs` durgunluk bekçisi (`BEKCI_DURGUN`, varsayılan 120 sn ilerlemesizlik) + deterministik checkpoint geçerlidir.
- Devir manifesti: `docs/B_KOORDINASYON/kanit_fable/b3/DEVIR_MANIFEST_SHA256.csv` (130 dosya, 16.366.740 bayt, 108 JPG + 22 diğer; 130/130 blob `4aa1993` ile `git hash-object` eşit).
