# FABLE BAŞLANGIÇ KAYDI — KORANT ONLINE V51 (B EKİBİ)

> **TEK YETKİLİ BAŞLANGIÇ KAYDI (`team-b/integration`):** Fable yalnız bu depo bağlantısı ve kısa başlangıç mesajıyla çalışmaya buradan başlar.
> **UYARI — KULLANMA:** `main` dalını, tarihsel `fable/*`, `f3/*`, `f4/*` dallarını, `[TARİHSEL]` işaretli [PR #1](https://github.com/fatihkurnzz/korant-online-v51-team-b/pull/1)'i ve eski `90/95` / eski Gemini talimatlarını güncel başlangıç kaynağı olarak **kullanma**. Geçmiş ve kaynaklar silinmemiştir; arşiv olarak korunur.
> **YETKİ NOTU:** Fiilî devir gerçekleşene kadar V4.2 (`docs/B_KOORDINASYON/PROTOKOL.md`, SHA-256 `8253d3349c5b8b5f58ff6016a1a9825c2ae5d880bf087cc582358a3fb116f768`) yürürlüktedir. Nihai protokol değişikliği ve yetki devri fiilî devir sırasında gerçekleştirilir.

---

## 1. Nihai Yönetim Düzeni (Fiilî Devir Sonrası)

- **Tek sorumluluk:** Fiilî devirden sonra **Fable tek sorumludur**; GPT/Dot dahil hiçbir dış ajanın koordinasyonunu veya onayını beklemez.
- **Faz sırası:** Açık B2/B3 işlerinin kapatılması → **B4 (Performans ve optimizasyon)** → **B5 (Oynanabilir Yapıt ve uçtan uca doğrulama)** → **B6 (Fable yönetiminde nihai doğrulama ve anahtar teslim)**.
- **Onay ve ölçütler:** Ara kullanıcı onayları kaldırılır. Sayısal kabul kriterleri ve zorunlu testler korunur:
  - **B3:** 3 dalgada 108/108 ekran, ekran başına asgari **85/100**, hedef **90/100** (ortalama düşük ekranı telafi etmez), ağırlıklar `35/20/20/15/10` ([`RUBRIK.md`](docs/B_KOORDINASYON/RUBRIK.md)), 44×44 CSS px hedef, 0 kritik kırpılma/çakışma.
  - **B2:** `H1 = 0,30` ([`B2_KOZ_URUN_KARARI_H1.md`](docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md)), [`B2_OLCUM_TANIMI_NI2.md`](docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md), R28/R29 ayrı `54×200`, 45 solo aktör, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, Köz `16×64 = 1.024`, +5 Örs/Muska, 1024 replay, gerçek PostgreSQL dahil tam regresyon (`0` atlama, `RC=0`).
  - **Kapsam dışı:** Fiziksel Android ve iOS/Safari testleri (`H-7`) **KAPSAM_DISI**dır.
- **Değişmez sınırlar:** **B0** (`d2c80ddd`) ve **B1** (`68544234` / Sonnet `c92b0b4b`) kapalıdır (yeniden açılmaz/koşulmaz). A/B ekibi ayrımı, kamusal yayın yasağı ve harcama sınırları korunur.
- **Gizli holdout tohumları:** Normal devir paketinde yer almaz; aday SHA dondurulmadan açıklanmaz. Tohum ayrılığı güvenilir biçimde sağlanamazsa bağımsız holdout **başarılı gösterilmez**.

---

## 2. Güncel GitHub Dalları, Kaynak SHA'ları ve Opus / Codex Çalışmaları

| Alan | Dal | Güncel SHA | Doğrudan Bağlantılar ve Durum |
|---|---|---|---|
| **Koordinasyon ve devir** | `team-b/integration` | `HEAD` (taban `bd5b06ca`) | [`FABLE_DEVIR_KAYDI.md`](docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md) · [`DURUM.md`](docs/B_KOORDINASYON/DURUM.md) · [`RUBRIK.md`](docs/B_KOORDINASYON/RUBRIK.md) · [`FAZ_KAPILARI.md`](docs/B_KOORDINASYON/FAZ_KAPILARI.md) (`oyun-son` B1 tabanı `68544234` / tree `f13dbf27`) |
| **B3 Dalga 1 Rev3 (dondurulmuş)** | `team-b/b3-dalga1-rev3` | `0c20fbab08112530ac134fbd84b7d8a4697ba04e` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/0c20fbab08112530ac134fbd84b7d8a4697ba04e) · `oyun-son` tree `35d154601d089d4a929b9d7143a60c7039059416` · Yayın `502/511` dosya (`PUBLICATION.sha256`: `40f6cf70b610e80b9496a9855c22a5126cb274bf93f629b15fc0949b0f01e9b2`) · Bağımsız görsel kabul AÇIK |
| **B2 Ekonomi / Köz (Codex)** | `team-b/codex-economy` | `293528b9f66a38036508b3fa074b4b5a87c91675` (kod: `6e773152`) | [FABLE_DEVIR.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/293528b9f66a38036508b3fa074b4b5a87c91675/docs/B_KOORDINASYON_ROL/codex/FABLE_DEVIR.md) · [KOSU.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/KOSU.md) · [SHA256SUMS](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/SHA256SUMS) · [NEON.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/NEON.md) — `0,32` kırılması düzeltildi; **açık:** Sv65 Nadir +7/+5 oranı `1,10616` (< `1,15`) |
| **B2 Savaş Dengesi (Opus)** | `team-b/opus-balance` | `4d035dc39cbffc882ed6bea373fff5dd11848531` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/4d035dc39cbffc882ed6bea373fff5dd11848531) · [BULGULAR_B2.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/4d035dc39cbffc882ed6bea373fff5dd11848531/docs/B_KOORDINASYON_ROL/opus/BULGULAR_B2.md) · [NEON_ISTEK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/4d035dc39cbffc882ed6bea373fff5dd11848531/docs/B_KOORDINASYON_ROL/opus/NEON_ISTEK.md) — K15 checkpoint (mühürlü değil); B2-A12 R28 sert `0`, R29 K15 açık, `NI-3` Rehber metni birleşimde eklenecek |
| **B3 Test Altyapısı (Codex)** | `team-b/b3-test-hazirlik` | `ba76062a3d91b9335b7a4d7357e817aa0c48afaf` | [Ağaç](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/ba76062a3d91b9335b7a4d7357e817aa0c48afaf) — Dalga 1–3 otomatik DOM/ölçü/ekran koşucusu |
| **B3 Dalga 2–3 Hazırlık** | `team-b/b3-dalga2-hazirlik` | `2b09488ebbae855ccb7f0b495e5de31b09daec01` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/2b09488ebbae855ccb7f0b495e5de31b09daec01) — Tarihsel hazırlık (24 WebP + 3 pilot); V13/V14 ile değerlendirilecek |
| **B0 / B1 (KAPALI)** | `team-b/b0-r28-r29-evidence` / `claude/opus-55-developer-prep-5qkdws` | `d2c80ddd` / `68544234` (`c92b0b4b`) | **KAPALI** — yeniden koşma/açma |

