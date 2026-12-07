# Korant Online V51 — B Ekibi Görev ve Dosya Sahipliği Matrisi (V5-FABLE — ETKİN)

> **07.12.2026 — BAĞLAYICI KULLANICI KARARI (U-2/K-12/O-4, mobil test ve erken prova):** Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı; sohbet/kanallar ve diğer mevcut sosyal işlevler korunur. Batu birleşik geliştirme adayında liste/sütun/başlık, boş yer tutucu ve yalnız bu işleve ait bağları kaldırır; mevcut gerçek sohbeti bozmaz, yeni presence veya sahte oyuncu üretmez. P35 Sohbet Elentha/Kragmir ekranları korunur; özgün referanslar değişmez, yalnız kaldırılan listeye ilişkin fark artık puan düşümü, zorunlu ret veya açık görev değildir. Kalan düzen gerçek sohbet verisiyle doldurulur ve normal rubrikle değerlendirilir. Eski U-2/K-12/O-4, V15, B3_DEVAM, görev/çekim/test kayıtlarındaki liste şartları bu kararla aşılır; tarihsel kanıt ve puanlar geriye dönük değiştirilmez. Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN ve gerekli gerçek durumlar) zorunlu, H-7 fiziksel Android/iOS/Safari kapsam dışı kalır. Erken oynanabilirlik provası birleşik B2+B3+V15 adayında B4'ten önce Batu'nun kısa geliştirici smoke kontrolüdür: iki halkta giriş, temel oyun döngüsü, savaş, çanta/Örs, ödül/ilerleme, kayıt ve temel UI/A/V; engelleyici hata düzeltilir, mevcut kanıta kısa sonuç kaydedilir. Ayrı faz, pilot, görev mesajı, dış denetim, kapsamlı tekrar veya kullanıcı onayı değildir; B5 tam E2E ve bağımsız nihai kabul korunur. Diğer teknik eşikler, kaynak koruma ve mevcut sahiplik değişmez. Aktif geliştirici dalları bu kayıtla değiştirilmez; son birleşik devirde Batu güncel kapsamı uygular.

**Temel Commit:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91) · **B1 Dondurulmuş Taban:** `6854423463f18d4d544b8460b22f137935c41d5f`
**Tek Yetkili ve Tek Sorumlu (Fiilî Devir Sonrası):** **Fable** (dış ajan koordinasyonu/onayı ve ara kullanıcı onayları kaldırılmıştır; bkz. `FABLE_BASLA.md` ve `docs/B_KOORDINASYON/PROTOKOL.md` `V5-FABLE`).
**Nihai Yönetim Planı:** **V5-FABLE** (yalnızca B ekibi; A ekibine dokunulmaz).
**Test Süresi Protokolü (2026-12-03, Kalıcı Kullanıcı Kararı):** 3 dakika (180 sn) kısıtı kalıcı olarak kaldırılmıştır; R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm kabul kriterleri aynen korunur.

| Görev ID | Faz | Sorumlu | Dal / Kaynak | Dosya Sınırı | Bağımlılıklar / Doğrulama Kapsamı | Doğrulama | Durum |
|---|---|---|---|---|---|---|---|
| B0-01 | B0 | Neon *(tarihsel)* | `team-b/b0-r28-r29-evidence` (`d2c80dd`) | `docs/B0_*`, `docs/B_ORTAM_KANITI.md` | 22/22 alım, geri kurulum, R28/R29 başlangıç ölçümü (`d2c80dd`) | Tamamlandı | **KAPALI (yeniden koşulmaz)** |
| B1-01/02/03 | B1 | Neon + Codex *(tarihsel)* | `68544234` / `47c30ae` | B1 UI/ses/koşucu | H-1/H-2/H-3/H-5/H-6, Y1–Y5, O1–O3, D1 46/46 RC=0 PG 7/7 | Sonnet `c92b0b4` + GPT | **KAPALI (yeniden açılmaz)** |
| B2 | B2 | **Fable** | `opus-balance` (`ca728f7`/`c00ad7d`) + `codex-economy` (`33982bf`/`6e77315`/`293528b`) | Savaş/AI/denge + ekonomi/Köz + `NI-3` + `pk-*` | R28/R29 `54×200`, 45 hamle, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, Köz `H1 = 0,30` (Sv65 `+7/+5`), +5 Örs/Muska, 1024 replay, gerçek PG tam regresyon | Fable doğrulaması (holdout tohum ayrılığı yoksa `BLOCKED`) | **AÇIK (Fable devralır)** |
| B3 | B3 | **Fable** | `b3-dalga1-rev3` (`0c20fba`) + Drive V13/V14/108 P35 | `oyun-son/js/*`, `css/*`, `img/*`, `audio/*` | 3 dalga 108/108 (`≥85/100`, hedef `90/100`, `RUBRIK.md`), 44×44, 0 kırpılma, `511` dosya sınırı, 42 özgün sahne + mevcut varlıklar korunur, `bt.victory`/`orient.js`/B3 ses-animasyon açıkları | Fable doğrulaması | **AÇIK (Fable devralır)** |
| B4 | B4 | **Fable** | Fable çalışma dalı | `tools/paket/*`, `test/perf/*`, istemci performans | **Performans ve optimizasyon:** 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, 3 soğuk / 3 sıcak medyan `<10 sn` (ideal `<6 sn`), gerçek paket bütçesi | Fable doğrulaması | **AÇIK** |
| B5 | B5 | **Fable** | Fable çalışma dalı | `tools/yapit/*` (`H-4` dahil), uçtan uca oynanabilirlik | **Oynanabilir Yapıt ve uçtan uca doğrulama:** `H-4`, özel Yapıt, `sandbox_test.js` + `b0_rota_guncel.js`, iki halkta E2E | Fable doğrulaması | **AÇIK (`WAIT_USER_B5` yok)** |
| B6 | B6 | **Fable** | `team-b/integration` | Nihai doğrulama ve teslim kanıtları | **Fable yönetiminde nihai doğrulama ve anahtar teslim:** Dondurulmuş final SHA, final özel Yapıt, kaynak, Git bundle, SHA manifesti, kapanış matrisi, lisans şerhleri (`H-7` kapsam dışı) | Fable nihai doğrulaması | **AÇIK** |

