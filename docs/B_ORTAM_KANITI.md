# Korant Online V51 — B0 Ortam Kanıtı

**Tarih:** 2026-12-03 (UTC)  
**Yürütücü / Model:** Antigravity Remote Agents — Neon Medium (kullanıcı onaylı)  
**Yetkili Başlangıç:** Motor 91 / `3a070cd` (`v51-kapanis-2026-12-02`)  
**Plan Belgesi:** `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.md`  
**Plan SHA-256:** `d40a80c914c0c806a5a4959f4faf88a18e4623a4f2dc9f4ecae592c9905148fd`

---

## 1. Donanım, Disk ve Araç Sürümleri

- **İşletim Sistemi:** Linux (Ubuntu 24.04 bulut VM, root dışı `antigravity` kullanıcısı, `sudo apt-get` yetkisi mevcut)
- **CPU / RAM:** `2` vCPU (`nproc = 2`), `7.8 GiB` RAM (`6.7 GiB` kullanılabilir), `8.0 GiB` Swap
- **Disk:** `98G` toplam, `85G` boş alan (`/home/antigravity`)
- **Tek Komut Süre Tavanı (gerçek ölçüm):** ~600 saniye (10 dakika). `bash test/calistir.sh tarayici` tek seferde 40 kontrolü geçtikten sonra 600 sn civarında `exit -1` ile kesildi; kalan 7 tarayıcı testi ayrı turda tamamlandı. Uzun işler (tam tarayıcı regresyonu, R28/R29 200 tohumlu koşular) checkpoint'li / parçalı çalıştırılmalıdır.
- **Araç Sürümleri:**
  - `Python 3.12.16`
  - `Node v22.23.5`, `npm 12.2.2`
  - `git 2.56.1`
  - `unzip`, `google-chrome`, `playwright` (Chromium `159.0.8154.6`, `/home/antigravity/b0_tools/node_modules`)
  - `ffmpeg 6.1.1-3ubuntu5` (B0 sırasında `apt-get` ile kuruldu)
  - `postgresql` / `psql` (B0 sırasında `apt-get` ile kuruldu; `Sunucu + PostgreSQL (7 test)` gerçek koşuda GEÇTİ)

## 2. GitHub Depo Erişimi, Gizlilik Kararı ve Yazma Doğrulaması

- **Kullanıcı Kararı (2026-12-03):** Her iki GitHub deposunun (`fatihkurnzz/korant-v51-transfer` ve `fatihkurnzz/korant-online-v51-team-b`) herkese açık (`isPrivate: false`) kalması kullanıcı tarafından açıkça onaylandı; B-03 özel depo zorunluluğu bu iki depo için kaldırıldı.
- **Aktarım Deposu (`fatihkurnzz/korant-v51-transfer`):** Okuma/indirme çalışıyor (`v51-transfer` Release üzerinden 22/22 dosya indirildi).
- **B Ekibi Deposu (`fatihkurnzz/korant-online-v51-team-b`):**
  - GitHub aktarımı tamamlandı (`36` aktarım dalı + test dalı, `205+` commit, `isPrivate: false`).
  - **Neon Yazma Doğrulaması (KAPATILDI):** Önceki `HTTP 403` engeli giderildi. `v51-kapanis-2026-12-02` etiketi `3a070cd4a05a554b57648dc18035d46169951b74` üzerine oluşturularak `origin`'e push edildi ve `team-b/integration` dalı doğrudan güncellenebilir durumda.
  - **Codex Yazma Doğrulaması (KAPATILDI):** `team-b/codex-connection-test` dalında `4e419be3cd5e3f49f8ab28472963936d85e3cd82` (`chore: test Codex GitHub connection`) commit'i ile fiilen doğrulandı.
- **A Ekibi İzolasyonu:** A ekibi deposuna, Fable oturumuna veya eski Yapıta hiçbir erişim veya yazma yapılmadı.

## 3. Depo, Dosya Boyutu ve Yapıt Derlemesi Ölçümleri (`3a070cd`)