---

## 3. Sanat, Animasyon, Referans, Ses ve Kanıt Bağlantıları (Drive Erişim ve SHA-256 Doğrulaması)

**Ana Drive Klasörü (`KORANT_V51_TEAM_B`):** https://drive.google.com/drive/folders/17LHSD4I12NiGar6LpX1q0A1c86LxbIgT *(Erişim: `shared`, `anyone:reader`)*

| Paket / Klasör | Tür | Drive Bağlantısı | Bayt | Erişim | Doğrulanmış SHA-256 |
|---|---|---|---:|---|---|
| **01 — Ana Sanat ve P35 Referans Klasörü** | Klasör | https://drive.google.com/drive/folders/1rdDL9r5onSRxB6teSUEdMGm9BOs4B86Y | — | `anyone:reader` | — |
| **V13 — Nihai sanat ve tasarım kütüphanesi (ANA GİRDİ)** | ZIP | https://drive.google.com/file/d/1wOcv_cRaE8x031T_o6EzMdZ2LohCwqqM/view | `26.956.749` | `anyone:reader` | `0f8625846f9138e8d08cbf9d9e270ec86affe4c45a47a6cb8f134d69a7390ab1` (GPT + yerel doğrulandı) |
| **V14 — Savaş ve ortam animasyonları (ANA GİRDİ)** | ZIP | https://drive.google.com/file/d/1LpAYOiwLcKtaCtyK-1KE3wkyIv17X_-k/view | `10.915.066` | `anyone:reader` | `6e119f0fdfaf261616e5e19d3fa369ca1f2a60f2691b5857f47ab8030b00afd7` (GPT + yerel doğrulandı) |
| **Özgün 108 P35 Referans (1536×864)** | ZIP | https://drive.google.com/file/d/1eWGmXdwdrf8fiN0VoEWdj4nMrn0TYVAu/view | `28.147.352` | `anyone:reader` | `f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157` (yerel doğrulandı) |
| **Rev3 `0c20fba` Ana Klasörü (Kaynak + 6 parça yayın + Kanıtlar)** | Klasör | https://drive.google.com/drive/folders/1nQQkWEYkjvCI9hxk2B6tY4J1dvWfoDgC | — | `anyone:reader` | — |
| └ `0c20fba` Kaynak + Git Bundle + `build.json` | ZIP | https://drive.google.com/file/d/1YATNH2Rl2TxXtYkCawQTiujkJyGu1OhS/view | `1.502.646` | `anyone:reader` | `040a6428a8e953ed6f522bcaf5d657c784ea5e922a276e7fa8193a392ff0c918` (yerel doğrulandı) |
| └ `0c20fba` Neon Ham Kanıt + 6 Pafta + Test Betikleri | ZIP | https://drive.google.com/file/d/1z68XLy3xjQAU6r31Y014xPJlQ5teZSak/view | `10.599.779` | `anyone:reader` | `aca2e4c3e97dc98dc9c2e19fcecbdcc46f27a677865716e71c814f43c5a5c203` (yerel doğrulandı) |
| └ `1b7361e` Etkin Girdi Eşitliği Ham Kanıtları | ZIP | https://drive.google.com/file/d/1fQAELgth7RjUuHIL06qv_oY1gz8g9LII/view | `19.973.145` | `anyone:reader` | `4e9d2c0937af51c9e1ababa2a69c03777f681564095be6ce2158d87fc33d57e3` (yerel doğrulandı) |
| └ **Codex `0c20fba` Son Teknik Doğrulama Klasörü** | Klasör | https://drive.google.com/drive/folders/1lgi3cb5zN6Zqn0Us3xefG1ZS7IS-McvA | — | `anyone:reader` | `TESLIM_MANIFEST.json`: [1sefpvSf...](https://drive.google.com/file/d/1sefpvSf50j4driYxtRnZypfqU5ru_2Xi/view) |
| &nbsp;&nbsp;└ `01_RAPOR_VE_EKRANLAR.zip` | ZIP | https://drive.google.com/file/d/1P3uRa2h9MbCZTtOXMNHaIxhUCZpNnvZX/view | `23.165.796` | `anyone:reader` | `aaf11092a10fc1b093caed4b3552aa6af95d8e9ff228e2a22659413025d32fde` (manifest kaydı) |
| &nbsp;&nbsp;└ `02_HEDEFLI_VE_HAM_SES.zip` | ZIP | https://drive.google.com/file/d/1tqfTBdCdKO58t4XiqMoOznNHDUogtcAU/view | `20.643.188` | `anyone:reader` | `7e2392fab0c197c04b7e892177deb420d2f6d00dab28472d961b9d55a05debc3` (manifest kaydı) |
| **99 — Tarihsel Eski Gemini Teslimleri (8 ZIP)** | Klasör | https://drive.google.com/drive/folders/1d0guBTQBqbbMZhToyuUiPHRhX3NRDHN9 | — | `anyone:reader` | Tarihsel kaynak (V13/V14 ana girdidir) |

