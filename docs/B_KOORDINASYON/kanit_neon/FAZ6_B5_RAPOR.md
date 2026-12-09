# Faz 6 — B5 son doğrulama + ses + yapıt paritesi

- **Tarih:** 08.12.2026 · **Ürün kaynağı:** `oyun-son` ağacı `5367f2cfd4ef8b0fe1b1d00e9c0bf8f49b70f2eb` (= `a5cd693`; sonrasında yalnız belge/araç) · **Yürüten:** Claude Opus 5.5 — geliştirici doğrulaması, `independent_acceptance:false`

## 1. Tam koşu `bash test/calistir.sh tarayici` — **TÜMÜ GEÇTİ, RC=0** (57 kapı)
Sözdizimi 249, importlar, dosya sınırı 498/511 + başvurular, paket tazeliği; V22–V36/V11 kabul (10); P35 274; R5 40; 19 birim (b2_ekonomi_koruma, cevrimici_odul, kitsecici, ses_denetim, v51_ses, v51_yaratik…); B2 Köz H1 sözleşmeleri; B2 Meydan kabul altyapısı; içerik 6 + EN kaynak; replay V11/V19/V82/V90 + git canlı v11; sunucu otorite 4; güvenlik (PG16 dahil); sunucu + PostgreSQL; tarayıcı: CSSOM eşdeğerliği, duman sancak/ocak, ses+yaratık sancak/ocak, kayıt kurtarma/göç/sekme (F-001/F-021), sunucu kipi, ses grafiği (9), ses döngüsü.
- **Atlanan (isteğe bağlı):** `replay_uyum v19` git commit adımı — geçmişte o commit yok; zorunlu V19 replay kaydı ayrıca GEÇTİ.
- Kanıt: [`b5/calistir_ozet.txt`](./b5/calistir_ozet.txt), [`b5/calistir_atlanan.txt`](./b5/calistir_atlanan.txt).

## 2. Ses — `bash test/ses/yeniden_uret.sh --testler` — **ŞERHLİ**
- `ses_baglanti` adımı GEÇTİ (müzik 18, amb 22, sfx 48, npc 36; hedefsiz eşleme 0). Bağlantısız 4 ayak sesi sfx'i ve V51 müziği olmayan 3 kip (feud/duel/pk) bilgi çıktısıdır; ürün kararı Fable'ındır.
- `ses_manifest.py` adımı **BLOCKED**: betik, Neon'un yerel VM dizinlerini (`/home/claude/korant_work/ses/*/LICENSE_MANIFEST.json`, `/home/claude/korant_src/TUM/GIRDILER`) girdi olarak ister; bunlar git'te yok. `docs/fable/ses/SES_MANIFEST.json` değişmedi (yanlış/eksik manifest yazılmadı).
- Ses davranış testleri B5 tam koşusunda GEÇTİ (ses_denetim, v51_ses, v51_yaratik, ses grafiği, ses döngüsü, ses+yaratık iki halk).
- Kanıt: [`b5/ses_yeniden_uret_bas.txt`](./b5/ses_yeniden_uret_bas.txt).

## 3. Tur 17
Faz 2 kapanışında aynı ürün ağacında (`5367f2c`) 12/12 koşu, JS hatası 0 ([`b3/faz2/tur17_sonuc.json`](./b3/faz2/tur17_sonuc.json)). Ürün kaynağı değişmediği için kör tekrar yapılmadı.

## 4. Son yapıt paritesi
- `uret.mjs` → 511 dosya; `kaynak_sha256` ilk erken yapıtla **birebir** (`1514df24…aff932`). Yalnız derleme kimliği değişti: erken paket kirli ağaçtan (`a00c7c4+değişik`), son paket temiz `a5cd693`'ten → `manifest_sha256 750e5024faa0db14c2690d98de46655eb365dbeb11e018fa775894cfa60e9039`.
- `dogrula.mjs --tarayici`: statik GEÇTİ, tarayıcı **7/7** (konsol/JS/CSP/ağ hatası 0; PvE + Meydan her koşuda).
- Paket `python3 -I tools/yapit/zipla.py` → 6 ZIP, 511 dosya, en büyüğü 27.998.618 B; [`yapit/SHA256SUMS.txt`](./yapit/SHA256SUMS.txt) güncellendi. Canlı Artifact yayını K1 gereği BLOCKED (bkz. `yapit/ERKEN_YAPIT_SERHLI_RAPOR.md`).

## 5. Yeni aday `72eb36e` (Opus + GPT birleşimi, KIT_URUN=1) — 09.12.2026
- `bash test/calistir.sh tarayici`: **TÜMÜ GEÇTİ, RC=0** (57 kapı; PG16 dahil; yalnız isteğe bağlı `replay_uyum v19` git adımı atlandı). [`b5/calistir_ozet_72eb36e.txt`](./b5/calistir_ozet_72eb36e.txt)
- Yapıt: 511 dosya, statik GEÇTİ, tarayıcı **7/7**, `manifest_sha256 deeae02851bd943dfaead197e8d85918d860efe2dd2d2eda8a3b424f94b020e7`; 6 ZIP (en büyüğü 27.998.621 B), [`yapit/SHA256SUMS.txt`](./yapit/SHA256SUMS.txt) güncellendi. Canlı yayın K1 gereği BLOCKED.