- **Çalışma Ağacı + `.git` Toplamı:** `470 MB`
- **En Büyük 5 Tekil Dosya:**
  1. `oyun-son/js/esya2.js` — `4.627.831` bayt (4,41 MiB)
  2. `oyun-son/models/characters/paket.json` — `4.370.026` bayt (4,17 MiB)
  3. `oyun-son/js/gorsel-png.js` — `4.357.812` bayt (4,16 MiB)
  4. `oyun-son/js/savas-arka-png.js` — `4.092.116` bayt (3,90 MiB)
  5. `oyun-son/models/test/Xbot.glb.js` — `3.906.858` bayt (3,73 MiB)
- **100 MB Üstü Dosya:** `0` (Git LFS gerekmiyor).
- **Yapıt Derlemesi Pilotu (`node tools/yapit/uret.mjs oyun-son /home/antigravity/b0_pilot_out/yapit_pilot`):**
  - Kaynak dosyası: `445` (yayın kümesi, `sw.js` hariç 444 kopya + 11 köprü + ortam.js + manifest + kimlik = **458 dosya**)
  - Toplam boyut: **`134.992.725` bayt (`128,74 MiB`)**
  - `kaynak_sha256`: `3e83c33f67de9a7b00374162773dd944ba39588ebfca6fe130a599c8b2895849`
  - `manifest_sha256`: `c51920c476c253c80cf28db341a1ccbabd0c76eaee5d7ef52535e8852f26b4c6`
  - Not: Canlı Claude Artifact yayın aracı bu VM'de mevcut değildir; `511/255` dosya ve `256 MB/16 MB` yayın sınırları ile telefon/Android kalıcılık testi canlı Opus/Claude Artifact oturumu üzerinden ayrıca doğrulanmalıdır (**AÇIK** B0 maddesi).

## 4. R28 Simülasyon Süre Ölçümü, 3 Dakika Kısıtının Kaldırılması ve Performans Profili

- **Kullanıcı Kararı (2026-12-03):** **3 dakika test süresi kısıtı kaldırıldı.** Bu karar **Neon, Codex, Opus ve Sonnet** için geçerlidir.
- **Değişmeyen Kabul Kriterleri:** R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm oyun kabul kriterleri aynen korunur.
- **Ölçülen Alt Küme:** `LEVEL=12 N=10 OFF=100000 node r28_actual.mjs ../../oyun-son` (2 çekirdekli VM, arka plan yükü altında) → **`34,49 sn`** (`rc=0`, `fixtureSeeds: 20`, `reuseAcrossSeeds: 0`).
- **Kayıt Noktalı Altyapı Gereksinimi (Tam Koşu Henüz Yapılmadı):** Tek seviye `N=200` ≈ ~11,5 dk; 54 seviye `N=200` (2 çekirdekte paralel) ≈ ~5 saat tahmin edilmektedir. Tüm uzun testler **kayıt noktalı (checkpoint'li) ve devam ettirilebilir** altyapıyla yürütülecektir.
- **Performans Ağ/CPU Profili (`docs/fable/PERFORMANS.md` içinde bulundu):**
  - Ağ ("Yavaş 4G"): iniş `1,6 Mbit/sn` (`200.000 B/sn`), çıkış `750 kbit/sn` (`93.750 B/sn`), `150 ms` gecikme (CDP `Network.emulateNetworkConditions`)
  - İşlemci: CDP `4×` yavaşlatma (`Emulation.setCPUThrottlingRate`)
  - Ekran: `667×375`, soğuk/sıcak önbellek, 3 tekrar medyanı.

## 5. Ekip Rolleri, Ajan Bağlantıları ve Açık Pilot Durumu

- **Neon:** `team-b/integration` tek yazarı ve entegratör; GitHub yazma erişimi doğrulandı (`v51-kapanis-2026-12-02` etiketi + `team-b/integration`).
- **Codex:** GitHub yazma erişimi `team-b/codex-connection-test` (`4e419be3cd5e3f49f8ab28472963936d85e3cd82`) ile fiilen doğrulandı.
- **Opus:** Claude Code üzerinden hazır.
- **Sonnet:** Opus'un alt ajanı olarak çalışacak.
- **Gemini:** Bağımsız varlık üreticisi.
- **Dot ve GPT-6.2:** Koordinasyon ve denetim görevinde.
- **Açık B0 Pilot Maddesi:** Canlı Claude Artifact yükleme/yayın sınırı doğrulaması ve telefondan/Android indirme-kalıcılık testi henüz yapılmadı (**AÇIK**).