### Depo İçi Korunan Varlıklar ve Referans Matrisleri (`0c20fba` / `team-b/b3-dalga1-rev3`)
- **Özgün 42 sahne:** `oyun-son/sahneler/` (`29`) + `oyun-son/interiors/` (`13`), ayrıca başkent/çarşı/klan sahneleri `oyun-son/img/kd/` (`10`), `oyun-son/img/korant-acilis.jpg`, `oyun-son/img/p28/bg_zafer_aniti.webp`.
- **Karakterler, ikonlar, 3B modeller:** `oyun-son/img/ik/{kar,portre,gorsel,p24}`, `oyun-son/img/items3d/` (`13`), `oyun-son/models/` (`5`), `oyun-son/img/v51_armalar/` (`2`), `oyun-son/img/p27/` (`9`).
- **Sesler ve özgün açılış müziği:** `oyun-son/audio/` (`94` dosya — özgün açılış müziği korunur).
- **108 ekran ve B3 takip matrisleri:** [`docs/B_TAKIP/108_EKRAN_TAKIP.csv`](docs/B_TAKIP/108_EKRAN_TAKIP.csv) · [`docs/B_KOORDINASYON/B3_KAPSAM.csv`](docs/B_KOORDINASYON/B3_KAPSAM.csv).

---

