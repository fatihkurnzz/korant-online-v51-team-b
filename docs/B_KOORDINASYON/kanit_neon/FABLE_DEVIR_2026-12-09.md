# Korant Online V51 — Fable Devir Dosyası (09.12.2026)

> **09.12.2026 — BAĞLAYICI SON KULLANICI KARARI:** R28 geliştirme kapısı **KAPALI — KULLANICI_KABUL_ISTISNASI**. T3 Sv36 ilk hamle skoru 55,009; üst sınır 55; sapma 0,009 puan. Ham ölçüm FAIL ve 1 ihlal olarak aynen korunur; PASS'a çevrilmez. Bu tekil istisna için yeni kalibrasyon/tur yok. R29 T3 PASS (0 ihlal) korunur. Bu karar önceki 'kapı açık' ifadelerine üstün gelir; bağımsız kabul ve gizli holdout ayrı kalır. Dördüncü P8 denetçisi Grok 4.7 Uzman'dır (Grok Build değil); geçmiş katkılar beyan edilir. Fable mevcut dalından diğer gerçek açıkları tamamlar; Bronz XP hedefi 36±1 gün, mevcut 37,31; Hızlı Av/Keşif onaylı kurallarına göre, ses manifesti, canlı Yapıt ve dağıtım performansı, NI-3/K3/K4a/K4d ve mevcut HUD/başkent teslimi dahil. Muhafız işi Fable'a verilmez; yeni kapsam/harcama/kamusal yayın yok. Ara onay yok; nihai aday, geçerli kanıtlar ve özel Yapıt teslimi gerekir.

**Devreden:** Claude Opus 5.5 (Antigravity/Neon devri sonrası teknik entegratör) · **Devralan:** Fable (nihai bütünleştirme, genel oyun kalitesi, yeni özellikler)
**Depo / dal:** `fatihkurnzz/korant-online-v51-team-b` · `team-b/batu-devam` · ürün adayı `72eb36e` (son belge commit'i bu dosyanın commit'i)
**Durum:** Geliştirici teslimi. `p8_ready:false`, `independent_acceptance:false`. P8–P10'a girilmedi.

---

## 1. Kopyala-yapıştır devir istemi

```
Korant Online V51 çalışmasını devral. Depo: fatihkurnzz/korant-online-v51-team-b, dal team-b/batu-devam
(ürün adayı 72eb36e; daha yeni commit'ler yalnız belge). Google Drive kullanma; her şey GitHub'da.

Önce oku (sırayla):
1. docs/B_KOORDINASYON/kanit_neon/FABLE_DEVIR_2026-12-09.md   (bu devir dosyası)
2. docs/B_KOORDINASYON/kanit_neon/r2829_entegrasyon/ENTEGRASYON_RAPOR.md
3. docs/B_KOORDINASYON/rev04_r2829/00_SONUC.md §9 (T2 sonucu)
4. docs/B_KOORDINASYON/kanit_neon/FAZ7_B6_ARA_P7_DONDURMA.md (§3 açık engeller, §5 güncelleme)
5. docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json, KALDIGIM_YER.md, KATKI_MATRISI.{json,md}
6. CLAUDE.md, docs/B_KOORDINASYON/FABLE_DEVIR_BASLA.md, PROTOKOL.md

Durum: B2 dışındaki teknik kapılar birleşik adayda geliştirici düzeyinde geçti (B5 calistir.sh tarayici
57/57 RC=0, PG16 dahil; yapıt 511 dosya tarayıcı 7/7; B4 brotli soğuk 25,4 / sıcak 5,8 sn).
R28/R29 REV04 T2 tamamlandı: R28 PASS, R29 FAIL (3 mutlak ihlal). REV04 hakları tükendi.

Senin sorumluluğun: genel oyun kalitesi, yeni özellikler ve nihai bütünleştirme. Açık işler bu
dosyanın §4'ünde. B2 R29 kapısı için REV03 §3 kullanıcı karar noktasını izle; eşik gevşetme, aynı
adayı yeniden ölçme veya şartlı kabul yok. Korunan varlıklara (§6) dokunma. independent_acceptance ve
p8_ready P8 öncesi true yapılmaz; gizli holdout tohumu geliştiriciye verilmez. Kamusal yayın ve harcama yok.
Yalnız team-b/batu-devam'a yaz; force-push/rebase/reset --hard yok.
```