> **V5-FABLE Notu (`team-b/integration`):** Fiilî devir sonrasında Fable tek yetkili ve tek sorumludur; dış ajan onayı ve `WAIT_USER_B5` kaldırılmıştır. Faz sırası **B2 → B3 → B4 (Optimizasyon) → B5 (Oynanabilir Yapıt + E2E) → B6 (Nihai doğrulama ve anahtar teslim)** şeklindedir. Fiziksel Android ve iOS/Safari testleri (`H-7`) kapsam dışıdır; A ekibine dokunulmaz.

## Opus B0 Yapıt Pilotu Bulguları Takip Tablosu (H-1 – H-7)

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **H-1** | Yüksek | Çanta eylem düğmeleri (`Kuşan`, `Örs'te bas`, `Parçala`, `Sat`) 880×406 / 667×375 / 412×915 ekranlarında viewport dışında kalıyor | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-2** | Orta | Çanta ve Örs dokunma hedefleri `<44×44 CSS px` | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) `.x` ve `kxEquip` 24/24 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-3** | Orta | Örs ilk denemede pasif kalması (varsayılan olarak elindeki taşla basılabilen eşya seçimi + net rehberlik, mekanik değişmedi) | `B1-01` (B1) | Neon | **Sonnet 2. denetiminde KABUL** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **H-4** | Orta | `tools/yapit/uzanti_uyarla.py` `MANIFEST_SHA256.json` biçimini bozuyor (`kimlik`/`toplam` kayboluyor) ve `dogrula.mjs` `.m4a` arıyor | `B5` (Yapıt) | Fable | Açık (B5 Yapıt araç kapsamı) | `docs/B0_YAPIT_KANIT/butunluk.json` |
| **H-5** | Yüksek | Gerçek savaş sonucu ekranında Başarım şeridi `Devam` / `Savaş dökümü` / `ZAFER` öğelerini örtüyor | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) 6/6 TR maks kesişim 0 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-6** | Düşük | Öğretici hediye bildirimi Örs ekranına geçince de açık kalıyor | `B1-01` (B1) | Neon | **Sonnet 1./2. denetimlerinde KABUL** | `clearToast()` ekran geçişinde |
| **H-7** | Risk | `.mp4` (AAC) sesler ve `.wasm` ikili dosyalar fiziksel Android WebView ve iOS/Safari'de test edilmedi | — | — | **Kapsam Dışı (Kullanıcı kararı: fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır; yapılmamıştır)** | `docs/B0_YAPIT_PILOTU.md` |

## Sonnet Bağımsız Denetim Bulguları Takip Tablosu (1., 2., 3. ve 4. Denetim)