## 4. Eksik / Erişilemeyen Dosyalar ve Açık Teknik Maddeler

1. **Gizli B2 Holdout Tohumları (kasıtlı olarak pakette yok):** Depoda yalnız taahhüt hash'i (`ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`, `02835df`) bulunur; ham tohumlar normal devir paketine konmamıştır.
2. **Mini Dizi videoları (`oyun-son/video/bolum-*.mp4`):** Henüz mevcut değil (`test/statik/dosya_siniri.mjs` içinde kayıtlı bilinen istisna).
3. **VM-yerel yayın yolu (`/tmp/rev3_final/yayin`):** Geliştirici makinesine yereldir ve Fable erişemez; Fable çalıştırılabilir 502 dosyalık yayını Drive klasörü `1nQQkWEYkjvCI9hxk2B6tY4J1dvWfoDgC` içindeki 6 parçalı ZIP'lerden açmalı veya `0c20fba` kaynağından `node tools/paket/paketle.mjs` ile yeniden üretmelidir.
4. **`511` Yayın Dosyası Sınırı (KRİTİK):** `0c20fba` yayını **`502 / 511`** dosyadır (yalnız **`9`** boş yuva). V13/V14 entegrasyonundan önce kullanılmayan eski `oyun-son/img/p35/b3/` varlıkları temizlenmeli veya sprite/atlas paketi yapılmalıdır.
5. **Rev3 Açık Kusurları:** `oyun-son/js/ui-ses.js:150` → `oyun-son/js/audio.js:325-329` (`bt.victory` `+400 ms` çıkış kuyruğu), `oyun-son/js/orient.js:149-151` (`412x915` 350 ms global tıklama susturucusu), `sancak 667x375` dar Örs hizalaması ve bağımsız görsel kabul (`85/90`, henüz AÇIK).
6. **B2 Açıkları:** Codex `293528b` (Sv65 Nadir +7/+5 oranı `1,10616` < `1,15` — eğri taramasını tekrarlama, ham katkı ayrımını izle) ve Opus `4d035dc` (R29 K15 kalibrasyonu + `NI-3` Rehber metni).

---

## 5. Tarihsel / Geçersiz Kaynaklar (Başlangıç Kaynağı Değil, Silinmedi)

- **`main` dalı ve `fable/*`, `f3/*`, `f4/*` dalları:** Tarihseldir; B ekibi çalışmasının başlangıç kaynağı değildir.
- **[PR #1](https://github.com/fatihkurnzz/korant-online-v51-team-b/pull/1):** `[TARİHSEL]` olarak işaretlendi.
- **Eski `90/95` eşikleri, eski `WAIT_USER_B5` / çok-ajanlı onay kuralları (`docs/B_KOORDINASYON/ROLLER/*.txt`), eski `516f610` Köz adayı ve Drive `99_TARIHSEL_ESKI_GEMINI_TESLIMLERI` (8 ZIP):** Arşivdir; yeni işlerde esas alınmaz.
- Ayrıntılı tablo ve başlangıç kontrol listesi için: [`docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md`](docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md).