---

## 2. Bu devrede yapılanlar (özet)

| İş | Sonuç | Kanıt |
|---|---|---|
| Faz 2 B3 kapanış | Canlı Playwright 21/21, Tur17 12/12 (JS 0), Node 14/14 | `b3/FAZ2_URUN_DOGRULAMA_RAPOR.md` |
| Erken/son Yapıt | 511 dosya; ortam betiği index'e gömüldü, `kimlik.json` yayın dışı; `tools/yapit/zipla.py` | `yapit/ERKEN_YAPIT_SERHLI_RAPOR.md`, `yapit/SHA256SUMS.txt` |
| P7-A | PG16 güvenlik 30/30, sunucu 8/8, otorite 4/4, yük p95 78 ms hata 0, sunucu kipi 18/18 | `FAZ4_P7A_RAPOR.md`, `p7a/` |
| B4 (boş VM) | Brotli soğuk 25,4 / sıcak 5,8 sn GEÇTİ; sıkıştırmasız soğuk 48,0 sn şerh | `FAZ5_B4_PERFORMANS_RAPOR.md`, `b4/` |
| R28/R29 T2 | 59/108'den aynı tohum/adayla tamamlandı → **R28 PASS, R29 FAIL (3)** | `rev04_r2829/00_SONUC.md` §9, `rev04_r2829/kanit/T2/` |
| Birleşim | Opus `9206c28` + GPT `f318e7e` → `KIT_URUN=1`, A3, KS1/REV04 araçları | `r2829_entegrasyon/ENTEGRASYON_RAPOR.md` |
| T2 → birleşik aday | Ön kayıtlı 12 kayıt noktası bayt eşit (12/12) | `r2829_entegrasyon/esdegerlik.json` |
| B5 (yeni aday) | `calistir.sh tarayici` 57/57 RC=0; yapıt 7/7, `manifest_sha256 deeae028…20e7` | `FAZ6_B5_RAPOR.md` §5 |

(Yollar `docs/B_KOORDINASYON/kanit_neon/` altına göredir; `rev04_r2829/` → `docs/B_KOORDINASYON/rev04_r2829/`.)

## 3. Sabit aday

| Öğe | Değer |
|---|---|
| Ürün commit'i | `72eb36e` (`team-b/batu-devam`) |
| Kit | `KIT_URUN=1` (07.12 Ö2 v1 dönüşü; v2 kodu replay izi için korunur) |
| Denge | A3 `oyun-son/shared/meydan-denge.js` (16 satır, Opus katkısı) |
| Paket | `js/pk-oyun-ff7f108248.js`, yayın 498/511 |
| Yapıt | 511 dosya, `manifest_sha256 deeae02851bd943dfaead197e8d85918d860efe2dd2d2eda8a3b424f94b020e7`, 6 ZIP ≤ 27.998.621 B (VM'de; git'e konmaz — `node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs && node tools/yapit/dogrula.mjs --tarayici && python3 -I tools/yapit/zipla.py`) |
| Defter | `rev04_r2829/OLCUM_DEFTERI.json`: T1 FAIL, T2 FAIL; tam hak 2/2, hedefli 2/2 |

## 4. Açık işler (Fable)

1. **B2 R29 kapısı FAIL — kullanıcı karar noktası (REV03 §3).**
   - İhlaller: Sv35 `yaran-nisanci/standard4` 80,125; Sv60 `yaran-bozan/standard4` 92,75; Sv60 `yaran-nisanci/standard4` 95,25.
   - Teşhis notu: Sv35/Sv60 A3'ün dokunmadığı seviyeler. Sv60'ta T1→T2 NT40 minimax profil seçimi değişti (standard4: yaran alt→default, nişancı alt→offense, bozan default→offense). T1'in 6 ihlal seviyesi (17/34/43/64/65) T2'de temiz.
   - Yeni geliştirme ya da ölçüm hakkı ancak açık kullanıcı kararıyla açılır. A3'ü geri almak gerekirse `rev04_r2829/ek/A3_oyun-son.patch` ters uygulanır (T1 durumu, 6 ihlal).