Kaynak raporlar (değiştirilmeden `team-b/integration` dalına alındı): [`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`](B1_SONNET_BAGIMSIZ_DENETIM.md), [`docs/B1_SON_KABUL_DENETIMI.md`](B1_SON_KABUL_DENETIMI.md), [`docs/B1_NIHAI_KAPANIS_DENETIMI.md`](B1_NIHAI_KAPANIS_DENETIMI.md), [`docs/B1_SON_KABUL_085db86_DENETIMI.md`](B1_SON_KABUL_085db86_DENETIMI.md).

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **K-1** | Kritik | **Özgün 1. denetim K-1:** Örs `.ors-line` / `.ors-cost` / `.arisk` metinlerinin yapışkan `.ors-btns` altında örtülmesi (2.–4. denetimde **Y1** olarak izlendi) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 4. denetiminde (`299bb86`) 12/12 bağımsız KABUL** | `docs/B1_SON_KABUL_085db86_DENETIMI.md` |
| **K-2** | Kritik | **Özgün 1. denetim K-2:** Gerçek `#win header .x` kapatma düğmesinin `667×375`'te `34×34` (<44×44) kalması ve ölü `.wclose` seçicisi (2. denetimde **Y4** olarak izlendi) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 44×44 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y1** | Yüksek | Örs metin örtülmesi (K-1) ve 3. denetimde yakalanan `.ors-l` alt kenarında eylem düğmesi dikey kırpılması (`667×375` TR+EN, `880×406` EN) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 4. denetiminde (`299bb86`) 12/12 bağımsız KABUL** | `docs/B1_SON_KABUL_085db86_DENETIMI.md`, `docs/B1_FINAL_KANIT/ors_12/` |
| **Y2** | Yüksek | Gerçek savaş sonucu ekranında `.p33-serit` Başarım şeridi `Devam` / `Savaş dökümü` düğmelerini örtüyor (880/667/412) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 6/6 TR KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y3** | Yüksek | Çanta eşya bilgi alanı (`.ivinfo`) ve açık pencerede başarım/seviye şeridi başlık çakışması | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 %100 görünür, 0 çakışma KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y4** | Yüksek | Ölü `.wclose` kaldırılması ve gerçek `#win header .x` ≥44×44 (K-2) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 44×44 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y5** | Yüksek | Karakter penceresinde `[data-a="kxEquip"]` kuşanma düğmesi ≥44×44 | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **O1** | Orta | EN dilinde `"Pazara koy"`, `"Pazar yeri"` ve `+6'ya` / `+5'te` Türkçe ek sızıntısı; `en_kaynak.mjs` pozitif/negatif kontrol | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) KABUL** | `docs/B1_FINAL_KANIT/en_kaynak_pos.json`, `en_kaynak_neg.json` |
| **O2** | Orta | `CLAUDE.md` eski faz atamaları + `duman.js` / `sunucu_kip*.js` (`UI_SAVAS_S` dahil) ve `tools/yapit/sandbox_test.js` sabit süre tavanları | `B1-01` (B1) | Neon | **Düzeltildi (tüm yapay tavanlar ilerleme/durgunluk bekçisine çevrildi; `b0_rota.js` tarihsel korundu, `tools/yapit/b0_rota_guncel.js` eklendi)** | `CLAUDE.md`, `test/tarayici/sunucu_kip.js`, `tools/yapit/sandbox_test.js`, `tools/yapit/b0_rota_guncel.js` |
| **O3** | Orta | Sonnet'in 1.–4. bağımsız denetim raporlarının/kanıtlarının alınması, K-1/K-2 matris eşlemesi ve GitHub log durumu | `B1-01` (B1) | Neon | **Tamamlandı (4 rapor değiştirilmeden alındı; K-1/K-2 ve `tam_regresyon.log`/`tarayici_kalan.log` durumu düzeltildi)** | `docs/B1_SON_KABUL_085db86_DENETIMI.md`, `docs/DEVAM_DURUMU.md` |
| **D1** | Düşük | 46/46 gerçek kabul kapısı + 1 bilgilendirme raporu; elle düzenlenmiş özetin kaldırılması ve Sonnet bağımsız 46/46 koşusunun esas alınması | `B1-01` (B1) | Neon | **Tamamlandı (`OZET_46_46.txt` kaldırıldı; Sonnet 46/46 RC=0 PG 7/7 esas alındı)** | `docs/B1_NIHAI_KAPANIS_KANIT/veri/d1/ozet.txt` |
| **D2** | Düşük | Karakter penceresinde yardımcı yuvalar/sekmeler (`kxSlot` 34×34, `sp` 22×22, `kxF` 28px) <44×44 | `B3-01` (B3) | Neon | **Açık (B1 kapsamı dışı; B3 108 ekran aşamasına ertelendi)** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **B1-Ek** | — | Kragmir EN kuşanma/Örs kalıcılığı (`kalici2.js`) ve `arena_liste_esit` (`N=500`) bayat referans düzeltmesi | `B1-01` (B1) | Neon | **Kapandı — Sonnet 2. denetiminde KABUL** | `docs/B1_SON_KABUL_DENETIMI.md` |






Teknik kapılar ve çalışma yöntemi: [PROTOKOL.md](B_KOORDINASYON/PROTOKOL.md) §4; [FABLE_SON_STRATEJI.md](B_KOORDINASYON/FABLE_SON_STRATEJI.md). B2 kabulü öncesi B3 üretim entegrasyonu yok; dalga 6→46→56 teknik kabul zinciri korunur. R29 NT≥10, yeni turnuva tekil maç/ara matris kanıtları zorunlu.