2. **Canlı özel Yapıt (Madde 24–25) BLOCKED.** Bu oturumun yayın aracı, yazılmamış her dosyanın tek tek okunmasını istiyor (511 dosya, 139 MiB). Yetkili kişi `yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` talimatıyla özel (kamusal değil) yayınlayıp canlı 7/7'yi tekrarlamalı.
3. **B4 sunum kararı.** Sıkıştırmasız sunumda soğuk başkent 48,0 sn (9,03 MB / 200 kB/sn ≥ 45,2 sn). Artifact sıkıştırma yapmıyorsa başkente dek bayt ≤ ~5,5 MB'a inmeli.
4. **Ses manifesti.** `bash test/ses/yeniden_uret.sh` manifest adımı Neon'un yerel dizinlerini (`/home/claude/korant_work/ses`, `/home/claude/korant_src/TUM/GIRDILER`) istiyor; git'te yok. Ses davranış testleri geçiyor.
5. **UI kalitesi (Tur17, dokunulmadı).**
   - 667×375'te 44 px altı dokunma alanları: Harita kapı etiketi 39×39, Yetenek kilitli düğüm "10"/"15" 45×39, VS "Oto" 44×40.
   - 1280×720'de `s2-m-karakter` 41×81.
   - Bağlantısız ayak sesi sfx'i 4 tane (`sfx_ayak_*`).
   - feud/duel/pk kiplerinde V51 müziği yok.
6. **Gizli holdout BLOCKED** (muhafız işi; geliştiriciye tohum verilmez).
7. **P8 sırası:** B6-Ara → P7 sabit SHA → dört bağımsız P8 denetimi → P8-T → P9/P9-R → P9-D → P10. Geliştirici veya entegratör bağımsız kabul vermez.

## 5. Ortam notları

- `export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules`
- PG16: `export DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh)` (port 55432, yalnız test).
- Tam koşu: `bash test/calistir.sh tarayici` (~30 dk, sıralı). Kayıtlar `test/son-kosu/` (gitignore).
- Paketli sayfada `ACT` global değildir. Eylem için `#hud` içine gizli `<button data-a=...>` ekleyip tıklayın. Ses durumu `window.DD_AUDIO.state()` (salt okunur gözlem kancası).
- Uzun koşuları `setsid nohup` ile başlatın; konteyner yeniden başlayabilir. `kabul.py` kayıt noktasından sürdürülebilir.
- `yapit_cikti/`, `yapit_paket/` gitignore'dadır.

## 6. Korunanlar ve kurallar

- Değiştirilmez:
  - `oyun-son/audio/intro.{mp3,ogg}`, `oyun-son/audio/kizil-goz.{mp3,ogg}`
  - `masters/audio/intro_ozgun_master_128k.mp3`, `oyun-son/fonts/OFL-SourceSerif4.txt`
  - 42 özgün sahne (29 sahneler + 13 interiors)
  - Neon V4 272.832 savaş ham kanıtı
- REV04 eşikleri, KS1, cap=0,2, eşit bütçe, NT40 minimax, 1024 replay, H1 N=64, ≤511, ZIP ≤30.000.000 B değişmez.
- Kamusal yayın, harcama, A/B ekibi birleşimi yok. `main`, `team-b/integration`, `team-b/gpt-koz-rev04`, Opus dalına yazılmaz.

## 7. Fable güncellemesi (09.12.2026, devir sonrası)

- **Yeni ürün adayı `f3c81a2`** (önceki `72eb36e` + yalnız arayüz/test koşucusu değişikliği; `oyun-son/shared/` ve denge girdileri değişmedi, T2 sonucu aynen geçerli).
- **§4.5 dokunma alanları KAPANDI:** VS "Oto", Diyar Haritası iğneleri, Yetenek ağacı (667×375) ve sohbet şeridi/Karakter düğmesi (1280×720, 4:3). Tur 17: 12/12, JS hatası 0, 44 px ihlali 0 → [`b3/fable_dokunma/RAPOR.md`](./b3/fable_dokunma/RAPOR.md).
- **Paket:** `js/pk-oyun-20f97fa9e8.js`, `css/pk-stil-6c19792b93.css`.
- **Yapıt:** 511 dosya, statik GEÇTİ, tarayıcı 7/7, `manifest_sha256 6d799e25972655a8ad822880de877a1b155d4fb05991e84ee4e03cb626f2c608`; 6 ZIP SHA'ları [`yapit/SHA256SUMS.txt`](./yapit/SHA256SUMS.txt).
- **Tam koşu (`5843249`):** 56 geçti, 1 kaldı (tarayıcı sunucu kipi). Neden ortam: test dosya deposunu doğrular, ortamdaki `DATABASE_URL` sunucuyu kalıcı PG'ye bağlıyordu (eski `663a67d`'de de aynı hata). `test/calistir.sh` bu teste `DATABASE_URL` geçirmeyecek şekilde düzeltildi; test tek başına RC=0. Tam koşu düzeltmeden sonra baştan tekrarlanmadı → [`b5/calistir_ozet_fable_5843249.txt`](./b5/calistir_ozet_fable_5843249.txt).
- **Tam koşu tekrarı (`39f6854`, koşucu düzeltmesinden sonra):** `calistir.sh tarayici` **TÜMÜ GEÇTİ (57/57)** → [`b5/calistir_ozet_fable_39f6854.txt`](./b5/calistir_ozet_fable_39f6854.txt).
- **Dokunulmadı:** 4 `sfx_ayak_*` (oyunda yürüme yok; birim testi bu durumu doğrular).
- **Düzeltme:** §4.5'teki "feud/duel/pk kiplerinde V51 müziği yok" notu yanlıştı; `sfx.js V51_MOD_MUZIK` bu kipleri `m09_pvp_arena` parçasına bağlıyor (ayrı parça yok, eksik değil).
- **three.js tembel yükleme incelendi, yapılmadı:** ~25 modül (main.js, ui-hub.js dahil) statik kullanıyor; motor yeniden yapılandırması gerekir ve tek başına sıkıştırmasız ölçütü tutturmaz.
- **§4.3 incelendi, kod değişmedi:** sıkıştırmasız ≤30 sn, pk-oyun/pk-stil bölünmeden tutmaz (ayrıntı `FAZ5_B4_PERFORMANS_RAPOR.md` Fable eki); brotli sunumu geçiyor.
- Hâlâ açık: §4.1 (R29 kullanıcı kararı), §4.2 (canlı yapıt + sunum sıkıştırma ölçümü), §4.4 (ses manifesti), §4.6 (holdout).

## 8. Nihai uygulama paketi sonrası güncel durum (09.12.2026, Fable) — P8 öncesi geliştirici teslimi

**Ürün adayı:** `oyun-son` = commit `0705a07` (sonraki commit'ler yalnız belge/kanıt). Dal başı bu kaydın commit'i. `p8_ready:false`, `independent_acceptance:false`. P8–P10'a girilmedi.

### Uygulananlar
- Savaş menüsü 1×4 (Sefer/Keşif/Zindan/Meydan), Hızlı Av, Keşif, dört Sefer panoraması (25'er düğüm), kompakt Avantajlar, iki yeni başkent sahnesi, "Yeni Sunucu/Ares" etiketlerinin kaldırılması, TR/EN.
  Doğrulama: 2 halk × 3 ölçü × TR/EN = 12/12 → `kanit_fable/v51k/dogrula.json`, `kanit_fable/v51k/ekran/`.
- Paket: 498 oyun dosyası / Yapıt 511 dosya; Yapıt tarayıcı 7/7, manifest `e90c2d7b…`, 6 ZIP ≤ 30.000.000 bayt → `kanit_fable/v51k/yapit/`.
- Tam süit (`calistir.sh tarayici`, `0ed3faf`): TÜMÜ GEÇTİ → `kanit_fable/v51k/suite_0ed3faf_ozet.txt`. Sonraki ürün değişiklikleri (A4 tablosu, kit isteği sorgusu) için
  son kontroller 9/9 ve Yapıt 7/7 koşuldu; tam süit nihai adayda (`11c1008`, ürün `0705a07`) yeniden koşuldu: TÜMÜ GEÇTİ → `kanit_fable/v51k/suite_11c1008_ozet.txt`.
- B4 (brotli sunum, 667×375, 4× CPU, yavaş 4G, 3 tekrar medyan): soğuk **26,3 sn** (≤30), sıcak **6,2 sn** (≤10) → `kanit_fable/v51k/b4/acilis_brotli.json`. Sıkıştırmasız sunum ölçülmedi (önceki şerh geçerli).

### Ölçüm kapıları
| Kapı | Durum | Kanıt |
|---|---|---|
| R29 (T3, 54 seviye) | PASS, mutlak ihlal 0 | `rev04_r2829/ek2/T3/` |
| R28 (T3) | **FAIL — 1 ihlal** (Sv36 ilk hamle 55,009; bant [45; 55]) | aynı; kullanıcı kararı: tekil 0,009 sapma kabul edildi; geliştirme kapalı |
| H1 Kapı 1 | GEÇTİ (0,3005 [0,2986; 0,3023]) | `kanit_fable/v51k/b2/h1/` |
| XP 40/36/32/28 ±1 | **KALDI — kademe 1: 37,31** (neden: +120 enerji kararı × ölçüm politikası) | `…/b2/h1/SONUC.md`; güncel kullanıcı kararı: Fable hedefe uygun hale getirecek |
| Ekonomi defteri 12 profil, 16 Normal rota | GEÇTİ | `…/b2/defter/` |
| K1 Sv30/50/65, K2 | GEÇTİ (K2 en yüksek 1,496 / 1,50) | `…/b2/k1k2/` |
Hepsi açık geliştirici ölçümüdür; kabul kanıtı değildir.

### Açık kalanlar (P8'e taşınır)
1. R28: açık iş değildir. Sv36 tekil 0,009 sapma kullanıcı istisnası olarak kapatıldı; ham T3 sonucu değişmedi.
2. XP kademe 1 (Bronz) 37,31 gün.
3. Hızlı Av jetonunun onaylı kaynağı yok (`avTok` alanı var, veren sistem yok); bekleme yalnız Premium günlük 3 hakla kaldırılabilir.
4. Keşif ödül payı 0,25 ölçülmedi; canlı kabul sayılmaz.
5. Gizli holdout / bağımsız kabul BLOCKED (muhafız yok).
6. Canlı özel Yapıt **yayımlandı** (09.12.2026, yalnız sahibine açık; kamusal değil): https://claude.ai/artifact/6FezVukRKdV2ibPHT8ZNXj — sürüm `1796840530-1856`, 511 dosya, kaynak `yapit_cikti` (manifest `e90c2d7b…`). Yayın sonrası canlı sayfada ayrıca tarayıcı doğrulaması koşulmadı; doğrulama yerel sandbox 7/7'dir. ZIP'ler kullanıcıya dosya olarak iletildi, depoya konmadı.
   - 09.12.2026 güncelleme (kullanıcı isteği: herkese açık paylaşım incelemesi `.mp4`/AAC ve `.ogg` sesleri inceleyemiyordu): yapıtta her ses tek MP3 (43 dönüştürme, özgün intro/kizil-goz mp3 aynen), 33 ikili WebP paketi `.wasm` → `.webp` (bayt aynı); kaynaklar değişmedi. Doğrulama statik + tarayıcı 7/7 GEÇTİ (konsol/ağ/HTTP 0). Yeni sürüm `1796843694-2ae4`, 466 dosya, manifest `cf417a3a…`. Paylaşım kararı ve işlemi kullanıcıdadır.
7. Ses manifesti: yayımlanan 91 sesten 90'ı manifestle eşleşiyor; tam yeniden üretim kaynak dizinleri olmadığı için yapılamadı.
8. NI-3 içerik denetimi ve K3/K4a/K4d bu turda yenilenmedi.
